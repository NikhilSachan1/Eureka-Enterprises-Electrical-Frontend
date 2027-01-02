/**
 * "Add PO" footer of another form's PO dropdown. Not in the config barrel: it imports a component.
 */
import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import { buildAddDocCreateSpec } from '@features/site-management/doc-management/shared/config/add-doc-drawer.config';
import { IDropdownCreateSpec } from '@shared/types';
import { AddPoComponent } from '../../components/add-po/add-po.component';
import { IAddPoDrawerData } from '../../types/po.interface';

export function buildAddPoCreateSpec(
  drawerData: Omit<IAddPoDrawerData, 'fromDropdown'>
): IDropdownCreateSpec {
  return {
    ...buildAddDocCreateSpec('PO', {
      component: AddPoComponent,
      permission: APP_PERMISSION.PO_DOC.ADD,
      componentInputs: { ...drawerData },
    }),
    parentRequiredReason: 'Select the project first',
  };
}
