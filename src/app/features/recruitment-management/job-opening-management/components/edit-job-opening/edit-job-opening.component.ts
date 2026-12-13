import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { RouterNavigationService } from '@shared/services';
import { IPageHeaderConfig } from '@shared/types';
import { ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';
import { FormBase } from '@shared/base/form.base';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { JobSkillSuggestionsComponent } from '../job-skill-suggestions/job-skill-suggestions.component';
import { JobOpeningService } from '../../services/job-opening.service';
import { EDIT_JOB_OPENING_FORM_CONFIG } from '../../config';
import {
  IJobOpeningEditFormDto,
  IJobOpeningGetBaseResponseDto,
} from '../../types/job-opening.dto';

@Component({
  selector: 'app-edit-job-opening',
  imports: [
    PageHeaderComponent,
    ButtonComponent,
    InputFieldComponent,
    JobSkillSuggestionsComponent,
    ReactiveFormsModule,
  ],
  templateUrl: './edit-job-opening.component.html',
  styleUrl: './edit-job-opening.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditJobOpeningComponent
  extends FormBase<IJobOpeningEditFormDto>
  implements OnInit
{
  private readonly jobOpeningService = inject(JobOpeningService);
  private readonly routerNavigationService = inject(RouterNavigationService);
  private readonly activatedRoute = inject(ActivatedRoute);

  protected pageHeaderConfig = computed(() => this.getPageHeaderConfig());
  private readonly initialJobOpeningData =
    signal<IJobOpeningEditFormDto | null>(null);
  /** The form is built after the job loads; OnPush needs a signal to know when to show it. */
  protected readonly isFormReady = signal(false);
  private jobOpeningId = '';

  ngOnInit(): void {
    this.jobOpeningId = this.activatedRoute.snapshot.params[
      'jobOpeningId'
    ] as string;
    this.loadJobOpening();
  }

  /** Always read the latest copy: the list row may be stale and route state is lost on refresh. */
  private loadJobOpening(): void {
    this.loadingService.show({
      title: 'Loading job opening',
      message: "We're fetching the job opening details.",
    });

    this.jobOpeningService
      .getJobOpeningById(this.jobOpeningId)
      .pipe(
        finalize(() => this.loadingService.hide()),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: jobOpening => {
          const defaults = this.preparePrefilledFormData(jobOpening);
          this.initialJobOpeningData.set(defaults);
          this.form = this.formService.createForm(
            EDIT_JOB_OPENING_FORM_CONFIG,
            {
              destroyRef: this.destroyRef,
              defaultValues: defaults,
            }
          );
          this.isFormReady.set(true);
        },
        error: () => {
          this.notificationService.error('Failed to load job opening');
          this.navigateToList();
        },
      });
  }

  private preparePrefilledFormData(
    jobOpening: IJobOpeningGetBaseResponseDto
  ): IJobOpeningEditFormDto {
    return {
      title: jobOpening.title,
      designation: jobOpening.designation,
      location: jobOpening.location,
      employmentType: jobOpening.employmentType,
      experienceMinYears: jobOpening.experienceMinYears,
      experienceMaxYears: jobOpening.experienceMaxYears,
      salaryMin: jobOpening.salaryMin,
      salaryMax: jobOpening.salaryMax,
      showSalary: jobOpening.showSalary,
      openings: jobOpening.openings,
      qualifications: jobOpening.qualifications,
      skills: jobOpening.skills,
      applicationDeadline: jobOpening.applicationDeadline
        ? new Date(jobOpening.applicationDeadline)
        : null,
      description: jobOpening.description,
      responsibilities: jobOpening.responsibilities,
      requirements: jobOpening.requirements,
    };
  }

  protected override handleSubmit(): void {
    const formData = this.form.getData();

    this.loadingService.show({
      title: 'Updating job opening',
      message: "We're saving your changes.",
    });
    this.form.disable();

    this.jobOpeningService
      .editJobOpening(formData, this.jobOpeningId)
      .pipe(
        finalize(() => {
          this.isSubmitting.set(false);
          this.form.enable();
          this.loadingService.hide();
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: response => {
          this.notificationService.success(response.message);
          this.navigateToList();
        },
        error: () => {
          this.notificationService.error('Failed to update job opening');
        },
      });
  }

  private navigateToList(): void {
    void this.routerNavigationService.navigateToRoute([
      ROUTE_BASE_PATHS.RECRUITMENT.BASE,
      ROUTE_BASE_PATHS.RECRUITMENT.JOB_OPENING,
      ROUTES.RECRUITMENT.JOB_OPENING.LIST,
    ]);
  }

  /** Edit page: reset brings back the saved details, so the button says "Undo". */
  protected override resetRestoresSavedDetails(): boolean {
    return true;
  }

  protected onReset(): void {
    this.confirmResetSingleForm(() => {
      this.onResetSingleForm(this.initialJobOpeningData() ?? {});
    });
  }

  private getPageHeaderConfig(): Partial<IPageHeaderConfig> {
    return {
      title: 'Edit Job Opening',
      subtitle:
        'Changes to an open job show on the careers page straight away.',
    };
  }
}
