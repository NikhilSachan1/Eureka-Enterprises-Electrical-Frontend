import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { RouterNavigationService } from '@shared/services';
import { IPageHeaderConfig } from '@shared/types';
import { ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';
import { FormBase } from '@shared/base/form.base';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { CompanyPolicyService } from '../../services/company-policy.service';
import { ADD_COMPANY_POLICY_FORM_CONFIG } from '../../config';
import {
  COMPANY_POLICY_MESSAGES,
  COMPANY_POLICY_TEXT,
} from '../../constants/company-policy.constants';
import { ICompanyPolicyAddFormDto } from '../../types/company-policy.dto';

@Component({
  selector: 'app-add-company-policy',
  imports: [
    PageHeaderComponent,
    ButtonComponent,
    InputFieldComponent,
    ReactiveFormsModule,
  ],
  templateUrl: './add-company-policy.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddCompanyPolicyComponent
  extends FormBase<ICompanyPolicyAddFormDto>
  implements OnInit
{
  private readonly companyPolicyService = inject(CompanyPolicyService);
  private readonly routerNavigationService = inject(RouterNavigationService);

  protected readonly pageHeaderConfig: Partial<IPageHeaderConfig> = {
    title: COMPANY_POLICY_TEXT.ADD.TITLE,
    subtitle: COMPANY_POLICY_TEXT.ADD.SUBTITLE,
  };

  ngOnInit(): void {
    this.form = this.formService.createForm<ICompanyPolicyAddFormDto>(
      ADD_COMPANY_POLICY_FORM_CONFIG,
      { destroyRef: this.destroyRef }
    );
  }

  protected override handleSubmit(): void {
    this.loadingService.show(COMPANY_POLICY_MESSAGES.LOADING.ADD);
    this.form.disable();
    this.companyPolicyService
      .addPolicy(this.form.getData())
      .pipe(
        finalize(() => {
          this.isSubmitting.set(false);
          this.form.enable();
          this.loadingService.hide();
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: response => {
          this.notificationService.success(response.message);
          void this.routerNavigationService.navigateToRoute([
            ROUTE_BASE_PATHS.COMPANY_POLICY,
            ROUTES.COMPANY_POLICY.MANAGE,
          ]);
        },
        error: () =>
          this.notificationService.error(COMPANY_POLICY_MESSAGES.ERROR.ADD),
      });
  }

  protected onReset(): void {
    this.confirmResetSingleForm(() => {
      this.onResetSingleForm();
    });
  }
}
