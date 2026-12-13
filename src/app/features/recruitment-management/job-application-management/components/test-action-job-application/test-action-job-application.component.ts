import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NgClass } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { finalize, Observable } from 'rxjs';
import { FormBase } from '@shared/base/form.base';
import { ConfirmationDialogService } from '@shared/services';
import { FORM_VALIDATION_MESSAGES } from '@shared/constants';
import { EButtonActionType } from '@shared/types';
import {
  ECandidateTestStatus,
  ETestDecision,
} from '@features/recruitment-shared/types/candidate-test.enum';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { StatusPillJobApplicationComponent } from '@features/recruitment-shared/components/status-pill-job-application/status-pill-job-application.component';
import { JobApplicationTestService } from '../../services/job-application-test.service';
import {
  TEST_ACTION_JOB_APPLICATION_FORM_CONFIG,
  TEST_RESULT_CHANGE_JOB_APPLICATION_FORM_CONFIG,
} from '../../config/form/test-action-job-application.config';
import { JOB_APPLICATION_TEST_MESSAGES } from '../../constants/job-application-test.constants';
import {
  IJobApplicationTestActionFormDto,
  IJobApplicationTestMessageResponseDto,
} from '../../types/job-application-test.dto';
import { IJobApplicationTestTarget } from '../../types/job-application-test.interface';

/** Dialog body for pass, fail, cancel or change result: the test's score and a note (a reason for a change). */
@Component({
  selector: 'app-test-action-job-application',
  imports: [
    NgClass,
    ReactiveFormsModule,
    InputFieldComponent,
    StatusPillJobApplicationComponent,
  ],
  templateUrl: './test-action-job-application.component.html',
  styleUrl: './test-action-job-application.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestActionJobApplicationComponent
  extends FormBase<IJobApplicationTestActionFormDto>
  implements OnInit
{
  private readonly testService = inject(JobApplicationTestService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );

  protected readonly selectedRecord =
    input.required<IJobApplicationTestTarget[]>();
  protected readonly dialogActionType = input.required<EButtonActionType>();
  protected readonly onSuccess = input<() => void>();

  protected readonly target = computed(() => this.selectedRecord()[0]);
  protected readonly test = computed(() => this.target()?.test ?? null);
  protected readonly isChange = computed(
    () => this.dialogActionType() === EButtonActionType.EDIT
  );
  protected readonly messages = JOB_APPLICATION_TEST_MESSAGES;

  ngOnInit(): void {
    if (!this.test()) {
      this.notificationService.error(
        FORM_VALIDATION_MESSAGES.SOMETHING_WENT_WRONG
      );
      this.logger.error('Test missing for the test action dialog');
      return;
    }
    this.form = this.formService.createForm<IJobApplicationTestActionFormDto>(
      this.isChange()
        ? TEST_RESULT_CHANGE_JOB_APPLICATION_FORM_CONFIG
        : TEST_ACTION_JOB_APPLICATION_FORM_CONFIG,
      { destroyRef: this.destroyRef }
    );
  }

  onDialogAccept(): void {
    super.onSubmit();
  }

  protected override handleSubmit(): void {
    const test = this.test();
    if (!test) {
      return;
    }
    const { note } = this.form.getData();
    const actionType = this.dialogActionType();
    this.loadingService.show(this.loadingMessage(actionType));
    this.form.disable();

    this.request(actionType, test.id, note)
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
          this.logger.error('Failed to update the test', error);
          this.notificationService.error(
            JOB_APPLICATION_TEST_MESSAGES.ERROR.ACTION
          );
        },
      });
  }

  private request(
    actionType: EButtonActionType,
    testId: string,
    note: string | null
  ): Observable<IJobApplicationTestMessageResponseDto> {
    const { applicationId } = this.target();
    if (actionType === EButtonActionType.EDIT) {
      return this.testService.changeResult(applicationId, testId, {
        decision:
          this.test()?.changeTo === ECandidateTestStatus.PASSED
            ? ETestDecision.PASSED
            : ETestDecision.FAILED,
        reason: note ?? '',
      });
    }
    if (actionType === EButtonActionType.CANCEL) {
      return this.testService.cancelTest(applicationId, testId, { note });
    }
    return this.testService.decideTest(applicationId, testId, {
      decision:
        actionType === EButtonActionType.APPROVE
          ? ETestDecision.PASSED
          : ETestDecision.FAILED,
      note,
    });
  }

  private loadingMessage(actionType: EButtonActionType): {
    title: string;
    message: string;
  } {
    if (actionType === EButtonActionType.CANCEL) {
      return JOB_APPLICATION_TEST_MESSAGES.LOADING.CANCEL;
    }
    if (actionType === EButtonActionType.EDIT) {
      return JOB_APPLICATION_TEST_MESSAGES.LOADING.CHANGE;
    }
    return actionType === EButtonActionType.APPROVE
      ? JOB_APPLICATION_TEST_MESSAGES.LOADING.PASS
      : JOB_APPLICATION_TEST_MESSAGES.LOADING.FAIL;
  }
}
