/**
 * Indic Soundbox Audio Engine
 * Wraps speech output cleanly so the counter speaker announces settlements,
 * low-confidence clarifications, and galla summaries aloud in Indian accents.
 */

export interface SoundboxOptions {
  muted?: boolean;
  rate?: number;
  onStart?: () => void;
  onEnd?: () => void;
}

export function speakSoundbox(text: string, options: SoundboxOptions = {}): void {
  const { muted = false, rate = 1.02, onStart, onEnd } = options;

  if (muted || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onStart?.();
    setTimeout(() => onEnd?.(), 1400);
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);

    const voices = window.speechSynthesis.getVoices();
    const preferredVoice =
      voices.find((v) => v.lang === 'hi-IN') ||
      voices.find((v) => v.lang === 'en-IN') ||
      voices.find((v) => v.lang.startsWith('hi')) ||
      voices.find((v) => v.lang.startsWith('en'));

    if (preferredVoice) {
      utterance.voice = preferredVoice;
      utterance.lang = preferredVoice.lang;
    } else {
      utterance.lang = 'en-IN';
    }

    utterance.rate = rate;
    utterance.pitch = 1.02;
    utterance.onstart = () => onStart?.();
    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();

    window.speechSynthesis.speak(utterance);
  } catch {
    onEnd?.();
  }
}

export function stopSoundbox(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
