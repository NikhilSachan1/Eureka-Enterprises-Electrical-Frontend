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
import { TableLazyLoadEvent } from 'primeng/table';
import { LoggerService } from '@core/services';
import { PayrollService } from '@features/payroll-management/services/payroll.service';
import {
  IFoodAllowanceListGetResponseDto,
  IFoodAllowanceRow,
} from '@features/payroll-management/types/payroll.dto';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { DataTableComponent } from '@shared/components/data-table/data-table.component';
import {
  ConfirmationDialogService,
  DrawerService,
  TableServerSideParamsBuilderService,
  TableService,
} from '@shared/services';
import { SearchFilterComponent } from '@shared/components/search-filter/search-filter.component';
import { SEARCH_FILTER_FOOD_ALLOWANCE_FORM_CONFIG } from '../../configs/form/search-filter-food-allowance.config';
import { FOOD_ALLOWANCE_TABLE_ENHANCED_CONFIG } from '../../configs/table/food-allowance.table.config';
import {
  FOOD_ALLOWANCE_DIALOG_CONFIG_MAP,
  COMPANY_FOOD_ALLOWANCE_DIALOG_CONFIG,
} from '../../configs/dialog/food-allowance.dialog.config';
import { COMMON_PAGE_HEADER_ACTIONS } from '@shared/config/common-page-header-actions.config';
import { ICONS } from '@shared/constants';
import { APP_PERMISSION } from '@core/constants';
import {
  EButtonActionType,
  EDataType,
  IDataViewDetailsWithEntity,
  IEnhancedTable,
  IPageHeaderConfig,
  ITableActionClickEvent,
} from '@shared/types';
import { APP_CONFIG } from '@core/config';
import { PAYROLL_MESSAGES } from '@features/payroll-management/constants';
import { FoodAllowanceHistoryComponent } from './food-allowance-history/food-allowance-history.component';

@Component({
  selector: 'app-food-allowance',
  imports: [PageHeaderComponent, SearchFilterComponent, DataTableComponent],
  templateUrl: './food-allowance.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FoodAllowanceComponent implements OnInit {
  private readonly logger = inject(LoggerService);
  private readonly payrollService = inject(PayrollService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly drawerService = inject(DrawerService);
  private readonly tableService = inject(TableService);
  private readonly paramsBuilder = inject(TableServerSideParamsBuilderService);
  private readonly destroyRef = inject(DestroyRef);

  protected table!: IEnhancedTable;
  protected readonly searchFilterConfig =
    SEARCH_FILTER_FOOD_ALLOWANCE_FORM_CONFIG;
  protected readonly companyAmount = signal<number>(0);
  private lazyLoadEvent: TableLazyLoadEvent | null = null;

  protected pageHeaderConfig = computed<IPageHeaderConfig>(() => ({
    title: PAYROLL_MESSAGES.PAGE_HEADER.FOOD_ALLOWANCE_TITLE,
    subtitle: PAYROLL_MESSAGES.PAGE_HEADER.FOOD_ALLOWANCE_SUBTITLE,
    showHeaderButton: true,
    headerButtonConfig: [
      {
        ...COMMON_PAGE_HEADER_ACTIONS.PAGE_HEADER_BUTTON_1,
        label: 'Update Company Amount',
        icon: ICONS.ACTIONS.PENCIL,
        actionName: 'updateCompanyAmount',
        permission: [APP_PERMISSION.FOOD_ALLOWANCE.EDIT],
      },
    ],
  }));

  ngOnInit(): void {
    this.table = this.tableService.createTable(
      FOOD_ALLOWANCE_TABLE_ENHANCED_CONFIG
    );
  }

  protected onTableStateChange(event: TableLazyLoadEvent): void {
    this.lazyLoadEvent = event;
    this.loadFoodAllowances();
  }

  protected loadFoodAllowances(): void {
    const event = this.lazyLoadEvent ?? {};
    const { page, pageSize } = this.paramsBuilder.resolvePagination(event);
    const search =
      typeof event.globalFilter === 'string' ? event.globalFilter.trim() : '';

    this.table.setLoading(true);
    this.payrollService
      .getFoodAllowances({
        page,
        limit: pageSize,
        ...(search ? { search } : {}),
      })
      .pipe(
        finalize(() => this.table.setLoading(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: IFoodAllowanceListGetResponseDto) => {
          this.companyAmount.set(response.companyAmount);
          this.table.setData(response.records);
          this.table.updateTableConfig({ totalRecords: response.total });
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
      this.openEditDialog(row);
    } else if (actionType === EButtonActionType.VIEW) {
      this.openHistoryDrawer(row);
    }
  }

  private openEditDialog(row: IFoodAllowanceRow): void {
    const config = FOOD_ALLOWANCE_DIALOG_CONFIG_MAP[EButtonActionType.EDIT];
    const recordDetail: IDataViewDetailsWithEntity = {
      entity: {
        name: row.employeeName,
        subtitle: row.employeeId ?? undefined,
        showImage: true,
      },
      details: [
        {
          entryData: [
            {
              label: 'Current Monthly Amount',
              value: row.monthlyAmount,
              type: EDataType.CURRENCY,
              format: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
            },
          ],
        },
      ],
    };
    this.confirmationDialogService.showConfirmationDialog(
      EButtonActionType.EDIT,
      config,
      recordDetail,
      false,
      true,
      {
        selectedRecord: [row],
        companyAmount: this.companyAmount(),
        onSuccess: () => this.loadFoodAllowances(),
      }
    );
  }

  protected onHeaderButtonClick(actionName: string): void {
    if (actionName === 'updateCompanyAmount') {
      this.confirmationDialogService.showConfirmationDialog(
        EButtonActionType.PAGE_HEADER_BUTTON_1,
        COMPANY_FOOD_ALLOWANCE_DIALOG_CONFIG,
        null,
        false,
        false,
        {
          currentAmount: this.companyAmount(),
          onSuccess: () => this.loadFoodAllowances(),
        }
      );
    }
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
