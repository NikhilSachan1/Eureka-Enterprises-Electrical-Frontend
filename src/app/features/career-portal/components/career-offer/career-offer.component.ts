import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NgClass } from '@angular/common';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { LoggerService } from '@core/services';
import { ConfirmationDialogService } from '@shared/services';
import { ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';
import { ESkeletonVariant } from '@shared/types';
import { buildCompactTimelineConfig } from '@shared/config';
import { TimelineComponent } from '@shared/components/timeline/timeline.component';
import { SkeletonComponent } from '@shared/components/skeleton/skeleton.component';
import { OfferTermsComponent } from '../offer-terms/offer-terms.component';
import {
  CAREER_OFFER_RESPONSE_DIALOG_CONFIG,
  CAREER_OFFER_RESPONSE_DIALOG_TYPE,
} from '../../config';
import { CAREER_OFFER_PAGE_TEXT } from '../../constants';
import { CandidateOfferService } from '../../services/candidate-offer.service';
import { ICandidateOfferViewDto } from '../../types/candidate-offer.dto';
import {
  ECareerOfferResponse,
  EOfferStatus,
} from '../../types/candidate-offer.enum';
import { toOfferView } from '../../utils/candidate-offer.util';

/** `/career/offers/:offerId`: the offer like a letter; accept / ask for changes / decline open popups. */
@Component({
  selector: 'app-career-offer',
  imports: [
    NgClass,
    RouterLink,
    SkeletonComponent,
    OfferTermsComponent,
    TimelineComponent,
  ],
  templateUrl: './career-offer.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CareerOfferComponent implements OnInit {
  private readonly offerService = inject(CandidateOfferService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly logger = inject(LoggerService);
  private readonly destroyRef = inject(DestroyRef);

  /** Route param, bound by withComponentInputBinding. */
  readonly offerId = input.required<string>();

  protected readonly text = CAREER_OFFER_PAGE_TEXT;
  protected readonly ESkeletonVariant = ESkeletonVariant;
  protected readonly EResponse = ECareerOfferResponse;
  protected readonly applicationsLink = [
    '/',
    ROUTE_BASE_PATHS.CAREER.BASE,
    ROUTES.CAREER.APPLICATIONS,
  ];

  protected readonly isLoading = signal(true);
  protected readonly hasLoadFailed = signal(false);
  private readonly offer = signal<ICandidateOfferViewDto | null>(null);

  protected readonly view = computed(() => {
    const offer = this.offer();
    return offer ? toOfferView(offer, offer.events) : null;
  });
  protected readonly jobTitle = computed(() => this.offer()?.jobTitle ?? '');
  /** What happened to the offer, on the shared timeline. */
  protected readonly eventsTimeline = computed(() =>
    buildCompactTimelineConfig(this.view()?.events ?? [])
  );
  protected readonly canRespond = computed(
    () => this.offer()?.canRespond ?? false
  );
  /** Why there are no buttons: countered, accepted, replaced, expired… */
  protected readonly stateNote = computed(() => {
    const offer = this.offer();
    if (!offer || offer.canRespond) {
      return null;
    }
    if (offer.isExpired) {
      return this.text.STATE.EXPIRED;
    }
    return offer.status === EOfferStatus.SENT
      ? null
      : this.text.STATE[offer.status];
  });

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.isLoading.set(true);
    this.hasLoadFailed.set(false);
    this.offerService
      .get(this.offerId())
      .pipe(
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: offer => this.offer.set(offer),
        error: error => {
          this.hasLoadFailed.set(true);
          this.logger.error('Could not load the offer', error);
        },
      });
  }

  protected respond(response: ECareerOfferResponse): void {
    this.confirmationDialogService.showConfirmationDialog(
      CAREER_OFFER_RESPONSE_DIALOG_TYPE[response],
      CAREER_OFFER_RESPONSE_DIALOG_CONFIG[response],
      null,
      false,
      false,
      {
        offerId: this.offerId(),
        response,
        joiningOn: this.view()?.joiningOn ?? '',
        onSuccess: () => this.load(),
      }
    );
  }
}
