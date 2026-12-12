import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowUpCircle,
  Award,
  BookOpen,
  Castle,
  CheckCircle2,
  Clock,
  Crown,
  Flag,
  Hammer,
  HeartPulse,
  LayoutGrid,
  Lock,
  Moon,
  Scale,
  ScrollText,
  Settings,
  ShieldAlert,
  Sparkles,
  Sun,
  Swords,
  Trophy,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import {
  BuildingId,
  BUILDINGS,
  CampaignStage,
  ERA_ONBOARDING_GUIDES,
  ERAS,
  getBuildingArtwork,
  getBuildingUpgradeCost,
  getBuildingUpgradeTimeSec,
  getCitadelPrerequisites,
  getEraForCitadelLevel,
  GovernanceStyle,
  MAX_CITADEL_LEVEL,
  ResearchId,
  RESOURCE_META,
  ResourceKey,
  SEASONS,
  SECOND_BUILDER_GOLD_COST,
  TroopCategory,
  TroopId,
  TUTORIAL_STEPS,
} from './data/gameConfig';
import {
  appointCommander,
  BattleReport,
  canAfford,
  chooseGovernanceStyle,
  claimMainQuestChapter,
  claimTutorialStep,
  claimWeeklyLeaderboardReward,
  executeMarketTrade,
  formatDuration,
  formatPersianNumber,
  GameState,
  getActiveMainQuestProgress,
  getCurrentSeason,
  getDayNightStatus,
  getHourlyProduction,
  getResourceStorageCaps,
  isCurrentTutorialStepReady,
  loadGameState,
  performPrestige,
  queueInfirmaryHealing,
  queueTroopTraining,
  resolveCampaignBattle,
  resolveEconomicDilemma,
  resyncClockAfterWarning,
  saveGameState,
  setArmySquadSplit,
  startBuildingUpgrade,
  startResearch,
  tickGameState,
  triggerImmediateRaidStrike,
  unlockCommander,
  unlockSecondBuilder,
  upgradeCommanderWithBooks,
  validateTimeAndAdvanceOffline,
} from './engine/gameEngine';
import {
  getMonotonicTimeMs,
  purchaseCafeBazaarGoldPack,
  scheduleGameNotification,
  watchTapsellRewardedAd,
} from './services/androidBridge';
import { soundEngine } from './services/soundEngine';
import { CastleView, GraphicsQuality } from './components/CastleView';
import { BarracksModal } from './components/BarracksModal';
import { AcademyModal } from './components/AcademyModal';
import { MarketModal } from './components/MarketModal';
import { CourtModal } from './components/CourtModal';
import { InfirmaryModal } from './components/InfirmaryModal';
import { CampaignMap } from './components/CampaignMap';
import { BattleSimulator } from './components/BattleSimulator';
import { TutorialKnightModal } from './components/TutorialKnightModal';
import { LeaderboardModal } from './components/LeaderboardModal';
import { MainQuestsModal } from './components/MainQuestsModal';

type InteriorScreen =
  | null
  | 'building_upgrade'
  | 'barracks'
  | 'academy'
  | 'market'
  | 'court'
  | 'infirmary'
  | 'campaign'
  | 'quests'
  | 'leaderboard';

const GRAPHICS_QUALITY_STORAGE_KEY = 'shahanshah_graphics_quality_v1';

function getInitialGraphicsQuality(): GraphicsQuality {
  try {
    const saved = localStorage.getItem(GRAPHICS_QUALITY_STORAGE_KEY);
    if (saved === 'high' || saved === 'eco') return saved;
  } catch {
    // ignore storage errors
  }
  const isAndroidOrMobile =
    Capacitor.isNativePlatform() ||
    (typeof navigator !== 'undefined' && /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent));
  return isAndroidOrMobile ? 'eco' : 'high';
}

