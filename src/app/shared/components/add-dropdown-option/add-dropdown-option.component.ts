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
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import {
  buildAddDropdownOptionFormConfig,
  DROPDOWN_OPTION_KIND_COPY,
} from '@shared/config';
import {
  ConfirmationDialogService,
  DropdownOptionService,
} from '@shared/services';
import {
  EDropdownOptionKind,
  IDialogActionHandler,
  IDropdownCreateContext,
  IDropdownOptionAddFormDto,
  IDropdownOptionAddResponseDto,
  IOptionDropdown,
} from '@shared/types';
import { toTitleCase } from '@shared/utility';

/**
 * Dialog body behind a dropdown's "Add …" footer (bank, city, designation…): one name field, saved straight into
 * the configuration list, then selected in the field that opened it.
 */
@Component({
  selector: 'app-add-dropdown-option',
  imports: [InputFieldComponent, ReactiveFormsModule],
  templateUrl: './add-dropdown-option.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddDropdownOptionComponent
  extends FormBase<IDropdownOptionAddFormDto>
  implements OnInit, IDialogActionHandler
{
  private readonly dropdownOptionService = inject(DropdownOptionService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );

  readonly kind = input.required<EDropdownOptionKind>();
  readonly context = input.required<IDropdownCreateContext>();

  protected readonly copy = computed(
    () => DROPDOWN_OPTION_KIND_COPY[this.kind()]
  );
  protected readonly isCity = computed(
    () => this.kind() === EDropdownOptionKind.CITY
  );
  protected readonly stateValue = computed(() => {
    const value = this.context().parentValue;
    return typeof value === 'string' ? value.trim() : '';
  });
  protected readonly stateLabel = computed(() =>
    toTitleCase(this.stateValue())
  );

  ngOnInit(): void {
    this.form = this.formService.createForm<IDropdownOptionAddFormDto>(
      buildAddDropdownOptionFormConfig(this.kind()),
      { destroyRef: this.destroyRef }
    );
  }

  onDialogAccept(): void {
    this.onSubmit();
  }

  protected override validateForm(): boolean {
    if (this.isCity() && !this.stateValue()) {
      this.notificationService.validationError(
        this.copy().parentMissingMessage ?? ''
      );
      return false;
    }
    return super.validateForm();
  }

  protected override handleSubmit(): void {
    const { label } = this.form.getData();

    this.form.disable();
    this.dropdownOptionService
      .addOption({
        kind: this.kind(),
        label,
        ...(this.isCity() && { state: this.stateValue() }),
      })
      .pipe(
        finalize(() => {
          this.isSubmitting.set(false);
          this.form.enable();
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: response => {
          if (response.isNew) {
            this.notificationService.success(response.message);
          } else {
            this.notificationService.info(response.message);
          }
          this.context().onCreated(this.toFieldOption(response));
          this.confirmationDialogService.closeDialog();
        },
        error: () => {
          this.notificationService.error(
            `Could not add the ${this.copy().itemName}`
          );
        },
      });
  }

  /** City options are labelled in title case from the stored name; bank options as stored. */
  private toFieldOption(
    response: IDropdownOptionAddResponseDto
  ): IOptionDropdown {
    if (this.isCity()) {
      return { label: toTitleCase(response.value), value: response.value };
    }
    return { label: response.label, value: response.value };
  }
}
