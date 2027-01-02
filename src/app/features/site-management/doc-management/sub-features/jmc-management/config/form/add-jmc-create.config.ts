/**
 * "Add JMC" footer of another form's dropdown. Not in the config barrel: it imports a component.
 */
import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import { buildAddDocCreateSpec } from '@features/site-management/doc-management/shared/config/add-doc-drawer.config';
import type { IAddDocDrawerData } from '@features/site-management/doc-management/shared/types/add-doc-drawer.interface';
import { AddJmcComponent } from '../../components/add-jmc/add-jmc.component';
import { IDropdownCreateSpec } from '@shared/types';

export function buildAddJmcCreateSpec(
  drawerData: Omit<IAddDocDrawerData, 'fromDropdown'>
): IDropdownCreateSpec {
  return buildAddDocCreateSpec('JMC', {
    component: AddJmcComponent,
    permission: APP_PERMISSION.JMC_DOC.ADD,
    componentInputs: { ...drawerData },
  });
}
