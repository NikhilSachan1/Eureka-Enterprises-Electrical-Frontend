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
import { JobOpeningService } from '../../services/job-opening.service';
import {
  IJobOpeningDeleteResponseDto,
  IJobOpeningGetBaseResponseDto,
} from '../../types/job-opening.dto';

@Component({
  selector: 'app-delete-job-opening',
  imports: [],
  templateUrl: './delete-job-opening.component.html',
  styleUrl: './delete-job-opening.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeleteJobOpeningComponent
  extends FormBase<Record<string, never>>
  implements OnInit
{
  private readonly jobOpeningService = inject(JobOpeningService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );

  protected readonly selectedRecord =
    input.required<IJobOpeningGetBaseResponseDto[]>();
  protected readonly onSuccess = input<() => void>();

  ngOnInit(): void {
    if (!this.selectedRecord()?.length) {
      this.notificationService.error(
        FORM_VALIDATION_MESSAGES.SOMETHING_WENT_WRONG
      );
      this.logger.error(
        'Selected record is required to delete job opening but was not provided'
      );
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

    this.loadingService.show({
      title: 'Deleting job opening',
      message: "We're removing the job opening.",
    });

    forkJoin(
      records.map(record => this.jobOpeningService.deleteJobOpening(record.id))
    )
      .pipe(
        finalize(() => {
          this.loadingService.hide();
          this.isSubmitting.set(false);
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (responses: IJobOpeningDeleteResponseDto[]) => {
          this.notificationService.success(
            responses.length === 1
              ? responses[0].message
              : `${responses.length} job openings deleted successfully.`
          );
          this.onSuccess()?.();
          this.confirmationDialogService.closeDialog();
        },
        error: (error: unknown) => {
          this.logger.error('Failed to delete job opening.', error);
          this.notificationService.error('Failed to delete job opening.');
        },
      });
  }
}
