import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';
import { legacyLanguageUrl } from './app/core/language-url';

const destination = legacyLanguageUrl(new URL(location.href));
if (destination && destination.pathname !== location.pathname) {
  location.replace(destination);
} else {
  if (destination) history.replaceState(history.state, '', destination);
  bootstrapApplication(AppComponent, appConfig).catch((error: unknown) => {
    console.error('Application bootstrap failed:', error);
  });
}
