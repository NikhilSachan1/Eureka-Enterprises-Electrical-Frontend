import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { finalize, take } from 'rxjs';
import { FormBase } from '@shared/base/form.base';
import {
  AppConfigurationService,
  ConfirmationDialogService,
} from '@shared/services';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { StatusPillJobApplicationComponent } from '@features/recruitment-shared/components/status-pill-job-application/status-pill-job-application.component';
import { JobApplicationOfferService } from '../../services/job-application-offer.service';
import { NOTICE_POLICY_CONFIG_VALUE } from '../../config/notice-policy.config';
import { buildAmendOfferJobApplicationFormConfig } from '../../config/form/amend-offer-job-application.config';
import { JOB_APPLICATION_OFFER_MESSAGES } from '../../constants/job-application-offer.constants';
import {
  amendOfferFormValues,
  toAmendOfferRequest,
} from '../../utils/job-application-offer.util';
import {
  IAmendOfferForm,
  IJobApplicationOfferTarget,
  INoticePolicy,
} from '../../types/job-application-offer.interface';

/** Dialog body for changing an accepted offer's role, dates, probation and notice, with the reason. */
@Component({
  selector: 'app-amend-offer-job-application',
  imports: [
    ReactiveFormsModule,
    InputFieldComponent,
    StatusPillJobApplicationComponent,
  ],
  templateUrl: './amend-offer-job-application.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AmendOfferJobApplicationComponent
  extends FormBase<IAmendOfferForm>
  implements OnInit
{
  private readonly offerService = inject(JobApplicationOfferService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly appConfigurationService = inject(AppConfigurationService);

  protected readonly selectedRecord =
    input.required<IJobApplicationOfferTarget[]>();
  protected readonly onSuccess = input<() => void>();

  protected readonly messages = JOB_APPLICATION_OFFER_MESSAGES;
  protected readonly target = computed(() => this.selectedRecord()[0]);
  protected readonly showProbation = signal(false);
  protected readonly isFormReady = signal(false);

  ngOnInit(): void {
    this.appConfigurationService
      .afterTouchedConfiguration(() =>
        this.appConfigurationService.configurationValue(
          NOTICE_POLICY_CONFIG_VALUE
        )()
      )
      .pipe(take(1), takeUntilDestroyed(this.destroyRef))
      .subscribe(policy => this.buildForm(policy));
  }

  private buildForm(policy: INoticePolicy | null): void {
    const { offerDto } = this.target();
    this.form = this.formService.createForm<IAmendOfferForm>(
      buildAmendOfferJobApplicationFormConfig(),
      {
        destroyRef: this.destroyRef,
        defaultValues: offerDto ? amendOfferFormValues(offerDto, policy) : {},
      }
    );
    const probation = this.form.formGroup.get('isProbation');
    this.showProbation.set(probation?.value === true);
    this.isFormReady.set(true);
    probation?.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(value => this.showProbation.set(value === true));
  }

  onDialogAccept(): void {
    if (!this.form) {
      return;
    }
    super.onSubmit();
  }

  protected override handleSubmit(): void {
    const values = this.form.getData();
    if (values.isProbation && !values.probationMonths) {
      this.notificationService.error(this.messages.AMEND.PROBATION_MONTHS);
      this.isSubmitting.set(false);
      return;
    }
    const { applicationId, offer } = this.target();
    this.loadingService.show(this.messages.LOADING.AMEND);
    this.form.disable();
    this.offerService
      .amend(applicationId, offer.id, toAmendOfferRequest(values))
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
          this.logger.error('Failed to change the offer terms', error),
      });
  }
}
