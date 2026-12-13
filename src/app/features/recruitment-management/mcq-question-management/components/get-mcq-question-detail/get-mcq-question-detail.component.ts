import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NgClass } from '@angular/common';
import { DrawerDetailBase } from '@shared/base/drawer-detail.base';
import { DRAWER_DATA } from '@shared/constants/drawer.constants';
import { ViewDetailComponent } from '@shared/components/view-detail/view-detail.component';
import { IMcqQuestionGetBaseResponseDto } from '../../types/mcq-question.dto';
import { IMcqQuestionOptionView } from '../../types/mcq-question.interface';
import { MCQ_QUESTION_DETAIL_TEMPLATES } from '../../constants/mcq-question.constants';
import { toMcqQuestionDetails } from '../../utils/mcq-question.util';

/** Drawer: one question with all its options, the right one marked. */
@Component({
  selector: 'app-get-mcq-question-detail',
  imports: [ViewDetailComponent, NgClass],
  templateUrl: './get-mcq-question-detail.component.html',
  styleUrl: './get-mcq-question-detail.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GetMcqQuestionDetailComponent extends DrawerDetailBase {
  protected readonly drawerData = inject(DRAWER_DATA) as {
    question: IMcqQuestionGetBaseResponseDto;
  };

  protected readonly templates = MCQ_QUESTION_DETAIL_TEMPLATES;
  protected readonly details = toMcqQuestionDetails(this.drawerData.question);

  protected asOptions(value: unknown): IMcqQuestionOptionView[] {
    return Array.isArray(value) ? (value as IMcqQuestionOptionView[]) : [];
  }
}
