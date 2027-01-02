import { IProjectOverviewSchedule } from '../types/project-overview-people.interface';

const DAY_MS = 24 * 60 * 60 * 1000;

function dayOf(value: string | null | undefined): number | null {
  if (!value) {
    return null;
  }
  const ms = Date.parse(`${value.slice(0, 10)}T00:00:00`);
  return Number.isFinite(ms) ? ms : null;
}

/** Where today falls in a project's schedule: day X of Y, and the share elapsed. */
export function buildProjectOverviewSchedule(
  startDate: string | null | undefined,
  endDate: string | null | undefined
): IProjectOverviewSchedule | null {
  const start = dayOf(startDate);
  const end = dayOf(endDate);
  if (start === null || end === null || end < start) {
    return null;
  }
  const today = dayOf(new Date().toISOString().slice(0, 10)) ?? start;
  const totalDays = Math.round((end - start) / DAY_MS) + 1;
  const elapsed = Math.min(
    Math.max(Math.round((today - start) / DAY_MS) + 1, 0),
    totalDays
  );
  let label: string;
  if (today < start) {
    const days = Math.round((start - today) / DAY_MS);
    label = `Starts in ${days} ${days === 1 ? 'day' : 'days'}`;
  } else if (today > end) {
    const days = Math.round((today - end) / DAY_MS);
    label = `Ended ${days} ${days === 1 ? 'day' : 'days'} ago`;
  } else {
    label = `Day ${elapsed} of ${totalDays}`;
  }
  return {
    percent: Math.round((elapsed / totalDays) * 100),
    label,
    overdue: today > end,
  };
}
