import { DOCUMENT } from '@angular/common';
import { Injectable, afterNextRender, inject, signal } from '@angular/core';

export type ThemeMode = 'dark' | 'light';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly root = inject(DOCUMENT).documentElement;
  private readonly themeSignal = signal<ThemeMode>('light');

  readonly current = this.themeSignal.asReadonly();

  constructor() {
    // Hydrate the same icon as the static HTML before applying the browser preference.
    afterNextRender(() => {
      if (this.root.dataset['theme'] === 'dark') this.themeSignal.set('dark');
    });
  }

  toggle(): void {
    const theme = this.current() === 'dark' ? 'light' : 'dark';
    this.themeSignal.set(theme);
    this.root.dataset['theme'] = theme;
    try {
      localStorage.setItem('portfolio-theme', theme);
    } catch {
      /* Storage is optional. */
    }
  }
}
