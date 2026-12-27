import { ICONS } from '@shared/constants';
import { StatusSeverity, IStatusStyle, IStatusEntry } from '@shared/types';

export const SEVERITY_STYLES: Record<StatusSeverity, IStatusStyle> = {
  success: {
    severity: 'success',
    bg: '!bg-green-50',
    border: 'border-green-200',
    text: 'text-green-600',
    hex: { primary: '#10b981', light: '#d1fae5', dark: '#059669' },
  },
  danger: {
    severity: 'danger',
    bg: '!bg-red-50',
    border: 'border-red-200',
    text: 'text-red-600',
    hex: { primary: '#ef4444', light: '#fee2e2', dark: '#dc2626' },
  },
  warning: {
    severity: 'warn',
    bg: '!bg-yellow-50',
    border: 'border-yellow-200',
    text: 'text-yellow-600',
    hex: { primary: '#f59e0b', light: '#fef3c7', dark: '#d97706' },
  },
  info: {
    severity: 'info',
    bg: '!bg-blue-50',
    border: 'border-blue-200',
    text: 'text-blue-600',
    hex: { primary: '#3b82f6', light: '#dbeafe', dark: '#2563eb' },
  },
  secondary: {
    severity: 'secondary',
    bg: 'bg-surface-50',
    border: 'border-border',
    text: 'text-content-secondary',
    hex: { primary: '#6b7280', light: '#f3f4f6', dark: '#4b5563' },
  },
  purple: {
    severity: 'secondary', // PrimeNG fallback
    bg: '!bg-purple-100',
    border: 'border-purple-400',
    text: '!text-[#5b21b6] font-semibold',
    hex: { primary: '#a855f7', light: '#ede9fe', dark: '#5b21b6' },
  },
};

