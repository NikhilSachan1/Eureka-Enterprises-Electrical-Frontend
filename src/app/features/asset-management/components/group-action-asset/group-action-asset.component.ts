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
import {
  ASSET_ACTION_CHOICES,
  OFFSITE_ASSET_ACTIONS,
  buildGroupActionAssetFormConfig,
  getFirstOpenOptionValue,
} from '@features/asset-management/config';
import { IAssetGetBaseResponseDto } from '@features/asset-management/types/asset.dto';
import { IGroupActionAssetFormDto } from '@features/asset-management/types/asset.interface';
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
import { OffsiteAssetComponent } from '../offsite-asset/offsite-asset.component';

/**
 * Dialog of a grouped row action (Hand Over, Take Back, Change Status): a dropdown of its options,
 * and under it the picked option's own form, which handles the dialog's accept. A new option adds
 * a choice in ASSET_ACTION_GROUPS and a case in the template.
 */
@Component({
  selector: 'app-group-action-asset',
  imports: [
    ReactiveFormsModule,
    InputFieldComponent,
    MarkLostAssetComponent,
    MarkRecoveredAssetComponent,
    ActionAssetComponent,
    OffsiteAssetComponent,
  ],
  templateUrl: './group-action-asset.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GroupActionAssetComponent implements OnInit, IDialogActionHandler {
  private readonly formService = inject(FormService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly notificationService = inject(NotificationService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );

  protected readonly selectedRecord =
    input.required<IAssetGetBaseResponseDto[]>();
  protected readonly onSuccess = input.required<() => void>();
  /** Options this user may pick; the ones this asset cannot take now are disabled with the reason. */
  protected readonly actionOptions = input.required<IOptionDropdown[]>();
  /** Dropdown label, e.g. "Hand over to". */
  protected readonly fieldLabel = input.required<string>();

  protected readonly EButtonActionTypeEnum = EButtonActionType;
  protected readonly selectedAction = signal<EButtonActionType | null>(null);
  /** The picked repair / external-party action as a one-item list, or empty for any other option. */
  protected readonly offsiteAction = computed(() => {
    const action = this.selectedAction();
    return action && OFFSITE_ASSET_ACTIONS[action] ? [action] : [];
  });
  protected form!: IEnhancedForm<IGroupActionAssetFormDto>;

  /** The picked option's form; each case in the template carries this reference. */
  private readonly actionForm = viewChild<IDialogActionHandler>('actionForm');

  ngOnInit(): void {
    const firstOpen = getFirstOpenOptionValue(this.actionOptions());
    this.form = this.formService.createForm<IGroupActionAssetFormDto>(
      buildGroupActionAssetFormConfig(this.actionOptions(), this.fieldLabel()),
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

  /** The accept button says what will happen, for example "Send for repair". */
  private onActionChange(action: EButtonActionType | null): void {
    this.selectedAction.set(action);
    const choice = ASSET_ACTION_CHOICES.find(
      choiceConfig => choiceConfig.action === action
    );
    this.confirmationDialogService.acceptButtonOverride.set(
      choice
        ? { label: choice.label, icon: choice.icon, severity: choice.severity }
        : null
    );
  }
}
