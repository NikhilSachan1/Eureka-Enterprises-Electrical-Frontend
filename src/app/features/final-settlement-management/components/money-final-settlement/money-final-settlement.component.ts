import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NgClass } from '@angular/common';
import { StatusPillJobApplicationComponent } from '@features/recruitment-shared/components/status-pill-job-application/status-pill-job-application.component';
import { ISettlementMoneyView } from '../../types/final-settlement.interface';

/** What the company pays and what it receives in one step, and what is left in the end. */
@Component({
  selector: 'app-money-final-settlement',
  imports: [NgClass, StatusPillJobApplicationComponent],
  templateUrl: './money-final-settlement.component.html',
  styleUrl: './money-final-settlement.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MoneyFinalSettlementComponent {
  readonly money = input.required<ISettlementMoneyView>();
}
