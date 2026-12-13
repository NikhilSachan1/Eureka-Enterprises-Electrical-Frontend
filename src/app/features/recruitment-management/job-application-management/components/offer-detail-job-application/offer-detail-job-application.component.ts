import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DRAWER_DATA } from '@shared/constants/drawer.constants';
import { JOB_APPLICATION_OFFER_MESSAGES } from '../../constants/job-application-offer.constants';
import { IJobApplicationOfferDrawerData } from '../../types/job-application-offer.interface';

/** One offer version's salary breakup in a side drawer; the card already shows the terms. */
@Component({
  selector: 'app-offer-detail-job-application',
  templateUrl: './offer-detail-job-application.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OfferDetailJobApplicationComponent {
  protected readonly drawerData = inject(
    DRAWER_DATA
  ) as IJobApplicationOfferDrawerData;

  protected readonly offer = this.drawerData.offer;
  protected readonly text = JOB_APPLICATION_OFFER_MESSAGES.DRAWER;
}
