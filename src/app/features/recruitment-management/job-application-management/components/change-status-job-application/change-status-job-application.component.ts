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
import { FORM_VALIDATION_MESSAGES } from '@shared/constants';
import { EButtonActionType } from '@shared/types';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { StatusTagComponent } from '@shared/components/status-tag/status-tag.component';
import { JobApplicationService } from '../../services/job-application.service';
import { buildChangeStatusJobApplicationFormConfig } from '../../config/form/change-status-job-application.config';
import {
  JOB_APPLICATION_MESSAGES,
  JOB_APPLICATION_MOVE_ACTIONS,
  JOB_APPLICATION_STATUS_LABELS,
} from '../../constants';
import { IJobApplicationChangeStatusFormDto } from '../../types/job-application.dto';
import { IJobApplicationMoveTarget } from '../../types/job-application.interface';

/** Dialog body for review, shortlist or reject: the status change and a note. */
@Component({
  selector: 'app-change-status-job-application',
  imports: [ReactiveFormsModule, InputFieldComponent, StatusTagComponent],
  templateUrl: './change-status-job-application.component.html',
  styleUrl: './change-status-job-application.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChangeStatusJobApplicationComponent
  extends FormBase<IJobApplicationChangeStatusFormDto>
  implements OnInit
{
  private readonly jobApplicationService = inject(JobApplicationService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );

  protected readonly selectedRecord =
    input.required<IJobApplicationMoveTarget[]>();
  protected readonly dialogActionType = input.required<EButtonActionType>();
  protected readonly onSuccess = input<() => void>();

  protected readonly move = computed(() =>
    JOB_APPLICATION_MOVE_ACTIONS.find(
      action => action.actionType === this.dialogActionType()
    )
  );
  protected readonly target = computed(() => this.selectedRecord()[0]);
  protected readonly currentStatusLabel = computed(
    () => JOB_APPLICATION_STATUS_LABELS[this.target().status]
  );
  protected readonly newStatusLabel = computed(() => {
    const move = this.move();
    return move ? JOB_APPLICATION_STATUS_LABELS[move.status] : '';
  });

  ngOnInit(): void {
    const move = this.move();
    if (!this.selectedRecord()?.length || !move) {
      this.notificationService.error(
        FORM_VALIDATION_MESSAGES.SOMETHING_WENT_WRONG
      );
      this.logger.error('Application or move missing for the status dialog');
      return;
    }
    this.form = this.formService.createForm<IJobApplicationChangeStatusFormDto>(
      buildChangeStatusJobApplicationFormConfig(
        move.needsNote,
        move.needsNote
          ? JOB_APPLICATION_MESSAGES.NOTE_HINT.REQUIRED
          : JOB_APPLICATION_MESSAGES.NOTE_HINT.OPTIONAL
      ),
      { destroyRef: this.destroyRef }
    );
  }

  onDialogAccept(): void {
    super.onSubmit();
  }

  protected override handleSubmit(): void {
    const move = this.move();
    if (!move) {
      return;
    }
    this.loadingService.show(JOB_APPLICATION_MESSAGES.LOADING.MOVE(move.label));
    this.form.disable();

    this.jobApplicationService
      .changeStatus(
        { status: move.status, note: this.form.getData().note },
        this.target().id
      )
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
          this.notificationService.success(response.message);
          this.onSuccess()?.();
          this.confirmationDialogService.closeDialog();
        },
        error: (error: unknown) => {
          this.logger.error('Failed to change application status', error);
          this.notificationService.error(JOB_APPLICATION_MESSAGES.ERROR.MOVE);
        },
      });
  }
}
