/**
 * "Add PO" footer of the JMC form's PO dropdown: the PO opens in a drawer over the JMC dialog,
 * so the JMC being filled stays as it is. Not in the config barrel: it imports a component.
 */
import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import { AddPoComponent } from '@features/site-management/doc-management/sub-features/po-management/components/add-po/add-po.component';
import { IAddPoDrawerData } from '@features/site-management/doc-management/sub-features/po-management/types/po.interface';
import {
  EDropdownCreatePresentation,
  IDropdownCreateSpec,
} from '@shared/types';

export function buildAddJmcPoCreateSpec(
  drawerData: Omit<IAddPoDrawerData, 'fromDropdown'>
): IDropdownCreateSpec {
  return {
    component: AddPoComponent,
    presentation: EDropdownCreatePresentation.DRAWER,
    actionLabel: 'Add PO',
    header: 'Add PO',
    subtitle: 'The PO is saved first, then picked in this JMC',
    permission: APP_PERMISSION.PO_DOC.ADD,
    parentRequiredReason: 'Select the project first',
    componentInputs: { ...drawerData },
  };
}
