import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DRAWER_DATA } from '@shared/constants/drawer.constants';
import { OFFER_SALARY_TABLE_TEXT } from '../../constants/offer-salary.constants';
import { IOfferSalaryDrawerData } from '../../types/offer-salary.interface';

/** One offer version's salary breakup, as Annexure A of the letter: the drawer HR and the candidate both open. */
@Component({
  selector: 'app-offer-salary-breakup',
  templateUrl: './offer-salary-breakup.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OfferSalaryBreakupComponent {
  protected readonly offer = (inject(DRAWER_DATA) as IOfferSalaryDrawerData)
    .offer;
  protected readonly text = OFFER_SALARY_TABLE_TEXT;
}
