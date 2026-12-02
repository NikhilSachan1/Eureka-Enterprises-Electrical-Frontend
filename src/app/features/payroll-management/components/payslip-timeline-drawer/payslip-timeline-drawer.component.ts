import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { DrawerDetailBase } from '@shared/base/drawer-detail.base';
import { ActivityTimelineComponent } from '@shared/components/activity-timeline/activity-timeline.component';
import { DRAWER_DATA } from '@shared/constants/drawer.constants';
import { IActivityTimelineEvent } from '@shared/types';
import { PayrollService } from '@features/payroll-management/services/payroll.service';
import { PAYSLIP_TIMELINE_DRAWER_TEXT } from '@features/payroll-management/config/payslip-timeline.config';
import { IPayslipTimelineDrawerData } from '@features/payroll-management/types/payroll.interface';
import { buildPayslipTimelineEvents } from '@features/payroll-management/shared/utils/payslip-timeline.util';
import { AppConfigurationService } from '@shared/services';

/** Activity timeline of one payslip: generated, edited, approved, paid, cancelled. */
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

  protected readonly TEXT = PAYSLIP_TIMELINE_DRAWER_TEXT;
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
        next: logs =>
          this.events.set(
            buildPayslipTimelineEvents(
              logs,
              this.appConfigurationService.payrollStatus() ?? []
            )
          ),
        error: error => {
          this.events.set([]);
          this.logger.error('Failed to load payslip timeline', error);
        },
      });
  }
}
