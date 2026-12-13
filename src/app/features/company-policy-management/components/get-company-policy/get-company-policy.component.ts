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
import { LoadingService, NotificationService } from '@shared/services';
import { IPageHeaderConfig } from '@shared/types';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { CompanyPolicyService } from '../../services/company-policy.service';
import {
  COMPANY_POLICY_MESSAGES,
  COMPANY_POLICY_TEXT,
} from '../../constants/company-policy.constants';
import { ICompanyPolicyReaderItem } from '../../types/company-policy.interface';
import { toPolicyReaderItems } from '../../utils/company-policy.util';
import { CompanyPolicyReaderComponent } from '../company-policy-reader/company-policy-reader.component';

/** The company policy, as every employee reads it. */
@Component({
  selector: 'app-get-company-policy',
  imports: [PageHeaderComponent, CompanyPolicyReaderComponent],
  templateUrl: './get-company-policy.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GetCompanyPolicyComponent implements OnInit {
  private readonly companyPolicyService = inject(CompanyPolicyService);
  private readonly loadingService = inject(LoadingService);
  private readonly notificationService = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly items = signal<ICompanyPolicyReaderItem[]>([]);
  protected readonly isLoaded = signal(false);
  protected readonly pageHeaderConfig: Partial<IPageHeaderConfig> = {
    title: COMPANY_POLICY_TEXT.READER.TITLE,
    subtitle: COMPANY_POLICY_TEXT.READER.SUBTITLE,
  };

  ngOnInit(): void {
    this.loadingService.show(COMPANY_POLICY_MESSAGES.LOADING.LOAD);
    this.companyPolicyService
      .getActivePolicies()
      .pipe(
        finalize(() => {
          this.loadingService.hide();
          this.isLoaded.set(true);
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: policies => this.items.set(toPolicyReaderItems(policies)),
        error: () =>
          this.notificationService.error(COMPANY_POLICY_MESSAGES.ERROR.LOAD),
      });
  }
}
