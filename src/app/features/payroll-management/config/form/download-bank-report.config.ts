import { Validators } from '@angular/forms';
import { APP_CONFIG } from '@core/config';
import { FinancialYearService } from '@core/services/financial-year.service';
import { IPayrollBankReportFormDto } from '@features/payroll-management/types/payroll.dto';
import {
  ECalendarView,
  EDataType,
  IFormConfig,
  IFormInputFieldsConfig,
} from '@shared/types';
import { getPayslipCutoffMaxDate } from '@shared/utility';
import { CONFIGURATION_KEYS, MODULE_NAMES } from '@shared/constants';

const DOWNLOAD_BANK_REPORT_FORM_FIELDS_CONFIG: IFormInputFieldsConfig<IPayrollBankReportFormDto> =
  {
    monthYear: {
      fieldType: EDataType.DATE,
      id: 'monthYear',
      fieldName: 'monthYear',
      label: 'Month',
      dateConfig: {
        dateFormat: APP_CONFIG.DATE_FORMATS.DEFAULT_CALENDAR_MONTH_YEAR,
        minDate: new FinancialYearService().getFinancialYearStartDate(),
        maxDate: getPayslipCutoffMaxDate(),
        calendarView: ECalendarView.Month,
        touchUI: false,
      },
      validators: [Validators.required],
    },
    account: {
      fieldType: EDataType.SELECT,
      id: 'account',
      fieldName: 'account',
      label: 'Salary paid from',
      selectConfig: {
        dynamicDropdown: {
          moduleName: MODULE_NAMES.COMPANY_BANK_ACCOUNT,
          dropdownName:
            CONFIGURATION_KEYS.COMPANY_BANK_ACCOUNT.COMPANY_BANK_ACCOUNT_LIST,
        },
      },
      validators: [Validators.required],
    },
  };

export const DOWNLOAD_BANK_REPORT_FORM_CONFIG: IFormConfig<IPayrollBankReportFormDto> =
  {
    fields: DOWNLOAD_BANK_REPORT_FORM_FIELDS_CONFIG,
  };
