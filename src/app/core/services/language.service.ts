import { DOCUMENT, PlatformLocation } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';
import { LanguageCode, LocalizedText } from '../models/localized-text.model';

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly english = /^\/en(?:\/index\.html|\/)?$/.test(inject(PlatformLocation).pathname);
  readonly current = signal<LanguageCode>(this.english ? 'en' : 'es').asReadonly();

  constructor() {
    if (!this.english) return;

    const document = inject(DOCUMENT);
    if (document.documentElement.lang === 'en') return;
    const url = 'https://aprogramador.netlify.app/en/';
    const description =
      'Full Stack Developer in Los Mochis, Mexico. C#, .NET, Angular and SQL projects for manufacturing, automation and business. Résumés in English and Spanish.';
    // Keep fragment links on the English page, including in the CLI development server.
    document.querySelector('base')?.setAttribute('href', '/en/');
    document.documentElement.lang = 'en';
    document.title = 'Erick Mata Torres | Full Stack Developer .NET and Angular';
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', url);
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    for (const [property, content] of Object.entries({
      'og:title': document.title,
      'og:description': description,
      'og:url': url,
      'og:locale': 'en_US',
      'og:locale:alternate': 'es_MX',
      'og:image:alt': 'Portrait of Erick Mata Torres',
    })) {
      document.querySelector('meta[property="' + property + '"]')?.setAttribute('content', content);
    }
  }

  text(value: LocalizedText): string {
    return value[this.current()];
  }
}
