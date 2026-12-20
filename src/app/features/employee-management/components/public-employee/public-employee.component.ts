import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { APP_CONFIG } from '@core/config';
import { EmployeeService } from '@features/employee-management/services/employee.service';
import { IPublicEmployeeRow } from '@features/employee-management/types/employee-id-card.interface';
import { IEmployeePublicIdCardGetResponseDto } from '@features/employee-management/types/employee.dto';
import { getEmployeeInitials } from '@features/employee-management/utils/employee-id-card.util';
import { ICONS } from '@shared/constants';
import { transformDateFormat } from '@shared/utility';

/** Opened by scanning the QR code on an ID card. No login. */
@Component({
  selector: 'app-public-employee',
  imports: [DatePipe],
  templateUrl: './public-employee.component.html',
  styleUrl: './public-employee.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PublicEmployeeComponent {
  private readonly employeeService = inject(EmployeeService);

  protected readonly employee = inject(ActivatedRoute).snapshot.data[
    'publicEmployee'
  ] as IEmployeePublicIdCardGetResponseDto | null;

  protected readonly companyName = APP_CONFIG.name;
  protected readonly logoPath = APP_CONFIG.logoPath;
  protected readonly icons = ICONS;
  protected readonly checkedAt = new Date();
  protected readonly checkedAtFormat =
    APP_CONFIG.DATE_FORMATS.DEFAULT_WITH_TIME;

  protected readonly initials = getEmployeeInitials(this.employee?.name ?? '');
  private readonly photoFailed = signal(false);
  protected readonly photoUrl = computed(() =>
    this.employee?.hasPhoto && !this.photoFailed()
      ? this.employeeService.getEmployeeIdCardPhotoUrl(this.employee.id)
      : null
  );

  protected readonly rows: IPublicEmployeeRow[] = this.buildRows();

  protected onPhotoError(): void {
    this.photoFailed.set(true);
  }

  private buildRows(): IPublicEmployeeRow[] {
    const { employee } = this;
    if (!employee) {
      return [];
    }
    return [
      { label: 'Employee code', value: employee.employeeCode ?? '' },
      { label: 'Designation', value: employee.designation ?? '' },
      {
        label: 'Joined on',
        value: employee.dateOfJoining
          ? transformDateFormat(
              employee.dateOfJoining,
              APP_CONFIG.DATE_FORMATS.DEFAULT
            )
          : '',
      },
    ].filter(row => row.value);
  }
}
