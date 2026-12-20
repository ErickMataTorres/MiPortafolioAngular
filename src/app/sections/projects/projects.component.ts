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
import { Project, ProjectCategory } from '../../core/models/portfolio.model';
import { LanguageService } from '../../core/services/language.service';
import { GITHUB, PROJECTS } from '../../data/portfolio.data';
import { SampleComponent } from './sample.component';

type Filter = 'featured' | 'all' | ProjectCategory;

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
  protected readonly filter = signal<Filter>('featured');
  protected readonly selected = signal<Project | null>(null);
  protected readonly visible = computed(() => {
    const f = this.filter();
    return PROJECTS.filter(
      (p) => f === 'all' || (f === 'featured' ? !!p.example : p.categories.includes(f)),
    );
  });
  protected readonly total = PROJECTS.length;
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('details');
  protected showAll(group: HTMLElement): void {
    this.filter.set('all');
    group.querySelector<HTMLButtonElement>('[data-filter="all"]')?.focus();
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
