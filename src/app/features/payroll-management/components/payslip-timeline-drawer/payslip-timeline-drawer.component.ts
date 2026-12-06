import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { formatCurrency } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { APP_CONFIG } from '@core/config';
import { PayrollService } from '@features/payroll-management/services/payroll.service';
import { IPayslipTimelineDrawerData } from '@features/payroll-management/types/payroll.interface';
import {
  buildPayslipTimelineEvents,
  buildPayslipTimelineFallback,
} from '@features/payroll-management/shared/utils/payslip-timeline.util';
import { DrawerDetailBase } from '@shared/base/drawer-detail.base';
import { ActivityTimelineComponent } from '@shared/components/activity-timeline/activity-timeline.component';
import { DRAWER_DATA } from '@shared/constants/drawer.constants';
import { AppConfigurationService } from '@shared/services';
import { IActivityTimelineEvent } from '@shared/types';
import { getMappedValueFromArrayOfObjects } from '@shared/utility';
import { finalize } from 'rxjs';

/** Everything that happened to one payslip, newest first (like the payment sheet journey). */
@Component({
  selector: 'app-payslip-timeline-drawer',
  imports: [ActivityTimelineComponent],
  templateUrl: './payslip-timeline-drawer.component.html',
  styleUrl: './payslip-timeline-drawer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PayslipTimelineDrawerComponent extends DrawerDetailBase {
  protected readonly drawerData = inject(
    DRAWER_DATA
  ) as IPayslipTimelineDrawerData;

  private readonly payrollService = inject(PayrollService);
  private readonly appConfigurationService = inject(AppConfigurationService);

  protected readonly isDrawerLoading = this.drawerService.loading;
  protected readonly events = signal<IActivityTimelineEvent[]>([]);

  override onDrawerShow(): void {
    this.setDrawerLoading(true);
    this.payrollService
      .getPayslipTimeline(this.drawerData.payslipId)
      .pipe(
        finalize(() => this.setDrawerLoading(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: logs => {
          this.events.set(
            logs.length
              ? buildPayslipTimelineEvents(
                  logs,
                  status => this.statusLabel(status),
                  value => this.formatAmount(value)
                )
              : buildPayslipTimelineFallback(this.drawerData.fallbackSteps)
          );
        },
        error: error => {
          this.events.set(
            buildPayslipTimelineFallback(this.drawerData.fallbackSteps)
          );
          this.logger.error('Failed to load payslip timeline', error);
        },
      });
  }

  private statusLabel(status: string): string {
    const label = getMappedValueFromArrayOfObjects(
      this.appConfigurationService.payrollStatus(),
      status
    );
    return typeof label === 'string' && label ? label : status;
  }

  private formatAmount(value: number): string {
    return formatCurrency(
      value,
      APP_CONFIG.NUMBER_FORMATS.LOCALE,
      APP_CONFIG.CURRENCY_CONFIG.SYMBOL,
      APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
      APP_CONFIG.NUMBER_FORMATS.WITH_DECIMALS
    );
  }
}
