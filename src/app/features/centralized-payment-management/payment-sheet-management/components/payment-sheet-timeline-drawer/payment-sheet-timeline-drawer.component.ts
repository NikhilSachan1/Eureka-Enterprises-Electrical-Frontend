import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DrawerDetailBase } from '@shared/base/drawer-detail.base';
import { ActivityTimelineComponent } from '@shared/components/activity-timeline/activity-timeline.component';
import { DRAWER_DATA } from '@shared/constants/drawer.constants';
import { ICONS } from '@shared/constants';
import { AppConfigurationService } from '@shared/services';
import {
  getMappedValueFromArrayOfObjects,
  transformDateFormat,
} from '@shared/utility';
import { APP_CONFIG } from '@core/config';
import { finalize } from 'rxjs';
import { PaymentSheetService } from '../../services/payment-sheet.service';
import {
  IPaymentSheetTimelineDrawerData,
  IPaymentSheetTimelineEventDetail,
  IPaymentSheetTimelineEventView,
  TPaymentSheetHistoryEntryView,
  TPaymentSheetStageLogView,
} from '../../types/payment-sheet-detail.interface';
import {
  EPaymentSheetHistoryAction,
  EPaymentSheetStage,
  EPaymentSheetStageLogAction,
  EPaymentSheetTimelineMode,
  EPaymentSheetWorkflowRole,
} from '../../types/payment-sheet.enum';
import { getPaymentSheetVerificationStageLabel } from '../../utils/payment-sheet-verification.util';

const ROLE_LABELS: Record<string, string> = {
  [EPaymentSheetWorkflowRole.OPERATION_MANAGER]: 'Operation Manager',
  [EPaymentSheetWorkflowRole.HR]: 'HR',
  [EPaymentSheetWorkflowRole.ADMIN]: 'Admin',
  [EPaymentSheetWorkflowRole.ACCOUNTS]: 'Accounts',
};

const REMOVED_ACTION_ALIASES = new Set(['REMOVED', 'ITEM_DELETED', 'DELETED']);

