import { Global, Module } from "@nestjs/common";
import { TagCacheInterceptor } from "./tag-cache.interceptor";
import { TagCacheService } from "./tag-cache.service";


@Global()
@Module({
    providers: [
        TagCacheService,
        TagCacheInterceptor 
    ],
    exports: [
        TagCacheService,
        TagCacheInterceptor
    ]
})
export class CacheTagModule{}