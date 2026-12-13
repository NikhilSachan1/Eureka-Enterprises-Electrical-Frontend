import { ECareerOfferResponse } from '@features/recruitment-shared/types/candidate-offer.enum';
import { ICareerOfferResponseButton } from '../types/candidate.interface';

export const CAREER_OFFER_LIMITS = {
  NOTE_MAX: 2000,
  MAX_MONTHLY: 10_000_000,
  MAX_NOTICE_DAYS: 180,
} as const;

/** The salary breakup drawer on My applications. */
export const CAREER_OFFER_BREAKUP_TEXT = {
  HEADER: 'Salary breakup',
  SUBTITLE: (designation: string, version: number) =>
    version > 1 ? `${designation} · version ${version}` : designation,
} as const;

/** The answer buttons in the "what now" box. */
export const CAREER_OFFER_RESPONSE_BUTTONS: Record<
  ECareerOfferResponse,
  ICareerOfferResponseButton
> = {
  [ECareerOfferResponse.ACCEPT]: {
    label: 'Accept offer',
    icon: 'pi pi-check',
    className: 'bg-green-600 text-white hover:bg-green-700',
  },
  [ECareerOfferResponse.COUNTER]: {
    label: 'Ask for changes',
    icon: 'pi pi-comments',
    className: 'border border-border bg-white text-content hover:bg-surface-50',
  },
  [ECareerOfferResponse.DECLINE]: {
    label: 'Decline',
    icon: 'pi pi-times',
    className: 'border border-red-200 bg-white text-red-600 hover:bg-red-50',
  },
  [ECareerOfferResponse.ACCEPT_JOINING]: {
    label: 'Accept appointment letter',
    icon: 'pi pi-check',
    className: 'bg-green-600 text-white hover:bg-green-700',
  },
};

/** The answer popups and the letters, on My applications. */
export const CAREER_OFFER_PAGE_TEXT = {
  ACCEPT_BODY: (day: string) =>
    `You agree to the terms of this offer letter and to join on ${day}.`,
  ACCEPT_JOINING_BODY: (day: string) =>
    `You have read the appointment letter and its annexures, accept its terms, and joined on ${day}.`,
  LOADING_LETTER: { title: 'Opening', message: 'Preparing your offer letter…' },
  LETTER_ERROR: 'We could not open the offer letter. Please try again.',
  /** The letter's name in the gallery. */
  LETTER_FILE: (version: number) => `Offer letter v${version}.pdf`,
  POLICY_CHECK:
    'I have read the company policies (Annexure B of the letter) and agree to follow them.',
  POLICY_LINK: 'Read the company policy',
  POLICY_REQUIRED:
    'Please tick the box to confirm you have read the company policies.',
  SENDING: { title: 'Sending', message: 'Sending your answer…' },
} as const;
