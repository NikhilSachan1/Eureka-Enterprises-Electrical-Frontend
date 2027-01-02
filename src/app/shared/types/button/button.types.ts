export enum EButtonType {
  BUTTON = 'button',
  SUBMIT = 'submit',
  RESET = 'reset',
}

export enum EButtonIconPosition {
  TOP = 'top',
  BOTTOM = 'bottom',
  LEFT = 'left',
  RIGHT = 'right',
}

export enum EButtonSeverity {
  PRIMARY = 'primary',
  SECONDARY = 'secondary',
  SUCCESS = 'success',
  INFO = 'info',
  WARNING = 'warn',
  DANGER = 'danger',
  HELP = 'help',
  CONTRAST = 'contrast',
}

export enum EButtonVariant {
  TEXT = 'text',
  OUTLINED = 'outlined',
}

export enum EButtonBadgeSeverity {
  SUCCESS = 'success',
  INFO = 'info',
  WARNING = 'warn',
  DANGER = 'danger',
  HELP = 'help',
  PRIMARY = 'primary',
  SECONDARY = 'secondary',
  CONTRAST = 'contrast',
}

export enum EButtonSize {
  SMALL = 'small',
  LARGE = 'large',
}

export enum EButtonActionType {
  PAGE_HEADER_BUTTON_1 = 'pageHeaderButton1',
  RETRY = 'retry',
  PAGE_HEADER_BUTTON_2 = 'pageHeaderButton2',
  RESET = 'reset',
  SUBMIT = 'submit',
  FILTER = 'filter',
  DOWNLOAD = 'download',
  CLEAR_SELECTION = 'clearSelection',
  VIEW = 'view',
  ADD = 'add',
  FORCE = 'force',
  EDIT = 'edit',
  SET_PERMISSIONS = 'setPermissions',
  DELETE_PERMISSIONS = 'deletePermissions',
  DELETE = 'delete',
  APPROVE = 'approve',
  UNVERIFY = 'unverify',
  REJECT = 'reject',
  CANCEL = 'cancel',
  REGULARIZE = 'regularize',
  CHECK_IN = 'checkIn',
  CHECK_OUT = 'checkOut',
  SEND_PASSWORD_LINK = 'sendPasswordLink',
  RESET_PASSWORD = 'resetPassword',
  LOGIN_AS = 'loginAs',
  ALLOCATE_DEALLOCATE_EMPLOYEE = 'allocateDeallocateEmployee',
  ALLOCATE = 'allocate',
  TRANSFER = 'transfer',
  CHANGE_STATUS = 'changeStatus',
  ASSIGN_VENDOR = 'assignVendor',
  CHANGE_USER_ROLE = 'changeUserRole',
  HANDOVER_INITIATE = 'handoverInitiate',
  HANDOVER_ACCEPTED = 'handoverAccepted',
  HANDOVER_REJECTED = 'handoverRejected',
  HANDOVER_CANCELLED = 'handoverCancelled',
  /** One row action for a pending handover or return: the dialog then offers accept, reject or cancel. */
  HANDOVER_RESPOND = 'handoverRespond',
  /** Row action groups: every way an asset or vehicle leaves its holder, and every way it comes back. */
  HAND_OVER = 'handOver',
  TAKE_BACK = 'takeBack',
  RETURN_TO_OFFICE = 'returnToOffice',
  DEALLOCATE = 'deallocate',
  EVENT_HISTORY = 'eventHistory',
  SERVICE_INFO = 'vehicleServiceInfo',
  MARK_LOST = 'markLost',
  MARK_RECOVERED = 'markRecovered',
  /** Asset sent to an outside repair company, and its way back. */
  SEND_FOR_REPAIR = 'sendForRepair',
  BACK_FROM_REPAIR = 'backFromRepair',
  /** Asset given to a person without a portal account, and its way back. */
  EXTERNAL_HANDOVER = 'externalHandover',
  EXTERNAL_RETURN = 'externalReturn',
  FUEL_REPORT = 'fuelReport',
  UNDER_MAINTENANCE = 'underMaintenance',
  RETIRED = 'retired',
  PAID = 'paid',
  GENERATE = 'generate',
  WORKSPACE = 'workspace',
  LINK = 'link',
  UNLINK = 'unlink',
  UNLOCK_REQUEST = 'unlockRequest',
  UNLOCK_GRANT = 'unlockGrant',
  UNLOCK_REQUEST_REJECT = 'unlockRequestReject',
  LOCK = 'lock',
  UNLOCK = 'unlock',
  REVERT_CHALLAN = 'revertChallan',
  SETTLE_ADVANCE = 'settleAdvance',
  /** Close an advance's open balance: a vendor refund (bank received) or a loss. */
  CLOSE_ADVANCE = 'closeAdvance',
  /** Record money a contractor paid against an approved contractor advance (bank received). */
  RECORD_ADVANCE_RECEIPT = 'recordAdvanceReceipt',
  UNSETTLE_ADVANCE = 'unsettleAdvance',
  SEND_EMAIL = 'sendEmail',
  /** Rebuild a bank transfer's payment advice PDF from current data. */
  REGENERATE_ADVICE = 'regenerateAdvice',
  UPLOAD = 'upload',
  CREATE_FOLDER = 'createFolder',
  MOVE = 'move',
  WORKFLOW_JOURNEY = 'workflowJourney',
  QR_CODE = 'qrCode',
  ID_CARD = 'idCard',
  CONTRACTOR_LEDGER = 'contractorLedger',
  VENDOR_LEDGER = 'vendorLedger',
  EDIT_PAYMENT = 'editPayment',
  APPLY_PAYROLL_RULES = 'applyPayrollRules',
  /** Project workspace bills: the next document of a PO → JMC → report → invoice → payment row. */
  ADD_JMC = 'addJmc',
  ADD_REPORT = 'addReport',
  ADD_INVOICE = 'addInvoice',
  BOOK_PAYMENT = 'bookPayment',
  RECORD_RECEIPT = 'recordReceipt',
  /** Bills: the invoice's GST / TDS register steps, from the bill row. */
  VERIFY_GST = 'verifyGst',
  SETTLE_GST = 'settleGst',
  RECORD_TDS_CHALLAN = 'recordTdsChallan',
  VERIFY_TDS = 'verifyTds',
}
