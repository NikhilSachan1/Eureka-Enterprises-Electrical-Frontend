import { computed, Injectable, signal } from '@angular/core';
import {
  CAREER_REDIRECT_STORAGE_KEY,
  CAREER_SESSION_STORAGE_KEY,
} from '../constants/career.constants';
import { CandidateSessionSchema } from '../schemas';
import {
  ICandidateDto,
  ICandidateSessionDto,
} from '../types/candidate-auth.dto';

/**
 * Holds the candidate session in localStorage, under its own key, so it never mixes with the
 * employee session. No HTTP here: the interceptor and the auth service both use it.
 */
@Injectable({ providedIn: 'root' })
export class CandidateSessionService {
  private readonly _session = signal<ICandidateSessionDto | null>(
    this.readStoredSession()
  );

  readonly candidate = computed<ICandidateDto | null>(
    () => this._session()?.candidate ?? null
  );
  readonly isSignedIn = computed(() => this._session() !== null);
  readonly displayName = computed(() => {
    const candidate = this.candidate();
    return candidate ? `${candidate.firstName} ${candidate.lastName}` : '';
  });
  readonly initials = computed(() => {
    const candidate = this.candidate();
    return candidate
      ? `${candidate.firstName[0] ?? ''}${candidate.lastName[0] ?? ''}`.toUpperCase()
      : '';
  });

  getAccessToken(): string | null {
    return this._session()?.accessToken ?? null;
  }

  getRefreshToken(): string | null {
    return this._session()?.refreshToken ?? null;
  }

  save(session: ICandidateSessionDto): void {
    localStorage.setItem(CAREER_SESSION_STORAGE_KEY, JSON.stringify(session));
    this._session.set(session);
  }

  /** Fresh candidate details from the API, same tokens. */
  updateCandidate(candidate: ICandidateDto): void {
    const current = this._session();
    if (current) {
      this.save({ ...current, candidate });
    }
  }

  clear(): void {
    localStorage.removeItem(CAREER_SESSION_STORAGE_KEY);
    this._session.set(null);
  }

  rememberRedirect(url: string): void {
    sessionStorage.setItem(CAREER_REDIRECT_STORAGE_KEY, url);
  }

  /** The page the candidate was sent away from, once. */
  takeRedirect(): string | null {
    const url = sessionStorage.getItem(CAREER_REDIRECT_STORAGE_KEY);
    sessionStorage.removeItem(CAREER_REDIRECT_STORAGE_KEY);
    return url;
  }

  private readStoredSession(): ICandidateSessionDto | null {
    try {
      const raw = localStorage.getItem(CAREER_SESSION_STORAGE_KEY);
      if (!raw) {
        return null;
      }
      const parsed = CandidateSessionSchema.safeParse(JSON.parse(raw));
      return parsed.success ? parsed.data : null;
    } catch {
      return null;
    }
  }
}
