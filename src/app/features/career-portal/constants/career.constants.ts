import { EEnvironment } from '@core/types';
import { ECareerApplyStepState } from '../types/candidate-auth.enum';
import {
  ICareerApplyStep,
  ICareerHiringStep,
  ICareerProfileSection,
  ICareerStatTile,
} from '../types/candidate.interface';

/** The candidate session (tokens + candidate), apart from the employee session. */
export const CAREER_SESSION_STORAGE_KEY = 'career_session';

/** Where to go after the candidate signs in (set by the guard). */
export const CAREER_REDIRECT_STORAGE_KEY = 'career_redirect_url';

/** Query params that carry the email between the auth pages. */
export const CAREER_QUERY_PARAMS = {
  EMAIL: 'email',
  RESEND_AFTER: 'resendAfter',
} as const;

export const CAREER_OTP_LENGTH = 6;

/** Fallback wait before "Resend code", in seconds (the API says the real one). */
export const CAREER_OTP_RESEND_SECONDS = 60;

export const CANDIDATE_PASSWORD_MIN_LENGTH = 8;

/** At least one letter and one digit; the API checks the same. */
export const CANDIDATE_PASSWORD_PATTERN = /^(?=.*[A-Za-z])(?=.*\d).+$/;

/** Indian mobile number, 10 digits. */
export const CANDIDATE_PHONE_PATTERN = /^[6-9]\d{9}$/;

/** Path of the careers page on the public site. */
export const CAREER_SITE_PATH = '/careers';

/** Origin of the public site the candidate came from (see CareerSiteService). */
export const CAREER_SITE_ORIGIN_STORAGE_KEY = 'career_site_origin';

/** The public careers page, per environment, when the referrer is not known. */
export const CAREER_SITE_URLS: Record<EEnvironment, string> = {
  [EEnvironment.LOCAL]: 'http://localhost:4300/careers',
  [EEnvironment.DEVELOPMENT]: 'https://www.eurekaenterprises.org/careers',
  [EEnvironment.PRODUCTION]: 'https://www.eurekaenterprises.org/careers',
};

export const CAREER_APPLY_STEPS: ICareerApplyStep[] = [
  {
    title: 'Create your account',
    description: 'Signed in with a verified email.',
    state: ECareerApplyStepState.DONE,
  },
  {
    title: 'Complete your profile',
    description:
      'Personal details, education, experience, salary and documents. Filled once, used for every job.',
    state: ECareerApplyStepState.CURRENT,
  },
  {
    title: 'Submit your application',
    description:
      'Apply in one click once the profile is 100% complete, then track it here.',
    state: ECareerApplyStepState.UPCOMING,
  },
];

/** How long the "Link copied" note stays, in ms. */
export const CAREER_LINK_COPIED_MS = 2000;

/** How many open roles the home page shows. */
export const CAREER_HOME_JOBS_COUNT = 3;

/** A deadline this close (in days) gets a "Closing soon" badge. */
export const CAREER_CLOSING_SOON_DAYS = 7;

export const CAREER_STAT_TILES: ICareerStatTile[] = [
  { label: 'Applied', icon: 'pi pi-send', tone: 'bg-sky-50 text-sky-600' },
  { label: 'In review', icon: 'pi pi-eye', tone: 'bg-amber-50 text-amber-600' },
  {
    label: 'Interviews',
    icon: 'pi pi-calendar',
    tone: 'bg-violet-50 text-violet-600',
  },
  {
    label: 'Offers',
    icon: 'pi pi-star',
    tone: 'bg-emerald-50 text-emerald-600',
  },
];

/** The parts of the profile. Only the account is filled in until the profile form ships. */
export const CAREER_PROFILE_SECTIONS: ICareerProfileSection[] = [
  {
    title: 'Account',
    description: 'Name, email and mobile number',
    icon: 'pi pi-user',
    isDone: true,
  },
  {
    title: 'Personal details',
    description: 'Date of birth, address, photo',
    icon: 'pi pi-id-card',
    isDone: false,
  },
  {
    title: 'Education & experience',
    description: 'Degrees, past jobs, skills',
    icon: 'pi pi-book',
    isDone: false,
  },
  {
    title: 'Salary & notice period',
    description: 'Current and expected salary',
    icon: 'pi pi-wallet',
    isDone: false,
  },
  {
    title: 'Documents',
    description: 'Resume, salary slips, bank statement',
    icon: 'pi pi-file',
    isDone: false,
  },
];

export const CAREER_HIRING_STEPS: ICareerHiringStep[] = [
  {
    title: 'Apply',
    description: 'One profile, one click per job',
    icon: 'pi pi-send',
  },
  {
    title: 'Screening',
    description: 'HR reviews your profile',
    icon: 'pi pi-search',
  },
  {
    title: 'Test & interview',
    description: 'With a senior engineer',
    icon: 'pi pi-comments',
  },
  {
    title: 'Offer',
    description: 'Salary and terms, shared here',
    icon: 'pi pi-file-edit',
  },
  {
    title: 'Joining',
    description: 'Same login, now as an employee',
    icon: 'pi pi-flag',
  },
];

export const CAREER_MESSAGES = {
  LOADING: {
    SIGNUP: {
      title: 'Creating your account',
      message: 'Sending a code to your email…',
    },
    LOGIN: { title: 'Signing in', message: 'Checking your details…' },
    VERIFY: { title: 'Verifying', message: 'Checking your code…' },
    SEND_CODE: { title: 'Sending code', message: 'Please wait…' },
    RESET: { title: 'Updating password', message: 'Please wait…' },
  },
  SUCCESS: {
    VERIFIED: 'Email verified. Welcome to Eureka Careers!',
    SIGNED_IN: 'Signed in.',
    CODE_SENT: 'A new code has been sent to your email.',
    PASSWORD_RESET: 'Password updated. You are signed in.',
    SIGNED_OUT: 'Signed out.',
  },
  INFO: {
    VERIFY_FIRST: 'Please verify your email first. We have sent you a code.',
    SESSION_EXPIRED: 'Your session has expired. Please sign in again.',
  },
  ERROR: {
    MISSING_EMAIL: 'Please start again from the sign-in page.',
    JOB_NOT_FOUND: 'This job is no longer open.',
  },
} as const;
