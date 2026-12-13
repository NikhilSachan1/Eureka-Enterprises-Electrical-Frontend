import {
  EJobApplicationCardNoteTone,
  EJobApplicationStageTone,
  ERecruitmentViewer,
} from '@features/recruitment-shared/types/recruitment-card.enum';
import {
  IJobApplicationCardField,
  IRecruitmentCardContext,
  IRecruitmentInterviewFacts,
  IRecruitmentTestFacts,
} from '@features/recruitment-shared/types/recruitment-card.interface';
import {
  toCardNote,
  toCardStep,
} from '@features/recruitment-shared/utils/job-application-card.util';
import {
  CAREER_APPLICATION_MESSAGES,
  CAREER_APPLICATION_STATUS_META,
} from '../constants/career-application.constants';
import {
  CAREER_INTERVIEW_STATUS_META,
  CAREER_INTERVIEW_TEXT,
} from '../constants/career-interview.constants';
import { INTERVIEW_ROUND_LABELS } from '@features/recruitment-shared/constants/interview.constants';
import { CAREER_JOINING_TEXT } from '../constants/career-joining.constants';
import {
  OFFER_EXPIRED_META,
  OFFER_STATUS_META,
} from '@features/recruitment-shared/constants/offer.constants';
import {
  CAREER_CARD_TEXT,
  CAREER_CLOSING_STATUSES,
  CAREER_NOTE_STAGE,
  CAREER_PROGRESS_STYLE,
} from '../constants/career-stage.constants';
import {
  CAREER_TEST_MESSAGES,
  CAREER_TEST_STATUS_META,
} from '../constants/career-test.constants';
import { ICandidateApplicationDto } from '../types/candidate-application.dto';
import {
  ECandidateApplicationStatus,
  ECareerActorType,
  ECareerFeedActionKind,
  ECareerSkipStage,
  ECareerStage,
} from '@features/recruitment-shared/types/candidate-application.enum';
import { EInterviewStatus } from '@features/recruitment-shared/types/candidate-interview.enum';
import { ECandidateTestStatus } from '@features/recruitment-shared/types/candidate-test.enum';
import { EOfferStatus } from '@features/recruitment-shared/types/candidate-offer.enum';
import { EJoiningStatus } from '@features/recruitment-shared/types/candidate-joining.enum';
import {
  ICareerFeedAction,
  ICareerStageCardView,
} from '../types/candidate.interface';
import { formatCareerDateTime } from '@features/recruitment-shared/utils/recruitment-format.util';
import { formatInterviewTime } from '@features/recruitment-shared/utils/candidate-interview.util';
import { toTestCardBody } from '@features/recruitment-shared/utils/test-card.util';
import { toInterviewCardBody } from '@features/recruitment-shared/utils/interview-card.util';
import { toOfferCardBody } from '@features/recruitment-shared/utils/offer-card.util';
import { toJoiningCardBody } from '@features/recruitment-shared/utils/joining-card.util';
import { formatOfferDay } from '@features/recruitment-shared/utils/candidate-offer.util';

const TEXT = CAREER_CARD_TEXT;
const NOTE = EJobApplicationCardNoteTone;
const STAGE = EJobApplicationStageTone;

type TApplication = ICandidateApplicationDto;
type TMove = TApplication['timeline'][number];

const time = (value: string): number => new Date(value).getTime();
const when = (value: string): string => formatCareerDateTime(value);

const card = (
  key: string,
  at: string,
  icon: string,
  title: string,
  extra: Partial<ICareerStageCardView> = {}
): ICareerStageCardView => ({
  key,
  at: time(at),
  icon,
  title,
  subtitle: null,
  statusLabel: null,
  statusTone: STAGE.IDLE,
  flag: null,
  fields: [],
  steps: [],
  notes: [],
  isMuted: false,
  actions: [],
  ...extra,
});

const action = (
  kind: ECareerFeedActionKind,
  target: string,
  label: string,
  icon: string
): ICareerFeedAction => ({ kind, target, label, icon });

const field = (
  meta: { label: string; icon: string },
  value: string,
  extra: Partial<IJobApplicationCardField> = {}
): IJobApplicationCardField => ({ ...meta, value, ...extra });

// ==================== Status changes ====================

