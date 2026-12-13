import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NgClass } from '@angular/common';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { LoggerService } from '@core/services';
import {
  ConfirmationDialogService,
  NotificationService,
} from '@shared/services';
import { ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';
import { EButtonActionType, ESkeletonVariant } from '@shared/types';
import { SkeletonComponent } from '@shared/components/skeleton/skeleton.component';
import { DetailCardJobApplicationComponent } from '@features/recruitment-shared/components/detail-card-job-application/detail-card-job-application.component';
import { ApplicationNextStepComponent } from '../application-next-step/application-next-step.component';
import { CareerOfferActionService } from '../../services/career-offer-action.service';
import { CAREER_OFFER_RESPONSE_BUTTONS } from '../../constants/career-offer.constants';
import { ECareerOfferResponse } from '@features/recruitment-shared/types/candidate-offer.enum';
import { CAREER_WITHDRAW_DIALOG_CONFIG } from '../../config';
import {
  CAREER_APPLICATION_ACTION_TEXT,
  CAREER_APPLICATION_FILTER_TABS,
  CAREER_APPLICATION_MESSAGES,
  CAREER_NEXT_STEP_TEXT,
} from '../../constants';
import { CandidateApplicationService } from '../../services/candidate-application.service';
import { CareerSiteService } from '../../services/career-site.service';
import {
  ECareerApplicationFilter,
  ECareerFeedActionKind,
  ECareerStage,
} from '@features/recruitment-shared/types/candidate-application.enum';
import {
  ICareerApplicationCard,
  ICareerFeedAction,
  ICareerOfferResponseAction,
  ICareerStage,
} from '../../types/candidate.interface';
import { EJourneyStepState } from '@features/recruitment-shared/types/application-journey.enum';
import { JOURNEY_STEP_STYLES } from '@features/recruitment-shared/constants/application-journey.constants';
import {
  CAREER_STAGE_STATE,
  CAREER_STAGE_TEXT,
} from '../../constants/career-stage.constants';
import {
  matchesApplicationFilter,
  toApplicationCard,
} from '../../utils/candidate-application.util';

/** `/career/applications`: every job the candidate applied for, with its status. */
@Component({
  selector: 'app-career-applications',
  imports: [
    NgClass,
    RouterLink,
    SkeletonComponent,
    ApplicationNextStepComponent,
    DetailCardJobApplicationComponent,
  ],
  templateUrl: './career-applications.component.html',
  styleUrl: './career-applications.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CareerApplicationsComponent implements OnInit {
  protected readonly ESkeletonVariant = ESkeletonVariant;
  private readonly applicationService = inject(CandidateApplicationService);
  private readonly notificationService = inject(NotificationService);
  private readonly offerActions = inject(CareerOfferActionService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly logger = inject(LoggerService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly careersSiteUrl = inject(CareerSiteService).careersUrl;

  protected readonly homeLink = ['/', ROUTE_BASE_PATHS.CAREER.BASE];
  protected readonly filterTabs = CAREER_APPLICATION_FILTER_TABS;
  protected readonly emptyMessages = CAREER_APPLICATION_MESSAGES.EMPTY;
  protected readonly nextStepText = CAREER_NEXT_STEP_TEXT;
  protected readonly actionText = CAREER_APPLICATION_ACTION_TEXT;
  protected readonly stageText = CAREER_STAGE_TEXT;
  protected readonly EFeedAction = ECareerFeedActionKind;
  protected readonly responseButtons = CAREER_OFFER_RESPONSE_BUTTONS;
  protected readonly stageState = CAREER_STAGE_STATE;
  protected readonly journeyStyle = JOURNEY_STEP_STYLES;
  protected readonly EState = EJourneyStepState;
  /** The stage each card has open, when the candidate picked one; else its current stage. */
  private readonly pickedStages = signal<ReadonlyMap<string, ECareerStage>>(
    new Map()
  );

  protected readonly isLoading = signal(true);
  protected readonly hasLoadFailed = signal(false);
  protected readonly activeFilter = signal(ECareerApplicationFilter.ACTIVE);
  protected readonly withdrawingId = signal<string | null>(null);

  protected readonly summary = this.applicationService.summary;
  protected readonly cards = computed(() =>
    this.applicationService.applications().map(toApplicationCard)
  );
  protected readonly visibleCards = computed(() =>
    this.cards().filter(card =>
      matchesApplicationFilter(card, this.activeFilter())
    )
  );
  protected readonly tabCounts = computed<
    Record<ECareerApplicationFilter, number>
  >(() => {
    const cards = this.cards();
    const active = cards.filter(card => card.statusMeta.isActive).length;
    return {
      [ECareerApplicationFilter.ACTIVE]: active,
      [ECareerApplicationFilter.CLOSED]: cards.length - active,
      [ECareerApplicationFilter.ALL]: cards.length,
    };
  });

  ngOnInit(): void {
    this.applicationService
      .load()
      .pipe(
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () => {
          // Nothing in progress: open the tab that has something.
          if (this.tabCounts()[ECareerApplicationFilter.ACTIVE] === 0) {
            this.activeFilter.set(ECareerApplicationFilter.ALL);
          }
        },
        error: error => {
          this.hasLoadFailed.set(true);
          this.logger.error('Could not load applications', error);
        },
      });
  }

  protected selectFilter(filter: ECareerApplicationFilter): void {
    this.activeFilter.set(filter);
  }

  /** Asks in a popup first; withdrawing stops HR's review. */
  protected askWithdraw(applicationId: string): void {
    this.confirmationDialogService.showConfirmationDialog(
      EButtonActionType.REJECT,
      {
        dialogConfig: CAREER_WITHDRAW_DIALOG_CONFIG,
        onAccept: () => this.withdraw(applicationId),
      },
      null,
      false,
      false
    );
  }

  private withdraw(applicationId: string): void {
    this.withdrawingId.set(applicationId);
    this.applicationService
      .withdraw(applicationId)
      .pipe(
        finalize(() => this.withdrawingId.set(null)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () =>
          this.notificationService.success(
            CAREER_APPLICATION_MESSAGES.SUCCESS.WITHDRAWN
          ),
        error: error => this.logger.error('Withdrawing failed', error),
      });
  }

  protected retry(): void {
    this.hasLoadFailed.set(false);
    this.isLoading.set(true);
    this.ngOnInit();
  }

  protected selectedStage(card: ICareerApplicationCard): ICareerStage {
    const key = this.pickedStages().get(card.id) ?? card.currentStage;
    return card.stages.find(stage => stage.key === key) ?? card.stages[0];
  }

  protected selectStage(cardId: string, key: ECareerStage): void {
    this.pickedStages.update(stages => new Map(stages).set(cardId, key));
  }

  /** "Stage 2 of 5": the stage the application is on, counted from 1. */
  protected stageNumber(card: ICareerApplicationCard): number {
    return card.stages.findIndex(stage => stage.key === card.currentStage) + 1;
  }

  /** A card button: a letter or the salary breakup. Tests and calls are links. */
  protected onCardAction(action: ICareerFeedAction): void {
    const offer = this.applicationService
      .applications()
      .find(application => application.offer?.id === action.target)?.offer;
    if (!offer) {
      return;
    }
    switch (action.kind) {
      case ECareerFeedActionKind.OFFER_LETTER:
        this.offerActions.openOfferLetter(offer);
        break;
      case ECareerFeedActionKind.SALARY_BREAKUP:
        this.offerActions.openBreakup(offer);
        break;
      case ECareerFeedActionKind.APPOINTMENT_LETTER:
        this.offerActions.openAppointmentLetter(offer);
        break;
      default:
        // Tests and calls are links in the template.
        break;
    }
  }

  /** Accept, ask for changes or decline, from the "what now" box; the page refreshes after. */
  protected respond(
    action: ICareerOfferResponseAction,
    response: ECareerOfferResponse
  ): void {
    this.offerActions.respond(action, response, () => this.refresh());
  }

  /** Reloads quietly after an answer, keeping the page as it is. */
  private refresh(): void {
    this.applicationService
      .load()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        error: error =>
          this.logger.error('Could not refresh applications', error),
      });
  }

  protected testLink(testId: string): string[] {
    return ['/', ROUTE_BASE_PATHS.CAREER.BASE, ROUTES.CAREER.TESTS, testId];
  }

  protected jobLink(jobId: string): string[] {
    return [
      '/',
      ROUTE_BASE_PATHS.CAREER.BASE,
      ROUTE_BASE_PATHS.CAREER.JOBS,
      jobId,
      ROUTES.CAREER.APPLY,
    ];
  }
}
