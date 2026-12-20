import { APP_BASE_HREF } from '@angular/common';
import { bootstrapApplication, BootstrapContext } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { provideServerRendering } from '@angular/ssr';
import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';

export default (context: BootstrapContext) =>
  bootstrapApplication(
    AppComponent,
    {
      providers: [
        ...appConfig.providers,
        { provide: APP_BASE_HREF, useValue: '/' },
        // Both static routes render the same root component. Native links handle navigation.
        provideRouter([
          { path: '', pathMatch: 'full', children: [] },
          { path: 'en', children: [] },
        ]),
        provideServerRendering(),
      ],
    },
    context,
  );
