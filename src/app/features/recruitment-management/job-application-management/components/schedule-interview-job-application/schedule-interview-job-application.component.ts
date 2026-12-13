import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { finalize, Observable, startWith } from 'rxjs';
import { FormBase } from '@shared/base/form.base';
import { ConfirmationDialogService } from '@shared/services';
import { FORM_VALIDATION_MESSAGES } from '@shared/constants';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { EInterviewMode } from '@features/recruitment-shared/types/candidate-interview.enum';
import { JobApplicationInterviewService } from '../../services/job-application-interview.service';
import { buildScheduleInterviewJobApplicationFormConfig } from '../../config/form/schedule-interview-job-application.config';
import { JOB_APPLICATION_INTERVIEW_MESSAGES } from '../../constants/job-application-interview.constants';
import { EJobApplicationInterviewAction } from '../../types/job-application.enum';
import {
  IJobApplicationInterviewMessageResponseDto,
  IJobApplicationScheduleInterviewFormDto,
} from '../../types/job-application-interview.dto';
import { IJobApplicationInterviewTarget } from '../../types/job-application-interview.interface';
import {
  toRescheduleInterviewRequest,
  toScheduleFormValues,
  toScheduleInterviewRequest,
} from '../../utils/job-application-interview.util';

/** Dialog body: schedule the next round, or reschedule a scheduled one. */
@Component({
  selector: 'app-schedule-interview-job-application',
  imports: [ReactiveFormsModule, InputFieldComponent],
  templateUrl: './schedule-interview-job-application.component.html',
  styleUrl: './schedule-interview-job-application.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScheduleInterviewJobApplicationComponent
  extends FormBase<IJobApplicationScheduleInterviewFormDto>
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
  protected readonly EInterviewMode = EInterviewMode;
  protected readonly target = computed(() => this.selectedRecord()[0]);
  protected readonly isReschedule = computed(
    () => this.interviewAction() === EJobApplicationInterviewAction.RESCHEDULE
  );
  protected readonly isFormReady = signal(false);
  /** Which fields to show: the mode picks address or link; the checkbox picks the interviewer field. */
  protected readonly mode = signal<EInterviewMode | null>(null);
  protected readonly isExternal = signal(false);

  ngOnInit(): void {
    const target = this.target();
    if (!target || (this.isReschedule() && !target.interview)) {
      this.notificationService.error(
        FORM_VALIDATION_MESSAGES.SOMETHING_WENT_WRONG
      );
      this.logger.error('Application missing for the interview dialog');
      return;
    }
    this.form =
      this.formService.createForm<IJobApplicationScheduleInterviewFormDto>(
        buildScheduleInterviewJobApplicationFormConfig(this.isReschedule()),
        {
          destroyRef: this.destroyRef,
          defaultValues:
            this.isReschedule() && target.interview
              ? toScheduleFormValues(target.interview)
              : undefined,
        }
      );
    const group = this.form.formGroup;
    group.valueChanges
      .pipe(startWith(group.getRawValue()), takeUntilDestroyed(this.destroyRef))
      .subscribe(value => {
        const data = value as Partial<IJobApplicationScheduleInterviewFormDto>;
        this.mode.set(data.mode ?? null);
        this.isExternal.set(!!data.isExternalInterviewer);
      });
    this.isFormReady.set(true);
  }

  onDialogAccept(): void {
    if (!this.isFormReady()) {
      return;
    }
    super.onSubmit();
  }

  protected override handleSubmit(): void {
    const data = this.form.getData();
    const request$ = this.buildRequest(data);
    if (typeof request$ === 'string') {
      this.notificationService.error(request$);
      this.isSubmitting.set(false);
      return;
    }
    const loading = this.messages.LOADING;
    this.loadingService.show(
      this.isReschedule() ? loading.RESCHEDULE : loading.SCHEDULE
    );
    this.form.disable();

    request$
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
          this.logger.error('Failed to save the interview', error);
          this.notificationService.error(this.messages.ERROR.SAVE);
        },
      });
  }

  /** The request, or what is wrong with the form. */
  private buildRequest(
    data: IJobApplicationScheduleInterviewFormDto
  ): Observable<IJobApplicationInterviewMessageResponseDto> | string {
    const { applicationId, interview } = this.target();
    if (this.isReschedule() && interview) {
      const result = toRescheduleInterviewRequest(data);
      return 'problem' in result
        ? result.problem
        : this.interviewService.reschedule(
            applicationId,
            interview.id,
            result.request
          );
    }
    const result = toScheduleInterviewRequest(data);
    return 'problem' in result
      ? result.problem
      : this.interviewService.schedule(applicationId, result.request);
  }
}
