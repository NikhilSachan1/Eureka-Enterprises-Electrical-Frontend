import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { IndianCurrencyPipe } from '@shared/pipes/indian-currency.pipe';
import {
  DOC_STATUS_AMOUNT_LABEL,
  DOC_STATUS_BADGE_MAX,
} from '../../constants/project-document-status.constants';
import {
  EMPTY_PROJECT_DOCUMENT_STATUS,
  IDocStatusLine,
  IDocStatusSide,
  IDocStatusSideSource,
  IProjectDocumentStatus,
  TDocStatusLayoutMode,
} from '../../types/project-document-status.interface';
import { EDocStatusTone } from '../../types/project-document-status.enum';

/**
 * Document status of a project / PO / JMC. Each side (contractor / vendor) is a round mark with a
 * corner badge, like an app icon with a notification: the missing count in red, a clock for
 * pending approvals, ₹ for money still to invoice or pay, a tick when done. Beside the marks, the
 * most urgent thing in one line and the rest below it — or "All clear". Used in the project list,
 * the workspace tile, the PO / JMC tables and the missing-documents dialog.
 */
@Component({
  selector: 'app-project-document-status',
  imports: [NgTemplateOutlet],
  providers: [IndianCurrencyPipe],
  templateUrl: './project-document-status.component.html',
  styleUrl: './project-document-status.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectDocumentStatusComponent {
  private readonly currencyPipe = inject(IndianCurrencyPipe);

  readonly status = input<IProjectDocumentStatus>();
  readonly salesStatus = input<IProjectDocumentStatus>();
  readonly purchaseStatus = input<IProjectDocumentStatus>();
  readonly showContractor = input(true);
  readonly showVendor = input(true);
  readonly contextLabel = input<'Contractor' | 'Vendor' | null>(null);
  readonly metricContext = input<'sales' | 'purchase' | null>(null);
  readonly loading = input(false);
  /** The status could not be loaded: never read as "all clear". */
  readonly error = input(false);
  readonly showAction = input(true);
  readonly embedded = input(false);
  /** Dialog / detail surfaces: no side label of its own. */
  readonly compactStages = input(false);
  /** When set and something is missing, reads e.g. "PO missing" instead of "1 doc missing". */
  readonly missingStageLabel = input<string | null>(null);
  readonly showToInvoiceMetric = input(true);
  readonly viewDetails = output<void>();

  protected readonly isDual = computed(
    () =>
      this.salesStatus() !== undefined || this.purchaseStatus() !== undefined
  );

  protected readonly layoutMode = computed((): TDocStatusLayoutMode => {
    const contractor = this.showContractor();
    const vendor = this.showVendor();

    if (!contractor && !vendor) {
      return 'none';
    }

    if (this.isDual()) {
      if (contractor && vendor) {
        return 'both';
      }
      return contractor ? 'contractor' : 'vendor';
    }

    return 'single';
  });

  /** Sides to draw, in order, with the status each is drawn from. */
  private readonly sources = computed((): IDocStatusSideSource[] => {
    const contractor: IDocStatusSideSource = {
      key: 'contractor',
      label: 'Contractor',
      status:
        this.salesStatus() ?? this.status() ?? EMPTY_PROJECT_DOCUMENT_STATUS,
      context: 'sales',
    };
    const vendor: IDocStatusSideSource = {
      key: 'vendor',
      label: 'Vendor',
      status: this.purchaseStatus() ?? EMPTY_PROJECT_DOCUMENT_STATUS,
      context: 'purchase',
    };

    switch (this.layoutMode()) {
      case 'both':
        return [contractor, vendor];
      case 'contractor':
        return [contractor];
      case 'vendor':
        return [vendor];
      case 'single': {
        const label = this.compactStages() ? null : this.contextLabel();
        return [
          {
            key:
              label === 'Contractor'
                ? 'contractor'
                : label === 'Vendor'
                  ? 'vendor'
                  : 'single',
            label,
            status: this.status() ?? EMPTY_PROJECT_DOCUMENT_STATUS,
            context: this.metricContext() ?? false,
          },
        ];
      }
      default:
        return [];
    }
  });

  protected readonly sides = computed((): IDocStatusSide[] =>
    this.sources().map(source => this.toSide(source))
  );

  /** Everything open, most urgent first: missing, then pending, then money. */
  private readonly lines = computed((): IDocStatusLine[] => {
    const sources = this.sources();
    const lines: IDocStatusLine[] = [];

    const missing = sources.reduce(
      (sum, s) => sum + s.status.missingDocsCount,
      0
    );
    if (missing > 0) {
      const stage = this.missingStageLabel();
      lines.push({
        key: 'missing',
        text: stage
          ? `${stage} missing`
          : `${missing} doc${missing === 1 ? '' : 's'} missing`,
        tone: EDocStatusTone.DANGER,
      });
    }

    const pending = sources.reduce(
      (sum, s) => sum + s.status.pendingApprovalsCount,
      0
    );
    if (pending > 0) {
      lines.push({
        key: 'pending',
        text: `${pending} awaiting approval`,
        tone: EDocStatusTone.INFO,
      });
    }

    if (this.showToInvoiceMetric()) {
      for (const source of sources) {
        const amount = source.status.toBeInvoicedAmount;
        if (amount > 0) {
          lines.push({
            key: `amount-${source.key}`,
            text: `${this.formatAmount(amount, source.context !== false)} ${
              DOC_STATUS_AMOUNT_LABEL[source.context || 'sales']
            }`,
            tone: EDocStatusTone.WARN,
          });
        }
      }
    }

    return lines;
  });

  protected readonly headline = computed(() => this.lines()[0] ?? null);
  protected readonly details = computed(() => this.lines().slice(1));

  /** Nothing missing, pending or open on any side. */
  protected readonly allClear = computed(
    () => !this.error() && this.sides().length > 0 && !this.lines().length
  );

  /** Hover text: each side's state in words. */
  protected readonly tooltip = computed(() =>
    this.sides()
      .map(side => side.title)
      .join('\n')
  );

  protected onViewDetails(event: Event): void {
    event.stopPropagation();
    this.viewDetails.emit();
  }

  private toSide(source: IDocStatusSideSource): IDocStatusSide {
    const { missingDocsCount, pendingApprovalsCount, toBeInvoicedAmount } =
      source.status;
    const amount = this.showToInvoiceMetric() ? toBeInvoicedAmount : 0;
    const compact = source.context !== false;

    const parts: string[] = [];
    if (missingDocsCount > 0) {
      parts.push(`${missingDocsCount} missing`);
    }
    if (pendingApprovalsCount > 0) {
      parts.push(`${pendingApprovalsCount} pending`);
    }
    if (amount > 0) {
      parts.push(
        `${this.formatAmount(amount, compact)} ${
          DOC_STATUS_AMOUNT_LABEL[source.context || 'sales']
        }`
      );
    }
    const state = parts.length ? parts.join(', ') : 'all in order';

    const base = {
      key: source.key,
      label: source.label,
      mark: source.label ? source.label.charAt(0) : null,
      title: source.label ? `${source.label}: ${state}` : state,
    };

    if (missingDocsCount > 0) {
      return {
        ...base,
        tone: EDocStatusTone.DANGER,
        badgeText:
          missingDocsCount > DOC_STATUS_BADGE_MAX
            ? `${DOC_STATUS_BADGE_MAX}+`
            : String(missingDocsCount),
        badgeIcon: null,
      };
    }
    if (pendingApprovalsCount > 0) {
      return {
        ...base,
        tone: EDocStatusTone.INFO,
        badgeText: null,
        badgeIcon: 'pi pi-clock',
      };
    }
    if (amount > 0) {
      return {
        ...base,
        tone: EDocStatusTone.WARN,
        badgeText: '₹',
        badgeIcon: null,
      };
    }
    return {
      ...base,
      tone: EDocStatusTone.OK,
      badgeText: null,
      badgeIcon: 'pi pi-check',
    };
  }

  private formatAmount(value: number, compact: boolean): string {
    return (
      this.currencyPipe.transform(value, compact ? 'short' : 'full') ||
      String(value)
    );
  }
}
