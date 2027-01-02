import { CurrencyPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  signal,
  viewChild,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { APP_CONFIG } from '@core/config';
import { LoggerService } from '@core/services';
import { ProjectWorkspaceContextService } from '@features/site-management/project-management/services/project-workspace-context.service';
import { EmptyMessagesComponent } from '@shared/components/empty-messages/empty-messages.component';
import { SectionLoaderComponent } from '@shared/components/section-loader/section-loader.component';
import { ICONS } from '@shared/constants';
import { finalize } from 'rxjs';
import { ProjectProfitabilityService } from '../../services/project-profitability.service';
import {
  IProjectProfitabilityGetFormDto,
  IProjectProfitabilityGetResponseDto,
} from '../../types/project-profitability.dto';
import {
  IProjectProfitabilityReport,
  TProfitabilityParty,
  TProfitabilityPaymentFilter,
} from '../../types/project-profitability.interface';
import { buildProfitabilityView } from '../../utility/profitability-view.util';
import { ProfitabilityDetailsComponent } from '../profitability-details/profitability-details.component';
import { ProfitabilityLedgerComponent } from '../profitability-ledger/profitability-ledger.component';
import { ProfitabilityMoneySplitComponent } from '../profitability-money-split/profitability-money-split.component';

@Component({
  selector: 'app-get-profitability',
  imports: [
    CurrencyPipe,
    EmptyMessagesComponent,
    ProfitabilityDetailsComponent,
    ProfitabilityLedgerComponent,
    ProfitabilityMoneySplitComponent,
    SectionLoaderComponent,
  ],
  templateUrl: './get-profitability.component.html',
  styleUrl: './get-profitability.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GetProfitabilityComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly logger = inject(LoggerService);
  private readonly projectProfitabilityService = inject(
    ProjectProfitabilityService
  );
  private readonly workspaceContext = inject(ProjectWorkspaceContextService);

  protected readonly icons = ICONS;
  protected readonly currency = APP_CONFIG.CURRENCY_CONFIG.DEFAULT;
  protected readonly locale = APP_CONFIG.NUMBER_FORMATS.LOCALE;
  protected readonly isLoading = signal(false);
  protected readonly report = signal<IProjectProfitabilityReport | null>(null);
  /** What the page shows, worked out from the report. */
  protected readonly view = computed(() => {
    const report = this.report();
    return report ? buildProfitabilityView(report) : null;
  });
  protected readonly hasSelectedProject =
    this.workspaceContext.selectedProjectId;
  /** Open tab of the entries. */
  protected readonly party = signal<TProfitabilityPaymentFilter>('all');
  private readonly details = viewChild<unknown, ElementRef<HTMLElement>>(
    'details',
    { read: ElementRef }
  );

  constructor() {
    effect(() => {
      const projectId = this.workspaceContext.selectedProjectId();
      this.workspaceContext.filterSubmitVersion();

      if (!projectId) {
        this.report.set(null);
        return;
      }

      untracked(() => this.loadProjectProfitability(projectId));
    });
  }

  /** Opens a party's entries and brings them into view. */
  protected showEntries(party: TProfitabilityParty): void {
    this.party.set(party);
    requestAnimationFrame(() =>
      this.details()?.nativeElement.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    );
  }

  private loadProjectProfitability(projectId: string): void {
    this.isLoading.set(true);
    this.report.set(null);
    this.party.set('all');

    const paramData: IProjectProfitabilityGetFormDto = {
      projectName: projectId,
    };

    this.projectProfitabilityService
      .getProjectProfitability(paramData)
      .pipe(
        finalize(() => {
          this.isLoading.set(false);
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: IProjectProfitabilityGetResponseDto) => {
          this.report.set(response);
          this.logger.logUserAction(
            'Project profitability loaded successfully'
          );
        },
        error: error => {
          this.report.set(null);
          this.logger.logUserAction(
            'Failed to load project profitability',
            error
          );
        },
      });
  }
}
