import { ECandidateApplicationStatus } from '@features/career-portal/types/candidate-application.enum';
import { ECandidateDocumentType } from '@features/career-portal/types/candidate-profile.enum';
import {
  formatCtc,
  noticePeriodLabel,
} from '@features/career-portal/utils/candidate-profile.util';
import { toInitials } from '@features/career-portal/utils/career-job.util';
import { JOB_EMPLOYMENT_TYPE_DATA } from '@shared/config';
import { ICONS } from '@shared/constants';
import { IOptionDropdown } from '@shared/types';
import { getMappedValueFromArrayOfObjects } from '@shared/utility';
import {
  JOB_APPLICATION_DOCUMENT_LABELS,
  JOB_APPLICATION_HISTORY_DOT,
  JOB_APPLICATION_HISTORY_TEXT,
  JOB_APPLICATION_HR_TRANSITIONS,
  JOB_APPLICATION_MOVE_ACTIONS,
  JOB_APPLICATION_STATUS_LABELS,
} from '../constants/job-application.constants';
import {
  EApplicationActorType,
  EApplicationHistoryKind,
} from '../types/job-application.enum';
import { testStatusLabel } from './job-application-test.util';
import {
  IJobApplicationDetailResponseDto,
  IJobApplicationEventDto,
  IJobApplicationGetBaseResponseDto,
} from '../types/job-application.dto';
import {
  IJobApplication,
  IJobApplicationDetailView,
  IJobApplicationDocumentItem,
  IJobApplicationHistoryItem,
  IJobApplicationInfoItem,
  IJobApplicationLookups,
  IJobApplicationMoveAction,
} from '../types/job-application.interface';

const EMPTY = '—';
const BYTES_PER_KB = 1024;

const dateLabel = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});
const dateTimeLabel = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

const formatDate = (value: string | null): string =>
  value ? dateLabel.format(new Date(value)) : EMPTY;

const label = (options: IOptionDropdown[], value: string | null): string =>
  value ? getMappedValueFromArrayOfObjects(options, value) : EMPTY;

const orDash = (value: string | number | null | undefined): string =>
  value === null || value === undefined || value === '' ? EMPTY : String(value);

export const fullName = (person: {
  firstName: string;
  lastName: string;
}): string => `${person.firstName} ${person.lastName}`.trim();

export const experienceLabel = (
  isFresher: boolean | null,
  years: number | null
): string => {
  if (isFresher) {
    return 'Fresher';
  }
  if (years === null) {
    return EMPTY;
  }
  return `${years} ${years === 1 ? 'yr' : 'yrs'}`;
};

export const toJobApplicationRow = (
  record: IJobApplicationGetBaseResponseDto
): IJobApplication => ({
  id: record.id,
  candidateName: fullName(record.candidate),
  contact: `${record.candidate.email} · ${record.candidate.phone}`,
  jobTitle: record.job.title,
  experience: experienceLabel(record.isFresher, record.totalExperienceYears),
  expectedCtc: formatCtc(record.expectedCtc),
  noticePeriod:
    record.noticePeriodDays === null
      ? EMPTY
      : noticePeriodLabel(record.noticePeriodDays),
  location: [record.city, record.state].filter(Boolean).join(', ') || EMPTY,
  statusValue: record.status,
  status: JOB_APPLICATION_STATUS_LABELS[record.status],
  testStatus: testStatusLabel(record.testStatus),
  appliedAt: record.appliedAt,
  originalRawData: record,
});

/** The moves HR can make from this status, as buttons. */
export const toMoveActions = (
  allowed: ECandidateApplicationStatus[]
): IJobApplicationMoveAction[] =>
  JOB_APPLICATION_MOVE_ACTIONS.filter(action =>
    allowed.includes(action.status)
  );

/** Whether a table row can take this move (the list has no allowedMoves). */
export const canMove = (
  from: ECandidateApplicationStatus,
  to: ECandidateApplicationStatus
): boolean => (JOB_APPLICATION_HR_TRANSITIONS[from] ?? []).includes(to);

const formatSize = (bytes: number): string =>
  bytes >= BYTES_PER_KB * BYTES_PER_KB
    ? `${(bytes / (BYTES_PER_KB * BYTES_PER_KB)).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / BYTES_PER_KB))} KB`;

const fileIcon = (mimeType: string): string => {
  if (mimeType === 'application/pdf') {
    return ICONS.MEDIA.PDF;
  }
  return mimeType.startsWith('image/')
    ? ICONS.MEDIA.IMAGE
    : ICONS.MEDIA.DOCUMENT;
};

