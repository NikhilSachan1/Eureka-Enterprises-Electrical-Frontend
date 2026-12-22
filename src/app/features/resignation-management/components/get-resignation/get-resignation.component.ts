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
import {
  ConfirmationDialogService,
  DrawerService,
  TableServerSideParamsBuilderService,
  TableService,
} from '@shared/services';
import {
  EButtonActionType,
  EDrawerSize,
  IEnhancedTable,
  ITableActionClickEvent,
} from '@shared/types';
import { DataTableComponent } from '@shared/components/data-table/data-table.component';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { SearchFilterComponent } from '@shared/components/search-filter/search-filter.component';
import { ResignationService } from '../../services/resignation.service';
import {
  RESIGNATION_HEADER_DIALOG_CONFIG,
  RESIGNATION_REASON_DIALOG_CONFIG,
  RESIGNATION_TERMS_DIALOG_CONFIG,
} from '../../config/dialog/resignation-action.config';
import { SEARCH_FILTER_RESIGNATION_FORM_CONFIG } from '../../config/form/search-filter-resignation.config';
import {
  RESIGNATION_PAGE_HEADER_CONFIG,
  RESIGNATION_TABLE_ENHANCED_CONFIG,
} from '../../config/table/get-resignation.config';
import {
  IResignationGetBaseResponseDto,
  IResignationGetFormDto,
} from '../../types/resignation.dto';
import {
  EResignationHeaderAction,
  EResignationReasonAction,
  EResignationTermsAction,
} from '../../types/resignation.enum';
import { IResignationDrawerData } from '../../types/resignation.interface';
import { toResignationRow } from '../../utils/resignation.util';
import { DetailResignationComponent } from '../detail-resignation/detail-resignation.component';

/** HR's list of resignations and terminations: add, accept, reject, change the last day or cancel. */
@Component({
  selector: 'app-get-resignation',
  imports: [PageHeaderComponent, SearchFilterComponent, DataTableComponent],
  templateUrl: './get-resignation.component.html',
  styleUrl: './get-resignation.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GetResignationComponent implements OnInit {
  private readonly logger = inject(LoggerService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly dataTableService = inject(TableService);
  private readonly drawerService = inject(DrawerService);
  private readonly resignationService = inject(ResignationService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly tableServerSideParamsBuilderService = inject(
    TableServerSideParamsBuilderService
  );

  protected table!: IEnhancedTable;
  private tableFilterData!: TableLazyLoadEvent;

  protected readonly searchFilterConfig = SEARCH_FILTER_RESIGNATION_FORM_CONFIG;
  protected readonly pageHeaderConfig = RESIGNATION_PAGE_HEADER_CONFIG;

  ngOnInit(): void {
    this.table = this.dataTableService.createTable(
      RESIGNATION_TABLE_ENHANCED_CONFIG
    );
  }

  protected onTableStateChange(tableFilterData: TableLazyLoadEvent): void {
    this.tableFilterData = tableFilterData;
    this.loadResignationList();
  }

  private loadResignationList(): void {
    this.table.setLoading(true);
    this.resignationService
      .getResignationList(
        this.tableServerSideParamsBuilderService.buildQueryParams<IResignationGetFormDto>(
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
          this.table.setData(records.map(toResignationRow));
          this.table.updateTableConfig({ totalRecords });
        },
        error: (error: unknown) => {
          this.table.setLoadError();
          this.logger.logUserAction('Failed to load resignations', error);
        },
      });
  }

  protected onHeaderButtonClick(actionName: string): void {
    this.confirmationDialogService.showConfirmationDialog(
      EButtonActionType.SUBMIT,
      RESIGNATION_HEADER_DIALOG_CONFIG[actionName as EResignationHeaderAction],
      null,
      false,
      false,
      { onSuccess: () => this.loadResignationList() }
    );
  }

  protected handleTableActionClick(
    event: ITableActionClickEvent<IResignationGetBaseResponseDto>
  ): void {
    // The data table unwraps each row to its originalRawData (the API record).
    const { actionType, selectedRows } = event;
    const [record] = selectedRows;
    switch (actionType) {
      case EButtonActionType.VIEW:
        this.openDetail(record);
        break;
      case EButtonActionType.APPROVE:
        this.openTerms(actionType, EResignationTermsAction.ACCEPT, record);
        break;
      case EButtonActionType.EDIT:
        this.openTerms(actionType, EResignationTermsAction.CHANGE, record);
        break;
      case EButtonActionType.REJECT:
        this.openReason(actionType, EResignationReasonAction.REJECT, record);
        break;
      case EButtonActionType.CANCEL:
        this.openReason(actionType, EResignationReasonAction.CANCEL, record);
        break;
      default:
        break;
    }
  }

  private openDetail(resignation: IResignationGetBaseResponseDto): void {
    const data: IResignationDrawerData = { resignation };
    const { name, employeeCode, designation } = resignation.employee;
    this.drawerService.showDrawer(DetailResignationComponent, {
      header: name,
      subtitle: [employeeCode, designation].filter(Boolean).join(' · '),
      size: EDrawerSize.LARGE,
      componentData: data,
    });
  }

  private openTerms(
    actionType: EButtonActionType,
    termsAction: EResignationTermsAction,
    record: IResignationGetBaseResponseDto
  ): void {
    this.confirmationDialogService.showConfirmationDialog(
      actionType,
      RESIGNATION_TERMS_DIALOG_CONFIG[termsAction],
      null,
      false,
      false,
      {
        selectedRecord: [record],
        termsAction,
        onSuccess: () => this.loadResignationList(),
      }
    );
  }

  private openReason(
    actionType: EButtonActionType,
    reasonAction: EResignationReasonAction,
    record: IResignationGetBaseResponseDto
  ): void {
    this.confirmationDialogService.showConfirmationDialog(
      actionType,
      RESIGNATION_REASON_DIALOG_CONFIG[reasonAction],
      null,
      false,
      false,
      {
        selectedRecord: [record],
        reasonAction,
        onSuccess: () => this.loadResignationList(),
      }
    );
  }
}
