import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { LoggerService } from '@core/services';
import { PayrollService } from '@features/payroll-management/services/payroll.service';
import {
  IFoodAllowanceListGetResponseDto,
  IFoodAllowanceRow,
} from '@features/payroll-management/types/payroll.dto';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { DataTableComponent } from '@shared/components/data-table/data-table.component';
import { DrawerService, LoadingService, TableService } from '@shared/services';
import { FOOD_ALLOWANCE_TABLE_ENHANCED_CONFIG } from '../../configs/table/food-allowance.table.config';
import {
  EButtonActionType,
  EDrawerSize,
  IEnhancedTable,
  IPageHeaderConfig,
  ITableActionClickEvent,
} from '@shared/types';
import { PAYROLL_MESSAGES } from '@features/payroll-management/constants';
import { EditFoodAllowanceComponent } from './edit-food-allowance/edit-food-allowance.component';
import { FoodAllowanceHistoryComponent } from './food-allowance-history/food-allowance-history.component';

@Component({
  selector: 'app-food-allowance',
  imports: [PageHeaderComponent, DataTableComponent],
  templateUrl: './food-allowance.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FoodAllowanceComponent implements OnInit {
  private readonly logger = inject(LoggerService);
  private readonly payrollService = inject(PayrollService);
  private readonly loadingService = inject(LoadingService);
  private readonly drawerService = inject(DrawerService);
  private readonly tableService = inject(TableService);
  private readonly destroyRef = inject(DestroyRef);

  protected table!: IEnhancedTable;
  protected readonly companyAmount = signal<number>(0);

  protected pageHeaderConfig = computed<IPageHeaderConfig>(() => ({
    title: PAYROLL_MESSAGES.PAGE_HEADER.FOOD_ALLOWANCE_TITLE,
    subtitle: PAYROLL_MESSAGES.PAGE_HEADER.FOOD_ALLOWANCE_SUBTITLE,
  }));

  ngOnInit(): void {
    this.table = this.tableService.createTable(
      FOOD_ALLOWANCE_TABLE_ENHANCED_CONFIG
    );
    this.loadFoodAllowances();
  }

  private loadFoodAllowances(): void {
    this.table.setLoading(true);
    this.payrollService
      .getFoodAllowances()
      .pipe(
        finalize(() => this.table.setLoading(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: IFoodAllowanceListGetResponseDto) => {
          this.companyAmount.set(response.companyAmount);
          this.table.setData(response.records);
          this.table.updateTableConfig({
            totalRecords: response.records.length,
          });
        },
        error: error => {
          this.table.setLoadError();
          this.logger.error(
            PAYROLL_MESSAGES.ERROR.FOOD_ALLOWANCE_LOAD_FAILED,
            error
          );
        },
      });
  }

  protected handleTableActionClick(
    event: ITableActionClickEvent<IFoodAllowanceRow>,
    _isBulk: boolean
  ): void {
    const { actionType, selectedRows } = event;
    const [row] = selectedRows;

    if (actionType === EButtonActionType.EDIT) {
      this.openEditDrawer(row);
    } else if (actionType === EButtonActionType.VIEW) {
      this.openHistoryDrawer(row);
    }
  }

  private openEditDrawer(row: IFoodAllowanceRow): void {
    this.drawerService.showDrawer(EditFoodAllowanceComponent, {
      header: `Food Allowance — ${row.employeeName}`,
      subtitle: 'Set a custom monthly food allowance for this employee',
      size: EDrawerSize.SMALL,
      componentData: {
        row,
        companyAmount: this.companyAmount(),
      },
    });

    this.drawerService
      .getDrawerEvents()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(event => {
        if (event.type === 'hide') {
          this.loadFoodAllowances();
        }
      });
  }

  private openHistoryDrawer(row: IFoodAllowanceRow): void {
    this.drawerService.showDrawer(FoodAllowanceHistoryComponent, {
      header: `History — ${row.employeeName}`,
      subtitle: 'Food allowance change log with effective dates',
      componentData: {
        row,
        companyAmount: this.companyAmount(),
      },
    });
  }
}
