/**
 * "Add Book Payment" footer of another form's dropdown. Not in the config barrel: it imports a component.
 */
import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import { buildAddDocCreateSpec } from '@features/site-management/doc-management/shared/config/add-doc-drawer.config';
import type { IAddDocDrawerData } from '@features/site-management/doc-management/shared/types/add-doc-drawer.interface';
import { AddBookPaymentComponent } from '../../components/add-book-payment/add-book-payment.component';
import { IDropdownCreateSpec } from '@shared/types';

export function buildAddBookPaymentCreateSpec(
  drawerData: Omit<IAddDocDrawerData, 'fromDropdown'>
): IDropdownCreateSpec {
  return buildAddDocCreateSpec('Book Payment', {
    component: AddBookPaymentComponent,
    permission: APP_PERMISSION.BOOK_PAYMENT_DOC.ADD,
    componentInputs: { ...drawerData },
    subtitle:
      'The booking is saved first, then its invoice is picked in this form',
  });
}
