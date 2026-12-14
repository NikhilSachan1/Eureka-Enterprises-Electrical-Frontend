import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import {
  ACTION_ASSET_FORM_CONFIG,
  ASSET_REQUEST_RESPONSE_CHOICES,
  buildRespondAssetFormConfig,
  getFirstOpenOptionValue,
  isReturnPending,
} from '@features/asset-management/config';
import { AssetService } from '@features/asset-management/services/asset.service';
import {
  IActionAssetFormDto,
  IActionAssetResponseDto,
  IAssetGetBaseResponseDto,
} from '@features/asset-management/types/asset.dto';
import { IActionAssetDialogFormDto } from '@features/asset-management/types/asset.interface';
import { FormBase } from '@shared/base/form.base';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { FORM_VALIDATION_MESSAGES } from '@shared/constants';
import { ConfirmationDialogService } from '@shared/services';
import {
  EButtonActionType,
  ETableActionTypeValue,
  IDialogActionHandler,
  IOptionDropdown,
} from '@shared/types';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-action-asset',
  imports: [InputFieldComponent, ReactiveFormsModule],
  templateUrl: './action-asset.component.html',
  styleUrl: './action-asset.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActionAssetComponent
  extends FormBase<IActionAssetDialogFormDto>
  implements OnInit, IDialogActionHandler
{
  private readonly assetService = inject(AssetService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );

  readonly selectedRecord = input.required<IAssetGetBaseResponseDto[]>();
  readonly dialogActionType = input.required<EButtonActionType>();
  readonly onSuccess = input.required<() => void>();
  /** Accept / reject / cancel options, given only for "Respond to Request". */
  protected readonly responseOptions = input<IOptionDropdown[]>([]);

  protected readonly EButtonActionTypeEnum = EButtonActionType;

  /** The answer picked in "Respond to Request"; unused for the other actions. */
  protected readonly selectedResponse = signal<EButtonActionType | null>(null);

  protected readonly isRespondAction = computed(
    () => this.dialogActionType() === EButtonActionType.HANDOVER_RESPOND
  );

  /** What the form and the request act as: the picked answer when responding, otherwise the row action. */
  protected readonly effectiveActionType = computed<EButtonActionType>(() =>
    this.isRespondAction()
      ? (this.selectedResponse() ?? EButtonActionType.HANDOVER_RESPOND)
      : this.dialogActionType()
  );

  private static readonly LOADING_MESSAGES: Partial<
    Record<ETableActionTypeValue, { title: string; message: string }>
  > = {
    [ETableActionTypeValue.HANDOVER_INITIATED]: {
      title: 'Starting handover',
      message: "We're starting the handover. This will just take a moment.",
    },
    [ETableActionTypeValue.HANDOVER_ACCEPTED]: {
      title: 'Accepting Handover',
      message: "We're accepting the handover. This will just take a moment.",
    },
    [ETableActionTypeValue.HANDOVER_REJECTED]: {
      title: 'Rejecting handover',
      message: "We're rejecting the handover. This will just take a moment.",
    },
    [ETableActionTypeValue.HANDOVER_CANCELLED]: {
      title: 'Cancelling handover',
      message: "We're cancelling the handover. This will just take a moment.",
    },
    [ETableActionTypeValue.RETURN_INITIATED]: {
      title: 'Starting return',
      message:
        "We're sending the return request to the office. This will just take a moment.",
    },
    [ETableActionTypeValue.RETURN_ACCEPTED]: {
      title: 'Accepting return',
      message: "We're accepting the return. This will just take a moment.",
    },
    [ETableActionTypeValue.RETURN_REJECTED]: {
      title: 'Rejecting return',
      message: "We're rejecting the return. This will just take a moment.",
    },
    [ETableActionTypeValue.RETURN_CANCELLED]: {
      title: 'Cancelling return',
      message: "We're cancelling the return. This will just take a moment.",
    },
    [ETableActionTypeValue.DEALLOCATED]: {
      title: 'Deallocating asset',
      message: "We're deallocating this asset. This will just take a moment.",
    },
    [ETableActionTypeValue.RETIRED]: {
      title: 'Retiring asset',
      message: "We're retiring this asset. This will just take a moment.",
    },
  };

  ngOnInit(): void {
    const record = this.selectedRecord();
    if (!record) {
      this.notificationService.error(
        FORM_VALIDATION_MESSAGES.SOMETHING_WENT_WRONG
      );
      this.logger.error(
        'Selected record is required to perform action on asset but was not provided'
      );
      return;
    }

    if (this.isRespondAction()) {
      this.initRespondForm();
      return;
    }

    this.form = this.formService.createForm<IActionAssetDialogFormDto>(
      ACTION_ASSET_FORM_CONFIG,
      {
        destroyRef: this.destroyRef,
        context: { actionType: this.dialogActionType() },
      }
    );
  }

  /** "Respond to Request": a Response dropdown picks accept, reject or cancel; the fields follow the pick. */
  private initRespondForm(): void {
    const firstOpen = getFirstOpenOptionValue(this.responseOptions());
    this.selectedResponse.set(firstOpen);
    this.form = this.formService.createForm<IActionAssetDialogFormDto>(
      buildRespondAssetFormConfig(this.responseOptions()),
      {
        destroyRef: this.destroyRef,
        defaultValues: { responseAction: firstOpen },
        context: { actionType: this.effectiveActionType() },
      }
    );
    this.syncAcceptButtonWithResponse();

    this.form.formGroup
      .get('responseAction')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(action => {
        this.selectedResponse.set((action as EButtonActionType) ?? null);
        this.formService.refreshConditionalValidators(
          this.form.formGroup,
          this.form.fieldConfigs,
          { actionType: this.effectiveActionType() }
        );
        this.syncAcceptButtonWithResponse();
      });
  }

  /** The accept button says what will happen, for example "Reject return". */
  private syncAcceptButtonWithResponse(): void {
    const choice = ASSET_REQUEST_RESPONSE_CHOICES.find(
      ({ action }) => action === this.selectedResponse()
    );
    const forReturn = isReturnPending(this.selectedRecord()[0]);
    this.confirmationDialogService.acceptButtonOverride.set(
      choice
        ? {
            label: forReturn ? choice.returnLabel : choice.handoverLabel,
            icon: choice.icon,
            severity: choice.severity,
          }
        : null
    );
  }

  onDialogAccept(): void {
    super.onSubmit();
  }

  protected override handleSubmit(): void {
    const formData = this.prepareFormData();
    this.executeAssetAction(formData);
  }

  private prepareFormData(): IActionAssetFormDto {
    // The response dropdown only picks the action type; it is not part of the request.
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { responseAction, ...formData } = this.form.getData();
    const { id: assetId } = this.selectedRecord()[0];

    return {
      ...formData,
      assetId,
      actionType: this.resolveActionTypeValue(),
    };
  }

  /** Accept, reject and cancel serve handover and return alike: on a pending return they send the return event. */
  private resolveActionTypeValue(): ETableActionTypeValue {
    const forReturn = isReturnPending(this.selectedRecord()[0]);
    const actionTypeValues: Partial<
      Record<EButtonActionType, ETableActionTypeValue>
    > = {
      [EButtonActionType.HANDOVER_INITIATE]:
        ETableActionTypeValue.HANDOVER_INITIATED,
      [EButtonActionType.RETURN_TO_OFFICE]:
        ETableActionTypeValue.RETURN_INITIATED,
      [EButtonActionType.HANDOVER_ACCEPTED]: forReturn
        ? ETableActionTypeValue.RETURN_ACCEPTED
        : ETableActionTypeValue.HANDOVER_ACCEPTED,
      [EButtonActionType.HANDOVER_REJECTED]: forReturn
        ? ETableActionTypeValue.RETURN_REJECTED
        : ETableActionTypeValue.HANDOVER_REJECTED,
      [EButtonActionType.HANDOVER_CANCELLED]: forReturn
        ? ETableActionTypeValue.RETURN_CANCELLED
        : ETableActionTypeValue.HANDOVER_CANCELLED,
      [EButtonActionType.DEALLOCATE]: ETableActionTypeValue.DEALLOCATED,
      [EButtonActionType.RETIRED]: ETableActionTypeValue.RETIRED,
    };

    return actionTypeValues[
      this.effectiveActionType()
    ] as ETableActionTypeValue;
  }

  private executeAssetAction(formData: IActionAssetFormDto): void {
    const loadingMessage =
      ActionAssetComponent.LOADING_MESSAGES[
        formData.actionType as ETableActionTypeValue
      ];

    this.loadingService.show(loadingMessage);
    this.form.disable();

    this.assetService
      .actionAsset(formData)
      .pipe(
        finalize(() => {
          this.loadingService.hide();
          this.isSubmitting.set(false);
          this.form.enable();
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: IActionAssetResponseDto) => {
          this.notificationService.success(response.message);
          this.onSuccess()();
          this.confirmationDialogService.closeDialog();
        },
      });
  }
}
