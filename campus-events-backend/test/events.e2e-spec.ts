import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/setup-app';

describe('Campus Events API (e2e)', () => {
  let app: INestApplication;
  const server = () => app.getHttpServer();

  const validEvent = {
    title: 'Intro to Cloud Computing',
    description: 'A beginner-friendly campus workshop.',
    location: 'Engineering Block, Room 2',
    eventDate: '2026-12-04T09:00:00.000Z',
    category: 'technology',
    isPublished: true,
  };

  beforeAll(async () => {
    delete process.env.CLASSROOM_API_KEY;
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  afterEach(() => {
    delete process.env.CLASSROOM_API_KEY;
  });

  it('1. GET /api/events returns a paginated list (200)', async () => {
    const res = await request(server()).get('/api/events').expect(200);
    expect(res.body).toEqual(
      expect.objectContaining({
        items: expect.any(Array),
        total: expect.any(Number),
        page: 1,
        limit: 10,
        totalPages: expect.any(Number),
      }),
    );
  });

  it('2. filters by category', async () => {
    const res = await request(server())
      .get('/api/events?category=technology')
      .expect(200);
    expect(res.body.items.length).toBeGreaterThan(0);
    expect(
      res.body.items.every(
        (e: { category: string }) => e.category === 'technology',
      ),
    ).toBe(true);
  });

  it('3. filters by publication status', async () => {
    const res = await request(server())
      .get('/api/events?isPublished=false')
      .expect(200);
    expect(res.body.items.length).toBeGreaterThan(0);
    expect(
      res.body.items.every(
        (e: { isPublished: boolean }) => e.isPublished === false,
      ),
    ).toBe(true);
  });

  it('4. sorts by title and paginates', async () => {
    const res = await request(server())
      .get('/api/events?sortBy=title&order=desc&page=2&limit=3')
      .expect(200);
    expect(res.body.page).toBe(2);
    expect(res.body.limit).toBe(3);
    expect(res.body.items).toHaveLength(3);

    const all = await request(server())
      .get('/api/events?sortBy=title&order=desc&limit=100')
      .expect(200);
    const titles = all.body.items.map((e: { title: string }) => e.title);
    expect(titles).toEqual([...titles].sort((a, b) => b.localeCompare(a)));
    expect(res.body.items.map((e: { id: string }) => e.id)).toEqual(
      all.body.items.slice(3, 6).map((e: { id: string }) => e.id),
    );
  });

  it('5. GET /api/events/upcoming returns events dated today or later', async () => {
    const res = await request(server()).get('/api/events/upcoming').expect(200);
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    expect(Array.isArray(res.body)).toBe(true);
    expect(
      res.body.every(
        (e: { eventDate: string }) => new Date(e.eventDate) >= startOfToday,
      ),
    ).toBe(true);
  });

  it('6. GET /api/events/:id returns an existing event (200)', async () => {
    const res = await request(server()).get('/api/events/evt-101').expect(200);
    expect(res.body.id).toBe('evt-101');
  });

  it('7. GET /api/events/:id returns 404 for a missing event', async () => {
    await request(server()).get('/api/events/does-not-exist').expect(404);
  });

  it('8. returns the sessions of an event, and one session', async () => {
    const list = await request(server())
      .get('/api/events/evt-101/sessions')
      .expect(200);
    expect(list.body.length).toBeGreaterThan(0);
    expect(
      list.body.every((s: { eventId: string }) => s.eventId === 'evt-101'),
    ).toBe(true);

    const one = await request(server())
      .get(`/api/events/evt-101/sessions/${list.body[0].id}`)
      .expect(200);
    expect(one.body.id).toBe(list.body[0].id);

    await request(server())
      .get('/api/events/evt-102/sessions/' + list.body[0].id)
      .expect(404);
    await request(server()).get('/api/events/nope/sessions').expect(404);
  });

  it('9. POST /api/events creates an event (201)', async () => {
    const res = await request(server())
      .post('/api/events')
      .send(validEvent)
      .expect(201);
    expect(res.body).toEqual(
      expect.objectContaining({ ...validEvent, id: expect.any(String) }),
    );
    await request(server()).get(`/api/events/${res.body.id}`).expect(200);
  });

  it('10/15. POST with an invalid body returns 400 (ValidationPipe)', async () => {
    const res = await request(server())
      .post('/api/events')
      .send({ title: '', eventDate: 'not-a-date', isPublished: 'yes' })
      .expect(400);
    expect(Array.isArray(res.body.message)).toBe(true);
  });

  it('ValidationPipe strips properties that are not in the DTO', async () => {
    const res = await request(server())
      .post('/api/events')
      .send({ ...validEvent, hacker: 'x' })
      .expect(201);
    expect(res.body.hacker).toBeUndefined();
  });

  it('11. middleware adds an X-Request-Id header', async () => {
    const res = await request(server()).get('/api/events').expect(200);
    expect(res.headers['x-request-id']).toBeDefined();
    const custom = await request(server())
      .get('/api/events')
      .set('x-request-id', 'abc-123');
    expect(custom.headers['x-request-id']).toBe('abc-123');
  });

  it('12. guard rejects a missing/invalid key when CLASSROOM_API_KEY is set', async () => {
    process.env.CLASSROOM_API_KEY = 'classroom-demo-key';
    await request(server()).post('/api/events').send(validEvent).expect(401);
    await request(server())
      .post('/api/events')
      .set('x-api-key', 'wrong')
      .send(validEvent)
      .expect(401);
    await request(server())
      .post('/api/events')
      .set('x-api-key', 'classroom-demo-key')
      .send(validEvent)
      .expect(201);
    // Reading is never protected.
    await request(server()).get('/api/events').expect(200);
  });

  it('13. interceptor logs the execution time', async () => {
    const spy = jest.spyOn(console, 'log').mockImplementation(() => undefined);
    await request(server()).get('/api/events').expect(200);
    const lines = spy.mock.calls.map((call) => call.join(' '));
    spy.mockRestore();
    expect(lines.some((l) => l.includes('Request completed in'))).toBe(true);
  });

  it('14. ParseIntPipe returns 400 for non-numeric input', async () => {
    const ok = await request(server())
      .get('/api/events/example?page=2')
      .expect(200);
    expect(ok.body.page).toBe(2);
    await request(server()).get('/api/events/example?page=hello').expect(400);
  });

  it('rejects invalid list query parameters with 400', async () => {
    await request(server()).get('/api/events?page=hello').expect(400);
    await request(server()).get('/api/events?page=0').expect(400);
    await request(server()).get('/api/events?limit=1000').expect(400);
    await request(server()).get('/api/events?sortBy=price').expect(400);
    await request(server()).get('/api/events?isPublished=maybe').expect(400);
  });
});
