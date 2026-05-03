import { Injectable } from '@nestjs/common';

type CacheItem = { value: any; expires: number };

@Injectable()
export class AiCacheService {
  private cache = new Map<string, CacheItem>();

  get(key: string) {
    const item = this.cache.get(key);
    if (!item) return null;

    if (Date.now() > item.expires) {
      this.cache.delete(key);
      return null;
    }

    return item.value;
  }

  set(key: string, value: any, ttlSec: number) {
    this.cache.set(key, {
      value,
      expires: Date.now() + ttlSec * 1000,
    });
  }
}
