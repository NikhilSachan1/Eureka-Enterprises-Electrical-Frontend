import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TableLazyLoadEvent } from 'primeng/table';
import { finalize } from 'rxjs';
import { LoggerService } from '@core/services';
import { ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';
import {
  ConfirmationDialogService,
  RouterNavigationService,
  TableServerSideParamsBuilderService,
  TableService,
} from '@shared/services';
import {
  EButtonActionType,
  IDialogActionConfig,
  IEnhancedTable,
  ITableActionClickEvent,
} from '@shared/types';
import { DataTableComponent } from '@shared/components/data-table/data-table.component';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { SearchFilterComponent } from '@shared/components/search-filter/search-filter.component';
import { FinalSettlementService } from '../../services/final-settlement.service';
import {
  SETTLEMENT_ACTION_DIALOG,
  START_FINAL_SETTLEMENT_DIALOG_CONFIG,
} from '../../config/dialog/final-settlement-action.config';
import { SEARCH_FILTER_FINAL_SETTLEMENT_FORM_CONFIG } from '../../config/form/search-filter-final-settlement.config';
import {
  FINAL_SETTLEMENT_PAGE_HEADER_CONFIG,
  FINAL_SETTLEMENT_TABLE_ENHANCED_CONFIG,
} from '../../config/table/get-final-settlement.config';
import {
  IFinalSettlementDto,
  IFinalSettlementGetFormDto,
} from '../../types/final-settlement.dto';
import { EFinalSettlementAction } from '../../types/final-settlement.enum';
import { toFinalSettlementRow } from '../../utils/final-settlement.util';

/** Full and final settlements: start, open or cancel. */
@Component({
  selector: 'app-get-final-settlement',
  imports: [PageHeaderComponent, SearchFilterComponent, DataTableComponent],
  templateUrl: './get-final-settlement.component.html',
  styleUrl: './get-final-settlement.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GetFinalSettlementComponent implements OnInit {
  private readonly logger = inject(LoggerService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly dataTableService = inject(TableService);
  private readonly routerNavigationService = inject(RouterNavigationService);
  private readonly finalSettlementService = inject(FinalSettlementService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly tableServerSideParamsBuilderService = inject(
    TableServerSideParamsBuilderService
  );

  protected table!: IEnhancedTable;
  private tableFilterData!: TableLazyLoadEvent;

  protected readonly searchFilterConfig =
    SEARCH_FILTER_FINAL_SETTLEMENT_FORM_CONFIG;
  protected readonly pageHeaderConfig = FINAL_SETTLEMENT_PAGE_HEADER_CONFIG;

  ngOnInit(): void {
    this.table = this.dataTableService.createTable(
      FINAL_SETTLEMENT_TABLE_ENHANCED_CONFIG
    );
  }

  protected onTableStateChange(tableFilterData: TableLazyLoadEvent): void {
    this.tableFilterData = tableFilterData;
    this.loadSettlements();
  }

  private loadSettlements(): void {
    this.table.setLoading(true);
    this.finalSettlementService
      .getList(
        this.tableServerSideParamsBuilderService.buildQueryParams<IFinalSettlementGetFormDto>(
          this.tableFilterData,
          this.table.getHeaders()
        )
      )
      .pipe(
        finalize(() => this.table.setLoading(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: ({ records, totalRecords }) => {
          this.table.setData(records.map(toFinalSettlementRow));
          this.table.updateTableConfig({ totalRecords });
        },
        error: (error: unknown) => {
          this.table.setLoadError();
          this.logger.logUserAction('Failed to load settlements', error);
        },
      });
  }

  protected onStartClick(): void {
    this.openDialog(
      EButtonActionType.SUBMIT,
      START_FINAL_SETTLEMENT_DIALOG_CONFIG
    );
  }

  protected handleTableActionClick(
    event: ITableActionClickEvent<IFinalSettlementDto>
  ): void {
    // The data table unwraps each row to its originalRawData (the API record).
    const { actionType, selectedRows } = event;
    const [record] = selectedRows;
    if (actionType === EButtonActionType.VIEW) {
      this.openDetail(record);
      return;
    }
    if (actionType === EButtonActionType.CANCEL) {
      this.openDialog(
        actionType,
        SETTLEMENT_ACTION_DIALOG[EFinalSettlementAction.CANCEL].dialog,
        {
          settlementAction: EFinalSettlementAction.CANCEL,
          selectedRecord: [record],
        }
      );
    }
  }

  private openDetail(settlement: IFinalSettlementDto): void {
    void this.routerNavigationService.navigateToRoute([
      '/',
      ROUTE_BASE_PATHS.FINAL_SETTLEMENT,
      ROUTES.FINAL_SETTLEMENT.VIEW,
      settlement.id,
    ]);
  }

  private openDialog(
    actionType: EButtonActionType,
    dialog: IDialogActionConfig,
    inputs: Record<string, unknown> = {}
  ): void {
    this.confirmationDialogService.showConfirmationDialog(
      actionType,
      dialog,
      null,
      false,
      false,
      { ...inputs, onSuccess: () => this.loadSettlements() }
    );
  }
}
