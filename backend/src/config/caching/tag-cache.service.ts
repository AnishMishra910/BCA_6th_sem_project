import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable } from '@nestjs/common';
import type { Cache } from 'cache-manager';

@Injectable()
export class TagCacheService {
  constructor(
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
  ) {}

  private tagKey(tag: string) {
    return `tag:${tag}`;
  }

  async addTag(tag: string, cacheKey: string) {
    const key = this.tagKey(tag);
    const existing = (await this.cache.get<string[]>(key)) ?? [];

    if (!existing.includes(cacheKey)) {
      existing.push(cacheKey);
      await this.cache.set(key, existing);
    }
  }

  async invalidateTag(tag: string) {
    const key = this.tagKey(tag);
    const keys = (await this.cache.get<string[]>(key)) ?? [];

    await Promise.all(keys.map(k => this.cache.del(k)));
    await this.cache.del(key);
  }
}
