/**
 * Route constants used throughout the application
 */

export const ROUTE_BASE_PATHS = {
  STARTUP_ERROR: 'startup-error',
  /** Public pages (no auth) — e.g. `/public/asset/:id` */
  PUBLIC: 'public',
  AUTH: 'auth',
  EMPLOYEE: 'employee',
  ATTENDANCE: 'attendance',
  EXPENSE: 'expense',
  FUEL: 'fuel',
  LEAVE: 'leave',
  CALENDAR: 'calendar',
  ASSET: 'asset',
  VEHICLE: 'vehicle',
  VEHICLE_SERVICE: 'service',
  VEHICLE_READING: 'reading',
  PAYROLL: 'payroll',
  PAYMENT_HUB: 'payment-hub',
  DASHBOARD: 'dashboard',
  PREFERENCES: 'preferences',
  PETRO_CARD: 'petro-card',
  PETRO_CARD_WALLET: 'petro-card-wallet',
  TRANSPORT: 'transport',
  ANNOUNCEMENT: 'announcement',
  COMPANY_POLICY: 'company-policy',
  RESIGNATION: 'resignation',
  FINAL_SETTLEMENT: 'final-settlement',
  MY_FILES: 'my-files',
  COMPANY_BANK_ACCOUNT: 'company-bank-account',
  /** Careers portal for job seekers, outside the employee app. */
  CAREER: {
    BASE: 'career',
    AUTH: 'auth',
    JOBS: 'jobs',
  },
  RECRUITMENT: {
    BASE: 'recruitment',
    JOB_OPENING: 'job-openings',
    JOB_APPLICATION: 'applications',
    MCQ_QUESTION: 'mcq-questions',
  },
  SITE: {
    BASE: 'project',
    COMPANY: 'company',
    CONTRACTOR: 'contractor',
    VENDOR: 'vendor',
    PROJECT: 'project',
    /** Contractor / vendor ledgers, under Project Management (`/project/ledger/…`). */
    LEDGER: 'ledger',
    /** Profit of the whole company (`/project/company-profitability`). */
    COMPANY_PROFITABILITY: 'company-profitability',
    DSR: 'dsr',
    DOC: 'doc',
  },
  SETTINGS: {
    BASE: 'settings',
    PERMISSION: {
      BASE: 'permission',
      SYSTEM: 'system',
      USER: 'user',
      ROLE: 'role',
      ROLE_PERMISSION: 'role-permission',
      USER_PERMISSION: 'user-permission',
    },
    CONFIGURATION: {
      BASE: 'configuration',
    },
    CRON: {
      BASE: 'cron',
    },
    DELEGATION: {
      BASE: 'delegation',
    },
    DATA_SYNC: {
      BASE: 'data-sync',
    },
  },
} as const;

