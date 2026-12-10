import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { NgClass } from '@angular/common';
import { DRAWER_DATA } from '@shared/constants/drawer.constants';
import {
  JOB_APPLICATION_ANSWER_FILTER_LABELS,
  JOB_APPLICATION_TEST_MESSAGES,
} from '../../constants/job-application-test.constants';
import { EJobApplicationAnswerFilter } from '../../types/job-application.enum';
import {
  IJobApplicationAnswerFilterTab,
  IJobApplicationTestAnswersDrawerData,
  IJobApplicationTestReviewItem,
} from '../../types/job-application-test.interface';
import { matchesAnswerFilter } from '../../utils/job-application-test.util';

/** Drawer: a scored test as an answer sheet, with tabs for wrong, skipped and correct. */
@Component({
  selector: 'app-test-answers-job-application',
  imports: [NgClass],
  templateUrl: './test-answers-job-application.component.html',
  styleUrl: './test-answers-job-application.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestAnswersJobApplicationComponent {
  protected readonly drawerData = inject(
    DRAWER_DATA
  ) as IJobApplicationTestAnswersDrawerData;

  protected readonly test = this.drawerData.test;
  protected readonly messages = JOB_APPLICATION_TEST_MESSAGES;
  protected readonly filter = signal(EJobApplicationAnswerFilter.ALL);

  protected readonly tabs: IJobApplicationAnswerFilterTab[] = Object.values(
    EJobApplicationAnswerFilter
  ).map(value => ({
    value,
    label: JOB_APPLICATION_ANSWER_FILTER_LABELS[value],
    count: this.test.review.filter(item => matchesAnswerFilter(item, value))
      .length,
  }));

  protected readonly items = computed(() =>
    this.test.review.filter(item => matchesAnswerFilter(item, this.filter()))
  );

  protected select(filter: EJobApplicationAnswerFilter): void {
    this.filter.set(filter);
  }

  protected markClass(item: IJobApplicationTestReviewItem): string {
    if (item.isCorrect) {
      return 'bg-green-600 text-white';
    }
    return item.isSkipped
      ? 'bg-surface-200 text-content-secondary'
      : 'bg-red-600 text-white';
  }

  protected answerClass(item: IJobApplicationTestReviewItem): string {
    if (item.isCorrect) {
      return 'text-green-700';
    }
    return item.isSkipped ? 'italic text-content-secondary' : 'text-red-700';
  }
}
