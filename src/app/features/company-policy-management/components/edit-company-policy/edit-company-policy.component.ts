import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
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
import { EDIT_COMPANY_POLICY_FORM_CONFIG } from '../../config';
import {
  COMPANY_POLICY_MESSAGES,
  COMPANY_POLICY_TEXT,
} from '../../constants/company-policy.constants';
import { ICompanyPolicyEditFormDto } from '../../types/company-policy.dto';

/** Edits a policy; saving makes a new version and keeps the old text in the history. */
@Component({
  selector: 'app-edit-company-policy',
  imports: [
    PageHeaderComponent,
    ButtonComponent,
    InputFieldComponent,
    ReactiveFormsModule,
  ],
  templateUrl: './edit-company-policy.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditCompanyPolicyComponent
  extends FormBase<ICompanyPolicyEditFormDto>
  implements OnInit
{
  private readonly companyPolicyService = inject(CompanyPolicyService);
  private readonly routerNavigationService = inject(RouterNavigationService);
  private readonly activatedRoute = inject(ActivatedRoute);

  protected readonly pageHeaderConfig: Partial<IPageHeaderConfig> = {
    title: COMPANY_POLICY_TEXT.EDIT.TITLE,
    subtitle: COMPANY_POLICY_TEXT.EDIT.SUBTITLE,
  };
  private readonly initialData = signal<ICompanyPolicyEditFormDto | null>(null);
  protected readonly isFormReady = signal(false);
  private policyId = '';

  ngOnInit(): void {
    this.policyId = this.activatedRoute.snapshot.params['policyId'] as string;
    this.loadingService.show(COMPANY_POLICY_MESSAGES.LOADING.LOAD);
    this.companyPolicyService
      .getPolicyById(this.policyId)
      .pipe(
        finalize(() => this.loadingService.hide()),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: policy => {
          const defaults: ICompanyPolicyEditFormDto = {
            title: policy.title,
            content: policy.content,
            note: null,
          };
          this.initialData.set(defaults);
          this.form = this.formService.createForm(
            EDIT_COMPANY_POLICY_FORM_CONFIG,
            { destroyRef: this.destroyRef, defaultValues: defaults }
          );
          this.isFormReady.set(true);
        },
        error: () => {
          this.notificationService.error(COMPANY_POLICY_MESSAGES.ERROR.LOAD);
          this.navigateToManage();
        },
      });
  }

  protected override handleSubmit(): void {
    this.loadingService.show(COMPANY_POLICY_MESSAGES.LOADING.EDIT);
    this.form.disable();
    this.companyPolicyService
      .editPolicy(this.form.getData(), this.policyId)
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
          this.navigateToManage();
        },
        error: () =>
          this.notificationService.error(COMPANY_POLICY_MESSAGES.ERROR.EDIT),
      });
  }

  private navigateToManage(): void {
    void this.routerNavigationService.navigateToRoute([
      ROUTE_BASE_PATHS.COMPANY_POLICY,
      ROUTES.COMPANY_POLICY.MANAGE,
    ]);
  }

  /** Edit page: reset brings back the saved text, so the button says "Undo". */
  protected override resetRestoresSavedDetails(): boolean {
    return true;
  }

  protected onReset(): void {
    this.confirmResetSingleForm(() => {
      this.onResetSingleForm(this.initialData() ?? {});
    });
  }
}
