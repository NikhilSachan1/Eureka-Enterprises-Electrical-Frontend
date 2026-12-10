import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize, forkJoin } from 'rxjs';
import { FormBase } from '@shared/base/form.base';
import { ConfirmationDialogService } from '@shared/services';
import { FORM_VALIDATION_MESSAGES } from '@shared/constants';
import { McqQuestionService } from '../../services/mcq-question.service';
import { MCQ_QUESTION_MESSAGES } from '../../constants';
import {
  IMcqQuestionGetBaseResponseDto,
  IMcqQuestionMessageResponseDto,
} from '../../types/mcq-question.dto';

@Component({
  selector: 'app-delete-mcq-question',
  imports: [],
  templateUrl: './delete-mcq-question.component.html',
  styleUrl: './delete-mcq-question.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeleteMcqQuestionComponent
  extends FormBase<Record<string, never>>
  implements OnInit
{
  private readonly mcqQuestionService = inject(McqQuestionService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );

  protected readonly selectedRecord =
    input.required<IMcqQuestionGetBaseResponseDto[]>();
  protected readonly onSuccess = input<() => void>();

  ngOnInit(): void {
    if (!this.selectedRecord()?.length) {
      this.notificationService.error(
        FORM_VALIDATION_MESSAGES.SOMETHING_WENT_WRONG
      );
      this.logger.error('No question given to the delete dialog');
    }
  }

  onDialogAccept(): void {
    this.handleSubmit();
  }

  protected override handleSubmit(): void {
    const records = this.selectedRecord();
    if (!records.length) {
      return;
    }
    this.loadingService.show(MCQ_QUESTION_MESSAGES.LOADING.DELETE);

    forkJoin(
      records.map(record => this.mcqQuestionService.deleteQuestion(record.id))
    )
      .pipe(
        finalize(() => {
          this.loadingService.hide();
          this.isSubmitting.set(false);
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (responses: IMcqQuestionMessageResponseDto[]) => {
          this.notificationService.success(
            responses.length === 1
              ? responses[0].message
              : MCQ_QUESTION_MESSAGES.DELETED_MANY(responses.length)
          );
          this.onSuccess()?.();
          this.confirmationDialogService.closeDialog();
        },
        error: (error: unknown) => {
          this.logger.error('Failed to delete MCQ question.', error);
          this.notificationService.error(MCQ_QUESTION_MESSAGES.ERROR.DELETE);
        },
      });
  }
}
