import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { FormBase } from '@shared/base/form.base';
import { ConfirmationDialogService } from '@shared/services';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { SectionLoaderComponent } from '@shared/components/section-loader/section-loader.component';
import { ResignationService } from '../../services/resignation.service';
import { buildRecordResignationFormConfig } from '../../config/form/resignation-form.config';
import { RESIGNATION_LOADING } from '../../constants/resignation.constants';
import { IRecordResignationForm } from '../../types/resignation.interface';
import {
  toRecordRequest,
  toExitCandidateOptions,
} from '../../utils/resignation.util';

/** Dialog body: enter a resignation the employee gave outside the app. */
@Component({
  selector: 'app-record-resignation',
  imports: [ReactiveFormsModule, InputFieldComponent, SectionLoaderComponent],
  templateUrl: './record-resignation.component.html',
  styleUrl: './record-resignation.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecordResignationComponent
  extends FormBase<IRecordResignationForm>
  implements OnInit
{
  private readonly resignationService = inject(ResignationService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );

  protected readonly onSuccess = input<() => void>();
  protected readonly isLoading = signal(true);

  ngOnInit(): void {
    this.resignationService
      .getExitCandidates()
      .pipe(
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: candidates => {
          this.form = this.formService.createForm<IRecordResignationForm>(
            buildRecordResignationFormConfig(
              toExitCandidateOptions(candidates)
            ),
            {
              destroyRef: this.destroyRef,
              defaultValues: { submittedOn: new Date() },
            }
          );
        },
        error: (error: unknown) =>
          this.logger.error('Failed to load the active employees', error),
      });
  }

  onDialogAccept(): void {
    if (!this.form) {
      return;
    }
    super.onSubmit();
  }

  protected override handleSubmit(): void {
    const body = toRecordRequest(this.form.getData());
    this.loadingService.show(RESIGNATION_LOADING.RECORD);
    this.form.disable();
    this.resignationService
      .record(body)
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
          this.markSaved();
          this.notificationService.success(response.message);
          this.onSuccess()?.();
          this.confirmationDialogService.closeDialog();
        },
        error: (error: unknown) =>
          this.logger.error('Failed to record the resignation', error),
      });
  }
}
