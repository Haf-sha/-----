import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { AuthStore } from './core/services/auth.store';
import { LocalDatabaseService } from './core/services/local-database.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    // نفتح قاعدة SQLite المحلية (WASM + IndexedDB) قبل رسم التطبيق.
    provideAppInitializer(async () => {
      const database = inject(LocalDatabaseService);
      const auth = inject(AuthStore);
      try {
        await database.initialize();
      } catch {
        // صفحة الدخول تعرض الخطأ وتتيح إعادة المحاولة دون تعطيل التطبيق كله.
        return;
      }
      await auth.restoreSession();
    }),
  ],
};
