import { CAREER_ACTION_BY } from '../constants/career.constants';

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
): string =>
  CAREER_ACTION_BY(action, byName, dateTimeLabel.format(new Date(at)));
