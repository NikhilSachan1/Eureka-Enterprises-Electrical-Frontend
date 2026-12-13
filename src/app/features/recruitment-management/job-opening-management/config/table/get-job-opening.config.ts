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
import { ICONS } from '@shared/constants';
import { IJobOpening } from '../../types/job-opening.interface';

export const JOB_OPENING_TABLE_CONFIG: Partial<IDataTableConfig> = {
  emptyMessage: 'No job opening found.',
};

export const JOB_OPENING_TABLE_HEADER_CONFIG: Partial<IDataTableHeaderConfig>[] =
  [
    {
      field: 'title',
      header: 'Job Title',
      icon: ICONS.COMMON.BRIEFCASE,
      showImage: true,
      dummyImageField: 'title',
      bodyTemplate: EDataType.TEXT_WITH_SUBTITLE,
      subtitle: { field: 'designationLabel' },
      primaryFieldHighlight: true,
      showSort: false,
    },
    { field: 'location', header: 'Location', showSort: false },
    { field: 'employmentTypeLabel', header: 'Type', showSort: false },
    { field: 'experience', header: 'Experience', showSort: false },
    { field: 'salary', header: 'Salary (monthly)', showSort: false },
    { field: 'openings', header: 'Openings', showSort: false },
    {
      field: 'applicationDeadline',
      header: 'Last Date',
      bodyTemplate: EDataType.DATE,
      dataType: EDataType.DATE,
      showSort: false,
    },
    {
      field: 'status',
      header: 'Status',
      bodyTemplate: EDataType.STATUS,
      showSort: false,
    },
    {
      field: 'addedAt',
      header: 'Added On',
      bodyTemplate: EDataType.DATE,
      dataType: EDataType.DATE,
      showSort: false,
    },
  ];

export const JOB_OPENING_TABLE_ROW_ACTIONS_CONFIG: Partial<
  ITableActionConfig<IJobOpening>
>[] = [
  {
    ...COMMON_ROW_ACTIONS.VIEW,
    tooltip: 'View Job Opening',
    permission: [APP_PERMISSION.JOB_OPENING.TABLE_VIEW],
  },
  {
    ...COMMON_ROW_ACTIONS.EDIT,
    tooltip: 'Edit Job Opening',
    permission: [APP_PERMISSION.JOB_OPENING.EDIT],
  },
  {
    id: EButtonActionType.CHANGE_STATUS,
    tooltip: 'Publish, close or reopen this job',
    permission: [APP_PERMISSION.JOB_OPENING.EDIT],
  },
  {
    ...COMMON_ROW_ACTIONS.DELETE,
    tooltip: 'Delete Job Opening',
    permission: [APP_PERMISSION.JOB_OPENING.DELETE],
  },
];

export const JOB_OPENING_TABLE_BULK_ACTIONS_CONFIG: Partial<
  ITableActionConfig<IJobOpening>
>[] = [
  {
    ...COMMON_BULK_ACTIONS.DELETE,
    tooltip: 'Delete Selected Job Openings',
    permission: [APP_PERMISSION.JOB_OPENING.DELETE],
  },
];

export const JOB_OPENING_TABLE_ENHANCED_CONFIG: IEnhancedTableConfig<IJobOpening> =
  {
    tableConfig: JOB_OPENING_TABLE_CONFIG,
    headers: JOB_OPENING_TABLE_HEADER_CONFIG,
    rowActions: JOB_OPENING_TABLE_ROW_ACTIONS_CONFIG,
    bulkActions: JOB_OPENING_TABLE_BULK_ACTIONS_CONFIG,
  };