const toDocuments = (
  documents: IJobApplicationDetailResponseDto['profile']['documents']
): IJobApplicationDocumentItem[] =>
  documents
    .filter(
      document => document.type !== ECandidateDocumentType.PROFILE_PICTURE
    )
    .map(document => ({
      id: document.id,
      typeLabel: JOB_APPLICATION_DOCUMENT_LABELS[document.type],
      fileName: document.fileName,
      sizeLabel: formatSize(document.sizeBytes),
      icon: fileIcon(document.mimeType),
    }));

const historyByLine = (event: IJobApplicationEventDto): string => {
  switch (event.actorType) {
    case EApplicationActorType.CANDIDATE:
      return JOB_APPLICATION_HISTORY_TEXT.BY_CANDIDATE;
    case EApplicationActorType.SYSTEM:
      return JOB_APPLICATION_HISTORY_TEXT.BY_SYSTEM;
    default:
      return JOB_APPLICATION_HISTORY_TEXT.BY(event.actorName);
  }
};

/** The line under a test step: its setup, or the score and how it was submitted. */
const testHistoryDetail = (
  kind: EApplicationHistoryKind,
  test: NonNullable<IJobApplicationEventDto['test']>
): string | null => {
  const text = JOB_APPLICATION_HISTORY_TEXT;
  const score =
    test.score === null ? null : text.SCORE(test.score, test.totalMarks);
  switch (kind) {
    case EApplicationHistoryKind.TEST_SENT:
      return text.SETUP(
        test.questionCount,
        test.durationMinutes,
        test.passMarks,
        test.totalMarks
      );
    case EApplicationHistoryKind.TEST_SUBMITTED:
      return (
        [
          score,
          test.autoSubmitReason ? text.AUTO[test.autoSubmitReason] : null,
          test.tabSwitchCount ? text.TAB_SWITCHES(test.tabSwitchCount) : null,
        ]
          .filter(Boolean)
          .join(' · ') || null
      );
    case EApplicationHistoryKind.TEST_PASSED:
    case EApplicationHistoryKind.TEST_FAILED:
      return score ? `${score} · ${text.PASS_MARK(test.passMarks)}` : null;
    default:
      return null;
  }
};

/** A status change or a test step, as a history row. */
const toHistoryItem = (
  event: IJobApplicationEventDto
): IJobApplicationHistoryItem => {
  const isTestStep =
    event.kind !== EApplicationHistoryKind.STATUS && event.test !== null;
  return {
    id: event.id,
    title:
      isTestStep && event.test
        ? JOB_APPLICATION_HISTORY_TEXT.TITLE[
            event.kind as Exclude<
              EApplicationHistoryKind,
              EApplicationHistoryKind.STATUS
            >
          ](event.test.number)
        : event.toStatus
          ? JOB_APPLICATION_STATUS_LABELS[event.toStatus]
          : '',
    detail:
      isTestStep && event.test
        ? testHistoryDetail(event.kind, event.test)
        : null,
    note: event.note,
    byLine: historyByLine(event),
    at: dateTimeLabel.format(new Date(event.createdAt)),
    dotClass: JOB_APPLICATION_HISTORY_DOT[event.kind],
  };
};

