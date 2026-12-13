import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { COMPANY_POLICY_TEXT } from '../../constants/company-policy.constants';
import { ICompanyPolicyReaderItem } from '../../types/company-policy.interface';
import { CompanyPolicyContentComponent } from '../company-policy-content/company-policy-content.component';

/**
 * Every active policy on one page: a contents list (side on wide screens, top on phones) and
 * one card per section. Used by employees and by candidates.
 */
@Component({
  selector: 'app-company-policy-reader',
  imports: [CompanyPolicyContentComponent],
  templateUrl: './company-policy-reader.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CompanyPolicyReaderComponent {
  private readonly document = inject(DOCUMENT);

  readonly items = input.required<ICompanyPolicyReaderItem[]>();

  protected readonly text = COMPANY_POLICY_TEXT.READER;

  protected scrollTo(anchorId: string): void {
    this.document
      .getElementById(anchorId)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
