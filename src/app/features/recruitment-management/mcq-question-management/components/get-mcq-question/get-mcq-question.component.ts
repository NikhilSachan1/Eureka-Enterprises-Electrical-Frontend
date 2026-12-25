import { NgClass } from '@angular/common';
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
import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import {
  ConfirmationDialogService,
  DrawerService,
  RouterNavigationService,
  TableServerSideParamsBuilderService,
  TableService,
} from '@shared/services';
import { ICONS, ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';
import {
  EButtonActionType,
  EDrawerSize,
  IDataViewDetailsWithEntity,
  IEnhancedTable,
  IPageHeaderConfig,
  ITableActionClickEvent,
  ITableSearchFilterFormConfig,
} from '@shared/types';
import { COMMON_PAGE_HEADER_ACTIONS } from '@shared/config/common-page-header-actions.config';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { SearchFilterComponent } from '@shared/components/search-filter/search-filter.component';
import { DataTableComponent } from '@shared/components/data-table/data-table.component';
import { McqQuestionService } from '../../services/mcq-question.service';
import {
  MCQ_QUESTION_ACTION_CONFIG_MAP,
  MCQ_QUESTION_TABLE_ENHANCED_CONFIG,
  SEARCH_FILTER_MCQ_QUESTION_FORM_CONFIG,
} from '../../config';
import {
  IMcqQuestionGetBaseResponseDto,
  IMcqQuestionGetFormDto,
} from '../../types/mcq-question.dto';
import {
  formatMcqAnswers,
  toMcqQuestionRow,
} from '../../utils/mcq-question.util';
import { MCQ_QUESTION_TABLE_TEMPLATES } from '../../constants/mcq-question.constants';
import { IMcqQuestion } from '../../types/mcq-question.interface';
import { GetMcqQuestionDetailComponent } from '../get-mcq-question-detail/get-mcq-question-detail.component';

/** The question bank. Tests pick their questions at random from the active ones. */
@Component({
  selector: 'app-get-mcq-question',
  imports: [
    NgClass,
    PageHeaderComponent,
    SearchFilterComponent,
    DataTableComponent,
  ],
  templateUrl: './get-mcq-question.component.html',
  styleUrl: './get-mcq-question.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GetMcqQuestionComponent implements OnInit {
  private readonly logger = inject(LoggerService);
  private readonly routerNavigationService = inject(RouterNavigationService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly dataTableService = inject(TableService);
  private readonly mcqQuestionService = inject(McqQuestionService);
  private readonly drawerService = inject(DrawerService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly tableServerSideParamsBuilderService = inject(
    TableServerSideParamsBuilderService
  );

  protected table!: IEnhancedTable;
  protected tableFilterData!: TableLazyLoadEvent;
  protected searchFilterConfig!: ITableSearchFilterFormConfig;

  protected readonly pageHeaderConfig = this.getPageHeaderConfig();
  protected readonly tableTemplates = MCQ_QUESTION_TABLE_TEMPLATES;

  ngOnInit(): void {
    this.table = this.dataTableService.createTable(
      MCQ_QUESTION_TABLE_ENHANCED_CONFIG
    );
    this.searchFilterConfig = SEARCH_FILTER_MCQ_QUESTION_FORM_CONFIG;
  }

  private loadQuestionList(): void {
    this.table.setLoading(true);
    this.mcqQuestionService
      .getQuestionList(this.prepareParamData())
      .pipe(
        finalize(() => this.table.setLoading(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: ({ records, totalRecords }) => {
          this.table.setData(records.map(toMcqQuestionRow));
          this.table.updateTableConfig({ totalRecords });
        },
        error: error => {
          this.table.setLoadError();
          this.logger.logUserAction('Failed to load MCQ questions', error);
        },
      });
  }

  private prepareParamData(): IMcqQuestionGetFormDto {
    return this.tableServerSideParamsBuilderService.buildQueryParams<IMcqQuestionGetFormDto>(
      this.tableFilterData,
      this.table.getHeaders()
    );
  }

  protected onTableStateChange(tableFilterData: TableLazyLoadEvent): void {
    this.tableFilterData = tableFilterData;
    this.loadQuestionList();
  }

  protected handleTableActionClick(
    event: ITableActionClickEvent<IMcqQuestionGetBaseResponseDto>,
    isBulk: boolean
  ): void {
    const { actionType, selectedRows } = event;
    const [selectedFirstRow] = selectedRows;

    if (actionType === EButtonActionType.VIEW) {
      this.drawerService.showDrawer(GetMcqQuestionDetailComponent, {
        header: 'Question Details',
        subtitle: 'The question, its options and the correct answer',
        size: EDrawerSize.MEDIUM,
        componentData: { question: selectedFirstRow },
      });
      return;
    }

    if (actionType === EButtonActionType.EDIT) {
      this.navigateTo(
        ROUTES.RECRUITMENT.MCQ_QUESTION.EDIT,
        selectedFirstRow.id
      );
      return;
    }

    this.confirmationDialogService.showConfirmationDialog(
      actionType,
      MCQ_QUESTION_ACTION_CONFIG_MAP[actionType],
      this.prepareRecordDetail(selectedFirstRow),
      isBulk,
      !isBulk,
      {
        selectedRecord: selectedRows,
        onSuccess: () => this.loadQuestionList(),
      }
    );
  }

  private prepareRecordDetail(
    record: IMcqQuestionGetBaseResponseDto
  ): IDataViewDetailsWithEntity {
    const row = toMcqQuestionRow(record);
    return {
      details: [
        {
          entryData: [
            {
              label: 'Correct Answer',
              value: formatMcqAnswers(row.answers),
            },
            { label: 'Status', value: row.status },
          ],
        },
      ],
      entity: { name: record.question },
    };
  }

  protected onHeaderButtonClick(actionName: string): void {
    if (actionName === 'addMcqQuestion') {
      this.navigateTo(ROUTES.RECRUITMENT.MCQ_QUESTION.ADD);
    }
    if (actionName === 'importMcqQuestions') {
      this.navigateTo(ROUTES.RECRUITMENT.MCQ_QUESTION.IMPORT);
    }
  }

  private navigateTo(route: string, id?: string): void {
    void this.routerNavigationService.navigateToRoute([
      ROUTE_BASE_PATHS.RECRUITMENT.BASE,
      ROUTE_BASE_PATHS.RECRUITMENT.MCQ_QUESTION,
      route,
      ...(id ? [id] : []),
    ]);
  }

  /** Template rows arrive untyped. */
  protected asRow(row: unknown): IMcqQuestion {
    return row as IMcqQuestion;
  }

  private getPageHeaderConfig(): IPageHeaderConfig {
    return {
      title: 'MCQ Question Bank',
      subtitle: 'Manage the questions that MCQ tests pick from at random',
      showHeaderButton: true,
      headerButtonConfig: [
        {
          ...COMMON_PAGE_HEADER_ACTIONS.PAGE_HEADER_BUTTON_2,
          label: 'Import CSV',
          icon: ICONS.COMMON.UPLOAD,
          showInEmptyState: true,
          actionName: 'importMcqQuestions',
          permission: [APP_PERMISSION.MCQ.MANAGE],
        },
        {
          ...COMMON_PAGE_HEADER_ACTIONS.PAGE_HEADER_BUTTON_1,
          label: 'Add Question',
          showInEmptyState: true,
          actionName: 'addMcqQuestion',
          permission: [APP_PERMISSION.MCQ.MANAGE],
        },
      ],
    };
  }
}
