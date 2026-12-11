import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NgClass } from '@angular/common';
import { DRAWER_DATA } from '@shared/constants/drawer.constants';
import { JOB_APPLICATION_OFFER_MESSAGES } from '../../constants/job-application-offer.constants';
import { JOB_APPLICATION_STAGE_TONE_STYLE } from '../../constants/job-application-stage.constants';
import { IJobApplicationOfferDrawerData } from '../../types/job-application-offer.interface';

/** One offer version's structure in a side drawer: the headline money, key terms and the breakup. */
@Component({
  selector: 'app-offer-detail-job-application',
  imports: [NgClass],
  templateUrl: './offer-detail-job-application.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OfferDetailJobApplicationComponent {
  protected readonly drawerData = inject(
    DRAWER_DATA
  ) as IJobApplicationOfferDrawerData;

  protected readonly offer = this.drawerData.offer;
  protected readonly text = JOB_APPLICATION_OFFER_MESSAGES.DRAWER;
  protected readonly toneStyle = JOB_APPLICATION_STAGE_TONE_STYLE;
}
