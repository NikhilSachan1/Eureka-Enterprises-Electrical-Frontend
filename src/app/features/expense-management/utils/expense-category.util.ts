import { IOptionDropdown } from '@shared/types';
import { getMappedValueFromArrayOfObjects } from '@shared/utility';

/** The configured name; the words of the value for the entries the system adds itself. */
export const expenseCategoryLabel = (
  options: IOptionDropdown[],
  category: string
): string => {
  const label = getMappedValueFromArrayOfObjects(options, category);
  return label === category
    ? category.replace(/_/g, ' ').replace(/^\w/, char => char.toUpperCase())
    : label;
};
