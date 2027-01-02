import { COMMON_ROW_ACTIONS } from '@shared/config';
import {
  EButtonActionType,
  EDataType,
  IDataTableConfig,
  IDataTableHeaderConfig,
  IEnhancedTableConfig,
  ITableActionConfig,
} from '@shared/types';
import {
  isNotRecordCreator,
  recordCreatorDisableReason,
} from '@shared/utility';
import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';
import { IBankTransferGetBaseResponseDto } from '../../types/bank-transfer.dto';
import { BANK_TRANSFER_REFUND_DISABLE_REASON } from '../../constants/bank-transfer-direction.constants';
import {
  isAdvanceRefundTransfer,
  isContractorAdvanceReceiptTransfer,
} from '../../utils/bank-transfer-direction.util';

export const createBankTransferTableHeadersConfig = (
  docContext: EDocContext
): Partial<IDataTableHeaderConfig>[] => {
  const isPurchase = docContext === EDocContext.PURCHASE;
  const isSales = docContext === EDocContext.SALES;

  return [
    {
      field: 'docWorkspaceContext',
      header: 'Workspace overview',
      bodyTemplate: EDataType.TEXT,
      customTemplateKey: 'docWorkspaceContext',
      showSort: false,
    },
    {
      field: 'documentReferenceHierarchy',
      header: 'Document reference',
      bodyTemplate: EDataType.TEXT,
      customTemplateKey: 'bankTransferDocumentReference',
      showSort: false,
    },
    {
      field: 'paymentTypeLabel',
      header: 'Payment type',
      bodyTemplate: EDataType.STATUS,
      statusConfig: { rounded: true },
      showSort: false,
    },
    {
      field: 'transferDate',
      header: isSales ? 'Received Date' : 'Transfer Date',
      bodyTemplate: EDataType.DATE,
      dataType: EDataType.DATE,
      serverSideFilterAndSortConfig: { sortField: 'transferDate' },
    },
    {
      field: 'utrNumber',
      header: 'UTR / Ref.',
      bodyTemplate: EDataType.TEXT,
      showSort: false,
    },
    {
      // Coloured by direction: red = debit (paid out), green = credit (received).
      field: 'transferAmount',
      header: isPurchase ? 'Amount' : 'Amounts',
      bodyTemplate: EDataType.TEXT,
      customTemplateKey: 'bankTransferAmountBreakdown',
      showSort: false,
    },
    {
      field: 'transferProofAttachmentKeys',
      header: isSales ? 'Proof of receipt' : 'Proof of transfer',
      bodyTemplate: EDataType.ATTACHMENTS,
      showSort: false,
    },
    {
      field: 'paymentAdviceReferenceNumber',
      header: 'Payment Advice',
      bodyTemplate: EDataType.TEXT,
      showSort: false,
      showColumn: isPurchase,
    },
    {
      field: 'paymentAdvicePdfKeys',
      header: 'PA Attachment',
      bodyTemplate: EDataType.ATTACHMENTS,
      showSort: false,
      showColumn: isPurchase,
    },
  ];
};

