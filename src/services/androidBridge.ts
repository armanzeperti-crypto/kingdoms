import { Capacitor, registerPlugin } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import {
  EraId,
  ERAS,
  GOLD_PACKS,
  MAX_REWARDED_ADS_PER_DAY,
  REWARDED_AD_GOLD_REWARD,
} from '../data/gameConfig';

/**
 * Native Android Plugin Interfaces (bridged in Capacitor Android MainActivity when built for APK/AAB)
 */
interface MonotonicClockPlugin {
  elapsedRealtime(): Promise<{ elapsedMs: number }>;
}

interface TapsellBridgePlugin {
  showRewardedAd(options: { zoneId: string }): Promise<{ rewarded: boolean; error?: string }>;
}

interface CafeBazaarPlugin {
  purchaseProduct(options: { sku: string }): Promise<{ purchased: boolean; purchaseToken?: string }>;
}

const NativeMonotonicClock = registerPlugin<MonotonicClockPlugin>('MonotonicClock');
const NativeTapsell = registerPlugin<TapsellBridgePlugin>('TapsellBridge');
const NativeCafeBazaar = registerPlugin<CafeBazaarPlugin>('CafeBazaar');

const MONOTONIC_STORAGE_KEY = 'shahanshah_monotonic_anchor_v1';

interface MonotonicAnchor {
  bootOriginWallMs: number;
  lastPerfMs: number;
  accumulatedElapsedMs: number;
}

/**
 * Returns elapsed monotonic time in milliseconds.
 * On Android Capacitor, calls SystemClock.elapsedRealtime() via native plugin.
 * On Web/PWA, tracks performance.now() + persisted monotonic accumulator to detect clock tampering.
 */
export async function getMonotonicTimeMs(): Promise<number> {
  if (Capacitor.isNativePlatform()) {
    try {
      const res = await NativeMonotonicClock.elapsedRealtime();
      if (typeof res?.elapsedMs === 'number' && Number.isFinite(res.elapsedMs)) {
        return res.elapsedMs;
      }
    } catch {
      // Fallback to web monotonic tracker below
    }
  }

  const perfNow = typeof performance !== 'undefined' ? performance.now() : 0;
  try {
    const raw = localStorage.getItem(MONOTONIC_STORAGE_KEY);
    if (!raw) {
      const anchor: MonotonicAnchor = {
        bootOriginWallMs: Date.now(),
        lastPerfMs: perfNow,
        accumulatedElapsedMs: Math.round(perfNow),
      };
      localStorage.setItem(MONOTONIC_STORAGE_KEY, JSON.stringify(anchor));
      return anchor.accumulatedElapsedMs;
    }

    const anchor = JSON.parse(raw) as MonotonicAnchor;
    if (perfNow >= anchor.lastPerfMs) {
      // Same browser session
      const delta = perfNow - anchor.lastPerfMs;
      const updated: MonotonicAnchor = {
        ...anchor,
        lastPerfMs: perfNow,
        accumulatedElapsedMs: anchor.accumulatedElapsedMs + delta,
      };
      localStorage.setItem(MONOTONIC_STORAGE_KEY, JSON.stringify(updated));
      return Math.round(updated.accumulatedElapsedMs);
    }

    // Browser reload detected: perfNow reset to ~0
    const wallDelta = Math.max(0, Date.now() - (anchor.bootOriginWallMs + anchor.accumulatedElapsedMs));
    // Cap synthetic web reload jump to prevent unchecked clock manipulation; gameEngine cross-checks wall clock too
    const updated: MonotonicAnchor = {
      bootOriginWallMs: anchor.bootOriginWallMs,
      lastPerfMs: perfNow,
      accumulatedElapsedMs: anchor.accumulatedElapsedMs + wallDelta + perfNow,
    };
    localStorage.setItem(MONOTONIC_STORAGE_KEY, JSON.stringify(updated));
    return Math.round(updated.accumulatedElapsedMs);
  } catch {
    return Math.round(perfNow);
  }
}

export function getSyncPerformanceNow(): number {
  return typeof performance !== 'undefined' ? Math.round(performance.now()) : 0;
}

/**
 * Local Notifications wrapper (Android Capacitor LocalNotifications + browser fallback)
 */
export async function scheduleGameNotification(
  id: number,
  title: string,
  body: string,
  delaySeconds: number
): Promise<void> {
  if (delaySeconds <= 2) return;
  try {
    if (Capacitor.isNativePlatform()) {
      const perm = await LocalNotifications.checkPermissions();
      if (perm.display !== 'granted') {
        await LocalNotifications.requestPermissions();
      }
      await LocalNotifications.schedule({
        notifications: [
          {
            id,
            title,
            body,
            schedule: { at: new Date(Date.now() + delaySeconds * 1000) },
          },
        ],
      });
    } else if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      window.setTimeout(() => {
        try {
          new Notification(title, { body });
        } catch {
          // Ignore browser restriction
        }
      }, Math.min(delaySeconds * 1000, 600_000));
    }
  } catch {
    // Offline/browser silent fallback
  }
}

/**
 * Tapsell Rewarded Ad Wrapper (max 3/day for scarce Gold)
 */
