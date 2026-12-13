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
import { DRAWER_DATA } from '@shared/constants/drawer.constants';
import { NotificationService } from '@shared/services';
import { ESkeletonVariant } from '@shared/types';
import { SkeletonComponent } from '@shared/components/skeleton/skeleton.component';
import { CompanyPolicyService } from '../../services/company-policy.service';
import {
  COMPANY_POLICY_MESSAGES,
  COMPANY_POLICY_TEXT,
} from '../../constants/company-policy.constants';
import {
  ICompanyPolicyHistoryDrawerData,
  ICompanyPolicyVersionItem,
} from '../../types/company-policy.interface';
import { toPolicyVersionItems } from '../../utils/company-policy.util';
import { CompanyPolicyContentComponent } from '../company-policy-content/company-policy-content.component';

/** Every saved version of one policy, newest first, with who saved it and when. */
@Component({
  selector: 'app-company-policy-history',
  imports: [CompanyPolicyContentComponent, SkeletonComponent],
  templateUrl: './company-policy-history.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CompanyPolicyHistoryComponent implements OnInit {
  private readonly drawerData = inject(
    DRAWER_DATA
  ) as ICompanyPolicyHistoryDrawerData;
  private readonly companyPolicyService = inject(CompanyPolicyService);
  private readonly notificationService = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly items = signal<ICompanyPolicyVersionItem[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly text = COMPANY_POLICY_TEXT.HISTORY;
  protected readonly ESkeletonVariant = ESkeletonVariant;

  ngOnInit(): void {
    this.companyPolicyService
      .getVersions(this.drawerData.policyId)
      .pipe(
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: versions => this.items.set(toPolicyVersionItems(versions)),
        error: () =>
          this.notificationService.error(COMPANY_POLICY_MESSAGES.ERROR.HISTORY),
      });
  }
}
