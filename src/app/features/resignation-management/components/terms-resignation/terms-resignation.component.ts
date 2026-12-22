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
import { NgClass } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { FormBase } from '@shared/base/form.base';
import { ConfirmationDialogService } from '@shared/services';
import { transformDateFormat } from '@shared/utility';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { formatOfferDay } from '@features/recruitment-shared/utils/candidate-offer.util';
import { ResignationService } from '../../services/resignation.service';
import { buildTermsResignationFormConfig } from '../../config/form/resignation-form.config';
import {
  RESIGNATION_LIMITS,
  RESIGNATION_LOADING,
  RESIGNATION_TEXT,
} from '../../constants/resignation.constants';
import { IResignationGetBaseResponseDto } from '../../types/resignation.dto';
import { EResignationTermsAction } from '../../types/resignation.enum';
import { IResignationTermsForm } from '../../types/resignation.interface';
import {
  addDays,
  daysLabel,
  isTermination,
  toDate,
  toTermsFormValues,
  toTermsRequest,
  unservedDays,
} from '../../utils/resignation.util';
import { SummaryResignationComponent } from '../summary-resignation/summary-resignation.component';

/**
 * Dialog body to accept a resignation, or to change its terms afterwards: the last working day,
 * the notice period, and what happens to notice days the employee does not serve.
 */
@Component({
  selector: 'app-terms-resignation',
  imports: [
    NgClass,
    ReactiveFormsModule,
    InputFieldComponent,
    SummaryResignationComponent,
  ],
  templateUrl: './terms-resignation.component.html',
  styleUrl: './terms-resignation.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TermsResignationComponent
  extends FormBase<IResignationTermsForm>
  implements OnInit
{
  private readonly resignationService = inject(ResignationService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );

  protected readonly selectedRecord =
    input.required<IResignationGetBaseResponseDto[]>();
  protected readonly termsAction = input.required<EResignationTermsAction>();
  protected readonly onSuccess = input<() => void>();

  protected readonly text = RESIGNATION_TEXT.TERMS;
  protected readonly target = computed(() => this.selectedRecord()[0]);

  /** A termination has no notice period. */
  protected readonly hasNotice = computed(() => !isTermination(this.target()));

  private readonly lastWorkingDate = signal<Date | null>(null);
  private readonly noticeDays = signal<number | null>(null);

  /** What the chosen dates mean for the notice; null until both are filled. */
  protected readonly notice = computed(() => {
    const lastDay = this.lastWorkingDate();
    const noticeDays = this.noticeDays();
    if (!this.hasNotice() || !lastDay || noticeDays === null) {
      return null;
    }
    const noticeEnd = addDays(toDate(this.target().submittedOn), noticeDays);
    const unserved = unservedDays(noticeEnd, lastDay);
    return {
      isShort: unserved > 0,
      text: unserved
        ? this.text.SHORT(
            daysLabel(unserved),
            formatOfferDay(transformDateFormat(noticeEnd))
          )
        : this.text.FULL,
    };
  });

  ngOnInit(): void {
    const resignation = this.target();
    this.form = this.formService.createForm<IResignationTermsForm>(
      buildTermsResignationFormConfig(
        this.termsAction(),
        this.hasNotice()
          ? toDate(resignation.submittedOn)
          : addDays(
              toDate(resignation.submittedOn),
              -RESIGNATION_LIMITS.MAX_DAYS_BACK
            )
      ),
      {
        destroyRef: this.destroyRef,
        defaultValues: toTermsFormValues(resignation),
      }
    );
    this.readNotice();
    this.form.formGroup.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.readNotice());
  }

  private readNotice(): void {
    const { lastWorkingDate, noticeDays } =
      this.form.formGroup.getRawValue() as IResignationTermsForm;
    this.lastWorkingDate.set(lastWorkingDate ?? null);
    this.noticeDays.set(noticeDays ?? null);
  }

  onDialogAccept(): void {
    if (!this.form) {
      return;
    }
    super.onSubmit();
  }

  protected override handleSubmit(): void {
    const values = this.form.getData();
    const isShort = this.notice()?.isShort ?? false;
    if (isShort && !values.shortNoticeAction) {
      this.notificationService.error(this.text.SHORT_REQUIRED);
      return;
    }
    const action = this.termsAction();
    this.loadingService.show(RESIGNATION_LOADING.TERMS[action]);
    this.form.disable();
    this.resignationService
      .saveTerms(action, this.target().id, toTermsRequest(values, isShort))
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
          this.logger.error('Failed to save the resignation terms', error),
      });
  }
}