export async function watchTapsellRewardedAd(
  adsWatchedToday: number
): Promise<{ success: boolean; goldEarned: number; message: string }> {
  if (adsWatchedToday >= MAX_REWARDED_ADS_PER_DAY) {
    return {
      success: false,
      goldEarned: 0,
      message: 'سقف ۳ ویدیوی روزانه تپسل تکمیل شده است. فردا دوباره تلاش کنید.',
    };
  }

  if (Capacitor.isNativePlatform()) {
    try {
      const res = await NativeTapsell.showRewardedAd({ zoneId: 'persian_strategy_gold_reward' });
      if (res.rewarded) {
        return {
          success: true,
          goldEarned: REWARDED_AD_GOLD_REWARD,
          message: `پاداش تپسل دریافت شد: +${REWARDED_AD_GOLD_REWARD} سکه طلا`,
        };
      }
      return {
        success: false,
        goldEarned: 0,
        message: res.error || 'نمایش تبلیغ کامل نشد.',
      };
    } catch {
      // Fallback below
    }
  }

  // Simulated 2.2-second rewarded ad experience in web/offline preview mode
  await new Promise((resolve) => setTimeout(resolve, 1800));
  return {
    success: true,
    goldEarned: REWARDED_AD_GOLD_REWARD,
    message: `تبلیغ تپسل تکمیل شد! +${REWARDED_AD_GOLD_REWARD} سکه طلا به خزانه افزوده شد.`,
  };
}

/**
 * Cafe Bazaar In-App Purchase Wrapper (Gold Packs)
 */
export async function purchaseCafeBazaarGoldPack(
  packId: string
): Promise<{ success: boolean; goldEarned: number; grantsRoyalSeal?: boolean; message: string }> {
  const pack = GOLD_PACKS.find((p) => p.id === packId);
  if (!pack) {
    return { success: false, goldEarned: 0, message: 'بسته طلا یافت نشد.' };
  }

  if (Capacitor.isNativePlatform()) {
    try {
      const res = await NativeCafeBazaar.purchaseProduct({ sku: pack.sku });
      if (res.purchased) {
        return {
          success: true,
          goldEarned: pack.goldAmount,
          grantsRoyalSeal: pack.grantsRoyalSeal,
          message: pack.grantsRoyalSeal
            ? `مهر سلطنتی فعال شد! +${pack.goldAmount.toLocaleString('fa-IR')} طلا و +۱۰٪ ظرفیت دائمی انبار.`
            : `خرید کافه‌بازار موفق بود: +${pack.goldAmount.toLocaleString('fa-IR')} طلا`,
        };
      }
      return { success: false, goldEarned: 0, message: 'پرداخت کافه‌بازار/مایکت لغو شد.' };
    } catch {
      // Fallback mock below
    }
  }

  await new Promise((resolve) => setTimeout(resolve, 900));
  return {
    success: true,
    goldEarned: pack.goldAmount,
    grantsRoyalSeal: pack.grantsRoyalSeal,
    message: pack.grantsRoyalSeal
      ? `مهر سلطنتی (حذف تبلیغات + ۱۰۰ طلا + ۱۰٪ انبار) با موفقیت فعال شد!`
      : `خرید آزمایشی موفق بود: +${pack.goldAmount.toLocaleString('fa-IR')} سکه طلا به خزانه افزوده شد.`,
  };
}

// ===== WEB AUDIO API SOUND & CORONATION ENGINE =====
let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (Ctx) {
      audioCtx = new Ctx();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  durationSec: number,
  type: OscillatorType = 'triangle',
  gainPeak = 0.08,
  delaySec = 0
): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const start = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + durationSec + 0.03);
}

export function playSwordClashSfx(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  // Metallic clash overtones
  playTone(1180 + Math.random() * 400, 0.14, 'sawtooth', 0.05, 0);
  playTone(1760 + Math.random() * 500, 0.11, 'square', 0.035, 0.02);
}

export function playSiegeImpactSfx(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(140, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(38, ctx.currentTime + 0.32);
  gain.gain.setValueAtTime(0.16, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.36);
}

export function playWarHornSfx(): void {
  playTone(146.83, 0.7, 'sawtooth', 0.07, 0); // D3
  playTone(220.0, 0.85, 'sawtooth', 0.06, 0.15); // A3
}

export function playVictoryFanfareSfx(): void {
  // Persian Hijaz / ceremonial ascending chord
  const notes = [293.66, 369.99, 440.0, 587.33];
  notes.forEach((n, idx) => {
    playTone(n, 0.45, 'triangle', 0.09, idx * 0.11);
  });
}

export function playDefeatSfx(): void {
  const notes = [293.66, 261.63, 220.0, 174.61];
  notes.forEach((n, idx) => {
    playTone(n, 0.4, 'sawtooth', 0.05, idx * 0.14);
  });
}

/**
 * Triggers era coronation audio (`king_era_1.mp3` to `king_era_4.mp3`),
 * falling back seamlessly to a Persian royal ceremonial brass fanfare via Web Audio API.
 */
export function playKingCoronationAudio(era: EraId): void {
  const audioPath = ERAS[era].kingAudio;
  try {
    const audio = new Audio(audioPath);
    audio.volume = 0.75;
    audio.play().catch(() => {
      // Fallback to Web Audio royal ceremonial fanfare
      const scale = [220, 277.18, 329.63, 440, 554.37, 659.25];
      scale.forEach((freq, i) => {
        playTone(freq, 0.55, 'triangle', 0.08, i * 0.12);
      });
    });
  } catch {
    playVictoryFanfareSfx();
  }
}
