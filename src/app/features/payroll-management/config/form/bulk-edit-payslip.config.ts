import { Validators } from '@angular/forms';
import { APP_CONFIG } from '@core/config';
import { DEFAULT_BUTTON_CONFIG } from '@shared/config';
import { ICONS } from '@shared/constants';
import {
  ECalendarView,
  EButtonActionType,
  EButtonSeverity,
  EButtonVariant,
  EDataType,
  EFieldSize,
  EInputNumberMode,
  IButtonConfig,
  IFormConfig,
  IFormInputFieldsConfig,
  IInputFieldsConfig,
} from '@shared/types';
import { getPayslipCutoffMaxDate } from '@shared/utility';
import {
  IBulkEditPayslipFilterOption,
  IBulkEditPayslipMonthFormDto,
  IBulkEditPayslipRatesFormDto,
  IBulkEditPayslipUIFormDto,
  IEditPayslipField,
  TBulkEditPayslipSplitPart,
  TEditPayslipAmountKey,
} from '@features/payroll-management/types/payroll.interface';

const amountCell = (label: string): Partial<IInputFieldsConfig> => ({
  fieldType: EDataType.NUMBER,
  label,
  numberConfig: {
    mode: EInputNumberMode.Currency,
    currency: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
    minimumBoundaryValue: 0,
    maximumFractionDigits: 2,
  },
});

/**
 * Bulk edit form: one form-array row per draft payslip, one control per salary component.
 * The page draws its own spreadsheet over it (sticky header and employee column, totals row).
 */
export function buildBulkEditPayslipFormConfig(
  columns: IEditPayslipField[]
): IFormConfig<IBulkEditPayslipUIFormDto> {
  const fields = {
    items: {
      fieldType: EDataType.LINE_ITEMS,
      id: 'payslip-bulk-edit-items',
      fieldName: 'items',
      label: 'Payslips',
      lineItemsConfig: {
        fields: Object.fromEntries(
          columns.map(column => [column.key, amountCell(column.label)])
        ),
      },
    },
    remarks: {
      fieldType: EDataType.TEXT_AREA,
      id: 'payslip-bulk-edit-remarks',
      fieldName: 'remarks',
      label: 'Reason for change',
      placeholder: 'e.g. Arrears for September, attendance corrected',
    },
  } as IFormInputFieldsConfig<IBulkEditPayslipUIFormDto>;

  return { fields };
}

/** Every payslip of a month in one call (a company has far fewer employees). */
export const BULK_EDIT_PAYSLIP_PAGE_SIZE = 1000;

/** Deductions the sheet works out from the rates (unless typed by hand). */
export const BULK_EDIT_PAYSLIP_DEDUCTION_KEYS: TEditPayslipAmountKey[] = [
  'employeePf',
  'esic',
];

/** Earnings the salary split shares out (conveyance / medical stay as they are). */
export const BULK_EDIT_PAYSLIP_SPLIT_KEYS: TEditPayslipAmountKey[] = [
  'basicProrated',
  'hraProrated',
  'specialAllowanceProrated',
];

export const BULK_EDIT_PAYSLIP_FILTERS: IBulkEditPayslipFilterOption[] = [
  { value: 'all', label: 'All' },
  { value: 'changed', label: 'Unsaved changes' },
  { value: 'edited', label: 'Edited before' },
  { value: 'differs', label: 'Differs from rules' },
];

/** Month picker of the bulk edit page (same range as the payslip list filter). */
export const BULK_EDIT_PAYSLIP_MONTH_FORM_CONFIG: IFormConfig<IBulkEditPayslipMonthFormDto> =
  {
    fields: {
      monthYear: {
        fieldType: EDataType.DATE,
        id: 'bulk-edit-month',
        fieldName: 'monthYear',
        label: 'Month',
        dateConfig: {
          dateFormat: APP_CONFIG.DATE_FORMATS.DEFAULT_CALENDAR_MONTH_YEAR,
          maxDate: getPayslipCutoffMaxDate(),
          calendarView: ECalendarView.Month,
          touchUI: false,
        },
      },
    } as IFormInputFieldsConfig<IBulkEditPayslipMonthFormDto>,
  };

// The popover draws its own row labels (for = id); the inputs stay compact on the right.
const rateField = (id: string): Partial<IInputFieldsConfig> => ({
  fieldType: EDataType.NUMBER,
  id: `bulk-edit-${id}`,
  fieldName: id,
  label: '',
  showStandardLabel: true,
  haveFullWidth: true,
  fieldSize: EFieldSize.Small,
  numberConfig: {
    mode: EInputNumberMode.Decimal,
    suffix: ' %',
    minimumBoundaryValue: 0,
    maximumBoundaryValue: 100,
    maximumFractionDigits: 2,
  },
  validators: [Validators.required, Validators.min(0), Validators.max(100)],
});

/** Form key of one share of one salary split slab, e.g. split0_basicPercent. */
export const bulkEditSplitKey = (
  slab: number,
  part: TBulkEditPayslipSplitPart
): string => `split${slab}_${part}`;

export const BULK_EDIT_PAYSLIP_SPLIT_PARTS: {
  part: TBulkEditPayslipSplitPart;
  label: string;
}[] = [
  { part: 'basicPercent', label: 'Basic' },
  { part: 'hraPercent', label: 'HRA' },
  { part: 'specialAllowancePercent', label: 'Special' },
];

/**
 * Rates popover: salary split (Basic / HRA / Special per slab) and PF / ESIC, prefilled from the
 * rules and common to every row.
 */
export function buildBulkEditPayslipRatesFormConfig(
  slabCount: number
): IFormConfig<IBulkEditPayslipRatesFormDto> {
  const split = Array.from({ length: slabCount }, (_, slab) =>
    BULK_EDIT_PAYSLIP_SPLIT_PARTS.map(({ part }) => {
      const key = bulkEditSplitKey(slab, part);
      return [key, rateField(key)] as const;
    })
  ).flat();
  return {
    fields: {
      ...Object.fromEntries(split),
      pfRate: rateField('pfRate'),
      pfWageCeiling: {
        fieldType: EDataType.NUMBER,
        id: 'bulk-edit-pfWageCeiling',
        fieldName: 'pfWageCeiling',
        label: '',
        showStandardLabel: true,
        haveFullWidth: true,
        fieldSize: EFieldSize.Small,
        numberConfig: {
          mode: EInputNumberMode.Currency,
          currency: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
          minimumBoundaryValue: 0,
          maximumFractionDigits: 0,
        },
        validators: [Validators.required, Validators.min(0)],
      },
      esicRate: rateField('esicRate'),
    } as IFormInputFieldsConfig<IBulkEditPayslipRatesFormDto>,
  };
}

export const BULK_EDIT_PAYSLIP_SAVE_BUTTON: Partial<IButtonConfig> = {
  ...DEFAULT_BUTTON_CONFIG,
  id: EButtonActionType.SUBMIT,
  label: 'Save changes',
  icon: ICONS.ACTIONS.CHECK,
  severity: EButtonSeverity.PRIMARY,
};

export const BULK_EDIT_PAYSLIP_DISCARD_BUTTON: Partial<IButtonConfig> = {
  ...DEFAULT_BUTTON_CONFIG,
  id: EButtonActionType.RESET,
  label: 'Discard',
  icon: ICONS.COMMON.UNDO,
  variant: EButtonVariant.TEXT,
};
