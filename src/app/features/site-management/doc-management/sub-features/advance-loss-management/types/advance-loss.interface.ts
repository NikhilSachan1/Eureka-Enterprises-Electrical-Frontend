import type { IDocWorkspaceContextView } from '@features/site-management/doc-management/shared/types/doc-workspace-context.interface';
import type { IDocReferenceHierarchyNode } from '@features/site-management/doc-management/shared/types/doc-reference.interface';
import type { IDocAmountSegment } from '@features/site-management/doc-management/shared/types/doc-amount.interface';
import { IAdvanceLossGetBaseResponseDto } from './advance-loss.dto';

/** What the approve / reject / delete dialogs need: the row passes only the id. */
export type IAdvanceLossRef = Pick<IAdvanceLossGetBaseResponseDto, 'id'>;

/** One row of the loss list. */
export interface IAdvanceLoss {
  id: string;
  docWorkspaceContext: IDocWorkspaceContextView;
  /** PO → Advance. */
  documentReferenceHierarchy: IDocReferenceHierarchyNode | null;
  lossDate: string | null;
  reason: string;
  amountSegments: IDocAmountSegment[];
  fileKeys: string[];
  approvalStatus: string;
  originalRawData: IAdvanceLossGetBaseResponseDto;
}