export const toJobApplicationDetailView = (
  detail: IJobApplicationDetailResponseDto,
  lookups: IJobApplicationLookups
): IJobApplicationDetailView => {
  const { profile, candidate, job } = detail;
  const { personal, educationExperience: career, salaryNotice } = profile;
  const [education] = career.education;
  const [experience] = career.experience;
  const address = [
    personal.houseNumber,
    personal.streetName,
    personal.landmark,
    personal.city,
    personal.state,
    personal.pincode,
  ]
    .filter(Boolean)
    .join(', ');

  const educationItems: IJobApplicationInfoItem[] = education
    ? [
        { label: 'Degree', value: label(lookups.degrees, education.degree) },
        { label: 'Branch', value: label(lookups.branches, education.branch) },
        { label: 'Institution', value: education.institution },
        {
          label: 'Passed',
          value: `${education.passingYear} · ${education.scorePercent}%`,
        },
      ]
    : [];
  const experienceItems: IJobApplicationInfoItem[] = experience
    ? [
        { label: 'Recent company', value: experience.company },
        { label: 'Designation', value: experience.designation },
        {
          label: 'Period',
          value: `${formatDate(experience.startDate)} – ${
            experience.isCurrent ? 'Present' : formatDate(experience.endDate)
          }`,
        },
        ...(experience.responsibilities
          ? [
              {
                label: 'Responsibilities',
                value: experience.responsibilities,
                isWide: true,
              },
            ]
          : []),
      ]
    : [];

  const { identity } = profile;
  const { bank } = profile;

  return {
    id: detail.id,
    status: detail.status,
    statusLabel: JOB_APPLICATION_STATUS_LABELS[detail.status],
    candidateName: fullName(candidate),
    initials: toInitials(fullName(candidate)),
    email: candidate.email,
    phone: candidate.phone,
    jobTitle: job.title,
    jobMeta: [
      job.designationLabel,
      job.location,
      getMappedValueFromArrayOfObjects(
        JOB_EMPLOYMENT_TYPE_DATA,
        job.employmentType
      ),
    ]
      .filter(Boolean)
      .join(' · '),
    isJobOpen: job.isAcceptingApplications,
    appliedAt: formatDate(detail.appliedAt),
    headline: [
      {
        label: 'Experience',
        value: experienceLabel(career.isFresher, career.totalExperienceYears),
      },
      { label: 'Current CTC', value: formatCtc(salaryNotice.currentCtc) },
      { label: 'Expected CTC', value: formatCtc(salaryNotice.expectedCtc) },
      {
        label: 'Notice period',
        value:
          salaryNotice.noticePeriodDays === null
            ? EMPTY
            : noticePeriodLabel(salaryNotice.noticePeriodDays),
      },
    ],
    sections: [
      {
        title: 'Personal details',
        icon: ICONS.COMMON.USER,
        items: [
          { label: "Father's name", value: orDash(personal.fatherName) },
          { label: 'Date of birth', value: formatDate(personal.dateOfBirth) },
          { label: 'Gender', value: label(lookups.genders, personal.gender) },
          {
            label: 'Blood group',
            value: label(lookups.bloodGroups, personal.bloodGroup),
          },
          {
            label: 'Emergency contact',
            value: orDash(personal.emergencyContactNumber),
          },
          { label: 'Address', value: address || EMPTY, isWide: true },
        ],
      },
      {
        title: 'Education',
        icon: ICONS.COMMON.BOOK,
        items: educationItems,
      },
      {
        title: career.isFresher ? 'Experience (fresher)' : 'Experience',
        icon: ICONS.COMMON.BRIEFCASE,
        items: career.isFresher ? [] : experienceItems,
      },
      {
        title: 'Salary & notice',
        icon: ICONS.PAYROLL.WALLET,
        items: [
          { label: 'Current CTC', value: formatCtc(salaryNotice.currentCtc) },
          {
            label: 'Expected CTC',
            value: formatCtc(salaryNotice.expectedCtc),
          },
          {
            label: 'Notice period',
            value:
              salaryNotice.noticePeriodDays === null
                ? EMPTY
                : noticePeriodLabel(salaryNotice.noticePeriodDays),
          },
          {
            label: 'Serving notice',
            value: salaryNotice.isServingNotice
              ? `Yes, last day ${formatDate(salaryNotice.lastWorkingDay)}`
              : 'No',
          },
        ],
      },
      {
        title: 'Identity',
        icon: ICONS.COMMON.ID_CARD,
        items: [
          { label: 'Aadhaar', value: orDash(identity.aadharNumber) },
          { label: 'PAN', value: orDash(identity.panNumber) },
          { label: 'Passport', value: orDash(identity.passportNumber) },
          {
            label: 'Driving licence',
            value: orDash(identity.drivingLicenseNumber),
          },
          { label: 'ESIC', value: orDash(identity.esicNumber) },
          { label: 'UAN', value: orDash(identity.uanNumber) },
        ],
      },
      {
        title: 'Bank account',
        icon: ICONS.BANK.ACCOUNT,
        items: bank.accountNumber
          ? [
              { label: 'Bank', value: label(lookups.bankNames, bank.bankName) },
              { label: 'Account number', value: bank.accountNumber },
              { label: 'IFSC', value: orDash(bank.ifscCode) },
              { label: 'Holder name', value: orDash(bank.accountHolderName) },
            ]
          : [],
      },
    ],
    skills: career.skills,
    documents: toDocuments(profile.documents),
    photoDocumentId:
      profile.documents.find(
        document => document.type === ECandidateDocumentType.PROFILE_PICTURE
      )?.id ?? null,
    history: detail.history.map(toHistoryItem),
    moves: toMoveActions(detail.allowedMoves),
  };
};
