import {
  ChangeDetectionStrategy,
  Component,
  signal,
  ElementRef,
  viewChild,
  afterNextRender,
  inject,
  Injector,
  DestroyRef,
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

  protected readonly activeSection = signal<string | undefined>(undefined);

  constructor(
    protected readonly language: LanguageService,
    protected readonly theme: ThemeService,
  ) {
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const sections = this.navigationItems.map(item => document.getElementById(item.id)!);
      const update = () => {
        // Contact may be shorter than the viewport at the end of the page.
        const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
        const current = atEnd ? sections.at(-1) :
          sections.filter(section => section.getBoundingClientRect().top <= 100).at(-1);
        this.activeSection.set(current?.id);
      };
      update();
      window.addEventListener('scroll', update, { passive: true });
      window.addEventListener('resize', update);
      destroy.onDestroy(() => {
        window.removeEventListener('scroll', update);
        window.removeEventListener('resize', update);
      });
    });
  }

  protected toggleMenu(): void {
    this.menuOpen.update((value) => !value);
    if (this.menuOpen()) {
      afterNextRender(
        () => {
          if (this.menuOpen()) this.firstLink()?.nativeElement.focus({ preventScroll: true });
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
    if (restoreFocus) this.trigger().nativeElement.focus({ preventScroll: true });
  }
}