const moveTone = (
  status: ECandidateApplicationStatus
): EJobApplicationCardNoteTone => {
  switch (status) {
    case ECandidateApplicationStatus.REJECTED:
      return NOTE.DANGER;
    case ECandidateApplicationStatus.WITHDRAWN:
      return NOTE.NEUTRAL;
    case ECandidateApplicationStatus.APPLIED:
    case ECandidateApplicationStatus.IN_REVIEW:
      return NOTE.INFO;
    default:
      return NOTE.SUCCESS;
  }
};

const moveBy = (move: TMove): string | null =>
  move.actorType === ECareerActorType.CANDIDATE
    ? TEXT.YOU
    : move.actorType === ECareerActorType.SYSTEM
      ? null
      : move.byName || null;

const moveLabel = (move: TMove): string =>
  move.fromStatus === ECandidateApplicationStatus.REJECTED &&
  !CAREER_CLOSING_STATUSES.includes(move.status)
    ? CAREER_APPLICATION_MESSAGES.REOPENED
    : CAREER_PROGRESS_STYLE[move.status].label;

/** A rejection or withdrawal sits on the stage it happened at; anything else on the stage it moved to. */
const stageOfMove = (move: TMove, fallback: ECareerStage): ECareerStage =>
  (CAREER_CLOSING_STATUSES.includes(move.status) && move.fromStatus
    ? CAREER_NOTE_STAGE[move.fromStatus]
    : CAREER_NOTE_STAGE[move.status]) ?? fallback;

/** The moves told elsewhere: the offer and joining cards have their own steps. */
const TOLD_ELSEWHERE: readonly ECandidateApplicationStatus[] = [
  ECandidateApplicationStatus.OFFERED,
  ECandidateApplicationStatus.HIRED,
];

/** The status changes of one stage as timeline steps, and HR's notes on them. */
const movesCard = (
  application: TApplication,
  moves: TMove[],
  key: string,
  title: string,
  icon: string,
  extra: Partial<ICareerStageCardView> = {}
): ICareerStageCardView | null => {
  if (!moves.length && !extra.fields?.length) {
    return null;
  }
  const steps = moves.map(move => {
    const style = CAREER_PROGRESS_STYLE[move.status];
    return toCardStep(
      { label: moveLabel(move), icon: style.icon },
      when(move.at),
      moveBy(move),
      moveTone(move.status)
    );
  });
  const notes = moves.flatMap(move => {
    const message = application.hrMessages.find(
      m =>
        m.at === move.at &&
        m.status === move.status &&
        m.fromStatus === move.fromStatus
    );
    if (!message) {
      return [];
    }
    const isReversed =
      move.status === ECandidateApplicationStatus.REJECTED &&
      application.timeline.some(
        later =>
          time(later.at) > time(move.at) &&
          later.fromStatus === ECandidateApplicationStatus.REJECTED
      );
    return [
      toCardNote({
        label: isReversed
          ? TEXT.APPLICATION.REVERSED(moveLabel(move))
          : moveLabel(move),
        text: message.note,
        byName: message.byName,
        at: when(message.at),
        tone: isReversed ? NOTE.NEUTRAL : moveTone(move.status),
      }),
    ];
  });
  const latest = moves.at(-1)?.at ?? application.appliedAt;
  return card(key, latest, icon, title, { steps, notes, ...extra });
};

/** Applied, in review, shortlisted: where the application stands before the test. */
const applicationCard = (
  application: TApplication,
  moves: TMove[]
): ICareerStageCardView | null => {
  const { job, status } = application;
  const closedHere = moves.some(move =>
    CAREER_CLOSING_STATUSES.includes(move.status)
  );
  const meta = CAREER_APPLICATION_STATUS_META[status];
  const tone =
    status === ECandidateApplicationStatus.REJECTED
      ? STAGE.FAILED
      : status === ECandidateApplicationStatus.WITHDRAWN
        ? STAGE.CANCELLED
        : status === ECandidateApplicationStatus.APPLIED ||
            status === ECandidateApplicationStatus.IN_REVIEW
          ? STAGE.WAITING
          : STAGE.DONE;
  const isPast =
    !closedHere &&
    status !== ECandidateApplicationStatus.APPLIED &&
    status !== ECandidateApplicationStatus.IN_REVIEW;
  return movesCard(
    application,
    moves,
    'application',
    TEXT.APPLICATION.TITLE,
    'pi pi-file-edit',
    {
      subtitle: TEXT.APPLICATION.APPLIED(when(application.appliedAt)),
      statusLabel: isPast
        ? CAREER_APPLICATION_STATUS_META[
            ECandidateApplicationStatus.SHORTLISTED
          ].label
        : meta.label,
      statusTone: isPast ? STAGE.DONE : tone,
      fields: [
        field(TEXT.APPLICATION.FIELD.JOB, job.title),
        field(TEXT.APPLICATION.FIELD.LOCATION, job.location),
        field(TEXT.APPLICATION.FIELD.APPLIED, when(application.appliedAt)),
      ],
    }
  );
};

