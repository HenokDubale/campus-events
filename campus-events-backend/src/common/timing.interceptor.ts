import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import type { Request } from 'express';
import { Observable, tap } from 'rxjs';

/** Logs when a request starts and how long the handler took. The response is not changed. */
@Injectable()
export class TimingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const start = Date.now();
    const request = context.switchToHttp().getRequest<Request>();

    console.log('Request started:', request.url);

    return next.handle().pipe(
      tap(() => {
        console.log(`Request completed in ${Date.now() - start}ms`);
      }),
    );
  }
}
