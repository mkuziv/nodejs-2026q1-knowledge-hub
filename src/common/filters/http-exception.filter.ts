import { ExceptionFilter, Catch, ArgumentsHost } from '@nestjs/common';
import { Response } from 'express';
import { BaseError } from '../errors/custom-errors';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();

    const isCustom = exception instanceof BaseError;
    const statusCode = isCustom ? exception.statusCode : 500;

    console.error('🔥 ERROR:', exception);

    if (statusCode === 429) {
      res.setHeader('Retry-After', '60');
    }

    return res.status(statusCode).json({
      statusCode,
      error: statusCode === 500 ? 'Internal Server Error' : exception.message,
      message:
        statusCode === 500 ? 'An unexpected error occurred' : exception.message,
    });
  }
}
