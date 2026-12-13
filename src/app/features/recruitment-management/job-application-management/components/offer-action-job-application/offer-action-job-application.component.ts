import { StatusPillJobApplicationComponent } from '@features/recruitment-shared/components/status-pill-job-application/status-pill-job-application.component';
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
import { JobApplicationOfferService } from '../../services/job-application-offer.service';
import { buildOfferActionJobApplicationFormConfig } from '../../config/form/offer-action-job-application.config';
import { JOB_APPLICATION_OFFER_MESSAGES } from '../../constants/job-application-offer.constants';
import { EJobApplicationOfferAction } from '../../types/job-application.enum';
import {
  IJobApplicationOfferTarget,
  IOfferReasonForm,
} from '../../types/job-application-offer.interface';

/** Dialog body for keeping an offer after a counter-offer (reply) or withdrawing it (reason). */
@Component({
  selector: 'app-offer-action-job-application',
  imports: [
    ReactiveFormsModule,
    InputFieldComponent,
    StatusPillJobApplicationComponent,
  ],
  templateUrl: './offer-action-job-application.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OfferActionJobApplicationComponent
  extends FormBase<IOfferReasonForm>
  implements OnInit
{
  private readonly offerService = inject(JobApplicationOfferService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );

  protected readonly selectedRecord =
    input.required<IJobApplicationOfferTarget[]>();
  protected readonly offerAction = input.required<EJobApplicationOfferAction>();
  protected readonly onSuccess = input<() => void>();

  protected readonly target = computed(() => this.selectedRecord()[0]);

  ngOnInit(): void {
    this.form = this.formService.createForm<IOfferReasonForm>(
      buildOfferActionJobApplicationFormConfig(this.offerAction()),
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
    const { applicationId, offer } = this.target();
    const reason = this.form.getData().reason?.trim() ?? '';
    const isKeep = this.offerAction() === EJobApplicationOfferAction.KEEP;
    const loading = JOB_APPLICATION_OFFER_MESSAGES.LOADING;
    this.loadingService.show(isKeep ? loading.KEEP : loading.WITHDRAW);
    this.form.disable();

    const request = isKeep
      ? this.offerService.keep(applicationId, offer.id, { reason })
      : this.offerService.withdraw(applicationId, offer.id, { reason });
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
          this.logger.error('Failed to update the offer', error),
      });
  }
}
