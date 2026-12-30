import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { formatDate } from '@angular/common';
import { APP_CONFIG } from '@core/config';
import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import { AppPermissionService } from '@core/services';
import { GetProjectTimelineComponent } from '@features/site-management/project-timeline/components/get-project-timeline/get-project-timeline.component';
import { EmptyMessagesComponent } from '@shared/components/empty-messages/empty-messages.component';
import { SectionLoaderComponent } from '@shared/components/section-loader/section-loader.component';
import { StatusTagComponent } from '@shared/components/status-tag/status-tag.component';
import { ICONS } from '@shared/constants';
import { IndianCurrencyPipe } from '@shared/pipes/indian-currency.pipe';
import { AvatarService } from '@shared/services';
import { TagModule } from 'primeng/tag';
import { ProjectWorkspaceContextService } from '../../services/project-workspace-context.service';
import { IProjectOverviewFact } from '../../types/project-overview-people.interface';
import { buildProjectOverviewPeople } from '../../utility/project-overview-people.util';
import { buildProjectOverviewSchedule } from '../../utility/project-overview-schedule.util';
import { ProjectDocumentStatusBlockComponent } from '../project-document-status-block/project-document-status-block.component';

/**
 * Overview tab of the project workspace: a banner with the project and its schedule, its key
 * details, document status PO by PO and recent activity, beside a column of the
 * contractors, vendors and staff (now and before) on the project.
 */
@Component({
  selector: 'app-project-workspace-overview',
  imports: [
    EmptyMessagesComponent,
    GetProjectTimelineComponent,
    ProjectDocumentStatusBlockComponent,
    SectionLoaderComponent,
    StatusTagComponent,
    TagModule,
  ],
  providers: [IndianCurrencyPipe],
  templateUrl: './project-workspace-overview.component.html',
  styleUrl: './project-workspace-overview.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectWorkspaceOverviewComponent {
  private readonly workspaceContext = inject(ProjectWorkspaceContextService);
  private readonly appPermissionService = inject(AppPermissionService);
  private readonly avatarService = inject(AvatarService);
  private readonly currencyPipe = inject(IndianCurrencyPipe);

  protected readonly icons = ICONS;

  /** The project applied in the workspace filter bar. */
  protected readonly projectId = this.workspaceContext.selectedProjectId;

  /** The overview of that project only: one still showing another project is not used. */
  protected readonly overview = computed(() => {
    const overview = this.workspaceContext.projectOverview();
    return overview &&
      this.workspaceContext.overviewSiteId() === this.projectId()
      ? overview
      : null;
  });

  protected readonly loading = this.workspaceContext.projectOverviewLoading;

  protected readonly site = computed(() => this.overview()?.site ?? null);

  protected readonly schedule = computed(() => {
    const site = this.site();
    return site
      ? buildProjectOverviewSchedule(site.startDate, site.endDate)
      : null;
  });

  /** Start and end of the schedule, as shown under the banner's progress bar. */
  protected readonly scheduleDates = computed(() => {
    const site = this.site();
    return {
      start: this.day(site?.startDate),
      end: this.day(site?.endDate),
    };
  });

  /** The project's details, each with its label, for the header. */
  protected readonly facts = computed((): IProjectOverviewFact[] => {
    const site = this.site();
    if (!site) {
      return [];
    }
    const address = [site.fullAddress, site.pincode]
      .filter(Boolean)
      .join(' – ');
    const facts: IProjectOverviewFact[] = [
      {
        key: 'company',
        label: 'Company',
        icon: 'pi pi-building-columns',
        value: site.company?.name ?? '—',
      },
      {
        key: 'manager',
        label: 'Site manager',
        icon: 'pi pi-user',
        value: site.managerName || '—',
        hint: site.managerContact ?? null,
        href: site.managerContact ? `tel:${site.managerContact}` : null,
      },
      {
        key: 'location',
        label: 'Location',
        icon: 'pi pi-map-marker',
        value: [site.city, site.state].filter(Boolean).join(', ') || '—',
        hint: address || null,
      },
    ];
    if (site.estimatedBudget) {
      facts.push({
        key: 'budget',
        label: 'Estimated budget',
        icon: 'pi pi-wallet',
        value:
          this.currencyPipe.transform(site.estimatedBudget, 'full') ||
          String(site.estimatedBudget),
      });
    }
    return facts;
  });

  private readonly people = computed(() =>
    buildProjectOverviewPeople(this.overview(), name =>
      this.avatarService.getAvatarFromName(name)
    )
  );

  /** Groups of the people panel, all shown together: contractors, vendors, site team. */
  protected readonly peopleGroups = computed(() =>
    Object.values(this.people())
  );

  protected readonly canViewTimeline = computed(() =>
    this.appPermissionService.hasPermission(APP_PERMISSION.PROJECT.TIMELINE)
  );

  private day(value: string | null | undefined): string {
    if (!value) {
      return '—';
    }
    try {
      return formatDate(
        value,
        APP_CONFIG.DATE_FORMATS.DEFAULT,
        APP_CONFIG.NUMBER_FORMATS.LOCALE
      );
    } catch {
      return value;
    }
  }
}
