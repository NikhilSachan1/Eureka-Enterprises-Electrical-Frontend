import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { LowerCasePipe, NgClass } from '@angular/common';
import { IndianCurrencyPipe } from '@shared/pipes/indian-currency.pipe';
import { IMetricFilterTarget } from '@shared/types';
import { TooltipModule } from 'primeng/tooltip';
import {
  EDocMetricStatTone,
  IDocMetricStat,
} from '../../types/doc-metric-stat.interface';
import {
  IDocMoneyCard,
  IDocMoneyPartView,
} from '../../types/doc-money-summary.interface';

/**
 * Workspace tab metrics in one card of up to three columns:
 *   money  — total, how far it has got (bar) and each part;
 *   counts — the total with its split (approved / pending / rejected…) as a bar;
 *   status — what is still open (payment to make, GST to settle, unlock requests…).
 * Counts with a filter narrow the list on click.
 */
@Component({
  selector: 'app-doc-metrics-panel',
  imports: [NgClass, LowerCasePipe, IndianCurrencyPipe, TooltipModule],
  templateUrl: './doc-metrics-panel.component.html',
  styleUrl: './doc-metrics-panel.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocMetricsPanelComponent {
  readonly cards = input<IDocMoneyCard[]>([]);
  readonly stats = input<IDocMetricStat[]>([]);
  readonly loading = input(false);
  /** Where the counts filter, usually the list's search & filter bar. */
  readonly filterTarget = input<IMetricFilterTarget | null>(null);

  protected readonly views = computed(() =>
    this.cards().map(card => {
      const sum = card.parts.reduce((total, part) => total + part.value, 0);
      const parts: IDocMoneyPartView[] = card.parts.map(part => ({
        ...part,
        percent: sum > 0 ? Math.round((part.value / sum) * 1000) / 10 : 0,
      }));
      return { ...card, parts, isEmpty: sum <= 0 };
    })
  );

  protected readonly totalStat = computed(
    () => this.stats().find(stat => stat.isPrimary) ?? null
  );

  /** The split under the total, each with its share of the split's sum. */
  protected readonly splitStats = computed(() => {
    const split = this.stats().filter(stat => stat.isSplit);
    const sum = split.reduce((total, stat) => total + this.count(stat), 0);
    return split.map(stat => ({
      stat,
      percent: sum > 0 ? (this.count(stat) / sum) * 100 : 0,
    }));
  });

  protected readonly hasSplit = computed(() =>
    this.splitStats().some(item => item.percent > 0)
  );

  protected readonly statusStats = computed(() =>
    this.stats().filter(stat => !stat.isPrimary && !stat.isSplit)
  );

  /** "Needs attention" when every row is still open; "Status" when some are done. */
  protected readonly statusTitle = computed(() =>
    this.statusStats().some(stat => stat.tone === EDocMetricStatTone.SUCCESS)
      ? 'Status'
      : 'Needs attention'
  );

  protected tone(stat: IDocMetricStat): EDocMetricStatTone {
    return stat.tone ?? EDocMetricStatTone.NEUTRAL;
  }

  /** A zero (or ₹0) is drawn quieter, so what needs work stands out. */
  protected isZero(stat: IDocMetricStat): boolean {
    return this.count(stat) === 0;
  }

  protected isClickable(stat: IDocMetricStat): boolean {
    const target = this.filterTarget();
    return (
      !!target && !!stat.filter && target.canApplyMetricFilter(stat.filter)
    );
  }

  /**
   * Highlighted while its filter is applied. A 'show all' count (Total) never is: it is the
   * resting state, and boxing it made the total look selected on every tab.
   */
  protected isActive(stat: IDocMetricStat): boolean {
    return (
      this.isClickable(stat) &&
      !this.isClearOnly(stat) &&
      !!this.filterTarget()?.isMetricFilterActive(stat.filter ?? {})
    );
  }

  private isClearOnly(stat: IDocMetricStat): boolean {
    return Object.values(stat.filter ?? {}).every(value => value === null);
  }

  protected onStatClick(stat: IDocMetricStat): void {
    if (this.isClickable(stat) && stat.filter) {
      this.filterTarget()?.applyMetricFilter(stat.filter);
    }
  }

  /** Tooltip: what the count means and its amount, plus what a click does. */
  protected statTooltip(stat: IDocMetricStat): string {
    const lines = [stat.hint, stat.isSplit ? stat.meta : undefined].filter(
      Boolean
    );
    if (this.isClickable(stat)) {
      lines.push(
        this.isClearOnly(stat)
          ? 'Click to show all records'
          : this.isActive(stat)
            ? 'Click to clear this filter'
            : 'Click to show only these records'
      );
    }
    return lines.join('\n');
  }

  private count(stat: IDocMetricStat): number {
    return typeof stat.value === 'number' ? stat.value : 0;
  }
}
