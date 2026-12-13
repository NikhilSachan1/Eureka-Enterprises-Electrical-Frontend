import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { FormBase } from '@shared/base/form.base';
import { ConfirmationDialogService } from '@shared/services';
import { FORM_VALIDATION_MESSAGES, ICONS } from '@shared/constants';
import { StatusTagComponent } from '@shared/components/status-tag/status-tag.component';
import { McqQuestionService } from '../../services/mcq-question.service';
import {
  MCQ_QUESTION_ACTIVE_LABELS,
  MCQ_QUESTION_MESSAGES,
} from '../../constants/mcq-question.constants';
import {
  IMcqQuestionChangeStatusRequestDto,
  IMcqQuestionGetBaseResponseDto,
} from '../../types/mcq-question.dto';

/** Dialog body: flip a question between active and inactive. */
@Component({
  selector: 'app-change-status-mcq-question',
  imports: [StatusTagComponent],
  templateUrl: './change-status-mcq-question.component.html',
  styleUrl: './change-status-mcq-question.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChangeStatusMcqQuestionComponent
  extends FormBase<IMcqQuestionChangeStatusRequestDto>
  implements OnInit
{
  private readonly mcqQuestionService = inject(McqQuestionService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );

  protected readonly selectedRecord =
    input.required<IMcqQuestionGetBaseResponseDto[]>();
  protected readonly onSuccess = input<() => void>();

  protected readonly ICONS = ICONS;
  protected readonly record = computed(() => this.selectedRecord()[0]);
  private readonly willBeActive = computed(() => !this.record()?.isActive);
  protected readonly currentLabel = computed(() =>
    this.record()?.isActive
      ? MCQ_QUESTION_ACTIVE_LABELS.ACTIVE
      : MCQ_QUESTION_ACTIVE_LABELS.INACTIVE
  );
  protected readonly newLabel = computed(() =>
    this.willBeActive()
      ? MCQ_QUESTION_ACTIVE_LABELS.ACTIVE
      : MCQ_QUESTION_ACTIVE_LABELS.INACTIVE
  );
  protected readonly hint = computed(() =>
    this.willBeActive()
      ? MCQ_QUESTION_MESSAGES.STATUS_HINT.ACTIVATE
      : MCQ_QUESTION_MESSAGES.STATUS_HINT.DEACTIVATE
  );

  ngOnInit(): void {
    if (!this.selectedRecord()?.length) {
      this.notificationService.error(
        FORM_VALIDATION_MESSAGES.SOMETHING_WENT_WRONG
      );
      this.logger.error('No question given to the change-status dialog');
    }
  }

  onDialogAccept(): void {
    this.handleSubmit();
  }

  protected override handleSubmit(): void {
    const record = this.record();
    if (!record) {
      return;
    }
    this.loadingService.show(MCQ_QUESTION_MESSAGES.LOADING.STATUS);
    this.mcqQuestionService
      .changeQuestionStatus({ isActive: this.willBeActive() }, record.id)
      .pipe(
        finalize(() => {
          this.loadingService.hide();
          this.isSubmitting.set(false);
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: response => {
          this.notificationService.success(response.message);
          this.onSuccess()?.();
          this.confirmationDialogService.closeDialog();
        },
        error: (error: unknown) => {
          this.logger.error('Failed to change question status', error);
          this.notificationService.error(MCQ_QUESTION_MESSAGES.ERROR.STATUS);
        },
      });
  }
}
