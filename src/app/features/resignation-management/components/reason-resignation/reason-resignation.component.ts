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
import { finalize } from 'rxjs';
import { FormBase } from '@shared/base/form.base';
import { ConfirmationDialogService } from '@shared/services';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { ResignationService } from '../../services/resignation.service';
import { buildReasonResignationFormConfig } from '../../config/form/resignation-form.config';
import { RESIGNATION_LOADING } from '../../constants/resignation.constants';
import { IResignationGetBaseResponseDto } from '../../types/resignation.dto';
import { EResignationReasonAction } from '../../types/resignation.enum';
import {
  IResignationReasonForm,
  IResignationTarget,
} from '../../types/resignation.interface';
import { SummaryResignationComponent } from '../summary-resignation/summary-resignation.component';

/** Dialog body to reject or cancel a resignation (HR), or to withdraw one's own. */
@Component({
  selector: 'app-reason-resignation',
  imports: [
    ReactiveFormsModule,
    InputFieldComponent,
    SummaryResignationComponent,
  ],
  templateUrl: './reason-resignation.component.html',
  styleUrl: './reason-resignation.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReasonResignationComponent
  extends FormBase<IResignationReasonForm>
  implements OnInit
{
  private readonly resignationService = inject(ResignationService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );

  protected readonly selectedRecord = input.required<IResignationTarget[]>();
  protected readonly reasonAction = input.required<EResignationReasonAction>();
  protected readonly onSuccess = input<() => void>();

  private readonly target = computed(() => this.selectedRecord()[0]);
  /** HR sees whose resignation it is; the employee knows their own. */
  protected readonly hrRecord = computed(() => {
    const target = this.target();
    return target.employee ? (target as IResignationGetBaseResponseDto) : null;
  });

  ngOnInit(): void {
    this.form = this.formService.createForm<IResignationReasonForm>(
      buildReasonResignationFormConfig(this.reasonAction()),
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
    const action = this.reasonAction();
    const reason = this.form.getData().reason?.trim() ?? '';
    this.loadingService.show(RESIGNATION_LOADING.REASON[action]);
    this.form.disable();
    this.resignationService
      .close(action, this.target().id, reason)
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
          this.logger.error('Failed to close the resignation', error),
      });
  }
}
