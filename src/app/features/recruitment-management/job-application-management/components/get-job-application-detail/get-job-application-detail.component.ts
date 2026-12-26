import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  OnInit,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NgClass } from '@angular/common';
import { finalize, forkJoin, map } from 'rxjs';
import { AppPermissionService, LoggerService } from '@core/services';
import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import {
  AppConfigurationService,
  ConfirmationDialogService,
  DrawerService,
  GalleryService,
  LoadingService,
  NotificationService,
} from '@shared/services';
import {
  EButtonActionType,
  EDrawerSize,
  ESkeletonVariant,
  IPageHeaderConfig,
} from '@shared/types';
import { ECandidateApplicationStatus } from '@features/recruitment-shared/types/candidate-application.enum';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { TimelineComponent } from '@shared/components/timeline/timeline.component';
import { buildCompactTimelineConfig } from '@shared/config';
import { StatusTagComponent } from '@shared/components/status-tag/status-tag.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { SkeletonComponent } from '@shared/components/skeleton/skeleton.component';
import { TestAnswersJobApplicationComponent } from '../test-answers-job-application/test-answers-job-application.component';
import { TestsJobApplicationComponent } from '../tests-job-application/tests-job-application.component';
import { InterviewsJobApplicationComponent } from '../interviews-job-application/interviews-job-application.component';
import { OffersJobApplicationComponent } from '../offers-job-application/offers-job-application.component';
import { JoiningJobApplicationComponent } from '../joining-job-application/joining-job-application.component';
import { ApplicationJourneyComponent } from '@features/recruitment-shared/components/application-journey/application-journey.component';
import { NowJobApplicationComponent } from '../now-job-application/now-job-application.component';
import { StageTilesJobApplicationComponent } from '../stage-tiles-job-application/stage-tiles-job-application.component';
import { toApplicationJourney } from '@features/recruitment-shared/utils/application-journey.util';
import { JobApplicationService } from '../../services/job-application.service';
import { JobApplicationTestService } from '../../services/job-application-test.service';
import {
  JOB_APPLICATION_ACTION_CONFIG_MAP,
  JOB_APPLICATION_SKIP_CONFIG_MAP,
  JOB_APPLICATION_TEST_ACTION_CONFIG_MAP,
} from '../../config';
import {
  JOB_APPLICATION_CLOSURE_TEXT,
  JOB_APPLICATION_DEFAULT_TAB,
  JOB_APPLICATION_JOURNEY_CLOSED_TEXT,
  JOB_APPLICATION_DETAIL_SKELETON,
  JOB_APPLICATION_FILES_TEXT,
  JOB_APPLICATION_MESSAGES,
  JOB_APPLICATION_OPEN_TEST_STATUSES,
  JOB_APPLICATION_REOPEN_ACTION,
  JOB_APPLICATION_SKIP_DIALOG_TYPE,
  JOB_APPLICATION_STATUS_LABELS,
  JOB_APPLICATION_TEST_MESSAGES,
} from '../../constants';
import { IJobApplicationTestDto } from '../../types/job-application-test.dto';
import { IJobApplicationInterviewDto } from '../../types/job-application-interview.dto';
import { IJobApplicationOfferDto } from '../../types/job-application-offer.dto';
import { IJobApplicationJoiningPanelDto } from '../../types/job-application-joining.dto';
import { EOfferStatus } from '@features/recruitment-shared/types/candidate-offer.enum';
import { isLatestRoundPassed } from '../../utils/job-application-interview.util';
import {
  EJobApplicationDetailTab,
  EJobApplicationSkipStage,
} from '../../types/job-application.enum';
import {
  activeInterviewSkip,
  activeTestSkip,
  canSkipInterviews,
  canSkipTest,
  isTestStageCleared,
  isTestFailureBlocking,
  toSkipCards,
} from '../../utils/job-application-skip.util';
import {
  toHrJourneyFacts,
  toHrNextStep,
} from '../../utils/job-application-next-step.util';
import {
  IJobApplicationTestAction,
  IJobApplicationTestView,
} from '../../types/job-application-test.interface';
import {
  canSendAnotherTest,
  hasPassedTest,
  toJobApplicationTestView,
} from '../../utils/job-application-test.util';
import {
  IJobApplicationDetailView,
  IJobApplicationMoveAction,
} from '../../types/job-application.interface';
import { toJobApplicationDetailView } from '../../utils/job-application.util';
import {
  toJobApplicationNowView,
  toJobApplicationStageTiles,
} from '../../utils/job-application-stage.util';

