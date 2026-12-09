import { JOB_EMPLOYMENT_TYPE_DATA } from '@shared/config';
import { getMappedValueFromArrayOfObjects } from '@shared/utility';
import { formatExperienceRange } from '@features/recruitment-management/job-opening-management/utils/job-opening-format.util';
import { CAREER_CLOSING_SOON_DAYS } from '../constants/career.constants';
import { ICareerJobResponseDto } from '../types/candidate-auth.dto';
import {
  ICareerJobCard,
  ICareerJobDetail,
  ICareerJobSummary,
} from '../types/candidate.interface';

const DAY_MS = 24 * 60 * 60 * 1000;

export const toCareerJobSummary = (
  job: ICareerJobResponseDto
): ICareerJobSummary => ({
  id: job.id,
  title: job.title,
  designationLabel: job.designationLabel,
  location: job.location,
  // Static labels: the candidate is not signed in to the employee app's configuration.
  employmentTypeLabel: getMappedValueFromArrayOfObjects(
    JOB_EMPLOYMENT_TYPE_DATA,
    job.employmentType
  ),
  experience: formatExperienceRange(
    job.experienceMinYears,
    job.experienceMaxYears
  ),
  applicationDeadline: job.applicationDeadline,
});

/** "Senior Testing Engineer" → "ST". */
export const toInitials = (title: string): string =>
  title
    .split(/[\s–-]+/)
    .filter(word => /^[a-z]/i.test(word))
    .slice(0, 2)
    .map(word => word[0].toUpperCase())
    .join('');

const isClosingSoon = (deadline: string | null): boolean => {
  if (!deadline) {
    return false;
  }
  const today = new Date(new Date().toDateString()).getTime();
  const days = Math.round(
    (new Date(`${deadline}T00:00:00`).getTime() - today) / DAY_MS
  );
  return days >= 0 && days <= CAREER_CLOSING_SOON_DAYS;
};

export const toCareerJobCard = (
  job: ICareerJobResponseDto
): ICareerJobCard => ({
  ...toCareerJobSummary(job),
  initials: toInitials(job.title),
  isClosingSoon: isClosingSoon(job.applicationDeadline),
});

const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const dateLabel = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const startOfToday = (): number =>
  new Date(new Date().toDateString()).getTime();

/** "₹25,000 – ₹40,000 / month", one side only, or null when hidden or not set. */
const formatSalary = (
  min: number | null,
  max: number | null
): string | null => {
  if (min === null && max === null) {
    return null;
  }
  if (min !== null && max !== null) {
    return `${inr.format(min)} – ${inr.format(max)} / month`;
  }
  return min !== null
    ? `From ${inr.format(min)} / month`
    : `Up to ${inr.format(max as number)} / month`;
};

const formatPostedAgo = (
  publishedAt: string | null | undefined
): string | null => {
  if (!publishedAt) {
    return null;
  }
  const days = Math.floor(
    (startOfToday() -
      new Date(new Date(publishedAt).toDateString()).getTime()) /
      DAY_MS
  );
  if (days <= 0) {
    return 'Posted today';
  }
  if (days === 1) {
    return 'Posted yesterday';
  }
  return days < 30
    ? `Posted ${days} days ago`
    : `Posted ${Math.floor(days / 30)}+ months ago`;
};

const daysUntil = (deadline: string | null): number | null =>
  deadline
    ? Math.round(
        (new Date(`${deadline}T00:00:00`).getTime() - startOfToday()) / DAY_MS
      )
    : null;

/** Plain text: a blank line starts a new paragraph. */
const toParagraphs = (text: string | null | undefined): string[] =>
  (text ?? '')
    .split(/\r?\n\s*\r?\n/)
    .map(paragraph => paragraph.trim())
    .filter(Boolean);

/** Textarea fields hold one point per line. */
const toBulletPoints = (text: string | null | undefined): string[] =>
  (text ?? '')
    .split(/\r?\n/)
    .map(line => line.replace(/^[\s•\-*]+/, '').trim())
    .filter(Boolean);

export const toCareerJobDetail = (
  job: ICareerJobResponseDto
): ICareerJobDetail => ({
  ...toCareerJobCard(job),
  salary: formatSalary(job.salaryMin ?? null, job.salaryMax ?? null),
  openings: job.openings ?? 1,
  postedAgo: formatPostedAgo(job.publishedAt),
  deadlineLabel: job.applicationDeadline
    ? dateLabel.format(new Date(`${job.applicationDeadline}T00:00:00`))
    : null,
  daysLeft: daysUntil(job.applicationDeadline),
  aboutParagraphs: toParagraphs(job.description),
  responsibilities: toBulletPoints(job.responsibilities),
  requirements: toBulletPoints(job.requirements),
  skills: job.skills ?? [],
  qualifications: job.qualificationLabels ?? [],
});
