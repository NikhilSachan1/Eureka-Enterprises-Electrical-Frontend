import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { PayrollService } from '@features/payroll-management/services/payroll.service';
import { IPayrollRulesGetResponseDto } from '@features/payroll-management/types/payroll.dto';
import { PAYROLL_MESSAGES } from '@features/payroll-management/constants';
import { APP_CONFIG } from '@core/config';
import { IPageHeaderConfig } from '@shared/types';
import { LoggerService } from '@core/services';

@Component({
  selector: 'app-payroll-rules',
  imports: [PageHeaderComponent, CurrencyPipe],
  templateUrl: './payroll-rules.component.html',
  styleUrl: './payroll-rules.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PayrollRulesComponent implements OnInit {
  private readonly payrollService = inject(PayrollService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly logger = inject(LoggerService);

  protected readonly currencyFormat = APP_CONFIG.CURRENCY_CONFIG.DEFAULT;

  protected readonly rulesData = signal<IPayrollRulesGetResponseDto | null>(
    null
  );
  protected readonly loading = signal(true);
  protected readonly loadError = signal(false);

  protected readonly pageHeaderConfig = computed<IPageHeaderConfig>(() => ({
    title: PAYROLL_MESSAGES.PAGE_HEADER.PAYROLL_RULES_TITLE,
    subtitle: PAYROLL_MESSAGES.PAGE_HEADER.PAYROLL_RULES_SUBTITLE,
  }));

  protected readonly splitSlabs = computed(() => {
    const slabs = this.rulesData()?.rules?.salarySplit?.slabs ?? [];
    return slabs.map((slab, i) => {
      const previous = i > 0 ? slabs[i - 1].upTo : null;
      const rupees = (v: number): string => `₹${v.toLocaleString('en-IN')}`;
      return {
        ...slab,
        label:
          slab.upTo === null
            ? previous === null
              ? 'Any gross'
              : `Above ${rupees(previous)}`
            : previous === null
              ? `Up to ${rupees(slab.upTo)}`
              : `${rupees(previous + 1)} – ${rupees(slab.upTo)}`,
      };
    });
  });

  ngOnInit(): void {
    this.payrollService
      .getPayrollRules()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: data => {
          this.rulesData.set(data);
          this.loading.set(false);
        },
        error: err => {
          this.loading.set(false);
          this.loadError.set(true);
          this.logger.error(
            PAYROLL_MESSAGES.ERROR.PAYROLL_RULES_LOAD_FAILED,
            err
          );
        },
      });
  }
}
