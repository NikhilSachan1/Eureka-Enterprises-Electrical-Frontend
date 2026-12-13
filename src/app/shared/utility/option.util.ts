import { IOptionDropdown } from '@shared/types';

/** value → label lookup built from dropdown data, so each label is written once. */
export const toLabelMap = <T extends string>(
  options: IOptionDropdown[]
): Record<T, string> =>
  Object.fromEntries(
    options.map(({ label, value }) => [value, label])
  ) as Record<T, string>;
