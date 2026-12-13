import { ECandidateApplicationStatus } from '@features/career-portal/types/candidate-application.enum';
import { ECandidateDocumentType } from '@features/career-portal/types/candidate-profile.enum';
import { ECandidateTestStatus } from '@features/career-portal/types/candidate-test.enum';
import { EInterviewStatus } from '@features/career-portal/types/candidate-interview.enum';
import {
  INTERVIEW_MODE_META,
  INTERVIEW_ROUND_LABELS,
} from '@features/career-portal/constants/career-interview.constants';
import { formatInterviewTime } from '@features/career-portal/utils/candidate-interview.util';
import {
  formatMoney,
  toCounterAsks,
  formatOfferDay,
  toOfferChangeLines,
} from '@features/career-portal/utils/candidate-offer.util';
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
  JOB_APPLICATION_CLOSURE_TEXT,
  JOB_APPLICATION_DOCUMENT_LABELS,
  JOB_APPLICATION_HISTORY_DOT,
  JOB_APPLICATION_HISTORY_TEXT,
  JOB_APPLICATION_HR_TRANSITIONS,
  JOB_APPLICATION_MOVE_ACTIONS,
  JOB_APPLICATION_PIPELINE_INDEX,
  JOB_APPLICATION_PIPELINE_STEPS,
  JOB_APPLICATION_REOPENABLE_TARGETS,
  JOB_APPLICATION_STATUS_LABELS,
  JOB_APPLICATION_STEP_CLASS,
  JOB_APPLICATION_STEP_NOTES,
  JOB_APPLICATION_STEP_NOW_NOTES,
  JOB_APPLICATION_STEP_INTERVIEW_NOTES,
  JOB_APPLICATION_STEP_TEST_NOTES,
} from '../constants/job-application.constants';
import { JOB_APPLICATION_SKIP_HISTORY_TITLE } from '../constants/job-application-skip.constants';
import {
  EApplicationActorType,
  EApplicationHistoryKind,
  EJobApplicationStepState,
} from '../types/job-application.enum';
import {
  IJobApplicationDetailResponseDto,
  IJobApplicationEventDto,
  IJobApplicationGetBaseResponseDto,
} from '../types/job-application.dto';
import {
  IJobApplication,
  IJobApplicationClosure,
  IJobApplicationDetailView,
  IJobApplicationDocumentItem,
  IJobApplicationHistoryItem,
  IJobApplicationInfoItem,
  IJobApplicationLookups,
  IJobApplicationMoveAction,
  IJobApplicationProgress,
} from '../types/job-application.interface';
import { IJobApplicationOfferCandidateCard } from '../types/job-application-offer.interface';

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

/** "Graduate Engineer Trainee · Noida · Full time" */
export const toJobMeta = (
  job: IJobApplicationDetailResponseDto['job']
): string =>
  [
    job.designationLabel,
    job.location,
    getMappedValueFromArrayOfObjects(
      JOB_EMPLOYMENT_TYPE_DATA,
      job.employmentType
    ),
  ]
    .filter(Boolean)
    .join(' · ');

/** The candidate card on top of the offer page. */
export const toOfferCandidateCard = (
  detail: IJobApplicationDetailResponseDto
): IJobApplicationOfferCandidateCard => {
  const name = fullName(detail.candidate);
  return {
    name,
    initials: toInitials(name),
    email: detail.candidate.email,
    phone: detail.candidate.phone,
    jobTitle: detail.job.title,
    jobMeta: toJobMeta(detail.job),
  };
};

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

const PIPE = JOB_APPLICATION_PIPELINE_INDEX;

/** Where a live application sits in the pipeline. */
const pipelineIndex = (
  status: ECandidateApplicationStatus,
  testStatus: ECandidateTestStatus | null
): number => {
  switch (status) {
    case ECandidateApplicationStatus.IN_REVIEW:
      return PIPE.REVIEW;
    case ECandidateApplicationStatus.SHORTLISTED:
      return testStatus ? PIPE.TEST : PIPE.SHORTLIST;
    case ECandidateApplicationStatus.INTERVIEW:
      return PIPE.INTERVIEW;
    case ECandidateApplicationStatus.OFFERED:
      return PIPE.OFFER;
    case ECandidateApplicationStatus.HIRED:
      return PIPE.HIRED;
    default:
      return PIPE.APPLIED;
  }
};

