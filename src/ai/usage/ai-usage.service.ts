import { Injectable } from '@nestjs/common';

@Injectable()
export class AiUsageService {
  total = 0;

  byEndpoint = {
    summarize: 0,
    translate: 0,
    analyze: 0,
  };

  track(e: keyof AiUsageService['byEndpoint']) {
    this.total++;
    this.byEndpoint[e]++;
  }
}
