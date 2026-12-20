import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { ConfirmationDialogService } from '@shared/services';
import { IDialogActionHandler } from '@shared/types';
import { saveBlobAsFile } from '@shared/utility';
import { EmployeeIdCardComponent } from '../employee-id-card/employee-id-card.component';

/** HR's view of an employee's ID card; the dialog's accept button downloads it. */
@Component({
  selector: 'app-employee-id-card-dialog',
  imports: [EmployeeIdCardComponent],
  templateUrl: './employee-id-card-dialog.component.html',
  styleUrl: './employee-id-card-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmployeeIdCardDialogComponent implements IDialogActionHandler {
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );

  readonly employeeId = input.required<string>();
  private readonly idCard = viewChild.required(EmployeeIdCardComponent);

  constructor() {
    effect(() => {
      this.confirmationDialogService.acceptButtonOverride.set({
        disabled: !this.idCard().file(),
      });
    });
  }

  onDialogAccept(): void {
    const file = this.idCard().file();
    if (file) {
      saveBlobAsFile(file, file.name);
    }
  }

  onDialogReject(): void {
    this.confirmationDialogService.closeDialog();
  }
}
