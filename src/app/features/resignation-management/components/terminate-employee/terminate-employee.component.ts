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
import { buildTerminateEmployeeFormConfig } from '../../config/form/resignation-form.config';
import { RESIGNATION_LOADING } from '../../constants/resignation.constants';
import { ITerminateEmployeeForm } from '../../types/resignation.interface';
import {
  toTerminateRequest,
  toExitCandidateOptions,
} from '../../utils/resignation.util';

/** Dialog body: end the employment of an active employee. */
@Component({
  selector: 'app-terminate-employee',
  imports: [ReactiveFormsModule, InputFieldComponent, SectionLoaderComponent],
  templateUrl: './terminate-employee.component.html',
  styleUrl: './terminate-employee.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TerminateEmployeeComponent
  extends FormBase<ITerminateEmployeeForm>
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
          this.form = this.formService.createForm<ITerminateEmployeeForm>(
            buildTerminateEmployeeFormConfig(
              toExitCandidateOptions(candidates)
            ),
            { destroyRef: this.destroyRef }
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
    const body = toTerminateRequest(this.form.getData());
    this.loadingService.show(RESIGNATION_LOADING.TERMINATE);
    this.form.disable();
    this.resignationService
      .terminate(body)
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
          if (response.warning) {
            this.notificationService.warning(response.warning);
          }
          this.onSuccess()?.();
          this.confirmationDialogService.closeDialog();
        },
        error: (error: unknown) =>
          this.logger.error('Failed to terminate the employee', error),
      });
  }
}
