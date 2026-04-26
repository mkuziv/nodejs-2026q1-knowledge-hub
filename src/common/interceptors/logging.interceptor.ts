import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { tap } from 'rxjs/operators';

function sanitize(body: any) {
  if (!body) return body;

  const copy = { ...body };

  if (copy.password) copy.password = '[REDACTED]';
  if (copy.token) copy.token = '[REDACTED]';

  return copy;
}

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler) {
    const req = context.switchToHttp().getRequest();
    const start = Date.now();

    console.log('➡️ REQUEST:', {
      method: req.method,
      url: req.url,
      query: req.query,
      body: sanitize(req.body),
    });

    return next.handle().pipe(
      tap((response) => {
        console.log('⬅️ RESPONSE:', {
          statusCode: context.switchToHttp().getResponse().statusCode,
          responseTime: `${Date.now() - start}ms`,
          data: response,
        });
      }),
    );
  }
}
