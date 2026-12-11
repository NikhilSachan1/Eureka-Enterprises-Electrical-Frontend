import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { OFFER_TEXT } from '../../constants/career-offer.constants';
import { IOfferView } from '../../types/career-offer.interface';

/** An offer laid out like the letter: key terms, the salary table and other terms. */
@Component({
  selector: 'app-offer-terms',
  templateUrl: './offer-terms.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OfferTermsComponent {
  readonly offer = input.required<IOfferView>();

  protected readonly text = OFFER_TEXT;
}
