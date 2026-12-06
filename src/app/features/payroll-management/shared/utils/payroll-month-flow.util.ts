import {
  PAYROLL_FLOW_ACTION_ORDER,
  PAYROLL_FLOW_ACTIONS,
  PAYROLL_FLOW_NEXT_CANDIDATES,
} from '@features/payroll-management/config/payroll-month-flow.config';
import { PAYROLL_MESSAGES } from '@features/payroll-management/constants';
import { IPayrollMonthSummaryResponseDto } from '@features/payroll-management/types/payroll.dto';
import { EPayslipStatus } from '@features/payroll-management/types/payroll.enum';
import {
  IPayrollFlowAction,
  IPayrollFlowText,
  IPayrollFlowView,
  TPayrollFlowActionKey,
  TPayrollFlowActionState,
} from '@features/payroll-management/types/payroll.interface';
import { ICONS } from '@shared/constants';
import { IMetricGroup } from '@shared/types';
import { applyGroupMetricValueLoading } from '@shared/utility';

const TEXT = PAYROLL_MESSAGES.FLOW;

/** Fills `{name}` placeholders. */
function fill(
  template: string,
  values: Record<string, string | number>
): string {
  return Object.entries(values).reduce(
    (text, [name, value]) => text.replaceAll(`{${name}}`, String(value)),
    template
  );
}

const plural = (count: number, one: string, many: string): string =>
  count === 1 ? one : many;

/** Payslip counts of a month, drafts and generated ones together. */
function countsOf(summary: IPayrollMonthSummaryResponseDto): {
  drafts: number;
  approved: number;
  paid: number;
  cancelled: number;
  payslips: number;
  pending: number;
} {
  const count = (status: EPayslipStatus): number => summary.counts[status] ?? 0;
  const drafts = count(EPayslipStatus.DRAFT) + count(EPayslipStatus.GENERATED);
  const approved = count(EPayslipStatus.APPROVED);
  const paid = count(EPayslipStatus.PAID);
  return {
    drafts,
    approved,
    paid,
    cancelled: count(EPayslipStatus.CANCELLED),
    payslips: drafts + approved + paid,
    pending: summary.pendingUserIds.length,
  };
}

/**
 * The month as a timeline: generate → review → approve → pay. Every step is shown; the ones
 * that cannot be done yet are `waiting` (or `locked`), finished ones `done`, and the first
 * step that can be done is `next`. Steps the user has no permission for are left out.
 */
export function buildPayrollFlowView(
  summary: IPayrollMonthSummaryResponseDto,
  monthLabel: string,
  formatAmount: (value: number) => string,
  allowed: (permission: string[]) => boolean
): IPayrollFlowView {
  const { drafts, approved, paid, payslips, pending } = countsOf(summary);
  const editableDrafts = summary.counts[EPayslipStatus.DRAFT] ?? 0;

  const stateOf = (
    key: TPayrollFlowActionKey
  ): [TPayrollFlowActionState, number] => {
    if (key === 'generate') {
      if (!summary.monthOver) {
        return ['locked', 0];
      }
      if (pending > 0) {
        return ['ready', pending];
      }
      return payslips > 0 ? ['done', 0] : ['waiting', 0];
    }
    const open = { bulkEdit: editableDrafts, approve: drafts, pay: approved }[
      key
    ];
    if (open > 0) {
      return ['ready', open];
    }
    const finished =
      key === 'pay' ? payslips > 0 && paid === payslips : payslips > 0;
    return finished ? ['done', 0] : ['waiting', 0];
  };

  const actions = PAYROLL_FLOW_ACTION_ORDER.map((key): IPayrollFlowAction => {
    const config = PAYROLL_FLOW_ACTIONS[key];
    const [state, count] = stateOf(key);
    const texts: Record<TPayrollFlowActionState, IPayrollFlowText> = {
      next: config.ready,
      ready: config.ready,
      done: config.done,
      waiting: config.waiting,
      locked: config.locked ?? config.waiting,
    };
    const text = texts[state];
    const n = state === 'done' ? payslips : count;
    const values = {
      count,
      total: payslips,
      month: monthLabel,
      amount: formatAmount(summary.paidNet),
      payslips: plural(n, 'payslip', 'payslips'),
      drafts: plural(n, 'draft', 'drafts'),
    };
    return {
      key,
      index: 0,
      label: config.label,
      icon: config.icon,
      tone: config.tone,
      permission: config.permission,
      state,
      title: fill(text.title, values),
      hint: fill(text.hint, values),
      count,
    };
  })
    .filter(item => allowed(item.permission))
    .map((item, index) => ({ ...item, index }));

  const next = actions.find(
    item =>
      item.state === 'ready' && PAYROLL_FLOW_NEXT_CANDIDATES.includes(item.key)
  );
  if (next) {
    next.state = 'next';
  }

  return {
    actions,
    headline: headlineOf(summary, monthLabel, {
      pending,
      payslips,
      drafts,
      approved,
    }),
    allDone:
      summary.monthOver && payslips > 0 && pending === 0 && paid === payslips,
  };
}

