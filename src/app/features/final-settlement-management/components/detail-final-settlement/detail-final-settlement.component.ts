import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  OnInit,
  signal,
} from '@angular/core';
import { NgClass } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';
import { LoggerService } from '@core/services';
import { AppPermissionService } from '@core/services/app-permission.service';
import { ICONS } from '@shared/constants';
import {
  AppConfigurationService,
  ConfirmationDialogService,
  GalleryService,
  LoadingService,
} from '@shared/services';
import { ESkeletonVariant } from '@shared/types/skeleton/skeleton.types';
import { ButtonComponent } from '@shared/components/button/button.component';
import { EmptyMessagesComponent } from '@shared/components/empty-messages/empty-messages.component';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { SkeletonComponent } from '@shared/components/skeleton/skeleton.component';
import { HistoryCardJobApplicationComponent } from '@features/recruitment-shared/components/history-card-job-application/history-card-job-application.component';
import { StatusPillJobApplicationComponent } from '@features/recruitment-shared/components/status-pill-job-application/status-pill-job-application.component';
import { FinalSettlementService } from '../../services/final-settlement.service';
import {
  SETTLEMENT_DOCUMENT_BUTTONS,
  SETTLEMENT_PAGE_BUTTONS,
  toSettlementActionButton,
} from '../../config/button/final-settlement-button.config';
import { SETTLEMENT_ACTION_DIALOG } from '../../config/dialog/final-settlement-action.config';
import { SETTLEMENT_PAGE_HEADER_CONFIG } from '../../config/table/get-final-settlement.config';
import {
  FINAL_SETTLEMENT_LOADING,
  SETTLEMENT_DOCUMENT_FILES,
} from '../../constants/final-settlement.constants';
import {
  SETTLEMENT_NO_STEP,
  SETTLEMENT_PAGE_TEXT,
} from '../../constants/final-settlement-page.constants';
import {
  IFinalSettlementDetailsDto,
  IFinalSettlementDto,
} from '../../types/final-settlement.dto';
import {
  EFinalSettlementAction,
  ESettlementDocument,
  ESettlementStep,
} from '../../types/final-settlement.enum';
import {
  ISettlementLabels,
  ISettlementLink,
} from '../../types/final-settlement.interface';
import {
  cancelBlockReason,
  toSettlementHistory,
} from '../../utils/final-settlement.util';
import {
  pageCloseBlockReason,
  stepToOpen,
  todayKey,
  toSettlementHero,
  toSettlementPage,
} from '../../utils/final-settlement-page.util';
import { StepFinalSettlementComponent } from '../step-final-settlement/step-final-settlement.component';

