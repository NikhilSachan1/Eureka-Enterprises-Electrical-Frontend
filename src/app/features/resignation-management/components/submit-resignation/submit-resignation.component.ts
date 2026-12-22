import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  OnInit,
  output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { FormBase } from '@shared/base/form.base';
import { ButtonComponent } from '@shared/components/button/button.component';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { formatOfferDay } from '@features/recruitment-shared/utils/candidate-offer.util';
import { ResignationService } from '../../services/resignation.service';
import { buildSubmitResignationFormConfig } from '../../config/form/resignation-form.config';
import {
  PROBATION_NOTICE_SOURCES,
  RESIGNATION_LOADING,
  RESIGNATION_TEXT,
} from '../../constants/resignation.constants';
import { IMyResignationResponseDto } from '../../types/resignation.dto';
import { ISubmitResignationForm } from '../../types/resignation.interface';
import {
  daysLabel,
  toDate,
  toSubmitRequest,
  unservedDays,
} from '../../utils/resignation.util';

/** The employee's resignation form, with the notice period they owe. */
@Component({
  selector: 'app-submit-resignation',
  imports: [ReactiveFormsModule, ButtonComponent, InputFieldComponent],
  templateUrl: './submit-resignation.component.html',
  styleUrl: './submit-resignation.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SubmitResignationComponent
  extends FormBase<ISubmitResignationForm>
  implements OnInit
{
  private readonly resignationService = inject(ResignationService);

  readonly panel = input.required<IMyResignationResponseDto>();
  readonly submitted = output<void>();

  protected readonly text = RESIGNATION_TEXT.MINE;
  protected readonly noticeLabel = computed(() =>
    daysLabel(this.panel().notice.days)
  );
  protected readonly noticeEnd = computed(() =>
    formatOfferDay(this.panel().noticeEndDate)
  );
  protected readonly isProbation = computed(() =>
    PROBATION_NOTICE_SOURCES.includes(this.panel().notice.source)
  );

  private readonly requestedLastDate = signal<Date | null>(null);
  /** Shown when the chosen day leaves notice days unserved. */
  protected readonly earlyText = computed(() => {
    const lastDay = this.requestedLastDate();
    const unserved = lastDay
      ? unservedDays(toDate(this.panel().noticeEndDate), lastDay)
      : 0;
    return unserved
      ? this.text.EARLY(daysLabel(unserved), this.noticeEnd())
      : null;
  });

  ngOnInit(): void {
    const { today, noticeEndDate } = this.panel();
    this.form = this.formService.createForm<ISubmitResignationForm>(
      buildSubmitResignationFormConfig(toDate(today), toDate(noticeEndDate)),
      {
        destroyRef: this.destroyRef,
        defaultValues: { requestedLastDate: toDate(noticeEndDate) },
      }
    );
    this.form.formGroup
      .get('requestedLastDate')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(value => this.requestedLastDate.set(value ?? null));
  }

  protected override handleSubmit(): void {
    this.loadingService.show(RESIGNATION_LOADING.SUBMIT);
    const request = toSubmitRequest(this.form.getData());
    this.form.disable();
    this.resignationService
      .submit(request)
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
          this.submitted.emit();
        },
        error: (error: unknown) =>
          this.logger.error('Failed to submit the resignation', error),
      });
  }
}
