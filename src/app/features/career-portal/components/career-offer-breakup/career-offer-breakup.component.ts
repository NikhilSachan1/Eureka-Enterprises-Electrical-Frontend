import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DRAWER_DATA } from '@shared/constants/drawer.constants';
import { OfferTermsComponent } from '../offer-terms/offer-terms.component';
import { ICareerOfferBreakupDrawerData } from '../../types/career-offer.interface';

/** Drawer on My applications: the offer's salary table, as in the letter. */
@Component({
  selector: 'app-career-offer-breakup',
  imports: [OfferTermsComponent],
  template: '<app-offer-terms [offer]="offer" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CareerOfferBreakupComponent {
  protected readonly offer = (
    inject(DRAWER_DATA) as ICareerOfferBreakupDrawerData
  ).offer;
}