export const STATUS_MAP: Record<string, IStatusEntry> = {
  // ═══════════════════════════════════════════════════════════════════════════
  // GENERAL / AVAILABILITY
  // ═══════════════════════════════════════════════════════════════════════════
  /** Toolbar / row “add” action (`EButtonActionType.ADD` → key `add`). */
  add: { icon: ICONS.COMMON.PLUS, severity: 'success' },
  /** My Files: create folder (`EButtonActionType.CREATE_FOLDER` → key `createfolder`). */
  createfolder: { icon: ICONS.COMMON.FOLDER, severity: 'success' },
  /** My Files: upload files (`EButtonActionType.UPLOAD` → key `upload`). */
  upload: { icon: ICONS.COMMON.UPLOAD, severity: 'info' },
  /** My Files: move file or folder (`EButtonActionType.MOVE` → key `move`). */
  move: { icon: ICONS.COMMON.ARROW_RIGHT_LEFT, severity: 'info' },
  total: { icon: ICONS.STATUS.TOTAL, severity: 'info' },
  available: { icon: ICONS.STATUS.AVAILABLE, severity: 'success' },
  assigned: { icon: ICONS.STATUS.ASSIGNED, severity: 'info' },
  // Asset / vehicle list: one returned to the office shows "At Office", apart from a plain "Available".
  'at office': { icon: ICONS.SITE.BUILDING, severity: 'purple' },
  allocated: { icon: ICONS.STATUS.ASSIGNED, severity: 'info' },
  free: { icon: ICONS.STATUS.AVAILABLE, severity: 'success' },
  /** Unlock request (warning). Matches action id `unlockRequest` → key `unlockrequest`. */
  unlockrequest: {
    icon: ICONS.SECURITY.LOCK_OPEN,
    severity: 'warning',
  },
  /** Unlock grant / approve (success). Matches action id `unlockGrant` → key `unlockgrant`. */
  unlockgrant: {
    icon: ICONS.ACTIONS.CHECK_CIRCLE,
    severity: 'success',
  },
  /** Admin locks a record directly (action id `lock`). */
  lock: { icon: ICONS.SECURITY.LOCK, severity: 'secondary' },
  /** Admin unlocks a record directly (action id `unlock`). */
  unlock: { icon: ICONS.SECURITY.LOCK_OPEN, severity: 'warning' },
  /** Revert a recorded challan (action id `revertChallan`). */
  revertchallan: { icon: ICONS.COMMON.HISTORY, severity: 'danger' },
  /** Reject pending unlock request. Matches action id `unlockRequestReject` → key `unlockrequestreject`. */
  unlockrequestreject: {
    icon: ICONS.ACTIONS.TIMES,
    severity: 'danger',
  },
  /** Settle invoice against an advance. Matches action id `settleAdvance` → key `settleadvance`. */
  settleadvance: {
    icon: ICONS.PAYROLL.WALLET,
    severity: 'success',
  },
  /** Close an advance balance (refund / loss). Matches action id `closeAdvance` → key `closeadvance`. */
  closeadvance: {
    icon: ICONS.COMMON.UNDO,
    severity: 'warning',
  },
  /** Record a contractor advance receipt. Matches action id `recordAdvanceReceipt` → key `recordadvancereceipt`. */
  recordadvancereceipt: {
    icon: ICONS.BANK.ACCOUNT,
    severity: 'success',
  },
  /** Advance closure type chips. */
  refund: { icon: ICONS.BANK.ACCOUNT, severity: 'success' },
  loss: { icon: ICONS.COMMON.ARROW_DOWN, severity: 'danger' },
  /** Contractor advance kept instead of refunded: money in. */
  retained: { icon: ICONS.PAYROLL.WALLET, severity: 'success' },
  'advance receipt': { icon: ICONS.BANK.ACCOUNT, severity: 'success' },
  /** Bank transfer direction: money out (paid) / money in (received). */
  debit: { icon: ICONS.COMMON.ARROW_UP, severity: 'danger' },
  credit: { icon: ICONS.COMMON.ARROW_DOWN, severity: 'success' },
  'advance refund': { icon: ICONS.BANK.ACCOUNT, severity: 'success' },
  /** Reverse invoice advance settlement. Matches action id `unsettleAdvance` → key `unsettleadvance`. */
  unsettleadvance: {
    icon: ICONS.COMMON.REFRESH,
    severity: 'warning',
  },
  /** Rebuild payment advice PDF. Matches action id `regenerateAdvice` → key `regenerateadvice`. */
  regenerateadvice: {
    icon: ICONS.MEDIA.PDF,
    severity: 'info',
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // EMPLOYEE STATUS
  // ═══════════════════════════════════════════════════════════════════════════
  active: { icon: ICONS.ACTIONS.CHECK_CIRCLE, severity: 'success' },
  inactive: { icon: ICONS.ACTIONS.TIMES, severity: 'danger' },
  archived: { icon: ICONS.ACTIONS.TIMES, severity: 'danger' },
  'total employees': { icon: ICONS.EMPLOYEE.GROUP, severity: 'info' },
  'active employees': { icon: ICONS.EMPLOYEE.GROUP, severity: 'success' },
  'inactive employees': { icon: ICONS.ACTIONS.TIMES, severity: 'danger' },
  'new joiners last 30 days': {
    icon: ICONS.EMPLOYEE.GROUP,
    severity: 'warning',
  },
  male: { icon: ICONS.COMMON.USER, severity: 'info' },
  female: { icon: ICONS.COMMON.USER, severity: 'info' },
  other: { icon: ICONS.COMMON.USERS, severity: 'purple' },

  // ═══════════════════════════════════════════════════════════════════════════
  // APPROVAL WORKFLOW
  // ═══════════════════════════════════════════════════════════════════════════
  approved: { icon: ICONS.ACTIONS.CHECK_CIRCLE, severity: 'success' },
  approve: { icon: ICONS.ACTIONS.CHECK_CIRCLE, severity: 'success' },
  unverify: { icon: ICONS.COMMON.SYNC, severity: 'warning' },
  done: { icon: ICONS.ACTIONS.CHECK_CIRCLE, severity: 'success' },
  pending: { icon: ICONS.ATTENDANCE.REGULARIZE, severity: 'warning' },
  'pending approval': {
    icon: ICONS.ATTENDANCE.REGULARIZE,
    severity: 'warning',
  },
  rejected: { icon: ICONS.ACTIONS.TIMES, severity: 'danger' },
  reject: { icon: ICONS.ACTIONS.TIMES, severity: 'danger' },
  cancelled: { icon: ICONS.ACTIONS.BAN, severity: 'warning' },
  cancel: { icon: ICONS.ACTIONS.BAN, severity: 'warning' },
  paid: { icon: ICONS.PAYROLL.PAID, severity: 'success' },
  // Invoice ledger payment status: some received / nothing received yet.
  partial: { icon: ICONS.ATTENDANCE.REGULARIZE, severity: 'warning' },
  unpaid: { icon: ICONS.STATUS.EXPIRED, severity: 'danger' },
  generate: { icon: ICONS.PAYROLL.GENERATE, severity: 'info' },

  // ═══════════════════════════════════════════════════════════════════════════
  // GST / TDS REGISTER
  // ═══════════════════════════════════════════════════════════════════════════
  verified: { icon: ICONS.ACTIONS.CHECK_CIRCLE, severity: 'success' },
  released: { icon: ICONS.PAYROLL.PAID, severity: 'success' },
  received: { icon: ICONS.PAYROLL.PAID, severity: 'success' },
  deposited: { icon: ICONS.PAYROLL.PAID, severity: 'success' },
  'with payment': { icon: ICONS.ACTIONS.CHECK_CIRCLE, severity: 'info' },
  'release pending': { icon: ICONS.ATTENDANCE.REGULARIZE, severity: 'warning' },
  'release in process': { icon: ICONS.PAYROLL.GENERATE, severity: 'info' },
  'receipt pending': { icon: ICONS.ATTENDANCE.REGULARIZE, severity: 'warning' },
  'challan pending': { icon: ICONS.ATTENDANCE.REGULARIZE, severity: 'warning' },
  'deposited by client': { icon: ICONS.ACTIONS.CHECK_CIRCLE, severity: 'info' },
  // Book payment / bank transfer — what the money is for
  'invoice payment': { icon: ICONS.PAYROLL.PAID, severity: 'info' },
  'advance payment': { icon: ICONS.PAYROLL.PAID, severity: 'purple' },
  'gst release': { icon: ICONS.PAYROLL.GENERATE, severity: 'warning' },
  'gst receipt': { icon: ICONS.PAYROLL.GENERATE, severity: 'warning' },

  // ═══════════════════════════════════════════════════════════════════════════
  // ATTENDANCE
  // ═══════════════════════════════════════════════════════════════════════════
  present: { icon: ICONS.ACTIONS.CHECK_CIRCLE, severity: 'success' },
  absent: { icon: ICONS.ACTIONS.TIMES, severity: 'danger' },
  leave: { icon: ICONS.LEAVE.GET, severity: 'warning' },
  holiday: { icon: ICONS.ATTENDANCE.CALENDAR, severity: 'purple' },
  regularize: { icon: ICONS.ATTENDANCE.REGULARIZE, severity: 'warning' },
  'checked in': { icon: ICONS.ATTENDANCE.CHECK_IN, severity: 'info' },
  'checked out': { icon: ICONS.ATTENDANCE.CHECK_OUT, severity: 'info' },
  'not marked': { icon: ICONS.ATTENDANCE.REGULARIZE, severity: 'warning' },
  'not checked in yet': { icon: ICONS.ATTENDANCE.CHECK_IN, severity: 'info' },

  // ═══════════════════════════════════════════════════════════════════════════
  // DOCUMENT / EXPIRY STATUS
  // ═══════════════════════════════════════════════════════════════════════════
  expired: { icon: ICONS.STATUS.EXPIRED, severity: 'danger' },
  'expiring soon': { icon: ICONS.STATUS.EXPIRING_SOON, severity: 'warning' },

  // Calibration
  valid: { icon: ICONS.ACTIONS.CHECK_CIRCLE, severity: 'success' },
  retired: { icon: ICONS.ACTIONS.TIMES, severity: 'danger' },
  'calibrated assets': { icon: ICONS.ASSET.BOX, severity: 'success' },
  'non calibrated assets': { icon: ICONS.ASSET.BOX, severity: 'info' },
  'calibration expired': { icon: ICONS.STATUS.EXPIRED, severity: 'danger' },
  'calibration expiring soon': {
    icon: ICONS.STATUS.EXPIRING_SOON,
    severity: 'warning',
  },
  initiated: { icon: ICONS.ACTIONS.SEND, severity: 'warning' },
  'handover initiated': { icon: ICONS.ACTIONS.SEND, severity: 'warning' },
  'handover accepted': {
    icon: ICONS.ACTIONS.CHECK_CIRCLE,
    severity: 'success',
  },
  'handover auto accepted': {
    icon: ICONS.ACTIONS.CHECK_CIRCLE,
    severity: 'success',
  },
  'handover rejected': { icon: ICONS.ACTIONS.TIMES, severity: 'danger' },
  'handover cancelled': { icon: ICONS.ACTIONS.BAN, severity: 'warning' },
  'return initiated': { icon: ICONS.SITE.BUILDING, severity: 'warning' },
  'return accepted': { icon: ICONS.ACTIONS.CHECK_CIRCLE, severity: 'success' },
  'return rejected': { icon: ICONS.ACTIONS.TIMES, severity: 'danger' },
  'return cancelled': { icon: ICONS.ACTIONS.BAN, severity: 'warning' },
  // Asset / vehicle event history names return events "Office Return ...".
  'office return initiated': { icon: ICONS.SITE.BUILDING, severity: 'warning' },
  'office return accepted': {
    icon: ICONS.ACTIONS.CHECK_CIRCLE,
    severity: 'success',
  },
  'office return rejected': { icon: ICONS.ACTIONS.TIMES, severity: 'danger' },
  'office return cancelled': { icon: ICONS.ACTIONS.BAN, severity: 'warning' },
  'marked at office': { icon: ICONS.SITE.BUILDING, severity: 'purple' },
  deallocated: { icon: ICONS.ACTIONS.TIMES, severity: 'danger' },
  lost: { icon: ICONS.COMMON.EXCLAMATION_TRIANGLE, severity: 'danger' },
  recovered: { icon: ICONS.ACTIONS.CHECK_CIRCLE, severity: 'success' },
  // Asset sent for repair or given to someone outside the portal: status and events.
  'in repair': { icon: ICONS.SETTINGS.WRENCH, severity: 'warning' },
  'with external party': {
    icon: ICONS.COMMON.EXTERNAL_LINK,
    severity: 'purple',
  },
  'sent for repair': { icon: ICONS.SETTINGS.WRENCH, severity: 'warning' },
  'back from repair': { icon: ICONS.ACTIONS.CHECK_CIRCLE, severity: 'success' },
  'external handover': { icon: ICONS.COMMON.EXTERNAL_LINK, severity: 'purple' },
  'received from external party': {
    icon: ICONS.COMMON.UNDO,
    severity: 'success',
  },
  'asset added': { icon: ICONS.ASSET.BOX, severity: 'info' },
  'vehicle added': { icon: ICONS.EXPENSE.CAR, severity: 'info' },
  updated: { icon: ICONS.ACTIONS.EDIT, severity: 'info' },

  // Warranty
  'under warranty': { icon: ICONS.SECURITY.SHIELD, severity: 'success' },
  'warranty expired': { icon: ICONS.STATUS.EXPIRED, severity: 'danger' },
  'warranty expiring soon': {
    icon: ICONS.STATUS.EXPIRING_SOON,
    severity: 'warning',
  },

  // Vehicle Documents
  'insurance expired': { icon: ICONS.STATUS.EXPIRED, severity: 'danger' },
  'insurance expiring soon': {
    icon: ICONS.STATUS.EXPIRING_SOON,
    severity: 'warning',
  },
  'fitness expired': { icon: ICONS.STATUS.EXPIRED, severity: 'danger' },
  'fitness expiring soon': {
    icon: ICONS.STATUS.EXPIRING_SOON,
    severity: 'warning',
  },
  'PUC expired': { icon: ICONS.STATUS.EXPIRED, severity: 'danger' },
  'puc expiring soon': {
    icon: ICONS.STATUS.EXPIRING_SOON,
    severity: 'warning',
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // VEHICLE SERVICE STATUS
  // ═══════════════════════════════════════════════════════════════════════════
  ok: { icon: ICONS.ACTIONS.CHECK_CIRCLE, severity: 'success' },
  duesoon: { icon: ICONS.STATUS.EXPIRING_SOON, severity: 'warning' },
  'service due soon': { icon: ICONS.STATUS.EXPIRING_SOON, severity: 'warning' },
  overdue: { icon: ICONS.STATUS.EXPIRED, severity: 'danger' },
  'service overdue': { icon: ICONS.STATUS.EXPIRED, severity: 'danger' },
  'service due overdue': { icon: ICONS.ACTIONS.TIMES, severity: 'danger' },
  'under maintenance': { icon: ICONS.STATUS.EXPIRING_SOON, severity: 'info' },
  'total services': { icon: ICONS.COMMON.LIST, severity: 'info' },
  'total cost': { icon: ICONS.EXPENSE.MONEY, severity: 'purple' },

  // ═══════════════════════════════════════════════════════════════════════════
  // HANDOVER WORKFLOW
  // ═══════════════════════════════════════════════════════════════════════════
  handoverinitiate: { icon: ICONS.ACTIONS.SEND, severity: 'success' },
  handoveraccepted: { icon: ICONS.ACTIONS.CHECK_CIRCLE, severity: 'success' },
  handoverrejected: { icon: ICONS.ACTIONS.TIMES, severity: 'danger' },
  handovercancelled: { icon: ICONS.ACTIONS.TIMES, severity: 'warning' },
  handoverrespond: { icon: ICONS.COMMON.INBOX, severity: 'warning' },
  returntooffice: { icon: ICONS.SITE.BUILDING, severity: 'info' },
  handover: { icon: ICONS.ACTIONS.SEND, severity: 'success' },
  takeback: { icon: ICONS.COMMON.UNDO, severity: 'warning' },

  // ═══════════════════════════════════════════════════════════════════════════
  // PAYROLL / SALARY
  // ═══════════════════════════════════════════════════════════════════════════
  earnings: { icon: ICONS.COMMON.ARROW_UP, severity: 'success' },
  deductions: { icon: ICONS.COMMON.ARROW_DOWN, severity: 'danger' },
  'food allowance': { icon: ICONS.EXPENSE.MONEY, severity: 'warning' },
  'gross salary': { icon: ICONS.EXPENSE.MONEY, severity: 'info' },
  'net salary': { icon: ICONS.EXPENSE.MONEY, severity: 'success' },
  'in hand': { icon: ICONS.EXPENSE.MONEY, severity: 'success' },
  'ctc (annual)': { icon: ICONS.EXPENSE.MONEY, severity: 'purple' },

  // ═══════════════════════════════════════════════════════════════════════════
  // EXPENSE / FINANCIAL
  // ═══════════════════════════════════════════════════════════════════════════
  'opening balance': { icon: ICONS.EXPENSE.MONEY, severity: 'info' },
  'approved opening balance': { icon: ICONS.EXPENSE.MONEY, severity: 'info' },
  'closing balance': { icon: ICONS.EXPENSE.MONEY, severity: 'danger' },
  'approved closing balance': { icon: ICONS.EXPENSE.MONEY, severity: 'danger' },
  'total balance': { icon: ICONS.COMMON.CHART_LINE, severity: 'purple' },
  'total credit': { icon: ICONS.COMMON.ARROW_UP, severity: 'success' },
  'period credit': { icon: ICONS.COMMON.ARROW_UP, severity: 'success' },
  'total credited': { icon: ICONS.COMMON.ARROW_UP, severity: 'success' },
  'total debit': { icon: ICONS.EXPENSE.MONEY, severity: 'danger' },
  'total petro card debit': { icon: ICONS.EXPENSE.MONEY, severity: 'danger' },
  'total petro card debit approved': {
    icon: ICONS.EXPENSE.MONEY,
    severity: 'danger',
  },
  'approved debit': { icon: ICONS.EXPENSE.MONEY, severity: 'danger' },
  'period debit': { icon: ICONS.EXPENSE.MONEY, severity: 'danger' },
  expense: { icon: ICONS.EXPENSE.MONEY, severity: 'danger' },
  reimbursement: { icon: ICONS.COMMON.ARROW_UP, severity: 'success' },
  'approved expense': { icon: ICONS.EXPENSE.MONEY, severity: 'danger' },
  'total consumed': { icon: ICONS.COMMON.ARROW_DOWN, severity: 'danger' },

  // ═══════════════════════════════════════════════════════════════════════════
  // LIST / MODULE METRICS (app-metrics-card rows)
  // ═══════════════════════════════════════════════════════════════════════════
  'total records': { icon: ICONS.COMMON.LIST, severity: 'info' },
  'approval pending': {
    icon: ICONS.ATTENDANCE.REGULARIZE,
    severity: 'warning',
  },
  acknowledged: { icon: ICONS.ACTIONS.CHECK_CIRCLE, severity: 'success' },
  freelancers: { icon: ICONS.COMMON.USER, severity: 'info' },
  'gst registered': { icon: ICONS.COMMON.ID_CARD, severity: 'purple' },
  granted: { icon: ICONS.SECURITY.LOCK_OPEN, severity: 'success' },
  revoked: { icon: ICONS.SECURITY.LOCK, severity: 'danger' },
  new: { icon: ICONS.COMMON.PLUS, severity: 'info' },
  overrides: { icon: ICONS.SETTINGS.SLIDERS, severity: 'purple' },
  'in-hand salary': { icon: ICONS.PAYROLL.WALLET, severity: 'success' },
  'employer benefits': { icon: ICONS.COMMON.GIFT, severity: 'info' },
  'total ctc': { icon: ICONS.EXPENSE.MONEY, severity: 'purple' },

  // ═══════════════════════════════════════════════════════════════════════════
  // PROJECT PROFITABILITY
  // ═══════════════════════════════════════════════════════════════════════════
  'total purchase order': { icon: ICONS.COMMON.FILE, severity: 'info' },
  'invoices raised': { icon: ICONS.COMMON.LIST, severity: 'info' },
  'invoiced value': { icon: ICONS.COMMON.ARROW_UP, severity: 'success' },
  invoiced: { icon: ICONS.ACTIONS.CHECK_CIRCLE, severity: 'success' },
  expenses: { icon: ICONS.COMMON.ARROW_DOWN, severity: 'danger' },
  'unbilled po value': {
    icon: ICONS.COMMON.CALENDAR_CLOCK,
    severity: 'warning',
  },
  'salary & payroll': { icon: ICONS.PAYROLL.WALLET, severity: 'info' },
  'fuel expense': { icon: ICONS.FUEL.MENU, severity: 'warning' },
  'regular expense': { icon: ICONS.EXPENSE.MONEY, severity: 'secondary' },
  'net p/l': { icon: ICONS.COMMON.CHART_LINE, severity: 'purple' },
  'expenses / invoiced': { icon: ICONS.COMMON.CHART, severity: 'warning' },
  events: { icon: ICONS.COMMON.HISTORY, severity: 'info' },

  // ═══════════════════════════════════════════════════════════════════════════
  // ACTIONS (for buttons/dialogs)
  // ═══════════════════════════════════════════════════════════════════════════
  view: { icon: ICONS.ACTIONS.EYE, severity: 'info' },
  edit: { icon: ICONS.ACTIONS.EDIT, severity: 'warning' },
  delete: { icon: ICONS.ACTIONS.TRASH, severity: 'danger' },
  allocate: { icon: ICONS.ACTIONS.CHECK_CIRCLE, severity: 'success' },
  transfer: { icon: ICONS.COMMON.ARROW_RIGHT_LEFT, severity: 'info' },
  deallocate: { icon: ICONS.ACTIONS.TIMES, severity: 'danger' },
  sendpasswordlink: { icon: ICONS.ACTIONS.SEND, severity: 'warning' },
  resetpassword: { icon: ICONS.SECURITY.LOCK, severity: 'warning' },
  sendemail: { icon: ICONS.COMMON.EMAIL, severity: 'info' },
  changestatus: { icon: ICONS.COMMON.SYNC, severity: 'warning' },
  assignvendor: { icon: ICONS.COMMON.USERS, severity: 'info' },
  changeuserrole: { icon: ICONS.COMMON.SYNC, severity: 'warning' },
  eventhistory: { icon: ICONS.COMMON.LIST, severity: 'info' },
  marklost: { icon: ICONS.COMMON.EXCLAMATION_TRIANGLE, severity: 'danger' },
  markrecovered: { icon: ICONS.ACTIONS.CHECK_CIRCLE, severity: 'success' },
  sendforrepair: { icon: ICONS.SETTINGS.WRENCH, severity: 'warning' },
  backfromrepair: { icon: ICONS.ACTIONS.CHECK_CIRCLE, severity: 'success' },
  externalhandover: { icon: ICONS.COMMON.EXTERNAL_LINK, severity: 'purple' },
  externalreturn: { icon: ICONS.COMMON.UNDO, severity: 'success' },
  vehicleserviceinfo: { icon: ICONS.COMMON.LIST, severity: 'info' },
  setpermissions: { icon: ICONS.SECURITY.SHIELD, severity: 'info' },
  clearselection: { icon: ICONS.ACTIONS.CHECK_CIRCLE, severity: 'success' },
  download: { icon: ICONS.COMMON.DOWNLOAD, severity: 'success' },
  qrcode: { icon: ICONS.COMMON.QRCODE, severity: 'info' },
  idcard: { icon: ICONS.COMMON.ID_CARD, severity: 'info' },
  filter: { icon: ICONS.COMMON.SEARCH, severity: 'success' },
  workspace: { icon: ICONS.COMMON.CHART, severity: 'info' },

  // Page header buttons
  pageheaderbutton1: { icon: ICONS.COMMON.PLUS, severity: 'success' },
  pageheaderbutton2: { icon: ICONS.COMMON.PLUS, severity: 'warning' },

  // ═══════════════════════════════════════════════════════════════════════════
  // EVENT TRACKING / HISTORY
  // ═══════════════════════════════════════════════════════════════════════════
  'total events': { icon: ICONS.COMMON.LIST, severity: 'info' },
  'times marked available': {
    icon: ICONS.ACTIONS.CHECK_CIRCLE,
    severity: 'success',
  },
  'times marked assigned': { icon: ICONS.EMPLOYEE.USER, severity: 'info' },
  'times marked updated': { icon: ICONS.ACTIONS.EDIT, severity: 'info' },
  'times marked deallocated': { icon: ICONS.ACTIONS.TRASH, severity: 'danger' },
  'times marked handover initiated': {
    icon: ICONS.ACTIONS.SEND,
    severity: 'warning',
  },
  'times marked handover accepted': {
    icon: ICONS.ACTIONS.CHECK_CIRCLE,
    severity: 'success',
  },
  'times marked handover rejected': {
    icon: ICONS.ACTIONS.TIMES,
    severity: 'danger',
  },
  'times marked handover cancelled': {
    icon: ICONS.ACTIONS.BAN,
    severity: 'success',
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // PROJECT STATUS
  // ═══════════════════════════════════════════════════════════════════════════
  upcoming: { icon: ICONS.ACTIONS.TIMES, severity: 'warning' },
  ongoing: { icon: ICONS.ACTIONS.CHECK_CIRCLE, severity: 'info' },
  hold: { icon: ICONS.ACTIONS.TIMES, severity: 'danger' },
  'on hold': { icon: ICONS.ACTIONS.TIMES, severity: 'danger' },
  completed: { icon: ICONS.ACTIONS.CHECK_CIRCLE, severity: 'success' },
  'work completed': { icon: ICONS.ACTIONS.CHECK_CIRCLE, severity: 'purple' },
  workcompleted: { icon: ICONS.ACTIONS.CHECK_CIRCLE, severity: 'purple' },

  // ═══════════════════════════════════════════════════════════════════════════
  // ANNOUNCEMENT STATUS
  // ═══════════════════════════════════════════════════════════════════════════
  draft: { icon: ICONS.ACTIONS.TIMES, severity: 'warning' },
  published: { icon: ICONS.ACTIONS.CHECK_CIRCLE, severity: 'info' },

  // ═══════════════════════════════════════════════════════════════════════════
  // JOB OPENING STATUS (draft is shared with announcements above)
  // ═══════════════════════════════════════════════════════════════════════════
  open: { icon: ICONS.ACTIONS.CHECK_CIRCLE, severity: 'success' },
  closed: { icon: ICONS.ACTIONS.TIMES, severity: 'danger' },

  // ═══════════════════════════════════════════════════════════════════════════
  // JOB APPLICATION STATUS (in review and rejected are shared above)
  // ═══════════════════════════════════════════════════════════════════════════
  applied: { icon: ICONS.ACTIONS.SEND, severity: 'info' },
  shortlisted: { icon: ICONS.ACTIONS.CHECK_CIRCLE, severity: 'success' },
  interview: { icon: ICONS.COMMON.CALENDAR, severity: 'purple' },
  offered: { icon: ICONS.COMMON.GIFT, severity: 'success' },
  hired: { icon: ICONS.COMMON.FORCE, severity: 'success' },
  withdrawn: { icon: ICONS.COMMON.UNDO, severity: 'warning' },
  terminated: { icon: ICONS.EMPLOYEE.TERMINATE, severity: 'danger' },

  // ═══════════════════════════════════════════════════════════════════════════
  // MCQ TEST STATUS (cancelled is shared above)
  // ═══════════════════════════════════════════════════════════════════════════
  'test sent': { icon: ICONS.ACTIONS.SEND, severity: 'info' },
  'test in progress': { icon: ICONS.COMMON.CLOCK, severity: 'warning' },
  'test submitted': { icon: ICONS.COMMON.INBOX, severity: 'purple' },
  'test passed': { icon: ICONS.ACTIONS.CHECK_CIRCLE, severity: 'success' },
  'test failed': { icon: ICONS.ACTIONS.TIMES, severity: 'danger' },
  'test cancelled': { icon: ICONS.ACTIONS.BAN, severity: 'warning' },
  'no test': { icon: ICONS.COMMON.FILE, severity: 'secondary' },

  // ═══════════════════════════════════════════════════════════════════════════
  // INTERVIEW ROUND STATUS
  // ═══════════════════════════════════════════════════════════════════════════
  'interview scheduled': { icon: ICONS.COMMON.CALENDAR, severity: 'info' },
  'result pending': { icon: ICONS.COMMON.CLOCK, severity: 'purple' },
  'interview on hold': { icon: ICONS.COMMON.CLOCK, severity: 'warning' },
  'interview passed': { icon: ICONS.ACTIONS.CHECK_CIRCLE, severity: 'success' },
  'interview failed': { icon: ICONS.ACTIONS.TIMES, severity: 'danger' },
  'interview cancelled': { icon: ICONS.ACTIONS.BAN, severity: 'warning' },

  // ═══════════════════════════════════════════════════════════════════════════
  // SHORT RECRUITMENT LABELS (test, round and offer pills inside their own card)
  // ═══════════════════════════════════════════════════════════════════════════
  sent: { icon: ICONS.ACTIONS.SEND, severity: 'info' },
  'in progress': { icon: ICONS.COMMON.CLOCK, severity: 'warning' },
  submitted: { icon: ICONS.COMMON.INBOX, severity: 'purple' },
  passed: { icon: ICONS.ACTIONS.CHECK_CIRCLE, severity: 'success' },
  failed: { icon: ICONS.ACTIONS.TIMES, severity: 'danger' },
  scheduled: { icon: ICONS.COMMON.CALENDAR, severity: 'info' },
  'awaiting reply': { icon: ICONS.COMMON.CLOCK, severity: 'info' },
  'counter-offer': { icon: ICONS.COMMON.ARROW_RIGHT_LEFT, severity: 'warning' },
  accepted: { icon: ICONS.ACTIONS.CHECK_CIRCLE, severity: 'success' },
  declined: { icon: ICONS.ACTIONS.TIMES, severity: 'danger' },
  'replaced by a newer version': {
    icon: ICONS.COMMON.HISTORY,
    severity: 'purple',
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // PETRO CARD STATUS
  // ═══════════════════════════════════════════════════════════════════════════
  link: { icon: ICONS.ACTIONS.CHECK_CIRCLE, severity: 'success' },
  unlink: { icon: ICONS.ACTIONS.TIMES, severity: 'danger' },

  // ═══════════════════════════════════════════════════════════════════════════
  // PAYMENT SHEET STATUS (raw enum: IN_REVIEW, PROCESSING, RETURNED, …)
  in_review: { icon: ICONS.ATTENDANCE.REGULARIZE, severity: 'warning' },
  'in review': { icon: ICONS.ATTENDANCE.REGULARIZE, severity: 'warning' },
  processing: { icon: ICONS.COMMON.SYNC, severity: 'info' },
  returned: { icon: ICONS.COMMON.ARROW_LEFT, severity: 'warning' },
  'hr review': { icon: ICONS.COMMON.USER, severity: 'info' },
  hr_review: { icon: ICONS.COMMON.USER, severity: 'info' },
  'admin review': { icon: ICONS.COMMON.USER, severity: 'purple' },
  admin_review: { icon: ICONS.COMMON.USER, severity: 'purple' },
  'account review': { icon: ICONS.PAYROLL.WALLET, severity: 'warning' },
  account_review: { icon: ICONS.PAYROLL.WALLET, severity: 'warning' },

  // ═══════════════════════════════════════════════════════════════════════════
  // PROJECT ALLOCATION STATUS
  // ═══════════════════════════════════════════════════════════════════════════
};
