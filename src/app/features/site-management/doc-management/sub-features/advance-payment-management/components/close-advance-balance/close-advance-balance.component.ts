import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  OnInit,
  signal,
} from '@angular/core';
import { ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { defer, finalize, Observable, of, switchMap } from 'rxjs';
import { FormBase } from '@shared/base/form.base';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { FORM_VALIDATION_MESSAGES } from '@shared/constants';
import {
  AttachmentsService,
  ConfirmationDialogService,
} from '@shared/services';
import {
  IDialogActionHandler,
  IFinancialFileUploadResponseDto,
  ITrackedFields,
} from '@shared/types';
import {
  BookPaymentInvoiceSummaryComponent,
  IDocMetricSummaryRow,
} from '@features/site-management/doc-management/sub-features/book-payment-management/components/book-payment-invoice-summary/book-payment-invoice-summary.component';
import { AdvanceLossService } from '@features/site-management/doc-management/sub-features/advance-loss-management/services/advance-loss.service';
import { getCloseAdvanceBalanceFormConfig } from '../../config/form/close-advance-balance.config';
import {
  ADVANCE_SIDE_CLOSURE_OPTIONS,
  ADVANCE_SIDE_TEXT,
  advanceSideOf,
} from '../../constants/advance-side.constants';
import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';
import { AppPermissionService } from '@core/services';
import { APP_PERMISSION } from '@core/constants';
import { AdvancePaymentService } from '../../services/advance-payment.service';
import { IAdvancePaymentGetBaseResponseDto } from '../../types/advance-payment.dto';
import {
  IAdvanceSideText,
  ICloseAdvanceBalanceUIFormDto,
} from '../../types/advance-payment.interface';
import { EAdvanceClosureType } from '../../types/advance-payment.enum';
import { findPendingAdvanceLoss } from '../../utils/advance-payment-table-row.util';

/**
 * Close an advance's open balance, opened from the advance's "Close Balance" row action.
 * Refund: a bank transfer the other way — received from the vendor / paid back to the contractor —
 * final on save.
 * Loss (vendor) / Retained (contractor): saved as pending; approved in the workspace Loss / Retained tab.
 * The amount starts at, and is capped by, what can still be closed.
 */
@Component({
  selector: 'app-close-advance-balance',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    InputFieldComponent,
    ReactiveFormsModule,
    BookPaymentInvoiceSummaryComponent,
  ],
  templateUrl: './close-advance-balance.component.html',
  styleUrl: './close-advance-balance.component.scss',
})
export class CloseAdvanceBalanceComponent
  extends FormBase<ICloseAdvanceBalanceUIFormDto>
  implements OnInit, IDialogActionHandler
{
  private readonly advancePaymentService = inject(AdvancePaymentService);
  private readonly advanceLossService = inject(AdvanceLossService);
  private readonly attachmentsService = inject(AttachmentsService);
  private readonly appPermissionService = inject(AppPermissionService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );

  protected readonly selectedRecord =
    input.required<IAdvancePaymentGetBaseResponseDto[]>();
  protected readonly onSuccess = input.required<() => void>();

  private readonly trackedInputs = signal<
    ITrackedFields<ICloseAdvanceBalanceUIFormDto> | undefined
  >(undefined);

  protected readonly advance = computed(
    (): IAdvancePaymentGetBaseResponseDto | undefined =>
      this.selectedRecord()?.[0]
  );

  protected readonly sideText = computed(
    (): IAdvanceSideText =>
      ADVANCE_SIDE_TEXT[advanceSideOf(this.advance()?.partyType)]
  );

  protected readonly isRefund = computed(
    (): boolean =>
      this.trackedInputs()?.['closureType']?.() === EAdvanceClosureType.REFUND
  );

  protected readonly summaryRows = computed((): IDocMetricSummaryRow[] => {
    const advance = this.advance();
    if (!advance) {
      return [];
    }
    const text = this.sideText();
    return [
      {
        title: `Advance ${advance.advanceNumber ?? ''}`.trim(),
        items: [
          { label: 'Amount', value: advance.amount, tone: 'total' },
          {
            label: text.moved,
            value: advance.paidAmount ?? 0,
            tone: 'booked',
          },
          {
            label: 'Adjusted in invoices',
            value: advance.settledAmount ?? 0,
            tone: 'paid',
          },
          {
            label: `Refund / ${text.lossShort} (incl. pending)`,
            value:
              Number(advance.recoveredAmount ?? 0) +
              Number(advance.pendingLossAmount ?? 0),
            tone: 'deduction',
          },
          {
            label: 'Can close',
            value: advance.closableAmount ?? 0,
            tone: 'remaining',
          },
        ],
      },
    ];
  });

  ngOnInit(): void {
    const advance = this.advance();
    if (!advance) {
      this.notificationService.error(
        FORM_VALIDATION_MESSAGES.SOMETHING_WENT_WRONG
      );
      this.logger.error('Close advance balance: no advance selected');
      return;
    }
    const closable = Number(advance.closableAmount ?? 0);
    // Taken before the form sets its latest allowed date, so today is never past it.
    const today = new Date();
    // Refund and loss have their own permissions: offer only what this user may record.
    const allowed: Record<EAdvanceClosureType, boolean> = {
      [EAdvanceClosureType.REFUND]: this.appPermissionService.hasPermission(
        APP_PERMISSION.ADVANCE_PAYMENT_DOC.REFUND
      ),
      [EAdvanceClosureType.LOSS]: this.appPermissionService.hasPermission(
        APP_PERMISSION.ADVANCE_PAYMENT_DOC.LOSS_ADD
      ),
    };
    const closureOptions = ADVANCE_SIDE_CLOSURE_OPTIONS[
      advanceSideOf(advance.partyType)
    ].filter(option => allowed[option.value as EAdvanceClosureType]);

    this.form = this.formService.createForm<ICloseAdvanceBalanceUIFormDto>(
      getCloseAdvanceBalanceFormConfig(
        closureOptions,
        advanceSideOf(advance.partyType) === EDocContext.SALES
      ),
      {
        destroyRef: this.destroyRef,
        defaultValues: {
          closureType: allowed[EAdvanceClosureType.REFUND]
            ? EAdvanceClosureType.REFUND
            : EAdvanceClosureType.LOSS,
          closureDate: today,
          amount: closable > 0 ? closable : undefined,
        },
      }
    );

    // Cannot go past what is left to close; the server checks again on save (and on approval).
    const amountControl = this.form.formGroup.get('amount');
    amountControl?.addValidators(Validators.max(closable));
    amountControl?.updateValueAndValidity({ emitEvent: false });

    this.trackedInputs.set(
      this.formService.trackMultipleFieldChanges<ICloseAdvanceBalanceUIFormDto>(
        this.form.formGroup,
        ['closureType'],
        this.destroyRef
      )
    );
  }

  onDialogAccept(): void {
    const advance = this.advance();
    // One loss waits for approval at a time; a refund is still allowed.
    if (!this.isRefund() && advance && findPendingAdvanceLoss(advance)) {
      this.notificationService.error(this.sideText().lossPendingMessage);
      return;
    }
    super.onSubmit();
  }

  protected override handleSubmit(): void {
    const formData = this.form.getData();
    const files = formData.proofAttachment as File[] | undefined;
    const isRefund = formData.closureType === EAdvanceClosureType.REFUND;
    const text = this.sideText();

    this.loadingService.show({
      title: isRefund
        ? 'Recording refund'
        : `Recording ${text.lossShort.toLowerCase()}`,
      message: isRefund ? text.refundLoading : text.lossLoading,
    });
    this.form.disable();

    defer(() =>
      files?.length
        ? this.attachmentsService.uploadFinancialDocument(files[0])
        : of<IFinancialFileUploadResponseDto | null>(null)
    )
      .pipe(
        switchMap(upload => this.save(formData, upload)),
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
          this.onSuccess()();
          this.confirmationDialogService.closeDialog();
        },
        error: error => {
          this.logger.error('Failed to close advance balance', error);
          this.notificationService.error(
            isRefund
              ? 'Could not record the refund. Please try again.'
              : text.lossError
          );
        },
      });
  }

  private save(
    formData: ICloseAdvanceBalanceUIFormDto,
    upload: IFinancialFileUploadResponseDto | null
  ): Observable<{ message: string }> {
    const advancePaymentId = this.selectedRecord()[0].id;
    const fileKey = upload?.fileKey ?? null;
    const fileName = upload?.fileName ?? null;

    if (formData.closureType === EAdvanceClosureType.REFUND) {
      return this.advancePaymentService.addAdvanceRefund({
        advancePaymentId,
        transferDate: formData.closureDate,
        amount: formData.amount,
        utrNumber: formData.utrNumber ?? '',
        receivedInAccount: formData.receivedInAccount ?? '',
        fileKey,
        fileName,
        remarks: formData.remarks ?? null,
      });
    }
    return this.advanceLossService.addAdvanceLoss({
      advancePaymentId,
      lossDate: formData.closureDate,
      amount: formData.amount,
      fileKey,
      fileName,
      remarks: formData.remarks ?? '',
    });
  }
}
