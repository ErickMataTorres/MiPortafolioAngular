import { DOCUMENT } from '@angular/common';
import { Injectable, effect, inject, signal } from '@angular/core';
import { LanguageCode, LocalizedText } from '../models/localized-text.model';

const LANGUAGE_STORAGE_KEY = 'portfolio-language';

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly document = inject(DOCUMENT);
  private readonly description = this.document.querySelector<HTMLMetaElement>(
    'meta[name="description"]',
  );
  private readonly spanishDescription = this.description?.content ?? '';
  private readonly languageSignal = signal<LanguageCode>(this.resolveInitialLanguage());

  readonly current = this.languageSignal.asReadonly();

  constructor() {
    effect(() => {
      const language = this.languageSignal();
      this.document.documentElement.lang = language;
      this.document.title =
        language === 'es'
          ? 'Erick Mata Torres | Desarrollador Full Stack .NET y Angular'
          : 'Erick Mata Torres | Full Stack Developer .NET and Angular';

      const description =
        language === 'es'
          ? this.spanishDescription
          : 'Full Stack Developer in Los Mochis, Mexico. C#, .NET, Angular and SQL projects for manufacturing, automation and business. Résumés in English and Spanish.';
      if (this.description) this.description.content = description;
      for (const [property, content] of Object.entries({
        'og:title': this.document.title,
        'og:description': description,
        'og:locale': language === 'es' ? 'es_MX' : 'en_US',
        'og:locale:alternate': language === 'es' ? 'en_US' : 'es_MX',
        'og:image:alt': language === 'es' ? 'Retrato de Erick Mata Torres' : 'Portrait of Erick Mata Torres',
      })) {
        this.document
          .querySelector('meta[property="' + property + '"]')
          ?.setAttribute('content', content);
      }

      try {
        localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
      } catch {
        /* Storage is optional. */
      }
    });
  }

  setLanguage(language: LanguageCode): void {
    this.languageSignal.set(language);
    const link = new URL(this.document.URL);
    if (link.protocol === 'https:' || link.protocol === 'http:') {
      link.searchParams.set('lang', language);
      history.replaceState(history.state, '', link);
    }
  }

  toggle(): void {
    this.setLanguage(this.current() === 'es' ? 'en' : 'es');
  }

  text(value: LocalizedText): string {
    return value[this.current()];
  }

  private resolveInitialLanguage(): LanguageCode {
    const requested = new URL(this.document.URL).searchParams.get('lang');
    if (requested === 'es' || requested === 'en') return requested;
    try {
      return localStorage.getItem(LANGUAGE_STORAGE_KEY) === 'en' ? 'en' : 'es';
    } catch {
      return 'es';
    }
  }
}
