import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LoggerService } from '@core/services';
import { ProjectWorkspaceContextService } from '@features/site-management/project-management/services/project-workspace-context.service';
import { IndianCurrencyPipe } from '@shared/pipes/indian-currency.pipe';
import { IMetricFilterTarget } from '@shared/types';
import { Subscription } from 'rxjs';
import { EDocContext } from '../../../types/doc.enum';
import { IDocumentMetricsGetResponseDto } from '../../schemas/get-document-metrics.schema';
import { DocumentMetricsService } from '../../services/document-metrics.service';
import type { TWorkspaceDocMetricsKind } from '../../types/workspace-doc-metrics.types';
import { buildDocMetricStats } from '../../utils/doc-metric-stats.util';
import { buildDocMoneyCards } from '../../utils/doc-money-cards.util';
import { DocMetricsPanelComponent } from '../doc-metrics-panel/doc-metrics-panel.component';

export type { TWorkspaceDocMetricsKind } from '../../types/workspace-doc-metrics.types';

/**
 * Metrics above a workspace document tab, in one compact panel: the money progress (PO value
 * billed / still to bill, invoices settled / outstanding…) and the counts (total, approval
 * split, what is still open). Follows the workspace filters (project, company, contractor,
 * vendor, dates) and the tab's side; with no project chosen it covers every readable site.
 */
@Component({
  selector: 'app-workspace-doc-metrics',
  imports: [DocMetricsPanelComponent],
  providers: [IndianCurrencyPipe],
  templateUrl: './workspace-doc-metrics.component.html',
  styleUrl: './workspace-doc-metrics.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkspaceDocMetricsComponent {
  private readonly metricsService = inject(DocumentMetricsService);
  protected readonly workspaceContext = inject(ProjectWorkspaceContextService);
  private readonly currencyPipe = inject(IndianCurrencyPipe);
  private readonly logger = inject(LoggerService);
  private readonly destroyRef = inject(DestroyRef);

  readonly kind = input.required<TWorkspaceDocMetricsKind>();
  /** Contractor (SALE) or vendor (PURCHASE) tab. */
  readonly side = input<EDocContext | null>(null);
  /** Where the tiles filter; by default the workspace filter bar. */
  readonly filterTarget = input<IMetricFilterTarget | null>(null);

  private readonly metrics = signal<IDocumentMetricsGetResponseDto | null>(
    null
  );
  private readonly loading = signal(true);
  private request?: Subscription;

  protected readonly isLoading = this.loading.asReadonly();

  /** Money behind the tab: totals and how far they have got (billed, paid, adjusted…). */
  protected readonly moneyCards = computed(() =>
    buildDocMoneyCards(this.kind(), this.side(), this.metrics())
  );

  protected readonly stats = computed(() =>
    buildDocMetricStats(this.kind(), this.side(), this.metrics(), value =>
      this.money(value)
    )
  );

  constructor() {
    effect(() => {
      this.workspaceContext.filterSubmitVersion();
      const filters = this.workspaceContext.filters();
      const side = this.side();
      const doc = this.kind();
      untracked(() => this.load({ ...filters, docType: side, doc }));
    });
  }

  private load(
    params: Parameters<DocumentMetricsService['getMetrics']>[0]
  ): void {
    this.request?.unsubscribe();
    this.loading.set(true);
    this.request = this.metricsService
      .getMetrics(params)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: response => {
          this.metrics.set(response);
          this.loading.set(false);
        },
        error: error => {
          this.metrics.set(null);
          this.loading.set(false);
          this.logger.error('Failed to load document metrics', error);
        },
      });
  }

  private money(value: number | undefined): string {
    if (!value) {
      return '₹0';
    }
    return this.currencyPipe.transform(value, 'short') || String(value);
  }
}
