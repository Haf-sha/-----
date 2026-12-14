import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth.guard';

/**
 * مساران فقط: صفحة الدخول/إنشاء الحساب، وصفحة القاموس المحمية.
 * نستخدم تحميلًا كسولًا للصفحتين حتى تبقى حزمة الإقلاع صغيرة.
 */
export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login-page.component').then((module) => module.LoginPageComponent),
    canActivate: [guestGuard],
  },
  {
    path: 'app',
    loadComponent: () =>
      import('./features/dictionary/dictionary-page.component').then(
        (module) => module.DictionaryPageComponent,
      ),
    canActivate: [authGuard],
  },
  { path: '', pathMatch: 'full', redirectTo: 'app' },
  { path: '**', redirectTo: 'app' },
];
