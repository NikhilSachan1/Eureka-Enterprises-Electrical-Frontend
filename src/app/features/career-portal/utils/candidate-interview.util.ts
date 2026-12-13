const interviewTimeLabel = new Intl.DateTimeFormat('en-IN', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

/** "Mon, 15 Dec 2026, 10:30 am"; HR's screens use it too. */
export const formatInterviewTime = (value: string): string =>
  interviewTimeLabel.format(new Date(value));
