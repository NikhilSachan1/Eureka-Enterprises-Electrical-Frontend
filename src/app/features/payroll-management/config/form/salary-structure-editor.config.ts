import { DEFAULT_NUMBER_INPUT_FIELD_CONFIG } from '@shared/config/input-field.config';
import { EDataType, IInputFieldsConfig } from '@shared/types';

/** Increment: % rise on the current gross; the new gross follows from it (and the other way). */
export const INCREMENT_PERCENT_FIELD_CONFIG = {
  ...DEFAULT_NUMBER_INPUT_FIELD_CONFIG,
  fieldType: EDataType.NUMBER,
  id: 'incrementPercent',
  fieldName: 'incrementPercent',
  label: 'Increment %',
  placeholder: '',
  numberConfig: {
    ...DEFAULT_NUMBER_INPUT_FIELD_CONFIG.numberConfig,
    suffix: ' %',
    minimumBoundaryValue: -100,
    maximumFractionDigits: 2,
  },
} as IInputFieldsConfig;
