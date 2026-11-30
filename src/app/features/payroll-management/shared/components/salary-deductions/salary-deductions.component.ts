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
import { APP_CONFIG } from '@core/config/app.config';
import { ISalaryFields } from '@features/payroll-management/types/payroll.interface';
import { PayrollService } from '@features/payroll-management/services/payroll.service';
import {
  describeEsicRule,
  describePfRule,
  estimateSalary,
} from '@features/payroll-management/shared/utils/salary-calculation.util';

/**
 * Employee PF and ESIC of the structure, worked out from the payroll rules in force (read-only:
 * nobody types these amounts).
 */
@Component({
  selector: 'app-salary-deductions',
  imports: [CurrencyPipe],
  templateUrl: './salary-deductions.component.html',
  styleUrl: './salary-deductions.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SalaryDeductionsComponent {
  private readonly payrollService = inject(PayrollService);

  readonly salaryFields = input.required<ISalaryFields>();

  protected readonly currencyFormat = APP_CONFIG.CURRENCY_CONFIG.DEFAULT;

  private readonly rules = toSignal(
    this.payrollService.getPayrollRules().pipe(
      map(response => response.rules),
      catchError(() => of(null))
    ),
    { initialValue: null }
  );

  protected readonly estimate = computed(() =>
    estimateSalary(this.salaryFields(), this.rules())
  );

  protected readonly pfRule = computed(() =>
    describePfRule(this.salaryFields(), this.rules())
  );

  protected readonly esicRule = computed(() =>
    describeEsicRule(this.estimate().gross, this.rules())
  );
}
