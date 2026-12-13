import {
  EJobApplicationCardNoteTone,
  EJobApplicationStageTone,
} from '@features/recruitment-management/job-application-management/types/job-application.enum';
import {
  IJobApplicationCardField,
  IJobApplicationCardNote,
  IJobApplicationCardStep,
} from '@features/recruitment-management/job-application-management/types/job-application.interface';
import {
  toCardNote,
  toCardStep,
} from '@features/recruitment-management/job-application-management/utils/job-application-card.util';
import { JOB_APPLICATION_CARD_VALUE_CLASS } from '@features/recruitment-management/job-application-management/constants/job-application-card.constants';
import {
  CAREER_APPLICATION_MESSAGES,
  CAREER_APPLICATION_STATUS_META,
} from '../constants/career-application.constants';
import {
  CAREER_INTERVIEW_STATUS_META,
  CAREER_INTERVIEW_TEXT,
  INTERVIEW_MODE_META,
  INTERVIEW_ROUND_LABELS,
} from '../constants/career-interview.constants';
import { CAREER_JOINING_TEXT } from '../constants/career-joining.constants';
import {
  OFFER_EXPIRED_META,
  OFFER_STATUS_META,
  OFFER_TEXT,
} from '../constants/career-offer.constants';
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
} from '../types/candidate-application.enum';
import { EInterviewStatus } from '../types/candidate-interview.enum';
import {
  ECandidateAutoSubmitReason,
  ECandidateTestStatus,
} from '../types/candidate-test.enum';
import {
  EOfferActorType,
  EOfferEventKind,
  EOfferStatus,
} from '../types/candidate-offer.enum';
import {
  EJoiningEventKind,
  EJoiningStatus,
} from '../types/candidate-joining.enum';
import {
  ICareerFeedAction,
  ICareerStageCardView,
} from '../types/candidate.interface';
import { formatCareerDateTime } from './career-date.util';
import { formatInterviewTime } from './candidate-interview.util';
import {
  formatMoney,
  formatOfferDay,
  toCounterAsks,
  toOfferChangeLines,
} from './candidate-offer.util';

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

/** Steps in time order, oldest first, as HR's timeline reads. */
const inOrder = (
  dated: { at: string; step: IJobApplicationCardStep }[]
): IJobApplicationCardStep[] =>
  [...dated].sort((a, b) => time(a.at) - time(b.at)).map(item => item.step);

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

const resultWord = (status: ECandidateTestStatus): string =>
  status === ECandidateTestStatus.PASSED
    ? TEXT.TEST.WORD_PASSED
    : TEXT.TEST.WORD_FAILED;

const resultTone = (
  status: ECandidateTestStatus
): EJobApplicationCardNoteTone =>
  status === ECandidateTestStatus.PASSED
    ? NOTE.SUCCESS
    : status === ECandidateTestStatus.FAILED
      ? NOTE.DANGER
      : NOTE.NEUTRAL;