@Component({
  selector: 'app-payment-sheet-timeline-drawer',
  imports: [ActivityTimelineComponent],
  templateUrl: './payment-sheet-timeline-drawer.component.html',
  styleUrl: './payment-sheet-timeline-drawer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaymentSheetTimelineDrawerComponent extends DrawerDetailBase {
  protected readonly drawerData = inject(
    DRAWER_DATA
  ) as IPaymentSheetTimelineDrawerData;

  private readonly appConfigurationService = inject(AppConfigurationService);
  private readonly paymentSheetService = inject(PaymentSheetService);

  private readonly shouldFetchStageLogs =
    this.drawerData.mode === EPaymentSheetTimelineMode.WORKFLOW &&
    this.drawerData.stageLogs === undefined;

  protected readonly isDrawerLoading = this.drawerService.loading;

  protected readonly contextSheetNumber = signal(this.drawerData.sheetNumber);
  protected readonly contextSubtitle = signal(this.drawerData.contextSubtitle);
  protected readonly events = signal<IPaymentSheetTimelineEventView[]>([]);

  protected readonly emptyState = computed(() =>
    this.drawerData.mode === EPaymentSheetTimelineMode.WORKFLOW
      ? {
          title: 'No workflow steps yet',
          text: 'Stage transitions will appear here once the payment sheet moves forward.',
        }
      : {
          title: 'No activity yet',
          text: 'Actions on this beneficiary will appear here once recorded.',
        }
  );

  override onDrawerShow(): void {
    if (this.drawerData.mode === EPaymentSheetTimelineMode.WORKFLOW) {
      const { stageLogs } = this.drawerData;

      if (stageLogs !== undefined) {
        this.events.set(this.buildStageLogEvents(stageLogs));
        return;
      }

      this.setDrawerLoading(true);
      this.loadStageLogs();
      return;
    }

    this.events.set(this.buildItemHistoryEvents());
  }

  private loadStageLogs(): void {
    const { drawerData } = this;

    if (drawerData.mode !== EPaymentSheetTimelineMode.WORKFLOW) {
      return;
    }

    const { paymentSheetId } = drawerData;

    if (!paymentSheetId) {
      this.events.set([]);
      return;
    }

    this.setDrawerLoading(true);

    this.paymentSheetService
      .getPaymentSheetDetailById({ paymentSheetId })
      .pipe(
        finalize(() => this.setDrawerLoading(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: detail => {
          this.contextSheetNumber.set(detail.sheetNumber);
          this.contextSubtitle.set(
            detail.title?.trim() ? detail.title.trim() : '—'
          );
          this.events.set(this.buildStageLogEvents(detail.stageLogs));
        },
        error: error => {
          this.events.set([]);
          this.logger.error('Failed to load payment sheet workflow', error);
        },
      });
  }

  private buildStageLogEvents(
    stageLogs: TPaymentSheetStageLogView[] | undefined
  ): IPaymentSheetTimelineEventView[] {
    if (!stageLogs?.length) {
      return [];
    }

    return [...stageLogs]
      .sort(
        (left, right) =>
          new Date(right.createdAt).getTime() -
          new Date(left.createdAt).getTime()
      )
      .map(log => {
        const fromLabel = this.resolveStageLabel(log.fromStage);
        const toLabel = this.resolveStageLabel(log.toStage);
        const roleLabel = log.actedRole
          ? (ROLE_LABELS[log.actedRole] ?? log.actedRole.replaceAll('_', ' '))
          : undefined;
        const { icon, tone, title } = this.getStageLogPresentation(log.action, {
          fromStage: log.fromStage,
          toStage: log.toStage,
          toStageLabel: toLabel === '—' ? undefined : toLabel,
        });
        const details: IPaymentSheetTimelineEventDetail[] = [];

        if (log.fromStage && log.toStage) {
          details.push({
            icon: ICONS.COMMON.ARROW_RIGHT,
            label: 'Workflow movement',
            value: `${fromLabel} → ${toLabel}`,
          });
        } else if (log.fromStage) {
          details.push({
            icon: ICONS.COMMON.ARROW_LEFT,
            label: 'Previous stage',
            value: fromLabel,
          });
        } else if (log.toStage) {
          details.push({
            icon: ICONS.COMMON.ARROW_RIGHT,
            label: 'Next stage',
            value: toLabel,
          });
        }

        if (roleLabel) {
          details.push({
            icon: ICONS.COMMON.BRIEFCASE,
            label: 'Role',
            value: roleLabel,
          });
        }

        const remarks = this.resolveRemarks(log.remarks);

        if (remarks) {
          details.push({
            icon: ICONS.COMMON.MEGAPHONE,
            label: 'Remarks',
            value: remarks,
            variant: 'note',
          });
        }

        return this.createTimelineEvent({
          id: log.id,
          occurredAt: log.createdAt,
          title,
          details,
          icon,
          tone,
          performedBy: this.resolvePerformedByName(log.createdByUser),
        });
      });
  }

  private buildItemHistoryEvents(): IPaymentSheetTimelineEventView[] {
    if (this.drawerData.mode !== EPaymentSheetTimelineMode.ITEM_HISTORY) {
      return [];
    }

    const { itemId, history } = this.drawerData;

    if (!history?.length || !itemId) {
      return [];
    }

    return [...history]
      .filter(entry => entry.itemId === itemId)
      .sort(
        (left, right) =>
          new Date(right.createdAt).getTime() -
          new Date(left.createdAt).getTime()
      )
      .map(entry =>
        this.mapHistoryEntryToTimelineEvent(
          entry,
          this.resolveReviewStageLabel(entry.stage)
        )
      );
  }

  private mapHistoryEntryToTimelineEvent(
    entry: TPaymentSheetHistoryEntryView,
    stageLabel: string
  ): IPaymentSheetTimelineEventView {
    const reviewStageDetail: IPaymentSheetTimelineEventDetail = {
      icon: ICONS.COMMON.BRIEFCASE,
      label: 'Review stage',
      value: stageLabel,
    };
    const performedBy = this.resolvePerformedByName(entry.createdByUser);
    const action = this.normalizeHistoryAction(entry.action);

    switch (action) {
      case EPaymentSheetHistoryAction.ITEM_ADDED:
        return this.createTimelineEvent({
          id: entry.id,
          occurredAt: entry.createdAt,
          title: 'Added to sheet',
          icon: ICONS.COMMON.PLUS,
          tone: 'info',
          details: this.withRemarks(entry, [
            reviewStageDetail,
            {
              icon: ICONS.EXPENSE.MONEY,
              // Only an advance line is added at <= 0: it logs the balance, not a payable.
              label:
                (entry.newAmount ?? 0) > 0
                  ? 'Payable amount'
                  : 'Current balance',
              value: this.formatPaymentAmount(entry.newAmount),
              variant: 'emphasis',
            },
          ]),
          performedBy,
        });

      case EPaymentSheetHistoryAction.ITEM_REMOVED:
        return this.createTimelineEvent({
          id: entry.id,
          occurredAt: entry.createdAt,
          title: 'Removed from sheet',
          icon: ICONS.ACTIONS.TRASH,
          tone: 'removed',
          details: this.withRemarks(entry, [reviewStageDetail]),
          performedBy,
        });

      case EPaymentSheetHistoryAction.VERIFIED:
        return this.createTimelineEvent({
          id: entry.id,
          occurredAt: entry.createdAt,
          title: 'Verified',
          icon: ICONS.ACTIONS.CHECK,
          tone: 'success',
          details: this.withRemarks(entry, [reviewStageDetail]),
          performedBy,
        });

      case EPaymentSheetHistoryAction.UNVERIFIED:
        return this.createTimelineEvent({
          id: entry.id,
          occurredAt: entry.createdAt,
          title: 'Verification removed',
          icon: ICONS.ACTIONS.TIMES,
          tone: 'removed',
          details: this.withRemarks(entry, [reviewStageDetail]),
          performedBy,
        });

      case EPaymentSheetHistoryAction.REJECTED:
        return this.createTimelineEvent({
          id: entry.id,
          occurredAt: entry.createdAt,
          title: 'Rejected',
          icon: ICONS.ACTIONS.BAN,
          tone: 'danger',
          details: this.withRemarks(entry, [reviewStageDetail], 'Remarks'),
          performedBy,
        });

      case EPaymentSheetHistoryAction.PAID: {
        const details: IPaymentSheetTimelineEventDetail[] = [
          reviewStageDetail,
          {
            icon: ICONS.PAYMENT.RECORD,
            label: 'Amount paid',
            value: this.formatPaymentAmount(entry.newAmount),
            variant: 'emphasis',
          },
        ];
        const paidOn = this.resolvePaidOn();

        if (paidOn) {
          // When the money went out; the entry's own time is when it was recorded.
          details.push({
            icon: ICONS.COMMON.CALENDAR,
            label: 'Paid on',
            value: paidOn,
          });
        }
        const utrNumber = this.resolvePaidUtrNumber(entry);

        if (utrNumber) {
          details.push({
            icon: ICONS.COMMON.TAG,
            label: 'UTR Number',
            value: utrNumber,
          });
        }

        if (
          this.drawerData.mode === EPaymentSheetTimelineMode.ITEM_HISTORY &&
          this.drawerData.paidFromAccount
        ) {
          details.push({
            icon: ICONS.BANK.ACCOUNT,
            label: 'Paid from',
            bankDetails: this.drawerData.paidFromAccount,
            variant: 'paidFrom',
          });
        } else if (
          this.drawerData.mode === EPaymentSheetTimelineMode.ITEM_HISTORY &&
          !utrNumber &&
          !this.drawerData.paymentAdvice
        ) {
          // No source account, no UTR and no vendor advice: an employee payment made in cash.
          details.push({
            icon: ICONS.BANK.ACCOUNT,
            label: 'Paid from',
            value: 'Cash',
          });
        }

        if (this.drawerData.mode === EPaymentSheetTimelineMode.ITEM_HISTORY) {
          const { paymentAdvice } = this.drawerData;

          if (paymentAdvice) {
            details.push({
              icon: ICONS.COMMON.FILE,
              label: 'Payment Advice',
              value: paymentAdvice.referenceNumber,
            });

            if (paymentAdvice.pdfKey) {
              details.push({
                icon: ICONS.MEDIA.PDF,
                label: 'PA Attachment',
                attachmentKeys: [paymentAdvice.pdfKey],
                variant: 'attachment',
              });
            }
          }
        }

        return this.createTimelineEvent({
          id: entry.id,
          occurredAt: entry.createdAt,
          title: 'Payment recorded',
          icon: ICONS.PAYMENT.RECORD,
          tone: 'paid',
          details,
          performedBy,
        });
      }

      case EPaymentSheetHistoryAction.AMOUNT_EDIT:
        return this.createTimelineEvent({
          id: entry.id,
          occurredAt: entry.createdAt,
          title: 'Amount updated',
          icon: ICONS.ACTIONS.EDIT,
          tone: 'updated',
          details: this.withRemarks(entry, [
            reviewStageDetail,
            {
              icon: ICONS.ACTIONS.EDIT,
              label: 'Amount',
              value: `${this.formatPaymentAmount(entry.previousAmount)} → ${this.formatPaymentAmount(entry.newAmount)}`,
              variant: 'emphasis',
            },
          ]),
          performedBy,
        });

      // The backend words it "UTR: A → B · Paid on: … · Paid from: … · Reason: …".
      case EPaymentSheetHistoryAction.PAYMENT_EDITED:
        return this.createTimelineEvent({
          id: entry.id,
          occurredAt: entry.createdAt,
          title: 'Payment details changed',
          icon: ICONS.BANK.ACCOUNT,
          tone: 'updated',
          details: (entry.reason ?? '')
            .split(' · ')
            .map(part => {
              const at = part.indexOf(': ');
              const label = at > 0 ? part.slice(0, at) : 'Change';
              const value = at > 0 ? part.slice(at + 2) : part;
              const isReason = label === 'Reason';
              return {
                icon: isReason ? ICONS.COMMON.MEGAPHONE : ICONS.ACTIONS.EDIT,
                label,
                value,
                variant: isReason ? ('note' as const) : ('emphasis' as const),
              };
            })
            .filter(detail => !!detail.value.trim()),
          performedBy,
        });

      default:
        return this.createTimelineEvent({
          id: entry.id,
          occurredAt: entry.createdAt,
          title: entry.action.replaceAll('_', ' '),
          icon: ICONS.COMMON.HISTORY,
          tone: 'neutral',
          details: this.withRemarks(entry, [reviewStageDetail]),
          performedBy,
        });
    }
  }

  private createTimelineEvent(
    event: Omit<IPaymentSheetTimelineEventView, 'performedBy'> & {
      performedBy?: string;
    }
  ): IPaymentSheetTimelineEventView {
    return {
      ...event,
      performedBy: event.performedBy ?? '—',
    };
  }

  private resolvePerformedByName(
    user: { firstName: string; lastName: string } | null | undefined
  ): string {
    if (!user) {
      return '—';
    }

    const name = `${user.firstName} ${user.lastName}`.trim();

    return name || '—';
  }

  private withRemarks(
    entry: TPaymentSheetHistoryEntryView,
    details: IPaymentSheetTimelineEventDetail[],
    label = 'Remarks'
  ): IPaymentSheetTimelineEventDetail[] {
    const remarks = this.resolveRemarks(entry.reason, entry.remarks);

    if (!remarks) {
      return details;
    }

    return [
      ...details,
      {
        icon: ICONS.COMMON.MEGAPHONE,
        label,
        value: remarks,
        variant: 'note',
      },
    ];
  }

  private getStageLogPresentation(
    action: string,
    options?: {
      fromStage?: string | null;
      toStage?: string | null;
      toStageLabel?: string;
    }
  ): Pick<IPaymentSheetTimelineEventView, 'icon' | 'tone' | 'title'> {
    switch (action) {
      case EPaymentSheetStageLogAction.SUBMIT:
        return {
          title: this.isInitiationStageLog(options)
            ? 'Draft'
            : 'Submitted for review',
          icon: ICONS.ACTIONS.SEND,
          tone: 'primary',
        };

      case EPaymentSheetStageLogAction.FORWARD:
        return {
          title: options?.toStageLabel
            ? `Forwarded to ${options.toStageLabel}`
            : 'Forwarded to next stage',
          icon: ICONS.COMMON.FORWARD,
          tone: 'info',
        };

      case EPaymentSheetStageLogAction.RETURN:
        return {
          title: 'Returned to previous stage',
          icon: ICONS.COMMON.ARROW_LEFT,
          tone: 'warning',
        };

      case EPaymentSheetStageLogAction.REJECT:
        return {
          title: 'Sheet rejected',
          icon: ICONS.ACTIONS.BAN,
          tone: 'danger',
        };

      default:
        return {
          title: action.replaceAll('_', ' '),
          icon: ICONS.COMMON.HISTORY,
          tone: 'neutral',
        };
    }
  }

  private resolveStageLabel(stage: string | null | undefined): string {
    if (!stage) {
      return '—';
    }

    if (stage === EPaymentSheetStage.INITIATION) {
      return 'Draft';
    }

    return getMappedValueFromArrayOfObjects(
      this.appConfigurationService.paymentSheetStages() ?? [],
      stage
    );
  }

  private isInitiationStageLog(options?: {
    fromStage?: string | null;
    toStage?: string | null;
  }): boolean {
    return (
      options?.toStage === EPaymentSheetStage.INITIATION ||
      (options?.fromStage === EPaymentSheetStage.INITIATION &&
        !options?.toStage)
    );
  }

  private resolveReviewStageLabel(stage: string): string {
    const verificationLabel = getPaymentSheetVerificationStageLabel(stage);

    return verificationLabel !== stage
      ? verificationLabel
      : this.resolveStageLabel(stage);
  }

  private normalizeHistoryAction(
    action: string
  ): EPaymentSheetHistoryAction | string {
    const normalized = action.toUpperCase();

    return REMOVED_ACTION_ALIASES.has(normalized)
      ? EPaymentSheetHistoryAction.ITEM_REMOVED
      : normalized;
  }

  private resolvePaidUtrNumber(
    entry: TPaymentSheetHistoryEntryView
  ): string | undefined {
    const entryUtr = entry.utrNumber?.trim();

    if (entryUtr) {
      return entryUtr;
    }

    if (this.drawerData.mode !== EPaymentSheetTimelineMode.ITEM_HISTORY) {
      return undefined;
    }

    const drawerUtr = this.drawerData.utrNumber?.trim();

    if (!drawerUtr) {
      return undefined;
    }

    return drawerUtr;
  }

  private resolveRemarks(
    ...candidates: (string | null | undefined)[]
  ): string | undefined {
    for (const candidate of candidates) {
      const trimmed = candidate?.trim();

      if (trimmed) {
        return trimmed;
      }
    }

    return undefined;
  }

  private resolvePaidOn(): string | null {
    if (this.drawerData.mode !== EPaymentSheetTimelineMode.ITEM_HISTORY) {
      return null;
    }
    const { paidAt } = this.drawerData;
    return paidAt
      ? transformDateFormat(paidAt, APP_CONFIG.DATE_FORMATS.DEFAULT)
      : null;
  }

  private formatPaymentAmount(amount: number | null | undefined): string {
    if (amount === null || amount === undefined || Number.isNaN(amount)) {
      return '—';
    }

    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  }

  private initLoadingForFetch(): null {
    if (this.shouldFetchStageLogs) {
      this.setDrawerLoading(true);
    }

    return null;
  }
}
