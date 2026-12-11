import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { NgClass } from '@angular/common';
import {
  JOB_APPLICATION_DETAIL_TABS,
  JOB_APPLICATION_NOW_TONE_STYLE,
  JOB_APPLICATION_STAGE_TEXT,
} from '../../constants';
import { EJobApplicationDetailTab } from '../../types/job-application.enum';
import { IJobApplicationNowView } from '../../types/job-application.interface';

/** The dark "right now" card: what is happening, the figures behind it, and where to act. */
@Component({
  selector: 'app-now-job-application',
  imports: [NgClass],
  templateUrl: './now-job-application.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NowJobApplicationComponent {
  readonly view = input.required<IJobApplicationNowView>();
  /** The stage open below: no button to open it again. */
  readonly activeStage = input<EJobApplicationDetailTab | null>(null);
  readonly go = output<EJobApplicationDetailTab>();

  protected readonly styles = JOB_APPLICATION_NOW_TONE_STYLE;
  protected readonly text = JOB_APPLICATION_STAGE_TEXT;
  protected readonly goLabel = computed(() =>
    this.text.GO(JOB_APPLICATION_DETAIL_TABS[this.view().stage].label)
  );
  protected readonly showGo = computed(
    () => this.view().stage !== this.activeStage()
  );
}
