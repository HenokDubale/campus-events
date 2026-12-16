import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';

/**
 * OPTIONAL classroom guard that protects POST /api/events with a shared key.
 *
 * - If CLASSROOM_API_KEY is empty or not set, the guard is OFF and every request is allowed
 *   (so the Next.js frontend works without any extra setup).
 * - If CLASSROOM_API_KEY is set, requests must send the same value in the `x-api-key` header.
 *
 * Security note: never put a real secret in browser code or a NEXT_PUBLIC_ variable.
 * This is only a learning example for request guards.
 */
@Injectable()
export class ApiKeyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const expectedKey = process.env.CLASSROOM_API_KEY;
    if (!expectedKey) return true; // guard disabled

    const request = context.switchToHttp().getRequest<Request>();
    const apiKey = request.headers['x-api-key'];

    if (apiKey !== expectedKey) {
      throw new UnauthorizedException('Invalid API key');
    }
    return true;
  }
}
