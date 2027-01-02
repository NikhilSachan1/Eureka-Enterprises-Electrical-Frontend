/**
 * "Add Invoice" footer of another form's dropdown. Not in the config barrel: it imports a component.
 */
import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import { buildAddDocCreateSpec } from '@features/site-management/doc-management/shared/config/add-doc-drawer.config';
import type { IAddDocDrawerData } from '@features/site-management/doc-management/shared/types/add-doc-drawer.interface';
import { AddInvoiceComponent } from '../../components/add-invoice/add-invoice.component';
import { IDropdownCreateSpec } from '@shared/types';

export function buildAddInvoiceCreateSpec(
  drawerData: Omit<IAddDocDrawerData, 'fromDropdown'>
): IDropdownCreateSpec {
  return buildAddDocCreateSpec('Invoice', {
    component: AddInvoiceComponent,
    permission: APP_PERMISSION.INVOICE_DOC.ADD,
    componentInputs: { ...drawerData },
  });
}
