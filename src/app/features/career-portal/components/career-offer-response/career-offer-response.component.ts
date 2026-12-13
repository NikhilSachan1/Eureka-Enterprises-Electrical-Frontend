import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize, Observable } from 'rxjs';
import { LoggerService } from '@core/services';
import {
  ConfirmationDialogService,
  FormService,
  LoadingService,
  NotificationService,
} from '@shared/services';
import { IDialogActionHandler, IEnhancedForm } from '@shared/types';
import { ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';
import { transformDateFormat } from '@shared/utility';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import {
  CAREER_OFFER_COUNTER_FORM_CONFIG,
  CAREER_OFFER_DECLINE_FORM_CONFIG,
} from '../../config/form/career-offer.config';
import { CAREER_OFFER_PAGE_TEXT } from '../../constants/career-offer.constants';
import { CandidateOfferService } from '../../services/candidate-offer.service';
import { CandidateJoiningService } from '../../services/candidate-joining.service';
import { ICandidateOfferMessageResponseDto } from '@features/recruitment-shared/types/candidate-offer.dto';
import { ECareerOfferResponse } from '@features/recruitment-shared/types/candidate-offer.enum';
import {
  ICareerOfferCounterForm,
  ICareerOfferDeclineForm,
} from '@features/recruitment-shared/types/career-offer.interface';

/**
 * Popup body for accepting, declining or asking for changes to an offer letter, or accepting the
 * appointment letter. Accepting a letter needs the "I have read the company policies" tick.
 */
@Component({
  selector: 'app-career-offer-response',
  imports: [ReactiveFormsModule, InputFieldComponent, RouterLink],
  templateUrl: './career-offer-response.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CareerOfferResponseComponent implements IDialogActionHandler {
  private readonly offerService = inject(CandidateOfferService);
  private readonly joiningService = inject(CandidateJoiningService);
  private readonly formService = inject(FormService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly loadingService = inject(LoadingService);
  private readonly notificationService = inject(NotificationService);
  private readonly logger = inject(LoggerService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly offerId = input.required<string>();
  protected readonly response = input.required<ECareerOfferResponse>();
  /** "5 Jan 2027", for the accept popup. */
  protected readonly joiningOn = input('');
  protected readonly onSuccess = input<() => void>();

  protected readonly text = CAREER_OFFER_PAGE_TEXT;
  protected readonly EResponse = ECareerOfferResponse;
  private readonly isSending = signal(false);
  /** "I have read the company policies". */
  protected readonly policyAccepted = signal(false);
  protected readonly policiesLink = [
    '/',
    ROUTE_BASE_PATHS.CAREER.BASE,
    ROUTES.CAREER.POLICIES,
  ];

  protected readonly counterForm: IEnhancedForm<ICareerOfferCounterForm> =
    this.formService.createForm(CAREER_OFFER_COUNTER_FORM_CONFIG, {
      destroyRef: this.destroyRef,
    });
  protected readonly declineForm: IEnhancedForm<ICareerOfferDeclineForm> =
    this.formService.createForm(CAREER_OFFER_DECLINE_FORM_CONFIG, {
      destroyRef: this.destroyRef,
    });

  onDialogAccept(): void {
    if (this.isSending()) {
      return;
    }
    const request = this.request();
    if (!request) {
      return;
    }
    this.isSending.set(true);
    this.loadingService.show(this.text.SENDING);
    request
      .pipe(
        finalize(() => {
          this.isSending.set(false);
          this.loadingService.hide();
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: response => {
          this.notificationService.success(response.message);
          this.onSuccess()?.();
          this.confirmationDialogService.closeDialog();
        },
        error: error => this.logger.error('Could not answer the offer', error),
      });
  }

  /** Null while a form is not filled in properly. */
  private request(): Observable<ICandidateOfferMessageResponseDto> | null {
    const offerId = this.offerId();
    const response = this.response();
    const isAccept =
      response === ECareerOfferResponse.ACCEPT ||
      response === ECareerOfferResponse.ACCEPT_JOINING;
    if (isAccept && !this.policyAccepted()) {
      this.notificationService.error(this.text.POLICY_REQUIRED);
      return null;
    }
    switch (response) {
      case ECareerOfferResponse.ACCEPT:
        return this.offerService.accept(offerId, { policyAccepted: true });
      case ECareerOfferResponse.ACCEPT_JOINING:
        return this.joiningService.accept(offerId, { policyAccepted: true });
      case ECareerOfferResponse.COUNTER: {
        if (!this.counterForm.validateAndMarkTouched()) {
          return null;
        }
        const { expectedGross, joiningDate, noticePeriodDays, message } =
          this.counterForm.getData();
        return this.offerService.counter(offerId, {
          ...(expectedGross ? { expectedGross: Number(expectedGross) } : {}),
          ...(joiningDate
            ? { joiningDate: transformDateFormat(joiningDate) }
            : {}),
          ...(noticePeriodDays === null || noticePeriodDays === undefined
            ? {}
            : { noticePeriodDays: Number(noticePeriodDays) }),
          message: message ?? '',
        });
      }
      default:
        if (!this.declineForm.validateAndMarkTouched()) {
          return null;
        }
        return this.offerService.decline(offerId, {
          reason: this.declineForm.getData().reason ?? '',
        });
    }
  }
}
