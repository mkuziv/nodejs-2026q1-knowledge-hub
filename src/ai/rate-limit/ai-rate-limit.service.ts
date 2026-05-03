import { Injectable, HttpException } from '@nestjs/common';

@Injectable()
export class AiRateLimitService {
  private hits: number[] = [];

  check(limit: number) {
    const now = Date.now();
    const window = 60 * 1000;

    this.hits = this.hits.filter((t) => now - t < window);

    if (this.hits.length >= limit) {
      throw new HttpException('Too Many Requests', 429);
    }

    this.hits.push(now);
  }
}