/** One test as HR sees it: score, setup, what happened and HR's reasons. Tests come newest first. */
const testCards = (application: TApplication): ICareerStageCardView[] =>
  application.tests.map((test, i) => {
    const t = TEXT.TEST;
    const meta = CAREER_TEST_STATUS_META[test.status];
    const isScored = test.score !== null;
    const steps: { at: string; step: IJobApplicationCardStep }[] = [
      {
        at: test.sentAt,
        step: toCardStep(t.STEP.SENT, when(test.sentAt), null, NOTE.INFO),
      },
    ];
    const notes: IJobApplicationCardNote[] = [];
    if (test.startedAt) {
      steps.push({
        at: test.startedAt,
        step: toCardStep(
          t.STEP.STARTED,
          when(test.startedAt),
          TEXT.YOU,
          NOTE.INFO
        ),
      });
    }
    if (test.submittedAt) {
      steps.push({
        at: test.submittedAt,
        step: test.isAutoSubmitted
          ? toCardStep(
              t.STEP.AUTO_SUBMITTED,
              when(test.submittedAt),
              null,
              NOTE.WARNING
            )
          : toCardStep(
              t.STEP.SUBMITTED,
              when(test.submittedAt),
              TEXT.YOU,
              NOTE.INFO
            ),
      });
    }
    const count = test.tabSwitchCount ?? 0;
    if (test.isAutoSubmitted) {
      const auto = CAREER_TEST_MESSAGES.AUTO_SUBMIT;
      notes.push(
        toCardNote({
          label: t.NOTE.AUTO_SUBMITTED,
          text:
            test.autoSubmitReason === ECandidateAutoSubmitReason.TAB_SWITCH
              ? auto.TAB_SWITCH(count, test.tabSwitchLimit ?? count)
              : auto.TIME_UP,
          at: test.submittedAt ? when(test.submittedAt) : null,
          tone: NOTE.WARNING,
        })
      );
    } else if (count) {
      notes.push(
        toCardNote({
          label: t.NOTE.AWAY,
          text: CAREER_TEST_MESSAGES.AWAY_NOTE(count),
          tone: NOTE.WARNING,
        })
      );
    }
    const { decision } = test;
    if (decision) {
      const isCancelled = decision.status === ECandidateTestStatus.CANCELLED;
      const isPassed = decision.status === ECandidateTestStatus.PASSED;
      steps.push({
        at: decision.at,
        step: toCardStep(
          isCancelled
            ? t.STEP.CANCELLED
            : isPassed
              ? t.STEP.PASSED
              : t.STEP.FAILED,
          when(decision.at),
          decision.byName,
          resultTone(decision.status)
        ),
      });
      if (decision.note) {
        notes.push(
          toCardNote({
            label: isCancelled
              ? t.NOTE.CANCELLED
              : isPassed
                ? t.NOTE.PASSED
                : t.NOTE.FAILED,
            text: decision.note,
            byName: decision.byName,
            at: when(decision.at),
            tone: resultTone(decision.status),
          })
        );
      }
    }
    (test.resultChanges ?? []).forEach(change => {
      steps.push({
        at: change.at,
        step: toCardStep(
          t.STEP.CHANGED(resultWord(change.to)),
          when(change.at),
          change.byName,
          resultTone(change.to)
        ),
      });
      notes.push(
        toCardNote({
          label: t.NOTE.CHANGED,
          detail: t.NOTE.CHANGED_DETAIL(
            resultWord(change.from),
            resultWord(change.to)
          ),
          text: change.reason,
          byName: change.byName,
          at: when(change.at),
          tone: NOTE.WARNING,
        })
      );
    });
    const { actionLabel } = meta;
    return card(
      test.id,
      test.sentAt,
      'pi pi-list-check',
      CAREER_TEST_MESSAGES.TITLE(application.tests.length - i),
      {
        subtitle: t.SUBTITLE(when(test.sentAt)),
        statusLabel: meta.label,
        statusTone: TEST_TONE[test.status],
        flag: i === 0 && application.tests.length > 1 ? TEXT.LATEST : null,
        isMuted: test.status === ECandidateTestStatus.CANCELLED,
        fields: [
          field(
            t.FIELD.SCORE,
            isScored ? t.SCORE(test.score ?? 0, test.totalMarks) : t.NOT_SCORED,
            {
              valueClass:
                test.status === ECandidateTestStatus.PASSED
                  ? JOB_APPLICATION_CARD_VALUE_CLASS.GOOD
                  : test.status === ECandidateTestStatus.FAILED
                    ? JOB_APPLICATION_CARD_VALUE_CLASS.BAD
                    : undefined,
            }
          ),
          field(t.FIELD.QUESTIONS, `${test.questionCount}`),
          field(t.FIELD.TIME, t.MINUTES(test.durationMinutes)),
        ],
        steps: inOrder(steps),
        notes,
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

const ROUND_NOTE_TONE: Record<EInterviewStatus, EJobApplicationCardNoteTone> = {
  [EInterviewStatus.SCHEDULED]: NOTE.INFO,
  [EInterviewStatus.COMPLETED]: NOTE.INFO,
  [EInterviewStatus.ON_HOLD]: NOTE.WARNING,
  [EInterviewStatus.PASSED]: NOTE.SUCCESS,
  [EInterviewStatus.FAILED]: NOTE.DANGER,
  [EInterviewStatus.CANCELLED]: NOTE.NEUTRAL,
};

/** One round as HR sees it, without the internal feedback. */
const roundCards = (
  application: TApplication,
  now: number
): ICareerStageCardView[] =>
  application.interviews.map(round => {
    const r = TEXT.ROUND;
    const meta = CAREER_INTERVIEW_STATUS_META[round.status];
    const mode = INTERVIEW_MODE_META[round.mode];
    const at = formatInterviewTime(round.scheduledAt);
    const { rescheduled, cancelled, result } = round;
    const isOpen = round.status === EInterviewStatus.SCHEDULED;
    const isCancelled = round.status === EInterviewStatus.CANCELLED;
    const steps: { at: string; step: IJobApplicationCardStep }[] = [];
    const notes: IJobApplicationCardNote[] = [];
    if (round.createdAt) {
      steps.push({
        at: round.createdAt,
        step: toCardStep(
          r.STEP.SCHEDULED,
          when(round.createdAt),
          null,
          NOTE.INFO
        ),
      });
    }
    if (round.candidateNote) {
      notes.push(
        toCardNote({
          label: TEXT.NOTE_FROM_HR,
          text: round.candidateNote,
          tone: NOTE.INFO,
        })
      );
    }
    if (rescheduled) {
      steps.push({
        at: rescheduled.at,
        step: toCardStep(
          r.STEP.RESCHEDULED,
          when(rescheduled.at),
          rescheduled.byName,
          NOTE.WARNING
        ),
      });
      notes.push(
        toCardNote({
          label: r.NOTE.RESCHEDULED,
          detail: r.NOTE.RESCHEDULED_DETAIL(at),
          text: rescheduled.reason,
          byName: rescheduled.byName,
          at: when(rescheduled.at),
          tone: NOTE.WARNING,
        })
      );
    }
    if (result) {
      steps.push({
        at: result.at,
        step: toCardStep(
          { label: meta.label, icon: meta.icon },
          when(result.at),
          result.byName,
          ROUND_NOTE_TONE[round.status]
        ),
      });
      if (result.note) {
        notes.push(
          toCardNote({
            label: r.NOTE.RESULT(meta.label),
            text: result.note,
            byName: result.byName,
            at: when(result.at),
            tone: ROUND_NOTE_TONE[round.status],
          })
        );
      }
    }
    if (cancelled) {
      steps.push({
        at: cancelled.at,
        step: toCardStep(
          r.STEP.CANCELLED,
          when(cancelled.at),
          cancelled.byName,
          NOTE.NEUTRAL
        ),
      });
      notes.push(
        toCardNote({
          label: r.NOTE.CANCELLED,
          text:
            cancelled.reason ?? CAREER_INTERVIEW_TEXT.CANCELLED_AUTOMATICALLY,
          byName: cancelled.byName,
          at: when(cancelled.at),
          tone: NOTE.NEUTRAL,
        })
      );
    }
    const fields = [
      field(r.FIELD.WHEN, at),
      field(
        r.FIELD.DURATION,
        CAREER_INTERVIEW_TEXT.DURATION(round.durationMinutes)
      ),
      field(r.FIELD.MODE, mode.label, { icon: mode.icon }),
      field(r.FIELD.INTERVIEWER, round.interviewerName),
      ...(round.location && !isCancelled
        ? [field(r.FIELD.ADDRESS, round.location)]
        : []),
      ...(round.meetingLink && !isCancelled
        ? [field(r.FIELD.LINK, round.meetingLink, { href: round.meetingLink })]
        : []),
    ];
    return card(
      round.id,
      round.createdAt ?? round.scheduledAt,
      'pi pi-users',
      CAREER_INTERVIEW_TEXT.TITLE(
        round.roundNumber,
        INTERVIEW_ROUND_LABELS[round.roundType]
      ),
      {
        subtitle: at,
        statusLabel: meta.label,
        statusTone: ROUND_TONE[round.status],
        flag: isOpen && time(round.scheduledAt) > now ? TEXT.UPCOMING : null,
        isMuted: isCancelled,
        fields,
        steps: inOrder(steps),
        notes,
        actions:
          isOpen && round.meetingLink
            ? [
                action(
                  ECareerFeedActionKind.URL,
                  round.meetingLink,
                  r.JOIN,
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

const OFFER_NOTE_TONE: Record<EOfferEventKind, EJobApplicationCardNoteTone> = {
  [EOfferEventKind.SENT]: NOTE.INFO,
  [EOfferEventKind.COUNTERED]: NOTE.WARNING,
  [EOfferEventKind.KEPT]: NOTE.INFO,
  [EOfferEventKind.ACCEPTED]: NOTE.SUCCESS,
  [EOfferEventKind.DECLINED]: NOTE.DANGER,
  [EOfferEventKind.WITHDRAWN]: NOTE.NEUTRAL,
  [EOfferEventKind.AMENDED]: NOTE.WARNING,
};

const OFFER_ICON: Record<EOfferEventKind, string> = {
  [EOfferEventKind.SENT]: 'pi pi-send',
  [EOfferEventKind.COUNTERED]: 'pi pi-comments',
  [EOfferEventKind.KEPT]: 'pi pi-lock',
  [EOfferEventKind.ACCEPTED]: 'pi pi-check',
  [EOfferEventKind.DECLINED]: 'pi pi-times',
  [EOfferEventKind.WITHDRAWN]: 'pi pi-ban',
  [EOfferEventKind.AMENDED]: 'pi pi-pencil',
};

/** Still waiting on the candidate: the reply-by date matters. */
const OPEN_OFFER_STATUSES: readonly EOfferStatus[] = [
  EOfferStatus.SENT,
  EOfferStatus.COUNTERED,
];

/** An offer step's note on the card: what the candidate asked for, or which terms HR changed, then the message. */
const offerNoteText = (
  offer: NonNullable<TApplication['offer']>,
  event: NonNullable<TApplication['offer']>['events'][number]
): string | null => {
  const lines =
    event.kind === EOfferEventKind.COUNTERED && offer.counter
      ? toCounterAsks(offer.counter)
      : toOfferChangeLines(event.changes);
  return [...lines, event.note ?? ''].filter(Boolean).join('\n') || null;
};

/** The newest offer: key terms, its steps, and what each side wrote. */
const offerCard = (application: TApplication): ICareerStageCardView | null => {
  const { offer } = application;
  if (!offer) {
    return null;
  }
  const o = TEXT.OFFER;
  const meta = offer.isExpired
    ? OFFER_EXPIRED_META
    : OFFER_STATUS_META[offer.status];
  const events = offer.events ?? [];
  const byOf = (actorType: EOfferActorType, name: string): string | null =>
    actorType === EOfferActorType.CANDIDATE
      ? TEXT.YOU
      : actorType === EOfferActorType.SYSTEM
        ? null
        : name;
  return card(offer.id, offer.sentAt, 'pi pi-file', o.TITLE(offer.version), {
    subtitle: o.SUBTITLE(when(offer.sentAt), offer.sentByName),
    statusLabel: meta.label,
    statusTone: offer.isExpired
      ? STAGE.CANCELLED
      : OFFER_STAGE_TONE[offer.status],
    isMuted:
      offer.status === EOfferStatus.REVISED ||
      offer.status === EOfferStatus.WITHDRAWN,
    fields: [
      field(o.FIELD.DESIGNATION, offer.designation),
      field(o.FIELD.GROSS, formatMoney(offer.salary.grossSalary)),
      field(o.FIELD.TAKE_HOME, formatMoney(offer.salary.netSalary)),
      field(o.FIELD.CTC, formatMoney(offer.salary.annualCtc)),
      field(o.FIELD.JOINING, formatOfferDay(offer.joiningDate)),
      ...(OPEN_OFFER_STATUSES.includes(offer.status) && !offer.isExpired
        ? [field(o.FIELD.REPLY_BY, formatOfferDay(offer.validUntil))]
        : []),
      ...(offer.workLocation
        ? [field(o.FIELD.LOCATION, offer.workLocation)]
        : []),
      field(
        o.FIELD.PROBATION,
        offer.isProbation && offer.probationMonths
          ? OFFER_TEXT.PROBATION(
              offer.probationMonths,
              offer.probationNoticeDays
            )
          : OFFER_TEXT.NO_PROBATION
      ),
      field(o.FIELD.NOTICE, OFFER_TEXT.NOTICE(offer.noticePeriodDays)),
      ...(offer.terms
        ? [
            field(o.FIELD.OTHER_TERMS, offer.terms, {
              valueClass: 'whitespace-pre-line',
            }),
          ]
        : []),
    ],
    steps: events.map(event =>
      toCardStep(
        {
          label: OFFER_TEXT.EVENT[event.kind](offer.version),
          icon: OFFER_ICON[event.kind],
        },
        when(event.at),
        byOf(event.actorType, event.actorName),
        OFFER_NOTE_TONE[event.kind]
      )
    ),
    notes: events.flatMap(event => {
      const text = offerNoteText(offer, event);
      return text
        ? [
            toCardNote({
              label: OFFER_TEXT.EVENT[event.kind](offer.version),
              text,
              byName: byOf(event.actorType, event.actorName),
              at: when(event.at),
              tone: OFFER_NOTE_TONE[event.kind],
            }),
          ]
        : [];
    }),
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

const JOINING_NOTE_TONE: Record<
  EJoiningEventKind,
  EJobApplicationCardNoteTone
> = {
  [EJoiningEventKind.SENT]: NOTE.INFO,
  [EJoiningEventKind.ACCEPTED]: NOTE.SUCCESS,
  [EJoiningEventKind.REISSUED]: NOTE.WARNING,
  [EJoiningEventKind.JOINED]: NOTE.SUCCESS,
  [EJoiningEventKind.CANCELLED]: NOTE.NEUTRAL,
};

const JOINING_ICON: Record<EJoiningEventKind, string> = {
  [EJoiningEventKind.SENT]: 'pi pi-send',
  [EJoiningEventKind.ACCEPTED]: 'pi pi-check',
  [EJoiningEventKind.REISSUED]: 'pi pi-refresh',
  [EJoiningEventKind.JOINED]: 'pi pi-user-plus',
  [EJoiningEventKind.CANCELLED]: 'pi pi-ban',
};

/** The joining letter, once HR sent it. */
const joiningCard = (
  application: TApplication
): ICareerStageCardView | null => {
  const { offer } = application;
  if (!offer?.joiningStatus) {
    return null;
  }
  const j = TEXT.JOINING;
  const status = CAREER_JOINING_TEXT.STATUS[offer.joiningStatus];
  const events = offer.joiningEvents ?? [];
  const joiningOn = formatOfferDay(offer.joiningDate);
  const byOf = (actorType: EOfferActorType, name: string): string | null =>
    actorType === EOfferActorType.CANDIDATE
      ? TEXT.YOU
      : actorType === EOfferActorType.SYSTEM
        ? null
        : name;
  return card(
    `joining-${offer.id}`,
    events[0]?.at ?? offer.sentAt,
    'pi pi-id-card',
    j.TITLE,
    {
      subtitle: j.SUBTITLE(joiningOn),
      statusLabel: status.label,
      statusTone: JOINING_STAGE_TONE[offer.joiningStatus],
      fields: [
        field(TEXT.OFFER.FIELD.JOINING, joiningOn),
        field(TEXT.OFFER.FIELD.DESIGNATION, offer.designation),
        ...(offer.workLocation
          ? [field(TEXT.OFFER.FIELD.LOCATION, offer.workLocation)]
          : []),
      ],
      steps: events.map(event =>
        toCardStep(
          {
            label: CAREER_JOINING_TEXT.EVENT[event.kind],
            icon: JOINING_ICON[event.kind],
          },
          when(event.at),
          byOf(event.actorType, event.actorName),
          JOINING_NOTE_TONE[event.kind]
        )
      ),
      notes: events.flatMap(event =>
        event.note
          ? [
              toCardNote({
                label: CAREER_JOINING_TEXT.EVENT[event.kind],
                text: event.note,
                byName: byOf(event.actorType, event.actorName),
                at: when(event.at),
                tone: JOINING_NOTE_TONE[event.kind],
              }),
            ]
          : []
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
