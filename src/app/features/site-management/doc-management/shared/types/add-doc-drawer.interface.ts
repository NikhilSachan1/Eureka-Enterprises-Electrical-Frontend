import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';

/** DRAWER_DATA of an add form opened from another form's dropdown ("Add …" footer). */
export interface IAddDocDrawerData {
  fromDropdown: true;
  docContext: EDocContext;
  projectName?: string;
  /** The form that opened the drawer reloads its list and picks this document. */
  onCreated?: (documentId: string) => void;
}

/** An add form's own side of that drawer; `isOpen` is false when the form is in a dialog. */
export interface IAddDocDrawer {
  isOpen: boolean;
  docContext: EDocContext | undefined;
  projectName: string | undefined;
  close: () => void;
  /** Hands the saved document to the form below and closes the drawer. */
  finish: (documentId: string | null | undefined) => void;
}
