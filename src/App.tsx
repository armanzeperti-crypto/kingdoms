import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  BookOpen,
  Castle,
  Clock,
  Crown,
  Flag,
  HeartPulse,
  Scale,
  ShieldAlert,
  Swords,
  Wrench,
  X,
} from 'lucide-react';
import {
  BuildingId,
  BUILDINGS,
  CampaignStage,
  ERAS,
  GovernanceStyle,
  ResearchId,
  RESOURCE_META,
  ResourceKey,
  SEASONS,
  TroopId,
} from './data/gameConfig';
import {
  BattleReport,
  chooseGovernanceStyle,
  executeMarketTrade,
  formatDuration,
  formatPersianNumber,
  GameState,
  getCurrentSeason,
  getHourlyProduction,
  getResourceStorageCaps,
  loadGameState,
  queueInfirmaryHealing,
  queueTroopTraining,
  queueWeaponCraft,
  resolveCampaignBattle,
  resolveEconomicDilemma,
  resyncClockAfterWarning,
  saveGameState,
  setArmySquadSplit,
  startBuildingUpgrade,
  startResearch,
  tickGameState,
  triggerImmediateRaidStrike,
  validateTimeAndAdvanceOffline,
} from './engine/gameEngine';
import {
  getMonotonicTimeMs,
  playKingCoronationAudio,
  purchaseCafeBazaarGoldPack,
  scheduleGameNotification,
  watchTapsellRewardedAd,
} from './services/androidBridge';
import { CastleView } from './components/CastleView';
import { BarracksModal } from './components/BarracksModal';
import { ArmoryModal } from './components/ArmoryModal';
import { AcademyModal } from './components/AcademyModal';
import { MarketModal } from './components/MarketModal';
import { CourtModal } from './components/CourtModal';
import { InfirmaryModal } from './components/InfirmaryModal';
import { CampaignMap } from './components/CampaignMap';
import { BattleSimulator } from './components/BattleSimulator';

type MainTab = 'castle' | 'army' | 'academy' | 'court' | 'campaign';
type ArmySubTab = 'barracks' | 'armory' | 'infirmary' | 'market';

