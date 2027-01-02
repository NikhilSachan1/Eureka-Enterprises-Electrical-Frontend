import { inject } from '@angular/core';
import type {
  IAddDocDrawer,
  IAddDocDrawerData,
} from '@features/site-management/doc-management/shared/types/add-doc-drawer.interface';
import { DRAWER_DATA } from '@shared/constants/drawer.constants';
import { DrawerService } from '@shared/services/drawer.service';

/** For an add form that also opens in a drawer, from another form's dropdown. Injection context only. */
export function injectAddDocDrawer(): IAddDocDrawer {
  const drawerService = inject(DrawerService);
  const data = inject<IAddDocDrawerData | null>(DRAWER_DATA, {
    optional: true,
  });
  const close = (): void => drawerService.hideDrawer();

  return {
    isOpen: !!data?.fromDropdown,
    docContext: data?.docContext,
    projectName: data?.projectName,
    close,
    finish: (documentId): void => {
      if (documentId) {
        data?.onCreated?.(documentId);
      }
      close();
    },
  };
}
