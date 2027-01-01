import { EDataType, IDataTableHeaderConfig } from '@shared/types';

/** Money and number columns sit on the right unless the column sets its own `align`. */
export function isDataTableColumnRightAligned(
  column: Partial<IDataTableHeaderConfig>
): boolean {
  if (column.align) {
    return column.align === 'right';
  }
  return (
    column.bodyTemplate === EDataType.CURRENCY ||
    column.bodyTemplate === EDataType.NUMBER
  );
}