// ==================== Tests ====================

const TEST_TONE: Record<ECandidateTestStatus, EJobApplicationStageTone> = {
  [ECandidateTestStatus.SENT]: STAGE.ACTION,
  [ECandidateTestStatus.IN_PROGRESS]: STAGE.ACTION,
  [ECandidateTestStatus.SUBMITTED]: STAGE.WAITING,
  [ECandidateTestStatus.PASSED]: STAGE.DONE,
  [ECandidateTestStatus.FAILED]: STAGE.FAILED,
  [ECandidateTestStatus.CANCELLED]: STAGE.CANCELLED,
};

/** The candidate reads every card as "You". */
const CANDIDATE_CARD: IRecruitmentCardContext = {
  viewer: ERecruitmentViewer.CANDIDATE,
  candidateName: '',
};

type TTest = TApplication['tests'][number];

/** The candidate's test, as the shared card reads it (no pass marks or answer counts). */
const toTestFacts = (test: TTest): IRecruitmentTestFacts => ({
  status: test.status,
  questionCount: test.questionCount,
  marksPerQuestion: null,
  totalMarks: test.totalMarks,
  passMarks: null,
  durationMinutes: test.durationMinutes,
  score: test.score,
  correctCount: null,
  answeredCount: null,
  sent: { at: test.sentAt, byName: null },
  startedAt: test.startedAt ?? null,
  submittedAt: test.submittedAt ?? null,
  isAutoSubmitted: test.isAutoSubmitted ?? false,
  autoSubmitReason: test.autoSubmitReason ?? null,
  tabSwitchCount: test.tabSwitchCount ?? 0,
  tabSwitchLimit: test.tabSwitchLimit ?? null,
  decision: test.decision ?? null,
  resultChanges: test.resultChanges ?? [],
});

/** One test card per test, newest first: the same body HR sees, told to the candidate. */
const testCards = (application: TApplication): ICareerStageCardView[] =>
  application.tests.map((test, i) => {
    const meta = CAREER_TEST_STATUS_META[test.status];
    const { actionLabel } = meta;
    return card(
      test.id,
      test.sentAt,
      'pi pi-list-check',
      CAREER_TEST_MESSAGES.TITLE(application.tests.length - i),
      {
        subtitle: TEXT.TEST.SUBTITLE(when(test.sentAt)),
        statusLabel: meta.label,
        statusTone: TEST_TONE[test.status],
        flag: i === 0 && application.tests.length > 1 ? TEXT.LATEST : null,
        isMuted: test.status === ECandidateTestStatus.CANCELLED,
        ...toTestCardBody(toTestFacts(test), CANDIDATE_CARD),
        actions: actionLabel
          ? [
              action(
                ECareerFeedActionKind.TEST,
                test.id,
                actionLabel,
                'pi pi-play'
              ),
            ]
          : [],
      }
    );
  });

/** HR skipped the MCQ test or the interviews: the reason, who and when. */
const skipCards = (
  application: TApplication,
  stage: ECareerSkipStage
): ICareerStageCardView[] =>
  application.skips
    .filter(skip => skip.stage === stage)
    .map((skip, i) =>
      card(
        `skip-${stage}-${i}`,
        skip.at,
        'pi pi-forward',
        TEXT.SKIP.TITLE[stage],
        {
          subtitle: skip.isActive
            ? TEXT.SKIP.SUBTITLE(when(skip.at))
            : `${TEXT.SKIP.SUBTITLE(when(skip.at))} · ${TEXT.SKIP.LATER[stage]}`,
          statusLabel: skip.isActive
            ? TEXT.SKIP.STATUS
            : TEXT.SKIP.STATUS_EARLIER,
          statusTone: skip.isActive ? STAGE.INFO : STAGE.CANCELLED,
          isMuted: !skip.isActive,
          notes: [
            toCardNote({
              label: TEXT.REASON,
              text: skip.reason,
              byName: skip.byName,
              at: when(skip.at),
              tone: NOTE.INFO,
            }),
          ],
        }
      )
    );

