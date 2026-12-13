import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  input,
  OnInit,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import {
  ASSET_STATUS_CHANGE_CHOICES,
  buildChangeStatusAssetFormConfig,
  getFirstOpenOptionValue,
} from '@features/asset-management/config';
import { IAssetGetBaseResponseDto } from '@features/asset-management/types/asset.dto';
import { IChangeStatusAssetFormDto } from '@features/asset-management/types/asset.interface';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import {
  ConfirmationDialogService,
  FormService,
  NotificationService,
} from '@shared/services';
import {
  EButtonActionType,
  IDialogActionHandler,
  IEnhancedForm,
  IOptionDropdown,
} from '@shared/types';
import { ActionAssetComponent } from '../action-asset/action-asset.component';
import { MarkLostAssetComponent } from '../mark-lost-asset/mark-lost-asset.component';
import { MarkRecoveredAssetComponent } from '../mark-recovered-asset/mark-recovered-asset.component';

/**
 * "Change Status" dialog: a status dropdown, and under it the picked status's own form
 * (lost, recovered, retire), which handles the dialog's accept. A new status adds a choice in
 * ASSET_STATUS_CHANGE_CHOICES and a case in the template.
 */
@Component({
  selector: 'app-change-status-asset',
  imports: [
    ReactiveFormsModule,
    InputFieldComponent,
    MarkLostAssetComponent,
    MarkRecoveredAssetComponent,
    ActionAssetComponent,
  ],
  templateUrl: './change-status-asset.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChangeStatusAssetComponent
  implements OnInit, IDialogActionHandler
{
  private readonly formService = inject(FormService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly notificationService = inject(NotificationService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );

  protected readonly selectedRecord =
    input.required<IAssetGetBaseResponseDto[]>();
  protected readonly onSuccess = input.required<() => void>();
  /** Statuses this user may set; the ones this asset cannot take now are disabled with the reason. */
  protected readonly statusOptions = input.required<IOptionDropdown[]>();

  protected readonly EButtonActionTypeEnum = EButtonActionType;
  protected readonly selectedStatus = signal<EButtonActionType | null>(null);
  protected form!: IEnhancedForm<IChangeStatusAssetFormDto>;

  /** The picked status's form; each case in the template carries this reference. */
  private readonly statusForm = viewChild<IDialogActionHandler>('statusForm');

  ngOnInit(): void {
    const firstOpen = getFirstOpenOptionValue(this.statusOptions());
    this.form = this.formService.createForm<IChangeStatusAssetFormDto>(
      buildChangeStatusAssetFormConfig(this.statusOptions()),
      { destroyRef: this.destroyRef, defaultValues: { status: firstOpen } }
    );
    this.onStatusChange(firstOpen);

    this.form.formGroup
      .get('status')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(status =>
        this.onStatusChange((status as EButtonActionType) ?? null)
      );
  }

  async onDialogAccept(): Promise<void> {
    const statusForm = this.statusForm();
    if (!statusForm?.onDialogAccept) {
      this.form.formGroup.markAllAsTouched();
      this.notificationService.error('Choose the new status first.');
      return;
    }
    await statusForm.onDialogAccept();
  }

  /** The accept button says what will happen, for example "Mark as lost". */
  private onStatusChange(status: EButtonActionType | null): void {
    this.selectedStatus.set(status);
    const choice = ASSET_STATUS_CHANGE_CHOICES.find(
      ({ action }) => action === status
    );
    this.confirmationDialogService.acceptButtonOverride.set(
      choice
        ? { label: choice.label, icon: choice.icon, severity: choice.severity }
        : null
    );
  }
}
