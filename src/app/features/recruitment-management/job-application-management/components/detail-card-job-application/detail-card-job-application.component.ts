import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NgClass } from '@angular/common';
import {
  JOB_APPLICATION_CARD_NOTE_TONE,
  JOB_APPLICATION_CARD_TEXT,
} from '../../constants/job-application-card.constants';
import { JOB_APPLICATION_STAGE_TONE_STYLE } from '../../constants/job-application-stage.constants';
import { EJobApplicationStageTone } from '../../types/job-application.enum';
import {
  IJobApplicationCardField,
  IJobApplicationCardNote,
  IJobApplicationCardStep,
} from '../../types/job-application.interface';

/**
 * One test, interview round or offer: a header with the status and buttons, the labelled
 * values, a timeline of who did what and when, then the notes as a discussion.
 * Buttons go in `[cardActions]`.
 */
@Component({
  selector: 'app-detail-card-job-application',
  imports: [NgClass],
  templateUrl: './detail-card-job-application.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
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
  protected readonly statusStyle = JOB_APPLICATION_STAGE_TONE_STYLE;
  protected readonly text = JOB_APPLICATION_CARD_TEXT;
}
