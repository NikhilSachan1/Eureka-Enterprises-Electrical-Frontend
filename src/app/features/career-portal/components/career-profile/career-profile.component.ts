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
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';
import { LoggerService } from '@core/services';
import { NotificationService } from '@shared/services';
import { IOptionDropdown } from '@shared/types';
import { ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';
import {
  CAREER_PROFILE_JOB_QUERY_PARAM,
  CAREER_PROFILE_LOCKED_HINT,
  CAREER_PROFILE_MESSAGES,
  CAREER_PROFILE_SECTIONS,
  CAREER_PROFILE_STEP_QUERY_PARAM,
} from '../../constants';
import { CandidateProfileService } from '../../services/candidate-profile.service';
import { CandidateSessionService } from '../../services/candidate-session.service';
import { CareerSiteService } from '../../services/career-site.service';
import { ICandidateProfileOptionsDto } from '../../types/candidate-profile.dto';
import { ECandidateProfileSection } from '@features/recruitment-shared/types/candidate-profile.enum';
import {
  toProfileSectionViews,
  toRequiredSections,
} from '../../utils/candidate-profile.util';
import { ProfilePersonalStepComponent } from '../profile-personal-step/profile-personal-step.component';
import { ProfileEducationStepComponent } from '../profile-education-step/profile-education-step.component';
import { ProfileSalaryStepComponent } from '../profile-salary-step/profile-salary-step.component';
import { ProfileDocumentsStepComponent } from '../profile-documents-step/profile-documents-step.component';
import { ProfileBankStepComponent } from '../profile-bank-step/profile-bank-step.component';

/** `/career/profile`: the candidate fills in each part once; applying needs all of it. */
@Component({
  selector: 'app-career-profile',
  imports: [
    RouterLink,
    ProfilePersonalStepComponent,
    ProfileEducationStepComponent,
    ProfileSalaryStepComponent,
    ProfileDocumentsStepComponent,
    ProfileBankStepComponent,
  ],
  templateUrl: './career-profile.component.html',
  styleUrl: './career-profile.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CareerProfileComponent implements OnInit {
  private readonly profileService = inject(CandidateProfileService);
  private readonly notificationService = inject(NotificationService);
  private readonly logger = inject(LoggerService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly session = inject(CandidateSessionService);
  protected readonly careersSiteUrl = inject(CareerSiteService).careersUrl;

  protected readonly sectionType = ECandidateProfileSection;
  protected readonly lockedHint = CAREER_PROFILE_LOCKED_HINT;
  protected readonly homeLink = ['/', ROUTE_BASE_PATHS.CAREER.BASE];
  /** The job the candidate came from, if any; shown as "Back to the job". */
  protected readonly returnJobLink = computed(() => {
    const jobId = this.route.snapshot.queryParamMap.get(
      CAREER_PROFILE_JOB_QUERY_PARAM
    );
    return jobId
      ? [
          '/',
          ROUTE_BASE_PATHS.CAREER.BASE,
          ROUTE_BASE_PATHS.CAREER.JOBS,
          jobId,
          ROUTES.CAREER.APPLY,
        ]
      : null;
  });

  protected readonly profile = this.profileService.profile;
  protected readonly percent = this.profileService.percent;
  protected readonly isComplete = this.profileService.isComplete;
  protected readonly options = signal<ICandidateProfileOptionsDto | null>(null);
  protected readonly isLoading = signal(true);
  protected readonly hasLoadFailed = signal(false);
  protected readonly activeSection = signal(ECandidateProfileSection.PERSONAL);

  protected readonly sections = computed(() =>
    toProfileSectionViews(
      CAREER_PROFILE_SECTIONS,
      this.profileService.completion(),
      this.profileService.isCareerKnown()
    )
  );
  protected readonly active = computed(
    () =>
      this.sections().find(item => item.section === this.activeSection()) ??
      this.sections()[0]
  );
  protected readonly activeIndex = computed(() =>
    this.sections().indexOf(this.active())
  );
  protected readonly degrees = computed<IOptionDropdown[]>(
    () => this.options()?.degrees ?? []
  );
  /** Only the parts needed to apply count; Bank is optional. */
  protected readonly requiredCount = computed(
    () => toRequiredSections(this.sections()).length
  );
  protected readonly doneCount = computed(
    () => toRequiredSections(this.sections()).filter(item => item.isDone).length
  );

  ngOnInit(): void {
    forkJoin([this.profileService.load(), this.profileService.getOptions()])
      .pipe(
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: ([, options]) => {
          this.options.set(options);
          this.activeSection.set(this.startingSection());
        },
        error: error => {
          this.hasLoadFailed.set(true);
          this.logger.error('Could not load the candidate profile', error);
        },
      });
  }

  protected openSection(section: ECandidateProfileSection): void {
    if (this.isLocked(section)) {
      return;
    }
    this.activeSection.set(section);
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { [CAREER_PROFILE_STEP_QUERY_PARAM]: section },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  /** After a save: on to the next unfinished part, or a note when all are done. */
  protected onStepSaved(): void {
    if (this.isComplete()) {
      this.notificationService.success(
        CAREER_PROFILE_MESSAGES.SUCCESS.PROFILE_COMPLETE
      );
    }
    const next = this.nextUnfinished(this.activeIndex());
    if (next) {
      this.openSection(next);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  protected retry(): void {
    this.hasLoadFailed.set(false);
    this.isLoading.set(true);
    this.ngOnInit();
  }

  /** `?step=` if it names a part, otherwise the first unfinished one. */
  private startingSection(): ECandidateProfileSection {
    const asked = this.route.snapshot.queryParamMap.get(
      CAREER_PROFILE_STEP_QUERY_PARAM
    );
    const known = Object.values(ECandidateProfileSection).find(
      section => section === asked && !this.isLocked(section)
    );
    return (
      known ?? this.nextUnfinished(-1) ?? ECandidateProfileSection.PERSONAL
    );
  }

  private nextUnfinished(afterIndex: number): ECandidateProfileSection | null {
    const sections = this.sections();
    const ordered = [
      ...sections.slice(afterIndex + 1),
      ...sections.slice(0, afterIndex + 1),
    ];
    return (
      ordered.find(item => !item.isDone && !item.isOptional && !item.isLocked)
        ?.section ?? null
    );
  }

  private isLocked(section: ECandidateProfileSection): boolean {
    return (
      this.sections().find(item => item.section === section)?.isLocked ?? false
    );
  }
}
