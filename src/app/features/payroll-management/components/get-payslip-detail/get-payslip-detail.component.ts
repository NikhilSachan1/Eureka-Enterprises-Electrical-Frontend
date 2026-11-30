import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { PayrollService } from '@features/payroll-management/services/payroll.service';
import {
  IPayslipDetailGetRequestDto,
  IPayslipDetailGetResponseDto,
  IPayslipGetBaseResponseDto,
} from '@features/payroll-management/types/payroll.dto';
import { DrawerDetailBase } from '@shared/base/drawer-detail.base';
import { DRAWER_DATA } from '@shared/constants/drawer.constants';
import { finalize } from 'rxjs';
import { APP_CONFIG } from '@core/config';
import { PAYROLL_MESSAGES } from '@features/payroll-management/constants';
import { formatMonthYear } from '@shared/utility';
import { EPayslipStatus } from '@features/payroll-management/types/payroll.enum';

@Component({
  selector: 'app-get-payslip-detail',
  imports: [CurrencyPipe, DatePipe],
  templateUrl: './get-payslip-detail.component.html',
  styleUrl: './get-payslip-detail.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GetPayslipDetailComponent extends DrawerDetailBase {
  protected readonly drawerData = inject(DRAWER_DATA) as {
    payslip: IPayslipGetBaseResponseDto;
  };
  private readonly payrollService = inject(PayrollService);

  protected readonly detail = signal<IPayslipDetailGetResponseDto | null>(null);
  protected readonly currencyFormat = APP_CONFIG.CURRENCY_CONFIG.DEFAULT;
  protected readonly EPayslipStatus = EPayslipStatus;

  protected get employeeName(): string {
    const { user } = this.drawerData.payslip;
    return `${user?.firstName ?? ''} ${user?.lastName ?? ''}`.trim();
  }

  protected get employeeId(): string {
    return this.drawerData.payslip.user?.employeeId ?? '';
  }

  protected get designation(): string {
    return this.drawerData.payslip.user?.designation ?? '';
  }

  protected periodLabel(d: IPayslipDetailGetResponseDto): string {
    return formatMonthYear(d.month, d.year);
  }

  override onDrawerShow(): void {
    this.loadPayslipDetails();
  }

  private loadPayslipDetails(): void {
    this.setDrawerLoading(true);
    this.payrollService
      .getPayslipDetailById(this.drawerData.payslip.id)
      .pipe(
        finalize(() => this.setDrawerLoading(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: response => {
          this.detail.set(response);
          this.logger.info(PAYROLL_MESSAGES.SUCCESS.PAYSLIP_DETAILS_LOADED);
        },
        error: error => {
          this.logger.error(
            PAYROLL_MESSAGES.ERROR.PAYSLIP_DETAILS_LOAD_FAILED,
            error
          );
        },
      });
  }

  protected prepareParamData(): IPayslipDetailGetRequestDto {
    return { payslipId: this.drawerData.payslip.id };
  }

  protected statusClass(status: string): string {
    const map: Record<string, string> = {
      [EPayslipStatus.PAID]: 'payslip-status--paid',
      [EPayslipStatus.APPROVED]: 'payslip-status--approved',
      [EPayslipStatus.GENERATED]: 'payslip-status--generated',
      [EPayslipStatus.CANCELLED]: 'payslip-status--cancelled',
      [EPayslipStatus.DRAFT]: 'payslip-status--draft',
    };
    return map[status] ?? 'payslip-status--draft';
  }
}
