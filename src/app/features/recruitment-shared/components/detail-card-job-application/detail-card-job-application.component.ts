import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { NgClass, NgTemplateOutlet } from '@angular/common';
import { buildCompactTimelineConfig } from '@shared/config';
import { ETimelineLayout } from '@shared/types';
import { TimelineComponent } from '@shared/components/timeline/timeline.component';
import {
  JOB_APPLICATION_CARD_NOTE_TONE,
  JOB_APPLICATION_CARD_TEXT,
} from '../../constants/job-application-card.constants';
import { StatusPillJobApplicationComponent } from '../status-pill-job-application/status-pill-job-application.component';
import { EJobApplicationStageTone } from '../../types/recruitment-card.enum';
import {
  IJobApplicationCardField,
  IJobApplicationCardNote,
  IJobApplicationCardStep,
} from '../../types/recruitment-card.interface';

/**
 * One test, interview round or offer: a header with the status and buttons, the labelled
 * values, a timeline of who did what and when, then the notes as a discussion.
 * Buttons go in `[cardActions]`.
 */
@Component({
  selector: 'app-detail-card-job-application',
  imports: [
    NgClass,
    NgTemplateOutlet,
    StatusPillJobApplicationComponent,
    TimelineComponent,
  ],
  templateUrl: './detail-card-job-application.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class DetailCardJobApplicationComponent {
  readonly icon = input.required<string>();
  readonly title = input.required<string>();
  readonly subtitle = input<string | null>(null);
  readonly statusLabel = input<string | null>(null);
  readonly statusTone = input<EJobApplicationStageTone>(
    EJobApplicationStageTone.IDLE
  );
  /** A small flag beside the status, e.g. "Upcoming" or "Latest". */
  readonly flag = input<string | null>(null);
  readonly fields = input<IJobApplicationCardField[]>([]);
  readonly steps = input<IJobApplicationCardStep[]>([]);
  readonly notes = input<IJobApplicationCardNote[]>([]);
  /** Greyed out, e.g. a cancelled round. */
  readonly isMuted = input(false);

  protected readonly noteTone = JOB_APPLICATION_CARD_NOTE_TONE;
  /** The steps in a row, on the shared timeline. */
  private readonly stepsWithTone = computed(() =>
    this.steps().map(step => ({
      ...step,
      iconBox: this.noteTone[step.tone].iconBox,
    }))
  );
  protected readonly rowTimeline = computed(() =>
    buildCompactTimelineConfig(this.stepsWithTone(), ETimelineLayout.HORIZONTAL)
  );
  protected readonly text = JOB_APPLICATION_CARD_TEXT;
}
