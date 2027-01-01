import { DOCUMENT, PlatformLocation } from '@angular/common';
import { ApplicationRef, DestroyRef, Injectable, Injector, afterNextRender, inject, signal } from '@angular/core';
import type { ProjectCategory } from '../models/portfolio.model';
import { LanguageCode, LocalizedText } from '../models/localized-text.model';

export type CatalogFilter = 'featured' | 'all' | ProjectCategory;

interface ReadingPosition {
  id: string;
  index: number;
  top: number;
}

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly document = inject(DOCUMENT);
  private readonly platform = inject(PlatformLocation);
  private readonly injector = inject(Injector);
  private readonly language = signal<LanguageCode>(this.routeLanguage());
  readonly current = this.language.asReadonly();
  readonly category = signal<CatalogFilter>('featured');

  constructor() {
    const destroy = inject(DestroyRef);
    this.updateMetadata();
    afterNextRender(() => {
      const unlisten = this.platform.onPopState(() => {
        const next = this.routeLanguage();
        if (next === this.current()) return;
        const position = history.state?.portfolio?.position;
        this.restoreCategory();
        this.translate(next, position);
      });
      destroy.onDestroy(unlisten);
      if ((performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming)?.type === 'back_forward') {
        this.restoreCategory();
      }
    });
  }

  private routeLanguage(): LanguageCode {
    return /^\/en(?:\/index\.html|\/)?$/.test(this.platform.pathname) ? 'en' : 'es';
  }

  private updateMetadata(): void {
    const document = this.document;
    const english = this.current() === 'en';
    const path = english ? '/en/' : '/';
    const url = 'https://aprogramador.netlify.app' + path;
    document.querySelector('base')?.setAttribute('href', path + this.platform.search);
    document.documentElement.lang = this.current();
    document.title = english
      ? 'Erick Mata Torres | Full Stack Developer .NET and Angular'
      : 'Erick Mata Torres | Desarrollador Full Stack .NET y Angular';
    const description = english
      ? 'Full Stack Developer specializing in .NET and Angular, based in Los Mochis, Sinaloa, Mexico. Open to on-site, hybrid and remote work and to relocation.'
      : 'Desarrollador Full Stack con .NET y Angular en Los Mochis, Sinaloa, México. Disponible para trabajo presencial, híbrido o remoto y para reubicación.';
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', url);
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    for (const [property, content] of Object.entries({
      'og:title': document.title,
      'og:description': description,
      'og:url': url,
      'og:locale': english ? 'en_US' : 'es_MX',
      'og:locale:alternate': english ? 'es_MX' : 'en_US',
      'og:image:alt': english ? 'Erick Mata Torres by the water at night' : 'Erick Mata Torres junto al agua de noche',
    })) {
      document.querySelector('meta[property="' + property + '"]')?.setAttribute('content', content);
    }
  }

  saveEntry(position?: ReadingPosition): void {
    history.replaceState({ ...history.state, portfolio: { category: this.category(), position } }, '');
  }

  private restoreCategory(): void {
    const category = history.state?.portfolio?.category;
    if (category && Array.from(document.querySelectorAll('[data-filter]')).some(
      button => button.getAttribute('data-filter') === category,
    )) {
      this.category.set(category);
    }
  }

  private readonly anchors = 'main section, .visual, .history article, .skill, .grid article, form';

  private translate(next: LanguageCode, position?: ReadingPosition): void {
    this.language.set(next);
    this.updateMetadata();
    // Finish the translation in the navigation event. Firefox and WebKit can
    // otherwise paint the new history offset over the previous language.
    this.injector.get(ApplicationRef).tick();
    if (!position) return;
    const anchor = document.getElementById(position.id) ??
      document.querySelectorAll(this.anchors)[position.index];
    if (anchor) {
      window.scrollBy({ top: anchor.getBoundingClientRect().top - position.top, behavior: 'instant' });
    }
  }

  switchLanguage(event: MouseEvent): void {
    const link = event.currentTarget as HTMLAnchorElement;
    link.search = location.search;
    link.hash = location.hash;
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button ||
        event.defaultPrevented || link.target === '_blank') return;
    event.preventDefault();

    // Angular preserves these nodes in both locales. Keep the current reading
    // line in place when translated paragraphs above it wrap differently.
    const anchors = document.querySelectorAll(this.anchors);
    let index = 0;
    for (let i = 1; i < anchors.length; i++) {
      if (anchors[i].getBoundingClientRect().top > innerHeight / 3) break;
      index = i;
    }
    const position = { id: anchors[index].id, index, top: anchors[index].getBoundingClientRect().top };
    this.saveEntry(position);
    // Only the entry we leave has a complete semantic bookmark. Otherwise
    // Chromium can overwrite it with a stale fragment offset after popstate.
    history.scrollRestoration = 'manual';
    try {
      history.pushState({ portfolio: { category: this.category(), position } }, '', link.href);
    } finally {
      history.scrollRestoration = 'auto';
    }
    this.translate(this.routeLanguage(), position);
  }

  text(value: LocalizedText): string {
    return value[this.current()];
  }
}
