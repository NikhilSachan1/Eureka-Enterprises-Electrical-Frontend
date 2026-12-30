import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import { AppPermissionService, LoggerService } from '@core/services';
import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';
import { IndianCurrencyPipe } from '@shared/pipes/indian-currency.pipe';
import { AppConfigurationService } from '@shared/services';
import { IProjectOverviewGetResponseDto } from '../../types/project.dto';
import { IProject } from '../../types/project.interface';
import {
  IProjectDocumentBreakdownCell,
  IDocStatusSideCard,
  IProjectDocumentStatusTarget,
  IProjectPoBreakdownSnapshot,
} from '../../types/project-document-status.interface';
import { DocumentStatusService } from '../../services/document-status.service';
import { ProjectWorkspaceDocumentStatusService } from '../../services/project-workspace-document-status.service';
import { ProjectListInsightsService } from '../../services/project-list-insights.service';
import {
  buildDocumentStatusTargetFromOverview,
  emptyDocumentBreakdownCell,
  hasDocumentStatusStakeholders,
  mapBreakdownResponse,
  PO_BREAKDOWN_PAGE_SIZE,
  toDocumentStatusTarget,
} from '../../utility/project-document-status.util';
import { getProjectDocContextAvailability } from '../../utility/project-doc-context.util';
import { ProjectDocumentStatusComponent } from '../project-document-status/project-document-status.component';
import { ProjectDocumentStatusDetailComponent } from '../project-document-status-detail/project-document-status-detail.component';

