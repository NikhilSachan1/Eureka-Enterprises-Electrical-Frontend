import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  output,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { LoggerService } from '@core/services';
import { GalleryService, LoadingService } from '@shared/services';
import { ICONS } from '@shared/constants';
import { ButtonComponent } from '@shared/components/button/button.component';
import { DetailCardJobApplicationComponent } from '@features/recruitment-shared/components/detail-card-job-application/detail-card-job-application.component';
import { ResignationService } from '../../services/resignation.service';
import { RESIGNATION_CARD_BUTTONS } from '../../config/button/resignation-button.config';
import {
  RESIGNATION_LOADING,
  RESIGNATION_TEXT,
} from '../../constants/resignation.constants';
import { IResignationDto } from '../../types/resignation.dto';
import { toResignationCard } from '../../utils/resignation.util';

/** One resignation: status, dates, history and the acceptance letter. HR and the employee see the same card. */
@Component({
  selector: 'app-card-resignation',
  imports: [ButtonComponent, DetailCardJobApplicationComponent],
  templateUrl: './card-resignation.component.html',
  styleUrl: './card-resignation.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardResignationComponent {
  private readonly resignationService = inject(ResignationService);
  private readonly galleryService = inject(GalleryService);
  private readonly loadingService = inject(LoadingService);
  private readonly logger = inject(LoggerService);
  private readonly destroyRef = inject(DestroyRef);

  readonly resignation = input.required<IResignationDto>();
  /** The signed-in employee's own resignation. */
  readonly isMine = input(false);
  /** Off where the history is shown next to the card. */
  readonly hasHistory = input(true);
  /** Next to the status, e.g. "5 days left". */
  readonly flag = input<string | null>(null);
  readonly canWithdraw = input(false);
  readonly withdraw = output<void>();

  protected readonly icon = ICONS.EMPLOYEE.RESIGNATION;
  protected readonly buttons = RESIGNATION_CARD_BUTTONS;
  protected readonly card = computed(() =>
    toResignationCard(this.resignation())
  );

  /** The letter PDF opens in the shared gallery. */
  protected openLetter(): void {
    this.loadingService.show(RESIGNATION_LOADING.LETTER);
    this.resignationService
      .getLetter(this.resignation().id, this.isMine())
      .pipe(
        finalize(() => this.loadingService.hide()),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: ({ url }) =>
          this.galleryService.show([
            {
              mediaKey: RESIGNATION_TEXT.LETTER.FILE,
              actualMediaUrl: url,
            },
          ]),
        error: (error: unknown) =>
          this.logger.error('Could not open the acceptance letter', error),
      });
  }
}
