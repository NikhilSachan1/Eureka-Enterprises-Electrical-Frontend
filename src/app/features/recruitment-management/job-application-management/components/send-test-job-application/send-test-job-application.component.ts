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
import { finalize, startWith } from 'rxjs';
import { FormBase } from '@shared/base/form.base';
import { ConfirmationDialogService } from '@shared/services';
import { FORM_VALIDATION_MESSAGES } from '@shared/constants';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { JobApplicationTestService } from '../../services/job-application-test.service';
import { buildSendTestJobApplicationFormConfig } from '../../config/form/send-test-job-application.config';
import { JOB_APPLICATION_TEST_MESSAGES } from '../../constants/job-application-test.constants';
import {
  IJobApplicationBankSizeResponseDto,
  IJobApplicationSendTestFormDto,
} from '../../types/job-application-test.dto';
import { IJobApplicationTestTarget } from '../../types/job-application-test.interface';
import {
  toLevelBankCount,
  toSendTestRequest,
  toSendTestSummary,
} from '../../utils/job-application-test.util';

/** Dialog body: set up the MCQ test and send it to a shortlisted candidate. */
@Component({
  selector: 'app-send-test-job-application',
  imports: [ReactiveFormsModule, InputFieldComponent],
  templateUrl: './send-test-job-application.component.html',
  styleUrl: './send-test-job-application.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SendTestJobApplicationComponent
  extends FormBase<IJobApplicationSendTestFormDto>
  implements OnInit
{
  private readonly testService = inject(JobApplicationTestService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );

  protected readonly selectedRecord =
    input.required<IJobApplicationTestTarget[]>();
  protected readonly onSuccess = input<() => void>();

  protected readonly messages = JOB_APPLICATION_TEST_MESSAGES;
  protected readonly target = computed(() => this.selectedRecord()[0]);
  protected readonly isLoadingBank = signal(true);
  protected readonly isFormReady = signal(false);
  protected readonly bank = signal<IJobApplicationBankSizeResponseDto>({
    activeQuestionCount: 0,
    singleCount: 0,
    multipleCount: 0,
    levels: [],
  });
  protected readonly bankSize = computed(() => this.bank().activeQuestionCount);
  private readonly values = signal<Partial<IJobApplicationSendTestFormDto>>({});
  protected readonly hasLevels = computed(() => !!this.values().levels?.length);
  /** Active questions at the levels HR chose. */
  protected readonly levelBank = computed(() =>
    toLevelBankCount(this.bank(), this.values().levels)
  );
  /** Total marks, pass percentage, time and the question mix, live as HR types. */
  protected readonly summary = computed(() =>
    toSendTestSummary(this.values(), this.levelBank())
  );
  protected readonly isPassTooHigh = computed(() => {
    const summary = this.summary();
    return !!summary && summary.passPercent > 100;
  });

  ngOnInit(): void {
    if (!this.selectedRecord()?.length) {
      this.notificationService.error(
        FORM_VALIDATION_MESSAGES.SOMETHING_WENT_WRONG
      );
      this.logger.error('Application missing for the send-test dialog');
      return;
    }
    this.testService
      .getBankSize()
      .pipe(
        finalize(() => this.isLoadingBank.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: bank => {
          const { activeQuestionCount } = bank;
          this.bank.set(bank);
          if (!activeQuestionCount) {
            return;
          }
          this.form =
            this.formService.createForm<IJobApplicationSendTestFormDto>(
              buildSendTestJobApplicationFormConfig(bank),
              { destroyRef: this.destroyRef }
            );
          this.form.formGroup.valueChanges
            .pipe(
              startWith(this.form.formGroup.getRawValue()),
              takeUntilDestroyed(this.destroyRef)
            )
            .subscribe(value =>
              this.values.set(value as Partial<IJobApplicationSendTestFormDto>)
            );
          this.isFormReady.set(true);
        },
        error: (error: unknown) => {
          this.logger.error('Could not load the question bank size', error);
          this.notificationService.error(
            JOB_APPLICATION_TEST_MESSAGES.ERROR.BANK
          );
        },
      });
  }

  onDialogAccept(): void {
    if (!this.isFormReady()) {
      return;
    }
    super.onSubmit();
  }

  protected override handleSubmit(): void {
    const result = toSendTestRequest(
      this.form.getData(),
      this.levelBank().activeQuestionCount
    );
    if ('problem' in result) {
      this.notificationService.error(result.problem);
      this.isSubmitting.set(false);
      return;
    }
    this.loadingService.show(JOB_APPLICATION_TEST_MESSAGES.LOADING.SEND);
    this.form.disable();

    this.testService
      .sendTest(this.target().applicationId, result.request)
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
          this.logger.error('Failed to send the test', error);
          this.notificationService.error(
            JOB_APPLICATION_TEST_MESSAGES.ERROR.SEND
          );
        },
      });
  }
}
