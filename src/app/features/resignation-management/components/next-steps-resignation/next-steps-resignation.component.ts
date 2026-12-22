import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RESIGNATION_TEXT } from '../../constants/resignation.constants';

/** What the employee can expect after resigning. */
@Component({
  selector: 'app-next-steps-resignation',
  templateUrl: './next-steps-resignation.component.html',
  styleUrl: './next-steps-resignation.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NextStepsResignationComponent {
  protected readonly text = RESIGNATION_TEXT.MINE.STEPS;
}
