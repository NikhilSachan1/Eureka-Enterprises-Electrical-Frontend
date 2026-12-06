/**
 * Constants for payroll management messages
 */
export const PAYROLL_MESSAGES = {
  LOADING: {
    BANK_REPORT: 'Preparing bank report',
    EDIT_PAYMENT: 'Updating payment details',
    // Action Payroll
    PAID: 'Marking payslip as paid',
    CANCEL: 'Cancelling payslip',
    APPROVE: 'Approving payslip',
    // Add Salary Increment
    ADD_SALARY_INCREMENT: 'Adding salary increment',
    LOAD_EMPLOYEE_SALARY_DETAIL: 'Loading latest salary details',
    // Update salary
    EDIT_SALARY: 'Updating salary',
    // Generate Payroll
    GENERATE_PAYROLL: 'Generating payroll',
    // Get Payslip
    PAYSLIP_LIST: 'Loading payslips',
    PAYSLIP_DETAIL: 'Loading payslip',
    PAYSLIP_DETAILS: 'Loading payslip details',
    // Get Salary Structure
    SALARY_STRUCTURE_LIST: 'Loading salary structures',
    // Get Salary Structure History
    SALARY_REVISION_HISTORY: 'Loading salary revision history',
  },
  LOADING_MESSAGES: {
    BANK_REPORT: 'Creating the salary transfer PDF for the bank...',
    EDIT_PAYMENT:
      "We're correcting the bank and paid-on date. Amounts stay as they are.",
    // Action Payroll
    PAID: "We're marking this payslip as paid. This will just take a moment.",
    CANCEL: "We're cancelling this payslip. This will just take a moment.",
    APPROVE: "We're approving this payslip. This will just take a moment.",
    // Add Salary Increment
    ADD_SALARY_INCREMENT:
      "We're adding this salary increment. This will just take a moment.",
    LOAD_EMPLOYEE_SALARY_DETAIL:
      "We're loading the latest salary details. This will just take a moment.",
    // Update salary
    EDIT_SALARY:
      "We're updating your salary changes. This will just take a moment.",
    // Generate Payroll
    GENERATE_PAYROLL: "We're generating payroll. This will just take a moment.",
    // Get Payslip
    PAYSLIP_LIST: "We're loading payslips. This will just take a moment.",
    PAYSLIP_DETAIL: "We're loading this payslip. This will just take a moment.",
    PAYSLIP_DETAILS:
      "We're loading payslip details. This will just take a moment.",
    // Get Salary Structure
    SALARY_STRUCTURE_LIST:
      "We're loading salary structures. This will just take a moment.",
    // Get Salary Structure History
    SALARY_REVISION_HISTORY:
      "We're loading salary revision history. This will just take a moment.",
  },
  SUCCESS: {
    // Add Salary Increment
    ADD_SALARY_INCREMENT: 'Salary increment added successfully',
    // Edit Salary
    EDIT_SALARY: 'Salary updated successfully',
    // Get Payslip
    PAYSLIP_LIST_LOADED: 'Payslip list loaded successfully',
    PAYSLIP_DETAIL_LOADED: 'Payslip loaded successfully',
    // Get Salary Structure
    SALARY_STRUCTURE_LIST_LOADED:
      'Salary structure records loaded successfully',
    // Get Salary Structure History
    SALARY_REVISION_HISTORY_LOADED:
      'Salary revision history loaded successfully',
    // Food Allowance
    FOOD_ALLOWANCE_UPDATED: 'Food allowance updated successfully',
    COMPANY_FOOD_ALLOWANCE_UPDATED: 'Company food allowance updated',
    // Payroll Rules
    RULES_VERSION_SAVED: 'Payroll rules version saved',
    RULES_VERSION_DELETED: 'Payroll rules version removed',
    PAYROLL_RULES_APPLIED:
      'Payroll rules applied: {revised} salary structure(s) revised, {unchanged} already up to date',
    // Edit Payslip
    PAYSLIP_UPDATED: 'Payslip updated successfully',
  },
  ERROR: {
    BANK_REPORT_FAILED: 'Could not create the bank report',
    EDIT_PAYMENT_FAILED: 'Could not update the payment details.',
    // Add Salary Increment
    ADD_SALARY_INCREMENT: 'Failed to add salary increment',
    LOAD_EMPLOYEE_SALARY_DETAIL: 'Failed to load employee salary detail',
    // Edit Salary
    EDIT_SALARY: 'Failed to update salary',
    NO_SALARY_DATA: 'No salary data found in route',
    NO_SALARY_STRUCTURE_ID: 'No salary structure id found in route',
    // Get Payslip
    PAYSLIP_LIST_LOAD_FAILED: 'Failed to load payslip list',
    PAYSLIP_DETAIL_LOAD_FAILED: 'Failed to load payslip',
    // Get Salary Structure
    SALARY_STRUCTURE_LIST_LOAD_FAILED: 'Failed to load salary structure',
    NAVIGATION_ERROR: 'Navigation error while editing salary structure',
    // Get Salary Structure History
    SALARY_REVISION_HISTORY_LOAD_FAILED:
      'Failed to load salary revision history',
    // Food Allowance
    FOOD_ALLOWANCE_LOAD_FAILED: 'Failed to load food allowances',
    FOOD_ALLOWANCE_UPDATE_FAILED: 'Failed to update food allowance',
    COMPANY_FOOD_ALLOWANCE_UPDATE_FAILED:
      'Failed to update the company food allowance',
    // Payroll Rules
    PAYROLL_RULES_LOAD_FAILED: 'Failed to load payroll rules',
    RULES_VERSION_LOCKED:
      'This rules version has started or is used by payroll. Copy it as a new version instead.',
    PAYROLL_RULES_APPLY_FAILED: 'Failed to apply payroll rules',
    // Edit Payslip
    PAYSLIP_UPDATE_FAILED: 'Failed to update payslip',
    PAYSLIPS_BULK_EDIT_FAILED: 'Failed to update payslips',
    PAYSLIPS_BULK_EDIT_PARTIAL:
      '{failed} payslip(s) could not be updated: {reason}',
  },
  VALIDATION: {
    BULK_EDIT_NO_CHANGES: 'Nothing changed: edit at least one amount first.',
    /** Reason saved when the rates changed and no reason was typed. */
    BULK_EDIT_RATES_REASON: 'Rates for {month}: {changes}',
    PAYSLIP_NO_CHANGES:
      'Nothing changed: edit an amount or add a reason first.',
    // Payroll Rules
    PAYROLL_RULES_SKIPPED: 'Not revised: {employees}',
    // Action Payroll
    ACTION_PAYROLL_RECORD_REQUIRED:
      'Selected record is required to approve/cancell/paid payroll but was not provided',
    // Generate Payroll
    GENERATE_PAYROLL_RECORD_REQUIRED:
      'Selected record is required to generate payroll but was not provided',
  },
  PAGE_HEADER: {
    // Add Salary Increment
    ADD_SALARY_INCREMENT_TITLE: 'Add Salary Increment',
    ADD_SALARY_INCREMENT_SUBTITLE: 'Add a new salary increment',
    // Edit Salary
    EDIT_SALARY_TITLE: 'Edit Salary',
    EDIT_SALARY_SUBTITLE: 'Modify salary structure and components',
    // Get Payslip
    PAYSLIP_MANAGEMENT_TITLE: 'Payslip Management',
    PAYSLIP_MANAGEMENT_SUBTITLE: 'Manage payslip records',
    // My Payslips
    MY_PAYSLIP_TITLE: 'My Payslips',
    MY_PAYSLIP_SUBTITLE:
      'Your monthly salary slips: view, download and see the breakup',
    // Bulk edit payslips
    BULK_EDIT_PAYSLIPS_TITLE: 'Bulk Edit Payslips',
    BULK_EDIT_PAYSLIPS_SUBTITLE:
      'Change the draft payslips of a month together, like a spreadsheet',
    // Get Salary Structure
    SALARY_STRUCTURE_MANAGEMENT_TITLE: 'Salary Structure Management',
    SALARY_STRUCTURE_MANAGEMENT_SUBTITLE: 'Manage salary structure records',
    // Food Allowance
    FOOD_ALLOWANCE_TITLE: 'Food Allowance',
    FOOD_ALLOWANCE_SUBTITLE: "Set each employee's monthly food allowance",
    // Payroll Rules
    PAYROLL_RULES_TITLE: 'Payroll Rules',
    PAYROLL_RULES_SUBTITLE: 'Active PF and ESIC rules applied every month',
  },
  ACTION_BLOCKED: {
    ALREADY_PAID: 'Payslip is already paid.',
    ALREADY_CANCELLED: 'Payslip is cancelled.',
    ALREADY_APPROVED: 'Payslip is already approved.',
    EDIT_NOT_DRAFT: 'Only draft payslips can be edited.',
    PAID_NOT_APPROVED: 'Approve the payslip before marking it paid.',
    REGENERATE_ALREADY_ACTIVE:
      'A newer payslip for this month has already been generated.',
    REGENERATE_NOT_CANCELLED:
      'Only a cancelled payslip can be generated again. Cancel this one first.',
    OWN_EDIT: 'You cannot edit your own payslip.',
    OWN_APPROVE: 'You cannot approve your own payslip.',
    OWN_PAID: 'You cannot mark your own payslip as paid.',
    EDIT_PAYMENT_NOT_PAID:
      'Payment details can be changed only on a paid payslip.',
    OWN_EDIT_PAYMENT:
      'You cannot change the payment details of your own payslip.',
    BULK_PREFIX: 'Some selected payslips cannot be changed:',
  },
  FLOW: {
    // Headline: what to do next for the month
    LOCKED: '{month} is not over yet. Payroll opens on the 1st of next month.',
    START: 'No payslips yet for {month}. Generate payroll to start.',
    GENERATE_REST: '{count} employees still have no payslip for {month}.',
    APPROVE: '{count} draft payslips are waiting for a check and approval.',
    PAY: '{count} approved payslips are waiting for payment.',
    ALL_DONE: 'Everything for {month} is paid.',
    // Bulk approve / pay of a month
    NOTHING_TO_APPROVE:
      'No payslip of this month can be approved by you (your own payslip has to be approved by someone else).',
    NOTHING_TO_PAY:
      'No payslip of this month can be marked paid by you (your own payslip has to be paid by someone else).',
    SUMMARY_LOAD_FAILED: 'Could not load the payroll status of the month',
  },
  DRAWER: {
    // Get Payslip
    // Get Salary Structure
    SALARY_STRUCTURE_REVISION_SUBTITLE: 'View all salary structure revisions',
  },
  SUMMARY: {
    NET_SALARY: 'Net Salary (In Hand)',
    ANNUAL_CTC: 'CTC',
  },
  ENTITY: {
    SUBTITLE_NA: 'N/A',
    LABEL_PAYROLL: 'payroll',
  },
  MY_PAYSLIP: {
    EMPTY_TITLE: 'No payslips yet',
    EMPTY_DESCRIPTION:
      'Your payslip shows up here once the payroll of the month is approved.',
    ERROR_TITLE: 'Could not load your payslips',
    ERROR_DESCRIPTION: 'Check your connection and try again.',
    PENDING_NOTE:
      'Payslips appear here once they are approved. Drafts are still being checked by HR.',
    DOWNLOAD_FAILED: 'Could not download the payslip. Please try again.',
    DOWNLOADED: 'Payslip downloaded',
  },
} as const;
