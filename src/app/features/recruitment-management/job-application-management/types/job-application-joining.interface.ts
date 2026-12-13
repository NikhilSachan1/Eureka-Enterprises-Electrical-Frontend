import { EButtonSeverity } from '@shared/types';
import { EJobApplicationJoiningAction } from './job-application.enum';
import { EJobApplicationStageTone } from '@features/recruitment-shared/types/recruitment-card.enum';
import {
  IJobApplicationCardField,
  IJobApplicationCardNote,
  IJobApplicationCardStep,
} from '@features/recruitment-shared/types/recruitment-card.interface';
import { IJobApplicationJoiningPanelDto } from './job-application-joining.dto';

/** The joining letter card on HR's page. */
export interface IJobApplicationJoiningCard {
  title: string;
  /** "EE/JL/2026/3F2A91C0 · Issue 2" */
  subtitle: string;
  statusLabel: string;
  statusTone: EJobApplicationStageTone;
  fields: IJobApplicationCardField[];
  steps: IJobApplicationCardStep[];
  notes: IJobApplicationCardNote[];
}

/** The joining panel: the letter, if any, and what HR can do. */
export interface IJobApplicationJoiningView {
  card: IJobApplicationJoiningCard | null;
  /** The offer is accepted and no letter went out yet: HR can preview the draft. */
  canPreview: boolean;
  /** Also needs the joining day to have come. */
  canSend: boolean;
  canMarkJoined: boolean;
  /** The letter is accepted but the joining date has not come: why Mark as joined is off. */
  markJoinedLockedReason: string | null;
  /** With no letter yet: why, or what to do. */
  emptyText: string;
}

/** A button on the joining panel. */
export interface IJobApplicationJoiningActionButton {
  action: EJobApplicationJoiningAction;
  label: string;
  icon: string;
  severity: EButtonSeverity;
  /** Set when the button shows but cannot be used yet. */
  disabledReason?: string;
}

/** What the send / mark-joined dialog needs. */
export interface IJobApplicationJoiningTarget {
  applicationId: string;
  candidateName: string;
  jobTitle: string;
  panel: IJobApplicationJoiningPanelDto;
}

/** The send / mark-joined dialog form. */
export interface IJoiningActionForm {
  note: string | null;
  [key: string]: unknown;
}
