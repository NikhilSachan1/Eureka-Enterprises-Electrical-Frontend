import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
} from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

/** The rich text of one policy, with document typography. The API cleans it before saving. */
@Component({
  selector: 'app-company-policy-content',
  templateUrl: './company-policy-content.component.html',
  styleUrl: './company-policy-content.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CompanyPolicyContentComponent {
  private readonly domSanitizer = inject(DomSanitizer);

  readonly content = input.required<string>();

  protected readonly html = computed<SafeHtml>(() =>
    this.domSanitizer.bypassSecurityTrustHtml(this.content() ?? '')
  );
}
