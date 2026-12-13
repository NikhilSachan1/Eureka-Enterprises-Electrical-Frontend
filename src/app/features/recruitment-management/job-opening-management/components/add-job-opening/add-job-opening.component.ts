import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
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
import { ADD_JOB_OPENING_FORM_CONFIG } from '../../config';
import { IJobOpeningAddFormDto } from '../../types/job-opening.dto';

@Component({
  selector: 'app-add-job-opening',
  imports: [
    PageHeaderComponent,
    ButtonComponent,
    InputFieldComponent,
    JobSkillSuggestionsComponent,
    ReactiveFormsModule,
  ],
  templateUrl: './add-job-opening.component.html',
  styleUrl: './add-job-opening.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddJobOpeningComponent
  extends FormBase<IJobOpeningAddFormDto>
  implements OnInit
{
  private readonly jobOpeningService = inject(JobOpeningService);
  private readonly routerNavigationService = inject(RouterNavigationService);

  protected pageHeaderConfig = computed(() => this.getPageHeaderConfig());

  ngOnInit(): void {
    this.form = this.formService.createForm<IJobOpeningAddFormDto>(
      ADD_JOB_OPENING_FORM_CONFIG,
      { destroyRef: this.destroyRef }
    );
  }

  protected override handleSubmit(): void {
    const formData = this.form.getData();

    this.loadingService.show({
      title: 'Adding job opening',
      message: "We're saving the job opening as a draft.",
    });
    this.form.disable();

    this.jobOpeningService
      .addJobOpening(formData)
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
          void this.routerNavigationService.navigateToRoute([
            ROUTE_BASE_PATHS.RECRUITMENT.BASE,
            ROUTE_BASE_PATHS.RECRUITMENT.JOB_OPENING,
            ROUTES.RECRUITMENT.JOB_OPENING.LIST,
          ]);
        },
        error: () => {
          this.notificationService.error('Failed to add job opening');
        },
      });
  }

  protected onReset(): void {
    this.confirmResetSingleForm(() => {
      this.onResetSingleForm();
    });
  }

  private getPageHeaderConfig(): Partial<IPageHeaderConfig> {
    return {
      title: 'Add Job Opening',
      subtitle:
        'Saved as a draft. Publish it from the Job Openings list to show it on the careers page.',
    };
  }
}
