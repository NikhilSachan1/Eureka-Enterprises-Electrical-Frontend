import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { OFFER_TEXT } from '../../constants/career-offer.constants';
import { IOfferView } from '../../types/career-offer.interface';

/** The offer's salary table, laid out like Annexure A of the letter. */
@Component({
  selector: 'app-offer-terms',
  templateUrl: './offer-terms.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OfferTermsComponent {
  readonly offer = input.required<IOfferView>();

  protected readonly text = OFFER_TEXT;
}
