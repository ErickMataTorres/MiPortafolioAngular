import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LanguageService } from '../../core/services/language.service';
import { EducationComponent } from '../education/education.component';
import { SkillsComponent } from '../skills/skills.component';

@Component({
  imports: [EducationComponent, SkillsComponent],
  selector: 'app-about',
  standalone: true,
  templateUrl: './about.component.html',
  styleUrl: './about.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AboutComponent {
  constructor(protected readonly language: LanguageService) {}
}
