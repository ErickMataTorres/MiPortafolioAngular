import { isPlatformBrowser } from '@angular/common';
import {
  PLATFORM_ID,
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
import { draw } from './knot';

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
  private readonly orientation = signal({ yaw: -1.18, pitch: 0.3 });
  private readonly moving = signal(false);
  private drag?: { x: number; y: number; id: number };

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    const inView = signal(false);
    const resolution = signal(800);
    effect((onCleanup) => {
      const el = this.canvas()?.nativeElement;
      if (!el) return;
      const observer = new IntersectionObserver(([entry]) => inView.set(entry.isIntersecting), {
        rootMargin: '80px',
      });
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
    effect((onCleanup) => {
      const el = this.canvas()?.nativeElement;
      const { yaw, pitch } = this.orientation(),
        dark = this.theme.current() === 'dark';
      if (!el || !inView()) return;
      const moving = this.moving(),
        pixels = resolution();
      const frame = requestAnimationFrame(() => {
        if (el.width !== pixels) {
          el.width = pixels;
          el.height = pixels;
        }
        draw(el, yaw, pitch, dark, moving);
      });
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
    this.moving.set(true);
    this.turn((e.clientX - this.drag.x) * 0.011, (e.clientY - this.drag.y) * 0.011);
    this.drag.x = e.clientX;
    this.drag.y = e.clientY;
  }
  protected end(e: PointerEvent) {
    if (this.drag?.id !== e.pointerId) return;
    this.drag = undefined;
    this.moving.set(false);
  }
  protected turn(x: number, y: number) {
    this.orientation.update((p) => ({ yaw: p.yaw + x, pitch: p.pitch + y }));
  }
  protected reset() {
    this.orientation.set({ yaw: -1.18, pitch: 0.3 });
  }
}
