import type { IDocAmountSegment } from '@features/site-management/doc-management/shared/types/doc-amount.interface';
import { EDocAmountTone } from '@features/site-management/doc-management/shared/types/doc-amount.types';
import { DocReferenceHierarchy } from '@features/site-management/doc-management/shared/utils/doc-reference-hierarchy.builder';
import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';
import type { IPoBreakdownRecord } from '@features/site-management/project-management/types/po-breakdown.interface';
import { APP_CONFIG } from '@core/config';
import { EDataType } from '@shared/types';
import {
  BILL_AMOUNT_TOLERANCE,
  BILL_STAGE_META,
} from '../constants/bill.constants';
import { EBillStage } from '../types/bill.enum';
import type { IBillRow } from '../types/bill.interface';

const isStatus = (status: string | null | undefined, value: string): boolean =>
  (status ?? '').trim().toUpperCase() === value;

export const isRejected = (status: string | null | undefined): boolean =>
  isStatus(status, 'REJECTED');

export const isApproved = (status: string | null | undefined): boolean =>
  isStatus(status, 'APPROVED');

export const isDue = (amount: number): boolean =>
  amount > BILL_AMOUNT_TOLERANCE;

export function stageFields(
  stage: EBillStage,
  side: EDocContext
): Pick<
  IBillRow,
  'stage' | 'stageGroup' | 'stageLabel' | 'stageSeverity' | 'stageHint'
> {
  const meta = BILL_STAGE_META[stage];
  return {
    stage,
    stageGroup: meta.group,
    stageLabel:
      side === EDocContext.PURCHASE ? meta.purchaseLabel : meta.salesLabel,
    stageSeverity: meta.severity,
    stageHint: null,
  };
}

const percentSuffix = (percentage: number | null): string | undefined =>
  percentage === null ? undefined : `(${percentage}%)`;

/** Taxable, GST and total of the PO: the same lines as the PO list. */
export function poAmountSegments(po: IPoBreakdownRecord): IDocAmountSegment[] {
  return [
    {
      dataType: EDataType.CURRENCY,
      label: 'Taxable',
      value: po.taxableAmount,
      tone: EDocAmountTone.TAXABLE,
    },
    {
      dataType: EDataType.CURRENCY,
      label: 'GST',
      value: po.gstAmount,
      tone: EDocAmountTone.GST,
      suffix: percentSuffix(po.gstPercentage),
    },
    {
      dataType: EDataType.CURRENCY,
      label: 'Total',
      value: po.totalAmount,
      tone: EDocAmountTone.TOTAL,
    },
  ];
}

export function buildSearchText(parts: (string | null | undefined)[]): string {
  return parts
    .filter((part): part is string => !!part)
    .join(' ')
    .toLowerCase();
}

/** The row's document chain, and where it belongs (project, client, party) for the overview column. */
export function billChains(
  po: IPoBreakdownRecord,
  docs: {
    advanceNumber?: string | null;
    jmcNumber: string | null | undefined;
    reportNumber?: string | null;
    invoiceNumber?: string | null;
  }
): Pick<IBillRow, 'documentReferenceHierarchy' | 'docWorkspaceContext'> {
  return {
    documentReferenceHierarchy: DocReferenceHierarchy.forBill({
      poNumber: po.poNumber,
      ...docs,
    }),
    docWorkspaceContext: {
      projectName: po.projectName ?? '—',
      siteLocationSubtitle: po.projectLocation ?? '',
      companyName: po.projectCompany ?? undefined,
      partyName: po.partyName ?? undefined,
    },
  };
}

export const formatBillMoney = (amount: number): string =>
  new Intl.NumberFormat(APP_CONFIG.NUMBER_FORMATS.LOCALE, {
    style: 'currency',
    currency: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
    maximumFractionDigits: 2,
  }).format(amount);

/** PO value not invoiced yet: PO total less its numbered, non-rejected invoices (the PO ceiling). */
export function poValueLeft(po: IPoBreakdownRecord): number {
  const invoiced = po.jmcs.reduce((sum, jmc) => {
    const { invoice } = jmc;
    return invoice?.invoiceNumber && !isRejected(invoice.status)
      ? sum + invoice.totalAmount
      : sum;
  }, 0);
  return po.totalAmount - invoiced;
}
