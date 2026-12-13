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
import { ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';
import {
  CAREER_HOME_APPLICATIONS_COUNT,
  CAREER_HIRING_STEPS,
  CAREER_HOME_JOBS_COUNT,
  CAREER_PROFILE_SECTIONS,
  CAREER_PROFILE_STEP_QUERY_PARAM,
  CAREER_STAT_TILES,
} from '../../constants';
import { CandidateProfileService } from '../../services/candidate-profile.service';
import { CandidateApplicationService } from '../../services/candidate-application.service';
import { CandidateSessionService } from '../../services/candidate-session.service';
import { CareerJobService } from '../../services/career-job.service';
import { CareerSiteService } from '../../services/career-site.service';
import { ICareerJobCard } from '../../types/candidate.interface';
import { toCareerJobCard } from '../../utils/career-job.util';
import {
  toProfileSectionViews,
  toRequiredSections,
} from '../../utils/candidate-profile.util';
import { ECandidateProfileSection } from '@features/recruitment-shared/types/candidate-profile.enum';
import { toApplicationCard } from '../../utils/candidate-application.util';

/** Careers home: welcome, profile strength, application counts and the newest open roles. */
@Component({
  selector: 'app-career-home',
  imports: [NgClass, RouterLink],
  templateUrl: './career-home.component.html',
  styleUrl: './career-home.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CareerHomeComponent implements OnInit {
  private readonly careerJobService = inject(CareerJobService);
  private readonly profileService = inject(CandidateProfileService);
  private readonly applicationService = inject(CandidateApplicationService);
  private readonly logger = inject(LoggerService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly session = inject(CandidateSessionService);
  protected readonly careersSiteUrl = inject(CareerSiteService).careersUrl;

  protected readonly statTiles = CAREER_STAT_TILES;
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
  protected readonly hiringSteps = CAREER_HIRING_STEPS;
  protected readonly skeletonCards = Array.from({
    length: CAREER_HOME_JOBS_COUNT,
  });

  protected readonly jobs = signal<ICareerJobCard[]>([]);
  protected readonly totalOpenJobs = signal(0);
  protected readonly isLoadingJobs = signal(true);

  protected readonly applicationSummary = this.applicationService.summary;
  /** The newest few, for the home panel. */
  protected readonly recentApplications = computed(() =>
    this.applicationService
      .applications()
      .slice(0, CAREER_HOME_APPLICATIONS_COUNT)
      .map(toApplicationCard)
  );
  protected readonly hasMoreApplications = computed(
    () =>
      this.applicationService.applications().length >
      CAREER_HOME_APPLICATIONS_COUNT
  );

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
  protected readonly isProfileComplete = this.profileService.isComplete;
  /** Morning / afternoon / evening, by the candidate's clock. */
  protected readonly greeting = computed(() => {
    const hour = new Date().getHours();
    if (hour < 12) {
      return 'Good morning';
    }
    return hour < 17 ? 'Good afternoon' : 'Good evening';
  });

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
      .getLatestJobs(CAREER_HOME_JOBS_COUNT)
      .pipe(
        finalize(() => this.isLoadingJobs.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: ({ records, totalRecords }) => {
          this.jobs.set(records.map(toCareerJobCard));
          this.totalOpenJobs.set(totalRecords);
        },
        error: error => this.logger.warn('Could not load open jobs', error),
      });
  }

  protected stepQuery(
    section: ECandidateProfileSection
  ): Record<string, string> {
    return { [CAREER_PROFILE_STEP_QUERY_PARAM]: section };
  }

  protected applyLink(jobId: string): string[] {
    return [
      '/',
      ROUTE_BASE_PATHS.CAREER.BASE,
      ROUTE_BASE_PATHS.CAREER.JOBS,
      jobId,
      ROUTES.CAREER.APPLY,
    ];
  }
}
