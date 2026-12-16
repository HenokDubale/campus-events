import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateEventDto } from './dto/create-event.dto';
import { QueryEventsDto } from './dto/query-events.dto';
import type { Event, PaginatedEvents, Session } from './event.interface';

const DAY = 24 * 60 * 60 * 1000;

/** Builds an ISO date `days` from now at the given UTC hour, so the sample data never goes stale. */
function at(days: number, hour: number): string {
  const date = new Date(Date.now() + days * DAY);
  date.setUTCHours(hour, 0, 0, 0);
  return date.toISOString();
}

@Injectable()
export class EventsService {
  // In-memory storage: everything is lost when the server restarts.
  private readonly events: Event[] = [
    {
      id: 'evt-101',
      title: 'Intro to Cloud Computing',
      description: 'A beginner-friendly workshop on cloud services.',
      location: 'Engineering Block, Room 2',
      eventDate: at(3, 6),
      category: 'technology',
      isPublished: true,
    },
    {
      id: 'evt-102',
      title: 'Automotive Diagnostics Expo',
      description: 'Hands-on OBD2 and EFI diagnostics demonstrations.',
      location: 'Auto Workshop A',
      eventDate: at(5, 7),
      category: 'workshop',
      isPublished: true,
    },
    {
      id: 'evt-103',
      title: 'Career Fair 2027',
      description: 'Meet employers who hire TVET graduates.',
      location: 'Main Hall',
      eventDate: at(9, 7),
      category: 'career',
      isPublished: true,
    },
    {
      id: 'evt-104',
      title: 'Inter-College Football Cup',
      description: 'Semi-finals and final of the annual cup.',
      location: 'Sports Field',
      eventDate: at(12, 8),
      category: 'sports',
      isPublished: true,
    },
    {
      id: 'evt-105',
      title: 'Hackathon: Build for Campus',
      description: 'A 24-hour hackathon solving real campus problems.',
      location: 'Computer Lab 1',
      eventDate: at(16, 6),
      category: 'technology',
      isPublished: true,
    },
    {
      id: 'evt-106',
      title: 'Cultural Day',
      description: 'Music, food and traditions from every region.',
      location: 'Open Courtyard',
      eventDate: at(20, 8),
      category: 'culture',
      isPublished: false,
    },
    {
      id: 'evt-107',
      title: 'Research Methods Seminar',
      description: 'How to plan and write a small research project.',
      location: 'Library Annex',
      eventDate: at(25, 12),
      category: 'academic',
      isPublished: true,
    },
    {
      id: 'evt-108',
      title: 'Welding Safety Workshop',
      description: 'Practical safety rules and equipment checks.',
      location: 'Engineering Block, Room 5',
      eventDate: at(30, 6),
      category: 'workshop',
      isPublished: true,
    },
  ];

  private readonly sessions: Session[] = [];
  private nextEventNumber = 109;

  constructor() {
    const template: [string, number, number, string][] = [
      ['Opening and introductions', 6, 7, 'Room 1'],
      ['Main workshop', 7, 9, 'Room 2'],
      ['Q&A and closing', 9, 10, 'Room 1'],
    ];

    // The first six events get three sessions each.
    for (const event of this.events.slice(0, 6)) {
      template.forEach(([title, startHour, endHour, room], index) => {
        const start = new Date(event.eventDate);
        start.setUTCHours(startHour, 0, 0, 0);
        const end = new Date(event.eventDate);
        end.setUTCHours(endHour, 0, 0, 0);
        this.sessions.push({
          id: `ses-${event.id.slice(4)}-${index + 1}`,
          eventId: event.id,
          title,
          startsAt: start.toISOString(),
          endsAt: end.toISOString(),
          room,
        });
      });
    }
  }

  findAll(query: QueryEventsDto): PaginatedEvents {
    const {
      category,
      location,
      isPublished,
      sortBy = 'eventDate',
      order = 'asc',
      page = 1,
      limit = 10,
    } = query;

    let result = [...this.events];

    if (category) {
      result = result.filter(
        (e) => e.category.toLowerCase() === category.toLowerCase(),
      );
    }
    if (location) {
      result = result.filter((e) =>
        e.location.toLowerCase().includes(location.toLowerCase()),
      );
    }
    if (isPublished !== undefined) {
      result = result.filter((e) => e.isPublished === isPublished);
    }

    const direction = order === 'desc' ? -1 : 1;
    result.sort((a, b) => {
      const compare =
        sortBy === 'title'
          ? a.title.localeCompare(b.title)
          : new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime();
      return compare * direction;
    });

    const total = result.length;
    const start = (page - 1) * limit;

    return {
      items: result.slice(start, start + limit),
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  }

  /** Events dated today or later, soonest first. */
  findUpcoming(): Event[] {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    return this.events
      .filter((e) => new Date(e.eventDate) >= startOfToday)
      .sort(
        (a, b) =>
          new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime(),
      );
  }

  findOne(id: string): Event {
    const event = this.events.find((e) => e.id === id);
    if (!event) {
      throw new NotFoundException(`Event with id "${id}" was not found`);
    }
    return event;
  }

  findSessions(eventId: string): Session[] {
    this.findOne(eventId); // 404 if the event does not exist
    return this.sessions.filter((s) => s.eventId === eventId);
  }

  findSession(eventId: string, sessionId: string): Session {
    const session = this.findSessions(eventId).find((s) => s.id === sessionId);
    if (!session) {
      throw new NotFoundException(
        `Session "${sessionId}" was not found for event "${eventId}"`,
      );
    }
    return session;
  }

  create(dto: CreateEventDto): Event {
    const event: Event = {
      id: `evt-${this.nextEventNumber++}`,
      title: dto.title,
      description: dto.description,
      location: dto.location,
      eventDate: dto.eventDate,
      category: dto.category,
      isPublished: dto.isPublished,
    };
    this.events.push(event);
    return event;
  }
}
