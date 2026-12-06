import { DatePipe, formatCurrency } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import { APP_CONFIG } from '@core/config';
import { AppPermissionService } from '@core/services';
import { IPayrollMonthSummaryResponseDto } from '@features/payroll-management/types/payroll.dto';
import {
  IPayrollFlowAction,
  IPayrollFlowView,
  TPayrollFlowActionKey,
} from '@features/payroll-management/types/payroll.interface';
import { buildPayrollFlowView } from '@features/payroll-management/shared/utils/payroll-month-flow.util';

/**
 * Steps of a month's payroll as a timeline: generate → review → approve → pay. Every step
 * stays on screen; the one to do now is highlighted, finished ones are ticked and the ones
 * that have to wait for an earlier step are shown greyed out with the reason.
 */
@Component({
  selector: 'app-payroll-month-flow',
  imports: [DatePipe],
  templateUrl: './payroll-month-flow.component.html',
  styleUrl: './payroll-month-flow.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PayrollMonthFlowComponent {
  private readonly permissionService = inject(AppPermissionService);
  private readonly datePipe = new DatePipe(
    APP_CONFIG.DATE_FORMATS.DISPLAY_LOCALE
  );

  readonly month = input.required<Date>();
  readonly summary = input<IPayrollMonthSummaryResponseDto | null>(null);
  readonly loading = input(false);

  readonly flowAction = output<TPayrollFlowActionKey>();

  protected readonly monthFormat = APP_CONFIG.DATE_FORMATS.MONTH_YEAR_LONG;

  protected readonly view = computed<IPayrollFlowView | null>(() => {
    const summary = this.summary();
    if (!summary) {
      return null;
    }
    return buildPayrollFlowView(
      summary,
      this.datePipe.transform(this.month(), this.monthFormat) ?? '',
      value =>
        formatCurrency(
          value,
          APP_CONFIG.NUMBER_FORMATS.LOCALE,
          APP_CONFIG.CURRENCY_CONFIG.SYMBOL,
          APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
          APP_CONFIG.NUMBER_FORMATS.WITH_DECIMALS
        ),
      permission => this.permissionService.hasAnyPermission(permission)
    );
  });

  /** Only `next` and `ready` steps can be clicked. */
  protected isActionable(item: IPayrollFlowAction): boolean {
    return item.state === 'next' || item.state === 'ready';
  }

  protected run(item: IPayrollFlowAction): void {
    if (this.isActionable(item) && !this.loading()) {
      this.flowAction.emit(item.key);
    }
  }
}
