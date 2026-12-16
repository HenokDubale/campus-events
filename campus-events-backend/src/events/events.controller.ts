import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiKeyGuard } from '../common/api-key.guard';
import { TimingInterceptor } from '../common/timing.interceptor';
import { CreateEventDto } from './dto/create-event.dto';
import { QueryEventsDto } from './dto/query-events.dto';
import type { Event, PaginatedEvents, Session } from './event.interface';
import { EventsService } from './events.service';

@UseInterceptors(TimingInterceptor)
@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  // GET /api/events?category=&location=&isPublished=&sortBy=&order=&page=&limit=
  @Get()
  findAll(@Query() query: QueryEventsDto): PaginatedEvents {
    return this.eventsService.findAll(query);
  }

  // Teaching example for ParseIntPipe: GET /api/events/example?page=2
  // NOTE: static routes must be declared before ":id" or ":id" would swallow them.
  @Get('example')
  findPage(@Query('page', ParseIntPipe) page: number) {
    return { page, message: 'Page received successfully' };
  }

  // GET /api/events/upcoming
  @Get('upcoming')
  findUpcoming(): Event[] {
    return this.eventsService.findUpcoming();
  }

  // GET /api/events/:id
  @Get(':id')
  findOne(@Param('id') id: string): Event {
    return this.eventsService.findOne(id);
  }

  // GET /api/events/:id/sessions
  @Get(':id/sessions')
  findSessions(@Param('id') id: string): Session[] {
    return this.eventsService.findSessions(id);
  }

  // GET /api/events/:id/sessions/:sessionId
  @Get(':id/sessions/:sessionId')
  findSession(
    @Param('id') id: string,
    @Param('sessionId') sessionId: string,
  ): Session {
    return this.eventsService.findSession(id, sessionId);
  }

  // POST /api/events  (guard runs first, then the ValidationPipe checks the body)
  @Post()
  @UseGuards(ApiKeyGuard)
  create(@Body() body: CreateEventDto): Event {
    return this.eventsService.create(body);
  }
}
