import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  OnInit,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { LoggerService } from '@core/services';
import { ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';
import { CareerSiteService } from '../../services/career-site.service';
import { CandidateAuthService } from '../../services/candidate-auth.service';
import { CandidateSessionService } from '../../services/candidate-session.service';

/** Shell of the signed-in careers pages: a branded top bar, no employee sidebar. */
@Component({
  selector: 'app-career-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './career-layout.component.html',
  styleUrl: './career-layout.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'closeMenu()',
  },
})
export class CareerLayoutComponent implements OnInit {
  private readonly candidateAuthService = inject(CandidateAuthService);
  private readonly logger = inject(LoggerService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly session = inject(CandidateSessionService);

  protected readonly homeLink = ['/', ROUTE_BASE_PATHS.CAREER.BASE];
  protected readonly profileLink = [
    '/',
    ROUTE_BASE_PATHS.CAREER.BASE,
    ROUTES.CAREER.PROFILE,
  ];
  protected readonly applicationsLink = [
    '/',
    ROUTE_BASE_PATHS.CAREER.BASE,
    ROUTES.CAREER.APPLICATIONS,
  ];
  protected readonly policiesLink = [
    '/',
    ROUTE_BASE_PATHS.CAREER.BASE,
    ROUTES.CAREER.POLICIES,
  ];
  protected readonly careersSiteUrl = inject(CareerSiteService).careersUrl;
  protected readonly isMenuOpen = signal(false);
  private readonly accountMenu =
    viewChild.required<ElementRef<HTMLElement>>('accountMenu');

  ngOnInit(): void {
    // Refreshes the name and checks the session; a dead session ends in the interceptor.
    this.candidateAuthService
      .me()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        error: error => this.logger.warn('Could not load the candidate', error),
      });
  }

  protected toggleMenu(): void {
    this.isMenuOpen.update(isOpen => !isOpen);
  }

  /** A click anywhere outside the account menu closes it. */
  protected onDocumentClick(event: MouseEvent): void {
    if (!this.accountMenu().nativeElement.contains(event.target as Node)) {
      this.closeMenu();
    }
  }

  protected closeMenu(): void {
    this.isMenuOpen.set(false);
  }

  protected onLogout(): void {
    this.closeMenu();
    this.candidateAuthService.logout();
  }
}
