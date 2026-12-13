import { COMMON_ROW_ACTIONS } from '@shared/config';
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
import { ECandidateApplicationStatus } from '@features/recruitment-shared/types/candidate-application.enum';
import { IJobApplication } from '../../types/job-application.interface';
import { canMove } from '../../utils/job-application.util';

export const JOB_APPLICATION_TABLE_CONFIG: Partial<IDataTableConfig> = {
  emptyMessage: 'No application found.',
};

export const JOB_APPLICATION_TABLE_HEADER_CONFIG: Partial<IDataTableHeaderConfig>[] =
  [
    {
      field: 'candidateName',
      header: 'Candidate',
      icon: ICONS.COMMON.USER,
      showImage: true,
      dummyImageField: 'candidateName',
      bodyTemplate: EDataType.TEXT_WITH_SUBTITLE,
      subtitle: { field: 'contact' },
      primaryFieldHighlight: true,
      showSort: false,
    },
    { field: 'jobTitle', header: 'Job', showSort: false },
    { field: 'experience', header: 'Experience', showSort: false },
    { field: 'expectedCtc', header: 'Expected CTC', showSort: false },
    { field: 'noticePeriod', header: 'Notice', showSort: false },
    { field: 'location', header: 'Location', showSort: false },
    {
      field: 'status',
      header: 'Progress',
      customTemplateKey: 'applicationProgress',
      showSort: false,
    },
    {
      field: 'appliedAt',
      header: 'Applied On',
      bodyTemplate: EDataType.DATE,
      dataType: EDataType.DATE,
      showSort: false,
    },
  ];

export const JOB_APPLICATION_TABLE_ROW_ACTIONS_CONFIG: Partial<
  ITableActionConfig<IJobApplication>
>[] = [
  {
    ...COMMON_ROW_ACTIONS.VIEW,
    tooltip: 'Open application',
    permission: [APP_PERMISSION.JOB_APPLICATION.TABLE_VIEW],
  },
  {
    id: EButtonActionType.CHANGE_STATUS,
    tooltip: 'Mark In Review',
    permission: [APP_PERMISSION.JOB_APPLICATION.CHANGE_STATUS],
    hideWhen: row =>
      !canMove(row.statusValue, ECandidateApplicationStatus.IN_REVIEW),
  },
  {
    ...COMMON_ROW_ACTIONS.APPROVE,
    id: EButtonActionType.APPROVE,
    tooltip: 'Shortlist',
    permission: [APP_PERMISSION.JOB_APPLICATION.CHANGE_STATUS],
    hideWhen: row =>
      !canMove(row.statusValue, ECandidateApplicationStatus.SHORTLISTED),
  },
  {
    ...COMMON_ROW_ACTIONS.REJECT,
    id: EButtonActionType.REJECT,
    tooltip: 'Reject',
    permission: [APP_PERMISSION.JOB_APPLICATION.CHANGE_STATUS],
    hideWhen: row =>
      !canMove(row.statusValue, ECandidateApplicationStatus.REJECTED),
  },
];

export const JOB_APPLICATION_TABLE_ENHANCED_CONFIG: IEnhancedTableConfig<IJobApplication> =
  {
    tableConfig: JOB_APPLICATION_TABLE_CONFIG,
    headers: JOB_APPLICATION_TABLE_HEADER_CONFIG,
    rowActions: JOB_APPLICATION_TABLE_ROW_ACTIONS_CONFIG,
    bulkActions: [],
  };
