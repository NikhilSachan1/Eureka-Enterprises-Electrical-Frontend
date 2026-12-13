import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { NgClass } from '@angular/common';
import { JOB_APPLICATION_STAGE_TEXT } from '../../constants';
import { JOB_APPLICATION_STAGE_TONE_STYLE } from '@features/recruitment-shared/constants/recruitment-card.constants';
import { EJobApplicationDetailTab } from '../../types/job-application.enum';
import { IJobApplicationStageTile } from '../../types/job-application.interface';

/** One card per stage, each saying where it stands; the selected one opens below. */
@Component({
  selector: 'app-stage-tiles-job-application',
  imports: [NgClass],
  templateUrl: './stage-tiles-job-application.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StageTilesJobApplicationComponent {
  readonly tiles = input.required<IJobApplicationStageTile[]>();
  readonly active = input<EJobApplicationDetailTab | null>(null);
  readonly selected = output<EJobApplicationDetailTab>();

  protected readonly styles = JOB_APPLICATION_STAGE_TONE_STYLE;
  protected readonly text = JOB_APPLICATION_STAGE_TEXT;
}