const buildBankTransferTableRowActionsConfig = (
  docContext: EDocContext,
  loggedInUserId: string | undefined | null
): Partial<ITableActionConfig<IBankTransferGetBaseResponseDto>>[] => {
  const isPurchase = docContext === EDocContext.PURCHASE;
  const isSales = docContext === EDocContext.SALES;
  const entityLabel = isSales ? 'bank received' : 'bank transfer';
  const isLocked = (row: IBankTransferGetBaseResponseDto): boolean =>
    row.isLocked === true;
  const lockedReason = `This ${entityLabel} is locked. An admin must unlock it first.`;
  /** Creator check first, then the lock. */
  const editOrDeleteDisableReason = (
    row: IBankTransferGetBaseResponseDto
  ): string | undefined =>
    recordCreatorDisableReason(entityLabel, row.createdBy, loggedInUserId) ??
    (isLocked(row) ? lockedReason : undefined);
  /** A refund's amount closed the advance: it is deleted and recorded again, never edited. */
  const editDisableReason = (
    row: IBankTransferGetBaseResponseDto
  ): string | undefined =>
    isAdvanceRefundTransfer(row)
      ? BANK_TRANSFER_REFUND_DISABLE_REASON.edit
      : isContractorAdvanceReceiptTransfer(row)
        ? BANK_TRANSFER_REFUND_DISABLE_REASON.editReceipt
        : editOrDeleteDisableReason(row);

  return [
    {
      ...COMMON_ROW_ACTIONS.VIEW,
      tooltip: isSales
        ? 'View bank received details'
        : 'View bank transfer details',
      permission: [APP_PERMISSION.BANK_TRANSFER_DOC.VIEW_DETAIL],
    },
    {
      ...COMMON_ROW_ACTIONS.EDIT,
      tooltip: isSales ? 'Edit bank received' : 'Edit bank transfer',
      disableWhen: (row: IBankTransferGetBaseResponseDto) =>
        isAdvanceRefundTransfer(row) ||
        isContractorAdvanceReceiptTransfer(row) ||
        isNotRecordCreator(row.createdBy, loggedInUserId) ||
        isLocked(row),
      disableReason: editDisableReason,
      permission: [APP_PERMISSION.BANK_TRANSFER_DOC.EDIT],
    },
    {
      ...COMMON_ROW_ACTIONS.DELETE,
      tooltip: isSales ? 'Delete bank received' : 'Delete bank transfer',
      disableWhen: (row: IBankTransferGetBaseResponseDto) =>
        isNotRecordCreator(row.createdBy, loggedInUserId) || isLocked(row),
      disableReason: editOrDeleteDisableReason,
      permission: [APP_PERMISSION.BANK_TRANSFER_DOC.DELETE],
    },
    {
      id: EButtonActionType.UNLOCK,
      tooltip: isSales ? 'Unlock bank received' : 'Unlock bank transfer',
      hideWhen: (row: IBankTransferGetBaseResponseDto) => !isLocked(row),
      permission: [APP_PERMISSION.BANK_TRANSFER_DOC.LOCK],
    },
    {
      id: EButtonActionType.LOCK,
      tooltip: isSales ? 'Lock bank received' : 'Lock bank transfer',
      hideWhen: isLocked,
      permission: [APP_PERMISSION.BANK_TRANSFER_DOC.LOCK],
    },
    {
      id: EButtonActionType.SEND_EMAIL,
      tooltip: 'Mail Payment Advice',
      // A refund is money in: it has no payment advice.
      hideWhen: (row: IBankTransferGetBaseResponseDto) =>
        !isPurchase || isAdvanceRefundTransfer(row),
      permission: [APP_PERMISSION.BANK_TRANSFER_DOC.SEND_EMAIL],
    },
    {
      id: EButtonActionType.REGENERATE_ADVICE,
      tooltip: 'Regenerate Payment Advice',
      // Only vendor transfers carry an advice.
      hideWhen: (row: IBankTransferGetBaseResponseDto) =>
        !isPurchase || !row.paymentAdvice,
      permission: [APP_PERMISSION.BANK_TRANSFER_DOC.REGENERATE_ADVICE],
    },
  ];
};

export const getBankTransferTableConfig = (
  docContext: EDocContext,
  loggedInUserId: string | undefined | null
): IEnhancedTableConfig<IBankTransferGetBaseResponseDto> => {
  const isSales = docContext === EDocContext.SALES;

  return {
    tableConfig: {
      emptyMessage: isSales
        ? 'No bank received record found.'
        : 'No bank transfer record found.',
    } satisfies Partial<IDataTableConfig>,
    headers: createBankTransferTableHeadersConfig(docContext),
    rowActions: buildBankTransferTableRowActionsConfig(
      docContext,
      loggedInUserId
    ),
  };
};
