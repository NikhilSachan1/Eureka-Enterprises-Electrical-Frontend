import { EJobApplicationStageTone } from '@features/recruitment-shared/types/recruitment-card.enum';
import {
  IJobApplicationCardField,
  IJobApplicationCardNote,
  IJobApplicationCardStep,
} from '@features/recruitment-shared/types/recruitment-card.interface';
import { EResignationReason, EShortNoticeAction } from './resignation.enum';
import {
  IResignationDto,
  IResignationGetBaseResponseDto,
} from './resignation.dto';

/** A row in HR's table. */
export interface IResignationRow {
  id: string;
  employeeName: string;
  employeeInfo: string;
  type: string;
  submittedOn: string;
  reason: string;
  lastDay: string;
  lastDayInfo: string;
  notice: string;
  noticeInfo: string;
  status: string;
  originalRawData: IResignationGetBaseResponseDto;
}

/** One resignation on the shared detail card. */
export interface IResignationCard {
  title: string;
  subtitle: string;
  statusLabel: string;
  statusTone: EJobApplicationStageTone;
  fields: IJobApplicationCardField[];
  steps: IJobApplicationCardStep[];
  notes: IJobApplicationCardNote[];
  isMuted: boolean;
}

/** Something of the company the leaving employee still has. */
export interface IReturnItem {
  id: string;
  icon: string;
  name: string;
  code: string | null;
}

/** Leave, notice or a salary correction HR put on the employee's expenses. */
export interface IOwnEntryItem {
  id: string;
  icon: string;
  title: string;
  detail: string;
  amount: string;
  direction: string;
  tone: string;
  added: string | null;
}

/** How a status or a step reads: label and colour. */
export interface IResignationStatusStyle {
  label: string;
  tone: EJobApplicationStageTone;
}

/** What a dialog needs: HR's dialogs also name the employee. */
export type IResignationTarget = IResignationDto &
  Partial<Pick<IResignationGetBaseResponseDto, 'employee'>>;

export interface IResignationDrawerData {
  resignation: IResignationGetBaseResponseDto;
}

export interface ISubmitResignationForm {
  reason: EResignationReason | null;
  note: string | null;
  requestedLastDate: Date | null;
  [key: string]: unknown;
}

export interface IResignationTermsForm {
  lastWorkingDate: Date | null;
  noticeDays: number | null;
  shortNoticeAction: EShortNoticeAction | null;
  note: string | null;
  [key: string]: unknown;
}

export interface IResignationReasonForm {
  reason: string | null;
  [key: string]: unknown;
}

/** HR's form for a resignation given outside the app. */
export interface IRecordResignationForm {
  userId: string | null;
  reason: EResignationReason | null;
  submittedOn: Date | null;
  requestedLastDate: Date | null;
  note: string | null;
  [key: string]: unknown;
}

export interface ITerminateEmployeeForm {
  userId: string | null;
  lastWorkingDate: Date | null;
  reason: string | null;
  [key: string]: unknown;
}
