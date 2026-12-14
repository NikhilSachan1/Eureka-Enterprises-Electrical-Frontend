import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { NgClass } from '@angular/common';
import { ButtonComponent } from '@shared/components/button/button.component';
import { IButtonConfig } from '@shared/types';
import { ICONS } from '@shared/constants';
import { IAuthBrandContent } from '../types/auth-layout.interface';
import { AUTH_SCREEN_ICONS, EMPLOYEE_AUTH_BRAND } from '../constants';

@Component({
  selector: 'app-auth-layout',
  standalone: true,
  imports: [ButtonComponent, NgClass],
  templateUrl: './auth-layout.component.html',
  styleUrls: ['./auth-layout.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthLayoutComponent {
  title = input.required<string>();
  subtitle = input<string>('');
  footerText = input.required<string>();
  footerLinkButton = input.required<Partial<IButtonConfig>>();
  /** PrimeIcons class shown in the badge above the title. */
  icon = input<string>(AUTH_SCREEN_ICONS.SIGN_IN);
  /** Copy for the left brand panel (employee by default, careers for candidates). */
  brand = input<IAuthBrandContent>(EMPLOYEE_AUTH_BRAND);

  footerLinkAction = output<void>();

  protected readonly ALL_ICONS = ICONS;
  protected readonly currentYear = new Date().getFullYear();
}
