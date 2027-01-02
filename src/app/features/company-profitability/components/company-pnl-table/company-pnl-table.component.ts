import { CurrencyPipe, NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { APP_CONFIG } from '@core/config';
import { COMPANY_PNL_GROUPS } from '../../constants/company-profitability.constants';
import {
  ICompanyPnlLink,
  ICompanyPnlTableRow,
  ICompanyPnlView,
  TCompanyPnlGroup,
} from '../../types/company-profitability.interface';

/** The same figures by project, or by month or day. A project opens its own page, a month is picked. */
@Component({
  selector: 'app-company-pnl-table',
  imports: [CurrencyPipe, NgTemplateOutlet, RouterLink],
  templateUrl: './company-pnl-table.component.html',
  styleUrl: './company-pnl-table.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CompanyPnlTableComponent {
  readonly tables = input.required<ICompanyPnlView['tables']>();
  /** What the project rows are of: "Full year", "Nov 2026". */
  readonly period = input.required<string>();
  readonly canOpenProject = input(false);
  /** Lists with every bill behind the figures. */
  readonly links = input<ICompanyPnlLink[]>([]);
  readonly openProject = output<string>();
  readonly pickMonth = output<string>();

  protected readonly currency = APP_CONFIG.CURRENCY_CONFIG.DEFAULT;
  protected readonly locale = APP_CONFIG.NUMBER_FORMATS.LOCALE;
  protected readonly groups = COMPANY_PNL_GROUPS;
  protected readonly group = signal<TCompanyPnlGroup>('project');
  protected readonly table = computed(() => this.tables()[this.group()]);

  protected isClickable(row: ICompanyPnlTableRow): boolean {
    return !!row.month || (!!row.projectId && this.canOpenProject());
  }

  protected open(row: ICompanyPnlTableRow): void {
    if (row.month) {
      this.pickMonth.emit(row.month);
    } else if (row.projectId) {
      this.openProject.emit(row.projectId);
    }
  }
}
