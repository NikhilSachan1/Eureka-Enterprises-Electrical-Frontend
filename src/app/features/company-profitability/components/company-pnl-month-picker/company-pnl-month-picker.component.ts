import {
  ChangeDetectionStrategy,
  Component,
  computed,
  HostListener,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { ICONS } from '@shared/constants';
import { Popover, PopoverModule } from 'primeng/popover';
import { ICompanyPnlMonth } from '../../types/company-profitability.interface';

/** Month dropdown, made to sit beside the financial year switcher. */
@Component({
  selector: 'app-company-pnl-month-picker',
  imports: [PopoverModule],
  templateUrl: './company-pnl-month-picker.component.html',
  styleUrl: './company-pnl-month-picker.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CompanyPnlMonthPickerComponent {
  readonly months = input.required<ICompanyPnlMonth[]>();
  /** YYYY-MM; empty = every month. */
  readonly picked = model('');

  protected readonly icons = ICONS;
  protected readonly menuOpen = signal(false);
  protected readonly label = computed(
    () => this.months().find(month => month.key === this.picked())?.label ?? ''
  );
  private readonly popover = viewChild<Popover>('monthPopover');

  protected toggle(event: Event): void {
    // The click must reach the page: it closes any other open menu.
    this.popover()?.toggle(event);
  }

  protected select(key: string): void {
    this.picked.set(key);
    this.popover()?.hide();
  }

  @HostListener('window:blur')
  protected onWindowBlur(): void {
    this.popover()?.hide();
  }
}
