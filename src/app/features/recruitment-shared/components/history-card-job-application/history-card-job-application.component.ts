import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { NgClass } from '@angular/common';
import { buildCompactTimelineConfig } from '@shared/config';
import { ETimelineLayout } from '@shared/types';
import { TimelineComponent } from '@shared/components/timeline/timeline.component';
import { IJobApplicationHistoryStep } from '../../types/recruitment-card.interface';

/** Who did what and when, top to bottom. Give it a height and it scrolls inside. */
@Component({
  selector: 'app-history-card-job-application',
  imports: [NgClass, TimelineComponent],
  templateUrl: './history-card-job-application.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class HistoryCardJobApplicationComponent {
  readonly title = input.required<string>();
  /** The latest first. */
  readonly steps = input.required<IJobApplicationHistoryStep[]>();

  protected readonly timeline = computed(() =>
    buildCompactTimelineConfig(this.steps(), ETimelineLayout.VERTICAL)
  );
}
