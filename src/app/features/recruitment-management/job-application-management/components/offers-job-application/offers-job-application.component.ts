import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  OnInit,
  output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { LoggerService } from '@core/services';
import {
  ConfirmationDialogService,
  DrawerService,
  GalleryService,
  LoadingService,
  NotificationService,
} from '@shared/services';
import { ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';
import { EDrawerSize, ESkeletonVariant } from '@shared/types';
import { ButtonComponent } from '@shared/components/button/button.component';
import { SkeletonComponent } from '@shared/components/skeleton/skeleton.component';
import { EmptyMessagesComponent } from '@shared/components/empty-messages/empty-messages.component';
import { DetailCardJobApplicationComponent } from '@features/recruitment-shared/components/detail-card-job-application/detail-card-job-application.component';
import { JobApplicationOfferService } from '../../services/job-application-offer.service';
import { OfferSalaryBreakupComponent } from '@features/recruitment-shared/components/offer-salary-breakup/offer-salary-breakup.component';
import { IOfferSalaryDrawerData } from '@features/recruitment-shared/types/offer-salary.interface';
import { JOB_APPLICATION_OFFER_ACTION_CONFIG_MAP } from '../../config/dialog/job-application-offer-action.config';
import {
  JOB_APPLICATION_OFFER_ACTION_BUTTONS,
  JOB_APPLICATION_OFFER_DIALOG_TYPE,
  JOB_APPLICATION_OFFER_LETTER_BUTTON,
  JOB_APPLICATION_OFFER_MESSAGES,
  JOB_APPLICATION_OFFER_REVISE_PARAM,
  JOB_APPLICATION_OFFER_VIEW_BUTTON,
} from '../../constants/job-application-offer.constants';
import { EJobApplicationOfferAction } from '../../types/job-application.enum';
import { IJobApplicationOfferDto } from '../../types/job-application-offer.dto';
import {
  IJobApplicationOfferActionButton,
  IJobApplicationOfferView,
} from '../../types/job-application-offer.interface';
import {
  hasOpenOrAcceptedOffer,
  toJobApplicationOfferView,
} from '../../utils/job-application-offer.util';

/** The job offer of one application, newest version first, with HR's buttons. */
@Component({
  selector: 'app-offers-job-application',
  imports: [
    ButtonComponent,
    SkeletonComponent,
    EmptyMessagesComponent,
    DetailCardJobApplicationComponent,
  ],
  templateUrl: './offers-job-application.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OffersJobApplicationComponent implements OnInit {
  private readonly offerService = inject(JobApplicationOfferService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly drawerService = inject(DrawerService);
  private readonly galleryService = inject(GalleryService);
  private readonly loadingService = inject(LoadingService);
  private readonly notificationService = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly logger = inject(LoggerService);
  private readonly destroyRef = inject(DestroyRef);

  readonly applicationId = input.required<string>();
  readonly candidateName = input.required<string>();
  readonly jobTitle = input.required<string>();
  readonly canManage = input(false);
  /** In Interview with the latest round passed. */
  readonly isReadyForOffer = input(false);
  /** Something changed: the page reloads the status and history. */
  readonly changed = output<void>();
  /** The versions, newest first, each time they load: the page uses them for "what now". */
  readonly offersLoaded = output<IJobApplicationOfferDto[]>();

  protected readonly ESkeletonVariant = ESkeletonVariant;
  protected readonly messages = JOB_APPLICATION_OFFER_MESSAGES;
  protected readonly dialogType = JOB_APPLICATION_OFFER_DIALOG_TYPE;
  protected readonly viewButton = JOB_APPLICATION_OFFER_VIEW_BUTTON;
  protected readonly letterButton = JOB_APPLICATION_OFFER_LETTER_BUTTON;
  protected readonly sendButton =
    JOB_APPLICATION_OFFER_ACTION_BUTTONS[EJobApplicationOfferAction.SEND];
  protected readonly isLoading = signal(true);
  private readonly offers = signal<IJobApplicationOfferDto[]>([]);
  /** Newest first; each compared with the version before it. */
  protected readonly views = computed(() =>
    this.offers().map((offer, index, all) =>
      toJobApplicationOfferView(offer, all[index + 1] ?? null)
    )
  );
  protected readonly current = computed(() => this.views()[0] ?? null);
  protected readonly earlier = computed(() => this.views().slice(1));
  protected readonly canSend = computed(
    () =>
      this.canManage() &&
      this.isReadyForOffer() &&
      !hasOpenOrAcceptedOffer(this.offers())
  );
  /** Revise, keep, change terms and withdraw, as the API allows them for the newest version. */
  protected readonly actions = computed<IJobApplicationOfferActionButton[]>(
    () => {
      const offer = this.current();
      if (!this.canManage() || !offer) {
        return [];
      }
      const buttons = JOB_APPLICATION_OFFER_ACTION_BUTTONS;
      return [
        ...(offer.canRevise
          ? [buttons[EJobApplicationOfferAction.REVISE]]
          : []),
        ...(offer.canKeep ? [buttons[EJobApplicationOfferAction.KEEP]] : []),
        ...(offer.canAmend ? [buttons[EJobApplicationOfferAction.AMEND]] : []),
        ...(offer.canWithdraw
          ? [buttons[EJobApplicationOfferAction.WITHDRAW]]
          : []),
      ];
    }
  );

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.isLoading.set(true);
    this.offerService
      .getOffers(this.applicationId())
      .pipe(
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: offers => {
          this.offers.set(offers);
          this.offersLoaded.emit(offers);
        },
        error: error => this.logger.error('Could not load the offers', error),
      });
  }

  /** One version's salary breakup opens in the shared drawer. */
  protected openOffer(offer: IJobApplicationOfferView): void {
    const data: IOfferSalaryDrawerData = { offer };
    this.drawerService.showDrawer(OfferSalaryBreakupComponent, {
      header: this.messages.DRAWER_HEADER(offer.version),
      subtitle: this.messages.DRAWER_SUBTITLE(this.candidateName()),
      size: EDrawerSize.LARGE,
      componentData: data,
    });
  }

  /** The offer letter PDF of a version opens in the shared gallery. */
  protected openLetter(offer: IJobApplicationOfferView): void {
    this.loadingService.show(this.messages.LETTER_LOADING);
    this.offerService
      .getLetter(this.applicationId(), offer.id)
      .pipe(
        finalize(() => this.loadingService.hide()),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: ({ url }) =>
          this.galleryService.show([
            {
              mediaKey: this.messages.LETTER_FILE(offer.version),
              actualMediaUrl: url,
            },
          ]),
        error: error => {
          this.notificationService.error(this.messages.LETTER_ERROR);
          this.logger.error('Could not open the offer letter', error);
        },
      });
  }

  protected onSend(): void {
    this.openOfferPage(null);
  }

  protected onAction(
    action: EJobApplicationOfferAction,
    offer: IJobApplicationOfferView
  ): void {
    if (action === EJobApplicationOfferAction.REVISE) {
      this.openOfferPage(offer.id);
      return;
    }
    const config = JOB_APPLICATION_OFFER_ACTION_CONFIG_MAP[action];
    if (!config) {
      return;
    }
    this.confirmationDialogService.showConfirmationDialog(
      JOB_APPLICATION_OFFER_DIALOG_TYPE[action],
      config,
      null,
      false,
      false,
      {
        selectedRecord: [
          {
            applicationId: this.applicationId(),
            candidateName: this.candidateName(),
            jobTitle: this.jobTitle(),
            offer,
            offerDto: this.offers().find(item => item.id === offer.id),
          },
        ],
        offerAction: action,
        onSuccess: () => {
          this.load();
          this.changed.emit();
        },
      }
    );
  }

  /** Send and revise use a full page: the salary breakup needs the room. */
  private openOfferPage(reviseOfferId: string | null): void {
    void this.router.navigate(
      [
        ROUTE_BASE_PATHS.RECRUITMENT.BASE,
        ROUTE_BASE_PATHS.RECRUITMENT.JOB_APPLICATION,
        ROUTES.RECRUITMENT.JOB_APPLICATION.VIEW,
        this.applicationId(),
        ROUTES.RECRUITMENT.JOB_APPLICATION.OFFER,
      ],
      reviseOfferId
        ? {
            queryParams: {
              [JOB_APPLICATION_OFFER_REVISE_PARAM]: reviseOfferId,
            },
          }
        : undefined
    );
  }
}
