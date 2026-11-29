import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { ILeaveHoliday } from '@features/leave-management/types/leave-holiday.dto';
import {
  holidayInRangeMessage,
  holidaysInLeaveRange,
} from '@features/leave-management/utils/leave-holiday.util';

/** Under the leave date picker: shown only when the chosen dates take in a holiday. */
@Component({
  selector: 'app-leave-holiday-hint',
  templateUrl: './leave-holiday-hint.component.html',
  styleUrl: './leave-holiday-hint.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LeaveHolidayHintComponent {
  readonly holidays = input<ILeaveHoliday[]>([]);
  /** The picker's value: [start, end] or one date. */
  readonly selected = input<unknown>(null);

  protected readonly clashMessage = computed(() => {
    const clashes = holidaysInLeaveRange(this.holidays(), this.selected());
    return clashes.length ? holidayInRangeMessage(clashes) : '';
  });
}
