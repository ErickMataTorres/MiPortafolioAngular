import { ApplicationConfig, isDevMode, provideZonelessChangeDetection } from '@angular/core';
import {
  provideClientHydration,
  withNoHttpTransferCache,
  withNoIncrementalHydration,
} from '@angular/platform-browser';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    // Only production builds generate HTML for hydration.
    isDevMode() ? [] : provideClientHydration(withNoHttpTransferCache(), withNoIncrementalHydration()),
  ],
};
