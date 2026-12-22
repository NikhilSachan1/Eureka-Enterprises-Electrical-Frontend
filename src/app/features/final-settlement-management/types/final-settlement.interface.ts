import {
  EJobApplicationCardNoteTone,
  EJobApplicationStageTone,
} from '@features/recruitment-shared/types/recruitment-card.enum';
import {
  EButtonActionType,
  IButtonConfig,
  IDialogActionConfig,
  IOptionDropdown,
} from '@shared/types';
import { IFinalSettlementDto } from './final-settlement.dto';
import {
  EFinalSettlementAction,
  ESettlementDayState,
  ESettlementDocument,
  ESettlementLineKind,
  ESettlementStep,
} from './final-settlement.enum';

/** A row in the table. */
export interface IFinalSettlementRow {
  id: string;
  employeeName: string;
  employeeInfo: string;
  exitType: string;
  lastWorkingDate: string;
  netAmount: string;
  netInfo: string;
  status: string;
  originalRawData: IFinalSettlementDto;
}

export interface IFinalSettlementStatusStyle {
  label: string;
  tone: EJobApplicationStageTone;
}

export interface IFinalSettlementEventStyle {
  label: string;
  icon: string;
  tone: EJobApplicationCardNoteTone;
}

export interface ISettlementStepStatus {
  label: string;
  tone: EJobApplicationStageTone;
}

export interface ISettlementFact {
  label: string;
  value: string;
}

/** One asset, leave, expense …: one row of a step. */
export interface ISettlementItemView {
  id: string;
  title: string;
  subtitle: string;
  /** Where it stands, as a pill. */
  status?: ISettlementStepStatus;
  /** + the company pays, − it receives. */
  value?: number;
}

/** One amount of a step, with who pays whom. */
export interface ISettlementTile {
  id: string;
  title: string;
  info: string;
  status?: ISettlementStepStatus;
  amount: string;
  /** "Company pays", "Company receives" or "Nothing due". */
  direction: string;
  tone: string;
  icon: string | null;
}

export interface ISettlementMoneyView {
  tiles: ISettlementTile[];
  /** On a ledger: what is left to settle now. */
  total: { label: string; amount: string | null; note: string | null } | null;
}

/** The page where HR handles a step, filtered on the employee. */
export interface ISettlementLink {
  button: Partial<IButtonConfig>;
  segments: string[];
  queryParams: Record<string, string>;
  permission: string[];
}

/** Part of a step: some of its rows, and what settles them. */
export interface ISettlementSectionView {
  hint: string;
  items: ISettlementItemView[];
  emptyText: string;
  /** Settles this section. */
  action?: ISettlementActionButton;
}

/** A day whose attendance is not final. */
export interface ISettlementOpenDay {
  date: string;
  /** What is marked so far. */
  status: string | null;
  state: ESettlementDayState.PENDING | ESettlementDayState.MISSING;
}

export interface ISettlementStepView extends ISettlementStepText {
  step: ESettlementStep;
  /** One line on where the step stands. */
  summary: string;
  status: ISettlementStepStatus;
  isDone: boolean;
  /** Things to close in this step. */
  open: number;
  /** Things to return or decide; empty when the step is about money. */
  items: ISettlementItemView[];
  money: ISettlementMoneyView | null;
  link: ISettlementLink | null;
  actions: ISettlementActionButton[];
}

/** The whole page, worked out from the two API responses. */
export interface ISettlementPageView {
  steps: ISettlementStepView[];
  progress: string;
  progressPercent: number;
}

export interface ISettlementStepText {
  icon: string;
  label: string;
  hint: string;
}

/** The person at the top of the page. */
export interface ISettlementHeroView {
  initials: string;
  name: string;
  info: string;
  status: ISettlementStepStatus;
  facts: ISettlementFact[];
}

/** Names of the config values shown on the page. */
export interface ISettlementLabels {
  expenseCategories: IOptionDropdown[];
  payrollStatuses: IOptionDropdown[];
}

export interface ISettlementActionDialog {
  actionType: EButtonActionType;
  dialog: IDialogActionConfig;
}

/** A button of the page; disabled with the reason when it cannot be used. */
export interface ISettlementActionButton {
  action: EFinalSettlementAction;
  button: Partial<IButtonConfig>;
}

/** Lines settled as an entry on the expense ledger. */
export type TSettlementEntryKind =
  | ESettlementLineKind.LEAVE
  | ESettlementLineKind.NOTICE
  | ESettlementLineKind.SALARY_ADJUSTMENT;

/** Actions sent with at most a note. */
export type TSettlementNoteAction = Exclude<
  EFinalSettlementAction,
  EFinalSettlementAction.SETTLE_EXPENSE | EFinalSettlementAction.SETTLE_FUEL
>;

/** The amount a dialog is about. */
export interface ISettlementAmountView {
  amount: string;
  info: string;
}

export interface IStartFinalSettlementForm {
  userId: string | null;
  [key: string]: unknown;
}

export interface IActionFinalSettlementForm {
  note: string | null;
  [key: string]: unknown;
}

export interface ISettleLedgerForm {
  paidFromAccount: string | null;
  paidOn: Date | null;
  note: string | null;
  [key: string]: unknown;
}

export interface ISettlementDocumentButton {
  document: ESettlementDocument;
  button: Partial<IButtonConfig>;
}
