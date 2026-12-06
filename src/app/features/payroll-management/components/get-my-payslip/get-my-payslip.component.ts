import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { APP_CONFIG } from '@core/config';
import { LoggerService } from '@core/services';
import { AuthService } from '@features/auth-management/services/auth.service';
import {
  MY_PAYSLIP_BUTTONS,
  MY_PAYSLIP_PAGE_SIZE,
  MY_PAYSLIP_SKELETON_CARDS,
  MY_PAYSLIP_STATUS_TAGS,
  myPayslipFileName,
} from '@features/payroll-management/config/my-payslip.config';
import { PAYROLL_MESSAGES } from '@features/payroll-management/constants';
import { PayrollService } from '@features/payroll-management/services/payroll.service';
import {
  buildMyPayslipCards,
  buildMyPayslipYearSummary,
  getMyPayslipYears,
} from '@features/payroll-management/shared/utils/my-payslip.util';
import {
  IMyPayslipCard,
  IMyPayslipPdfRequest,
  TMyPayslipPdfAction,
} from '@features/payroll-management/types/payroll.interface';
import { ButtonComponent } from '@shared/components/button/button.component';
import { EmptyMessagesComponent } from '@shared/components/empty-messages/empty-messages.component';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { SkeletonComponent } from '@shared/components/skeleton/skeleton.component';
import { StatusTagComponent } from '@shared/components/status-tag/status-tag.component';
import { ICONS } from '@shared/constants';
import { GalleryService, NotificationService } from '@shared/services';
import { IPageHeaderConfig } from '@shared/types';
import { ESkeletonVariant } from '@shared/types/skeleton/skeleton.types';
import { saveBlobAsFile } from '@shared/utility';

/**
 * Self-service payslips of the signed-in user: approved and paid months grouped by year, each
 * with its earnings / deductions breakup, and the payslip PDF to view or download.
 */
@Component({
  selector: 'app-get-my-payslip',
  imports: [
    PageHeaderComponent,
    ButtonComponent,
    EmptyMessagesComponent,
    SkeletonComponent,
    StatusTagComponent,
    CurrencyPipe,
    DatePipe,
    DecimalPipe,
  ],
  templateUrl: './get-my-payslip.component.html',
  styleUrl: './get-my-payslip.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GetMyPayslipComponent implements OnInit {
  private readonly logger = inject(LoggerService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly payrollService = inject(PayrollService);
  private readonly authService = inject(AuthService);
  private readonly galleryService = inject(GalleryService);
  private readonly notificationService = inject(NotificationService);

  protected readonly APP_CONFIG = APP_CONFIG;
  protected readonly ICONS = ICONS;
  protected readonly MESSAGES = PAYROLL_MESSAGES.MY_PAYSLIP;
  protected readonly BUTTONS = MY_PAYSLIP_BUTTONS;
  protected readonly STATUS_TAGS = MY_PAYSLIP_STATUS_TAGS;
  protected readonly SKELETON_CARDS = MY_PAYSLIP_SKELETON_CARDS;
  protected readonly ESkeletonVariant = ESkeletonVariant;

  protected readonly pageHeaderConfig: IPageHeaderConfig = {
    title: PAYROLL_MESSAGES.PAGE_HEADER.MY_PAYSLIP_TITLE,
    subtitle: PAYROLL_MESSAGES.PAGE_HEADER.MY_PAYSLIP_SUBTITLE,
  };

  protected readonly loading = signal(true);
  protected readonly loadFailed = signal(false);
  private readonly cards = signal<IMyPayslipCard[]>([]);
  private readonly pickedYear = signal<number | null>(null);
  /** Card whose breakup is open. */
  protected readonly expandedId = signal<string | null>(null);
  /** Card whose PDF is being fetched, and whether it is for view or download. */
  private readonly busy = signal<IMyPayslipPdfRequest | null>(null);
  /** One PDF at a time: the other buttons wait while one is fetched. */
  protected readonly pdfPending = computed(() => this.busy() !== null);

  protected readonly years = computed(() => getMyPayslipYears(this.cards()));
  /** The picked year, or the newest year that has a payslip. */
  protected readonly selectedYear = computed(
    () => this.pickedYear() ?? this.years()[0] ?? null
  );
  protected readonly yearCards = computed(() =>
    this.cards().filter(card => card.year === this.selectedYear())
  );
  protected readonly summary = computed(() => {
    const year = this.selectedYear();
    return year === null
      ? null
      : buildMyPayslipYearSummary(this.yearCards(), year);
  });

  ngOnInit(): void {
    this.loadPayslips();
  }

  protected loadPayslips(): void {
    this.loading.set(true);
    this.loadFailed.set(false);

    // Employees and drivers: the userId is dropped and the API scopes the list to them.
    // Other roles see everyone's payslips, so they are filtered to their own here.
    this.payrollService
      .getPayslipList({
        employeeName: this.authService.getCurrentUser()?.userId,
        page: 1,
        pageSize: MY_PAYSLIP_PAGE_SIZE,
      })
      .pipe(
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: ({ records }) => this.cards.set(buildMyPayslipCards(records)),
        error: error => {
          this.loadFailed.set(true);
          this.logger.error(
            PAYROLL_MESSAGES.ERROR.PAYSLIP_LIST_LOAD_FAILED,
            error
          );
        },
      });
  }

  protected selectYear(year: number): void {
    this.pickedYear.set(year);
    this.expandedId.set(null);
  }

  protected toggleBreakup(card: IMyPayslipCard): void {
    this.expandedId.update(id => (id === card.id ? null : card.id));
  }

  protected isBusy(card: IMyPayslipCard, action: TMyPayslipPdfAction): boolean {
    const busy = this.busy();
    return busy?.id === card.id && busy.action === action;
  }

  protected viewPayslip(card: IMyPayslipCard): void {
    this.fetchPdf(card, 'view', blob =>
      this.galleryService.show([
        {
          mediaKey: myPayslipFileName(card.month, card.year),
          actualMediaUrl: URL.createObjectURL(blob),
        },
      ])
    );
  }

  protected downloadPayslip(card: IMyPayslipCard): void {
    this.fetchPdf(card, 'download', blob => {
      saveBlobAsFile(blob, myPayslipFileName(card.month, card.year));
      this.notificationService.success(this.MESSAGES.DOWNLOADED);
    });
  }

  private fetchPdf(
    card: IMyPayslipCard,
    action: TMyPayslipPdfAction,
    onBlob: (blob: Blob) => void
  ): void {
    if (this.busy()) {
      return;
    }
    this.logger.logUserAction(`My payslip ${action}`, { payslipId: card.id });
    this.busy.set({ id: card.id, action });

    this.payrollService
      .getPayslipBlob(card.id)
      .pipe(
        finalize(() => this.busy.set(null)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: onBlob,
        error: error => {
          this.notificationService.error(this.MESSAGES.DOWNLOAD_FAILED);
          this.logger.error(
            PAYROLL_MESSAGES.ERROR.PAYSLIP_DETAIL_LOAD_FAILED,
            error
          );
        },
      });
  }
}
