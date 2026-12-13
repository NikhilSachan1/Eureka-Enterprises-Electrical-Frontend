import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize, Observable } from 'rxjs';
import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import {
  ConfirmationDialogService,
  DrawerService,
  LoadingService,
  NotificationService,
  RouterNavigationService,
} from '@shared/services';
import { ICONS, ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';
import {
  EButtonActionType,
  EDrawerSize,
  IDialogConfig,
  ILoader,
  IPageHeaderConfig,
} from '@shared/types';
import { COMMON_PAGE_HEADER_ACTIONS } from '@shared/config/common-page-header-actions.config';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { StatusTagComponent } from '@shared/components/status-tag/status-tag.component';
import { CompanyPolicyService } from '../../services/company-policy.service';
import {
  COMPANY_POLICY_DELETE_DIALOG_CONFIG,
  COMPANY_POLICY_HIDE_DIALOG_CONFIG,
  COMPANY_POLICY_ROW_BUTTONS,
  COMPANY_POLICY_SHOW_DIALOG_CONFIG,
} from '../../config';
import {
  COMPANY_POLICY_MESSAGES,
  COMPANY_POLICY_TEXT,
} from '../../constants/company-policy.constants';
import { ICompanyPolicyMessageResponseDto } from '../../types/company-policy.dto';
import {
  ICompanyPolicyHistoryDrawerData,
  ICompanyPolicyManageRow,
} from '../../types/company-policy.interface';
import { ECompanyPolicyMove } from '../../types/company-policy.enum';
import {
  movePolicyId,
  toPolicyManageRows,
} from '../../utils/company-policy.util';
import { CompanyPolicyHistoryComponent } from '../company-policy-history/company-policy-history.component';

/** HR's list of policy sections: order, edit, hide, delete and see each one's history. */
@Component({
  selector: 'app-manage-company-policy',
  imports: [PageHeaderComponent, ButtonComponent, StatusTagComponent],
  templateUrl: './manage-company-policy.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ManageCompanyPolicyComponent implements OnInit {
  private readonly companyPolicyService = inject(CompanyPolicyService);
  private readonly loadingService = inject(LoadingService);
  private readonly notificationService = inject(NotificationService);
  private readonly routerNavigationService = inject(RouterNavigationService);
  private readonly drawerService = inject(DrawerService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly destroyRef = inject(DestroyRef);

  protected readonly rows = signal<ICompanyPolicyManageRow[]>([]);
  protected readonly isLoaded = signal(false);
  protected readonly buttons = COMPANY_POLICY_ROW_BUTTONS;
  protected readonly text = COMPANY_POLICY_TEXT.MANAGE;
  protected readonly move = ECompanyPolicyMove;
  protected readonly pageHeaderConfig: IPageHeaderConfig = {
    title: COMPANY_POLICY_TEXT.MANAGE.TITLE,
    subtitle: COMPANY_POLICY_TEXT.MANAGE.SUBTITLE,
    showHeaderButton: true,
    headerButtonConfig: [
      {
        ...COMMON_PAGE_HEADER_ACTIONS.PAGE_HEADER_BUTTON_2,
        label: COMPANY_POLICY_TEXT.MANAGE.PREVIEW,
        icon: ICONS.ACTIONS.EYE,
        actionName: 'previewPolicies',
      },
      {
        ...COMMON_PAGE_HEADER_ACTIONS.PAGE_HEADER_BUTTON_1,
        label: COMPANY_POLICY_TEXT.MANAGE.ADD,
        actionName: 'addPolicy',
        permission: [APP_PERMISSION.COMPANY_POLICY.MANAGE],
      },
    ],
  };

  ngOnInit(): void {
    this.load();
  }

  private load(): void {
    this.loadingService.show(COMPANY_POLICY_MESSAGES.LOADING.LOAD);
    this.companyPolicyService
      .getAllPolicies()
      .pipe(
        finalize(() => {
          this.loadingService.hide();
          this.isLoaded.set(true);
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: policies => this.rows.set(toPolicyManageRows(policies)),
        error: () =>
          this.notificationService.error(COMPANY_POLICY_MESSAGES.ERROR.LOAD),
      });
  }

  protected onHeaderButtonClick(actionName: string): void {
    if (actionName === 'addPolicy') {
      this.navigateTo(ROUTES.COMPANY_POLICY.ADD);
    }
    if (actionName === 'previewPolicies') {
      this.navigateTo(ROUTES.COMPANY_POLICY.VIEW);
    }
  }

  protected onMove(
    row: ICompanyPolicyManageRow,
    move: ECompanyPolicyMove
  ): void {
    const ids = movePolicyId(
      this.rows().map(item => item.policy.id),
      row.policy.id,
      move
    );
    if (!ids) {
      return;
    }
    this.run(
      this.companyPolicyService.reorder({ ids }),
      COMPANY_POLICY_MESSAGES.LOADING.REORDER,
      COMPANY_POLICY_MESSAGES.ERROR.REORDER
    );
  }

  protected onHistory(row: ICompanyPolicyManageRow): void {
    const data: ICompanyPolicyHistoryDrawerData = { policyId: row.policy.id };
    this.drawerService.showDrawer(CompanyPolicyHistoryComponent, {
      header: COMPANY_POLICY_TEXT.HISTORY.HEADER(row.policy.title),
      subtitle: COMPANY_POLICY_TEXT.HISTORY.SUBTITLE,
      size: EDrawerSize.LARGE,
      componentData: data,
    });
  }

  protected onEdit(row: ICompanyPolicyManageRow): void {
    this.navigateTo(ROUTES.COMPANY_POLICY.EDIT, row.policy.id);
  }

  protected onToggle(row: ICompanyPolicyManageRow): void {
    const isActive = !row.policy.isActive;
    const dialogConfig = isActive
      ? COMPANY_POLICY_SHOW_DIALOG_CONFIG(row.policy.title)
      : COMPANY_POLICY_HIDE_DIALOG_CONFIG(row.policy.title);
    this.confirm(EButtonActionType.CHANGE_STATUS, dialogConfig, () =>
      this.run(
        this.companyPolicyService.changeStatus({ isActive }, row.policy.id),
        COMPANY_POLICY_MESSAGES.LOADING.STATUS,
        COMPANY_POLICY_MESSAGES.ERROR.STATUS
      )
    );
  }

  protected onDelete(row: ICompanyPolicyManageRow): void {
    this.confirm(
      EButtonActionType.DELETE,
      COMPANY_POLICY_DELETE_DIALOG_CONFIG(row.policy.title),
      () =>
        this.run(
          this.companyPolicyService.deletePolicy(row.policy.id),
          COMPANY_POLICY_MESSAGES.LOADING.DELETE,
          COMPANY_POLICY_MESSAGES.ERROR.DELETE
        )
    );
  }

  private confirm(
    actionType: EButtonActionType,
    dialogConfig: Partial<IDialogConfig>,
    onAccept: () => void
  ): void {
    this.confirmationDialogService.showConfirmationDialog(
      actionType,
      { dialogConfig, onAccept },
      null,
      false,
      false
    );
  }

  /** Runs one change, shows its message and reloads the list. */
  private run(
    request: Observable<ICompanyPolicyMessageResponseDto>,
    loadingMessage: Partial<ILoader>,
    errorMessage: string
  ): void {
    this.loadingService.show(loadingMessage);
    request
      .pipe(
        finalize(() => this.loadingService.hide()),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: response => {
          this.notificationService.success(response.message);
          this.load();
        },
        error: () => this.notificationService.error(errorMessage),
      });
  }

  private navigateTo(route: string, id?: string): void {
    void this.routerNavigationService.navigateToRoute([
      ROUTE_BASE_PATHS.COMPANY_POLICY,
      route,
      ...(id ? [id] : []),
    ]);
  }
}
