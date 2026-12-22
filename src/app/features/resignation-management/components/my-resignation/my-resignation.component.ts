import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { LoggerService } from '@core/services';
import { ConfirmationDialogService, LoadingService } from '@shared/services';
import { ICONS } from '@shared/constants';
import { EButtonActionType, IPageHeaderConfig } from '@shared/types';
import { EmptyMessagesComponent } from '@shared/components/empty-messages/empty-messages.component';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { HistoryCardJobApplicationComponent } from '@features/recruitment-shared/components/history-card-job-application/history-card-job-application.component';
import { ResignationService } from '../../services/resignation.service';
import { RESIGNATION_REASON_DIALOG_CONFIG } from '../../config/dialog/resignation-action.config';
import {
  RESIGNATION_LOADING,
  RESIGNATION_TEXT,
} from '../../constants/resignation.constants';
import {
  IMyResignationResponseDto,
  IResignationDto,
} from '../../types/resignation.dto';
import { EResignationReasonAction } from '../../types/resignation.enum';
import { CardResignationComponent } from '../card-resignation/card-resignation.component';
import {
  lastDayCountdown,
  toResignationHistory,
} from '../../utils/resignation.util';
import { NextStepsResignationComponent } from '../next-steps-resignation/next-steps-resignation.component';
import { OwnSettlementResignationComponent } from '../own-settlement-resignation/own-settlement-resignation.component';
import { SubmitResignationComponent } from '../submit-resignation/submit-resignation.component';

/** The signed-in employee's own resignation: the form, then where it stands. */
@Component({
  selector: 'app-my-resignation',
  imports: [
    PageHeaderComponent,
    EmptyMessagesComponent,
    CardResignationComponent,
    HistoryCardJobApplicationComponent,
    NextStepsResignationComponent,
    OwnSettlementResignationComponent,
    SubmitResignationComponent,
  ],
  templateUrl: './my-resignation.component.html',
  styleUrl: './my-resignation.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MyResignationComponent implements OnInit {
  private readonly resignationService = inject(ResignationService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly loadingService = inject(LoadingService);
  private readonly logger = inject(LoggerService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly panel = signal<IMyResignationResponseDto | null>(null);
  protected readonly history = computed(() => {
    const current = this.panel()?.current;
    return current ? toResignationHistory(current) : [];
  });
  protected readonly countdown = computed(() => {
    const panel = this.panel();
    return panel?.current ? lastDayCountdown(panel.current, panel.today) : null;
  });
  protected readonly text = RESIGNATION_TEXT.MINE;
  protected readonly icon = ICONS.EMPLOYEE.RESIGNATION;
  protected readonly pageHeaderConfig: Partial<IPageHeaderConfig> = {
    title: RESIGNATION_TEXT.MINE.TITLE,
    subtitle: RESIGNATION_TEXT.MINE.SUBTITLE,
  };

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.loadingService.show(RESIGNATION_LOADING.LOAD);
    this.resignationService
      .getMyResignation()
      .pipe(
        finalize(() => this.loadingService.hide()),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: panel => this.panel.set(panel),
        error: (error: unknown) =>
          this.logger.error('Could not load the resignation', error),
      });
  }

  protected onWithdraw(resignation: IResignationDto): void {
    this.confirmationDialogService.showConfirmationDialog(
      EButtonActionType.CANCEL,
      RESIGNATION_REASON_DIALOG_CONFIG[EResignationReasonAction.WITHDRAW],
      null,
      false,
      false,
      {
        selectedRecord: [resignation],
        reasonAction: EResignationReasonAction.WITHDRAW,
        onSuccess: () => this.load(),
      }
    );
  }
}
