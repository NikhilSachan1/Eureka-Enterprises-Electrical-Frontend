import {
  ChangeDetectionStrategy,
  Component,
  computed,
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
import { McqQuestionService } from '../../services/mcq-question.service';
import { ADD_MCQ_QUESTION_FORM_CONFIG } from '../../config';
import { MCQ_QUESTION_MESSAGES } from '../../constants';
import { IMcqQuestionUpsertFormDto } from '../../types/mcq-question.dto';
import { findMcqQuestionFormProblem } from '../../utils/mcq-question.util';

@Component({
  selector: 'app-add-mcq-question',
  imports: [
    PageHeaderComponent,
    ButtonComponent,
    InputFieldComponent,
    ReactiveFormsModule,
  ],
  templateUrl: './add-mcq-question.component.html',
  styleUrl: './add-mcq-question.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddMcqQuestionComponent
  extends FormBase<IMcqQuestionUpsertFormDto>
  implements OnInit
{
  private readonly mcqQuestionService = inject(McqQuestionService);
  private readonly routerNavigationService = inject(RouterNavigationService);

  protected pageHeaderConfig = computed(() => this.getPageHeaderConfig());

  ngOnInit(): void {
    this.form = this.formService.createForm<IMcqQuestionUpsertFormDto>(
      ADD_MCQ_QUESTION_FORM_CONFIG,
      { destroyRef: this.destroyRef }
    );
  }

  protected override handleSubmit(): void {
    const formData = this.form.getData();
    const problem = findMcqQuestionFormProblem(formData);
    if (problem) {
      this.notificationService.error(problem);
      this.isSubmitting.set(false);
      return;
    }

    this.loadingService.show(MCQ_QUESTION_MESSAGES.LOADING.ADD);
    this.form.disable();

    this.mcqQuestionService
      .addQuestion(formData)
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
            ROUTE_BASE_PATHS.RECRUITMENT.BASE,
            ROUTE_BASE_PATHS.RECRUITMENT.MCQ_QUESTION,
            ROUTES.RECRUITMENT.MCQ_QUESTION.LIST,
          ]);
        },
        error: () => {
          this.notificationService.error(MCQ_QUESTION_MESSAGES.ERROR.ADD);
        },
      });
  }

  protected onReset(): void {
    this.confirmResetSingleForm(() => {
      this.onResetSingleForm();
    });
  }

  private getPageHeaderConfig(): Partial<IPageHeaderConfig> {
    return {
      title: 'Add Question',
      subtitle:
        'Give 2 to 4 options and pick the right one. Leave C and D empty for a two-option question.',
    };
  }
}
