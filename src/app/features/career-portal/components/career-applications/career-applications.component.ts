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
import { NotificationService } from '@shared/services';
import { ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';
import { ESkeletonVariant } from '@shared/types';
import { SkeletonComponent } from '@shared/components/skeleton/skeleton.component';
import { ApplicationJourneyComponent } from '../application-journey/application-journey.component';
import { ApplicationNextStepComponent } from '../application-next-step/application-next-step.component';
import {
  CAREER_APPLICATION_FILTER_TABS,
  CAREER_APPLICATION_MESSAGES,
  CAREER_INTERVIEW_TEXT,
  CAREER_NEXT_STEP_TEXT,
} from '../../constants';
import { CandidateApplicationService } from '../../services/candidate-application.service';
import { CareerSiteService } from '../../services/career-site.service';
import { ECareerApplicationFilter } from '../../types/candidate-application.enum';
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
    ApplicationJourneyComponent,
    ApplicationNextStepComponent,
  ],
  templateUrl: './career-applications.component.html',
  styleUrl: './career-applications.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CareerApplicationsComponent implements OnInit {
  protected readonly ESkeletonVariant = ESkeletonVariant;
  private readonly applicationService = inject(CandidateApplicationService);
  private readonly notificationService = inject(NotificationService);
  private readonly logger = inject(LoggerService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly careersSiteUrl = inject(CareerSiteService).careersUrl;

  protected readonly homeLink = ['/', ROUTE_BASE_PATHS.CAREER.BASE];
  protected readonly filterTabs = CAREER_APPLICATION_FILTER_TABS;
  protected readonly emptyMessages = CAREER_APPLICATION_MESSAGES.EMPTY;
  protected readonly interviewText = CAREER_INTERVIEW_TEXT;
  protected readonly nextStepText = CAREER_NEXT_STEP_TEXT;
  /** Cards whose interviews, test and HR notes are open. */
  protected readonly expandedIds = signal<ReadonlySet<string>>(new Set());

  protected readonly isLoading = signal(true);
  protected readonly hasLoadFailed = signal(false);
  protected readonly activeFilter = signal(ECareerApplicationFilter.ACTIVE);
  /** The card whose "Withdraw?" question is open. */
  protected readonly confirmingId = signal<string | null>(null);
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
    this.confirmingId.set(null);
  }

  protected askWithdraw(applicationId: string): void {
    this.confirmingId.set(applicationId);
  }

  protected cancelWithdraw(): void {
    this.confirmingId.set(null);
  }

  protected confirmWithdraw(applicationId: string): void {
    this.withdrawingId.set(applicationId);
    this.applicationService
      .withdraw(applicationId)
      .pipe(
        finalize(() => {
          this.withdrawingId.set(null);
          this.confirmingId.set(null);
        }),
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

  protected toggleUpdates(id: string): void {
    this.expandedIds.update(ids => {
      const next = new Set(ids);
      if (!next.delete(id)) {
        next.add(id);
      }
      return next;
    });
  }

  protected offerLink(offerId: string): string[] {
    return ['/', ROUTE_BASE_PATHS.CAREER.BASE, ROUTES.CAREER.OFFERS, offerId];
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
