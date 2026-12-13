import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  signal,
} from '@angular/core';
import { NgClass } from '@angular/common';
import {
  CAREER_TEST_MESSAGES,
  CAREER_TEST_REVIEW_FILTER_LABELS,
} from '../../constants/career-test.constants';
import { ICandidateTestReviewDto } from '../../types/candidate-test.dto';
import { ECareerTestReviewFilter } from '@features/recruitment-shared/types/candidate-test.enum';
import {
  ICareerTestReviewItem,
  ICareerTestReviewOption,
  ICareerTestReviewTab,
} from '../../types/candidate.interface';
import {
  matchesReviewFilter,
  toTestReviewItems,
} from '../../utils/candidate-test.util';

/** After submitting: every question with the candidate's options and the right ones. */
@Component({
  selector: 'app-career-test-answers',
  imports: [NgClass],
  templateUrl: './career-test-answers.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CareerTestAnswersComponent {
  readonly review = input.required<ICandidateTestReviewDto[]>();

  protected readonly messages = CAREER_TEST_MESSAGES.ANSWER_SHEET;
  protected readonly filter = signal(ECareerTestReviewFilter.ALL);
  private readonly items = computed(() => toTestReviewItems(this.review()));
  protected readonly tabs = computed<ICareerTestReviewTab[]>(() =>
    Object.values(ECareerTestReviewFilter).map(value => ({
      value,
      label: CAREER_TEST_REVIEW_FILTER_LABELS[value],
      count: this.items().filter(item => matchesReviewFilter(item, value))
        .length,
    }))
  );
  protected readonly visibleItems = computed(() =>
    this.items().filter(item => matchesReviewFilter(item, this.filter()))
  );

  protected select(filter: ECareerTestReviewFilter): void {
    this.filter.set(filter);
  }

  protected markClass(item: ICareerTestReviewItem): string {
    if (item.isCorrect) {
      return 'bg-green-100 text-green-700';
    }
    return item.isSkipped
      ? 'bg-surface-100 text-content-secondary'
      : 'bg-red-100 text-red-700';
  }

  protected optionClass(option: ICareerTestReviewOption): string {
    if (option.isCorrect) {
      return 'border-green-300 bg-green-50';
    }
    return option.isChosen ? 'border-red-300 bg-red-50' : 'border-border';
  }

  protected letterClass(option: ICareerTestReviewOption): string {
    if (option.isCorrect) {
      return 'bg-green-600 text-white';
    }
    return option.isChosen
      ? 'bg-red-500 text-white'
      : 'bg-surface-100 text-content-secondary';
  }
}
