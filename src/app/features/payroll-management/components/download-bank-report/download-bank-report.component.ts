import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { DOWNLOAD_BANK_REPORT_FORM_CONFIG } from '@features/payroll-management/config/form/download-bank-report.config';
import { PAYROLL_MESSAGES } from '@features/payroll-management/constants';
import { PayrollService } from '@features/payroll-management/services/payroll.service';
import { IPayrollBankReportFormDto } from '@features/payroll-management/types/payroll.dto';
import { FormBase } from '@shared/base/form.base';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { ConfirmationDialogService, GalleryService } from '@shared/services';
import { IDialogActionHandler } from '@shared/types';
import { formatMonthYear } from '@shared/utility';
import { finalize } from 'rxjs';

/** Asks for a month and opens the salary bank report (PDF for the bank) of it. */
@Component({
  selector: 'app-download-bank-report',
  imports: [InputFieldComponent, ReactiveFormsModule],
  templateUrl: './download-bank-report.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DownloadBankReportComponent
  extends FormBase<IPayrollBankReportFormDto>
  implements OnInit, IDialogActionHandler
{
  private readonly payrollService = inject(PayrollService);
  private readonly galleryService = inject(GalleryService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );

  /** Month to start with (the one the payslip screen shows). */
  protected readonly month = input<Date>();

  ngOnInit(): void {
    this.form = this.formService.createForm<IPayrollBankReportFormDto>(
      DOWNLOAD_BANK_REPORT_FORM_CONFIG,
      {
        destroyRef: this.destroyRef,
        defaultValues: { monthYear: this.month() },
      }
    );
  }

  onDialogAccept(): void {
    super.onSubmit();
  }

  protected override handleSubmit(): void {
    const { monthYear, account } = this.form.getData();
    if (!monthYear || !account) {
      return;
    }
    const month = new Date(monthYear);

    this.form.disable();
    this.loadingService.show({
      title: PAYROLL_MESSAGES.LOADING.BANK_REPORT,
      message: PAYROLL_MESSAGES.LOADING_MESSAGES.BANK_REPORT,
    });

    this.payrollService
      .getBankReportBlob({ monthYear: month, account })
      .pipe(
        finalize(() => {
          this.loadingService.hide();
          this.form.enable();
          this.isSubmitting.set(false);
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: blob => {
          const label = formatMonthYear(
            month.getMonth() + 1,
            month.getFullYear()
          ).replace(/\s+/g, '_');
          this.galleryService.show([
            {
              mediaKey: `Salary_Bank_Report_${label}.pdf`,
              actualMediaUrl: URL.createObjectURL(blob),
            },
          ]);
          this.confirmationDialogService.closeDialog();
        },
        error: error => {
          this.logger.error(PAYROLL_MESSAGES.ERROR.BANK_REPORT_FAILED, error);
          this.notificationService.error(
            PAYROLL_MESSAGES.ERROR.BANK_REPORT_FAILED
          );
        },
      });
  }
}
