import { CurrencyPipe, NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  signal,
} from '@angular/core';
import { APP_CONFIG } from '@core/config';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import {
  PAYROLL_RULES_PREVIEW_GROSS_FIELD,
  PAYROLL_RULES_PREVIEW_GROSS_PRESETS,
  PAYROLL_RULES_PREVIEW_SUBTITLE,
} from '@features/payroll-management/config/payroll-rules-view.config';
import { IPayrollRules } from '@features/payroll-management/types/payroll.dto';
import { IPayrollRulesPreview } from '@features/payroll-management/types/payroll.interface';
import { buildRulesPreview } from '@features/payroll-management/shared/utils/payroll-rules.util';

/**
 * One full month for a sample gross under the given payroll rules: salary components,
 * employee deductions, take-home and employer cost. Recalculates whenever `rules` changes.
 */
@Component({
  selector: 'app-payroll-rules-preview',
  imports: [CurrencyPipe, NgTemplateOutlet, InputFieldComponent],
  templateUrl: './payroll-rules-preview.component.html',
  styleUrl: './payroll-rules-preview.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PayrollRulesPreviewComponent {
  readonly rules = input.required<IPayrollRules | null>();
  readonly subtitle = input<string>(PAYROLL_RULES_PREVIEW_SUBTITLE);

  protected readonly currencyFormat = APP_CONFIG.CURRENCY_CONFIG.DEFAULT;
  protected readonly grossPresets = PAYROLL_RULES_PREVIEW_GROSS_PRESETS;
  protected readonly previewGrossField = PAYROLL_RULES_PREVIEW_GROSS_FIELD;
  protected readonly previewGross = signal<number>(
    PAYROLL_RULES_PREVIEW_GROSS_PRESETS[1]
  );

  protected readonly preview = computed<IPayrollRulesPreview | null>(() => {
    const rules = this.rules();
    const gross = Number(this.previewGross() ?? 0);
    return rules && gross > 0 ? buildRulesPreview(gross, rules) : null;
  });

  protected setPreviewGross(gross: number | null | undefined): void {
    this.previewGross.set(Number(gross ?? 0));
  }
}
