import {
  ChangeDetectionStrategy,
  Component,
  signal,
  ElementRef,
  viewChild,
  afterNextRender,
  inject,
  Injector,
} from '@angular/core';
import { LanguageService } from '../../core/services/language.service';
import { ThemeService } from '../../core/services/theme.service';
import { NAVIGATION_ITEMS } from '../../data/portfolio.data';

@Component({
  selector: 'app-header',
  standalone: true,
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderComponent {
  private readonly injector = inject(Injector);
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('menuTrigger');
  private readonly firstLink = viewChild<ElementRef<HTMLAnchorElement>>('navLink');
  protected readonly navigationItems = NAVIGATION_ITEMS;
  protected readonly menuOpen = signal(false);

  constructor(
    protected readonly language: LanguageService,
    protected readonly theme: ThemeService,
  ) {}

  protected toggleMenu(): void {
    this.menuOpen.update((value) => !value);
    if (this.menuOpen()) {
      afterNextRender(
        () => {
          if (this.menuOpen()) this.firstLink()?.nativeElement.focus();
        },
        { injector: this.injector },
      );
    }
  }

  protected onFocusOut(event: FocusEvent, header: HTMLElement): void {
    if (event.relatedTarget instanceof Node && !header.contains(event.relatedTarget)) {
      this.closeMenu();
    }
  }

  protected closeMenu(restoreFocus = false): void {
    if (!this.menuOpen()) return;
    this.menuOpen.set(false);
    if (restoreFocus) this.trigger().nativeElement.focus();
  }
}
