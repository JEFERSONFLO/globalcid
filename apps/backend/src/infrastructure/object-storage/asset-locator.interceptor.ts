import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, mergeMap } from 'rxjs';
import { ObjectStorageService } from './object-storage.service';

@Injectable()
export class AssetLocatorInterceptor implements NestInterceptor {
  constructor(private readonly storage: ObjectStorageService) {}

  intercept(
    _context: ExecutionContext,
    next: CallHandler,
  ): Observable<unknown> {
    const cache = new Map<string, Promise<string>>();
    return next
      .handle()
      .pipe(mergeMap(value => this.transformPayload(value, cache)));
  }

  async transformPayload(
    value: unknown,
    cache = new Map<string, Promise<string>>(),
  ): Promise<unknown> {
    if (typeof value === 'string') {
      if (!value.startsWith('s3://')) return value;
      let resolution = cache.get(value);
      if (!resolution) {
        resolution = this.storage.resolveLocator(value);
        cache.set(value, resolution);
      }
      return resolution;
    }

    if (Array.isArray(value)) {
      return Promise.all(
        value.map(item => this.transformPayload(item, cache)),
      );
    }

    if (!this.isPlainObject(value)) return value;

    const entries = await Promise.all(
      Object.entries(value).map(async ([key, nestedValue]) => [
        key,
        await this.transformPayload(nestedValue, cache),
      ]),
    );
    return Object.fromEntries(entries);
  }

  private isPlainObject(value: unknown): value is Record<string, unknown> {
    if (value === null || typeof value !== 'object' || Buffer.isBuffer(value)) {
      return false;
    }
    const prototype = Object.getPrototypeOf(value);
    return prototype === Object.prototype || prototype === null;
  }
}
