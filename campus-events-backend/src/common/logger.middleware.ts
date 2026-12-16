import { Injectable, NestMiddleware } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

/**
 * Runs first for every request. It gives the request an ID (reused if the
 * client already sent X-Request-Id), logs it, then calls next().
 * Without next() the request would hang and never reach the controller.
 */
@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const incoming = req.headers['x-request-id'];
    const requestId =
      typeof incoming === 'string' && incoming ? incoming : randomUUID();

    req.headers['x-request-id'] = requestId;
    res.setHeader('X-Request-Id', requestId);

    const time = new Date().toLocaleTimeString('en-GB');
    console.log(
      `[${requestId.slice(0, 8)}] ${req.method} ${req.originalUrl} at ${time}`,
    );

    next();
  }
}
