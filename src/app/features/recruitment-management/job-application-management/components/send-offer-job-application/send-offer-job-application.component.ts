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
import { ReactiveFormsModule } from '@angular/forms';
import { finalize, forkJoin, of } from 'rxjs';
import { FormBase } from '@shared/base/form.base';
import { RouterNavigationService } from '@shared/services';
import { ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';
import { ESkeletonVariant, IPageHeaderConfig } from '@shared/types';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { SkeletonComponent } from '@shared/components/skeleton/skeleton.component';
import { SalaryStructureEditorComponent } from '@features/payroll-management/shared/components/salary-structure-editor/salary-structure-editor.component';
import { OFFER_TEXT } from '@features/career-portal/constants/career-offer.constants';
import { JobApplicationService } from '../../services/job-application.service';
import { JobApplicationOfferService } from '../../services/job-application-offer.service';
import { buildSendOfferJobApplicationFormConfig } from '../../config/form/send-offer-job-application.config';
import { JOB_APPLICATION_OFFER_PAGE_TEXT } from '../../constants/job-application-offer.constants';
import {
  IJobApplicationOfferView,
  ISendOfferForm,
} from '../../types/job-application-offer.interface';
import { fullName } from '../../utils/job-application.util';
import {
  newOfferFormValues,
  reviseOfferFormValues,
  toJobApplicationOfferView,
  toSendOfferRequest,
} from '../../utils/job-application-offer.util';

/** Send a job offer, or a revised version of one: role and dates, monthly salary breakup, terms. */
@Component({
  selector: 'app-send-offer-job-application',
  imports: [
    ReactiveFormsModule,
    PageHeaderComponent,
    InputFieldComponent,
    ButtonComponent,
    SkeletonComponent,
    SalaryStructureEditorComponent,
  ],
  templateUrl: './send-offer-job-application.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SendOfferJobApplicationComponent
  extends FormBase<ISendOfferForm>
  implements OnInit
{
  private readonly jobApplicationService = inject(JobApplicationService);
  private readonly offerService = inject(JobApplicationOfferService);
  private readonly routerNavigationService = inject(RouterNavigationService);

  /** Route param, bound by withComponentInputBinding. */
  readonly applicationId = input.required<string>();
  /** Query param: the version being revised; missing for a new offer. */
  readonly revise = input<string>();

  protected readonly text = JOB_APPLICATION_OFFER_PAGE_TEXT;
  protected readonly offerText = OFFER_TEXT;
  protected readonly ESkeletonVariant = ESkeletonVariant;
  protected readonly isLoading = signal(true);
  protected readonly hasLoadFailed = signal(false);
  protected readonly isFormReady = signal(false);
  protected readonly showProbation = signal(true);
  protected readonly forLine = signal('');
  /** The version being revised, shown with what the candidate asked for. */
  protected readonly revising = signal<IJobApplicationOfferView | null>(null);
  private initialValues: Partial<ISendOfferForm> = {};

  protected readonly pageHeaderConfig = computed<Partial<IPageHeaderConfig>>(
    () => {
      const revising = this.revising();
      return {
        title: revising
          ? this.text.REVISE_TITLE(revising.version)
          : this.text.SEND_TITLE,
        subtitle: this.text.SUBTITLE,
        showGoBackButton: true,
      };
    }
  );

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    const reviseId = this.revise();
    this.isLoading.set(true);
    this.hasLoadFailed.set(false);
    forkJoin({
      detail: this.jobApplicationService.getJobApplicationById(
        this.applicationId()
      ),
      offers: reviseId
        ? this.offerService.getOffers(this.applicationId())
        : of([]),
    })
      .pipe(
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: ({ detail, offers }) => {
          const offer = reviseId
            ? offers.find(item => item.id === reviseId)
            : undefined;
          if (reviseId && !offer?.canRevise) {
            this.notificationService.error(this.text.ERROR.NOT_OPEN);
            this.goBack();
            return;
          }
          this.forLine.set(
            this.text.FOR(fullName(detail.candidate), detail.job.title)
          );
          this.revising.set(offer ? toJobApplicationOfferView(offer) : null);
          this.initialValues = offer
            ? reviseOfferFormValues(offer)
            : newOfferFormValues(
                detail.job.designationLabel ?? detail.job.title,
                detail.job.location
              );
          this.buildForm(!!offer);
        },
        error: error => {
          this.hasLoadFailed.set(true);
          this.logger.error(
            'Could not load the application for the offer',
            error
          );
        },
      });
  }

  private buildForm(isRevise: boolean): void {
    this.form = this.formService.createForm<ISendOfferForm>(
      buildSendOfferJobApplicationFormConfig(isRevise),
      { destroyRef: this.destroyRef, defaultValues: this.initialValues }
    );
    const probation = this.form.formGroup.get('isProbation');
    this.showProbation.set(probation?.value === true);
    probation?.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(value => this.showProbation.set(value === true));
    this.isFormReady.set(true);
  }

  protected override handleSubmit(): void {
    const values = this.form.getRawData();
    const errors = this.text.ERROR;
    if (!values.grossSalary) {
      this.notificationService.error(errors.GROSS);
      return;
    }
    if (values.isProbation && !values.probationMonths) {
      this.notificationService.error(errors.PROBATION);
      return;
    }
    if (
      values.joiningDate &&
      values.validUntil &&
      values.validUntil.getTime() > values.joiningDate.getTime()
    ) {
      this.notificationService.error(errors.VALID_AFTER_JOINING);
      return;
    }
    const body = toSendOfferRequest(values);
    const revising = this.revising();
    const loading = this.text.LOADING;
    this.loadingService.show(revising ? loading.REVISE : loading.SEND);
    this.form.disable();

    const request = revising
      ? this.offerService.revise(this.applicationId(), revising.id, body)
      : this.offerService.send(this.applicationId(), body);
    request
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
          this.goBack();
        },
        error: (error: unknown) =>
          this.logger.error('Could not send the offer', error),
      });
  }

  protected onReset(): void {
    this.confirmResetSingleForm(() =>
      this.onResetSingleForm(this.initialValues)
    );
  }

  /** Back to the application page. */
  private goBack(): void {
    void this.routerNavigationService.navigateToRoute([
      ROUTE_BASE_PATHS.RECRUITMENT.BASE,
      ROUTE_BASE_PATHS.RECRUITMENT.JOB_APPLICATION,
      ROUTES.RECRUITMENT.JOB_APPLICATION.VIEW,
      this.applicationId(),
    ]);
  }
}
