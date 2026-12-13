import { CanDeactivateFn } from '@angular/router';
import { ICareerLeaveCheck } from '../types/candidate.interface';

/** Asks before leaving a test that is still running (links inside the portal). */
export const careerTestLeaveGuard: CanDeactivateFn<ICareerLeaveCheck> = page =>
  page.canLeave();
