import { isPlatformBrowser } from '@angular/common';
import {
  PLATFORM_ID,
  DestroyRef,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { LanguageService } from '../../core/services/language.service';
import { ThemeService } from '../../core/services/theme.service';
import { GITHUB, LINKEDIN, RESUMES } from '../../data/portfolio.data';
import { INITIAL_VIEW, advance, draw, turn } from './decagon';

@Component({
  selector: 'app-hero',
  standalone: true,
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeroComponent {
  protected readonly language = inject(LanguageService);
  protected readonly github = GITHUB;
  protected readonly linkedin = LINKEDIN;
  protected readonly files = RESUMES;
  private readonly theme = inject(ThemeService);
  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('sculpture');
  private readonly orientation = signal(INITIAL_VIEW);
  protected readonly expanded = signal(false);
  private drag?: { x: number; y: number; id: number };

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    const inView = signal(false);
    const resolution = signal(800);
    effect((onCleanup) => {
      const el = this.canvas()?.nativeElement;
      if (!el) return;
      const observer = new IntersectionObserver(([entry]) => inView.set(entry.isIntersecting));
      const size = new ResizeObserver(([entry]) =>
        resolution.set(
          Math.min(
            980,
            Math.ceil(entry.contentRect.width * Math.min(2, Math.max(1.5, window.devicePixelRatio))),
          ),
        ),
      );
      observer.observe(el);
      size.observe(el);
      onCleanup(() => {
        observer.disconnect();
        size.disconnect();
      });
    });
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const reduced = signal(motion.matches);
    const updateMotion = () => reduced.set(motion.matches);
    motion.addEventListener('change', updateMotion);
    inject(DestroyRef).onDestroy(() => motion.removeEventListener('change', updateMotion));

    let spacing = 0;
    effect((onCleanup) => {
      const el = this.canvas()?.nativeElement;
      if (!el || !inView()) return;
      const orientation = this.orientation();
      const dark = this.theme.current() === 'dark';
      const pixels = resolution();
      const target = this.expanded() ? 1 : 0;
      const immediate = reduced();
      let previous = performance.now();
      const render = (now: number) => {
        spacing = advance(spacing, target, immediate, Math.max(1, now - previous));
        previous = now;
        if (el.width !== pixels) el.width = el.height = pixels;
        draw(el, { ...orientation, spacing }, dark);
        if (spacing !== target) frame = requestAnimationFrame(render);
      };
      let frame = requestAnimationFrame(render);
      onCleanup(() => cancelAnimationFrame(frame));
    });
  }

  protected start(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0) return;
    (e.currentTarget as HTMLCanvasElement).setPointerCapture(e.pointerId);
    this.drag = { x: e.clientX, y: e.clientY, id: e.pointerId };
  }
  protected rotate(e: PointerEvent) {
    if (!this.drag || this.drag.id !== e.pointerId) return;
    this.turn((e.clientX - this.drag.x) * 0.011, (e.clientY - this.drag.y) * 0.011);
    this.drag.x = e.clientX;
    this.drag.y = e.clientY;
  }
  protected end(e: PointerEvent) {
    if (this.drag?.id !== e.pointerId) return;
    this.drag = undefined;
  }
  protected turn(x: number, y: number) {
    this.orientation.update((view) => turn(view, x, y));
  }
  protected reset() {
    this.drag = undefined;
    this.orientation.set(INITIAL_VIEW);
    this.expanded.set(false);
  }
}