// ==================== Interviews ====================

const ROUND_TONE: Record<EInterviewStatus, EJobApplicationStageTone> = {
  [EInterviewStatus.SCHEDULED]: STAGE.ACTION,
  [EInterviewStatus.COMPLETED]: STAGE.WAITING,
  [EInterviewStatus.ON_HOLD]: STAGE.WAITING,
  [EInterviewStatus.PASSED]: STAGE.DONE,
  [EInterviewStatus.FAILED]: STAGE.FAILED,
  [EInterviewStatus.CANCELLED]: STAGE.CANCELLED,
};

type TRound = TApplication['interviews'][number];

/** The candidate's round, as the shared card reads it (no feedback, holds or corrections). */
const toInterviewFacts = (round: TRound): IRecruitmentInterviewFacts => ({
  status: round.status,
  roundNumber: round.roundNumber,
  roundType: round.roundType,
  scheduledAt: round.scheduledAt,
  durationMinutes: round.durationMinutes,
  mode: round.mode,
  interviewerName: round.interviewerName,
  location: round.location,
  meetingLink: round.meetingLink,
  candidateNote: round.candidateNote,
  scheduled: round.createdAt ? { at: round.createdAt, byName: null } : null,
  completedAt: null,
  reschedules: round.rescheduled
    ? [{ ...round.rescheduled, scheduledAt: round.scheduledAt }]
    : [],
  hold: null,
  result: round.result ? { ...round.result, status: round.status } : null,
  resultChanges: [],
  cancel: round.cancelled,
  rating: null,
  feedback: null,
});

/** One round per card: the same body HR sees, without the internal feedback. */
const roundCards = (
  application: TApplication,
  now: number
): ICareerStageCardView[] =>
  application.interviews.map(round => {
    const meta = CAREER_INTERVIEW_STATUS_META[round.status];
    const isOpen = round.status === EInterviewStatus.SCHEDULED;
    return card(
      round.id,
      round.createdAt ?? round.scheduledAt,
      'pi pi-users',
      CAREER_INTERVIEW_TEXT.TITLE(
        round.roundNumber,
        INTERVIEW_ROUND_LABELS[round.roundType]
      ),
      {
        subtitle: formatInterviewTime(round.scheduledAt),
        statusLabel: meta.label,
        statusTone: ROUND_TONE[round.status],
        flag: isOpen && time(round.scheduledAt) > now ? TEXT.UPCOMING : null,
        isMuted: round.status === EInterviewStatus.CANCELLED,
        ...toInterviewCardBody(toInterviewFacts(round), CANDIDATE_CARD),
        actions:
          isOpen && round.meetingLink
            ? [
                action(
                  ECareerFeedActionKind.URL,
                  round.meetingLink,
                  TEXT.ROUND.JOIN,
                  'pi pi-video'
                ),
              ]
            : [],
      }
    );
  });

// ==================== Offer and joining ====================

const OFFER_STAGE_TONE: Record<EOfferStatus, EJobApplicationStageTone> = {
  [EOfferStatus.SENT]: STAGE.ACTION,
  [EOfferStatus.COUNTERED]: STAGE.WAITING,
  [EOfferStatus.ACCEPTED]: STAGE.DONE,
  [EOfferStatus.DECLINED]: STAGE.FAILED,
  [EOfferStatus.REVISED]: STAGE.CANCELLED,
  [EOfferStatus.WITHDRAWN]: STAGE.CANCELLED,
};

