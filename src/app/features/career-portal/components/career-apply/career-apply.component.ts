import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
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
import { EButtonActionType } from '@shared/types';
import { CAREER_APPLY_DIALOG_CONFIG } from '../../config/dialog/career-confirm.config';
import { ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';
import {
  CAREER_APPLICATION_MESSAGES,
  CAREER_APPLY_STEPS,
  CAREER_LINK_COPIED_MS,
  CAREER_MESSAGES,
  CAREER_PROFILE_JOB_QUERY_PARAM,
  CAREER_PROFILE_SECTIONS,
  CAREER_PROFILE_STEP_QUERY_PARAM,
} from '../../constants';
import { CandidateProfileService } from '../../services/candidate-profile.service';
import { CandidateApplicationService } from '../../services/candidate-application.service';
import { CareerJobService } from '../../services/career-job.service';
import { CareerSiteService } from '../../services/career-site.service';
import { ICareerJobDetail } from '../../types/candidate.interface';
import { ECareerApplyStepState } from '../../types/candidate-auth.enum';
import { ECandidateApplicationStatus } from '@features/recruitment-shared/types/candidate-application.enum';
import { toApplicationCard } from '../../utils/candidate-application.util';
import { toCareerJobDetail } from '../../utils/career-job.util';
import {
  toApplySteps,
  toProfileSectionViews,
  toRequiredSections,
} from '../../utils/candidate-profile.util';

/** Landing page of the portfolio's Apply Now: `/career/jobs/:jobId/apply`. */
@Component({
  selector: 'app-career-apply',
  imports: [NgClass, RouterLink],
  templateUrl: './career-apply.component.html',
  styleUrl: './career-apply.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CareerApplyComponent implements OnInit {
  private readonly careerJobService = inject(CareerJobService);
  private readonly profileService = inject(CandidateProfileService);
  private readonly applicationService = inject(CandidateApplicationService);
  private readonly notificationService = inject(NotificationService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly logger = inject(LoggerService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly careersSiteUrl = inject(CareerSiteService).careersUrl;

  /** Route param, bound by withComponentInputBinding. */
  readonly jobId = input.required<string>();

  protected readonly job = signal<ICareerJobDetail | null>(null);
  protected readonly isLoading = signal(true);
  protected readonly loadError = signal<string | null>(null);
  protected readonly linkCopied = signal(false);
  protected readonly isApplying = signal(false);

  protected readonly profileLink = [
    '/',
    ROUTE_BASE_PATHS.CAREER.BASE,
    ROUTES.CAREER.PROFILE,
  ];
  protected readonly applicationsLink = [
    '/',
    ROUTE_BASE_PATHS.CAREER.BASE,
    ROUTES.CAREER.APPLICATIONS,
  ];
  protected readonly STEP_STATE = ECareerApplyStepState;
  protected readonly homeLink = ['/', ROUTE_BASE_PATHS.CAREER.BASE];

  protected readonly isProfileComplete = this.profileService.isComplete;
  /** The parts needed to apply; the optional bank part is left out here. */
  protected readonly profileSections = computed(() =>
    toRequiredSections(
      toProfileSectionViews(
        CAREER_PROFILE_SECTIONS,
        this.profileService.completion(),
        this.profileService.isCareerKnown()
      )
    )
  );
  protected readonly profilePercent = computed(() => {
    const sections = this.profileSections();
    const done = sections.filter(section => section.isDone).length;
    return Math.round((done / sections.length) * 100);
  });
  protected readonly sectionsLeft = computed(
    () => this.profileSections().filter(section => !section.isDone).length
  );
  /** The candidate's application for this job, if any (a withdrawn one included). */
  protected readonly application = computed(() => {
    const found = this.applicationService.findForJob(this.jobId());
    return found ? toApplicationCard(found) : null;
  });
  /** Applied and not withdrawn: one application per job. */
  protected readonly hasApplied = computed(() => {
    const application = this.application();
    return (
      application !== null &&
      application.status !== ECandidateApplicationStatus.WITHDRAWN
    );
  });
  protected readonly hasWithdrawn = computed(
    () => this.application()?.status === ECandidateApplicationStatus.WITHDRAWN
  );
  protected readonly steps = computed(() =>
    toApplySteps(
      CAREER_APPLY_STEPS,
      this.isProfileComplete(),
      this.hasApplied()
    )
  );
  /** Opens the first unfinished part and remembers this job to come back to. */
  protected readonly profileQueryParams = computed(() => ({
    [CAREER_PROFILE_STEP_QUERY_PARAM]:
      this.profileSections().find(section => !section.isDone)?.section ?? null,
    [CAREER_PROFILE_JOB_QUERY_PARAM]: this.jobId(),
  }));

  ngOnInit(): void {
    this.profileService
      .load()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        error: error => this.logger.warn('Could not load the profile', error),
      });
    this.applicationService
      .load()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        error: error =>
          this.logger.warn('Could not load the applications', error),
      });
    this.careerJobService
      .getJob(this.jobId())
      .pipe(
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: job => this.job.set(toCareerJobDetail(job)),
        error: error => {
          this.loadError.set(CAREER_MESSAGES.ERROR.JOB_NOT_FOUND);
          this.logger.warn('Could not load the job to apply for', error);
        },
      });
  }

  /** Asks in a popup first: HR gets the profile as it is now. */
  protected apply(): void {
    this.confirmationDialogService.showConfirmationDialog(
      EButtonActionType.APPROVE,
      { dialogConfig: CAREER_APPLY_DIALOG_CONFIG, onAccept: () => this.send() },
      null,
      false,
      false
    );
  }

  private send(): void {
    this.isApplying.set(true);
    this.applicationService
      .apply(this.jobId())
      .pipe(
        finalize(() => this.isApplying.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () =>
          this.notificationService.success(
            CAREER_APPLICATION_MESSAGES.SUCCESS.APPLIED
          ),
        error: error => this.logger.error('Applying failed', error),
      });
  }

  protected copyLink(): void {
    void navigator.clipboard?.writeText(location.href).then(() => {
      this.linkCopied.set(true);
      setTimeout(() => this.linkCopied.set(false), CAREER_LINK_COPIED_MS);
    });
  }
}
