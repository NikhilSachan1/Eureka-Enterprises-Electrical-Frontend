import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  effect,
  input,
  output,
  inject,
  OnDestroy,
} from '@angular/core';
import { Location, NgClass } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AppPermissionService } from '@core/services/app-permission.service';
import {
  IButtonConfig,
  IPageEmptyStateAction,
  IPageHeaderButtonConfig,
  IPageHeaderConfig,
  EButtonSeverity,
  EButtonVariant,
} from '@shared/types';
import { DEFAULT_PAGE_HEADER_CONFIG } from '@shared/config';
import { PageEmptyStateActionService } from '@shared/services/page-empty-state-action.service';
import { ButtonComponent } from '../button/button.component';
import { FinancialYearSwitcherComponent } from '../financial-year-switcher/financial-year-switcher.component';
import { ICONS } from '@shared/constants';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { PopoverModule } from 'primeng/popover';
import { COMMON_PAGE_HEADER_ACTIONS } from '@shared/config/common-page-header-actions.config';

@Component({
  selector: 'app-page-header',
  standalone: true,
  imports: [
    ButtonComponent,
    FinancialYearSwitcherComponent,
    FormsModule,
    NgClass,
    IconFieldModule,
    InputIconModule,
    InputTextModule,
    PopoverModule,
  ],
  templateUrl: './page-header.component.html',
  styleUrls: ['./page-header.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageHeaderComponent implements OnDestroy {
  private readonly location = inject(Location);
  private readonly appPermissionService = inject(AppPermissionService);
  private readonly changeDetectorRef = inject(ChangeDetectorRef);
  private readonly pageEmptyStateAction = inject(PageEmptyStateActionService);
  private appliedInitialSearch = false;

  // Input signals
  pageHeaderConfig = input<Partial<IPageHeaderConfig>>();
  /** Shown in the search box. Does not emit `onSearch`. */
  initialSearch = input('');

  protected finalPageHeaderConfig = computed(() => this.getPageHeaderConfig());
  protected goBackButtonConfig = computed(() => this.getGoBackButtonConfig());

  // Filter header buttons based on user permissions
  protected permittedHeaderButtons = computed(() =>
    this.getPermittedHeaderButtons()
  );

  /** One "New" button listing the header buttons, when the page asks and has several. */
  protected readonly buttonsAsMenu = computed(
    () =>
      !!this.finalPageHeaderConfig().groupHeaderButtons &&
      this.permittedHeaderButtons().length > 1
  );
  protected readonly newMenuButton = COMMON_PAGE_HEADER_ACTIONS.NEW_MENU;

  // Output signals
  headerButtonClick = output<string>();
  onSearch = output<string>();

  protected searchValue = '';
  private searchDebounceTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    effect(() => {
      const value = this.initialSearch().trim();
      if (!value || this.appliedInitialSearch) {
        return;
      }
      this.appliedInitialSearch = true;
      this.searchValue = value;
      this.changeDetectorRef.markForCheck();
    });

    // Offer the marked button (e.g. "Add Asset") to the page table's empty state.
    effect(onCleanup => {
      const button = this.permittedHeaderButtons().find(
        item => item.showInEmptyState
      );
      if (!button) {
        return;
      }
      const action: IPageEmptyStateAction = {
        button,
        run: () => this.headerButtonClick.emit(button.actionName ?? ''),
      };
      this.pageEmptyStateAction.set(action);
      onCleanup(() => this.pageEmptyStateAction.clear(action));
    });
  }

  ngOnDestroy(): void {
    clearTimeout(this.searchDebounceTimer);
  }

  protected onSearchInput(value: string): void {
    clearTimeout(this.searchDebounceTimer);
    this.searchDebounceTimer = setTimeout(() => {
      this.onSearch.emit(value.trim());
    }, 400);
  }

  protected getPageHeaderConfig(): IPageHeaderConfig {
    return {
      ...DEFAULT_PAGE_HEADER_CONFIG,
      ...this.pageHeaderConfig(),
    } as IPageHeaderConfig;
  }

  private getGoBackButtonConfig(): IButtonConfig {
    return {
      icon: ICONS.COMMON.ARROW_LEFT,
      severity: EButtonSeverity.SECONDARY,
      variant: EButtonVariant.TEXT,
    } as IButtonConfig;
  }

  // Returns only the buttons the user has permission to see
  private getPermittedHeaderButtons(): IPageHeaderButtonConfig[] {
    const config = this.finalPageHeaderConfig();
    if (!config.headerButtonConfig) {
      return [];
    }
    return this.appPermissionService.filterByPermission(
      config.headerButtonConfig
    );
  }

  protected onGoBackClick(): void {
    this.location.back();
  }
}
