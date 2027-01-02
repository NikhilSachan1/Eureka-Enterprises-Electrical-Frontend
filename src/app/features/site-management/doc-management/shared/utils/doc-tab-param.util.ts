import { inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { mergeUrlQueryParams, TABLE_PAGE_QUERY_KEY } from '@shared/utility';
import { IDocTabParam } from '../types/doc-tab-param.interface';

/**
 * A search or filter of a tab without a filter bar, kept in the URL under `key`, so a refresh,
 * Back or a shared link opens the same list. A value not in `allowed` is ignored. Call from an
 * injection context (field initializer / constructor).
 */
export function injectDocTabParam(
  key: string,
  allowed?: readonly string[]
): IDocTabParam {
  const router = inject(Router);
  const route = inject(ActivatedRoute);
  const initial = route.snapshot.queryParamMap.get(key)?.trim() ?? '';
  const value = signal(!allowed || allowed.includes(initial) ? initial : '');

  return {
    value: value.asReadonly(),
    set(next: string): void {
      value.set(next);
      mergeUrlQueryParams(router, route, {
        [key]: next || null,
        [TABLE_PAGE_QUERY_KEY]: null,
      });
    },
  };
}
