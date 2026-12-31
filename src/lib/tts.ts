/**
 * Lightweight zero-dependency Text-to-Speech (Voice Generator) helper for PlanKaro.
 * Uses the built-in Web Speech API (works offline on Desktop & iPhone 14 with 0 kB bundle cost).
 * Optionally supports a local Piper HTTP endpoint when configured in Settings.
 */

const VOICE_KEY = 'plankaro_voice_cfg_v1';

export interface VoiceConfig {
  enabled: boolean;
  rate: number; // 0.7 .. 1.4
  pitch: number; // 0.7 .. 1.3
  voiceName: string;
  piperUrl: string; // Optional local Piper server URL (e.g. http://localhost:5000)
}

export function getVoiceConfig(): VoiceConfig {
  try {
    const raw = localStorage.getItem(VOICE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<VoiceConfig>;
      return {
        enabled: parsed.enabled ?? true,
        rate: typeof parsed.rate === 'number' ? parsed.rate : 1.0,
        pitch: typeof parsed.pitch === 'number' ? parsed.pitch : 1.0,
        voiceName: parsed.voiceName ?? '',
        piperUrl: (parsed.piperUrl ?? '').trim(),
      };
    }
  } catch {
    // ignore storage errors
  }
  return { enabled: true, rate: 1.0, pitch: 1.0, voiceName: '', piperUrl: '' };
}

export function saveVoiceConfig(cfg: VoiceConfig): void {
  try {
    localStorage.setItem(VOICE_KEY, JSON.stringify(cfg));
  } catch {
    // ignore storage errors
  }
}

export function listBrowserVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  return window.speechSynthesis.getVoices();
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export async function speakText(
  text: string,
  override?: Partial<VoiceConfig>,
): Promise<{ ok: boolean; engine: 'piper' | 'browser' | 'none'; error?: string }> {
  const cfg = { ...getVoiceConfig(), ...override };
  const clean = text.trim();
  if (!clean) return { ok: false, engine: 'none', error: 'Nothing to read.' };

  // 1. Optional local Piper TTS server if user configured one
  if (cfg.piperUrl) {
    try {
      const url = `${cfg.piperUrl.replace(/\/+$/, '')}/?text=${encodeURIComponent(clean)}`;
      const res = await fetch(url);
      if (res.ok) {
        const blob = await res.blob();
        const audioUrl = URL.createObjectURL(blob);
        const audio = new Audio(audioUrl);
        audio.onended = () => URL.revokeObjectURL(audioUrl);
        await audio.play();
        return { ok: true, engine: 'piper' };
      }
    } catch {
      // Fall through cleanly to built-in browser voice
    }
  }

  // 2. Built-in Web Speech API (instant, free, offline-friendly)
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return { ok: false, engine: 'none', error: 'Voice synthesis is not supported in this browser.' };
  }

  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(clean);
  utter.rate = Math.min(1.4, Math.max(0.7, cfg.rate));
  utter.pitch = Math.min(1.3, Math.max(0.7, cfg.pitch));
  if (cfg.voiceName) {
    const match = window.speechSynthesis.getVoices().find((v) => v.name === cfg.voiceName);
    if (match) utter.voice = match;
  }
  window.speechSynthesis.speak(utter);
  return { ok: true, engine: 'browser' };
}
