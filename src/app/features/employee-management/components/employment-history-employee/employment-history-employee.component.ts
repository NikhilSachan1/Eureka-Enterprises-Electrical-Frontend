import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NgClass } from '@angular/common';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import { AppPermissionService } from '@core/services/app-permission.service';
import { LoggerService } from '@core/services/logger.service';
import { ButtonComponent } from '@shared/components/button/button.component';
import { DrawerService } from '@shared/services/drawer.service';
import { SkeletonComponent } from '@shared/components/skeleton/skeleton.component';
import { ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';
import { ESkeletonVariant } from '@shared/types';
import { EMPLOYMENT_HISTORY_OPEN_SETTLEMENT_BUTTON } from '../../configs/button/employment-history-button.config';
import { EMPLOYMENT_HISTORY_TEXT } from '../../constants';
import { EmployeeService } from '../../services/employee.service';
import { IEmploymentHistoryCard } from '../../types/employee.interface';
import { toEmploymentHistoryCards } from '../../utils/employment-history.util';

/** Profile tab: every time the employee worked here, joined to left, and how it ended. */
@Component({
  selector: 'app-employment-history-employee',
  imports: [NgClass, ButtonComponent, SkeletonComponent],
  templateUrl: './employment-history-employee.component.html',
  styleUrl: './employment-history-employee.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmploymentHistoryEmployeeComponent implements OnInit {
  private readonly employeeService = inject(EmployeeService);
  private readonly appPermissionService = inject(AppPermissionService);
  private readonly router = inject(Router);
  private readonly drawerService = inject(DrawerService);
  private readonly logger = inject(LoggerService);
  private readonly destroyRef = inject(DestroyRef);

  readonly employeeId = input.required<string>();

  protected readonly TEXT = EMPLOYMENT_HISTORY_TEXT;
  protected readonly OPEN_BUTTON = EMPLOYMENT_HISTORY_OPEN_SETTLEMENT_BUTTON;
  protected readonly ESkeletonVariant = ESkeletonVariant;
  protected readonly isLoading = signal(true);
  protected readonly hasError = signal(false);
  protected readonly cards = signal<IEmploymentHistoryCard[]>([]);
  protected readonly canOpenSettlement = computed(() =>
    this.appPermissionService.hasAnyPermission([
      APP_PERMISSION.FINAL_SETTLEMENT.TABLE_VIEW,
    ])
  );

  ngOnInit(): void {
    this.employeeService
      .getEmploymentHistory(this.employeeId())
      .pipe(
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: ({ periods }) =>
          this.cards.set(toEmploymentHistoryCards(periods)),
        error: (error: unknown) => {
          this.hasError.set(true);
          this.logger.error('Failed to load the employment history', error);
        },
      });
  }

  /** Leaves the profile drawer for the settlement page. */
  protected openSettlement(settlementId: string): void {
    this.drawerService.hideDrawer();
    void this.router.navigate([
      ROUTE_BASE_PATHS.FINAL_SETTLEMENT,
      ROUTES.FINAL_SETTLEMENT.VIEW,
      settlementId,
    ]);
  }
}
