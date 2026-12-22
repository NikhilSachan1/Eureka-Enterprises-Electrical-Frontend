import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { NgClass } from '@angular/common';
import { ICONS } from '@shared/constants';
import { RESIGNATION_TEXT } from '../../constants/resignation.constants';
import { IMyResignationResponseDto } from '../../types/resignation.dto';
import { toReturnList } from '../../utils/resignation.util';
import { toOwnEntryList } from '@features/final-settlement-management/utils/final-settlement.util';

/** What the leaving employee still has to return, and what HR put on their expenses. */
@Component({
  selector: 'app-own-settlement-resignation',
  imports: [NgClass],
  templateUrl: './own-settlement-resignation.component.html',
  styleUrl: './own-settlement-resignation.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-5' },
})
export class OwnSettlementResignationComponent {
  readonly settlement =
    input.required<NonNullable<IMyResignationResponseDto['settlement']>>();

  protected readonly icons = ICONS;
  protected readonly text = RESIGNATION_TEXT.MINE;
  protected readonly toReturn = computed(() => toReturnList(this.settlement()));
  protected readonly entries = computed(() =>
    toOwnEntryList(this.settlement())
  );
}
