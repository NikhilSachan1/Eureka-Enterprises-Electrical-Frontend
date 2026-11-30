import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { PayrollService } from '@features/payroll-management/services/payroll.service';
import { SalaryAnnexureComponent } from '@features/payroll-management/shared/components/salary-annexure/salary-annexure.component';
import {
  ISalaryStructureGetBaseResponseDto,
  ISalaryStructureHistoryGetFormDto,
  ISalaryStructureHistoryGetResponseDto,
} from '@features/payroll-management/types/payroll.dto';
import { IEmployeeSalaryRevisionHistoryItem } from '@features/payroll-management/types/payroll.interface';
import { DrawerDetailBase } from '@shared/base/drawer-detail.base';
import { DRAWER_DATA } from '@shared/constants/drawer.constants';
import { ICONS } from '@shared/constants';
import { AvatarService } from '@shared/services';
import { APP_CONFIG } from '@core/config/app.config';
import { IEntityViewDetails } from '@shared/types';
import {
  LIVE_SALARY_FIGURE_KEYS,
  PAYROLL_MESSAGES,
} from '@features/payroll-management/constants';
import {
  buildDeductionsAnnexure,
  buildEarningsAnnexure,
  buildEmployerBenefitsAnnexure,
  buildCtcSummary,
  buildNetSalarySummary,
} from '@features/payroll-management/shared/utils/salary-calculation.util';

import { finalize } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EPayrollChangeType } from '@features/payroll-management/types/payroll.enum';

@Component({
  selector: 'app-get-salary-structure-history',
  imports: [DatePipe, SalaryAnnexureComponent],
  templateUrl: './get-salary-structure-history.component.html',
  styleUrl: './get-salary-structure-history.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GetSalaryStructureHistoryComponent extends DrawerDetailBase {
  protected readonly drawerData = inject(DRAWER_DATA) as {
    salaryStructure: ISalaryStructureGetBaseResponseDto;
  };
  private readonly payrollService = inject(PayrollService);

  private readonly avatarService = inject(AvatarService);

  private readonly historyRecords =
    signal<ISalaryStructureHistoryGetResponseDto>([]);
  protected readonly _salaryDetails = computed<
    IEmployeeSalaryRevisionHistoryItem[]
  >(() => this.mapDetailData(this.historyRecords()));

  // Date and Currency formats from APP_CONFIG
  protected readonly dateFormat = APP_CONFIG.DATE_FORMATS.DEFAULT;
  protected readonly timeFormat = APP_CONFIG.TIME_FORMATS.DEFAULT;
  protected readonly ICONS = ICONS;

  override onDrawerShow(): void {
    this.loadSalaryDetails();
  }

  private loadSalaryDetails(): void {
    this.setDrawerLoading(true);
    const paramData = this.prepareParamData();

    this.payrollService
      .getSalaryStructureHistory(paramData.salaryStructureId)
      .pipe(
        finalize(() => {
          this.setDrawerLoading(false);
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: ISalaryStructureHistoryGetResponseDto) => {
          this.historyRecords.set(response);
          this.logger.info(
            PAYROLL_MESSAGES.SUCCESS.SALARY_REVISION_HISTORY_LOADED
          );
        },
        error: error => {
          this.logger.error(
            PAYROLL_MESSAGES.ERROR.SALARY_REVISION_HISTORY_LOAD_FAILED,
            error
          );
          this.historyRecords.set([]);
        },
      });
  }

  private prepareParamData(): ISalaryStructureHistoryGetFormDto {
    return {
      salaryStructureId: this.drawerData.salaryStructure.id,
    };
  }

  private mapDetailData(
    response: ISalaryStructureHistoryGetResponseDto
  ): IEmployeeSalaryRevisionHistoryItem[] {
    return response.map(
      (record: ISalaryStructureHistoryGetResponseDto[number]) => {
        const { changedByUser, changedAt, reason, changeType } = record;
        const newValues = record.isActive
          ? { ...record.newValues, ...this.liveFigures() }
          : record.newValues;

        return {
          earnings: buildEarningsAnnexure(newValues),
          deductions: buildDeductionsAnnexure(newValues),
          employerBenefits: buildEmployerBenefitsAnnexure(newValues),
          salarySummary: {
            items: [
              {
                title: PAYROLL_MESSAGES.SUMMARY.NET_SALARY,
                ...buildNetSalarySummary(newValues.netSalary),
              },
              {
                title: PAYROLL_MESSAGES.SUMMARY.ANNUAL_CTC,
                ...buildCtcSummary(newValues.ctc),
              },
            ],
          },
          notPartCTC: {
            items: [],
          },
          effectiveFrom: newValues.effectiveFrom,
          changedByUser: `${changedByUser.firstName} ${changedByUser.lastName}`,
          changedAt,
          reason,
          changeType: this.getChangeTypeLabel(changeType),
          isActive: record.isActive,
        };
      }
    );
  }

  private liveFigures(): Partial<
    ISalaryStructureHistoryGetResponseDto[number]['newValues']
  > {
    const { salaryStructure } = this.drawerData;
    return Object.fromEntries(
      LIVE_SALARY_FIGURE_KEYS.map(key => [key, salaryStructure[key]])
    );
  }

  private getChangeTypeLabel(changeType: EPayrollChangeType): string {
    switch (changeType) {
      case EPayrollChangeType.CREATE:
        return 'Initial';
      case EPayrollChangeType.UPDATE:
        return 'Updated';
      case EPayrollChangeType.INCREMENT:
        return 'Increased';
      case EPayrollChangeType.RULES_UPDATE:
        return 'Rules applied';
      default:
        return '';
    }
  }

  protected getEmployeeDetails(): IEntityViewDetails {
    const { user } = this.drawerData.salaryStructure;
    if (!user) {
      return {
        name: PAYROLL_MESSAGES.ENTITY.SUBTITLE_NA,
        subtitle: PAYROLL_MESSAGES.ENTITY.SUBTITLE_NA,
      };
    }
    return {
      name: `${user.firstName} ${user.lastName}`,
      subtitle: user.employeeId ?? PAYROLL_MESSAGES.ENTITY.SUBTITLE_NA,
    };
  }

  /**
   * Get avatar URL from employee name using AvatarService
   */
  protected getAvatarUrl(name: string): string {
    return this.avatarService.getAvatarFromName(name);
  }
}