/** The step a rejection or withdrawal from this status counts against. */
const stopIndex = (
  previous: ECandidateApplicationStatus | null | undefined,
  testStatus: ECandidateTestStatus | null
): number => {
  const afterTest =
    testStatus === ECandidateTestStatus.PASSED ? PIPE.INTERVIEW : PIPE.TEST;
  switch (previous) {
    case ECandidateApplicationStatus.SHORTLISTED:
      return afterTest;
    case ECandidateApplicationStatus.INTERVIEW:
      return PIPE.INTERVIEW;
    case ECandidateApplicationStatus.OFFERED:
      return PIPE.OFFER;
    case ECandidateApplicationStatus.APPLIED:
    case ECandidateApplicationStatus.IN_REVIEW:
      return PIPE.REVIEW;
    default:
      return testStatus ? afterTest : PIPE.REVIEW;
  }
};

/** The state of the step the application is on. */
const reachedState = (
  record: IJobApplicationGetBaseResponseDto,
  index: number
): EJobApplicationStepState => {
  if (record.status === ECandidateApplicationStatus.REJECTED) {
    return EJobApplicationStepState.FAILED;
  }
  if (record.status === ECandidateApplicationStatus.WITHDRAWN) {
    return EJobApplicationStepState.STOPPED;
  }
  if (record.status === ECandidateApplicationStatus.HIRED) {
    return EJobApplicationStepState.DONE;
  }
  if (index === PIPE.INTERVIEW) {
    switch (record.interviewStatus) {
      case EInterviewStatus.COMPLETED:
      case EInterviewStatus.ON_HOLD:
        return EJobApplicationStepState.WAITING;
      case EInterviewStatus.FAILED:
        return EJobApplicationStepState.FAILED;
      default:
        return EJobApplicationStepState.CURRENT;
    }
  }
  if (index !== PIPE.TEST) {
    return EJobApplicationStepState.CURRENT;
  }
  switch (record.testStatus) {
    case ECandidateTestStatus.PASSED:
      return EJobApplicationStepState.DONE;
    case ECandidateTestStatus.FAILED:
      return EJobApplicationStepState.FAILED;
    case ECandidateTestStatus.SUBMITTED:
      return EJobApplicationStepState.WAITING;
    default:
      return EJobApplicationStepState.CURRENT;
  }
};

const stepState = (
  i: number,
  index: number,
  atIndex: EJobApplicationStepState
): EJobApplicationStepState => {
  if (i < index) {
    return EJobApplicationStepState.DONE;
  }
  return i === index ? atIndex : EJobApplicationStepState.UPCOMING;
};

/** The short line next to a step: what it means for this application. */
const stepNote = (
  record: IJobApplicationGetBaseResponseDto,
  i: number,
  index: number,
  state: EJobApplicationStepState
): string => {
  if (state === EJobApplicationStepState.UPCOMING) {
    return '';
  }
  if (i === PIPE.APPLIED) {
    return state === EJobApplicationStepState.CURRENT
      ? `${formatDate(record.appliedAt)} · ${JOB_APPLICATION_STEP_NOW_NOTES[i]}`
      : formatDate(record.appliedAt);
  }
  if (i === PIPE.INTERVIEW) {
    const status = record.interviewStatus;
    if (
      status &&
      status !== EInterviewStatus.CANCELLED &&
      record.interviewRound &&
      record.interviewScheduledAt
    ) {
      return JOB_APPLICATION_STEP_INTERVIEW_NOTES[status](
        record.interviewRound,
        formatDate(record.interviewScheduledAt)
      );
    }
  }
  if (i === PIPE.TEST) {
    if (record.testStatus) {
      return JOB_APPLICATION_STEP_TEST_NOTES[record.testStatus];
    }
    if (i < index) {
      return JOB_APPLICATION_STEP_NOTES.SKIPPED;
    }
  }
  switch (state) {
    case EJobApplicationStepState.FAILED:
      return JOB_APPLICATION_STEP_NOTES.REJECTED;
    case EJobApplicationStepState.STOPPED:
      return JOB_APPLICATION_STEP_NOTES.WITHDRAWN;
    case EJobApplicationStepState.CURRENT:
      return JOB_APPLICATION_STEP_NOW_NOTES[i];
    default:
      return JOB_APPLICATION_STEP_NOTES.DONE;
  }
};

