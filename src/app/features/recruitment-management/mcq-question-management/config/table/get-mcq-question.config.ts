import { COMMON_BULK_ACTIONS, COMMON_ROW_ACTIONS } from '@shared/config';
import {
  EButtonActionType,
  EDataType,
  IDataTableConfig,
  IDataTableHeaderConfig,
  IEnhancedTableConfig,
  ITableActionConfig,
} from '@shared/types';
import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import { IMcqQuestion } from '../../types/mcq-question.interface';
import { MCQ_QUESTION_TABLE_TEMPLATES } from '../../constants/mcq-question.constants';

export const MCQ_QUESTION_TABLE_CONFIG: Partial<IDataTableConfig> = {
  emptyMessage: 'No question found. Add one or import a CSV file.',
};

export const MCQ_QUESTION_TABLE_HEADER_CONFIG: Partial<IDataTableHeaderConfig>[] =
  [
    {
      field: 'question',
      header: 'Question',
      bodyTemplate: EDataType.TEXT_WITH_READ_MORE,
      showSort: false,
    },
    {
      field: 'answer',
      header: 'Correct Answer',
      customTemplateKey: MCQ_QUESTION_TABLE_TEMPLATES.ANSWER,
      showSort: false,
    },
    {
      field: 'level',
      header: 'Level',
      customTemplateKey: MCQ_QUESTION_TABLE_TEMPLATES.LEVEL,
      showSort: false,
    },
    {
      field: 'status',
      header: 'Status',
      bodyTemplate: EDataType.STATUS,
      showSort: false,
    },
  ];

export const MCQ_QUESTION_TABLE_ROW_ACTIONS_CONFIG: Partial<
  ITableActionConfig<IMcqQuestion>
>[] = [
  {
    ...COMMON_ROW_ACTIONS.VIEW,
    tooltip: 'View Question',
    permission: [APP_PERMISSION.MCQ.TABLE_VIEW],
  },
  {
    ...COMMON_ROW_ACTIONS.EDIT,
    tooltip: 'Edit Question',
    permission: [APP_PERMISSION.MCQ.MANAGE],
  },
  {
    id: EButtonActionType.CHANGE_STATUS,
    tooltip: 'Activate or deactivate this question',
    permission: [APP_PERMISSION.MCQ.MANAGE],
  },
  {
    ...COMMON_ROW_ACTIONS.DELETE,
    tooltip: 'Delete Question',
    permission: [APP_PERMISSION.MCQ.MANAGE],
  },
];

export const MCQ_QUESTION_TABLE_BULK_ACTIONS_CONFIG: Partial<
  ITableActionConfig<IMcqQuestion>
>[] = [
  {
    ...COMMON_BULK_ACTIONS.DELETE,
    tooltip: 'Delete Selected Questions',
    permission: [APP_PERMISSION.MCQ.MANAGE],
  },
];

export const MCQ_QUESTION_TABLE_ENHANCED_CONFIG: IEnhancedTableConfig<IMcqQuestion> =
  {
    tableConfig: MCQ_QUESTION_TABLE_CONFIG,
    headers: MCQ_QUESTION_TABLE_HEADER_CONFIG,
    rowActions: MCQ_QUESTION_TABLE_ROW_ACTIONS_CONFIG,
    bulkActions: MCQ_QUESTION_TABLE_BULK_ACTIONS_CONFIG,
  };
