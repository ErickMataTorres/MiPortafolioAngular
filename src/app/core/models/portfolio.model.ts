import { LocalizedText } from './localized-text.model';

export interface NavigationItem {
  readonly id: string;
  readonly label: LocalizedText;
}

export interface Experience {
  readonly company: LocalizedText;
  readonly period: LocalizedText;
  readonly title: LocalizedText;
  readonly summary: LocalizedText;
  readonly progression?: readonly { date: LocalizedText; role: LocalizedText }[];
  readonly previous?: LocalizedText;
}

export type ProjectCategory = 'web' | 'desktop' | 'automation' | 'mobile';
export type Example = 'certifications' | 'index' | 'permissions' | 'movies';

export interface Project {
  readonly slug: string;
  readonly title: LocalizedText;
  readonly intro: LocalizedText;
  readonly problem: LocalizedText;
  readonly approach: LocalizedText;
  readonly technologies: readonly string[];
  readonly categories: readonly ProjectCategory[];
  readonly status: LocalizedText;
  readonly example?: Example;
  readonly repository?: string;
}
