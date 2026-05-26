import {
  ExecutionContext,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { TagCacheService } from './tag-cache.service';
import { CacheInterceptor, Cache } from '@nestjs/cache-manager';

export const CACHE_TAGS_KEY = 'cache_tags';
export const CacheTags = (...tags: string[]) =>
  (target: any, key?: any, descriptor?: any) => {
    Reflect.defineMetadata(CACHE_TAGS_KEY, tags, descriptor.value);
  };

@Injectable()
export class TagCacheInterceptor extends CacheInterceptor {
  constructor(
    cacheManager: Cache,
    reflector: Reflector,
    private readonly tagCacheService: TagCacheService,
  ) {
    super(cacheManager, reflector);
  }

  async intercept(context: ExecutionContext, next) {
    const request = context.switchToHttp().getRequest();
    const cacheKey = request.url;

    const handler = context.getHandler();
    const tags =
      Reflect.getMetadata(CACHE_TAGS_KEY, handler) ?? [];

    const response = await super.intercept(context, next);

    for (const tag of tags) {
      await this.tagCacheService.addTag(tag, cacheKey);
    }

    return response;
  }
}
