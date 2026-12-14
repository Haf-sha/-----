import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';

/** جذر التطبيق: المسارات تقرر بين صفحة الدخول وصفحة القاموس. */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: '<router-outlet />',
})
export class App {
  constructor() {
    // شريط حالة داكن بهوية معجمي، بأيقونات فاتحة، في كل الأوضاع.
    void this.applyNativeStatusBar();
  }

  private async applyNativeStatusBar(): Promise<void> {
    if (!Capacitor.isNativePlatform()) {
      return;
    }
    try {
      await StatusBar.setOverlaysWebView({ overlay: false });
      await StatusBar.setBackgroundColor({ color: '#13263f' });
      await StatusBar.setStyle({ style: Style.Dark });
    } catch {
      // لا نعطّل التطبيق إذا لم يدعم الجهاز تعديل شريط الحالة.
    }
  }
}