export default function App() {
  const [state, setState] = useState<GameState>(() => loadGameState(Date.now(), 0));
  const [activeScreen, setActiveScreen] = useState<InteriorScreen>(null);
  const [inspectedBuilding, setInspectedBuilding] = useState<BuildingId | null>(null);
  const [barracksCategory, setBarracksCategory] = useState<TroopCategory>('infantry');
  const [toast, setToast] = useState<{ text: string; tone: 'gold' | 'error' | 'success' } | null>(null);
  const [activeBattleReport, setActiveBattleReport] = useState<BattleReport | null>(null);
  const [showRaidModal, setShowRaidModal] = useState(false);
  const [showBuilderModal, setShowBuilderModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showDockMenu, setShowDockMenu] = useState(false);
  const [graphicsQuality, setGraphicsQuality] = useState<GraphicsQuality>(() => getInitialGraphicsQuality());
  const [showTutorialOverlay, setShowTutorialOverlay] = useState<boolean>(true);
  const [busyPayment, setBusyPayment] = useState(false);
  const [offlineBannerSec, setOfflineBannerSec] = useState<number>(0);
  const [audioMuted, setAudioMuted] = useState<boolean>(() => soundEngine.isMuted());

  const monotonicRef = useRef<number>(0);
  const prevRaidIdRef = useRef<string | null>(null);
  const prevTotalLevelsRef = useRef<number>(
    Object.values(state.buildings).reduce((s, v) => s + (v || 0), 0)
  );

  const showToast = useCallback((text: string, tone: 'gold' | 'error' | 'success' = 'gold') => {
    setToast({ text, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Initial offline progression & anti-time-cheat validation
  useEffect(() => {
    let mounted = true;
    (async () => {
      const mono = await getMonotonicTimeMs();
      monotonicRef.current = mono;
      if (!mounted) return;
      setState((prev) => {
        const { nextState, offlineSecondsApplied } = validateTimeAndAdvanceOffline(prev, Date.now(), mono);
        if (offlineSecondsApplied >= 15) setOfflineBannerSec(offlineSecondsApplied);
        saveGameState(nextState);
        return nextState;
      });
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Unlock Web Audio API on very first user tap/click/key & subscribe to Mute state
  useEffect(() => {
    const unsub = soundEngine.subscribeMute(setAudioMuted);
    const handleFirstInteraction = () => {
      soundEngine.unlock();
      soundEngine.startEraMusic(state.era);
    };
    window.addEventListener('pointerdown', handleFirstInteraction, { once: true, passive: true });
    window.addEventListener('keydown', handleFirstInteraction, { once: true, passive: true });
    return () => {
      unsub();
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };
  }, []);

  // Switch Persian Era background music whenever Era changes
  useEffect(() => {
    soundEngine.startEraMusic(state.era);
  }, [state.era]);

  // Play King Coronation fanfare + voiceover on Era transition
  useEffect(() => {
    if (state.pendingCoronationEra) {
      const targetEra = ERAS[state.pendingCoronationEra];
      soundEngine.playKingCoronationVoice(state.pendingCoronationEra, targetEra.kingQuote);
    }
  }, [state.pendingCoronationEra]);

  // Play dramatic war horn whenever a new online raider attack appears
  useEffect(() => {
    const rid = state.incomingRaid?.id ?? null;
    if (rid && rid !== prevRaidIdRef.current) {
      soundEngine.playSfx('raid_horn');
    }
    prevRaidIdRef.current = rid;
  }, [state.incomingRaid?.id]);

  // Play celebratory fanfare whenever any building finishes leveling up
  useEffect(() => {
    const totalLv = Object.values(state.buildings).reduce((s, v) => s + (v || 0), 0);
    if (totalLv > prevTotalLevelsRef.current) {
      soundEngine.playSfx('level_up');
    }
    prevTotalLevelsRef.current = totalLv;
  }, [state.buildings]);

  // 1-second authoritative tick + auto-save (3h Season & 11m Day/Night advance ONLY while actively visible!)
  useEffect(() => {
    const interval = window.setInterval(async () => {
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') {
        return;
      }
      const now = Date.now();
      const mono = await getMonotonicTimeMs();
      monotonicRef.current = mono;
      setState((prev) => {
        if (prev.timeCheatFrozen) return prev;
        const wallDiff = now - prev.lastActiveTimestamp;
        if (wallDiff < -10_000 || wallDiff > 120_000) {
          const { nextState } = validateTimeAndAdvanceOffline(prev, now, mono);
          saveGameState(nextState);
          return nextState;
        }
        const next = tickGameState(prev, 1, now, mono, false);
        saveGameState(next);
        return next;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  // Clicking ANY building opens its dedicated interior directly + plays context-specific SFX!
  const handleSelectVillageBuilding = (id: BuildingId) => {
    soundEngine.playBuildingClickSfx(id);
    setInspectedBuilding(id);
    if (id === 'academy') setActiveScreen('academy');
    else if (id === 'market') setActiveScreen('market');
    else if (id === 'court') setActiveScreen('court');
    else if (id === 'infirmary') setActiveScreen('infirmary');
    else if (id === 'infantry_barracks') {
      setBarracksCategory('infantry');
      setActiveScreen('barracks');
    } else if (id === 'archery_range') {
      setBarracksCategory('archer');
      setActiveScreen('barracks');
    } else if (id === 'stables') {
      setBarracksCategory('cavalry');
      setActiveScreen('barracks');
    } else if (id === 'siege_workshop') {
      setBarracksCategory('siege');
      setActiveScreen('barracks');
    } else {
      setActiveScreen('building_upgrade');
    }
  };

  // ===== ACTION HANDLERS =====
  const handleUpgradeBuilding = (id: BuildingId) => {
    const { nextState, error } = startBuildingUpgrade(state, id);
    if (error) {
      showToast(error, 'error');
      return;
    }
    soundEngine.playSfx('build_start');
    setState(nextState);
    saveGameState(nextState);
    const active = nextState.buildQueues.find((q) => q.buildingId === id);
    if (active) {
      scheduleGameNotification(101, 'ارتقای ساختمان تکمیل شد', `${BUILDINGS[id].name} به سطح ${active.targetLevel.toLocaleString('fa-IR')} رسید.`, active.totalSec);
    }
    showToast(`ساخت‌وساز ${BUILDINGS[id].name} آغاز شد!`, 'success');
    setActiveScreen(null);
  };

  const handleUnlockSecondBuilder = () => {
    const { nextState, error } = unlockSecondBuilder(state);
    if (error) {
      showToast(error, 'error');
      return;
    }
    soundEngine.playSfx('level_up');
    setState(nextState);
    saveGameState(nextState);
    setShowBuilderModal(false);
    showToast('کارگر دوم به‌صورت دائمی آزاد شد! اکنون هم‌زمان ۲ ساختمان بسازید.', 'gold');
  };

  const handleStartResearch = (id: ResearchId) => {
    const { nextState, error } = startResearch(state, id);
    if (error) {
      showToast(error, 'error');
      return;
    }
    soundEngine.playSfx('research_start');
    setState(nextState);
    saveGameState(nextState);
    showToast('پژوهش جدید در دانش‌سرا آغاز شد.', 'success');
  };

  const handleTrainTroop = (troopId: TroopId, qty: number) => {
    const { nextState, error } = queueTroopTraining(state, troopId, qty);
    if (error) {
      showToast(error, 'error');
      return;
    }
    soundEngine.playSfx('train_troop');
    setState(nextState);
    saveGameState(nextState);
    showToast(`آموزش ${qty.toLocaleString('fa-IR')} سرباز در پادگان آغاز شد.`, 'success');
  };

  const handleSplitSquad = (troopId: TroopId, attackCount: number) => {
    const nextState = setArmySquadSplit(state, troopId, attackCount);
    setState(nextState);
    saveGameState(nextState);
  };

  const handleHealTroop = (troopId: TroopId, qty: number) => {
    const { nextState, error } = queueInfirmaryHealing(state, troopId, qty);
    if (error) {
      showToast(error, 'error');
      return;
    }
    soundEngine.playSfx('heal');
    setState(nextState);
    saveGameState(nextState);
    showToast(`مداوای ${qty.toLocaleString('fa-IR')} سرباز مجروح آغاز شد.`, 'success');
  };

  const handleTrade = (resource: Exclude<ResourceKey, 'gold'>, mode: 'buy' | 'sell', amount: number) => {
    const { nextState, error } = executeMarketTrade(state, resource, mode, amount);
    if (error) {
      showToast(error, 'error');
      return;
    }
    soundEngine.playSfx('market_trade');
    setState(nextState);
    saveGameState(nextState);
    showToast(mode === 'buy' ? 'خرید منبع انجام شد.' : 'فروش منبع به خزانه طلا انجام شد.', 'success');
  };

  const handleWatchRewardedAd = async () => {
    setBusyPayment(true);
    const res = await watchTapsellRewardedAd(state.adsWatchedToday);
    setBusyPayment(false);
    if (!res.success) {
      showToast(res.message, 'error');
      return;
    }
    setState((prev) => {
      const next: GameState = {
        ...prev,
        adsWatchedToday: prev.adsWatchedToday + 1,
        resources: { ...prev.resources, gold: Number((prev.resources.gold + res.goldEarned).toFixed(2)) },
      };
      saveGameState(next);
      return next;
    });
    showToast(res.message, 'gold');
  };

  const handleBuyGoldPack = async (packId: string) => {
    setBusyPayment(true);
    const res = await purchaseCafeBazaarGoldPack(packId);
    setBusyPayment(false);
    if (!res.success) {
      showToast(res.message, 'error');
      return;
    }
    setState((prev) => {
      const next: GameState = {
        ...prev,
        hasRoyalSeal: prev.hasRoyalSeal || Boolean(res.grantsRoyalSeal),
        resources: { ...prev.resources, gold: Number((prev.resources.gold + res.goldEarned).toFixed(2)) },
      };
      saveGameState(next);
      return next;
    });
    showToast(res.message, 'gold');
  };

  const handleChooseGovernance = (style: GovernanceStyle) => {
    const { nextState, error } = chooseGovernanceStyle(state, style);
    if (error) {
      showToast(error, 'error');
      return;
    }
    setState(nextState);
    saveGameState(nextState);
    showToast('شیوه حکمرانی این عصر ثبت شد.', 'gold');
  };

  const handleResolveDilemma = (dilemmaId: string, optionId: string) => {
    const { nextState, outcomeText, error } = resolveEconomicDilemma(state, dilemmaId, optionId);
    if (error) {
      showToast(error, 'error');
      return;
    }
    setState(nextState);
    saveGameState(nextState);
    showToast(outcomeText, 'gold');
  };

  const handleUnlockCommander = (commanderId: string) => {
    const { nextState, error } = unlockCommander(state, commanderId);
    if (error) {
      showToast(error, 'error');
      return;
    }
    setState(nextState);
    saveGameState(nextState);
    showToast('سردار تخصصی جدید به سپاه شما پیوست!', 'gold');
  };

  const handleAppointCommander = (slot: 'attack' | 'defense', commanderId: string | null) => {
    const { nextState, error } = appointCommander(state, slot, commanderId);
    if (error) {
      showToast(error, 'error');
      return;
    }
    setState(nextState);
    saveGameState(nextState);
    showToast(
      commanderId ? (slot === 'attack' ? 'سردار حمله منصوب شد!' : 'سردار دفاع شهر منصوب شد!') : 'سردار برکنار شد.',
      'success'
    );
  };

  const handleClaimMainQuest = () => {
    const { nextState, claimedChapter, error } = claimMainQuestChapter(state);
    if (error || !claimedChapter) {
      showToast(error || 'خطا در دریافت جایزه ماموریت.', 'error');
      return;
    }
    soundEngine.playSfx('level_up');
    setState(nextState);
    saveGameState(nextState);
    showToast(
      `فصل ${claimedChapter.chapter.toLocaleString('fa-IR')} تکمیل شد! +${claimedChapter.rewards.resources.gold.toLocaleString('fa-IR')} طلا، ${claimedChapter.rewards.equipmentName} و +${claimedChapter.rewards.commanderXpBooks.toLocaleString('fa-IR')} کتاب تجربه دریافت شد.`,
      'gold'
    );
  };

  const handleUpgradeCommanderWithBooks = (commanderId: string) => {
    const { nextState, newLevel, error } = upgradeCommanderWithBooks(state, commanderId);
    if (error) {
      showToast(error, 'error');
      return;
    }
    soundEngine.playSfx('level_up');
    setState(nextState);
    saveGameState(nextState);
    showToast(`سطح تجربه سردار به ${(newLevel || 1).toLocaleString('fa-IR')} ارتقا یافت! (+۲٪ قدرت تخصصی)`, 'gold');
  };

  const handleSelectGraphicsQuality = (quality: GraphicsQuality) => {
    setGraphicsQuality(quality);
    try {
      localStorage.setItem(GRAPHICS_QUALITY_STORAGE_KEY, quality);
    } catch {
      // ignore storage errors
    }
    soundEngine.playSfx('ui_click');
    showToast(
      quality === 'eco'
        ? 'حالت گرافیک اقتصادی فعال شد (تصویر شفاف Pixel Ratio 1.35 + Antialias، بدون سایه داینامیک — حداکثر روانی).'
        : 'حالت گرافیک بالا فعال شد (تصویر شفاف Pixel Ratio 1.75 + سایه‌های 1024px و بازتاب محیطی).',
      'success'
    );
  };

  const handlePerformPrestige = () => {
    const { nextState, error } = performPrestige(state);
    if (error) {
      showToast(error, 'error');
      return;
    }
    setState(nextState);
    saveGameState(nextState);
    setActiveScreen(null);
    showToast('تاج‌گذاری مجدد (Prestige) انجام شد! نشان سلطنتی دائمی دریافت کردید.', 'gold');
  };

  const handleClaimWeeklyLeaderboard = () => {
    const { nextState, goldEarned, error } = claimWeeklyLeaderboardReward(state);
    if (error) {
      showToast(error, 'error');
      return;
    }
    setState(nextState);
    saveGameState(nextState);
    showToast(`پاداش هفتگی دریافت شد: +${goldEarned.toLocaleString('fa-IR')} سکه طلا!`, 'gold');
  };

  const handleLaunchBattle = (stage: CampaignStage) => {
    const { nextState, report } = resolveCampaignBattle(state, stage);
    setState(nextState);
    saveGameState(nextState);
    setActiveScreen(null);
    setActiveBattleReport(report);
  };

  const handleAcknowledgeTutorial = () => {
    const { nextState, reward } = claimTutorialStep(state);
    setState(nextState);
    saveGameState(nextState);
    if (reward) showToast('پاداش آموزش دریافت شد و مرحله بعدی فعال گردید!', 'gold');
    if (nextState.tutorialCompleted) setShowTutorialOverlay(false);
  };

  const handleResyncClock = async () => {
    const mono = await getMonotonicTimeMs();
    monotonicRef.current = mono;
    const next = resyncClockAfterWarning(state, Date.now(), mono);
    setState(next);
    saveGameState(next);
    showToast('ساعت دستگاه همگام‌سازی و تایمرها فعال شدند.', 'success');
  };

  const era = ERAS[state.era];
  const season = SEASONS[getCurrentSeason(state)];
  const dayNight = getDayNightStatus(state);
  const hourly = getHourlyProduction(state);
  const caps = getResourceStorageCaps(state);

  const currentTutStep = !state.tutorialCompleted ? TUTORIAL_STEPS[state.tutorialStepIndex] : undefined;
  const tutReady = isCurrentTutorialStepReady(state);
  const activeQuest = getActiveMainQuestProgress(state);
  const doneObjectivesCount = activeQuest.objectives.filter((o) => o.done).length;

  const interiorTitle: Record<Exclude<InteriorScreen, null>, string> = {
    building_upgrade: inspectedBuilding ? BUILDINGS[inspectedBuilding].name : 'ساختمان',
    barracks: 'پادگان‌های آموزش و تقسیم لشکر',
    academy: 'دانش‌سرا (تحقیقات نظامی و اقتصادی)',
    market: 'بازار بزرگ و خزانه طلا',
    court: 'دیوان‌خانه و تالار ۸۰ سردار تخصصی',
    infirmary: 'طبیب‌خانه سلطنتی',
    campaign: '۴۰ چالش تاریخی امپراتوری پارس',
    quests: 'مسیر ماموریت‌های اصلی امپراتوری (تا ارگ سطح ۴۰)',
    leaderboard: 'تالار افتخارات ۵۰ فرمانروای برتر',
  };

  const selectedDef = inspectedBuilding ? BUILDINGS[inspectedBuilding] : null;
  const selectedLv = inspectedBuilding ? state.buildings[inspectedBuilding] || 0 : 0;
  const nextLv = selectedLv + 1;
  const isMaxLevel = selectedDef ? selectedLv >= selectedDef.maxLevel : false;
  const nextCost =
    inspectedBuilding && !isMaxLevel ? getBuildingUpgradeCost(inspectedBuilding, nextLv, season.modifiers.buildCostMult) : null;
  const buildSpeedMult = (1 + state.buildings.citadel * 0.02) * season.modifiers.miningAndBuildSpeedMult;
  const nextTimeSec = inspectedBuilding && !isMaxLevel ? getBuildingUpgradeTimeSec(inspectedBuilding, nextLv, buildSpeedMult) : 0;
  const citadelPrereqs = inspectedBuilding === 'citadel' && !isMaxLevel ? getCitadelPrerequisites(nextLv) : [];
  const nextCitadelEra = inspectedBuilding === 'citadel' && !isMaxLevel ? getEraForCitadelLevel(nextLv) : state.era;
  const triggersEraChange = inspectedBuilding === 'citadel' && !isMaxLevel && nextCitadelEra > state.era;
  const meetsPrereqs =
    inspectedBuilding && selectedDef
      ? state.buildings.citadel >= selectedDef.unlockCitadelLevel &&
        (inspectedBuilding === 'citadel' || nextLv <= state.buildings.citadel) &&
        citadelPrereqs.every((r) => (state.buildings[r.buildingId] || 0) >= r.level)
      : false;
  const canAffordUpgrade = nextCost ? canAfford(state.resources, nextCost) : false;

  return (
    <div className="w-screen h-[100dvh] bg-[#070A10] text-ivory flex flex-col overflow-hidden select-none">
      {/* ===== COMPACT LANDSCAPE TOP COMMAND BAR (<=38px on Mobile Landscape!) ===== */}
      <header className="hud-top-bar hud-safe-top z-30 shrink-0 bg-obsidian-950/88 backdrop-blur-md border-b border-gold-500/35 px-2 py-1 flex items-center justify-between gap-1.5 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveScreen('court')}
          className="flex items-center gap-1.5 shrink-0 text-right hover:brightness-110"
        >
          <img
            src={era.kingImage}
            alt={era.kingName}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg object-cover border border-gold-400 shadow-gold-sm shrink-0"
          />
          <div className="leading-tight">
            <div className="text-[10.5px] font-black text-gold-300 flex items-center gap-1 tabular-nums whitespace-nowrap">
              <span>ارگ {state.buildings.citadel.toLocaleString('fa-IR')}/۴۰</span>
              {state.prestigeLevel > 0 && (
                <span className="px-1 rounded bg-lapis-500/30 border border-lapis-400/50 text-[9px] text-lapis-400 flex items-center gap-0.5">
                  <Award className="w-2.5 h-2.5" />
                  {state.prestigeLevel.toLocaleString('fa-IR')}
                </span>
              )}
            </div>
            <div className="hud-hide-compact text-[9.5px] text-parchment whitespace-nowrap">
              {era.name} · {era.kingName}
            </div>
          </div>
        </button>

        {/* 5 Essential Resources (Compact & Crisp) */}
        <div className="flex items-center gap-1 shrink-0">
          {(['food', 'wood', 'stone', 'iron', 'gold'] as ResourceKey[]).map((key) => {
            const meta = RESOURCE_META[key];
            const val = state.resources[key];
            const rate = hourly[key];
            const nearCap = key !== 'gold' && val >= caps[key] * 0.95;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveScreen('market')}
                title={`${meta.name}: ${val.toLocaleString('fa-IR')} (+${rate.toLocaleString('fa-IR')}/ساعت)`}
                className={`hud-res-pill rounded-lg px-2 py-0.5 border text-center tabular-nums min-w-[58px] ${
                  key === 'gold'
                    ? 'bg-gold-500/20 border-gold-400/60'
                    : nearCap
                      ? 'bg-amber-950/45 border-amber-500/45'
                      : 'bg-obsidian-900/85 border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[9px] leading-none">
                  <span className="font-bold" style={{ color: meta.color }}>{meta.name}</span>
                  <span className="hud-hide-compact text-[8.5px] text-parchment">
                    +{key === 'gold' ? rate.toLocaleString('fa-IR') : formatPersianNumber(rate)}
                  </span>
                </div>
                <div className="text-[10.5px] font-black text-ivory leading-tight">
                  {key === 'gold' ? val.toLocaleString('fa-IR') : formatPersianNumber(val)}
                </div>
              </button>
            );
          })}
        </div>

        {/* Compact Builders + Circular Season/DayNight Icon + Knight + Settings + Audio */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setShowBuilderModal(true)}
            title="کارگران ساختمانی"
            className="rounded-lg bg-obsidian-900/90 border border-gold-500/35 px-1.5 py-1 flex items-center gap-1 hover:border-gold-400 tabular-nums"
          >
            <Hammer className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="text-[10px] font-black text-ivory leading-none">
              {(state.builderCount - state.buildQueues.length).toLocaleString('fa-IR')}/{state.builderCount.toLocaleString('fa-IR')}
            </span>
          </button>

          {/* Compact Circular Season + Day/Night Indicator with Full Tooltip */}
          <button
            type="button"
            onClick={() => setActiveScreen('court')}
            title={`فصل ${season.name} (باقی‌مانده حضور فعال: ${formatDuration(state.seasonRemainingSec)}) · ${dayNight.phase === 'day' ? 'روز' : 'شب'} (باقی‌مانده: ${formatDuration(dayNight.remainingSec)}) · نسبت فعلی: ${formatDuration(dayNight.dayDurationSec)} روز / ${formatDuration(dayNight.nightDurationSec)} شب`}
            aria-label={`فصل ${season.name} - ${dayNight.phase === 'day' ? 'روز' : 'شب'}`}
            style={{ borderColor: season.badgeColor }}
            className="w-7 h-7 rounded-full bg-obsidian-900/90 border-2 flex items-center justify-center shrink-0 hover:brightness-115 shadow-sm"
          >
            {dayNight.phase === 'day' ? (
              <Sun className="w-3.5 h-3.5 text-amber-300" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-sky-300" />
            )}
          </button>

          {!state.tutorialCompleted && (
            <button
              type="button"
              onClick={() => setShowTutorialOverlay(true)}
              title={tutReady ? 'جایزه آموزش آماده است!' : 'شوالیه راهنما'}
              className={`rounded-lg px-1.5 py-0.5 border flex items-center gap-1 ${
                tutReady ? 'bg-emerald-900/60 border-emerald-400 text-emerald-200 animate-pulse' : 'bg-obsidian-900 border-gold-400/50 text-gold-300'
              }`}
            >
              <img src="./assets/knight/royal_knight.png" alt="راهنما" className="w-5 h-5 rounded object-cover border border-gold-400" />
              <span className="hud-hide-compact text-[9.5px] font-black">{tutReady ? 'جایزه!' : 'راهنما'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              soundEngine.playSfx('ui_click');
              setShowSettingsModal(true);
            }}
            className="w-7 h-7 rounded-lg bg-obsidian-900/90 border border-gold-500/35 text-gold-300 hover:border-gold-300 flex items-center justify-center shrink-0"
            title="تنظیمات بازی و کیفیت گرافیک"
            aria-label="تنظیمات بازی"
          >
            <Settings className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => soundEngine.toggleMute()}
            className={`w-7 h-7 rounded-lg border transition-colors flex items-center justify-center shrink-0 ${
              audioMuted
                ? 'bg-obsidian-900/90 border-slate-700 text-slate-400 hover:text-ivory'
                : 'bg-gold-500/20 border-gold-400/60 text-gold-300 hover:border-gold-300'
            }`}
            title={audioMuted ? 'وصل صدای بازی و موسیقی عصر' : 'قطع صدای بازی'}
            aria-label={audioMuted ? 'وصل صدا' : 'قطع صدا'}
          >
            {audioMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </header>

      {/* ===== MAIN FULL-BLEED FREE-PAN LIVING VILLAGE STAGE (>85% viewport!) ===== */}
      <div className="relative flex-1 overflow-hidden">
        <CastleView
          state={state}
          graphicsQuality={graphicsQuality}
          onSelectBuilding={handleSelectVillageBuilding}
          onInspectRaid={() => setShowRaidModal(true)}
        />

        {/* COMPACT FLOATING ACTIVE MAIN QUEST TRACKER (TOP-LEFT, SAFE-AREA AWARE) */}
        {activeQuest.chapter && (
          <button
            type="button"
            onClick={() => {
              soundEngine.playSfx('ui_click');
              setShowDockMenu(false);
              setActiveScreen('quests');
            }}
            className={`hud-quest-pill absolute z-20 rounded-xl px-2.5 py-1.5 border backdrop-blur-md shadow-lg flex items-center gap-2 text-right max-w-[235px] transition-all hover:brightness-110 ${
              activeQuest.allCompleted
                ? 'bg-emerald-950/90 border-emerald-400 animate-pulse'
                : 'bg-obsidian-950/76 border-gold-400/45'
            }`}
          >
            <div
              className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 border ${
                activeQuest.allCompleted
                  ? 'bg-emerald-500/25 border-emerald-400 text-emerald-300'
                  : 'bg-gold-500/20 border-gold-400/50 text-gold-300'
              }`}
            >
              <ScrollText className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0 flex-1 leading-tight">
              <div className="flex items-center justify-between gap-1.5 text-[9.5px] font-extrabold tabular-nums">
                <span className={activeQuest.allCompleted ? 'text-emerald-300' : 'text-gold-300'}>
                  {activeQuest.allCompleted
                    ? 'جایزه آماده دریافت!'
                    : `فصل ${activeQuest.chapter.chapter.toLocaleString('fa-IR')}/۴۰`}
                </span>
                <span className="text-parchment">
                  {doneObjectivesCount.toLocaleString('fa-IR')}/{activeQuest.objectives.length.toLocaleString('fa-IR')}
                </span>
              </div>
              <div className="text-[10px] font-black text-ivory truncate">{activeQuest.chapter.title}</div>
            </div>
          </button>
        )}

        {offlineBannerSec >= 15 && (
          <div className="absolute top-3 right-3 z-30 rounded-xl bg-lapis-600/90 border border-lapis-400 px-3 py-2 flex items-center gap-3 text-xs shadow-xl">
            <span className="text-ivory font-bold">پیشرفت آفلاین ({formatDuration(offlineBannerSec)}) محاسبه شد (بدون حمله غارتگران).</span>
            <button type="button" onClick={() => setOfflineBannerSec(0)} className="text-gold-300 font-black">تأیید</button>
          </div>
        )}

        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              className={`absolute top-3 left-1/2 -translate-x-1/2 z-50 rounded-xl px-4 py-2 text-xs font-extrabold shadow-2xl border whitespace-nowrap max-w-[90vw] truncate ${
                toast.tone === 'error'
                  ? 'bg-red-950/95 border-crimson-400 text-red-100'
                  : toast.tone === 'success'
                    ? 'bg-emerald-950/95 border-emerald-400 text-emerald-100'
                    : 'bg-obsidian-900/95 border-gold-400 text-gold-300'
              }`}
            >
              {toast.text}
            </motion.div>
          )}
        </AnimatePresence>

        {/* SLIM FLOATING BOTTOM-RIGHT DOCK WITH COLLAPSIBLE «منو» DRAWER */}
        <div className="hud-bottom-dock absolute z-30 flex flex-col items-end gap-1.5">
          <AnimatePresence>
            {showDockMenu && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                className="bg-obsidian-950/90 backdrop-blur-md border border-gold-400/50 rounded-2xl p-1.5 shadow-2xl grid grid-cols-3 gap-1"
              >
                {[
                  { id: 'academy' as InteriorScreen, label: 'دانش‌سرا', icon: BookOpen },
                  { id: 'court' as InteriorScreen, label: 'دیوان‌خانه', icon: Crown },
                  { id: 'market' as InteriorScreen, label: 'بازار', icon: Scale },
                  { id: 'infirmary' as InteriorScreen, label: 'طبیب‌خانه', icon: HeartPulse },
                  { id: 'leaderboard' as InteriorScreen, label: 'رتبه‌بندی', icon: Trophy },
                  { id: null as InteriorScreen, label: 'دهکده', icon: Castle },
                ].map((item) => {
                  const Icon = item.icon;
                  const active = activeScreen === item.id;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        soundEngine.playSfx('ui_click');
                        setShowDockMenu(false);
                        setActiveScreen(item.id);
                      }}
                      className={`px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 transition-colors text-[10px] font-extrabold whitespace-nowrap ${
                        active
                          ? 'bg-gold-500/25 text-gold-300 border border-gold-400/60'
                          : 'bg-obsidian-900/80 text-parchment hover:text-ivory hover:bg-obsidian-800'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>

          <nav className="bg-obsidian-950/76 backdrop-blur-md border border-gold-500/35 rounded-xl p-1 flex items-center gap-1 shadow-xl">
            {[
              { id: 'quests' as InteriorScreen, label: 'ماموریت', icon: ScrollText, badge: activeQuest.allCompleted },
              { id: 'barracks' as InteriorScreen, label: 'ارتش', icon: Swords, badge: false },
              { id: 'campaign' as InteriorScreen, label: '۴۰ چالش', icon: Flag, badge: false },
            ].map((item) => {
              const Icon = item.icon;
              const active = activeScreen === item.id;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    soundEngine.playSfx('ui_click');
                    setShowDockMenu(false);
                    setActiveScreen(item.id);
                  }}
                  className={`hud-dock-btn relative px-2.5 py-1 rounded-lg flex flex-col items-center justify-center gap-0.5 transition-colors min-w-[50px] ${
                    active
                      ? 'bg-gradient-to-b from-gold-500/30 to-gold-700/20 text-gold-300 border border-gold-400/60'
                      : 'text-parchment hover:text-ivory hover:bg-obsidian-900/70'
                  }`}
                >
                  {item.badge && (
                    <span className="absolute top-0.5 right-1 w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399] animate-ping" />
                  )}
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="text-[9.5px] font-extrabold leading-none whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => {
                soundEngine.playSfx('ui_click');
                setShowDockMenu((prev) => !prev);
              }}
              className={`hud-dock-btn px-2.5 py-1 rounded-lg flex flex-col items-center justify-center gap-0.5 transition-colors min-w-[50px] border ${
                showDockMenu
                  ? 'bg-gold-500/30 text-gold-200 border-gold-400/70'
                  : 'bg-obsidian-900/75 text-gold-300 border-gold-500/30 hover:bg-obsidian-800'
              }`}
            >
              {showDockMenu ? <X className="w-3.5 h-3.5 shrink-0" /> : <LayoutGrid className="w-3.5 h-3.5 shrink-0" />}
              <span className="text-[9.5px] font-extrabold leading-none whitespace-nowrap">منو</span>
            </button>
          </nav>
        </div>

        {/* DEDICATED BUILDING INTERIOR MODAL */}
        <AnimatePresence>
          {activeScreen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3"
              onClick={() => setActiveScreen(null)}
            >
              <motion.div
                initial={{ scale: 0.96, y: 12 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.96, y: 12 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-5xl max-h-[88dvh] persian-panel rounded-2xl flex flex-col overflow-hidden border-gold-400/55"
              >
                <div className="shrink-0 px-4 py-2.5 bg-obsidian-950/90 border-b border-gold-500/30 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-sm sm:text-base font-black text-gold-300">{interiorTitle[activeScreen]}</h2>
                    {inspectedBuilding &&
                      activeScreen !== 'building_upgrade' &&
                      activeScreen !== 'campaign' &&
                      activeScreen !== 'quests' &&
                      activeScreen !== 'leaderboard' && (
                        <button
                          type="button"
                          onClick={() => setActiveScreen('building_upgrade')}
                          className="px-2.5 py-1 rounded-lg bg-gold-500/20 border border-gold-400/50 text-[11px] font-extrabold text-gold-300 flex items-center gap-1 hover:bg-gold-500/30"
                        >
                          <ArrowUpCircle className="w-3.5 h-3.5" />
                          <span>ارتقای {BUILDINGS[inspectedBuilding].name}</span>
                        </button>
                      )}
                  </div>
                  <button type="button" onClick={() => setActiveScreen(null)} className="p-1.5 rounded-lg bg-obsidian-850 hover:bg-obsidian-800 text-parchment hover:text-ivory">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-3.5">
                  {activeScreen === 'building_upgrade' && inspectedBuilding && selectedDef && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <div className="flex items-center gap-3.5">
                          <img src={getBuildingArtwork(inspectedBuilding, state.era)} alt={selectedDef.name} className="w-24 h-24 rounded-2xl object-contain bg-obsidian-900/70 p-1 border border-gold-400/50 shrink-0" />
                          <div>
                            <h3 className="text-lg font-black text-gold-300">{selectedDef.name}</h3>
                            <div className="text-xs font-bold text-ivory mt-0.5 tabular-nums">
                              سطح فعلی: {selectedLv.toLocaleString('fa-IR')} از {selectedDef.maxLevel.toLocaleString('fa-IR')}
                            </div>
                            <p className="text-xs text-parchment mt-1.5 leading-relaxed">{selectedDef.description}</p>
                          </div>
                        </div>

                        <div className="rounded-xl bg-obsidian-950/90 border border-gold-500/30 p-3 flex items-start gap-2">
                          <Sparkles className="w-4 h-4 text-gold-400 shrink-0 mt-0.5" />
                          <div className="text-xs text-ivory">
                            <span className="font-bold text-gold-300">مزیت دائمی هر سطح: </span>
                            {selectedDef.passiveBuffLabel}
                          </div>
                        </div>

                        {triggersEraChange && (
                          <div className="rounded-xl border border-gold-400/70 bg-gradient-to-l from-gold-600/20 via-obsidian-950 to-lapis-600/20 p-3 space-y-2">
                            <div className="text-xs font-black text-gold-300 flex items-center gap-1.5">
                              <Crown className="w-4 h-4" /> پیش‌نمایش عصر جدید: {ERAS[nextCitadelEra].name}
                            </div>
                            <div className="flex items-center gap-3">
                              <img src={ERAS[nextCitadelEra].kingImage} alt={ERAS[nextCitadelEra].kingName} className="w-12 h-12 rounded-lg object-cover border border-gold-400" />
                              <div className="text-xs">
                                <div className="font-bold text-ivory">پادشاه: {ERAS[nextCitadelEra].kingName}</div>
                                <div className="text-parchment">{ERAS[nextCitadelEra].kingTitle}</div>
                              </div>
                            </div>
                            <ul className="text-[11px] text-ivory/90 list-disc list-inside space-y-0.5">
                              {ERAS[nextCitadelEra].unlockSummary.map((u) => <li key={u}>{u}</li>)}
                            </ul>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col justify-between gap-3">
                        {!isMaxLevel && nextCost ? (
                          <div className="space-y-3">
                            {(citadelPrereqs.length > 0 || (inspectedBuilding !== 'citadel' && nextLv > state.buildings.citadel)) && (
                              <div className="rounded-xl bg-obsidian-950/80 border border-slate-700/60 p-3 space-y-1.5 text-xs max-h-44 overflow-y-auto">
                                <div className="font-bold text-gold-300">
                                  {inspectedBuilding === 'citadel' && nextLv === MAX_CITADEL_LEVEL
                                    ? 'چالش سطح نهایی ۴۰: تمامی ۲۰ ساختمان باید حداکثر (۳۹) باشند!'
                                    : `پیش‌نیاز ویژه ارتقا به سطح ${nextLv.toLocaleString('fa-IR')}:`}
                                </div>
                                {inspectedBuilding !== 'citadel' && nextLv > state.buildings.citadel && (
                                  <div className="flex justify-between text-red-300">
                                    <span className="flex items-center gap-1"><Lock className="w-3.5 h-3.5" /> ارگ مرکزی سطح {nextLv.toLocaleString('fa-IR')}</span>
                                    <span>فعلی: {state.buildings.citadel.toLocaleString('fa-IR')}</span>
                                  </div>
                                )}
                                {citadelPrereqs.map((r) => {
                                  const ok = (state.buildings[r.buildingId] || 0) >= r.level;
                                  return (
                                    <div key={r.buildingId} className={`flex justify-between ${ok ? 'text-emerald-300' : 'text-red-300'}`}>
                                      <span className="flex items-center gap-1">
                                        {ok ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                                        {BUILDINGS[r.buildingId].name} سطح {r.level.toLocaleString('fa-IR')}
                                      </span>
                                      <span>فعلی: {(state.buildings[r.buildingId] || 0).toLocaleString('fa-IR')}</span>
                                    </div>
                                  );
                                })}
                              </div>
                            )}

                            <div className="grid grid-cols-2 gap-2">
                              {(['food', 'wood', 'stone', 'iron', 'gold'] as ResourceKey[])
                                .filter((k) => nextCost[k] > 0)
                                .map((k) => {
                                  const ok = state.resources[k] >= nextCost[k];
                                  return (
                                    <div key={k} className={`rounded-lg px-3 py-2 border flex items-center justify-between text-xs ${ok ? 'bg-obsidian-950 border-slate-700 text-ivory' : 'bg-red-950/35 border-red-500/45 text-red-300'}`}>
                                      <span style={{ color: RESOURCE_META[k].color }}>{RESOURCE_META[k].name}</span>
                                      <span className="font-bold tabular-nums">{formatPersianNumber(nextCost[k])}</span>
                                    </div>
                                  );
                                })}
                            </div>

                            <div className="flex items-center justify-between text-xs text-parchment px-1">
                              <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-gold-400" /> مدت ساخت:</span>
                              <span className="font-extrabold text-ivory tabular-nums">{formatDuration(nextTimeSec)}</span>
                            </div>

                            <button
                              type="button"
                              disabled={!meetsPrereqs || !canAffordUpgrade || state.buildQueues.length >= state.builderCount}
                              onClick={() => handleUpgradeBuilding(inspectedBuilding)}
                              className="persian-gold-btn w-full py-3 rounded-xl text-sm font-black flex items-center justify-center gap-2"
                            >
                              <ArrowUpCircle className="w-4 h-4" />
                              <span>
                                {state.buildQueues.length >= state.builderCount
                                  ? 'همه کارگران ساختمانی مشغولند'
                                  : selectedLv === 0
                                    ? `ساخت ${selectedDef.name}`
                                    : `ارتقا به سطح ${nextLv.toLocaleString('fa-IR')}`}
                              </span>
                            </button>
                          </div>
                        ) : (
                          <div className="rounded-xl bg-emerald-950/40 border border-emerald-500/45 p-4 text-center text-sm font-bold text-emerald-300">
                            این ساختمان به حداکثر سطح (۴۰) رسیده است!
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {activeScreen === 'barracks' && (
                    <BarracksModal
                      state={state}
                      initialCategory={barracksCategory}
                      onTrainTroop={handleTrainTroop}
                      onSplitSquad={handleSplitSquad}
                    />
                  )}
                  {activeScreen === 'academy' && <AcademyModal state={state} onStartResearch={handleStartResearch} />}
                  {activeScreen === 'market' && (
                    <MarketModal
                      state={state}
                      onTrade={handleTrade}
                      onWatchRewardedAd={handleWatchRewardedAd}
                      onBuyGoldPack={handleBuyGoldPack}
                      busyPayment={busyPayment}
                    />
                  )}
                  {activeScreen === 'court' && (
                    <CourtModal
                      state={state}
                      onChooseGovernance={handleChooseGovernance}
                      onResolveDilemma={handleResolveDilemma}
                      onUnlockCommander={handleUnlockCommander}
                      onAppointCommander={handleAppointCommander}
                      onUpgradeCommander={handleUpgradeCommanderWithBooks}
                      onPerformPrestige={handlePerformPrestige}
                    />
                  )}
                  {activeScreen === 'infirmary' && <InfirmaryModal state={state} onHealTroop={handleHealTroop} />}
                  {activeScreen === 'campaign' && (
                    <CampaignMap state={state} onLaunchBattle={handleLaunchBattle} onSplitSquad={handleSplitSquad} />
                  )}
                  {activeScreen === 'quests' && (
                    <MainQuestsModal
                      state={state}
                      onClaimChapter={handleClaimMainQuest}
                      onUpgradeCommander={handleUpgradeCommanderWithBooks}
                    />
                  )}
                  {activeScreen === 'leaderboard' && (
                    <LeaderboardModal state={state} onClaimWeeklyReward={handleClaimWeeklyLeaderboard} />
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* GAME SETTINGS MODAL (GRAPHICS QUALITY: HIGH / ECO + AUDIO) */}
      {showSettingsModal && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowSettingsModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md persian-panel rounded-2xl p-4 space-y-4 border-gold-400/65"
          >
            <div className="flex items-center justify-between border-b border-gold-500/20 pb-2.5">
              <h3 className="text-base font-black text-gold-300 flex items-center gap-2">
                <Settings className="w-5 h-5" />
                تنظیمات بازی و گرافیک
                <span className="px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-400/60 text-[10px] font-black text-emerald-300">
                  v1.1
                </span>
              </h3>
              <button
                type="button"
                onClick={() => setShowSettingsModal(false)}
                className="p-1 rounded-lg bg-obsidian-800 text-parchment hover:text-ivory"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-extrabold text-ivory flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-amber-300" />
                  کیفیت گرافیک سه‌بعدی (Three.js)
                </span>
                <span className="text-[10px] font-bold text-gold-300">
                  {graphicsQuality === 'eco' ? 'اقتصادی (روان)' : 'بالا (جزئیات کامل)'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleSelectGraphicsQuality('eco')}
                  className={`rounded-xl p-3 border text-right transition-all ${
                    graphicsQuality === 'eco'
                      ? 'bg-emerald-950/55 border-emerald-400 text-emerald-100 shadow-lg'
                      : 'bg-obsidian-950/80 border-slate-700/70 text-parchment hover:border-gold-500/40'
                  }`}
                >
                  <div className="text-xs font-black flex items-center justify-between">
                    <span>اقتصادی (پیشنهادی موبایل)</span>
                    {graphicsQuality === 'eco' && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                  </div>
                  <p className="text-[10px] mt-1 leading-relaxed opacity-85">
                    تصویر شفاف (`Pixel Ratio 1.35` + `Antialias`) بدون سایه‌های داینامیک برای اجرای کاملاً روان و بدون لگ در اندروید.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectGraphicsQuality('high')}
                  className={`rounded-xl p-3 border text-right transition-all ${
                    graphicsQuality === 'high'
                      ? 'bg-amber-950/50 border-gold-400 text-gold-100 shadow-lg'
                      : 'bg-obsidian-950/80 border-slate-700/70 text-parchment hover:border-gold-500/40'
                  }`}
                >
                  <div className="text-xs font-black flex items-center justify-between">
                    <span>بالا (High)</span>
                    {graphicsQuality === 'high' && <CheckCircle2 className="w-4 h-4 text-gold-300" />}
                  </div>
                  <p className="text-[10px] mt-1 leading-relaxed opacity-85">
                    حداکثر شفافیت (`Pixel Ratio 1.75` + `Antialias`) همراه با سایه‌های سبک `1024px`، بازتاب محیطی و نور مشعل‌ها.
                  </p>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-obsidian-950/85 border border-slate-800 px-3 py-2.5">
              <div className="text-xs font-bold text-ivory">موسیقی عصر و افکت‌های صوتی</div>
              <button
                type="button"
                onClick={() => soundEngine.toggleMute()}
                className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 border ${
                  audioMuted
                    ? 'bg-obsidian-900 border-slate-700 text-slate-300'
                    : 'bg-gold-500/20 border-gold-400/60 text-gold-300'
                }`}
              >
                {audioMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>{audioMuted ? 'قطع است' : 'فعال است'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SECOND BUILDER MODAL */}
      {showBuilderModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowBuilderModal(false)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md persian-panel rounded-2xl p-4 space-y-3 border-gold-400/65">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-gold-300 flex items-center gap-2"><Hammer className="w-5 h-5" /> کارگران ساختمانی</h3>
              <button type="button" onClick={() => setShowBuilderModal(false)} className="p-1 rounded-lg bg-obsidian-800 text-parchment"><X className="w-4 h-4" /></button>
            </div>
            <p className="text-xs text-parchment leading-relaxed">
              با آزادسازی دائمی کارگر دوم می‌توانید هم‌زمان ۲ ساختمان را ارتقا دهید.
            </p>
            {state.buildQueues.length > 0 && (
              <div className="space-y-1.5">
                {state.buildQueues.map((q) => (
                  <div key={q.buildingId} className="rounded-lg bg-obsidian-950 px-3 py-2 flex justify-between text-xs">
                    <span className="font-bold text-ivory">{BUILDINGS[q.buildingId].name} → سطح {q.targetLevel.toLocaleString('fa-IR')}</span>
                    <span className="text-amber-300 font-bold tabular-nums">{formatDuration(q.remainingSec)}</span>
                  </div>
                ))}
              </div>
            )}
            {state.builderCount < 2 ? (
              <button type="button" disabled={state.resources.gold < SECOND_BUILDER_GOLD_COST} onClick={handleUnlockSecondBuilder} className="persian-gold-btn w-full py-2.5 rounded-xl text-xs font-black">
                آزادسازی دائمی کارگر دوم ({SECOND_BUILDER_GOLD_COST.toLocaleString('fa-IR')} سکه طلا)
              </button>
            ) : (
              <div className="rounded-xl bg-emerald-950/45 border border-emerald-500/50 p-2.5 text-center text-xs font-bold text-emerald-300">
                هر دو کارگر ساختمانی فعال هستند!
              </div>
            )}
          </div>
        </div>
      )}

      {/* ROYAL KNIGHT TUTORIAL & ERA ONBOARDING */}
      {state.pendingEraOnboarding && !state.pendingCoronationEra ? (
        <TutorialKnightModal
          mode="era"
          eraGuide={ERA_ONBOARDING_GUIDES[state.pendingEraOnboarding]}
          onAcknowledge={() => {
            const next = { ...state, pendingEraOnboarding: null };
            setState(next);
            saveGameState(next);
          }}
        />
      ) : showTutorialOverlay && currentTutStep && !activeBattleReport && !state.pendingCoronationEra ? (
        <TutorialKnightModal
          mode="tutorial"
          tutorialStep={currentTutStep}
          stepReady={tutReady}
          totalSteps={TUTORIAL_STEPS.length}
          onAcknowledge={handleAcknowledgeTutorial}
          onDismissForNow={() => setShowTutorialOverlay(false)}
        />
      ) : null}

      {/* BATTLE SIMULATOR */}
      {activeBattleReport && <BattleSimulator report={activeBattleReport} onClose={() => setActiveBattleReport(null)} />}

      {/* HIGH-LOOT ONLINE RAID INSPECTION MODAL */}
      {showRaidModal && state.incomingRaid && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowRaidModal(false)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md persian-panel rounded-2xl p-4 space-y-3 border-crimson-500/70">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-red-300 flex items-center gap-2">
                <ShieldAlert className="w-5 h-5" /> حمله غارتگران: {state.incomingRaid.raiderName}
              </h3>
              <button type="button" onClick={() => setShowRaidModal(false)} className="p-1 rounded-lg bg-obsidian-800 text-parchment"><X className="w-4 h-4" /></button>
            </div>
            <p className="text-xs text-parchment leading-relaxed">
              پیروزی در برابر این غارتگران <strong className="text-gold-300">غنیمت بسیار ارزشمندی از منابع و طلا</strong> به شما می‌دهد! در صورت شکست، یک ساختمان غیر از ارگ ۱ سطح کاهش می‌یابد.
            </p>
            <div className="rounded-xl bg-obsidian-950 p-3 space-y-1 text-xs tabular-nums">
              <div className="flex justify-between"><span className="text-parchment">زمان برخورد:</span><span className="font-bold text-red-300">{formatDuration(state.incomingRaid.remainingSec)}</span></div>
              <div className="flex justify-between"><span className="text-parchment">قدرت مهاجمان:</span><span className="font-bold text-ivory">{formatPersianNumber(state.incomingRaid.attackPower)}</span></div>
              <div className="flex justify-between">
                <span className="text-parchment">غنیمت پیروزی:</span>
                <span className="font-bold text-gold-300">
                  +{state.incomingRaid.rewardGold.toLocaleString('fa-IR')} طلا + {formatPersianNumber(state.incomingRaid.rewardResources.food || 0)} غذا و مصالح
                </span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => { setShowRaidModal(false); setActiveScreen('barracks'); }} className="persian-lapis-btn py-2.5 rounded-xl text-xs font-extrabold">
                تقویت پادگان دفاعی
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = triggerImmediateRaidStrike(state, Date.now());
                  setState(next);
                  saveGameState(next);
                  setShowRaidModal(false);
                }}
                className="persian-crimson-btn py-2.5 rounded-xl text-xs font-extrabold"
              >
                مقابله فوری اکنون
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RAID REPORT MODAL */}
      {state.lastRaidReport && !activeBattleReport && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md persian-panel rounded-2xl p-4 space-y-3 border-gold-400/60">
            <h3 className={`text-base font-black ${state.lastRaidReport.victory ? 'text-emerald-300' : 'text-red-300'}`}>
              {state.lastRaidReport.victory ? `پیروزی در برابر ${state.lastRaidReport.raiderName}!` : `شکست در برابر ${state.lastRaidReport.raiderName}`}
            </h3>
            <div className="text-xs text-parchment space-y-1.5 tabular-nums">
              <div>
                تلفات پادگان: {state.lastRaidReport.troopsLost.toLocaleString('fa-IR')} (نجات به طبیب‌خانه: {state.lastRaidReport.troopsSavedToInfirmary.toLocaleString('fa-IR')})
              </div>
              {state.lastRaidReport.victory && state.lastRaidReport.rewardsEarned && (
                <div className="rounded-lg bg-emerald-950/45 border border-emerald-500/45 p-2.5 text-emerald-200 font-bold space-y-1">
                  <div>غنیمت جنگی دریافت شد:</div>
                  <div className="flex flex-wrap gap-2 text-gold-300">
                    <span>+{state.lastRaidReport.rewardsEarned.gold?.toLocaleString('fa-IR')} طلا</span>
                    <span>+{formatPersianNumber(state.lastRaidReport.rewardsEarned.food || 0)} غذا</span>
                    <span>+{formatPersianNumber(state.lastRaidReport.rewardsEarned.wood || 0)} چوب</span>
                    <span>+{formatPersianNumber(state.lastRaidReport.rewardsEarned.stone || 0)} سنگ</span>
                    <span>+{formatPersianNumber(state.lastRaidReport.rewardsEarned.iron || 0)} آهن</span>
                  </div>
                </div>
              )}
              {!state.lastRaidReport.victory && state.lastRaidReport.deLeveledBuilding && (
                <div className="rounded-lg bg-red-950/60 border border-crimson-500/60 p-2 text-red-200 font-bold">
                  خسارت حمله: {BUILDINGS[state.lastRaidReport.deLeveledBuilding.buildingId].name} ۱ سطح کاهش یافت!
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                const next = { ...state, lastRaidReport: null };
                setState(next);
                saveGameState(next);
              }}
              className="persian-gold-btn w-full py-2.5 rounded-xl text-xs font-extrabold"
            >
              تأیید و ادامه
            </button>
          </div>
        </div>
      )}

      {/* ERA CORONATION CELEBRATION */}
      {state.pendingCoronationEra && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md persian-panel rounded-2xl p-5 text-center space-y-3 border-gold-400">
            <div className="text-xs font-extrabold text-gold-300">تاج‌گذاری شاهنشاه عصر جدید</div>
            <img src={ERAS[state.pendingCoronationEra].kingImage} alt={ERAS[state.pendingCoronationEra].kingName} className="w-28 h-28 rounded-2xl mx-auto object-cover border-2 border-gold-400 shadow-gold" />
            <h2 className="text-lg font-black text-ivory">{ERAS[state.pendingCoronationEra].name}</h2>
            <div className="text-sm font-bold text-gold-300">{ERAS[state.pendingCoronationEra].kingName}</div>
            <p className="text-xs text-parchment leading-relaxed">«{ERAS[state.pendingCoronationEra].kingQuote}»</p>
            <button
              type="button"
              onClick={() => {
                const next = { ...state, pendingCoronationEra: null };
                setState(next);
                saveGameState(next);
              }}
              className="persian-gold-btn w-full py-3 rounded-xl text-sm font-extrabold"
            >
              ورود به عصر جدید و مشاهده راهنمای شوالیه
            </button>
          </div>
        </div>
      )}

      {/* ANTI-TIME-CHEAT WARNING */}
      {state.timeCheatFrozen && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md persian-panel rounded-2xl p-5 space-y-3 border-crimson-500">
            <div className="flex items-center gap-2 text-red-300 font-black text-sm">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <span>هشدار سیستم ضدتقلب زمان (elapsedRealtime)</span>
            </div>
            <p className="text-xs text-ivory/90 leading-relaxed">{state.timeCheatReason}</p>
            <button type="button" onClick={handleResyncClock} className="persian-gold-btn w-full py-2.5 rounded-xl text-xs font-extrabold">
              همگام‌سازی ساعت و ادامه بازی
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
