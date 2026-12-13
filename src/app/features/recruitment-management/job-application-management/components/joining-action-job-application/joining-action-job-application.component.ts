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
import { finalize, map, Observable } from 'rxjs';
import { FormBase } from '@shared/base/form.base';
import { ConfirmationDialogService } from '@shared/services';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { formatOfferDay } from '@features/recruitment-shared/utils/candidate-offer.util';
import { JobApplicationJoiningService } from '../../services/job-application-joining.service';
import { buildJoiningActionJobApplicationFormConfig } from '../../config/form/joining-action-job-application.config';
import { JOB_APPLICATION_JOINING_MESSAGES } from '../../constants/job-application-joining.constants';
import { EJobApplicationJoiningAction } from '../../types/job-application.enum';
import {
  IJobApplicationJoiningTarget,
  IJoiningActionForm,
} from '../../types/job-application-joining.interface';

/** Dialog body for sending the joining letter or marking the joining. */
@Component({
  selector: 'app-joining-action-job-application',
  imports: [ReactiveFormsModule, InputFieldComponent],
  templateUrl: './joining-action-job-application.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JoiningActionJobApplicationComponent
  extends FormBase<IJoiningActionForm>
  implements OnInit
{
  private readonly joiningService = inject(JobApplicationJoiningService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );

  protected readonly selectedRecord =
    input.required<IJobApplicationJoiningTarget[]>();
  protected readonly joiningAction =
    input.required<EJobApplicationJoiningAction>();
  protected readonly onSuccess = input<() => void>();

  protected readonly messages = JOB_APPLICATION_JOINING_MESSAGES;
  protected readonly target = computed(() => this.selectedRecord()[0]);
  protected readonly isMarkJoined = computed(
    () => this.joiningAction() === EJobApplicationJoiningAction.MARK_JOINED
  );
  protected readonly joiningOn = computed(() => {
    const day = this.target().panel.joiningDate;
    return day ? formatOfferDay(day) : null;
  });

  ngOnInit(): void {
    this.form = this.formService.createForm<IJoiningActionForm>(
      buildJoiningActionJobApplicationFormConfig(this.joiningAction()),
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
    const { applicationId } = this.target();
    const { note } = this.form.getData();
    const loading = this.messages.LOADING;
    this.loadingService.show(
      this.isMarkJoined() ? loading.JOINED : loading.SEND
    );
    this.form.disable();

    const request: Observable<{ message: string }> = this.isMarkJoined()
      ? this.joiningService
          .markJoined(applicationId, { note })
          .pipe(map(({ message }) => ({ message })))
      : this.joiningService.send(applicationId, { note });
    request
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
          this.logger.error('Failed to update the joining', error),
      });
  }
}
