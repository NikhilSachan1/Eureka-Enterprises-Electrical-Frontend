import { RECRUITMENT_ACTION_BY } from '../constants/recruitment-card.constants';

/** "Senior Testing Engineer" → "ST". */
export const toInitials = (title: string): string =>
  title
    .split(/[\s–-]+/)
    .filter(word => /^[a-z]/i.test(word))
    .slice(0, 2)
    .map(word => word[0].toUpperCase())
    .join('');

const rupees = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export const formatCtc = (amount: number | null): string =>
  amount === null ? '—' : `${rupees.format(amount)} / year`;

export const noticePeriodLabel = (days: number): string =>
  days === 0 ? 'Immediately' : `${days} days`;

const dateTimeLabel = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

/** "10 Dec 2026, 12:30 pm" */
export const formatCareerDateTime = (at: string): string =>
  dateTimeLabel.format(new Date(at));

/** "Shortlisted by Asha Verma · 10 Dec 2026, 12:30 pm" */
export const toActionByLine = (
  action: string,
  byName: string,
  at: string
): string => RECRUITMENT_ACTION_BY(action, byName, formatCareerDateTime(at));
