import {
  ChangeDetectionStrategy,
  Component,
  computed,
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
import { McqQuestionService } from '../../services/mcq-question.service';
import { EDIT_MCQ_QUESTION_FORM_CONFIG } from '../../config';
import { MCQ_QUESTION_MESSAGES } from '../../constants';
import { IMcqQuestionUpsertFormDto } from '../../types/mcq-question.dto';
import {
  findMcqQuestionFormProblem,
  toMcqQuestionFormValues,
} from '../../utils/mcq-question.util';

@Component({
  selector: 'app-edit-mcq-question',
  imports: [
    PageHeaderComponent,
    ButtonComponent,
    InputFieldComponent,
    ReactiveFormsModule,
  ],
  templateUrl: './edit-mcq-question.component.html',
  styleUrl: './edit-mcq-question.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditMcqQuestionComponent
  extends FormBase<IMcqQuestionUpsertFormDto>
  implements OnInit
{
  private readonly mcqQuestionService = inject(McqQuestionService);
  private readonly routerNavigationService = inject(RouterNavigationService);
  private readonly activatedRoute = inject(ActivatedRoute);

  protected pageHeaderConfig = computed(() => this.getPageHeaderConfig());
  private readonly initialData = signal<IMcqQuestionUpsertFormDto | null>(null);
  /** The form is built after the question loads. */
  protected readonly isFormReady = signal(false);
  private questionId = '';

  ngOnInit(): void {
    this.questionId = this.activatedRoute.snapshot.params[
      'questionId'
    ] as string;
    this.loadQuestion();
  }

  private loadQuestion(): void {
    this.loadingService.show(MCQ_QUESTION_MESSAGES.LOADING.LOAD);
    this.mcqQuestionService
      .getQuestionById(this.questionId)
      .pipe(
        finalize(() => this.loadingService.hide()),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: question => {
          const defaults = toMcqQuestionFormValues(question);
          this.initialData.set(defaults);
          this.form = this.formService.createForm(
            EDIT_MCQ_QUESTION_FORM_CONFIG,
            { destroyRef: this.destroyRef, defaultValues: defaults }
          );
          this.isFormReady.set(true);
        },
        error: () => {
          this.notificationService.error(MCQ_QUESTION_MESSAGES.ERROR.LOAD);
          this.navigateToList();
        },
      });
  }

  protected override handleSubmit(): void {
    const formData = this.form.getData();
    const problem = findMcqQuestionFormProblem(formData);
    if (problem) {
      this.notificationService.error(problem);
      this.isSubmitting.set(false);
      return;
    }

    this.loadingService.show(MCQ_QUESTION_MESSAGES.LOADING.EDIT);
    this.form.disable();

    this.mcqQuestionService
      .editQuestion(formData, this.questionId)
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
          this.navigateToList();
        },
        error: () => {
          this.notificationService.error(MCQ_QUESTION_MESSAGES.ERROR.EDIT);
        },
      });
  }

  private navigateToList(): void {
    void this.routerNavigationService.navigateToRoute([
      ROUTE_BASE_PATHS.RECRUITMENT.BASE,
      ROUTE_BASE_PATHS.RECRUITMENT.MCQ_QUESTION,
      ROUTES.RECRUITMENT.MCQ_QUESTION.LIST,
    ]);
  }

  /** Edit page: reset brings back the saved details, so the button says "Undo". */
  protected override resetRestoresSavedDetails(): boolean {
    return true;
  }

  protected onReset(): void {
    this.confirmResetSingleForm(() => {
      this.onResetSingleForm(this.initialData() ?? {});
    });
  }

  private getPageHeaderConfig(): Partial<IPageHeaderConfig> {
    return {
      title: 'Edit Question',
      subtitle: 'Tests already sent keep the question as it was.',
    };
  }
}
