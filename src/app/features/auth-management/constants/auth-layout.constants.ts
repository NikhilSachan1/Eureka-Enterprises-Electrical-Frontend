import { ICONS } from '@shared/constants';
import { IAuthBrandContent } from '../types/auth-layout.interface';

/** Brand panel for the employee sign-in screens. */
export const EMPLOYEE_AUTH_BRAND: IAuthBrandContent = {
  eyebrow: 'Employee workspace',
  headline: 'Everything your day needs, in one place.',
  description:
    'Attendance, expenses, assets, fleet and payroll for the Eureka Enterprises team.',
  highlights: [
    {
      icon: ICONS.COMMON.CALENDAR,
      title: 'Attendance & leave',
      description: 'Check in, apply for leave and track approvals.',
    },
    {
      icon: ICONS.PAYROLL.WALLET,
      title: 'Expenses & payroll',
      description: 'Claim expenses and view your salary slips.',
    },
    {
      icon: ICONS.ASSET.BOX,
      title: 'Assets & fleet',
      description: 'See what is assigned to you and log usage.',
    },
  ],
};

/** Brand panel for the careers (candidate) sign-in screens. */
export const CAREER_AUTH_BRAND: IAuthBrandContent = {
  eyebrow: 'Careers at Eureka',
  headline: 'Build your career with us.',
  description:
    'One profile to apply for open roles and follow every step of your application.',
  highlights: [
    {
      icon: ICONS.COMMON.BRIEFCASE,
      title: 'Apply to open roles',
      description: 'Browse jobs and apply in a few steps.',
    },
    {
      icon: ICONS.COMMON.CLOCK,
      title: 'Track your progress',
      description: 'Tests, interviews and offers in one timeline.',
    },
    {
      icon: ICONS.SECURITY.SHIELD,
      title: 'Your data stays private',
      description: 'Only our hiring team sees your profile.',
    },
  ],
};

/** Header icons for each auth screen. */
export const AUTH_SCREEN_ICONS = {
  SIGN_IN: ICONS.SECURITY.LOCK,
  FORGOT_PASSWORD: ICONS.COMMON.EMAIL,
  RESET_PASSWORD: ICONS.SECURITY.LOCK_OPEN,
  ROLE_SELECTION: ICONS.COMMON.ID_CARD,
  SIGN_UP: ICONS.COMMON.USER,
  VERIFY_EMAIL: ICONS.PAYMENT.VERIFY,
} as const;
