import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { OFFSITE_ASSET_ACTIONS } from '@features/asset-management/config';
import { AssetService } from '@features/asset-management/services/asset.service';
import {
  IActionAssetResponseDto,
  IAssetGetBaseResponseDto,
  IOffsiteAssetUIFormDto,
} from '@features/asset-management/types/asset.dto';
import { IOffsiteAssetActionConfig } from '@features/asset-management/types/asset.interface';
import { FormBase } from '@shared/base/form.base';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { FORM_VALIDATION_MESSAGES } from '@shared/constants';
import { ConfirmationDialogService } from '@shared/services';
import { EButtonActionType, IDialogActionHandler } from '@shared/types';
import { finalize } from 'rxjs';

/**
 * Form for sending an asset for repair or to an external party, and for marking it back.
 * Which fields show, and the event sent, come from OFFSITE_ASSET_ACTIONS.
 */
@Component({
  selector: 'app-offsite-asset',
  imports: [InputFieldComponent, ReactiveFormsModule],
  templateUrl: './offsite-asset.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OffsiteAssetComponent
  extends FormBase<IOffsiteAssetUIFormDto>
  implements OnInit, IDialogActionHandler
{
  private readonly assetService = inject(AssetService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );

  readonly selectedRecord = input.required<IAssetGetBaseResponseDto[]>();
  readonly onSuccess = input.required<() => void>();
  readonly actionType = input.required<EButtonActionType>();

  protected actionConfig?: IOffsiteAssetActionConfig;
  /** Field names in display order, as the action's config lists them. */
  protected fieldNames: (keyof IOffsiteAssetUIFormDto)[] = [];

  ngOnInit(): void {
    this.actionConfig = OFFSITE_ASSET_ACTIONS[this.actionType()];
    if (!this.actionConfig || !this.selectedRecord()?.[0]) {
      this.notificationService.error(
        FORM_VALIDATION_MESSAGES.SOMETHING_WENT_WRONG
      );
      this.logger.error(
        `Offsite asset form opened without a record or with unknown action "${this.actionType()}"`
      );
      return;
    }

    this.fieldNames = Object.keys(
      this.actionConfig.formConfig.fields
    ) as (keyof IOffsiteAssetUIFormDto)[];
    this.form = this.formService.createForm<IOffsiteAssetUIFormDto>(
      this.actionConfig.formConfig,
      { destroyRef: this.destroyRef }
    );
  }

  onDialogAccept(): void {
    super.onSubmit();
  }

  protected override handleSubmit(): void {
    const { actionConfig } = this;
    if (!actionConfig) {
      return;
    }
    const [record] = this.selectedRecord();

    this.loadingService.show(actionConfig.loader);
    this.form.disable();

    this.assetService
      .offsiteAssetAction({
        ...this.form.getData(),
        assetId: record.id,
        actionType: actionConfig.eventType,
      })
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
