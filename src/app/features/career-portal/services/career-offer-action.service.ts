import { inject, Injectable } from '@angular/core';
import { Observable, finalize } from 'rxjs';
import { LoggerService } from '@core/services';
import {
  ConfirmationDialogService,
  DrawerService,
  GalleryService,
  LoadingService,
  NotificationService,
} from '@shared/services';
import { EDrawerSize, ILoader } from '@shared/types';
import {
  CAREER_OFFER_RESPONSE_DIALOG_CONFIG,
  CAREER_OFFER_RESPONSE_DIALOG_TYPE,
} from '../config';
import {
  CAREER_JOINING_TEXT,
  CAREER_OFFER_BREAKUP_TEXT,
  CAREER_OFFER_PAGE_TEXT,
} from '../constants';
import { OfferSalaryBreakupComponent } from '@features/recruitment-shared/components/offer-salary-breakup/offer-salary-breakup.component';
import { IOfferSalaryDrawerData } from '@features/recruitment-shared/types/offer-salary.interface';
import { CandidateOfferService } from './candidate-offer.service';
import { CandidateJoiningService } from './candidate-joining.service';
import { ICandidateOfferSummaryDto } from '@features/recruitment-shared/types/candidate-offer.dto';
import { ECareerOfferResponse } from '@features/recruitment-shared/types/candidate-offer.enum';
import { ICareerOfferResponseAction } from '../types/candidate.interface';
import { toOfferView } from '@features/recruitment-shared/utils/candidate-offer.util';

/** What the candidate does with an offer on My applications: read its letters and breakup, and answer it. */
@Injectable({ providedIn: 'root' })
export class CareerOfferActionService {
  private readonly offerService = inject(CandidateOfferService);
  private readonly joiningService = inject(CandidateJoiningService);
  private readonly drawerService = inject(DrawerService);
  private readonly galleryService = inject(GalleryService);
  private readonly loadingService = inject(LoadingService);
  private readonly notificationService = inject(NotificationService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly logger = inject(LoggerService);

  /** The full terms and salary table, in a drawer. */
  openBreakup(offer: ICandidateOfferSummaryDto): void {
    const data: IOfferSalaryDrawerData = {
      offer: toOfferView(offer),
    };
    this.drawerService.showDrawer(OfferSalaryBreakupComponent, {
      header: CAREER_OFFER_BREAKUP_TEXT.HEADER,
      subtitle: CAREER_OFFER_BREAKUP_TEXT.SUBTITLE(
        offer.designation,
        offer.version
      ),
      size: EDrawerSize.LARGE,
      componentData: data,
    });
  }

  openOfferLetter(offer: ICandidateOfferSummaryDto): void {
    const text = CAREER_OFFER_PAGE_TEXT;
    this.openPdf(
      this.offerService.getLetter(offer.id),
      text.LOADING_LETTER,
      text.LETTER_FILE(offer.version),
      text.LETTER_ERROR
    );
  }

  openAppointmentLetter(offer: ICandidateOfferSummaryDto): void {
    const text = CAREER_JOINING_TEXT;
    this.openPdf(
      this.joiningService.getLetter(offer.id),
      text.LOADING_LETTER,
      text.LETTER_FILE(offer.designation),
      text.LETTER_ERROR
    );
  }

  /** Accept, ask for changes or decline: each asks in a popup first. */
  respond(
    action: ICareerOfferResponseAction,
    response: ECareerOfferResponse,
    onSuccess: () => void
  ): void {
    this.confirmationDialogService.showConfirmationDialog(
      CAREER_OFFER_RESPONSE_DIALOG_TYPE[response],
      CAREER_OFFER_RESPONSE_DIALOG_CONFIG[response],
      null,
      false,
      false,
      {
        offerId: action.offerId,
        response,
        joiningOn: action.joiningOn,
        onSuccess,
      }
    );
  }

  private openPdf(
    request: Observable<{ url: string }>,
    loading: Partial<ILoader>,
    fileName: string,
    errorText: string
  ): void {
    this.loadingService.show(loading);
    request.pipe(finalize(() => this.loadingService.hide())).subscribe({
      next: ({ url }) =>
        this.galleryService.show([{ mediaKey: fileName, actualMediaUrl: url }]),
      error: error => {
        this.notificationService.error(errorText);
        this.logger.error('Could not open the letter', error);
      },
    });
  }
}