/** Applied → Review → Shortlist → Test → Interview → Offer → Hired, each with a short note. */
export const toJobApplicationProgress = (
  record: IJobApplicationGetBaseResponseDto
): IJobApplicationProgress => {
  const isStopped =
    record.status === ECandidateApplicationStatus.REJECTED ||
    record.status === ECandidateApplicationStatus.WITHDRAWN;
  const index = isStopped
    ? stopIndex(record.previousStatus, record.testStatus)
    : pipelineIndex(record.status, record.testStatus);
  const atIndex = reachedState(record, index);

  return {
    steps: JOB_APPLICATION_PIPELINE_STEPS.map((step, i) => {
      const state = stepState(i, index, atIndex);
      return {
        label: step,
        note: stepNote(record, i, index, state),
        stateClass: JOB_APPLICATION_STEP_CLASS[state],
      };
    }),
  };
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
  progress: toJobApplicationProgress(record),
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

/** The line under an interview step: when and how, the move, or the rating. */
const interviewHistoryDetail = (
  kind: EApplicationHistoryKind,
  interview: NonNullable<IJobApplicationEventDto['interview']>
): string | null => {
  const text = JOB_APPLICATION_HISTORY_TEXT;
  switch (kind) {
    case EApplicationHistoryKind.INTERVIEW_SCHEDULED:
      return text.INTERVIEW_SETUP(
        formatInterviewTime(interview.scheduledAt),
        interview.durationMinutes,
        INTERVIEW_MODE_META[interview.mode].label,
        interview.interviewerName
      );
    case EApplicationHistoryKind.INTERVIEW_RESCHEDULED:
      return interview.previousScheduledAt
        ? text.INTERVIEW_MOVED(
            formatInterviewTime(interview.previousScheduledAt),
            formatInterviewTime(interview.scheduledAt)
          )
        : null;
    case EApplicationHistoryKind.INTERVIEW_COMPLETED:
      return interview.rating === null
        ? null
        : text.INTERVIEW_RATING(interview.rating);
    default:
      return null;
  }
};

const isInterviewKind = (
  kind: EApplicationHistoryKind
): kind is keyof typeof JOB_APPLICATION_HISTORY_TEXT.INTERVIEW_TITLE =>
  kind in JOB_APPLICATION_HISTORY_TEXT.INTERVIEW_TITLE;

const isOfferKind = (
  kind: EApplicationHistoryKind
): kind is keyof typeof JOB_APPLICATION_HISTORY_TEXT.OFFER_TITLE =>
  kind in JOB_APPLICATION_HISTORY_TEXT.OFFER_TITLE;

/** The money and joining date of a sent offer, or what the candidate asked for. */
const offerHistoryDetail = (
  kind: EApplicationHistoryKind,
  offer: NonNullable<IJobApplicationEventDto['offer']>
): string | null => {
  const text = JOB_APPLICATION_HISTORY_TEXT;
  switch (kind) {
    case EApplicationHistoryKind.OFFER_SENT:
    case EApplicationHistoryKind.OFFER_REVISED:
      return text.OFFER_TERMS(
        formatMoney(offer.grossSalary),
        formatMoney(offer.annualCtc),
        formatOfferDay(offer.joiningDate)
      );
    case EApplicationHistoryKind.OFFER_COUNTERED:
      return (
        toCounterAsks({
          expectedGross: offer.counterGross,
          joiningDate: offer.counterJoiningDate,
          noticePeriodDays: offer.counterNoticePeriodDays ?? null,
          message: '',
          at: '',
        }).join(' · ') || null
      );
    case EApplicationHistoryKind.OFFER_AMENDED:
      return toOfferChangeLines(offer.changes).join(' · ') || null;
    default:
      return null;
  }
};

const isJoiningKind = (
  kind: EApplicationHistoryKind
): kind is keyof typeof JOB_APPLICATION_HISTORY_TEXT.JOINING_TITLE =>
  kind in JOB_APPLICATION_HISTORY_TEXT.JOINING_TITLE;

const isTestKind = (
  kind: EApplicationHistoryKind
): kind is keyof typeof JOB_APPLICATION_HISTORY_TEXT.TITLE =>
  kind in JOB_APPLICATION_HISTORY_TEXT.TITLE;

/** "Passed → Failed" for a corrected result. */
const resultChangeDetail = (
  change: IJobApplicationEventDto['resultChange']
): string | null => {
  if (!change) {
    return null;
  }
  const names = JOB_APPLICATION_HISTORY_TEXT.RESULT_NAMES;
  return JOB_APPLICATION_HISTORY_TEXT.RESULT_CHANGE(
    names[change.from] ?? change.from,
    names[change.to] ?? change.to
  );
};

/** Title and detail line of a history row. */
const historyHeading = (
  event: IJobApplicationEventDto
): { title: string; detail: string | null } => {
  const { kind, test, interview, offer, joining, resultChange } = event;
  if (isJoiningKind(kind) && joining) {
    const text = JOB_APPLICATION_HISTORY_TEXT;
    return {
      title: text.JOINING_TITLE[kind],
      detail:
        kind === EApplicationHistoryKind.JOINED && joining.employeeId
          ? text.JOINING_EMPLOYEE(joining.employeeId)
          : text.JOINING_REF(joining.refNumber),
    };
  }
  if (isOfferKind(kind) && offer) {
    return {
      title: JOB_APPLICATION_HISTORY_TEXT.OFFER_TITLE[kind](offer.version),
      detail: offerHistoryDetail(kind, offer),
    };
  }
  if (isInterviewKind(kind) && interview) {
    return {
      title: JOB_APPLICATION_HISTORY_TEXT.INTERVIEW_TITLE[kind](
        interview.roundNumber,
        INTERVIEW_ROUND_LABELS[interview.roundType]
      ),
      detail: resultChange
        ? resultChangeDetail(resultChange)
        : interviewHistoryDetail(kind, interview),
    };
  }
  if (isTestKind(kind) && test) {
    return {
      title: JOB_APPLICATION_HISTORY_TEXT.TITLE[kind](test.number),
      detail: resultChange
        ? resultChangeDetail(resultChange)
        : testHistoryDetail(kind, test),
    };
  }
  const skipTitle = JOB_APPLICATION_SKIP_HISTORY_TITLE[kind];
  if (skipTitle) {
    return { title: skipTitle, detail: null };
  }
  return {
    title: event.toStatus ? JOB_APPLICATION_STATUS_LABELS[event.toStatus] : '',
    detail: null,
  };
};

/** A status change, or a step of a test, interview, offer or joining, as a history row. */
const toHistoryItem = (
  event: IJobApplicationEventDto
): IJobApplicationHistoryItem => {
  const { title, detail } = historyHeading(event);
  return {
    id: event.id,
    title,
    detail,
    note: event.note,
    byLine: historyByLine(event),
    at: dateTimeLabel.format(new Date(event.createdAt)),
    dotClass: JOB_APPLICATION_HISTORY_DOT[event.kind],
  };
};

/** The latest rejection or withdrawal, with its reason and who did it. */
const toClosure = (
  detail: IJobApplicationDetailResponseDto
): IJobApplicationClosure | null => {
  const isRejected = detail.status === ECandidateApplicationStatus.REJECTED;
  if (!isRejected && detail.status !== ECandidateApplicationStatus.WITHDRAWN) {
    return null;
  }
  // History comes newest first.
  const event = detail.history.find(
    item =>
      item.kind === EApplicationHistoryKind.STATUS &&
      item.toStatus === detail.status
  );
  const text = JOB_APPLICATION_CLOSURE_TEXT;
  return {
    title: isRejected ? text.REJECTED : text.WITHDRAWN,
    reason: event?.note ?? text.NO_REASON,
    byLine: event ? historyByLine(event) : '',
    at: event ? dateTimeLabel.format(new Date(event.createdAt)) : '',
    isRejected,
  };
};

/** Rejected: back to where it was rejected from, as the API does. */
const toReopenTarget = (
  detail: IJobApplicationDetailResponseDto
): ECandidateApplicationStatus | null => {
  if (detail.status !== ECandidateApplicationStatus.REJECTED) {
    return null;
  }
  // History comes newest first.
  const from = detail.history.find(
    item =>
      item.kind === EApplicationHistoryKind.STATUS &&
      item.toStatus === ECandidateApplicationStatus.REJECTED
  )?.fromStatus;
  return from && JOB_APPLICATION_REOPENABLE_TARGETS.includes(from)
    ? from
    : ECandidateApplicationStatus.IN_REVIEW;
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
  const photo = profile.documents.find(
    document => document.type === ECandidateDocumentType.PROFILE_PICTURE
  );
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
    jobMeta: toJobMeta(job),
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
    photoDocumentId: photo?.id ?? null,
    photoFileName: photo?.fileName ?? null,
    history: detail.history.map(toHistoryItem),
    moves: toMoveActions(detail.allowedMoves),
    closure: toClosure(detail),
    reopenTo: toReopenTarget(detail),
    skips: detail.skips,
  };
};
