export const API_ROUTES = {
  DASHBOARD: {
    APPROVAL_PENDING: 'dashboard/pending-approvals',
    LEDGER_BALANCES: 'dashboard/ledger-balances',
    ASSET_FLEET_ALERTS: 'dashboard/alerts',
    VEHICLE_READINGS_ALERTS: 'dashboard/vehicle-readings',
    BIRTHDAYS: 'dashboard/birthdays',
    ANNIVERSARIES: 'dashboard/anniversaries',
    HOLIDAYS: 'dashboard/festivals',
    DOCUMENT_GAPS: 'dashboard/document-gaps',
    DOCUMENT_GAP: (key: string) => `dashboard/document-gaps/${key}`,
    RECEIVABLES_PAYABLES: 'dashboard/receivables-payables',
  },
  HEALTH: {
    CHECK: 'health-check',
  },
  CRON: {
    GET_JOBS: 'admin/cron/jobs',
    RUN_JOB: 'admin/cron/trigger',
  },
  DATA_SYNC: {
    STATUS: 'data-sync/status',
    PROD_TO_UAT: 'data-sync/prod-to-uat',
  },
  APP_CONFIGUATION: {
    GET: 'configurations',
  },
  EMPLOYEE: {
    ADD: 'user',
    LIST: 'user',
    GET_EMPLOYEE_BY_ID: (employeeId: string) => `user/${employeeId}`,
    GET_EMPLOYEE_PROFILE: 'user/me',
    GET_NEXT_EMPLOYEE_ID: 'user/next-employee-id',
    EDIT: (employeeId: string) => `user/${employeeId}`,
    /** Bring an archived employee back, from a new joining date. */
    REJOIN: (employeeId: string) => `user/${employeeId}/rejoin`,
    /** Every time the employee worked here: joined, left, how, rejoined. */
    EMPLOYMENT_HISTORY: (employeeId: string) =>
      `user/${employeeId}/employment-history`,
    DELETE: 'user',
    SEND_PASSWORD_LINK: 'user/resend-password-link',
    /** The card itself, with date of birth. */
    ID_CARD: (employeeId: string) => `user/${employeeId}/id-card`,
    MY_ID_CARD: 'user/me/id-card',
    /** Public (no login): what the QR code on an ID card shows. */
    PUBLIC_ID_CARD: (employeeId: string) => `public/employees/${employeeId}`,
    ID_CARD_PHOTO: (employeeId: string) =>
      `public/employees/${employeeId}/photo`,
  },
  SYSTEM_USER: {
    LIST: 'system-users',
    BY_ID: (id: string) => `system-users/${id}`,
  },
  ATTACHMENTS: {
    GET_FILE_URL: 'files',
    FINANCIAL_UPLOAD: 'files/financial-upload',
    REPORT_UPLOAD: 'files/site-report-upload',
  },
  AUTH: {
    LOGIN: 'auth/sign-in',
    LOGOUT: 'auth/sign-out',
    REFRESH_TOKEN: 'auth/refresh-token',
    FORGOT_PASSWORD: 'auth/forget-password',
    RESET_PASSWORD: (token: string) => `auth/reset-password/${token}`,
    RESET_USER_PASSWORD: (userId: string) =>
      `auth/users/${userId}/reset-password`,
    SWITCH_ACTIVE_ROLE: 'auth/switch-role',
    IMPERSONATE: (userId: string) => `auth/impersonate/${userId}`,
  },
  ATTENDANCE: {
    LIST: 'attendance',
    HISTORY: 'attendance/history',
    CURRENT_STATUS: 'attendance/current-status',
    APPLY: 'attendance/action',
    FORCE: 'attendance/force',
    DELETE: (attendanceId: string) => `attendance/${attendanceId}`,
    REGULARIZE: (attendanceId: string) =>
      `attendance/${attendanceId}/regularize`,
    APPROVAL_ACTION: 'attendance/approval',
  },
  EXPENSE: {
    LIST: 'expenses',
    ADD: 'expenses/debit',
    FORCE: 'expenses/force',
    REIMBURSE: 'expenses/credit',
    /** Same body as REIMBURSE; also auto-creates a COMPLETED payment sheet. */
    REIMBURSE_WITH_PAYMENT_SHEET: 'payment-sheets/direct/expense-reimburse',
    EDIT: (expenseId: string) => `expenses/${expenseId}`,
    DELETE: 'expenses',
    APPROVAL_ACTION: 'expenses/approval',
    GET_EXPENSE_BY_ID: (expenseId: string) => `expenses/${expenseId}/history`,
  },
  FUEL_EXPENSE: {
    LIST: 'fuel-expenses',
    ADD: 'fuel-expenses',
    FORCE: 'fuel-expenses/force',
    REIMBURSE: 'fuel-expenses/credit',
    /** Same body as REIMBURSE; also auto-creates a COMPLETED payment sheet. */
    REIMBURSE_WITH_PAYMENT_SHEET:
      'payment-sheets/direct/fuel-expense-reimburse',
    EDIT: (fuelExpenseId: string) => `fuel-expenses/${fuelExpenseId}`,
    DELETE: 'fuel-expenses',
    APPROVAL_ACTION: 'fuel-expenses/approval',
    GET_FUEL_EXPENSE_BY_ID: (fuelExpenseId: string) =>
      `fuel-expenses/${fuelExpenseId}/history`,
  },
  LEAVE: {
    /** One row per leave submission, with its days. */
    GROUPS: 'leave/groups',
    APPLY: 'leave/apply',
    FORCE: 'leave/force',
    APPROVAL_ACTION: 'leave/approval',
    /** The year's holiday calendar (date + name) for the leave date pickers. */
    HOLIDAYS: 'leave/holidays',
    BALANCE: 'leave-balances',
    /** The signed-in employee's own ledger. */
    MY_LEDGER: 'leave-balances/ledger/me',
    /** Any employee's ledger (leave.ledger.view-all). */
    LEDGER: 'leave-balances/ledger',
  },
  ASSET: {
    LIST: 'assets',
    ADD: 'assets',
    DELETE: 'assets',
    EDIT: (assetId: string) => `assets/${assetId}`,
    GET_ASSET_BY_ID: (assetId: string) => `assets/${assetId}`,
    GET_PUBLIC_ASSET_BY_ID: (assetMasterId: string) =>
      `assets/public/${assetMasterId}`,
    ACTION: 'assets/action',
    GET_ASSET_EVENT_HISTORY: (assetId: string) => `asset-events/${assetId}`,
    REPORT_PDF: 'assets/report/pdf',
    MARK_LOST: (assetId: string) => `assets/${assetId}/mark-lost`,
    MARK_RECOVERED: (assetId: string) => `assets/${assetId}/mark-recovered`,
  },
  VEHICLE: {
    LIST: 'vehicles',
    ADD: 'vehicles',
    DELETE: 'vehicles',
    EDIT: (vehicleId: string) => `vehicles/${vehicleId}`,
    GET_VEHICLE_BY_ID: (vehicleId: string) => `vehicles/${vehicleId}`,
    ACTION: 'vehicles/action',
    GET_VEHICLE_EVENT_HISTORY: (vehicleId: string) =>
      `vehicle-events/${vehicleId}`,
    GET_LINKED_USER_VEHICLE_DETAIL: 'vehicles/assigned',
  },
  VEHICLE_SERVICE: {
    ADD: 'vehicle-service',
    DELETE: 'vehicle-service/bulk',
    EDIT: (vehicleServiceId: string) => `vehicle-service/${vehicleServiceId}`,
    LIST: 'vehicle-service',
    GET_VEHICLE_SERVICE_BY_ID: (vehicleServiceId: string) =>
      `vehicle-service/${vehicleServiceId}`,
  },
  VEHICLE_READING: {
    ADD: 'vehicle-logs',
    FORCE: 'vehicle-logs',
    LIST: 'vehicle-logs',
    GET_VEHICLE_READING_BY_ID: (vehicleReadingId: string) =>
      `vehicle-logs/${vehicleReadingId}`,
    EDIT: (vehicleReadingId: string) => `vehicle-logs/${vehicleReadingId}`,
  },
  PETRO_CARD: {
    LIST: 'cards',
    ADD: 'cards',
    DELETE: 'cards/bulk',
    EDIT: (petroCardId: string) => `cards/${petroCardId}`,
    LINK: 'cards/action',
  },
  PETRO_CARD_WALLET: {
    BALANCE: 'petro-card-wallet/balance',
    LIST: 'petro-card-wallet/recharges',
    ADD: 'petro-card-wallet/recharges',
    EDIT: (rechargeId: string) => `petro-card-wallet/recharges/${rechargeId}`,
    DELETE: (rechargeId: string) => `petro-card-wallet/recharges/${rechargeId}`,
  },
  CAREER: {
    AUTH: {
      SIGNUP: 'career/auth/signup',
      VERIFY_EMAIL: 'career/auth/verify-email',
      RESEND_OTP: 'career/auth/resend-otp',
      LOGIN: 'career/auth/login',
      FORGOT_PASSWORD: 'career/auth/forgot-password',
      RESET_PASSWORD: 'career/auth/reset-password',
      REFRESH_TOKEN: 'career/auth/refresh-token',
      LOGOUT: 'career/auth/logout',
      ME: 'career/auth/me',
    },
    PROFILE: {
      GET: 'career/profile',
      OPTIONS: 'career/profile/options',
      PERSONAL: 'career/profile/personal',
      EDUCATION_EXPERIENCE: 'career/profile/education-experience',
      SALARY_NOTICE: 'career/profile/salary-notice',
      IDENTITY: 'career/profile/identity',
      BANK: 'career/profile/bank',
      DOCUMENTS: 'career/profile/documents',
      DOCUMENT: (documentId: string) =>
        `career/profile/documents/${documentId}`,
      DOCUMENT_URL: (documentId: string) =>
        `career/profile/documents/${documentId}/url`,
    },
    APPLICATIONS: {
      LIST: 'career/applications',
      APPLY: 'career/applications',
      WITHDRAW: (applicationId: string) =>
        `career/applications/${applicationId}/withdraw`,
    },
    TESTS: {
      GET: (testId: string) => `career/tests/${testId}`,
      START: (testId: string) => `career/tests/${testId}/start`,
      ANSWERS: (testId: string) => `career/tests/${testId}/answers`,
      SUBMIT: (testId: string) => `career/tests/${testId}/submit`,
      AWAY: (testId: string) => `career/tests/${testId}/away`,
    },
    OFFERS: {
      GET: (offerId: string) => `career/offers/${offerId}`,
      ACCEPT: (offerId: string) => `career/offers/${offerId}/accept`,
      LETTER: (offerId: string) => `career/offers/${offerId}/letter`,
      DECLINE: (offerId: string) => `career/offers/${offerId}/decline`,
      COUNTER: (offerId: string) => `career/offers/${offerId}/counter`,
      JOINING: (offerId: string) => `career/offers/${offerId}/joining`,
      JOINING_LETTER: (offerId: string) =>
        `career/offers/${offerId}/joining/letter`,
      JOINING_ACCEPT: (offerId: string) =>
        `career/offers/${offerId}/joining/accept`,
    },
    POLICIES: 'career/policies',
    PUBLIC_JOBS: 'public/careers/jobs',
    PUBLIC_JOB: (jobId: string) => `public/careers/jobs/${jobId}`,
  },
  RECRUITMENT: {
    JOB_OPENING: {
      LIST: 'job-openings',
      ADD: 'job-openings',
      GET_BY_ID: (jobOpeningId: string) => `job-openings/${jobOpeningId}`,
      EDIT: (jobOpeningId: string) => `job-openings/${jobOpeningId}`,
      CHANGE_STATUS: (jobOpeningId: string) =>
        `job-openings/${jobOpeningId}/status`,
      DELETE: (jobOpeningId: string) => `job-openings/${jobOpeningId}`,
    },
    JOB_APPLICATION: {
      LIST: 'job-applications',
      JOB_OPTIONS: 'job-applications/job-options',
      GET_BY_ID: (applicationId: string) => `job-applications/${applicationId}`,
      CHANGE_STATUS: (applicationId: string) =>
        `job-applications/${applicationId}/status`,
      REOPEN: (applicationId: string) =>
        `job-applications/${applicationId}/reopen`,
      SKIP: (applicationId: string) => `job-applications/${applicationId}/skip`,
      CHANGE_TEST_RESULT: (applicationId: string, testId: string) =>
        `job-applications/${applicationId}/tests/${testId}/result-change`,
      CHANGE_INTERVIEW_RESULT: (applicationId: string, interviewId: string) =>
        `job-applications/${applicationId}/interviews/${interviewId}/result-change`,
      DOCUMENT_URL: (applicationId: string, documentId: string) =>
        `job-applications/${applicationId}/documents/${documentId}/url`,
      TESTS: (applicationId: string) =>
        `job-applications/${applicationId}/tests`,
      SEND_TEST: (applicationId: string) =>
        `job-applications/${applicationId}/tests`,
      CANCEL_TEST: (applicationId: string, testId: string) =>
        `job-applications/${applicationId}/tests/${testId}/cancel`,
      DECIDE_TEST: (applicationId: string, testId: string) =>
        `job-applications/${applicationId}/tests/${testId}/decision`,
      INTERVIEWS: (applicationId: string) =>
        `job-applications/${applicationId}/interviews`,
      RESCHEDULE_INTERVIEW: (applicationId: string, interviewId: string) =>
        `job-applications/${applicationId}/interviews/${interviewId}/reschedule`,
      CANCEL_INTERVIEW: (applicationId: string, interviewId: string) =>
        `job-applications/${applicationId}/interviews/${interviewId}/cancel`,
      INTERVIEW_FEEDBACK: (applicationId: string, interviewId: string) =>
        `job-applications/${applicationId}/interviews/${interviewId}/feedback`,
      INTERVIEW_RESULT: (applicationId: string, interviewId: string) =>
        `job-applications/${applicationId}/interviews/${interviewId}/result`,
      OFFERS: (applicationId: string) =>
        `job-applications/${applicationId}/offers`,
      REVISE_OFFER: (applicationId: string, offerId: string) =>
        `job-applications/${applicationId}/offers/${offerId}/revise`,
      KEEP_OFFER: (applicationId: string, offerId: string) =>
        `job-applications/${applicationId}/offers/${offerId}/keep`,
      WITHDRAW_OFFER: (applicationId: string, offerId: string) =>
        `job-applications/${applicationId}/offers/${offerId}/withdraw`,
      AMEND_OFFER: (applicationId: string, offerId: string) =>
        `job-applications/${applicationId}/offers/${offerId}/amend`,
      OFFER_LETTER: (applicationId: string, offerId: string) =>
        `job-applications/${applicationId}/offers/${offerId}/letter`,
      JOINING: (applicationId: string) =>
        `job-applications/${applicationId}/joining`,
      JOINING_LETTER: (applicationId: string) =>
        `job-applications/${applicationId}/joining/letter`,
      JOINED: (applicationId: string) =>
        `job-applications/${applicationId}/joining/joined`,
    },
    MCQ_QUESTION: {
      LIST: 'mcq/questions',
      ADD: 'mcq/questions',
      IMPORT: 'mcq/questions/import',
      BANK_SIZE: 'mcq/questions/bank-size',
      GET_BY_ID: (questionId: string) => `mcq/questions/${questionId}`,
      EDIT: (questionId: string) => `mcq/questions/${questionId}`,
      DELETE: (questionId: string) => `mcq/questions/${questionId}`,
      CHANGE_STATUS: (questionId: string) =>
        `mcq/questions/${questionId}/status`,
    },
  },
  COMPANY_BANK_ACCOUNT: {
    LIST: 'company-bank-accounts',
    ADD: 'company-bank-accounts',
    DELETE: (companyBankAccountId: string) =>
      `company-bank-accounts/${companyBankAccountId}`,
    EDIT: (companyBankAccountId: string) =>
      `company-bank-accounts/${companyBankAccountId}`,
    GET_BY_ID: (companyBankAccountId: string) =>
      `company-bank-accounts/${companyBankAccountId}`,
  },
  PAYROLL: {
    GENERATE: 'payroll/generate-bulk',
    GET_PAYSLIP_LIST: 'payroll',
    GET_PAYSLIP_BLOB: (payslipId: string) => `payroll/${payslipId}/payslip`,
    STRUCTURE: 'salary-structures',
    GET_STRUCTURE_HISTORY: (structureId: string) =>
      `salary-structures/${structureId}/change-history`,
    ADD_SALARY_INCREMENT: 'salary-structures/increment',
    EDIT: (salaryStructureId: string) =>
      `salary-structures/${salaryStructureId}`,
    ACTION: 'payroll/bulk-status-update',
    PAYMENT_DETAILS: 'payroll/payment-details',
    CANCEL: 'payroll/bulk-cancel',
    RULES: 'payroll/rules',
    RULES_VERSIONS: 'payroll/rules/versions',
    RULES_VERSION: (id: string) => `payroll/rules/versions/${id}`,
    FOOD_ALLOWANCES: 'salary-structures/food-allowances',
    COMPANY_FOOD_ALLOWANCE: 'salary-structures/food-allowances/company',
    APPLY_PAYROLL_RULES: 'salary-structures/apply-payroll-rules',
    UPDATE_FOOD_ALLOWANCE: (userId: string) =>
      `salary-structures/food-allowances/${userId}`,
    FOOD_ALLOWANCE_HISTORY: (userId: string) =>
      `salary-structures/food-allowances/${userId}/history`,
    PATCH_PAYSLIP: (payslipId: string) => `payroll/${payslipId}`,
    BULK_EDIT_PAYSLIPS: 'payroll/bulk-edit',
    MONTH_SUMMARY: 'payroll/month-summary',
    BANK_REPORT: 'payroll/bank-report',
    PAYSLIP_TIMELINE: (payslipId: string) => `payroll/${payslipId}/timeline`,
  },
  SETTINGS: {
    PERMISSION: {
      SYSTEM: {
        ADD: 'permissions',
        LIST: 'permissions',
        UPDATE: (permissionId: string) => `permissions/${permissionId}`,
        DELETE: 'permissions/bulk',
      },
      ROLE: {
        LIST: 'role',
        ADD: 'role',
        UPDATE: (roleId: string) => `role/${roleId}`,
        DELETE: 'role/bulk',
      },
      ROLE_PERMISSION: {
        LIST: 'role-permissions',
        SET: 'role-permissions/bulk',
      },
      USER: {
        LIST: 'user-permissions/stats',
      },
      USER_PERMISSION: {
        LIST: 'user-permissions',
        SET: 'user-permissions/bulk',
        DELETE: 'user-permissions/bulk-by-users',
        CHANGE_ROLE: (userId: string) => `user-roles/user/${userId}`,
      },
    },
    CONFIGURATION: {
      LIST: 'configurations/details',
      ADD: 'configurations/with-settings',
      EDIT: (configurationId: string) => `configurations/${configurationId}`,
      GET_CONFIGURATION_BY_ID: (configurationId: string) =>
        `configurations/${configurationId}`,
      DELETE: (configurationId: string) => `configurations/${configurationId}`,
      SETTING: {
        ADD: 'config-settings',
        EDIT: (configSettingId: string) => `config-settings/${configSettingId}`,
        /** Appends a missing bank name or city from a form's dropdown. */
        ADD_OPTION: 'config-settings/options',
      },
    },
  },
  DOCUMENT_STATUS: {
    PO_BREAKDOWN: 'document-status/po-breakdown',
    /** Counts and amounts for the workspace document tabs. */
    METRICS: 'document-metrics',
  },
  SITE: {
    /** A project's (site's) activity timeline, by project id. */
    TIMELINE: {
      GET: (projectId: string) => `analytics/sites/${projectId}/timeline`,
    },
    PROFITABILITY: {
      GET: 'analytics/profitability/detail',
      SUMMARY: 'analytics/profitability/summary',
      COMPANY: 'analytics/profitability/company',
    },
    COMPANY: {
      LIST: 'companies',
      ADD: 'companies',
      DELETE: 'companies',
      EDIT: (companyId: string) => `companies/${companyId}`,
      GET_COMPANY_BY_ID: (companyId: string) => `companies/${companyId}`,
    },
    CONTRACTOR: {
      LIST: 'contractors',
      ADD: 'contractors',
      DELETE: 'contractors',
      EDIT: (contractorId: string) => `contractors/${contractorId}`,
      GET_CONTRACTOR_BY_ID: (contractorId: string) =>
        `contractors/${contractorId}`,
    },
    VENDOR: {
      LIST: 'vendors',
      ADD: 'vendors',
      DELETE: 'vendors',
      EDIT: (vendorId: string) => `vendors/${vendorId}`,
      GET_VENDOR_BY_ID: (vendorId: string) => `vendors/${vendorId}`,
      ASSIGNABLE_SITES: 'sites/vendors/assignable',
    },
    PROJECT: {
      LIST: 'sites',
      ADD: 'sites',
      DELETE: 'sites',
      EDIT: (projectId: string) => `sites/${projectId}`,
      GET_PROJECT_BY_ID: (projectId: string) => `sites/${projectId}`,
      GET_PROJECT_OVERVIEW: (projectId: string) =>
        `sites/${projectId}/overview`,
      CHANGE_STATUS: (projectId: string) => `sites/${projectId}/status`,
      ALLOCATE_DEALLOCATE_EMPLOYEES: 'site-allocations/manage',
      ALLOCATION_HISTORY: 'site-allocations',
      ALLOCATION_SUMMARY_EMPLOYEES: 'site-allocations/summary/employees',
      ALLOCATION_SUMMARY_PROJECTS: 'site-allocations/summary/projects',
      UPDATE_ALLOCATION: (allocationId: string) =>
        `site-allocations/${allocationId}`,
      DELETE_ALLOCATION: (allocationId: string, confirm = false) =>
        `site-allocations/${allocationId}${confirm ? '?confirm=true' : ''}`,
      WORKFORCE_ALLOCATION_EMPLOYEES: 'site-allocations/employees',
    },
    DSR: {
      ADD: 'daily-status-reports',
      FORCE: 'daily-status-reports/force',
      EDIT: (dsrId: string) => `daily-status-reports/${dsrId}`,
      DELETE: (dsrId: string) => `daily-status-reports/${dsrId}`,
      LIST: 'daily-status-reports',
      SUMMARY_PROJECTS: 'daily-status-reports/summary/projects',
      GET_DSR_BY_ID: (dsrId: string) =>
        `daily-status-reports/${dsrId}/versions`,
    },
    DOCUMENT: {
      PO: {
        ADD: 'purchase-orders',
        EDIT: (poId: string) => `purchase-orders/${poId}`,
        LIST: 'purchase-orders',
        CAN_CREATE: 'purchase-orders/can-create',
        DROPDOWN: 'purchase-orders/dropdown',
        GET_PO_BY_ID: (poId: string) => `purchase-orders/${poId}`,
        APPROVE: (poId: string) => `purchase-orders/${poId}/approve`,
        REJECT: (poId: string) => `purchase-orders/${poId}/reject`,
        UNLOCK_REQUEST: (poId: string) =>
          `purchase-orders/${poId}/unlock-request`,
        UNLOCK_REQUEST_GRANT: (poId: string) =>
          `purchase-orders/${poId}/unlock-grant`,
        UNLOCK_REQUEST_REJECT: (poId: string) =>
          `purchase-orders/${poId}/unlock-reject`,
        DELETE: (poId: string) => `purchase-orders/${poId}`,
        ITEM_SUGGESTIONS: 'purchase-orders/items/suggestions',
        DEFAULT_TERMS: 'purchase-orders/default-terms',
        PDF: (poId: string) => `purchase-orders/${poId}/pdf`,
      },
      ADVANCE_PAYMENT: {
        ADD: 'advance-payments',
        LIST: 'advance-payments',
        DROPDOWN: 'advance-payments/dropdown',
        GET_BY_ID: (id: string) => `advance-payments/${id}`,
        EDIT: (id: string) => `advance-payments/${id}`,
        DELETE: (id: string) => `advance-payments/${id}`,
        APPROVE: (id: string) => `advance-payments/${id}/approve`,
        REJECT: (id: string) => `advance-payments/${id}/reject`,
      },
      ADVANCE_LOSS: {
        ADD: 'advance-losses',
        LIST: 'advance-losses',
        GET_BY_ID: (id: string) => `advance-losses/${id}`,
        DELETE: (id: string) => `advance-losses/${id}`,
        APPROVE: (id: string) => `advance-losses/${id}/approve`,
        REJECT: (id: string) => `advance-losses/${id}/reject`,
      },
      JMC: {
        ADD: 'jmcs',
        EDIT: (jmcId: string) => `jmcs/${jmcId}`,
        LIST: 'jmcs',
        DROPDOWN: 'jmcs/dropdown',
        GET_JMC_BY_ID: (jmcId: string) => `jmcs/${jmcId}`,
        APPROVE: (jmcId: string) => `jmcs/${jmcId}/approve`,
        REJECT: (jmcId: string) => `jmcs/${jmcId}/reject`,
        UNLOCK_REQUEST: (jmcId: string) => `jmcs/${jmcId}/unlock-request`,
        UNLOCK_REQUEST_GRANT: (jmcId: string) => `jmcs/${jmcId}/unlock-grant`,
        UNLOCK_REQUEST_REJECT: (jmcId: string) => `jmcs/${jmcId}/unlock-reject`,
        DELETE: (jmcId: string) => `jmcs/${jmcId}`,
        PDF: (jmcId: string) => `jmcs/${jmcId}/pdf`,
        UPLOAD_SIGNED_JMC: (jmcId: string) => `jmcs/${jmcId}/upload`,
        ITEM_SUGGESTIONS: 'jmcs/items/suggestions',
      },
      REPORT: {
        ADD: 'site-reports',
        EDIT: (reportId: string) => `site-reports/${reportId}`,
        LIST: 'site-reports',
        GET_REPORT_BY_ID: (reportId: string) => `site-reports/${reportId}`,
        UNLOCK_REQUEST: (reportId: string) =>
          `site-reports/${reportId}/unlock-request`,
        UNLOCK_REQUEST_GRANT: (reportId: string) =>
          `site-reports/${reportId}/unlock-grant`,
        UNLOCK_REQUEST_REJECT: (reportId: string) =>
          `site-reports/${reportId}/unlock-reject`,
        DELETE: (reportId: string) => `site-reports/${reportId}`,
      },
      INVOICE: {
        ADD: 'site-invoices',
        EDIT: (invoiceId: string) => `site-invoices/${invoiceId}`,
        LIST: 'site-invoices',
        LEDGER: {
          CONTRACTOR: 'site-invoices/ledger/contractor',
          VENDOR: 'site-invoices/ledger/vendor',
          CONTRACTOR_PDF: 'site-invoices/ledger/contractor/pdf',
          VENDOR_PDF: 'site-invoices/ledger/vendor/pdf',
          CONTRACTOR_INTERACTIVE: 'site-invoices/ledger/contractor/interactive',
          VENDOR_INTERACTIVE: 'site-invoices/ledger/vendor/interactive',
          CONTRACTOR_STATEMENT: 'site-invoices/ledger/contractor/statement',
          VENDOR_STATEMENT: 'site-invoices/ledger/vendor/statement',
          CONTRACTOR_TDS: 'site-invoices/ledger/contractor/tds',
          VENDOR_TDS: 'site-invoices/ledger/vendor/tds',
          CONTRACTOR_STATEMENT_PDF:
            'site-invoices/ledger/contractor/statement/pdf',
          VENDOR_STATEMENT_PDF: 'site-invoices/ledger/vendor/statement/pdf',
          CONTRACTOR_STATEMENT_INTERACTIVE:
            'site-invoices/ledger/contractor/statement/interactive',
          VENDOR_STATEMENT_INTERACTIVE:
            'site-invoices/ledger/vendor/statement/interactive',
        },
        DROPDOWN: 'site-invoices/dropdown',
        GET_INVOICE_BY_ID: (invoiceId: string) => `site-invoices/${invoiceId}`,
        APPROVE: (invoiceId: string) => `site-invoices/${invoiceId}/approve`,
        REJECT: (invoiceId: string) => `site-invoices/${invoiceId}/reject`,
        UNLOCK_REQUEST: (invoiceId: string) =>
          `site-invoices/${invoiceId}/unlock-request`,
        UNLOCK_REQUEST_GRANT: (invoiceId: string) =>
          `site-invoices/${invoiceId}/unlock-grant`,
        UNLOCK_REQUEST_REJECT: (invoiceId: string) =>
          `site-invoices/${invoiceId}/unlock-reject`,
        DELETE: (invoiceId: string) => `site-invoices/${invoiceId}`,
        SETTLE_ADVANCE: (invoiceId: string) =>
          `site-invoices/${invoiceId}/advance-settlements`,
        UNSETTLE_ADVANCE: (invoiceId: string, settlementId: string) =>
          `site-invoices/${invoiceId}/advance-settlements/${settlementId}`,
        UNSETTLE_ALL_ADVANCES: (invoiceId: string) =>
          `site-invoices/${invoiceId}/advance-settlements`,
      },
      PAYMENT_REQUEST: {
        ADD: 'payment-requests',
        LIST: 'payment-requests',
        GET_BY_ID: (id: string) => `payment-requests/${id}`,
        EDIT: (id: string) => `payment-requests/${id}`,
        DELETE: (id: string) => `payment-requests/${id}`,
        APPROVE: (id: string) => `payment-requests/${id}/approve`,
        REJECT: (id: string) => `payment-requests/${id}/reject`,
      },
      BOOK_PAYMENT: {
        ADD: 'book-payments',
        EDIT: (id: string) => `book-payments/${id}`,
        LIST: 'book-payments',
        DROPDOWN: 'book-payments/dropdown',
        GET_BY_ID: (id: string) => `book-payments/${id}`,
        UNLOCK_REQUEST: (id: string) => `book-payments/${id}/unlock-request`,
        UNLOCK_REQUEST_GRANT: (id: string) =>
          `book-payments/${id}/unlock-grant`,
        UNLOCK_REQUEST_REJECT: (id: string) =>
          `book-payments/${id}/unlock-reject`,
        DELETE: (id: string) => `book-payments/${id}`,
      },
      BANK_TRANSFER: {
        ADD: 'bank-transfers',
        /** PURCHASE only. Same body as ADD; also auto-creates a COMPLETED payment sheet. */
        ADD_WITH_PAYMENT_SHEET: 'payment-sheets/direct/bank-transfer',
        /** Vendor advance refund (bank transfer received); own permission financials.advance-payments.refund. */
        ADD_ADVANCE_REFUND: 'bank-transfers/advance-refund',
        /** Contractor advance money received (no invoice yet); own permission financials.advance-payments.receive. */
        ADD_ADVANCE_RECEIPT: 'bank-transfers/advance-receipt',
        EDIT: (id: string) => `bank-transfers/${id}`,
        LIST: 'bank-transfers',
        GET_BY_ID: (id: string) => `bank-transfers/${id}`,
        DELETE: (id: string) => `bank-transfers/${id}`,
        LOCK: (id: string) => `bank-transfers/${id}/lock`,
        UNLOCK: (id: string) => `bank-transfers/${id}/unlock`,
        REGENERATE_ADVICE: (id: string) =>
          `bank-transfers/${id}/regenerate-advice`,
      },
      PAYMENT_ADVICE: {
        EMAIL: (id: string) => `payment-advices/${id}/email`,
      },
      GST: {
        REGISTER: 'gst/register',
        GET_BY_ID: (id: string) => `gst/register/${id}`,
        VERIFY: (id: string) => `gst/register/${id}/verify`,
        REVERT: (id: string) => `gst/register/${id}/revert`,
        PAYMENT_RELEASE: 'gst/payments',
      },
      TDS: {
        REGISTER: 'tds/register',
        GET_BY_ID: (id: string) => `tds/register/${id}`,
        VERIFY: (id: string) => `tds/register/${id}/verify`,
        REVERT: (id: string) => `tds/register/${id}/revert`,
        REVERT_CHALLAN: (paymentId: string) =>
          `tds/payments/${paymentId}/revert`,
        PAYMENT_RELEASE: 'tds/payments',
      },
    },
  },
  MY_FILES: {
    LIST: 'org-files',
    CREATE_FOLDER: 'org-files/folder',
    UPLOAD: 'org-files/upload',
    RENAME: (fileId: string) => `org-files/${fileId}/rename`,
    MOVE: (fileId: string) => `org-files/${fileId}/move`,
    DELETE: (fileId: string) => `org-files/${fileId}`,
    DOWNLOAD: (fileId: string) => `org-files/${fileId}/download`,
    BREADCRUMBS: (folderId: string) => `org-files/${folderId}/breadcrumb`,
  },
  USER_DELEGATION: {
    LIST: 'user-delegations',
    ADD: 'user-delegations',
    MANAGED_USERS: 'user-delegations/managed-users',
    WITHDRAW: (delegationId: string) => `user-delegations/${delegationId}`,
  },
  ANNOUNCEMENT: {
    ADD: 'announcement',
    LIST: 'announcement',
    UNACKNOWLEDGE_LIST: 'announcement/unacknowledged',
    GET_ANNOUNCEMENT_BY_ID: (announcementId: string) =>
      `announcement/${announcementId}`,
    GET_ACKNOWLEDGEMENTS: (announcementId: string) =>
      `announcement/${announcementId}/acknowledgements`,
    EDIT: (announcementId: string) => `announcement/${announcementId}`,
    DELETE: 'announcement/bulk',
    ACKNOWLEDGE: 'announcement/acknowledge',
  },
  RESIGNATION: {
    LIST: 'resignations',
    RECORD: 'resignations',
    TERMINATE: 'resignations/terminate',
    CANDIDATES: 'resignations/candidates',
    MINE: 'resignations/me',
    WITHDRAW: (resignationId: string) =>
      `resignations/me/${resignationId}/withdraw`,
    MY_LETTER: (resignationId: string) =>
      `resignations/me/${resignationId}/letter`,
    LETTER: (resignationId: string) => `resignations/${resignationId}/letter`,
    ACCEPT: (resignationId: string) => `resignations/${resignationId}/accept`,
    REJECT: (resignationId: string) => `resignations/${resignationId}/reject`,
    CHANGE: (resignationId: string) => `resignations/${resignationId}/change`,
    CANCEL: (resignationId: string) => `resignations/${resignationId}/cancel`,
  },
  FINAL_SETTLEMENT: {
    LIST: 'final-settlements',
    START: 'final-settlements',
    CANDIDATES: 'final-settlements/candidates',
    DETAIL: (settlementId: string) => `final-settlements/${settlementId}`,
    OPEN_ITEMS: (settlementId: string) =>
      `final-settlements/${settlementId}/details`,
    PAYSLIP: (settlementId: string) =>
      `final-settlements/${settlementId}/payslip`,
    EXPENSE_ENTRIES: (settlementId: string, kind: string) =>
      `final-settlements/${settlementId}/expense-entries/${kind}`,
    SETTLE_LEDGER: (settlementId: string, ledger: string) =>
      `final-settlements/${settlementId}/ledgers/${ledger}/settle`,
    CLOSE: (settlementId: string) => `final-settlements/${settlementId}/close`,
    CANCEL: (settlementId: string) =>
      `final-settlements/${settlementId}/cancel`,
    DOCUMENT: (settlementId: string, document: string) =>
      `final-settlements/${settlementId}/documents/${document}`,
  },
  COMPANY_POLICY: {
    LIST: 'company-policies',
    MANAGE_LIST: 'company-policies/manage',
    ADD: 'company-policies',
    REORDER: 'company-policies/reorder',
    GET_BY_ID: (policyId: string) => `company-policies/${policyId}`,
    EDIT: (policyId: string) => `company-policies/${policyId}`,
    DELETE: (policyId: string) => `company-policies/${policyId}`,
    CHANGE_STATUS: (policyId: string) => `company-policies/${policyId}/status`,
    VERSIONS: (policyId: string) => `company-policies/${policyId}/versions`,
  },
  NOTIFICATION: {
    LIST: 'notifications',
    MARK_READ: (notificationId: string) =>
      `notifications/${notificationId}/read`,
    MARK_UNREAD: (notificationId: string) =>
      `notifications/${notificationId}/unread`,
    READ_ALL: 'notifications/read-all',
    REGISTER_DEVICE: 'notifications/devices',
    UNREGISTER_DEVICE: (token: string) =>
      `notifications/devices/${encodeURIComponent(token)}`,
  },
  CENTRALIZED_PAYMENT: {
    EXPENSE_PENDING_SETTLEMENT: 'expenses/pending-settlement',
    FUEL_EXPENSE_PENDING_SETTLEMENT: 'fuel-expenses/pending-settlement',
    VENDOR_PENDING_SETTLEMENT: 'book-payments/vendor-list',
    WALLET_OUTSTANDING: 'petro-card-wallet/outstanding',
    PAYMENT_SHEETS: 'payment-sheets',
    PAYMENT_SHEET_BY_ID: (paymentSheetId: string) =>
      `payment-sheets/${paymentSheetId}`,
    DELETE_PAYMENT_SHEET_ITEM_BY_ID: (paymentSheetId: string, itemId: string) =>
      `payment-sheets/${paymentSheetId}/items/${itemId}`,
    UPDATE_PAYMENT_SHEET_ITEM_BY_ID: (paymentSheetId: string, itemId: string) =>
      `payment-sheets/${paymentSheetId}/items/${itemId}`,
    REJECT_PAYMENT_SHEET_ITEM_BY_ID: (paymentSheetId: string, itemId: string) =>
      `payment-sheets/${paymentSheetId}/items/${itemId}/reject`,
    PAY_PAYMENT_SHEET_ITEM_BY_ID: (paymentSheetId: string, itemId: string) =>
      `payment-sheets/${paymentSheetId}/items/${itemId}/pay`,
    EDIT_PAYMENT_SHEET_ITEM_PAYMENT_BY_ID: (
      paymentSheetId: string,
      itemId: string
    ) => `payment-sheets/${paymentSheetId}/items/${itemId}/payment-details`,
    ADD_PAYMENT_SHEET_ITEMS_BY_ID: (paymentSheetId: string) =>
      `payment-sheets/${paymentSheetId}/items`,
    SUBMIT_PAYMENT_SHEET_BY_ID: (paymentSheetId: string) =>
      `payment-sheets/${paymentSheetId}/submit`,
    FORWARD_PAYMENT_SHEET_BY_ID: (paymentSheetId: string) =>
      `payment-sheets/${paymentSheetId}/forward`,
    RETURN_PAYMENT_SHEET_BY_ID: (paymentSheetId: string) =>
      `payment-sheets/${paymentSheetId}/return`,
    REJECT_PAYMENT_SHEET_BY_ID: (paymentSheetId: string) =>
      `payment-sheets/${paymentSheetId}/reject`,
    VERIFY_PAYMENT_SHEET_BY_ID: (paymentSheetId: string) =>
      `payment-sheets/${paymentSheetId}/verify`,
    UNVERIFY_PAYMENT_SHEET_BY_ID: (paymentSheetId: string) =>
      `payment-sheets/${paymentSheetId}/unverify`,
    PAYMENT_SHEET_PDF_BY_ID: (paymentSheetId: string) =>
      `payment-sheets/${paymentSheetId}/pdf`,
  },
} as const;

