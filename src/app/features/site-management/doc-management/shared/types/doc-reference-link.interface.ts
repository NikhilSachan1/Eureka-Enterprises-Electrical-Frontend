import type { Params } from '@angular/router';
import type { IDocReferenceHierarchyNode } from './doc-reference.interface';

/** Where a document of a reference chain opens: its tab, searched for its number. */
export interface IDocReferenceLink {
  commands: string[];
  queryParams: Params;
}

/** One step of the chain as shown: the document, and where it opens (null: not a link). */
export interface IDocReferenceStep {
  node: IDocReferenceHierarchyNode;
  link: IDocReferenceLink | null;
}
