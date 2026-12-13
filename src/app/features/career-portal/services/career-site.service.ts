import { inject, Injectable, signal } from '@angular/core';
import { EnvironmentService } from '@core/services';
import {
  CAREER_SITE_ORIGIN_STORAGE_KEY,
  CAREER_SITE_PATH,
  CAREER_SITE_URLS,
} from '../constants/career.constants';

/**
 * Link back to the public careers page. A candidate arriving from Apply Now carries the site's
 * origin in the referrer, so the link follows whatever port or host the portfolio runs on; the
 * per-environment URL is the fallback.
 */
@Injectable({ providedIn: 'root' })
export class CareerSiteService {
  private readonly fallbackUrl =
    CAREER_SITE_URLS[inject(EnvironmentService).apiEnvironment];

  readonly careersUrl = signal(this.resolveCareersUrl());

  private resolveCareersUrl(): string {
    const origin = this.readReferrerOrigin();
    if (origin) {
      localStorage.setItem(CAREER_SITE_ORIGIN_STORAGE_KEY, origin);
    }
    const knownOrigin =
      origin ?? localStorage.getItem(CAREER_SITE_ORIGIN_STORAGE_KEY);
    return knownOrigin ? `${knownOrigin}${CAREER_SITE_PATH}` : this.fallbackUrl;
  }

  /** The referrer's origin when it is another site (not the ERP itself). */
  private readReferrerOrigin(): string | null {
    try {
      const origin = document.referrer
        ? new URL(document.referrer).origin
        : null;
      return origin && origin !== location.origin ? origin : null;
    } catch {
      return null;
    }
  }
}
