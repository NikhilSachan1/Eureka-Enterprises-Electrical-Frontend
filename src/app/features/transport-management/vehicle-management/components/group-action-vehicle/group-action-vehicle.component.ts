import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  OnInit,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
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
import {
  buildGroupActionVehicleFormConfig,
  getFirstOpenVehicleOptionValue,
  VEHICLE_ACTION_CHOICES,
} from '../../config';
import { IVehicleGetBaseResponseDto } from '../../types/vehicle.dto';
import { IGroupActionVehicleFormDto } from '../../types/vehicle.interface';
import { ActionVehicleComponent } from '../action-vehicle/action-vehicle.component';

/**
 * Dialog of a grouped row action (Hand Over, Take Back): a dropdown of its options, and under it
 * the picked option's own form, which handles the dialog's accept. A new option adds a choice in
 * VEHICLE_ACTION_GROUPS and, if it needs a different form, a case in the template.
 */
@Component({
  selector: 'app-group-action-vehicle',
  imports: [ReactiveFormsModule, InputFieldComponent, ActionVehicleComponent],
  templateUrl: './group-action-vehicle.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GroupActionVehicleComponent
  implements OnInit, IDialogActionHandler
{
  private readonly formService = inject(FormService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly notificationService = inject(NotificationService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );

  protected readonly selectedRecord =
    input.required<IVehicleGetBaseResponseDto[]>();
  protected readonly onSuccess = input.required<() => void>();
  /** Options this user may pick; the ones this vehicle cannot take now are disabled with the reason. */
  protected readonly actionOptions = input.required<IOptionDropdown[]>();
  /** Dropdown label, e.g. "Hand over to". */
  protected readonly fieldLabel = input.required<string>();

  protected readonly selectedAction = signal<EButtonActionType | null>(null);
  /** The picked option as a one-item list, so the form below is rebuilt for each pick. */
  protected readonly pickedAction = computed(() => {
    const action = this.selectedAction();
    return action ? [action] : [];
  });
  protected form!: IEnhancedForm<IGroupActionVehicleFormDto>;

  /** The picked option's form. */
  private readonly actionForm = viewChild<IDialogActionHandler>('actionForm');

  ngOnInit(): void {
    const firstOpen = getFirstOpenVehicleOptionValue(this.actionOptions());
    this.form = this.formService.createForm<IGroupActionVehicleFormDto>(
      buildGroupActionVehicleFormConfig(
        this.actionOptions(),
        this.fieldLabel()
      ),
      { destroyRef: this.destroyRef, defaultValues: { action: firstOpen } }
    );
    this.onActionChange(firstOpen);

    this.form.formGroup
      .get('action')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(action =>
        this.onActionChange((action as EButtonActionType) ?? null)
      );
  }

  async onDialogAccept(): Promise<void> {
    const actionForm = this.actionForm();
    if (!actionForm?.onDialogAccept) {
      this.form.formGroup.markAllAsTouched();
      this.notificationService.error('Choose an option first.');
      return;
    }
    await actionForm.onDialogAccept();
  }

  /** The accept button says what will happen, for example "Hand over to office". */
  private onActionChange(action: EButtonActionType | null): void {
    this.selectedAction.set(action);
    const choice = VEHICLE_ACTION_CHOICES.find(
      choiceConfig => choiceConfig.action === action
    );
    this.confirmationDialogService.acceptButtonOverride.set(
      choice
        ? { label: choice.label, icon: choice.icon, severity: choice.severity }
        : null
    );
  }
}
