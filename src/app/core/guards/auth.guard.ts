import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthStore } from '../services/auth.store';

/** يمنع فتح القاموس بدون جلسة صالحة. */
export const authGuard: CanActivateFn = async () => {
  const auth = inject(AuthStore);
  const router = inject(Router);

  if (!auth.initialized()) {
    await auth.restoreSession();
  }

  return auth.user() ? true : router.createUrlTree(['/login']);
};

/** يمنع عرض صفحة الدخول لمستخدم مسجل بالفعل. */
export const guestGuard: CanActivateFn = async () => {
  const auth = inject(AuthStore);
  const router = inject(Router);

  if (!auth.initialized()) {
    await auth.restoreSession();
  }

  return auth.user() ? router.createUrlTree(['/app']) : true;
};
