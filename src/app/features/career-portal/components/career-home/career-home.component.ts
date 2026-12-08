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
  CAREER_HIRING_STEPS,
  CAREER_HOME_JOBS_COUNT,
  CAREER_PROFILE_SECTIONS,
  CAREER_STAT_TILES,
} from '../../constants';
import { CandidateSessionService } from '../../services/candidate-session.service';
import { CareerJobService } from '../../services/career-job.service';
import { CareerSiteService } from '../../services/career-site.service';
import { ICareerJobCard } from '../../types/candidate.interface';
import { toCareerJobCard } from '../../utils/career-job.util';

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
  private readonly logger = inject(LoggerService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly session = inject(CandidateSessionService);
  protected readonly careersSiteUrl = inject(CareerSiteService).careersUrl;

  protected readonly statTiles = CAREER_STAT_TILES;
  protected readonly profileSections = CAREER_PROFILE_SECTIONS;
  protected readonly hiringSteps = CAREER_HIRING_STEPS;
  protected readonly skeletonCards = Array.from({
    length: CAREER_HOME_JOBS_COUNT,
  });

  protected readonly jobs = signal<ICareerJobCard[]>([]);
  protected readonly totalOpenJobs = signal(0);
  protected readonly isLoadingJobs = signal(true);

  protected readonly profilePercent = computed(() => {
    const done = this.profileSections.filter(section => section.isDone).length;
    return Math.round((done / this.profileSections.length) * 100);
  });
  /** Morning / afternoon / evening, by the candidate's clock. */
  protected readonly greeting = computed(() => {
    const hour = new Date().getHours();
    if (hour < 12) {
      return 'Good morning';
    }
    return hour < 17 ? 'Good afternoon' : 'Good evening';
  });

  ngOnInit(): void {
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
