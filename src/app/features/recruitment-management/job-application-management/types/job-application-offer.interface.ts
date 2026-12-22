import { EButtonSeverity } from '@shared/types';
import { IJobApplicationOfferDto } from './job-application-offer.dto';
import { IOfferView } from '@features/recruitment-shared/types/career-offer.interface';
import { EJobApplicationOfferAction } from './job-application.enum';
import { EJobApplicationStageTone } from '@features/recruitment-shared/types/recruitment-card.enum';
import {
  IJobApplicationCardField,
  IJobApplicationCardNote,
  IJobApplicationCardStep,
} from '@features/recruitment-shared/types/recruitment-card.interface';

/** One offer version on HR's page. */
export interface IJobApplicationOfferView extends IOfferView {
  /** The card: money and dates. */
  fields: IJobApplicationCardField[];
  /** The candidate's request, or an expired reply date. */
  notes: IJobApplicationCardNote[];
  /** Sent, asked for changes, kept, accepted…: when and by whom. */
  steps: IJobApplicationCardStep[];
  statusTone: EJobApplicationStageTone;
  /** "Revised", "Expired": short, for the pill. */
  statusLabel: string;
  canRevise: boolean;
  canWithdraw: boolean;
  canKeep: boolean;
  canAmend: boolean;
}

/** What the keep / withdraw dialog needs. */
export interface IJobApplicationOfferTarget {
  applicationId: string;
  candidateName: string;
  jobTitle: string;
  offer: IJobApplicationOfferView;
  /** The version as the API sent it; the change-terms dialog starts from it. */
  offerDto?: IJobApplicationOfferDto;
}

/** The company's notice and probation, from the configuration. */
export interface INoticePolicy {
  noticeDays: number;
  probationMonths: number;
  probationNoticeDays: number;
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
  note: string | null;
  [key: string]: unknown;
}

/** Who the offer page is for: the candidate and the job. */
export interface IJobApplicationOfferCandidateCard {
  name: string;
  initials: string;
  email: string;
  phone: string;
  jobTitle: string;
  /** "Graduate Engineer Trainee · Noida · Full time" */
  jobMeta: string;
}

/** One line of the summary on the offer page's last step. */
export interface IJobApplicationOfferSummaryItem {
  label: string;
  value: string;
}

/** The keep / withdraw dialog form. */
export interface IOfferReasonForm {
  reason: string | null;
  [key: string]: unknown;
}

/** The change-terms dialog: an accepted offer's terms and why they change. */
export interface IAmendOfferForm {
  designation: string | null;
  workLocation: string | null;
  joiningDate: Date | null;
  isProbation: boolean;
  probationMonths: number | null;
  probationNoticeDays: number | null;
  noticePeriodDays: number | null;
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
