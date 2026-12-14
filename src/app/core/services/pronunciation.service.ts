import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';

/** نطق الكلمة عبر محرك النظام: TTS أصلي على أندرويد وWeb Speech في المتصفح. */
@Injectable({ providedIn: 'root' })
export class PronunciationService {
  async speak(text: string, category = ''): Promise<void> {
    const value = text.trim();
    if (!value) {
      return;
    }
    const lang = this.resolveLanguage(value, category);

    if (Capacitor.isNativePlatform()) {
      try {
        await TextToSpeech.stop();
        await TextToSpeech.speak({
          text: value,
          lang,
          rate: 0.9,
          pitch: 1,
        });
        return;
      } catch {
        // نكمل إلى Web Speech إذا فشل محرك النظام.
      }
    }

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }

    const synth = window.speechSynthesis;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(value);
    utterance.lang = lang;
    utterance.rate = 0.9;
    utterance.pitch = 1;
    const voice = synth
      .getVoices()
      .find((candidate) => candidate.lang.toLowerCase().startsWith(lang.slice(0, 2)));
    if (voice) {
      utterance.voice = voice;
    }
    synth.speak(utterance);
  }

  private resolveLanguage(text: string, category: string): string {
    if (/[\u0600-\u06FF]/.test(text) || category === 'لغة عربية' || category === 'عربية') {
      return 'ar-SA';
    }
    if (category === 'فرنسي' || category === 'فرنسية') {
      return 'fr-FR';
    }
    if (category === 'إنجليزي' || category === 'إنجليزية') {
      return 'en-US';
    }
    return /[A-Za-z]/.test(text) ? 'en-US' : 'ar-SA';
  }
}
