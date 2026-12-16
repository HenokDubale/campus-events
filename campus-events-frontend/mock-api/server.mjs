// A tiny stand-in for the NestJS Campus Events API, so you can test the frontend
// without the real backend:  npm run mock-api   (listens on http://localhost:3001/api)
import { createServer } from "node:http";

const PORT = Number(process.env.PORT ?? 3001);
const day = 24 * 60 * 60 * 1000;
const at = (days, hour) => {
  const d = new Date(Date.now() + days * day);
  d.setUTCHours(hour, 0, 0, 0);
  return d.toISOString();
};

const events = [
  ["Intro to Cloud Computing", "technology", "Engineering Block, Room 2", 3, 6, true, "A beginner-friendly workshop on cloud services."],
  ["Automotive Diagnostics Expo", "workshop", "Auto Workshop A", 5, 7, true, "Hands-on OBD2 and EFI diagnostics demonstrations."],
  ["Career Fair 2027", "career", "Main Hall", 9, 7, true, "Meet employers hiring TVET graduates."],
  ["Inter-College Football Cup", "sports", "Sports Field", 12, 8, true, "Semi-finals and final of the annual cup."],
  ["Hackathon: Build for Campus", "technology", "Computer Lab 1", 16, 6, true, "A 24-hour hackathon solving campus problems."],
  ["Cultural Day", "culture", "Open Courtyard", 20, 8, false, "Music, food and traditions from every region."],
  ["Research Methods Seminar", "academic", "Library Annex", 25, 12, true, "How to plan and write a small research project."],
  ["Welding Safety Workshop", "workshop", "Engineering Block, Room 5", 30, 6, true, "Practical safety and equipment checks."],
  ["Student Welcome Social", "social", "Main Hall", -4, 14, true, "A past event to test sorting and filters."],
].map(([title, category, location, d, h, isPublished, description], i) => ({
  id: `evt-${101 + i}`, title, description, location, eventDate: at(d, h), category, isPublished,
}));

const sessions = [];
for (const event of events.slice(0, 6)) {
  [["Opening and introductions", 6, 7, "Room 1"], ["Main workshop", 7, 9, "Room 2"], ["Q&A and closing", 9, 10, "Room 1"]]
    .forEach(([title, s, e, room], i) => {
      const base = new Date(event.eventDate); base.setUTCHours(s, 0, 0, 0);
      const end = new Date(event.eventDate); end.setUTCHours(e, 0, 0, 0);
      sessions.push({ id: `ses-${event.id.slice(4)}-${i + 1}`, eventId: event.id, title, startsAt: base.toISOString(), endsAt: end.toISOString(), room });
    });
}

const send = (res, status, body) => {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
  });
  res.end(JSON.stringify(body));
};
const notFound = (res, what) => send(res, 404, { statusCode: 404, message: `${what} not found`, error: "Not Found" });

createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const path = url.pathname.replace(/\/+$/, "");
  if (req.method === "OPTIONS") return send(res, 204, {});

  if (req.method === "GET" && path === "/api/events") {
    const q = url.searchParams;
    let list = [...events];
    if (q.get("category")) list = list.filter((e) => e.category === q.get("category"));
    if (q.get("location")) list = list.filter((e) => e.location.toLowerCase().includes(q.get("location").toLowerCase()));
    if (q.get("isPublished")) list = list.filter((e) => String(e.isPublished) === q.get("isPublished"));
    const sortBy = q.get("sortBy") === "title" ? "title" : "eventDate";
    const dir = q.get("order") === "desc" ? -1 : 1;
    list.sort((a, b) => (a[sortBy] < b[sortBy] ? -1 : a[sortBy] > b[sortBy] ? 1 : 0) * dir);
    const limit = Math.max(1, Number(q.get("limit")) || 10);
    const page = Math.max(1, Number(q.get("page")) || 1);
    return send(res, 200, {
      items: list.slice((page - 1) * limit, page * limit),
      total: list.length, page, limit, totalPages: Math.max(1, Math.ceil(list.length / limit)),
    });
  }
  if (req.method === "GET" && path === "/api/events/upcoming") {
    const now = Date.now();
    return send(res, 200, events.filter((e) => new Date(e.eventDate) >= now).sort((a, b) => a.eventDate.localeCompare(b.eventDate)));
  }
  let m = path.match(/^\/api\/events\/([^/]+)\/sessions\/([^/]+)$/);
  if (req.method === "GET" && m) {
    const s = sessions.find((x) => x.eventId === m[1] && x.id === m[2]);
    return s ? send(res, 200, s) : notFound(res, "Session");
  }
  m = path.match(/^\/api\/events\/([^/]+)\/sessions$/);
  if (req.method === "GET" && m) {
    return events.some((e) => e.id === m[1]) ? send(res, 200, sessions.filter((s) => s.eventId === m[1])) : notFound(res, "Event");
  }
  m = path.match(/^\/api\/events\/([^/]+)$/);
  if (req.method === "GET" && m) {
    const e = events.find((x) => x.id === m[1]);
    return e ? send(res, 200, e) : notFound(res, "Event");
  }
  if (req.method === "POST" && path === "/api/events") {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      try {
        const data = JSON.parse(body);
        const missing = ["title", "description", "location", "eventDate", "category"].filter((k) => !data[k]);
        if (missing.length) return send(res, 400, { statusCode: 400, message: missing.map((k) => `${k} should not be empty`), error: "Bad Request" });
        const event = { id: `evt-${101 + events.length}`, ...data, isPublished: Boolean(data.isPublished) };
        events.push(event);
        send(res, 201, event);
      } catch {
        send(res, 400, { statusCode: 400, message: "Invalid JSON", error: "Bad Request" });
      }
    });
    return;
  }
  notFound(res, "Route");
}).listen(PORT, () => console.log(`Mock Campus Events API on http://localhost:${PORT}/api`));
