import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { Example } from '../../core/models/portfolio.model';
import { LanguageService } from '../../core/services/language.service';

@Component({
  standalone: true,
  selector: 'app-sample',
  templateUrl: './sample.component.html',
  styleUrl: './sample.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SampleComponent {
  protected readonly language = inject(LanguageService);
  readonly kind = input.required<Example>();
  readonly interactive = input(false);
  protected readonly shift = signal(0);
  protected readonly rows = [
    { id: 'A-107', days: 117 },
    { id: 'B-212', days: 24 },
    { id: 'C-318', days: -11 },
  ];
  protected readonly defects = signal(6);
  protected readonly rate = computed(() => (((this.defects() + 2) / 500) * 100).toFixed(1));
  protected readonly approved = signal(false);
  protected readonly starred = signal([false, true, false]);
  protected readonly movies = ['Aurora', 'Transit', 'Solaris'];
  protected readonly favoritesOnly = signal(false);
  protected toggle(i: number) {
    this.starred.update((stars) => stars.map((s, j) => (i === j ? !s : s)));
  }
}
