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
import { finalize, forkJoin, of, take } from 'rxjs';
import { FormBase } from '@shared/base/form.base';
import {
  AppConfigurationService,
  RouterNavigationService,
} from '@shared/services';
import { ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';
import { ESkeletonVariant, IPageHeaderConfig } from '@shared/types';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { SkeletonComponent } from '@shared/components/skeleton/skeleton.component';
import { StepperComponent } from '@shared/components/stepper/stepper.component';
import { SalaryStructureEditorComponent } from '@features/payroll-management/shared/components/salary-structure-editor/salary-structure-editor.component';
import { JobApplicationService } from '../../services/job-application.service';
import { JobApplicationOfferService } from '../../services/job-application-offer.service';
import {
  buildSendOfferJobApplicationFormConfig,
  SEND_OFFER_STEPPER_CONFIG,
} from '../../config/form/send-offer-job-application.config';
import { NOTICE_POLICY_CONFIG_VALUE } from '../../config/notice-policy.config';
import {
  JOB_APPLICATION_OFFER_PAGE_TEXT,
  JOB_APPLICATION_OFFER_STEP,
} from '../../constants/job-application-offer.constants';
import {
  IJobApplicationOfferCandidateCard,
  IJobApplicationOfferView,
  ISendOfferForm,
} from '../../types/job-application-offer.interface';
import { toOfferCandidateCard } from '../../utils/job-application.util';
import {
  newOfferFormValues,
  reviseOfferFormValues,
  toJobApplicationOfferView,
  toOfferStepValues,
  toOfferSummary,
  toSendOfferRequest,
} from '../../utils/job-application-offer.util';

/** Send a job offer, or a revised version of one, in four steps: role and dates, salary, probation and notice, review. */
@Component({
  selector: 'app-send-offer-job-application',
  imports: [
    ReactiveFormsModule,
    PageHeaderComponent,
    InputFieldComponent,
    ButtonComponent,
    SkeletonComponent,
    SalaryStructureEditorComponent,
    StepperComponent,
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
  private readonly appConfigurationService = inject(AppConfigurationService);

  /** Route param, bound by withComponentInputBinding. */
  readonly applicationId = input.required<string>();
  /** Query param: the version being revised; missing for a new offer. */
  readonly revise = input<string>();

  protected readonly text = JOB_APPLICATION_OFFER_PAGE_TEXT;
  protected readonly STEP = JOB_APPLICATION_OFFER_STEP;
  protected readonly ESkeletonVariant = ESkeletonVariant;
  protected readonly isLoading = signal(true);
  protected readonly hasLoadFailed = signal(false);
  protected readonly isFormReady = signal(false);
  protected readonly showProbation = signal(true);
  protected readonly candidate =
    signal<IJobApplicationOfferCandidateCard | null>(null);
  /** The version being revised, shown with what the candidate asked for. */
  protected readonly revising = signal<IJobApplicationOfferView | null>(null);
  private initialValues: Record<string, Partial<ISendOfferForm>> = {};
  /** On the last step: what goes out. Read again each time the step changes. */
  protected readonly summary = computed(() => {
    if (
      this.activeStep() !== JOB_APPLICATION_OFFER_STEP.SEND ||
      !this.isFormReady()
    ) {
      return [];
    }
    const values = this.multiStepForm.getRawData();
    const label =
      this.appConfigurationService
        .designations()
        .find(option => option.value === values.designation)?.label ?? null;
    return toOfferSummary(values, label);
  });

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
      policy: this.appConfigurationService
        .afterTouchedConfiguration(() =>
          this.appConfigurationService.configurationValue(
            NOTICE_POLICY_CONFIG_VALUE
          )()
        )
        .pipe(take(1)),
    })
      .pipe(
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: ({ detail, offers, policy }) => {
          const offer = reviseId
            ? offers.find(item => item.id === reviseId)
            : undefined;
          if (reviseId && !offer?.canRevise) {
            this.notificationService.error(this.text.ERROR.NOT_OPEN);
            this.goBack();
            return;
          }
          this.candidate.set(toOfferCandidateCard(detail));
          this.revising.set(offer ? toJobApplicationOfferView(offer) : null);
          const values = offer
            ? reviseOfferFormValues(offer, policy)
            : newOfferFormValues(
                detail.job.designation ?? null,
                detail.job.location,
                policy
              );
          this.buildForm(!!offer, values);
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

  private buildForm(isRevise: boolean, values: Partial<ISendOfferForm>): void {
    const config = buildSendOfferJobApplicationFormConfig(isRevise);
    this.initialValues = toOfferStepValues(values, config.fields);
    this.stepperConfig = SEND_OFFER_STEPPER_CONFIG;
    this.multiStepForm = this.formService.createMultiStepForm<ISendOfferForm>(
      config,
      this.destroyRef,
      this.initialValues
    );
    const probation =
      this.multiStepForm.forms[
        JOB_APPLICATION_OFFER_STEP.PROBATION
      ].formGroup.get('isProbation');
    this.showProbation.set(probation?.value === true);
    probation?.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(value => this.showProbation.set(value === true));
    this.isFormReady.set(true);
  }

  protected override handleSubmit(): void {
    const values = this.multiStepForm.getRawData();
    const errors = this.text.ERROR;
    if (!values.grossSalary) {
      this.notificationService.error(errors.GROSS);
      this.activeStep.set(JOB_APPLICATION_OFFER_STEP.SALARY);
      return;
    }
    if (values.isProbation && !values.probationMonths) {
      this.notificationService.error(errors.PROBATION);
      this.activeStep.set(JOB_APPLICATION_OFFER_STEP.PROBATION);
      return;
    }
    if (
      values.joiningDate &&
      values.validUntil &&
      values.validUntil.getTime() > values.joiningDate.getTime()
    ) {
      this.notificationService.error(errors.VALID_AFTER_JOINING);
      this.activeStep.set(JOB_APPLICATION_OFFER_STEP.ROLE);
      return;
    }
    const body = toSendOfferRequest(values);
    const revising = this.revising();
    const loading = this.text.LOADING;
    this.loadingService.show(revising ? loading.REVISE : loading.SEND);
    this.multiStepForm.disable();

    const request = revising
      ? this.offerService.revise(this.applicationId(), revising.id, body)
      : this.offerService.send(this.applicationId(), body);
    request
      .pipe(
        finalize(() => {
          this.loadingService.hide();
          this.isSubmitting.set(false);
          this.multiStepForm.enable();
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
    this.confirmResetMultiStepForm(this.initialValues);
  }

  /** A step's reset puts back what that step started with. */
  protected override onResetParticularForm(
    initialData?: Partial<ISendOfferForm>
  ): void {
    super.onResetParticularForm(
      initialData ?? this.initialValues[this.activeStep().toString()]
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
