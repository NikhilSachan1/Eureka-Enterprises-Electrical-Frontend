import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { finalize, Observable } from 'rxjs';
import { FormBase } from '@shared/base/form.base';
import { ConfirmationDialogService } from '@shared/services';
import { FORM_VALIDATION_MESSAGES } from '@shared/constants';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { StatusPillJobApplicationComponent } from '@features/recruitment-shared/components/status-pill-job-application/status-pill-job-application.component';
import { JobApplicationInterviewService } from '../../services/job-application-interview.service';
import { buildInterviewActionJobApplicationFormConfig } from '../../config/form/interview-action-job-application.config';
import { isResultCorrection } from '../../utils/job-application-interview.util';
import {
  JOB_APPLICATION_INTERVIEW_ACTION_RESULT,
  JOB_APPLICATION_INTERVIEW_MESSAGES,
} from '../../constants/job-application-interview.constants';
import { EJobApplicationInterviewAction } from '../../types/job-application.enum';
import { EInterviewResult } from '@features/recruitment-shared/types/candidate-interview.enum';
import {
  IJobApplicationInterviewActionFormDto,
  IJobApplicationInterviewMessageResponseDto,
} from '../../types/job-application-interview.dto';
import { IJobApplicationInterviewTarget } from '../../types/job-application-interview.interface';

/** Dialog body for cancel (reason), feedback (rating + comments) and pass / fail / on hold (note). */
@Component({
  selector: 'app-interview-action-job-application',
  imports: [
    ReactiveFormsModule,
    InputFieldComponent,
    StatusPillJobApplicationComponent,
  ],
  templateUrl: './interview-action-job-application.component.html',
  styleUrl: './interview-action-job-application.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InterviewActionJobApplicationComponent
  extends FormBase<IJobApplicationInterviewActionFormDto>
  implements OnInit
{
  private readonly interviewService = inject(JobApplicationInterviewService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );

  protected readonly selectedRecord =
    input.required<IJobApplicationInterviewTarget[]>();
  protected readonly interviewAction =
    input.required<EJobApplicationInterviewAction>();
  protected readonly onSuccess = input<() => void>();

  protected readonly messages = JOB_APPLICATION_INTERVIEW_MESSAGES;
  protected readonly target = computed(() => this.selectedRecord()[0]);
  protected readonly isFeedback = computed(
    () => this.interviewAction() === EJobApplicationInterviewAction.FEEDBACK
  );
  protected readonly isChange = computed(
    () =>
      this.interviewAction() === EJobApplicationInterviewAction.CHANGE_RESULT
  );

  ngOnInit(): void {
    const interview = this.target()?.interview;
    if (!interview) {
      this.notificationService.error(
        FORM_VALIDATION_MESSAGES.SOMETHING_WENT_WRONG
      );
      this.logger.error('Interview missing for the interview action dialog');
      return;
    }
    this.form =
      this.formService.createForm<IJobApplicationInterviewActionFormDto>(
        buildInterviewActionJobApplicationFormConfig(this.interviewAction(), {
          rating: interview.rating,
          feedback: interview.feedback,
          status: interview.status,
          isCorrection: isResultCorrection(interview),
        }),
        { destroyRef: this.destroyRef }
      );
  }

  onDialogAccept(): void {
    if (!this.form) {
      return;
    }
    super.onSubmit();
  }

  protected override handleSubmit(): void {
    const { interview } = this.target();
    if (!interview) {
      return;
    }
    const { rating, text, result } = this.form.getData();
    const action = this.interviewAction();
    if (action === EJobApplicationInterviewAction.FEEDBACK && !rating) {
      this.notificationService.error(this.messages.ERROR.RATING);
      this.isSubmitting.set(false);
      return;
    }
    if (action === EJobApplicationInterviewAction.CHANGE_RESULT && !result) {
      this.notificationService.error(this.messages.ERROR.NEW_RESULT);
      this.isSubmitting.set(false);
      return;
    }
    const loading = this.messages.LOADING;
    this.loadingService.show(
      action === EJobApplicationInterviewAction.CANCEL
        ? loading.CANCEL
        : action === EJobApplicationInterviewAction.FEEDBACK
          ? loading.FEEDBACK
          : action === EJobApplicationInterviewAction.CHANGE_RESULT
            ? loading.CHANGE
            : loading.RESULT
    );
    this.form.disable();

    this.request(action, interview.id, rating, text, result)
      .pipe(
        finalize(() => {
          this.loadingService.hide();
          this.isSubmitting.set(false);
          this.form.enable();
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
          this.logger.error('Failed to update the interview', error);
          this.notificationService.error(this.messages.ERROR.SAVE);
        },
      });
  }

  private request(
    action: EJobApplicationInterviewAction,
    interviewId: string,
    rating: string | null,
    text: string | null,
    newResult: EInterviewResult | null
  ): Observable<IJobApplicationInterviewMessageResponseDto> {
    const { applicationId } = this.target();
    if (action === EJobApplicationInterviewAction.CANCEL) {
      return this.interviewService.cancel(applicationId, interviewId, {
        reason: text ?? '',
      });
    }
    if (action === EJobApplicationInterviewAction.FEEDBACK) {
      return this.interviewService.saveFeedback(applicationId, interviewId, {
        rating: Number(rating),
        feedback: text,
      });
    }
    if (action === EJobApplicationInterviewAction.CHANGE_RESULT && newResult) {
      return this.interviewService.changeResult(applicationId, interviewId, {
        result: newResult,
        reason: text ?? '',
      });
    }
    const result = JOB_APPLICATION_INTERVIEW_ACTION_RESULT[action];
    if (!result) {
      throw new Error(`No result for interview action ${action}`);
    }
    return this.interviewService.giveResult(applicationId, interviewId, {
      result,
      note: text,
    });
  }
}