export default function App() {
  const [state, setState] = useState<GameState>(() => loadGameState(Date.now(), 0));
  const [activeTab, setActiveTab] = useState<MainTab>('castle');
  const [armySubTab, setArmySubTab] = useState<ArmySubTab>('barracks');
  const [toast, setToast] = useState<{ text: string; tone: 'gold' | 'error' | 'success' } | null>(null);
  const [activeBattleReport, setActiveBattleReport] = useState<BattleReport | null>(null);
  const [showRaidModal, setShowRaidModal] = useState(false);
  const [busyPayment, setBusyPayment] = useState(false);
  const [offlineBannerSec, setOfflineBannerSec] = useState<number>(0);

  const monotonicRef = useRef<number>(0);
  const mainScrollRef = useRef<HTMLElement | null>(null);
  const stateRef = useRef<GameState>(state);
  stateRef.current = state;

  useEffect(() => {
    if (mainScrollRef.current) {
      mainScrollRef.current.scrollTop = 0;
    }
    window.scrollTo({ top: 0 });
  }, [activeTab, armySubTab]);

  const showToast = useCallback((text: string, tone: 'gold' | 'error' | 'success' = 'gold') => {
    setToast({ text, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Initial offline progression & anti-time-cheat validation using Monotonic Clock
  useEffect(() => {
    let mounted = true;
    (async () => {
      const mono = await getMonotonicTimeMs();
      monotonicRef.current = mono;
      if (!mounted) return;
      setState((prev) => {
        const { nextState, offlineSecondsApplied } = validateTimeAndAdvanceOffline(
          prev,
          Date.now(),
          mono
        );
        if (offlineSecondsApplied >= 15) {
          setOfflineBannerSec(offlineSecondsApplied);
        }
        saveGameState(nextState);
        return nextState;
      });
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Play coronation fanfare when entering a new Era
  useEffect(() => {
    if (state.pendingCoronationEra) {
      playKingCoronationAudio(state.pendingCoronationEra);
    }
  }, [state.pendingCoronationEra]);

  // 1-second authoritative tick + auto-save + live backward-clock anti-cheat guard
  useEffect(() => {
    const interval = window.setInterval(async () => {
      const now = Date.now();
      const mono = await getMonotonicTimeMs();
      monotonicRef.current = mono;

      setState((prev) => {
        if (prev.timeCheatFrozen) return prev;
        // Detect backward or huge forward system clock tamper mid-session
        const wallDiff = now - prev.lastActiveTimestamp;
        if (wallDiff < -10_000 || wallDiff > 120_000) {
          const { nextState } = validateTimeAndAdvanceOffline(prev, now, mono);
          saveGameState(nextState);
          return nextState;
        }
        const next = tickGameState(prev, 1, now, mono);
        saveGameState(next);
        return next;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  // ===== ACTION HANDLERS =====
  const handleUpgradeBuilding = (id: BuildingId) => {
    const { nextState, error } = startBuildingUpgrade(state, id);
    if (error) {
      showToast(error, 'error');
      return;
    }
    setState(nextState);
    saveGameState(nextState);
    if (nextState.buildQueue) {
      scheduleGameNotification(
        101,
        'ارتقای بنا تکمیل شد',
        `${BUILDINGS[id].name} به سطح ${nextState.buildQueue.targetLevel} رسید.`,
        nextState.buildQueue.totalSec
      );
    }
    showToast(`ارتقای ${BUILDINGS[id].name} آغاز شد.`, 'success');
  };

  const handleOpenBuildingScreen = (id: BuildingId) => {
    if (id === 'academy') setActiveTab('academy');
    else if (id === 'court') setActiveTab('court');
    else if (id === 'armory') {
      setActiveTab('army');
      setArmySubTab('armory');
    } else if (id === 'infirmary') {
      setActiveTab('army');
      setArmySubTab('infirmary');
    } else if (id === 'market') {
      setActiveTab('army');
      setArmySubTab('market');
    } else {
      setActiveTab('army');
      setArmySubTab('barracks');
    }
  };

  const handleStartResearch = (id: ResearchId) => {
    const { nextState, error } = startResearch(state, id);
    if (error) {
      showToast(error, 'error');
      return;
    }
    setState(nextState);
    saveGameState(nextState);
    showToast('پژوهش جدید در دانش‌سرا آغاز شد.', 'success');
  };

  const handleCraftWeapon = (troopId: TroopId, qty: number) => {
    const { nextState, error } = queueWeaponCraft(state, troopId, qty);
    if (error) {
      showToast(error, 'error');
      return;
    }
    setState(nextState);
    saveGameState(nextState);
    showToast(`${qty.toLocaleString('fa-IR')} سلاح به صف اسلحه‌سازی افزوده شد.`, 'success');
  };

  const handleTrainTroop = (troopId: TroopId, qty: number) => {
    const { nextState, error } = queueTroopTraining(state, troopId, qty);
    if (error) {
      showToast(error, 'error');
      return;
    }
    setState(nextState);
    saveGameState(nextState);
    showToast(`${qty.toLocaleString('fa-IR')} سرباز به صف آموزش افزوده شد.`, 'success');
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
    setState(nextState);
    saveGameState(nextState);
    showToast(`مداوای ${qty.toLocaleString('fa-IR')} سرباز مجروح آغاز شد.`, 'success');
  };

  const handleTrade = (
    resource: Exclude<ResourceKey, 'gold'>,
    mode: 'buy' | 'sell',
    amount: number
  ) => {
    const { nextState, error } = executeMarketTrade(state, resource, mode, amount);
    if (error) {
      showToast(error, 'error');
      return;
    }
    setState(nextState);
    saveGameState(nextState);
    showToast(mode === 'buy' ? 'خرید منبع از بازار انجام شد.' : 'فروش منبع به خزانه طلا انجام شد.', 'success');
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
    showToast('سبک حکومت‌داری برای این عصر تثبیت شد.', 'gold');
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

  const handleLaunchBattle = (stage: CampaignStage) => {
    const { nextState, report } = resolveCampaignBattle(state, stage);
    setState(nextState);
    saveGameState(nextState);
    setActiveBattleReport(report);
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
  const hourly = getHourlyProduction(state);
  const caps = getResourceStorageCaps(state);

  return (
    <div className="min-h-[100dvh] w-full bg-[#05070B] flex justify-center overflow-x-hidden">
      {/* 9:16 Portrait Mobile Shell (Android Capacitor Ready) */}
      <div className="w-full max-w-[430px] min-h-[100dvh] bg-obsidian-950 relative flex flex-col border-x border-gold-500/20 shadow-[0_0_60px_rgba(0,0,0,0.9)]">
        {/* TOP PERSIAN ROYAL HUD */}
        <header className="sticky top-0 z-30 bg-obsidian-950/95 backdrop-blur-md border-b border-gold-500/30 px-3 pt-2.5 pb-2 space-y-2">
          {/* Era King + Season 72h Status Row */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('court')}
              className="flex items-center gap-2 min-w-0 text-right"
            >
              <img
                src={era.kingImage}
                alt={era.kingName}
                className="w-9 h-9 rounded-lg object-cover border border-gold-400/70 shrink-0"
              />
              <div className="min-w-0">
                <h1 className="text-sm font-black text-gold-300 leading-tight truncate">
                  شاهنشاه · {era.name}
                </h1>
                <div className="text-[11px] text-parchment truncate">
                  ارگ {state.buildings.citadel.toLocaleString('fa-IR')} · {era.kingName}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('court')}
              className="rounded-lg bg-obsidian-900 border border-gold-500/30 px-2.5 py-1 text-left shrink-0"
            >
              <div className="text-[11px] font-extrabold" style={{ color: season.badgeColor }}>
                فصل {season.name}
              </div>
              <div className="text-[10px] text-parchment tabular-nums flex items-center gap-1">
                <Clock className="w-2.5 h-2.5" />
                {formatDuration(state.seasonRemainingSec)}
              </div>
            </button>
          </div>

          {/* 5 Resources Compact Bar */}
          <div className="grid grid-cols-5 gap-1">
            {(['food', 'wood', 'stone', 'iron', 'gold'] as ResourceKey[]).map((key) => {
              const meta = RESOURCE_META[key];
              const val = state.resources[key];
              const rate = hourly[key];
              const nearCap = key !== 'gold' && val >= caps[key] * 0.95;
              return (
                <div
                  key={key}
                  className={`rounded-lg px-1.5 py-1 border text-center tabular-nums ${
                    key === 'gold'
                      ? 'bg-gold-500/15 border-gold-400/50'
                      : nearCap
                        ? 'bg-amber-950/40 border-amber-500/40'
                        : 'bg-obsidian-900/90 border-slate-800'
                  }`}
                >
                  <div className="text-[10px] font-bold leading-none" style={{ color: meta.color }}>
                    {meta.name}
                  </div>
                  <div className="text-xs font-extrabold text-ivory mt-0.5 leading-tight">
                    {key === 'gold' ? val.toLocaleString('fa-IR') : formatPersianNumber(val)}
                  </div>
                  <div className="text-[9px] text-parchment leading-none mt-0.5">
                    +{key === 'gold' ? rate.toLocaleString('fa-IR') : formatPersianNumber(rate)}/س
                  </div>
                </div>
              );
            })}
          </div>
        </header>

        {/* Offline Earnings Summary Strip */}
        {offlineBannerSec >= 15 && (
          <div className="mx-3 mt-2 rounded-xl bg-lapis-600/25 border border-lapis-400/45 px-3 py-2 flex items-center justify-between text-xs">
            <span className="text-ivory">
              پیشرفت آفلاین ({formatDuration(offlineBannerSec)}) با موفقیت محاسبه و اعمال شد.
            </span>
            <button
              type="button"
              onClick={() => setOfflineBannerSec(0)}
              className="text-gold-300 font-bold mr-2"
            >
              تأیید
            </button>
          </div>
        )}

        {/* Toast Notification */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className={`fixed top-24 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-[390px] rounded-xl px-3.5 py-2.5 text-xs font-bold shadow-xl border ${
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

        {/* MAIN SCROLLABLE GAME VIEWPORT */}
        <main ref={mainScrollRef} className="flex-1 overflow-y-auto px-3 pt-3 pb-24">
          {activeTab === 'castle' && (
            <CastleView
              state={state}
              onUpgradeBuilding={handleUpgradeBuilding}
              onOpenBuildingScreen={handleOpenBuildingScreen}
              onInspectRaid={() => setShowRaidModal(true)}
            />
          )}

          {activeTab === 'army' && (
            <div className="space-y-3">
              {/* Sub-navigation inside Army & Economy */}
              <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-obsidian-900 border border-gold-500/25">
                {[
                  { id: 'barracks' as ArmySubTab, label: 'پادگان', icon: Swords },
                  { id: 'armory' as ArmySubTab, label: 'اسلحه', icon: Wrench },
                  { id: 'infirmary' as ArmySubTab, label: 'طبیب‌خانه', icon: HeartPulse },
                  { id: 'market' as ArmySubTab, label: 'بازار', icon: Scale },
                ].map((item) => {
                  const Icon = item.icon;
                  const active = armySubTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setArmySubTab(item.id)}
                      className={`py-2 px-1 rounded-lg text-[11px] font-bold flex flex-col items-center gap-1 ${
                        active
                          ? 'bg-gold-500/25 text-gold-300 border border-gold-400/50'
                          : 'text-parchment'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {armySubTab === 'barracks' && (
                <BarracksModal
                  state={state}
                  onTrainTroop={handleTrainTroop}
                  onSplitSquad={handleSplitSquad}
                  onOpenArmory={() => setArmySubTab('armory')}
                />
              )}
              {armySubTab === 'armory' && (
                <ArmoryModal state={state} onCraftWeapon={handleCraftWeapon} />
              )}
              {armySubTab === 'infirmary' && (
                <InfirmaryModal state={state} onHealTroop={handleHealTroop} />
              )}
              {armySubTab === 'market' && (
                <MarketModal
                  state={state}
                  onTrade={handleTrade}
                  onWatchRewardedAd={handleWatchRewardedAd}
                  onBuyGoldPack={handleBuyGoldPack}
                  busyPayment={busyPayment}
                />
              )}
            </div>
          )}

          {activeTab === 'academy' && (
            <AcademyModal state={state} onStartResearch={handleStartResearch} />
          )}

          {activeTab === 'court' && (
            <CourtModal
              state={state}
              onChooseGovernance={handleChooseGovernance}
              onResolveDilemma={handleResolveDilemma}
            />
          )}

          {activeTab === 'campaign' && (
            <CampaignMap
              state={state}
              onLaunchBattle={handleLaunchBattle}
              onSplitSquad={handleSplitSquad}
            />
          )}
        </main>

        {/* MOBILE-FIRST 5-TAB BOTTOM NAVIGATION */}
        <nav className="fixed bottom-0 z-30 w-full max-w-[430px] bg-obsidian-950/95 backdrop-blur-md border-t border-gold-500/35 px-1.5 py-2 grid grid-cols-5 gap-1">
          {[
            { id: 'castle' as MainTab, label: 'قلعه', icon: Castle },
            { id: 'army' as MainTab, label: 'ارتش و سلاح', icon: Swords },
            { id: 'academy' as MainTab, label: 'دانش‌سرا', icon: BookOpen },
            { id: 'court' as MainTab, label: 'دیوان‌خانه', icon: Crown },
            { id: 'campaign' as MainTab, label: 'نبرد و تاریخ', icon: Flag },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            const hasAlert =
              (tab.id === 'court' && Boolean(state.activeDilemmaId)) ||
              (tab.id === 'castle' && Boolean(state.incomingRaid));
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative py-1.5 px-1 rounded-xl flex flex-col items-center justify-center gap-1 transition-colors ${
                  active
                    ? 'bg-gradient-to-b from-gold-500/25 to-gold-700/15 text-gold-300 border border-gold-400/50'
                    : 'text-parchment hover:text-ivory'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-[10px] font-extrabold leading-none truncate">{tab.label}</span>
                {hasAlert && (
                  <span className="absolute top-1 left-2 w-2 h-2 rounded-full bg-crimson-500" />
                )}
              </button>
            );
          })}
        </nav>

        {/* ANIMATED 10-SECOND BATTLE SIMULATOR OVERLAY */}
        {activeBattleReport && (
          <BattleSimulator
            report={activeBattleReport}
            onClose={() => setActiveBattleReport(null)}
          />
        )}

        {/* INCOMING RAID INSPECTION MODAL */}
        <AnimatePresence>
          {showRaidModal && state.incomingRaid && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
              onClick={() => setShowRaidModal(false)}
            >
              <motion.div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-[390px] persian-panel rounded-2xl p-4 space-y-3 border-crimson-500/70"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-red-300 flex items-center gap-2">
                    <ShieldAlert className="w-5 h-5" />
                    شبیخون نزدیک: {state.incomingRaid.raiderName}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowRaidModal(false)}
                    className="p-1 rounded-lg bg-obsidian-800 text-parchment"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-parchment leading-relaxed">
                  در صورت شکست پادگان دفاعی شهر، منابع محافظت‌نشده غارت شده، سربازان اضافه بر ظرفیت طبیب‌خانه کشته می‌شوند و{' '}
                  <strong className="text-red-300">یک ساختمان غیراز ارگ مرکزی ۱ سطح کاهش می‌یابد!</strong>
                </p>
                <div className="rounded-xl bg-obsidian-950 p-3 space-y-1 text-xs tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-parchment">زمان رسیدن دشمن:</span>
                    <span className="font-bold text-red-300">
                      {formatDuration(state.incomingRaid.remainingSec)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-parchment">قدرت تخمینی مهاجمان:</span>
                    <span className="font-bold text-ivory">
                      {formatPersianNumber(state.incomingRaid.attackPower)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-parchment">پاداش پیروزی:</span>
                    <span className="font-bold text-gold-300">
                      +{state.incomingRaid.rewardGold.toLocaleString('fa-IR')} طلا و غنیمت
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowRaidModal(false);
                      setActiveTab('army');
                      setArmySubTab('barracks');
                    }}
                    className="persian-lapis-btn py-2.5 rounded-xl text-xs font-extrabold"
                  >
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
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* RAID RESULT REPORT MODAL (deferred while Battle Simulator is open) */}
        {state.lastRaidReport && !activeBattleReport && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-[390px] persian-panel rounded-2xl p-4 space-y-3 border-gold-400/60">
              <h3
                className={`text-base font-black ${
                  state.lastRaidReport.victory ? 'text-emerald-300' : 'text-red-300'
                }`}
              >
                {state.lastRaidReport.victory
                  ? `پیروزی در دفاع برابر ${state.lastRaidReport.raiderName}!`
                  : `شکست در برابر شبیخون ${state.lastRaidReport.raiderName}`}
              </h3>
              <div className="text-xs text-parchment space-y-1.5 tabular-nums">
                <div>
                  تلفات پادگان: {state.lastRaidReport.troopsLost.toLocaleString('fa-IR')} نفر (انتقال به طبیب‌خانه:{' '}
                  {state.lastRaidReport.troopsSavedToInfirmary.toLocaleString('fa-IR')})
                </div>
                {state.lastRaidReport.victory && state.lastRaidReport.rewardsEarned && (
                  <div className="text-gold-300 font-bold">
                    غنیمت دریافتی: +{state.lastRaidReport.rewardsEarned.gold?.toLocaleString('fa-IR')} طلا و منابع!
                  </div>
                )}
                {!state.lastRaidReport.victory && state.lastRaidReport.deLeveledBuilding && (
                  <div className="rounded-lg bg-red-950/60 border border-crimson-500/60 p-2 text-red-200 font-bold">
                    تخریب نبرد: {BUILDINGS[state.lastRaidReport.deLeveledBuilding.buildingId].name} ۱ سطح کاهش یافت (سطح جدید:{' '}
                    {state.lastRaidReport.deLeveledBuilding.newLevel.toLocaleString('fa-IR')})!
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

        {/* NEW ERA CORONATION CELEBRATION MODAL */}
        {state.pendingCoronationEra && (
          <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
            <div className="w-full max-w-[390px] persian-panel rounded-2xl p-5 text-center space-y-3 border-gold-400">
              <div className="text-xs font-extrabold text-gold-300">تاج‌گذاری شاهنشاه عصر جدید</div>
              <img
                src={ERAS[state.pendingCoronationEra].kingImage}
                alt={ERAS[state.pendingCoronationEra].kingName}
                className="w-28 h-28 rounded-2xl mx-auto object-cover border-2 border-gold-400 shadow-gold"
              />
              <h2 className="text-lg font-black text-ivory">
                {ERAS[state.pendingCoronationEra].name}
              </h2>
              <div className="text-sm font-bold text-gold-300">
                {ERAS[state.pendingCoronationEra].kingName}
              </div>
              <p className="text-xs text-parchment leading-relaxed">
                «{ERAS[state.pendingCoronationEra].kingQuote}»
              </p>
              <button
                type="button"
                onClick={() => {
                  const next = { ...state, pendingCoronationEra: null };
                  setState(next);
                  saveGameState(next);
                  setActiveTab('court');
                }}
                className="persian-gold-btn w-full py-3 rounded-xl text-sm font-extrabold"
              >
                ورود به دیوان‌خانه و انتخاب سبک حکومت
              </button>
            </div>
          </div>
        )}

        {/* ANTI-TIME-CHEAT FREEZE WARNING MODAL */}
        {state.timeCheatFrozen && (
          <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
            <div className="w-full max-w-[390px] persian-panel rounded-2xl p-5 space-y-3 border-crimson-500">
              <div className="flex items-center gap-2 text-red-300 font-black text-sm">
                <AlertTriangle className="w-6 h-6 shrink-0" />
                <span>هشدار سیستم ضدتقلب زمان (Monotonic Clock)</span>
              </div>
              <p className="text-xs text-ivory/90 leading-relaxed">
                {state.timeCheatReason || 'تغییر غیرمجاز ساعت سیستم شناسایی شد. تایمرها متوقف شدند.'}
              </p>
              <button
                type="button"
                onClick={handleResyncClock}
                className="persian-gold-btn w-full py-2.5 rounded-xl text-xs font-extrabold"
              >
                همگام‌سازی مجدد ساعت و ادامه بازی
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