@Component({
  selector: 'app-project-document-status-block',
  imports: [
    IndianCurrencyPipe,
    ProjectDocumentStatusComponent,
    ProjectDocumentStatusDetailComponent,
  ],
  templateUrl: './project-document-status-block.component.html',
  styleUrl: './project-document-status-block.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectDocumentStatusBlockComponent {
  private readonly documentStatusService = inject(DocumentStatusService);
  private readonly workspaceDocumentStatus = inject(
    ProjectWorkspaceDocumentStatusService,
    { optional: true }
  );
  /** In the project list: one batched call for all rows instead of one per row. */
  private readonly listInsights = inject(ProjectListInsightsService, {
    optional: true,
  });
  private readonly appConfigurationService = inject(AppConfigurationService);
  private readonly logger = inject(LoggerService);
  private readonly appPermissionService = inject(AppPermissionService);
  private readonly destroyRef = inject(DestroyRef);

  readonly project = input<IProject | IProjectDocumentStatusTarget | null>(
    null
  );
  readonly projectId = input<string | null | undefined>(null);
  readonly overview = input<IProjectOverviewGetResponseDto | null>(null);
  readonly showHeader = input(false);
  readonly embedded = input(false);
  readonly showAction = input(true);
  /**
   * `summary`: the compact status with one button for the detail. `cards`: a card per side
   * (contractor, vendor) with its counts, each opening the detail on that side.
   */
  readonly layout = input<'summary' | 'cards'>('summary');
  readonly missingStageLabel = input<string | null>(null);
  readonly logSource = input('project-document-status-block');

  protected readonly localBreakdown = signal<IProjectDocumentBreakdownCell>(
    emptyDocumentBreakdownCell()
  );
  protected readonly breakdown = computed((): IProjectDocumentBreakdownCell => {
    if (this.workspaceDocumentStatus) {
      return this.workspaceDocumentStatus.breakdown();
    }
    if (this.listInsights) {
      return this.listBreakdown();
    }
    return this.localBreakdown();
  });

  /** This row's share of the list's batched PO breakdown. */
  private readonly listBreakdown = computed(
    (): IProjectDocumentBreakdownCell => {
      const project = this.resolvedProject();
      const entry = project
        ? this.listInsights?.docStatusOf(project.id)
        : undefined;
      if (!project || !entry || entry.loading) {
        // Not asked for yet counts as loading, so the row never flashes "all in order".
        return emptyDocumentBreakdownCell(!entry || !!entry.loading);
      }
      if (entry.error || !entry.data) {
        return { ...emptyDocumentBreakdownCell(false), error: true };
      }
      return mapBreakdownResponse(entry.data, project);
    }
  );
  protected readonly detailVisible = signal(false);
  /** Side the detail opens on, from a side card; null lets the user switch. */
  protected readonly detailContext = signal<EDocContext | null>(null);
  protected readonly detailSnapshot =
    signal<IProjectPoBreakdownSnapshot | null>(null);

  private loadVersion = 0;

  protected readonly resolvedProject = computed(
    (): IProjectDocumentStatusTarget | null => {
      const directProject = this.project();
      if (directProject) {
        return toDocumentStatusTarget(directProject);
      }

      const id = this.projectId();
      const overview = this.overview();
      if (!id || !overview) {
        return null;
      }

      return buildDocumentStatusTargetFromOverview(
        id,
        overview,
        this.appConfigurationService.projectStatus()
      );
    }
  );

  protected readonly isVisible = computed(() => {
    const project = this.resolvedProject();
    return (
      this.appPermissionService.hasPermission(
        APP_PERMISSION.UI.PROJECT.DOCUMENT_STATUS
      ) &&
      !!project &&
      hasDocumentStatusStakeholders(project)
    );
  });

  /** Cards layout: the sides this project has, each with its counts. */
  protected readonly sideCards = computed((): IDocStatusSideCard[] => {
    const availability = this.docContextAvailability();
    const cell = this.breakdown();
    const cards: IDocStatusSideCard[] = [];
    const card = (
      context: EDocContext,
      title: string,
      icon: string,
      tone: IDocStatusSideCard['tone'],
      amountLabel: string
    ): IDocStatusSideCard => {
      const isSales = context === EDocContext.SALES;
      const status = isSales ? cell.sales : cell.purchase;
      const snapshot = isSales ? cell.snapshot?.sales : cell.snapshot?.purchase;
      return {
        context,
        title,
        icon,
        tone,
        amountLabel,
        status,
        poCount: snapshot ? snapshot.totalRecords : null,
        allClear:
          !status.missingDocsCount &&
          !status.pendingApprovalsCount &&
          !status.toBeInvoicedAmount,
      };
    };
    if (availability.hasContractor) {
      cards.push(
        card(
          EDocContext.SALES,
          'Contractor documents',
          'pi pi-users',
          'contractor',
          'To invoice'
        )
      );
    }
    if (availability.hasVendor) {
      cards.push(
        card(
          EDocContext.PURCHASE,
          'Vendor documents',
          'pi pi-truck',
          'vendor',
          'Invoice to pay'
        )
      );
    }
    return cards;
  });

  protected readonly docContextAvailability = computed(() => {
    const project = this.resolvedProject();
    return project
      ? getProjectDocContextAvailability(project)
      : { hasContractor: false, hasVendor: false };
  });

  constructor() {
    effect(() => {
      if (this.workspaceDocumentStatus) {
        return;
      }

      const project = this.resolvedProject();

      if (this.listInsights) {
        if (project && this.isVisible()) {
          const insights = this.listInsights;
          untracked(() => insights.requestDocStatus(project.id));
        }
        return;
      }

      const version = ++this.loadVersion;

      if (!project || !this.isVisible()) {
        this.localBreakdown.set(emptyDocumentBreakdownCell());
        return;
      }

      this.localBreakdown.set(emptyDocumentBreakdownCell(true));

      this.documentStatusService
        .getPoBreakdown({
          siteId: [project.id],
          page: 1,
          pageSize: PO_BREAKDOWN_PAGE_SIZE,
        })
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: response => {
            if (version !== this.loadVersion) {
              return;
            }

            this.localBreakdown.set(mapBreakdownResponse(response, project));
          },
          error: error => {
            if (version !== this.loadVersion) {
              return;
            }

            this.localBreakdown.set({
              ...emptyDocumentBreakdownCell(false),
              error: true,
            });
            this.logger.error(
              'Failed to load project document breakdown',
              error
            );
          },
        });
    });
  }

  protected onViewDetails(): void {
    const project = this.resolvedProject();
    if (!project) {
      return;
    }

    this.detailSnapshot.set(this.breakdown().snapshot);
    this.detailVisible.set(true);
    this.logger.logUserAction('Document status view details opened', {
      projectId: project.id,
      source: this.logSource(),
    });
  }

  /** A side card: the detail, on that side only. */
  protected onViewSide(context: EDocContext): void {
    this.detailContext.set(context);
    this.onViewDetails();
  }

  protected onDetailVisibleChange(visible: boolean): void {
    this.detailVisible.set(visible);
    if (!visible) {
      this.detailSnapshot.set(null);
      this.detailContext.set(null);
    }
  }
}