function headlineOf(
  summary: IPayrollMonthSummaryResponseDto,
  month: string,
  n: { pending: number; payslips: number; drafts: number; approved: number }
): string {
  if (!summary.monthOver) {
    return fill(TEXT.LOCKED, { month });
  }
  if (n.payslips === 0) {
    return fill(TEXT.START, { month });
  }
  if (n.pending > 0) {
    return fill(TEXT.GENERATE_REST, { count: n.pending, month });
  }
  if (n.drafts > 0) {
    return fill(TEXT.APPROVE, { count: n.drafts });
  }
  if (n.approved > 0) {
    return fill(TEXT.PAY, { count: n.approved });
  }
  return fill(TEXT.ALL_DONE, { month });
}

/**
 * Metric cards of the month for the payslip screen. Status metrics filter the list to the
 * month and that status (`payrollStatus`; the month is added by the page).
 */
export function buildPayrollMonthMetricGroups(
  summary: IPayrollMonthSummaryResponseDto | null,
  monthLabel: string,
  formatAmount: (value: number) => string,
  loading: boolean
): IMetricGroup[] {
  const n = summary
    ? countsOf(summary)
    : {
        drafts: 0,
        approved: 0,
        paid: 0,
        cancelled: 0,
        payslips: 0,
        pending: 0,
      };

  const groups: IMetricGroup[] = [
    {
      id: 'payroll-month-total',
      title: monthLabel,
      icon: ICONS.PAYROLL.GENERATE,
      layout: 'kpi',
      metrics: [
        {
          label: 'Payslips',
          value: n.payslips,
          subtitle: `of ${n.payslips + n.pending} employees`,
          description: `Payslips of ${monthLabel} (cancelled ones not counted)`,
          filter: { payrollStatus: null },
        },
      ],
    },
    {
      id: 'payroll-month-status',
      title: 'Status',
      icon: 'pi pi-list-check',
      metrics: [
        {
          label: 'Draft',
          value: n.drafts,
          filter: { payrollStatus: EPayslipStatus.DRAFT },
        },
        {
          label: 'Approved',
          value: n.approved,
          filter: { payrollStatus: EPayslipStatus.APPROVED },
        },
        {
          label: 'Paid',
          value: n.paid,
          filter: { payrollStatus: EPayslipStatus.PAID },
        },
        {
          label: 'Cancelled',
          value: n.cancelled,
          filter: { payrollStatus: EPayslipStatus.CANCELLED },
        },
      ],
    },
    {
      id: 'payroll-month-attention',
      title: 'Needs attention',
      icon: 'pi pi-exclamation-triangle',
      metrics: [
        {
          label: 'Not generated',
          value: n.pending,
          icon: 'pi pi-user-minus',
          description: 'Eligible employees with no payslip for the month yet',
        },
        {
          label: 'Edited by hand',
          value: summary?.editedDrafts ?? 0,
          icon: ICONS.ACTIONS.PENCIL,
          description: 'Draft payslips whose amounts were changed by hand',
        },
      ],
    },
    {
      id: 'payroll-month-amount',
      title: 'Amount',
      icon: ICONS.PAYROLL.WALLET,
      metrics: [
        {
          label: 'Net payable',
          value: formatAmount(summary?.netPayable ?? 0),
          icon: ICONS.PAYROLL.WALLET,
          description:
            'Net pay of all payslips of the month (cancelled ones not counted)',
        },
        {
          label: 'Paid amount',
          value: formatAmount(summary?.paidNet ?? 0),
          icon: ICONS.PAYROLL.PAID,
          description: 'Net pay already marked paid',
        },
      ],
    },
  ];

  return applyGroupMetricValueLoading(groups, loading);
}
