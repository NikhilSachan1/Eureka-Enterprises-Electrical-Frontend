import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
} from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of } from 'rxjs';
// CardModule removed — using plain CSS card now
import { APP_CONFIG } from '@core/config/app.config';
import { ICONS } from '@shared/constants';
import {
  ISalaryFields,
  IEmployeeSalarySummaryItem,
} from '@features/payroll-management/types/payroll.interface';
import { PayrollService } from '@features/payroll-management/services/payroll.service';
import { estimateSalary } from '@features/payroll-management/shared/utils/salary-calculation.util';

@Component({
  selector: 'app-salary-summary',
  imports: [CurrencyPipe],
  templateUrl: './salary-summary.component.html',
  styleUrl: './salary-summary.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SalarySummaryComponent {
  private readonly payrollService = inject(PayrollService);

  readonly salaryFields = input.required<ISalaryFields>();

  protected readonly currencyFormat = APP_CONFIG.CURRENCY_CONFIG.DEFAULT;
  protected readonly totalCtcIcon = ICONS.EXPENSE.MONEY;

  /** Payroll rules in force today; without them only TDS is shown as a deduction. */
  private readonly rules = toSignal(
    this.payrollService.getPayrollRules().pipe(
      map(response => response.rules),
      catchError(() => of(null))
    ),
    { initialValue: null }
  );

  private readonly estimate = computed(() =>
    estimateSalary(this.salaryFields(), this.rules())
  );

  protected readonly summaryItems = computed(() =>
    this.getSalarySummaryItems()
  );

  protected readonly totalCTC = computed(() => this.estimate().ctc);

  private getSalarySummaryItems(): IEmployeeSalarySummaryItem[] {
    const estimate = this.estimate();

    return [
      {
        label: 'Gross Salary',
        value: estimate.gross,
        description: 'Basic + HRA + Special Allowance',
        icon: ICONS.EXPENSE.MONEY,
      },
      {
        label: 'Deductions',
        value: estimate.totalDeductions,
        description: `PF ₹${estimate.employeePf} + ESIC ₹${estimate.esic} + PT ₹${estimate.professionalTax} + TDS ₹${estimate.tds} (full month, payroll rules)`,
        icon: ICONS.COMMON.ARROW_DOWN,
      },
      {
        label: 'In-Hand Salary',
        value: estimate.inHand,
        description: 'Gross - Deductions (full month present)',
        icon: ICONS.PAYROLL.WALLET,
      },
      {
        label: 'Employer Benefits',
        value: estimate.employerContribution,
        description: 'Employer PF + Employer ESIC',
        icon: ICONS.COMMON.GIFT,
      },
    ];
  }
}