/**
 * Relative paths passed to {@link ApiService} `get` / `getValidated` / `getBlob` for which
 * global HTTP error toasts are suppressed (bootstrap, permissions, configuration details,
 * reference lists / lazy dropdown data, missing S3 media keys). Exact match on the `endpoint` argument.
 * POST/PUT/PATCH/DELETE are unaffected unless they pass explicit `silent` in options.
 */
export const GET_ENDPOINT_PATHS_WITHOUT_ERROR_TOAST = new Set<string>([
  API_ROUTES.ATTACHMENTS.GET_FILE_URL,
  API_ROUTES.HEALTH.CHECK,
  API_ROUTES.SETTINGS.CONFIGURATION.LIST,
  API_ROUTES.SETTINGS.PERMISSION.ROLE.LIST,
  API_ROUTES.SETTINGS.PERMISSION.USER.LIST,
  API_ROUTES.SETTINGS.PERMISSION.USER_PERMISSION.LIST,
  API_ROUTES.EMPLOYEE.LIST,
  API_ROUTES.ASSET.LIST,
  API_ROUTES.VEHICLE.LIST,
  API_ROUTES.VEHICLE.GET_LINKED_USER_VEHICLE_DETAIL,
  API_ROUTES.PETRO_CARD.LIST,
  API_ROUTES.SITE.COMPANY.LIST,
  API_ROUTES.SITE.CONTRACTOR.LIST,
  API_ROUTES.SITE.VENDOR.LIST,
  API_ROUTES.SITE.VENDOR.ASSIGNABLE_SITES,
  API_ROUTES.NOTIFICATION.LIST,
]);

/** Every careers-portal (candidate) endpoint starts with this. */
export const CANDIDATE_API_PREFIX = 'career/';

export const SKIP_AUTH_ENDPOINTS = [
  API_ROUTES.AUTH.LOGIN,
  API_ROUTES.AUTH.FORGOT_PASSWORD,
  API_ROUTES.AUTH.RESET_PASSWORD,
  API_ROUTES.AUTH.REFRESH_TOKEN,
  'assets/public',
  'public/employees',
  // Careers portal: candidate calls carry the candidate token (CandidateAuthInterceptor).
  CANDIDATE_API_PREFIX,
  'public/careers',
] as const;
