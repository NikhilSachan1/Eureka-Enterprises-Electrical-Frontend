import {
  Component,
  input,
  computed,
  linkedSignal,
  signal,
  output,
  OnInit,
  inject,
  ChangeDetectionStrategy,
  DestroyRef,
} from '@angular/core';
import { trigger, transition, style, animate } from '@angular/animations';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  RouterModule,
  Router,
  ActivatedRoute,
  NavigationEnd,
} from '@angular/router';
import { NgClass } from '@angular/common';
import { filter } from 'rxjs/operators';
import { TabsModule } from 'primeng/tabs';
import { BadgeModule } from 'primeng/badge';
import { TooltipModule } from 'primeng/tooltip';
import { Popover, PopoverModule } from 'primeng/popover';
import { isDocTabQueryKey } from '@shared/constants';
import { TABLE_PAGE_QUERY_KEY } from '@shared/utility/search-filter-query-params.util';
import {
  ITabChange,
  ITabItem,
  ITabSection,
  ETabMode,
  ETabLayout,
  ETabTier,
} from '@shared/types';
import {
  findActiveTabRoute,
  groupTabSections,
  readCollapsedPreference,
  writeCollapsedPreference,
} from '@shared/utility/nav-tabs.util';

@Component({
  selector: 'app-nav-tabs',
  standalone: true,
  imports: [
    RouterModule,
    TabsModule,
    BadgeModule,
    TooltipModule,
    PopoverModule,
    NgClass,
  ],
  templateUrl: './nav-tabs.component.html',
  styleUrl: './nav-tabs.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [
    // Opacity only — translateY read as extra “jerk” with router swaps + scroll.
    trigger('routeOutletFade', [
      transition('* => *', [
        style({ opacity: 0.92 }),
        animate('140ms cubic-bezier(0.4, 0, 0.2, 1)', style({ opacity: 1 })),
      ]),
    ]),
  ],
})
export class NavTabsComponent implements OnInit {
  tabs = input.required<ITabItem[]>();
  tabMode = input<ETabMode>(ETabMode.ROUTER_OUTLET);
  layout = input<ETabLayout>(ETabLayout.HORIZONTAL);
  tier = input<ETabTier>(ETabTier.PRIMARY);
  /**
   * Content mode only. When false, the active tab stays in the component and
   * the `tab` query param is left alone, so several tab sets can share a page.
   */
  syncUrl = input<boolean>(true);
  /** Content mode only. When set, the parent owns which tab is active. */
  activeRoute = input<string | undefined>(undefined);
  /** Content mode only. Tab opened when the URL has no valid `tab` param. */
  defaultTabIndex = input<number>(0);
  /** Vertical layout only: shows a button that folds the sidebar down to its icons. */
  collapsible = input<boolean>(false);
  /** Vertical layout only: localStorage key that remembers the folded sidebar between visits. */
  collapseStorageKey = input<string | undefined>(undefined);
  allTabMode = ETabMode;
  protected readonly tabLayout = ETabLayout;
  protected readonly tabTier = ETabTier;

  protected readonly isSecondary = computed(
    () => this.tier() === ETabTier.SECONDARY
  );

  protected readonly isRouterOutletMode = computed(
    () => this.tabMode() === ETabMode.ROUTER_OUTLET
  );

  tabChanged = output<ITabChange>();

  /** URL used for outlet fade + active tab; protected for template binding. */
  protected readonly currentRoute = signal<string>('');
  protected selectedTabIndex = signal<number>(0);

  /**
   * Dropped on tab change: the open tab's own search and filters, and the table page — the next tab is a
   * different list, so it opens on its first page instead of the page the last tab was on.
   * The page size is kept; it is the user's preference, not a position in one list.
   */
  protected readonly tabSwitchQueryParams = computed(
    (): Record<string, null> => ({
      ...Object.fromEntries(
        Object.keys(this.router.parseUrl(this.currentRoute()).queryParams)
          .filter(isDocTabQueryKey)
          .map(key => [key, null])
      ),
      [TABLE_PAGE_QUERY_KEY]: null,
    })
  );