/** One application: the profile as the candidate sent it, its files, history and HR's moves. */
@Component({
  selector: 'app-get-job-application-detail',
  imports: [
    NgClass,
    PageHeaderComponent,
    StatusTagComponent,
    ButtonComponent,
    SkeletonComponent,
    TestsJobApplicationComponent,
    InterviewsJobApplicationComponent,
    OffersJobApplicationComponent,
    JoiningJobApplicationComponent,
    ApplicationJourneyComponent,
    NowJobApplicationComponent,
    StageTilesJobApplicationComponent,
    TimelineComponent,
  ],
  templateUrl: './get-job-application-detail.component.html',
  styleUrl: './get-job-application-detail.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GetJobApplicationDetailComponent implements OnInit {
  private readonly jobApplicationService = inject(JobApplicationService);
  private readonly testService = inject(JobApplicationTestService);
  private readonly appConfigurationService = inject(AppConfigurationService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly permissionService = inject(AppPermissionService);
  private readonly loadingService = inject(LoadingService);
  private readonly drawerService = inject(DrawerService);
  private readonly galleryService = inject(GalleryService);
  private readonly notificationService = inject(NotificationService);
  private readonly logger = inject(LoggerService);
  private readonly destroyRef = inject(DestroyRef);

  /** Route param, bound by withComponentInputBinding. */
  readonly applicationId = input.required<string>();

  protected readonly pageHeaderConfig: IPageHeaderConfig = {
    title: 'Application',
    subtitle:
      'The profile as the candidate sent it, with its files and history.',
    showGoBackButton: true,
  };

  protected readonly ESkeletonVariant = ESkeletonVariant;
  protected readonly skeletonTiles = JOB_APPLICATION_DETAIL_SKELETON.TILES;
  protected readonly skeletonCards = JOB_APPLICATION_DETAIL_SKELETON.CARDS;
  protected readonly isLoading = signal(true);
  protected readonly hasLoadFailed = signal(false);
  protected readonly photoUrl = signal<string | null>(null);
  private readonly detail = signal<IJobApplicationDetailView | null>(null);

  protected readonly view = computed(() => this.detail());
  /** The History panel, newest first, on the shared timeline. */
  protected readonly historyTimeline = computed(() =>
    buildCompactTimelineConfig(this.detail()?.history ?? [])
  );
  protected readonly canChangeStatus = computed(() =>
    this.permissionService.hasPermission(
      APP_PERMISSION.JOB_APPLICATION.CHANGE_STATUS
    )
  );

  protected readonly closureText = JOB_APPLICATION_CLOSURE_TEXT;
  protected readonly reopenAction = JOB_APPLICATION_REOPEN_ACTION;
  protected readonly statusLabels = JOB_APPLICATION_STATUS_LABELS;
  protected readonly filesText = JOB_APPLICATION_FILES_TEXT;
  private readonly tests = signal<IJobApplicationTestDto[]>([]);
  protected readonly isLoadingTests = signal(true);
  protected readonly testViews = computed(() =>
    this.tests().map(test =>
      toJobApplicationTestView(test, this.detail()?.candidateName ?? '')
    )
  );
  /** Shortlisted, and no test is waiting on the candidate or on HR. */
  protected readonly canSendTest = computed(
    () =>
      this.canChangeStatus() &&
      this.detail()?.status === ECandidateApplicationStatus.SHORTLISTED &&
      canSendAnotherTest(this.tests())
  );
  /** Still applied or in review: tests and interviews come after the shortlist. */
  protected readonly isBeforeShortlist = computed(() => {
    const status = this.detail()?.status;
    return (
      status === ECandidateApplicationStatus.APPLIED ||
      status === ECandidateApplicationStatus.IN_REVIEW
    );
  });
  /** A test is waiting on the candidate or on HR: no interview until it is settled. */
  protected readonly hasOpenTest = computed(() =>
    this.tests().some(test =>
      JOB_APPLICATION_OPEN_TEST_STATUSES.includes(test.status)
    )
  );
  protected readonly hasPassedTest = computed(() =>
    hasPassedTest(this.tests())
  );
  /** The latest test was failed and not skipped since: no interview until that is settled. */
  protected readonly hasFailedTest = computed(() =>
    isTestFailureBlocking(this.tests(), this.skips())
  );
  /** Stages HR skipped, newest first. */
  private readonly skips = computed(() => this.detail()?.skips ?? []);
  protected readonly canSkipTest = computed(() => {
    const status = this.detail()?.status;
    return (
      this.canChangeStatus() &&
      !!status &&
      canSkipTest(status, this.tests(), this.skips())
    );
  });
  /** Every MCQ skip as a card, among the tests. */
  protected readonly testSkipCards = computed(() =>
    toSkipCards(
      this.skips(),
      EJobApplicationSkipStage.TEST,
      activeTestSkip(this.skips(), this.tests())
    )
  );

  private readonly interviewsPanel = viewChild(
    InterviewsJobApplicationComponent
  );
  /** Rounds as the interviews panel last loaded them, oldest first. */
  private readonly interviews = signal<IJobApplicationInterviewDto[]>([]);
  private readonly offersPanel = viewChild(OffersJobApplicationComponent);
  /** Offer versions as the offer panel last loaded them, newest first. */
  private readonly offers = signal<IJobApplicationOfferDto[]>([]);
  private readonly joiningPanel = viewChild(JoiningJobApplicationComponent);
  /** The joining letter and joining day, as the joining panel last loaded them. */
  private readonly joining = signal<IJobApplicationJoiningPanelDto | null>(
    null
  );
  private readonly interviewSkip = computed(() =>
    activeInterviewSkip(this.skips(), this.interviews())
  );
  /** MCQ first: interviews open once the test is passed or skipped. */
  protected readonly isTestCleared = computed(() =>
    isTestStageCleared(this.tests(), this.interviews(), this.skips())
  );
  protected readonly canSkipInterviews = computed(() => {
    const status = this.detail()?.status;
    return (
      this.canChangeStatus() &&
      !!status &&
      canSkipInterviews(status, this.tests(), this.interviews(), this.skips())
    );
  });
  /** Every interview skip as a card, among the rounds. */
  protected readonly interviewSkipCards = computed(() =>
    toSkipCards(
      this.skips(),
      EJobApplicationSkipStage.INTERVIEW,
      this.interviewSkip()
    )
  );
  /** In Interview with the latest round passed, or the interviews skipped: an offer can go out. */
  protected readonly isReadyForOffer = computed(
    () =>
      this.detail()?.status === ECandidateApplicationStatus.INTERVIEW &&
      (isLatestRoundPassed(this.interviews()) || !!this.interviewSkip())
  );
  protected readonly EJobApplicationSkipStage = EJobApplicationSkipStage;
  protected readonly EJobApplicationDetailTab = EJobApplicationDetailTab;
  /** Null until the application loads: then the tab of the stage it is at. */
  protected readonly activeTab = signal<EJobApplicationDetailTab | null>(null);
  /** A stage opens once the application got there, or once something happened in it. */
  private readonly reachedStages = computed(() => {
    const reached = new Set<EJobApplicationDetailTab>([
      EJobApplicationDetailTab.PROFILE,
    ]);
    const status = this.detail()?.status;
    if (!status) {
      return reached;
    }
    const later = [
      ECandidateApplicationStatus.INTERVIEW,
      ECandidateApplicationStatus.OFFERED,
      ECandidateApplicationStatus.HIRED,
    ];
    const isShortlisted = [
      ECandidateApplicationStatus.SHORTLISTED,
      ...later,
    ].includes(status);
    if (isShortlisted || this.tests().length) {
      reached.add(EJobApplicationDetailTab.TEST);
    }
    if (isShortlisted || this.interviews().length) {
      reached.add(EJobApplicationDetailTab.INTERVIEWS);
    }
    if (later.includes(status) || this.offers().length) {
      reached.add(EJobApplicationDetailTab.OFFER);
    }
    const isOfferAccepted = this.offers()[0]?.status === EOfferStatus.ACCEPTED;
    if (
      isOfferAccepted ||
      status === ECandidateApplicationStatus.HIRED ||
      this.joining()?.joining
    ) {
      reached.add(EJobApplicationDetailTab.JOINING);
    }
    return reached;
  });
  /** What the stage cards and the "right now" card are read from. */
  private readonly stageSource = computed(() => {
    const detail = this.detail();
    return detail
      ? {
          detail,
          tests: this.tests(),
          testViews: this.testViews(),
          interviews: this.interviews(),
          offers: this.offers(),
          joining: this.joining(),
        }
      : null;
  });
  /** Profile, MCQ test, Interviews, Offer, Joining: each with where it stands. */
  protected readonly stageTiles = computed(() => {
    const source = this.stageSource();
    return source
      ? toJobApplicationStageTiles(source, this.reachedStages())
      : [];
  });
  /** The dark card on top: what is happening right now. Hidden once closed. */
  protected readonly nowView = computed(() => {
    const source = this.stageSource();
    const step = this.nextStep();
    return source && step ? toJobApplicationNowView(step, source) : null;
  });
  private readonly stagePanel =
    viewChild<ElementRef<HTMLElement>>('stagePanel');
  /** Applied → … → Hired, with where this application stands. */
  protected readonly journey = computed(() => {
    const view = this.detail();
    return view
      ? toApplicationJourney(
          toHrJourneyFacts(
            view.status,
            view.appliedAt,
            this.tests(),
            this.interviews(),
            this.offers(),
            this.skips()
          ),
          JOB_APPLICATION_JOURNEY_CLOSED_TEXT
        )
      : [];
  });
  /** What HR should do next. */
  protected readonly nextStep = computed(() => {
    const view = this.detail();
    return view
      ? toHrNextStep(
          view.status,
          this.tests(),
          this.interviews(),
          this.offers(),
          this.skips(),
          this.joining()
        )
      : null;
  });

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    // A move (e.g. reject) can cancel rounds and offers too.
    this.interviewsPanel()?.load();
    this.offersPanel()?.load();
    this.joiningPanel()?.load();
    this.loadDetail();
  }

  /** The interviews panel reloads itself; the status, tests and history may have moved. */
  protected onInterviewsChanged(): void {
    // An offer change can re-issue or cancel the joining letter.
    this.joiningPanel()?.load();
    this.loadDetail();
  }

  protected onJoiningLoaded(panel: IJobApplicationJoiningPanelDto): void {
    this.joining.set(panel);
  }

  private loadDetail(): void {
    this.loadTests();
    this.isLoading.set(true);
    this.hasLoadFailed.set(false);
    this.jobApplicationService
      .getJobApplicationById(this.applicationId())
      .pipe(
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: detail => {
          // Build once the gender, blood group, degree… lists have loaded, so labels show, not keys.
          this.appConfigurationService.runAfterTouchedConfiguration(
            () =>
              toJobApplicationDetailView(detail, {
                degrees: this.appConfigurationService.degrees(),
                branches: this.appConfigurationService.branches(),
                genders: this.appConfigurationService.genders(),
                bloodGroups: this.appConfigurationService.bloodGroups(),
                bankNames: this.appConfigurationService.bankNames(),
              }),
            view => {
              this.detail.set(view);
              if (!this.activeTab()) {
                this.activeTab.set(JOB_APPLICATION_DEFAULT_TAB[view.status]);
              }
              this.loadPhoto(view.photoDocumentId);
            }
          );
        },
        error: error => {
          this.hasLoadFailed.set(true);
          this.logger.error('Could not load the application', error);
        },
      });
  }

  protected onOffersLoaded(offers: IJobApplicationOfferDto[]): void {
    this.offers.set(offers);
  }

  protected onInterviewsLoaded(
    interviews: IJobApplicationInterviewDto[]
  ): void {
    this.interviews.set(interviews);
  }

  protected onStageSelected(stage: EJobApplicationDetailTab): void {
    this.activeTab.set(stage);
  }

  /** From the "right now" card: open that stage and bring it into view. */
  protected goToStage(stage: EJobApplicationDetailTab): void {
    this.activeTab.set(stage);
    this.stagePanel()?.nativeElement.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }

  protected onMove(move: IJobApplicationMoveAction): void {
    this.openStatusDialog(move.actionType);
  }

  /** Undo a rejection made by mistake. */
  protected onReopen(): void {
    this.openStatusDialog(JOB_APPLICATION_REOPEN_ACTION.actionType);
  }

  private openStatusDialog(actionType: EButtonActionType): void {
    const view = this.detail();
    if (!view) {
      return;
    }
    this.confirmationDialogService.showConfirmationDialog(
      actionType,
      JOB_APPLICATION_ACTION_CONFIG_MAP[actionType],
      null,
      false,
      false,
      {
        selectedRecord: [
          {
            id: view.id,
            candidateName: view.candidateName,
            jobTitle: view.jobTitle,
            status: view.status,
            reopenTo: view.reopenTo,
          },
        ],
        dialogActionType: actionType,
        onSuccess: () => this.load(),
      }
    );
  }

  private loadTests(): void {
    this.isLoadingTests.set(true);
    this.testService
      .getTests(this.applicationId())
      .pipe(
        finalize(() => this.isLoadingTests.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: tests => this.tests.set(tests),
        error: error => this.logger.error('Could not load the tests', error),
      });
  }

  /** Skip the MCQ test or the interviews, with a reason. */
  protected onSkip(stage: EJobApplicationSkipStage): void {
    const view = this.detail();
    if (!view) {
      return;
    }
    this.confirmationDialogService.showConfirmationDialog(
      JOB_APPLICATION_SKIP_DIALOG_TYPE,
      JOB_APPLICATION_SKIP_CONFIG_MAP[stage],
      null,
      false,
      false,
      {
        selectedRecord: [
          {
            applicationId: view.id,
            candidateName: view.candidateName,
            jobTitle: view.jobTitle,
          },
        ],
        skipStage: stage,
        onSuccess: () => this.load(),
      }
    );
  }

  protected onSendTest(): void {
    this.openTestDialog(EButtonActionType.ADD, null);
  }

  protected onTestAction(
    action: IJobApplicationTestAction,
    test: IJobApplicationTestView
  ): void {
    this.openTestDialog(action.actionType, test);
  }

  /** The answer sheet opens in a side drawer, so the page stays short. */
  protected openAnswers(test: IJobApplicationTestView): void {
    const candidateName = this.detail()?.candidateName ?? '';
    this.drawerService.showDrawer(TestAnswersJobApplicationComponent, {
      header:
        JOB_APPLICATION_TEST_MESSAGES.ANSWERS_DRAWER.HEADER(candidateName),
      subtitle: JOB_APPLICATION_TEST_MESSAGES.ANSWERS_DRAWER.SUBTITLE,
      size: EDrawerSize.LARGE,
      componentData: { test, candidateName },
    });
  }

  private openTestDialog(
    actionType: EButtonActionType,
    test: IJobApplicationTestView | null
  ): void {
    const view = this.detail();
    if (!view) {
      return;
    }
    this.confirmationDialogService.showConfirmationDialog(
      actionType,
      JOB_APPLICATION_TEST_ACTION_CONFIG_MAP[actionType],
      null,
      false,
      false,
      {
        selectedRecord: [
          {
            applicationId: view.id,
            candidateName: view.candidateName,
            jobTitle: view.jobTitle,
            test,
          },
        ],
        dialogActionType: actionType,
        onSuccess: () => this.load(),
      }
    );
  }

  /** Opens the files in the shared gallery, starting with the one clicked. */
  protected openDocument(documentId: string): void {
    const documents = this.view()?.documents ?? [];
    const start = documents.findIndex(document => document.id === documentId);
    if (start < 0) {
      return;
    }
    const ordered = [...documents.slice(start), ...documents.slice(0, start)];
    this.loadingService.show(JOB_APPLICATION_MESSAGES.LOADING.FILE);
    forkJoin(
      ordered.map(document =>
        this.jobApplicationService
          .getDocumentUrl(this.applicationId(), document.id)
          .pipe(
            map(({ url }) => ({
              // The gallery reads the file type from the name and shows it as the caption.
              mediaKey: `${document.typeLabel} - ${document.fileName}`,
              actualMediaUrl: url,
            }))
          )
      )
    )
      .pipe(
        finalize(() => this.loadingService.hide()),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: media => this.galleryService.show(media),
        error: error => {
          this.notificationService.error(JOB_APPLICATION_MESSAGES.ERROR.FILE);
          this.logger.error('Could not open the application files', error);
        },
      });
  }

  /** The photo is already loaded for the header, so no extra request. */
  protected openPhoto(): void {
    const url = this.photoUrl();
    const fileName = this.view()?.photoFileName;
    if (!url || !fileName) {
      return;
    }
    this.galleryService.show([
      {
        mediaKey: `${JOB_APPLICATION_FILES_TEXT.PHOTO} - ${fileName}`,
        actualMediaUrl: url,
      },
    ]);
  }

  private loadPhoto(documentId: string | null): void {
    this.photoUrl.set(null);
    if (!documentId) {
      return;
    }
    this.jobApplicationService
      .getDocumentUrl(this.applicationId(), documentId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ url }) => this.photoUrl.set(url),
        error: error =>
          this.logger.warn('Could not load the candidate photo', error),
      });
  }
}
