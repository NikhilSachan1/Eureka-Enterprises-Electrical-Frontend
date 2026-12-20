import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  OnInit,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { APP_CONFIG } from '@core/config';
import { LoggerService } from '@core/services';
import {
  EMPLOYEE_ID_CARD_IMAGE,
  EMPLOYEE_MESSAGES,
} from '@features/employee-management/constants';
import { EmployeeService } from '@features/employee-management/services/employee.service';
import { IEmployeeIdCardGetResponseDto } from '@features/employee-management/types/employee.dto';
import {
  createEmployeeIdCardImage,
  getEmployeeIdCardFileName,
  getEmployeeVerifyUrl,
  loadImage,
} from '@features/employee-management/utils/employee-id-card.util';
import { ICONS } from '@shared/constants';
import { QRCodeComponent } from 'angularx-qrcode';
import { firstValueFrom } from 'rxjs';

/** Loads an employee's ID card and shows it as one image. Used by the HR dialog and "My ID Card". */
@Component({
  selector: 'app-employee-id-card',
  imports: [QRCodeComponent],
  templateUrl: './employee-id-card.component.html',
  styleUrl: './employee-id-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmployeeIdCardComponent implements OnInit {
  private readonly employeeService = inject(EmployeeService);
  private readonly logger = inject(LoggerService);
  private readonly destroyRef = inject(DestroyRef);

  /** Null = the signed-in employee's own card. */
  readonly employeeId = input<string | null>(null);

  private readonly qrHost = viewChild<unknown, ElementRef<HTMLElement>>(
    'qrHost',
    { read: ElementRef }
  );

  /** The card image, ready to save; null until it is drawn. */
  readonly file = signal<File | null>(null);
  readonly card = signal<IEmployeeIdCardGetResponseDto | null>(null);
  protected readonly imageUrl = signal<string | null>(null);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly verifyUrl = computed(() => {
    const card = this.card();
    return card ? getEmployeeVerifyUrl(card.id) : null;
  });

  protected readonly qrSize = EMPLOYEE_ID_CARD_IMAGE.QR_SIZE;
  protected readonly spinnerIcon = `${ICONS.COMMON.SPINNER} ${ICONS.COMMON.SPIN}`;

  private objectUrl: string | null = null;
  private destroyed = false;

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.destroyed = true;
      if (this.objectUrl) {
        URL.revokeObjectURL(this.objectUrl);
      }
    });
  }

  ngOnInit(): void {
    this.employeeService
      .getEmployeeIdCard(this.employeeId())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: card => {
          if (!card.isActive) {
            this.errorMessage.set(EMPLOYEE_MESSAGES.ERROR.ID_CARD_INACTIVE);
            return;
          }
          this.card.set(card);
        },
        error: () => this.errorMessage.set(EMPLOYEE_MESSAGES.ERROR.GET_ID_CARD),
      });
  }

  protected async onQrReady(): Promise<void> {
    const card = this.card();
    const qrCanvas = this.qrHost()?.nativeElement.querySelector('canvas');
    if (!card || !qrCanvas || this.file()) {
      return;
    }

    try {
      const [photo, logo] = await Promise.all([
        card.hasPhoto ? this.loadPhoto(card.id) : null,
        loadImage(APP_CONFIG.logoPath),
      ]);
      const blob = await createEmployeeIdCardImage({
        card,
        qrCanvas,
        photo,
        logo,
      });
      if (this.destroyed) {
        return;
      }
      if (!blob) {
        throw new Error('Card image could not be created');
      }

      this.objectUrl = URL.createObjectURL(blob);
      this.imageUrl.set(this.objectUrl);
      this.file.set(
        new File([blob], getEmployeeIdCardFileName(card), { type: blob.type })
      );
    } catch (error) {
      this.logger.error(EMPLOYEE_MESSAGES.ERROR.GET_ID_CARD, error);
      this.errorMessage.set(EMPLOYEE_MESSAGES.ERROR.GET_ID_CARD);
    }
  }

  /** A missing photo must not block the card; initials are drawn instead. */
  private async loadPhoto(
    employeeId: string
  ): Promise<HTMLImageElement | null> {
    try {
      const blob = await firstValueFrom(
        this.employeeService.getEmployeeIdCardPhoto(employeeId)
      );
      const url = URL.createObjectURL(blob);
      const image = await loadImage(url);
      URL.revokeObjectURL(url);
      return image;
    } catch {
      return null;
    }
  }
}
