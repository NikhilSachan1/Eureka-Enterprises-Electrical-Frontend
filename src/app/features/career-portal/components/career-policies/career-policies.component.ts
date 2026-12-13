import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { LoggerService } from '@core/services';
import { CompanyPolicyReaderComponent } from '@features/company-policy-management/components/company-policy-reader/company-policy-reader.component';
import { ICompanyPolicyReaderItem } from '@features/company-policy-management/types/company-policy.interface';
import { toPolicyReaderItems } from '@features/company-policy-management/utils/company-policy.util';
import { CareerPolicyService } from '../../services/career-policy.service';
import { CAREER_POLICY_TEXT } from '../../constants/career-policy.constants';

/** The company policy, as a candidate reads it before accepting an offer. */
@Component({
  selector: 'app-career-policies',
  imports: [CompanyPolicyReaderComponent],
  templateUrl: './career-policies.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CareerPoliciesComponent implements OnInit {
  private readonly careerPolicyService = inject(CareerPolicyService);
  private readonly logger = inject(LoggerService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly items = signal<ICompanyPolicyReaderItem[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly hasError = signal(false);
  protected readonly text = CAREER_POLICY_TEXT;

  ngOnInit(): void {
    this.careerPolicyService
      .list()
      .pipe(
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: policies => this.items.set(toPolicyReaderItems(policies)),
        error: error => {
          this.hasError.set(true);
          this.logger.error('Could not load the company policies', error);
        },
      });
  }
}
