import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Project } from '../../core/models/portfolio.model';
import { CatalogFilter, LanguageService } from '../../core/services/language.service';
import { GITHUB, PROJECTS } from '../../data/portfolio.data';
import { IPD_SAMPLE, summarizeDefects } from './ipd-demo';
import { SampleComponent } from './sample.component';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [SampleComponent],
  templateUrl: './projects.component.html',
  styleUrl: './projects.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectsComponent {
  private readonly injector = inject(Injector);
  protected readonly language = inject(LanguageService);
  protected readonly github = GITHUB;
  protected readonly filters = [
    { id: 'featured', es: 'Destacados', en: 'Featured' },
    { id: 'all', es: 'Todos', en: 'All' },
    { id: 'web', es: 'Web', en: 'Web' },
    { id: 'desktop', es: 'Escritorio', en: 'Desktop' },
    { id: 'automation', es: 'Automatización', en: 'Automation' },
    { id: 'mobile', es: 'Móvil', en: 'Mobile' },
  ] as const;
  protected readonly filter = this.language.category;
  protected readonly selected = signal<Project | null>(null);
  protected readonly visible = computed(() => {
    const f = this.filter();
    return PROJECTS.filter(
      (p) => f === 'all' || (f === 'featured' ? !!p.example : p.categories.includes(f)),
    );
  });
  protected readonly total = PROJECTS.length;
  protected readonly sampleRate = summarizeDefects([IPD_SAMPLE.a, IPD_SAMPLE.b]).ratio.toFixed(1);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('details');

  protected choose(category: CatalogFilter): void {
    this.filter.set(category);
    this.language.saveEntry();
  }

  protected showAll(): void {
    this.choose('all');
    afterNextRender(() => {
      const cards = document.querySelectorAll<HTMLButtonElement>('#proyectos article h3 button');
      cards[PROJECTS.filter(p => p.example).length]?.focus({ preventScroll: true });
    }, { injector: this.injector });
  }

  protected showLess(button: HTMLButtonElement): void {
    const top = button.getBoundingClientRect().top;
    this.choose('featured');
    afterNextRender(() => {
      window.scrollBy({ top: button.getBoundingClientRect().top - top, behavior: 'instant' });
      button.focus({ preventScroll: true });
    }, { injector: this.injector });
  }

  protected show(p: Project): void {
    this.selected.set(p);
    // Render the accessible dialog title before the browser announces the modal.
    afterNextRender(() => {
      const dialog = this.dialog().nativeElement;
      if (this.selected() === p && !dialog.open) {
        dialog.showModal();
        dialog.scrollTop = 0;
      }
    }, { injector: this.injector });
  }
}
