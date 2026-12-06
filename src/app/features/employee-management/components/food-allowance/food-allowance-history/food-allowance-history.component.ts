import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DRAWER_DATA } from '@shared/constants/drawer.constants';
import { PayrollService } from '@features/payroll-management/services/payroll.service';
import {
  IFoodAllowanceHistoryItem,
  IFoodAllowanceRow,
} from '@features/payroll-management/types/payroll.dto';
import { APP_CONFIG } from '@core/config';
import { LoggerService } from '@core/services';
import { PAYROLL_MESSAGES } from '@features/payroll-management/constants';

@Component({
  selector: 'app-food-allowance-history',
  imports: [CurrencyPipe, DatePipe],
  templateUrl: './food-allowance-history.component.html',
  styleUrl: './food-allowance-history.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FoodAllowanceHistoryComponent implements OnInit {
  protected readonly drawerData = inject(DRAWER_DATA) as {
    row: IFoodAllowanceRow;
    companyAmount: number;
  };
  private readonly payrollService = inject(PayrollService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly logger = inject(LoggerService);

  protected readonly currencyFormat = APP_CONFIG.CURRENCY_CONFIG.DEFAULT;
  protected readonly history = signal<IFoodAllowanceHistoryItem[]>([]);
  protected readonly loading = signal(true);
  protected readonly loadError = signal(false);

  ngOnInit(): void {
    this.loadHistory();
  }

  private loadHistory(): void {
    this.loading.set(true);
    this.loadError.set(false);

    this.payrollService
      .getFoodAllowanceHistory(this.drawerData.row.userId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: data => {
          this.history.set(data);
          this.loading.set(false);
        },
        error: err => {
          this.loadError.set(true);
          this.loading.set(false);
          this.logger.error(
            PAYROLL_MESSAGES.ERROR.FOOD_ALLOWANCE_LOAD_FAILED,
            err
          );
        },
      });
  }

  protected isCurrentRow(item: IFoodAllowanceHistoryItem): boolean {
    return item.effectiveTo === null;
  }

  protected displayAmount(item: IFoodAllowanceHistoryItem): number {
    return item.amount ?? this.drawerData.companyAmount;
  }

  protected isCompanyDefault(item: IFoodAllowanceHistoryItem): boolean {
    return item.amount === null;
  }
}
