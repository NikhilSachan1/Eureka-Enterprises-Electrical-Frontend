import { EButtonSeverity } from '@shared/types';
import { IOfferView } from '@features/career-portal/types/career-offer.interface';
import {
  EJobApplicationOfferAction,
  EJobApplicationStageTone,
} from './job-application.enum';
import {
  IJobApplicationCardField,
  IJobApplicationCardNote,
  IJobApplicationCardStep,
} from './job-application.interface';

/** One offer version on HR's page. */
export interface IJobApplicationOfferView extends IOfferView {
  /** The card: money and dates. */
  fields: IJobApplicationCardField[];
  /** The candidate's request, or an expired reply date. */
  notes: IJobApplicationCardNote[];
  /** Sent, asked for changes, kept, accepted…: when and by whom. */
  steps: IJobApplicationCardStep[];
  statusTone: EJobApplicationStageTone;
  canRevise: boolean;
  canWithdraw: boolean;
  canKeep: boolean;
}

/** What the keep / withdraw dialog needs. */
export interface IJobApplicationOfferTarget {
  applicationId: string;
  candidateName: string;
  jobTitle: string;
  offer: IJobApplicationOfferView;
}

/** The send / revise offer page form. Salary is monthly. */
export interface ISendOfferForm {
  designation: string | null;
  workLocation: string | null;
  joiningDate: Date | null;
  validUntil: Date | null;
  isProbation: boolean;
  probationMonths: number | null;
  probationNoticeDays: number | null;
  noticePeriodDays: number | null;
  grossSalary: number | null;
  basicSalary: number | null;
  hra: number | null;
  specialAllowance: number | null;
  pfApplicable: boolean;
  terms: string | null;
  note: string | null;
  [key: string]: unknown;
}

/** The keep / withdraw dialog form. */
export interface IOfferReasonForm {
  reason: string | null;
  [key: string]: unknown;
}

/** A button on the offers panel. */
export interface IJobApplicationOfferActionButton {
  action: EJobApplicationOfferAction;
  label: string;
  icon: string;
  severity: EButtonSeverity;
}

/** What the offer drawer shows: one version. */
export interface IJobApplicationOfferDrawerData {
  offer: IJobApplicationOfferView;
}
