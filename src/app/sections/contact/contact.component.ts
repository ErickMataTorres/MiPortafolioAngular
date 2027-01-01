import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { EMAIL } from '../../data/portfolio.data';
import { LanguageService } from '../../core/services/language.service';

@Component({
  selector: 'app-contact',
  standalone: true,
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactComponent {
  protected readonly submitted = signal(false);
  protected readonly invalid = signal(false);

  constructor(protected readonly language: LanguageService) {}

  // Native minlength alone doesn't account for trimmed values after submit.
  protected validate(form: HTMLFormElement, trim = false): void {
    const fields = form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea');
    let invalid = false;
    for (const field of fields) {
      const value = field.value.trim();
      if (trim) field.value = value;
      if (field.type === 'email') {
        // Retain the length and local-part rules of the previous email validator.
        const local = value.split('@')[0];
        invalid ||= !field.validity.valid || value.length > 254 || local.length > 64 ||
          local.startsWith('.') || local.endsWith('.') || local.includes('..');
      } else {
        invalid ||= value.length < field.minLength || value.length > field.maxLength;
      }
    }
    this.invalid.set(invalid);
  }

  protected sendMessage(form: HTMLFormElement): void {
    this.submitted.set(true);
    this.validate(form, true);
    if (this.invalid()) return;
    const data = new FormData(form);

    const subject =
      this.language.current() === 'es' ? 'Contacto desde el portafolio' : 'Contact from portfolio';

    const body = [
      `${this.language.current() === 'es' ? 'Nombre' : 'Name'}: ${data.get('name')}`,
      `${this.language.current() === 'es' ? 'Correo' : 'Email'}: ${data.get('email')}`,
      '',
      data.get('message'),
    ].join('\n');

    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }
}
