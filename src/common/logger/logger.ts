import { LoggerService } from '@nestjs/common';

export class AppLogger implements LoggerService {
  constructor(private readonly context = 'App') {}

  log(message: any) {
    console.log(this.format('LOG', message));
  }

  error(message: any, trace?: string) {
    console.error(this.format('ERROR', message, trace));
  }

  warn(message: any) {
    console.warn(this.format('WARN', message));
  }

  debug(message: any) {
    if (process.env.LOG_LEVEL !== 'log') {
      console.debug(this.format('DEBUG', message));
    }
  }

  verbose(message: any) {
    if (process.env.LOG_LEVEL === 'verbose') {
      console.log(this.format('VERBOSE', message));
    }
  }

  private format(level: string, message: any, trace?: string) {
    const base = {
      level,
      context: this.context,
      message,
      timestamp: new Date().toISOString(),
    };

    if (process.env.NODE_ENV === 'production') {
      return JSON.stringify(base);
    }

    return `[${level}] ${base.timestamp} [${this.context}] ${message}${
      trace ? '\n' + trace : ''
    }`;
  }
}
