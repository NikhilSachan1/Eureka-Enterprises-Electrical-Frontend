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
import { finalize, Observable } from 'rxjs';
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
  JOB_APPLICATION_REOPEN_ACTION,
  JOB_APPLICATION_STATUS_LABELS,
} from '../../constants';
import { IJobApplicationChangeStatusFormDto } from '../../types/job-application.dto';
import { IJobApplicationMoveTarget } from '../../types/job-application.interface';

/** Dialog body for review, shortlist, reject or reopen: the status change and a note. */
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
  protected readonly isReopen = computed(
    () => this.dialogActionType() === JOB_APPLICATION_REOPEN_ACTION.actionType
  );
  protected readonly target = computed(() => this.selectedRecord()[0]);
  protected readonly currentStatusLabel = computed(
    () => JOB_APPLICATION_STATUS_LABELS[this.target().status]
  );
  protected readonly newStatusLabel = computed(() => {
    const { reopenTo } = this.target();
    if (this.isReopen()) {
      return reopenTo ? JOB_APPLICATION_STATUS_LABELS[reopenTo] : '';
    }
    const move = this.move();
    return move ? JOB_APPLICATION_STATUS_LABELS[move.status] : '';
  });

  ngOnInit(): void {
    const move = this.move();
    if (!this.selectedRecord()?.length || (!move && !this.isReopen())) {
      this.notificationService.error(
        FORM_VALIDATION_MESSAGES.SOMETHING_WENT_WRONG
      );
      this.logger.error('Application or move missing for the status dialog');
      return;
    }
    const hints = JOB_APPLICATION_MESSAGES.NOTE_HINT;
    const isNoteRequired = this.isReopen() || !!move?.needsNote;
    this.form = this.formService.createForm<IJobApplicationChangeStatusFormDto>(
      buildChangeStatusJobApplicationFormConfig(
        isNoteRequired,
        this.isReopen()
          ? hints.REOPEN
          : isNoteRequired
            ? hints.REQUIRED
            : hints.OPTIONAL
      ),
      { destroyRef: this.destroyRef }
    );
  }

  onDialogAccept(): void {
    super.onSubmit();
  }

  protected override handleSubmit(): void {
    const request$ = this.buildRequest(this.form.getData().note);
    if (!request$) {
      this.isSubmitting.set(false);
      return;
    }
    this.form.disable();

    request$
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
          this.notificationService.error(
            this.isReopen()
              ? JOB_APPLICATION_MESSAGES.ERROR.REOPEN
              : JOB_APPLICATION_MESSAGES.ERROR.MOVE
          );
        },
      });
  }

  /** Shows the loader and returns the request; null when there is nothing to send. */
  private buildRequest(
    note: string | null
  ): Observable<{ message: string }> | null {
    const { id } = this.target();
    if (this.isReopen()) {
      const reason = note?.trim();
      if (!reason) {
        return null;
      }
      this.loadingService.show(JOB_APPLICATION_MESSAGES.LOADING.REOPEN);
      return this.jobApplicationService.reopen(id, { reason });
    }
    const move = this.move();
    if (!move) {
      return null;
    }
    this.loadingService.show(JOB_APPLICATION_MESSAGES.LOADING.MOVE(move.label));
    return this.jobApplicationService.changeStatus(
      { status: move.status, note },
      id
    );
  }
}
