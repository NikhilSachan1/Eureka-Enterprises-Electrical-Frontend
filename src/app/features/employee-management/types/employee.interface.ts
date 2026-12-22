import { IDataViewDetails } from '@shared/types';
import {
  IEmployeeDetailGetResponseDto,
  IEmployeeGetBaseResponseDto,
} from './employee.dto';

export interface IEmployee
  extends Omit<
    IEmployeeGetBaseResponseDto,
    | 'firstName'
    | 'lastName'
    | 'profilePicture'
    | 'employeeId'
    | 'roles'
    | 'fatherName'
    | 'emergencyContactNumber'
    | 'gender'
    | 'dateOfBirth'
    | 'bloodGroup'
    | 'houseNumber'
    | 'streetName'
    | 'landmark'
    | 'city'
    | 'state'
    | 'pinCode'
    | 'previousExperience'
    | 'degree'
    | 'branch'
    | 'passoutYear'
    | 'bankHolderName'
    | 'accountNumber'
    | 'bankName'
    | 'ifscCode'
    | 'esicNumber'
    | 'aadharNumber'
    | 'panNumber'
    | 'dlNumber'
    | 'uanNumber'
    | 'passportNumber'
    | 'createdAt'
    | 'updatedAt'
  > {
  employeeName: string;
  employeeCode: string;
  originalRawData: IEmployeeGetBaseResponseDto;
}

export interface IEmployeeDetailBasicInfo
  extends Omit<IDataViewDetails['entryData'][number], 'metadata'> {
  icon?: string;
  bgColor?: string;
}

export interface IEmployeeDocumentInfo {
  label: string;
  documentKey: string[];
  color: string;
}

export interface IEmployeeDetailData {
  title: string;
  icon: string;
  fields: IDataViewDetails['entryData'];
}

export interface IEmployeeDetailQuickInfo {
  employeeStatus: string;
  employeeDesignation: string;
  employeeEmployeeId: string;
  employeeName: string;
  employeeProfilePicture: string;
  avatarUrl: string;
  profilePictureUrl: string;
}

export interface IEmployeeAuditItem {
  label: string;
  name: string | null;
  date: string | null;
  icon: string;
  iconColor: string;
}

export interface IEmployeeDetail {
  quickInfo: IEmployeeDetailQuickInfo;
  basicInfo: IEmployeeDetailBasicInfo[];
  employeeDetail: IEmployeeDetailData[][];
  documentInfo: IEmployeeDocumentInfo[];
  allDocumentKeys: string[];
  auditInfo: IEmployeeAuditItem[];
}

export interface IEmployeePreloadedFiles {
  AADHAR?: File[];
  DRIVING_LICENSE?: File[];
  ESIC?: File[];
  PAN?: File[];
  PASSPORT?: File[];
  UAN?: File[];
  DEGREE?: File[];
  OFFER_LETTER?: File[];
  EXPERIENCE_LETTER?: File[];
  PROFILE_PICTURE?: File[];
}

export interface IEmployeeDetailResolverResponse
  extends IEmployeeDetailGetResponseDto {
  preloadedFiles?: IEmployeePreloadedFiles;
}

/** The rejoin dialog: the day the employee joins again. */
export interface IEmployeeRejoinForm {
  dateOfJoining: Date | null;
  [key: string]: unknown;
}

/** One line on an employment period card. */
export interface IEmploymentHistoryLine {
  icon: string;
  text: string;
  /** Who did it and when, under the text. */
  meta: string | null;
}

/** One time the employee worked here, ready to show. */
export interface IEmploymentHistoryCard {
  title: string;
  stateLabel: string;
  statePill: string;
  lines: IEmploymentHistoryLine[];
  /** The full and final page of this period's exit; null when there is none. */
  settlementId: string | null;
}