/** The newest offer: the same body HR sees, with the letter and the salary breakup. */
const offerCard = (application: TApplication): ICareerStageCardView | null => {
  const { offer } = application;
  if (!offer) {
    return null;
  }
  const o = TEXT.OFFER;
  const meta = offer.isExpired
    ? OFFER_EXPIRED_META
    : OFFER_STATUS_META[offer.status];
  return card(offer.id, offer.sentAt, 'pi pi-file', o.TITLE(offer.version), {
    subtitle: o.SUBTITLE(when(offer.sentAt), offer.sentByName),
    statusLabel: meta.label,
    statusTone: offer.isExpired
      ? STAGE.CANCELLED
      : OFFER_STAGE_TONE[offer.status],
    isMuted:
      offer.status === EOfferStatus.REVISED ||
      offer.status === EOfferStatus.WITHDRAWN,
    ...toOfferCardBody(offer, offer.events ?? [], CANDIDATE_CARD),
    actions: [
      action(
        ECareerFeedActionKind.OFFER_LETTER,
        offer.id,
        o.LETTER,
        'pi pi-file-pdf'
      ),
      action(
        ECareerFeedActionKind.SALARY_BREAKUP,
        offer.id,
        o.BREAKUP,
        'pi pi-table'
      ),
    ],
  });
};

const JOINING_STAGE_TONE: Record<EJoiningStatus, EJobApplicationStageTone> = {
  [EJoiningStatus.SENT]: STAGE.ACTION,
  [EJoiningStatus.ACCEPTED]: STAGE.DONE,
  [EJoiningStatus.JOINED]: STAGE.DONE,
  [EJoiningStatus.CANCELLED]: STAGE.CANCELLED,
};

/** The appointment letter, once HR released it: the same body HR sees. */
const joiningCard = (
  application: TApplication
): ICareerStageCardView | null => {
  const { offer } = application;
  if (!offer?.joiningStatus) {
    return null;
  }
  const j = TEXT.JOINING;
  const events = offer.joiningEvents ?? [];
  return card(
    `joining-${offer.id}`,
    events[0]?.at ?? offer.sentAt,
    'pi pi-id-card',
    j.TITLE,
    {
      subtitle: j.SUBTITLE(formatOfferDay(offer.joiningDate)),
      statusLabel: CAREER_JOINING_TEXT.STATUS[offer.joiningStatus].label,
      statusTone: JOINING_STAGE_TONE[offer.joiningStatus],
      ...toJoiningCardBody(
        {
          joiningDate: offer.joiningDate,
          refNumber: null,
          issuedAt: null,
          acceptedAt: null,
          joinedAt: null,
          employeeId: null,
          nextEmployeeId: null,
          designation: offer.designation,
          workLocation: offer.workLocation,
          events,
        },
        CANDIDATE_CARD
      ),
      actions: [
        action(
          ECareerFeedActionKind.APPOINTMENT_LETTER,
          offer.id,
          j.VIEW,
          'pi pi-file-pdf'
        ),
      ],
    }
  );
};

// ==================== Per stage ====================

const newestFirst = (
  cards: (ICareerStageCardView | null)[]
): ICareerStageCardView[] =>
  cards
    .filter((item): item is ICareerStageCardView => item !== null)
    .sort((a, b) => b.at - a.at);

/** Every stage's cards, newest first: the same cards HR sees, told to the candidate. */
export const toStageCards = (
  application: TApplication,
  fallback: ECareerStage,
  now: number = Date.now()
): Partial<Record<ECareerStage, ICareerStageCardView[]>> => {
  const movesOf = (stage: ECareerStage): TMove[] =>
    application.timeline.filter(
      move =>
        stageOfMove(move, fallback) === stage &&
        (!TOLD_ELSEWHERE.includes(move.status) ||
          application.hrMessages.some(m => m.at === move.at))
    );
  const updates = (stage: ECareerStage): ICareerStageCardView | null =>
    movesCard(
      application,
      movesOf(stage),
      `updates-${stage}`,
      TEXT.APPLICATION.UPDATES,
      'pi pi-history'
    );
  return {
    [ECareerStage.APPLICATION]: newestFirst([
      applicationCard(application, movesOf(ECareerStage.APPLICATION)),
    ]),
    [ECareerStage.TEST]: newestFirst([
      updates(ECareerStage.TEST),
      ...testCards(application),
      ...skipCards(application, ECareerSkipStage.TEST),
    ]),
    [ECareerStage.INTERVIEW]: newestFirst([
      updates(ECareerStage.INTERVIEW),
      ...roundCards(application, now),
      ...skipCards(application, ECareerSkipStage.INTERVIEW),
    ]),
    [ECareerStage.OFFER]: newestFirst([
      updates(ECareerStage.OFFER),
      offerCard(application),
    ]),
    [ECareerStage.JOINING]: newestFirst([
      updates(ECareerStage.JOINING),
      joiningCard(application),
    ]),
  };
};
