import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { FormBase } from '@shared/base/form.base';
import { ConfirmationDialogService } from '@shared/services';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { JobApplicationService } from '../../services/job-application.service';
import { SKIP_STAGE_JOB_APPLICATION_FORM_CONFIG } from '../../config/form/skip-stage-job-application.config';
import { JOB_APPLICATION_SKIP_MESSAGES } from '../../constants/job-application-skip.constants';
import { EJobApplicationSkipStage } from '../../types/job-application.enum';
import {
  IJobApplicationSkipForm,
  IJobApplicationSkipTarget,
} from '../../types/job-application.interface';

/** Dialog body for skipping the MCQ test or the interviews: the reason. */
@Component({
  selector: 'app-skip-stage-job-application',
  imports: [ReactiveFormsModule, InputFieldComponent],
  templateUrl: './skip-stage-job-application.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SkipStageJobApplicationComponent
  extends FormBase<IJobApplicationSkipForm>
  implements OnInit
{
  private readonly jobApplicationService = inject(JobApplicationService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );

  protected readonly selectedRecord =
    input.required<IJobApplicationSkipTarget[]>();
  protected readonly skipStage = input.required<EJobApplicationSkipStage>();
  protected readonly onSuccess = input<() => void>();

  protected readonly target = computed(() => this.selectedRecord()[0]);

  ngOnInit(): void {
    this.form = this.formService.createForm<IJobApplicationSkipForm>(
      SKIP_STAGE_JOB_APPLICATION_FORM_CONFIG,
      { destroyRef: this.destroyRef }
    );
  }

  onDialogAccept(): void {
    if (!this.form) {
      return;
    }
    super.onSubmit();
  }

  protected override handleSubmit(): void {
    const stage = this.skipStage();
    const reason = this.form.getData().reason?.trim() ?? '';
    this.loadingService.show(JOB_APPLICATION_SKIP_MESSAGES.LOADING[stage]);
    this.form.disable();
    this.jobApplicationService
      .skip(this.target().applicationId, { stage, reason })
      .pipe(
        finalize(() => {
          this.loadingService.hide();
          this.isSubmitting.set(false);
          this.form.enable();
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: response => {
          this.markSaved();
          this.notificationService.success(response.message);
          this.onSuccess()?.();
          this.confirmationDialogService.closeDialog();
        },
        error: (error: unknown) =>
          this.logger.error('Failed to skip the stage', error),
      });
  }
}
