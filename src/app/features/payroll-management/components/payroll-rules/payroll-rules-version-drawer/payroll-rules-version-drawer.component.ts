import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CurrencyPipe, DatePipe, NgTemplateOutlet } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { APP_CONFIG } from '@core/config';
import { DrawerDetailBase } from '@shared/base/drawer-detail.base';
import { DRAWER_DATA } from '@shared/constants/drawer.constants';
import { StatusTagComponent } from '@shared/components/status-tag/status-tag.component';
import { PayrollService } from '@features/payroll-management/services/payroll.service';
import { IPayrollRulesVersionDetail } from '@features/payroll-management/types/payroll.dto';
import { IPayrollRulesVersionDrawerData } from '@features/payroll-management/types/payroll.interface';
import {
  PAYROLL_RULES_ENABLED_TAG,
  PAYROLL_RULES_STATUS_TAG,
} from '@features/payroll-management/config/payroll-rules-view.config';
import { PAYROLL_MESSAGES } from '@features/payroll-management/constants';
import {
  buildSplitSlabRows,
  describeRuleChanges,
} from '@features/payroll-management/shared/utils/payroll-rules.util';
import { employerPfRate } from '@features/payroll-management/shared/utils/salary-calculation.util';
import { PayrollRulesPreviewComponent } from '@features/payroll-management/shared/components/payroll-rules-preview/payroll-rules-preview.component';

/** One payroll rules version: split, PF, ESIC (changes from the previous version marked) and a sample month. */
@Component({
  selector: 'app-payroll-rules-version-drawer',
  imports: [
    StatusTagComponent,
    CurrencyPipe,
    DatePipe,
    NgTemplateOutlet,
    PayrollRulesPreviewComponent,
  ],
  templateUrl: './payroll-rules-version-drawer.component.html',
  styleUrl: './payroll-rules-version-drawer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PayrollRulesVersionDrawerComponent extends DrawerDetailBase {
  private readonly drawerData = inject(
    DRAWER_DATA
  ) as IPayrollRulesVersionDrawerData;
  private readonly payrollService = inject(PayrollService);

  /** Employer PF % (an older EPF + EPS split shown as one rate). */
  protected readonly employerPfRate = employerPfRate;
  protected readonly currencyFormat = APP_CONFIG.CURRENCY_CONFIG.DEFAULT;
  protected readonly dateFormat = APP_CONFIG.DATE_FORMATS.DEFAULT;
  protected readonly statusTag = PAYROLL_RULES_STATUS_TAG;
  protected readonly enabledTag = PAYROLL_RULES_ENABLED_TAG;

  protected readonly detail = signal<IPayrollRulesVersionDetail | null>(null);
  protected readonly loadFailed = signal(false);

  protected readonly changes = computed<Record<string, string>>(() => {
    const detail = this.detail();
    return detail
      ? describeRuleChanges(detail.previousRules, detail.rules)
      : {};
  });

  protected readonly hasChanges = computed(
    () => Object.keys(this.changes()).length > 0
  );

  protected readonly splitSlabs = computed(() =>
    buildSplitSlabRows(this.detail()?.rules.salarySplit.slabs ?? [])
  );

  override onDrawerShow(): void {
    this.setDrawerLoading(true);
    this.loadFailed.set(false);
    this.payrollService
      .getPayrollRulesVersion(this.drawerData.versionId)
      .pipe(
        finalize(() => this.setDrawerLoading(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: detail => this.detail.set(detail),
        error: error => {
          this.loadFailed.set(true);
          this.logger.error(
            PAYROLL_MESSAGES.ERROR.PAYROLL_RULES_LOAD_FAILED,
            error
          );
        },
      });
  }
}
