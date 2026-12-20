import { DOCUMENT } from '@angular/common';
import { Injectable, effect, inject, signal } from '@angular/core';
import { LanguageCode, LocalizedText } from '../models/localized-text.model';

const LANGUAGE_STORAGE_KEY = 'portfolio-language';

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly document = inject(DOCUMENT);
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