export const ROUTES = {
  CENTRALIZED_PAYMENT: {
    OUTSTANDING_BALANCES: 'outstanding-balance',
    PAYMENT_SHEETS: 'payment-sheets',
    PAYMENT_SHEET_DETAIL: ':paymentSheetId',
  },
  AUTH: {
    LOGIN: 'login',
    FORGOT_PASSWORD: 'forgot-password',
    RESET_PASSWORD: 'reset-password',
  },

  EMPLOYEE: {
    LIST: `list`,
    ADD: `add`,
    EDIT: `edit`,
    MY_PROFILE: 'my-profile',
    MY_ID_CARD: 'my-id-card',
    NON_EMPLOYEE: 'non-employee',
  },

  NON_EMPLOYEE: {
    ADD: 'add',
    EDIT: 'edit',
  },

  ATTENDANCE: {
    LIST: `list`,
    APPLY: `apply`,
    FORCE: `force`,
    REGISTER: `register`,
  },

  EXPENSE: {
    LEDGER: `ledger`,
    FORCE: `force`,
    ADD: `add`,
    EDIT: `edit`,
    REIMBURSE: `reimburse`,
  },

  FUEL: {
    LEDGER: `ledger`,
    FORCE: `force`,
    ADD: `add`,
    REIMBURSEMENT: `reimbursement`,
    EDIT: `edit`,
  },

  LEAVE: {
    APPLY: `apply`,
    LIST: `list`,
    FORCE: `force`,
    LEDGER: `ledger`,
  },

  SITE: {
    DOC: {
      LIST: `list`,
      ADD: `add`,
      EDIT: `edit`,
    },
    CONTRACTOR: {
      LIST: `list`,
      ADD: `add`,
      EDIT: `edit`,
    },
    VENDOR: {
      LIST: `list`,
      ADD: `add`,
      EDIT: `edit`,
    },
    COMPANY: {
      LIST: `list`,
      ADD: `add`,
      EDIT: `edit`,
    },
    PROJECT: {
      LIST: `list`,
      ADD: `add`,
      EDIT: `edit`,
      WORKFORCE_ALLOCATION: `workforce-allocation`,
      ALLOCATION_HISTORY: `allocation-history`,
      /** Sub-tabs of the workspace allocation history. */
      ALLOCATION_HISTORY_TAB: {
        ENTRIES: `entries`,
        EMPLOYEE_WISE: `employee-wise`,
        PROJECT_WISE: `project-wise`,
      },
      WORKSPACE: `workspace`,
      /** Workspace tab: the picked project, its document status, activity and people. */
      OVERVIEW: `overview`,
      PROFITABILITY: `profitability`,
      CONTRACTOR_DOC: `contractor-doc`,
      VENDOR_DOC: `vendor-doc`,
      GST_SUMMARY: `gst-summary`,
      TDS_SUMMARY: `tds-summary`,
      DAILY_PROGRESS: `daily-progress`,
      /** Sub-tabs of the workspace daily progress (DSR). */
      DAILY_PROGRESS_TAB: {
        ENTRIES: `entries`,
        PROJECT_WISE: `project-wise`,
      },
      WORKSPACE_DOC: {
        /** PO tracker: one row per JMC (PO → JMC → report → invoice → payment) with its next step. */
        PO_TRACKER: `po-tracker`,
        PO: `po`,
        ADVANCE_PAYMENT: `advance-payment`,
        JMC: `jmc`,
        INVOICE: `invoice`,
        REPORT: `report`,
        PAYMENT_REQUEST: `payment-request`,
        BOOK_PAYMENT: `book-payment`,
        BANK_TRANSFER: `bank-transfer`,
        /** Money that will not come back (today: vendor advance balances). */
        LOSS: `loss`,
      },
    },
    DSR: {
      LIST: `list`,
      ADD: `add`,
      EDIT: `edit`,
    },
  },

  CALENDAR: {
    LIST: `list`,
    ADD: `add`,
    EDIT: `edit`,
  },

  ASSET: {
    LIST: `list`,
    ADD: `add`,
    EDIT: `edit`,
    EVENT_HISTORY: `event-history`,
  },

  CARD: {
    LIST: `list`,
    ADD: `add`,
    EDIT: `edit`,
    RECHARGE_HISTORY: `recharge-history`,
    ADD_RECHARGE: `add-recharge`,
  },

  VEHICLE: {
    LIST: `list`,
    ADD: `add`,
    EDIT: `edit`,
    EVENT_HISTORY: `event-history`,
  },

  VEHICLE_SERVICE: {
    LIST: `list`,
    ADD: `add`,
    EDIT: `edit`,
  },
  VEHICLE_READING: {
    LIST: `list`,
    ADD: `add`,
    EDIT: `edit`,
    FORCE: `force`,
  },
  ANNOUNCEMENT: {
    LIST: `list`,
    ADD: `add`,
    EDIT: `edit`,
    SHOW: `show`,
  },

  RESIGNATION: {
    LIST: `list`,
    /** The signed-in employee's own resignation. */
    MINE: `mine`,
  },

  FINAL_SETTLEMENT: {
    LIST: `list`,
    /** One settlement, step by step. */
    VIEW: `view`,
  },

  COMPANY_POLICY: {
    VIEW: `view`,
    MANAGE: `manage`,
    ADD: `add`,
    EDIT: `edit`,
  },

  MY_FILES: {
    LIST: `list`,
  },

  CAREER: {
    AUTH: {
      LOGIN: 'login',
      SIGNUP: 'signup',
      VERIFY_EMAIL: 'verify-email',
      FORGOT_PASSWORD: 'forgot-password',
      RESET_PASSWORD: 'reset-password',
    },
    APPLY: 'apply',
    PROFILE: 'profile',
    APPLICATIONS: 'applications',
    TESTS: 'tests',
    OFFERS: 'offers',
    POLICIES: 'policies',
  },

  RECRUITMENT: {
    JOB_OPENING: {
      LIST: `list`,
      ADD: `add`,
      EDIT: `edit`,
    },
    JOB_APPLICATION: {
      LIST: `list`,
      VIEW: `view`,
      OFFER: `offer`,
    },
    MCQ_QUESTION: {
      LIST: `list`,
      ADD: `add`,
      EDIT: `edit`,
      IMPORT: `import`,
    },
  },

  PAYROLL: {
    PAYSLIP: `payslip`,
    PAYSLIP_BULK_EDIT: `bulk-edit`,
    INCREMENT: `increment`,
    MONTHLY_REPORT: `monthly-report`,
    STRUCTURE: `structure`,
    FOOD_ALLOWANCE: `food-allowance`,
    RULES: `rules`,
    RULES_NEW: `new`,
    RULES_EDIT: `edit`,
  },
  PETRO_CARD: {
    LIST: `list`,
    ADD: `add`,
    EDIT: `edit`,
  },

  PETRO_CARD_WALLET: {
    LIST: `list`,
  },

  COMPANY_BANK_ACCOUNT: {
    LIST: `list`,
    ADD: `add`,
    EDIT: `edit`,
  },

  LEDGER: {
    CONTRACTOR: `contractor`,
    VENDOR: `vendor`,
    /** TDS ledger, with its contractor / vendor tabs (CONTRACTOR / VENDOR) under it. */
    TDS: `tds`,
    /** Ledger tabs, under contractor / vendor. */
    INVOICES: `invoices`,
    STATEMENT: `statement`,
  },

  SETTINGS: {
    PERMISSION: {
      SYSTEM: {
        LIST: `list`,
        ADD: `add`,
        EDIT: `edit`,
      },
      USER: {
        LIST: `list`,
        ADD: `add`,
        EDIT: `edit`,
      },
      ROLE: {
        LIST: `list`,
        ADD: `add`,
        EDIT: `edit`,
      },
      ROLE_PERMISSION: {
        SET_PERMISSIONS: `set-permissions`,
      },
      USER_PERMISSION: {
        SET_PERMISSIONS: `set-permissions`,
      },
    },
    CONFIGURATION: {
      LIST: `list`,
      ADD: `add`,
      EDIT: `edit`,
    },
    CRON: {
      LIST: `list`,
    },
    DELEGATION: {
      LIST: `list`,
    },
    DATA_SYNC: {
      PROD_TO_UAT: `prod-to-uat`,
    },
  },
} as const;
