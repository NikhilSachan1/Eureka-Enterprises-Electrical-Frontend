import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { FormBase } from '@shared/base/form.base';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { ICONS } from '@shared/constants';
import { ConfirmationDialogService } from '@shared/services';
import { IDialogActionHandler } from '@shared/types';
import { EmployeeService } from '../../services/employee.service';
import { buildRejoinEmployeeFormConfig } from '../../configs/form/rejoin-employee.config';
import { EMPLOYEE_REJOIN_TEXT } from '../../constants';
import { IEmployeeGetBaseResponseDto } from '../../types/employee.dto';
import { IEmployeeRejoinForm } from '../../types/employee.interface';
import { toRejoinRequest } from '../../utils/rejoin-employee.util';

/** Dialog body: bring an archived employee back from a new joining date. */
@Component({
  selector: 'app-rejoin-employee',
  imports: [ReactiveFormsModule, InputFieldComponent],
  templateUrl: './rejoin-employee.component.html',
  styleUrl: './rejoin-employee.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RejoinEmployeeComponent
  extends FormBase<IEmployeeRejoinForm>
  implements OnInit, IDialogActionHandler
{
  private readonly employeeService = inject(EmployeeService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );

  protected readonly selectedRecord =
    input.required<IEmployeeGetBaseResponseDto[]>();
  protected readonly onSuccess = input<() => void>();

  protected readonly TEXT = EMPLOYEE_REJOIN_TEXT;
  protected readonly ICONS = ICONS;

  ngOnInit(): void {
    this.form = this.formService.createForm<IEmployeeRejoinForm>(
      buildRejoinEmployeeFormConfig(),
      { destroyRef: this.destroyRef }
    );
  }

  onDialogAccept(): void {
    super.onSubmit();
  }

  protected override handleSubmit(): void {
    const [record] = this.selectedRecord();
    this.loadingService.show(EMPLOYEE_REJOIN_TEXT.LOADING);
    this.form.disable();
    this.employeeService
      .rejoinEmployee(toRejoinRequest(this.form.getData()), record.id)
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
          this.logger.error('Failed to rejoin the employee', error),
      });
  }
}
