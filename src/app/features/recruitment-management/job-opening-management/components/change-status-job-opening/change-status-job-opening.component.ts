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
import { JobOpeningService } from '../../services/job-opening.service';
import {
  IJobOpeningChangeStatusFormDto,
  IJobOpeningGetBaseResponseDto,
} from '../../types/job-opening.dto';
import {
  JOB_OPENING_NEXT_STATUS,
  JOB_OPENING_STATUS_LABELS,
} from '../../constants';

@Component({
  selector: 'app-change-status-job-opening',
  imports: [StatusTagComponent],
  templateUrl: './change-status-job-opening.component.html',
  styleUrl: './change-status-job-opening.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChangeStatusJobOpeningComponent
  extends FormBase<IJobOpeningChangeStatusFormDto>
  implements OnInit
{
  private readonly jobOpeningService = inject(JobOpeningService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );

  protected readonly selectedRecord =
    input.required<IJobOpeningGetBaseResponseDto[]>();
  protected readonly onSuccess = input<() => void>();

  protected readonly ICONS = ICONS;

  private readonly newStatus = computed(
    () => JOB_OPENING_NEXT_STATUS[this.selectedRecord()[0].status]
  );
  protected readonly currentStatusLabel = computed(
    () => JOB_OPENING_STATUS_LABELS[this.selectedRecord()[0].status]
  );
  protected readonly newStatusLabel = computed(
    () => JOB_OPENING_STATUS_LABELS[this.newStatus()]
  );

  ngOnInit(): void {
    if (!this.selectedRecord()?.length) {
      this.notificationService.error(
        FORM_VALIDATION_MESSAGES.SOMETHING_WENT_WRONG
      );
      this.logger.error(
        'Selected record is required to change job opening status but was not provided'
      );
    }
  }

  onDialogAccept(): void {
    this.handleSubmit();
  }

  protected override handleSubmit(): void {
    const { id } = this.selectedRecord()[0];

    this.loadingService.show({
      title: 'Changing job opening status',
      message: "We're updating the job opening status.",
    });

    this.jobOpeningService
      .changeJobOpeningStatus({ status: this.newStatus() }, id)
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
          this.logger.error('Failed to change job opening status', error);
          this.notificationService.error('Failed to change job opening status');
        },
      });
  }
}