/** Page: what is left to do for one settlement, next to its calculation. */
@Component({
  selector: 'app-detail-final-settlement',
  imports: [
    NgClass,
    ButtonComponent,
    EmptyMessagesComponent,
    HistoryCardJobApplicationComponent,
    PageHeaderComponent,
    SkeletonComponent,
    StatusPillJobApplicationComponent,
    StepFinalSettlementComponent,
  ],
  templateUrl: './detail-final-settlement.component.html',
  styleUrl: './detail-final-settlement.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DetailFinalSettlementComponent implements OnInit {
  private readonly finalSettlementService = inject(FinalSettlementService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly appConfigurationService = inject(AppConfigurationService);
  private readonly appPermissionService = inject(AppPermissionService);
  private readonly galleryService = inject(GalleryService);
  private readonly loadingService = inject(LoadingService);
  private readonly logger = inject(LoggerService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  /** Route param. */
  readonly settlementId = input.required<string>();
  /** Query param, so coming back from another page shows the same step. */
  readonly step = input<string>();

  private readonly today = todayKey();
  private readonly details = signal<IFinalSettlementDetailsDto | null>(null);
  protected readonly settlement = signal<IFinalSettlementDto | null>(null);
  protected readonly isLoading = signal(false);

  protected readonly icons = ICONS;
  protected readonly text = SETTLEMENT_PAGE_TEXT;
  protected readonly buttons = SETTLEMENT_PAGE_BUTTONS;
  protected readonly skeleton = ESkeletonVariant;
  protected readonly pageHeaderConfig = SETTLEMENT_PAGE_HEADER_CONFIG;

  private readonly labels = computed(
    (): ISettlementLabels => ({
      expenseCategories: this.appConfigurationService.expenseCategories(),
      payrollStatuses: this.appConfigurationService.payrollStatus(),
    })
  );

  protected readonly page = computed(() => {
    const settlement = this.settlement();
    const details = this.details();
    return settlement && details
      ? toSettlementPage(settlement, details, this.labels(), this.today)
      : null;
  });
  protected readonly hero = computed(() => {
    const settlement = this.settlement();
    return settlement ? toSettlementHero(settlement) : null;
  });
  protected readonly history = computed(() => {
    const settlement = this.settlement();
    return settlement ? toSettlementHistory(settlement) : [];
  });
  /** One step is open at a time: the next thing to do, unless the user picks another. */
  protected readonly openStep = computed(() =>
    stepToOpen(this.page()?.steps ?? [], this.step())
  );

  private readonly closeBlockReason = computed(() => {
    const settlement = this.settlement();
    const page = this.page();
    return settlement && page
      ? pageCloseBlockReason(settlement, page.steps, this.today)
      : undefined;
  });
  protected readonly actions = computed(() => {
    const settlement = this.settlement();
    return settlement
      ? [
          toSettlementActionButton(
            EFinalSettlementAction.CLOSE,
            this.closeBlockReason()
          ),
          toSettlementActionButton(
            EFinalSettlementAction.CANCEL,
            cancelBlockReason(settlement)
          ),
        ].filter(({ button }) =>
          this.appPermissionService.hasAnyPermission(button.permission ?? [])
        )
      : [];
  });
  /** Above the buttons of a draft: what is still missing, or that it is ready. */
  protected readonly closeNote = computed(() => {
    if (!this.settlement()?.canSettle) {
      return null;
    }
    const reason = this.closeBlockReason();
    return { text: reason ?? this.text.READY, isReady: !reason };
  });
  protected readonly documents = computed(() =>
    this.settlement()?.hasDocuments ? SETTLEMENT_DOCUMENT_BUTTONS : []
  );

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.isLoading.set(true);
    const settlementId = this.settlementId();
    forkJoin({
      settlement: this.finalSettlementService.getOne(settlementId),
      details: this.finalSettlementService.getDetails(settlementId),
    })
      .pipe(
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: ({ settlement, details }) => {
          this.settlement.set(settlement);
          this.details.set(details);
        },
        error: (error: unknown) =>
          this.logger.error('Could not load the settlement', error),
      });
  }

  protected toggleStep(step: ESettlementStep): void {
    this.showStep(step === this.openStep() ? SETTLEMENT_NO_STEP : step);
  }

  /** null: whatever is next. */
  private showStep(step: string | null): void {
    void this.router.navigate([], {
      queryParams: { step },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  protected openLink({ segments, queryParams }: ISettlementLink): void {
    void this.router.navigate(segments, { queryParams });
  }

  protected openAction(settlementAction: EFinalSettlementAction): void {
    const { actionType, dialog } = SETTLEMENT_ACTION_DIALOG[settlementAction];
    this.confirmationDialogService.showConfirmationDialog(
      actionType,
      dialog,
      null,
      false,
      false,
      {
        settlementAction,
        selectedRecord: [this.settlement()],
        onSuccess: () => {
          this.showStep(null);
          this.load();
        },
      }
    );
  }

  /** The PDF opens in the shared gallery. */
  protected openDocument(document: ESettlementDocument): void {
    this.loadingService.show(FINAL_SETTLEMENT_LOADING.DOCUMENT);
    this.finalSettlementService
      .getDocument(this.settlementId(), document)
      .pipe(
        finalize(() => this.loadingService.hide()),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: ({ url }) =>
          this.galleryService.show([
            {
              mediaKey: SETTLEMENT_DOCUMENT_FILES[document],
              actualMediaUrl: url,
            },
          ]),
        error: (error: unknown) =>
          this.logger.error('Could not open the settlement document', error),
      });
  }
}