  /** The open view, without its filters: only another view fades in, not every search. */
  protected readonly currentPath = computed(
    () => this.currentRoute().split(/[?#]/)[0]
  );

  private router = inject(Router);
  /** Host route for relative `routerLink` when using `ROUTER_OUTLET` mode. */
  protected readonly route = inject(ActivatedRoute);
  private destroyRef = inject(DestroyRef);

  protected readonly visibleTabs = computed(() =>
    this.tabs().filter(tab => tab.visible !== false)
  );

  /** Vertical layout: the visible tabs under their group headings. */
  protected readonly sections = computed((): ITabSection[] =>
    groupTabSections(this.visibleTabs())
  );

  /** Vertical layout: sidebar folded down to its icons. */
  protected readonly collapsed = signal(false);

  /** Menu layout: the bar's active tab, which is the open tab or the group holding it. */
  private readonly menuActiveValue = computed((): string => {
    const active = this.currentActiveTab();
    const group = this.sections().find(
      section =>
        !!section.label && section.tabs.some(tab => tab.route === active)
    );
    return group?.key ?? active;
  });

  /**
   * Menu layout: the bar's value. Clicking a group's tab selects it in p-tabs before a view is
   * picked, so closing its dropdown sets the value back to the open tab's.
   */
  protected readonly menuTabValue = linkedSignal(() => this.menuActiveValue());

  protected resetMenuTabValue(): void {
    this.menuTabValue.set(this.menuActiveValue());
  }

  /** Menu layout: a plain tab on the bar opens its route. */
  protected openMenuTab(tab: ITabItem): void {
    if (tab.disabled || this.currentActiveTab() === tab.route) {
      return;
    }
    void this.router.navigate([tab.route], {
      relativeTo: this.route,
      queryParams: this.tabSwitchQueryParams(),
      queryParamsHandling: 'merge',
    });
  }

  /** Menu layout: the open tab when it belongs to this group, so its tab shows it. */
  protected activeTabIn(section: ITabSection): ITabItem | undefined {
    const active = this.currentActiveTab();
    return section.tabs.find(tab => tab.route === active);
  }

  /** Menu layout: a tab picked from a group's dropdown closes it. */
  protected onMenuTabClick(tab: ITabItem, popover: Popover): void {
    popover.hide();
    this.onTabClick(tab, this.visibleTabs().indexOf(tab));
  }

  protected toggleCollapsed(): void {
    const next = !this.collapsed();
    this.collapsed.set(next);
    writeCollapsedPreference(this.collapseStorageKey(), next);
  }

  ngOnInit(): void {
    if (this.collapsible()) {
      this.collapsed.set(readCollapsedPreference(this.collapseStorageKey()));
    }

    if (this.tabMode() === this.allTabMode.CONTENT) {
      if (this.syncUrl()) {
        this.initializeContentTab();
      }
    } else {
      this.currentRoute.set(this.router.url);
      this.redirectToFirstVisibleTabIfAtParent(this.router.url);

      this.router.events
        .pipe(
          filter(
            (event): event is NavigationEnd => event instanceof NavigationEnd
          ),
          takeUntilDestroyed(this.destroyRef)
        )
        .subscribe((event: NavigationEnd) => {
          this.currentRoute.set(event.url);
          this.redirectToFirstVisibleTabIfAtParent(event.urlAfterRedirects);
        });
    }
  }

  /** When the URL ends at this tab host route, open the first visible child tab. */
  private redirectToFirstVisibleTabIfAtParent(url: string): void {
    const parentPath = this.route.snapshot.routeConfig?.path;
    const firstTab = this.visibleTabs()[0];

    if (!parentPath || !firstTab) {
      return;
    }

    const segments = url.split('?')[0].split('/').filter(Boolean);
    if (segments.at(-1) !== parentPath) {
      return;
    }

    void this.router.navigate([firstTab.route], {
      relativeTo: this.route,
      replaceUrl: true,
      queryParamsHandling: 'preserve',
    });
  }

  protected currentActiveTab = computed(() => {
    const tabs = this.visibleTabs();

    if (this.tabMode() === this.allTabMode.ROUTER_OUTLET) {
      return findActiveTabRoute(tabs, this.currentRoute());
    }

    const controlledRoute = this.activeRoute();
    if (controlledRoute && tabs.some(tab => tab.route === controlledRoute)) {
      return controlledRoute;
    }

    return tabs[this.selectedTabIndex()]?.route || tabs[0]?.route || '';
  });

  onTabClick(tab: ITabItem, index: number): void {
    if (this.tabMode() === this.allTabMode.CONTENT) {
      this.selectedTabIndex.set(index);
      if (this.syncUrl()) {
        this.updateUrlWithoutNavigation(index);
      }
      this.tabChanged.emit({ tab, index });
      return;
    }

    if (
      this.layout() !== ETabLayout.HORIZONTAL ||
      this.currentActiveTab() === tab.route
    ) {
      return;
    }

    void this.router.navigate([tab.route], {
      relativeTo: this.route,
      queryParams: this.tabSwitchQueryParams(),
      queryParamsHandling: 'merge',
    });
  }

  private initializeContentTab(): void {
    const tabIndex = this.resolveContentTabIndex();
    this.selectedTabIndex.set(tabIndex);
    this.updateUrlWithoutNavigation(tabIndex);
    this.setActiveTabByIndex(tabIndex);
    this.followExternalTabParam();
  }

  /**
   * A link to this same page with another `?tab=` (page search, a dashboard card) reuses
   * the component, so the param change is picked up here instead of on init.
   */
  private followExternalTabParam(): void {
    this.route.queryParamMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(params => {
        const tabIndex = parseInt(params.get('tab') ?? '', 10);
        if (
          isNaN(tabIndex) ||
          tabIndex === this.selectedTabIndex() ||
          tabIndex < 0 ||
          tabIndex >= this.visibleTabs().length
        ) {
          return;
        }
        this.selectedTabIndex.set(tabIndex);
        this.setActiveTabByIndex(tabIndex);
      });
  }

  private resolveContentTabIndex(): number {
    const tabCount = this.visibleTabs().length;
    if (tabCount === 0) {
      return 0;
    }

    const tabIndexParam = this.route.snapshot.queryParams['tab'];
    if (
      tabIndexParam === undefined ||
      tabIndexParam === null ||
      tabIndexParam === ''
    ) {
      return this.defaultTabIndex();
    }

    const tabIndex = parseInt(String(tabIndexParam), 10);
    if (isNaN(tabIndex) || tabIndex < 0 || tabIndex >= tabCount) {
      return this.defaultTabIndex();
    }

    return tabIndex;
  }

  private updateUrlWithoutNavigation(tabIndex: number): void {
    const currentTab = this.route.snapshot.queryParamMap.get('tab');
    if (currentTab === String(tabIndex)) {
      return;
    }

    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { tab: String(tabIndex) },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  private setActiveTabByIndex(index: number): void {
    const tab = this.visibleTabs()[index];
    if (tab) {
      this.tabChanged.emit({ tab, index });
    }
  }
}
