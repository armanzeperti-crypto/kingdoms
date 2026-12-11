import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  ArrowUpCircle,
  CheckCircle2,
  Clock,
  Crown,
  ExternalLink,
  Hammer,
  Lock,
  Shield,
  Sparkles,
  Swords,
  X,
} from 'lucide-react';
import {
  BuildingId,
  BUILDINGS,
  ERAS,
  getBuildingArtwork,
  getBuildingUpgradeCost,
  getBuildingUpgradeTimeSec,
  getCitadelPrerequisites,
  getEraForCitadelLevel,
  INNER_BUILDING_IDS,
  OUTER_BUILDING_IDS,
  RESOURCE_META,
  ResourceKey,
  SEASONS,
} from '../data/gameConfig';
import {
  canAfford,
  formatDuration,
  formatPersianNumber,
  GameState,
  getCurrentSeason,
  getLootProtectionPercent,
} from '../engine/gameEngine';

interface CastleViewProps {
  state: GameState;
  onUpgradeBuilding: (id: BuildingId) => void;
  onOpenBuildingScreen: (id: BuildingId) => void;
  onInspectRaid: () => void;
}

const SHORTCUT_BUILDINGS: Partial<Record<BuildingId, string>> = {
  academy: 'ورود به دانش‌سرا',
  armory: 'ورود به اسلحه‌سازی',
  market: 'ورود به بازار بزرگ',
  court: 'ورود به دیوان‌خانه',
  infirmary: 'ورود به طبیب‌خانه',
  infantry_barracks: 'آموزش و مدیریت ارتش',
  archery_range: 'آموزش و مدیریت ارتش',
  stables: 'آموزش و مدیریت ارتش',
  siege_workshop: 'آموزش و مدیریت ارتش',
};

export const CastleView: React.FC<CastleViewProps> = ({
  state,
  onUpgradeBuilding,
  onOpenBuildingScreen,
  onInspectRaid,
}) => {
  const [zone, setZone] = useState<'inner' | 'outer'>('inner');
  const [selectedBuilding, setSelectedBuilding] = useState<BuildingId | null>(null);

  const era = ERAS[state.era];
  const season = SEASONS[getCurrentSeason(state)];
  const activeIds = zone === 'inner' ? INNER_BUILDING_IDS : OUTER_BUILDING_IDS;
  const protection = getLootProtectionPercent(state);

  const selectedDef = selectedBuilding ? BUILDINGS[selectedBuilding] : null;
  const selectedLv = selectedBuilding ? state.buildings[selectedBuilding] || 0 : 0;
  const nextLv = selectedLv + 1;
  const isMaxLevel = selectedDef ? selectedLv >= selectedDef.maxLevel : false;
  const nextCost =
    selectedBuilding && !isMaxLevel
      ? getBuildingUpgradeCost(selectedBuilding, nextLv, season.modifiers.buildCostMult)
      : null;
  const buildSpeedMult =
    (1 + state.buildings.citadel * 0.02) * season.modifiers.miningAndBuildSpeedMult;
  const nextTimeSec =
    selectedBuilding && !isMaxLevel
      ? getBuildingUpgradeTimeSec(selectedBuilding, nextLv, buildSpeedMult)
      : 0;

  const citadelPrereqs =
    selectedBuilding === 'citadel' && !isMaxLevel ? getCitadelPrerequisites(nextLv) : [];
  const nextCitadelEra =
    selectedBuilding === 'citadel' && !isMaxLevel ? getEraForCitadelLevel(nextLv) : state.era;
  const triggersEraChange =
    selectedBuilding === 'citadel' && !isMaxLevel && nextCitadelEra > state.era;

  const meetsAllPrereqs =
    selectedBuilding && selectedDef
      ? state.buildings.citadel >= selectedDef.unlockCitadelLevel &&
        (selectedBuilding === 'citadel' || nextLv <= state.buildings.citadel) &&
        citadelPrereqs.every((r) => (state.buildings[r.buildingId] || 0) >= r.level)
      : false;

  const affordable = nextCost ? canAfford(state.resources, nextCost) : false;

  return (
    <div className="flex flex-col gap-3 pb-4">
      {/* Incoming Raid Warning Banner */}
      {state.incomingRaid && (
        <motion.button
          type="button"
          onClick={onInspectRaid}
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full rounded-xl border border-crimson-500/70 bg-gradient-to-l from-crimson-600/35 via-obsidian-850 to-crimson-600/25 px-3.5 py-2.5 text-right shadow-lg flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-crimson-500/25 border border-crimson-400/50 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5 text-crimson-400" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-red-200 truncate">
                هشدار شبیخون: {state.incomingRaid.raiderName}
              </div>
              <div className="text-xs text-red-300/90 tabular-nums">
                حمله تا {formatDuration(state.incomingRaid.remainingSec)} دیگر · پادگان دفاعی را آماده کنید
              </div>
            </div>
          </div>
          <span className="text-xs font-bold text-gold-300 shrink-0">بررسی</span>
        </motion.button>
      )}

      {/* Active Construction Progress Bar */}
      {state.buildQueue && (
        <div className="persian-panel rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <Hammer className="w-4 h-4 text-gold-400 shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-bold text-ivory truncate">
                  ارتقای {BUILDINGS[state.buildQueue.buildingId].name} به سطح{' '}
                  {state.buildQueue.targetLevel.toLocaleString('fa-IR')}
                </span>
                <span className="text-gold-300 font-bold tabular-nums mr-2">
                  {formatDuration(state.buildQueue.remainingSec)}
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-obsidian-950 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-l from-gold-300 to-gold-600 rounded-full transition-[width] duration-300"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(
                        4,
                        ((state.buildQueue.totalSec - state.buildQueue.remainingSec) /
                          Math.max(1, state.buildQueue.totalSec)) *
                          100
                      )
                    )}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Zone Switcher (Inner 13 Fixed Slots vs Outer 8 Fixed Slots) */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-obsidian-900/90 border border-gold-500/25">
        <button
          type="button"
          onClick={() => setZone('inner')}
          className={`py-2 px-3 rounded-lg text-xs font-bold transition-colors ${
            zone === 'inner'
              ? 'bg-gradient-to-b from-gold-500/30 to-gold-700/25 text-gold-300 border border-gold-400/50'
              : 'text-parchment hover:text-ivory'
          }`}
        >
          درون قلعه (۱۳ بنا)
        </button>
        <button
          type="button"
          onClick={() => setZone('outer')}
          className={`py-2 px-3 rounded-lg text-xs font-bold transition-colors ${
            zone === 'outer'
              ? 'bg-gradient-to-b from-gold-500/30 to-gold-700/25 text-gold-300 border border-gold-400/50'
              : 'text-parchment hover:text-ivory'
          }`}
        >
          حومه و معادن (۸ منبع)
        </button>
      </div>

      {/* Scenic Fixed-Slot Castle Map Canvas */}
      <div className="relative rounded-2xl overflow-hidden border border-gold-500/35 shadow-panel bg-obsidian-900">
        {/* Terrain Background + Era & Season Atmospheric Sync */}
        <div className="absolute inset-0 pointer-events-none">
          <img
            src="./assets/battle/castle_terrain.png"
            alt="نقشه قلمرو پارس"
            className="w-full h-full object-cover opacity-50"
          />
          <div className="absolute inset-0" style={{ background: era.environmentTint }} />
          <div className="absolute inset-0" style={{ background: season.skyOverlay }} />
          <div className="absolute inset-0 bg-gradient-to-b from-obsidian-950/65 via-transparent to-obsidian-950/85" />
        </div>

        {/* Map Header Bar */}
        <div className="relative z-10 px-3.5 pt-3 pb-2 flex items-center justify-between border-b border-gold-500/20 bg-obsidian-950/45 backdrop-blur-sm">
          <div>
            <h2 className="text-sm font-extrabold text-gold-300">
              {zone === 'inner' ? `ارگ شاهنشاهی · ${era.name}` : 'مزارع، دامداری و معادن حومه'}
            </h2>
            <p className="text-xs text-parchment">
              {zone === 'inner'
                ? `محافظت ضدغارت: منابع ${protection.resourcesPct.toLocaleString('fa-IR')}٪ · غذا ${protection.foodPct.toLocaleString('fa-IR')}٪`
                : 'مزارع و شکارگاه سقف تأمین ارتش را تعیین می‌کنند'}
            </p>
          </div>
          <div className="text-left">
            <div className="text-xs font-bold text-ivory tabular-nums">
              ارگ سطح {state.buildings.citadel.toLocaleString('fa-IR')} / ۴۰
            </div>
            <div className="text-[11px] text-parchment">دیوار سطح {state.buildings.wall.toLocaleString('fa-IR')}</div>
          </div>
        </div>

        {/* Fixed Slots Visual Grid with Actual Generated Building Artwork */}
        <div className="relative z-10 p-3">
          {zone === 'inner' ? (
            <div className="flex flex-col gap-3">
              {/* Featured Row: Citadel Centerpiece flanked by Court & Academy */}
              <div className="grid grid-cols-3 gap-2 items-end">
                {(['court', 'citadel', 'academy'] as BuildingId[]).map((id) => {
                  const isCitadel = id === 'citadel';
                  const lv = state.buildings[id];
                  const isUpgrading = state.buildQueue?.buildingId === id;
                  return (
                    <motion.button
                      key={id}
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => setSelectedBuilding(id)}
                      className={`group relative rounded-xl p-1.5 flex flex-col items-center text-center transition-colors ${
                        isCitadel
                          ? 'bg-gradient-to-b from-gold-500/25 to-obsidian-950/90 border border-gold-400/70 shadow-gold -mt-1'
                          : 'bg-obsidian-950/75 border border-gold-500/25 hover:border-gold-400/55'
                      }`}
                    >
                      <div
                        className={`relative w-full aspect-square rounded-lg overflow-hidden bg-obsidian-900 ${
                          isUpgrading ? 'ring-2 ring-gold-400' : ''
                        }`}
                      >
                        <img
                          src={getBuildingArtwork(id, state.era)}
                          alt={BUILDINGS[id].name}
                          className="w-full h-full object-cover drop-shadow-[0_6px_12px_rgba(0,0,0,0.85)]"
                        />
                        <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-obsidian-950/90 border border-gold-500/50 text-[11px] font-extrabold text-gold-300 tabular-nums">
                          {lv.toLocaleString('fa-IR')}
                        </span>
                        {isUpgrading && (
                          <span className="absolute top-1 right-1 p-1 rounded bg-gold-500/90 text-obsidian-950">
                            <Hammer className="w-3 h-3" />
                          </span>
                        )}
                      </div>
                      <span
                        className={`mt-1.5 text-xs font-bold leading-tight truncate w-full ${
                          isCitadel ? 'text-gold-300' : 'text-ivory'
                        }`}
                      >
                        {BUILDINGS[id].name}
                      </span>
                    </motion.button>
                  );
                })}
              </div>

              {/* Remaining Inner Fixed Slots (9 buildings + Wall full-width fortress base) */}
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    'warehouse',
                    'granary',
                    'market',
                    'armory',
                    'infirmary',
                    'infantry_barracks',
                    'archery_range',
                    'stables',
                    'siege_workshop',
                  ] as BuildingId[]
                ).map((id) => {
                  const lv = state.buildings[id];
                  const isUpgrading = state.buildQueue?.buildingId === id;
                  return (
                    <motion.button
                      key={id}
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => setSelectedBuilding(id)}
                      className="relative rounded-xl p-1.5 bg-obsidian-950/75 border border-gold-500/25 hover:border-gold-400/55 flex flex-col items-center text-center transition-colors"
                    >
                      <div
                        className={`relative w-full aspect-square rounded-lg overflow-hidden bg-obsidian-900 ${
                          isUpgrading ? 'ring-2 ring-gold-400' : ''
                        }`}
                      >
                        <img
                          src={getBuildingArtwork(id, state.era)}
                          alt={BUILDINGS[id].name}
                          className="w-full h-full object-cover drop-shadow-[0_6px_10px_rgba(0,0,0,0.8)]"
                        />
                        <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-obsidian-950/90 border border-gold-500/45 text-[11px] font-extrabold text-gold-300 tabular-nums">
                          {lv.toLocaleString('fa-IR')}
                        </span>
                        {isUpgrading && (
                          <span className="absolute top-1 right-1 p-1 rounded bg-gold-500/90 text-obsidian-950">
                            <Hammer className="w-3 h-3" />
                          </span>
                        )}
                      </div>
                      <span className="mt-1.5 text-[11px] font-bold text-ivory leading-tight text-center min-h-[28px] flex items-center justify-center">
                        {BUILDINGS[id].name}
                      </span>
                    </motion.button>
                  );
                })}
              </div>

              {/* Defensive Wall Rampart Base (Era-synced artwork) */}
              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedBuilding('wall')}
                className={`relative rounded-xl p-2 bg-obsidian-950/85 border flex items-center gap-3 text-right ${
                  state.buildQueue?.buildingId === 'wall'
                    ? 'border-gold-400 ring-1 ring-gold-400'
                    : 'border-gold-500/35 hover:border-gold-400/60'
                }`}
              >
                <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 border border-gold-500/35 bg-obsidian-900">
                  <img
                    src={getBuildingArtwork('wall', state.era)}
                    alt="دیوار دفاعی"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-extrabold text-gold-300">دیوار دفاعی قلعه</span>
                    <span className="text-xs font-bold text-ivory bg-obsidian-800 px-2 py-0.5 rounded border border-gold-500/30 tabular-nums">
                      سطح {state.buildings.wall.toLocaleString('fa-IR')}
                    </span>
                  </div>
                  <p className="text-xs text-parchment mt-1 truncate">
                    +{(state.buildings.wall * 2).toLocaleString('fa-IR')}٪ دفاع پادگان شهر · هماهنگ با معماری {era.name}
                  </p>
                </div>
              </motion.button>
            </div>
          ) : (
            /* Outer 8 Fixed Slots (4 Food + 4 Resource/Mining) */
            <div className="flex flex-col gap-3">
              <div className="text-xs font-bold text-emerald-300 px-1">
                اسلات‌های آذوقه و سقف ارتش (۴ اسلات ثابت)
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {activeIds.slice(0, 4).map((id) => {
                  const def = BUILDINGS[id];
                  const lv = state.buildings[id];
                  const locked = state.buildings.citadel < def.unlockCitadelLevel;
                  const isUpgrading = state.buildQueue?.buildingId === id;
                  return (
                    <motion.button
                      key={id}
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setSelectedBuilding(id)}
                      className={`rounded-xl p-2 bg-obsidian-950/80 border flex items-center gap-2.5 text-right ${
                        isUpgrading
                          ? 'border-gold-400 ring-1 ring-gold-400'
                          : 'border-emerald-500/30 hover:border-emerald-400/60'
                      }`}
                    >
                      <div className="relative w-14 h-14 rounded-lg overflow-hidden shrink-0 bg-obsidian-900">
                        <img
                          src={def.image}
                          alt={def.name}
                          className={`w-full h-full object-cover ${locked ? 'grayscale opacity-50' : ''}`}
                        />
                        <span className="absolute bottom-0.5 left-0.5 px-1.5 rounded bg-obsidian-950/90 text-[11px] font-bold text-emerald-300 tabular-nums">
                          {locked ? 'قفل' : lv.toLocaleString('fa-IR')}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-ivory leading-snug">{def.name}</div>
                        <div className="text-[11px] text-emerald-300/90 mt-0.5 tabular-nums">
                          {locked
                            ? `ارگ سطح ${def.unlockCitadelLevel.toLocaleString('fa-IR')}`
                            : `+${Math.round((def.foodSupplyPerLevel || 40) * Math.max(1, lv)).toLocaleString('fa-IR')} سقف ارتش`}
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              <div className="text-xs font-bold text-gold-300 px-1 pt-1">
                اسلات‌های معدن و ضرابخانه (۴ اسلات ثابت)
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {activeIds.slice(4, 8).map((id) => {
                  const def = BUILDINGS[id];
                  const lv = state.buildings[id];
                  const locked = state.buildings.citadel < def.unlockCitadelLevel;
                  const isUpgrading = state.buildQueue?.buildingId === id;
                  return (
                    <motion.button
                      key={id}
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setSelectedBuilding(id)}
                      className={`rounded-xl p-2 bg-obsidian-950/80 border flex items-center gap-2.5 text-right ${
                        isUpgrading
                          ? 'border-gold-400 ring-1 ring-gold-400'
                          : id === 'gold_mint'
                            ? 'border-gold-400/50'
                            : 'border-gold-500/25 hover:border-gold-400/55'
                      }`}
                    >
                      <div className="relative w-14 h-14 rounded-lg overflow-hidden shrink-0 bg-obsidian-900">
                        <img
                          src={def.image}
                          alt={def.name}
                          className={`w-full h-full object-cover ${locked ? 'grayscale opacity-50' : ''}`}
                        />
                        <span className="absolute bottom-0.5 left-0.5 px-1.5 rounded bg-obsidian-950/90 text-[11px] font-bold text-gold-300 tabular-nums">
                          {locked ? 'قفل' : lv.toLocaleString('fa-IR')}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-ivory leading-snug">{def.name}</div>
                        <div className="text-[11px] text-parchment mt-0.5">
                          {locked
                            ? 'عصر ۲ (ارگ ۱۱)'
                            : def.produces
                              ? `تولید ${RESOURCE_META[def.produces].name}`
                              : ''}
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Building Inspection & Upgrade Modal (with Citadel Era Preview) */}
      <AnimatePresence>
        {selectedBuilding && selectedDef && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end justify-center p-3"
            onClick={() => setSelectedBuilding(null)}
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[410px] max-h-[85vh] overflow-y-auto persian-panel rounded-2xl p-4 flex flex-col gap-3.5"
            >
              {/* Header */}
              <div className="flex items-start gap-3">
                <div className="w-20 h-20 rounded-xl overflow-hidden border border-gold-400/50 bg-obsidian-900 shrink-0 shadow-gold-sm">
                  <img
                    src={getBuildingArtwork(selectedBuilding, state.era)}
                    alt={selectedDef.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-extrabold text-gold-300 truncate">{selectedDef.name}</h3>
                    <button
                      type="button"
                      onClick={() => setSelectedBuilding(null)}
                      className="p-1 rounded-lg bg-obsidian-800 text-parchment hover:text-ivory"
                      aria-label="بستن"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="text-xs font-bold text-ivory mt-0.5 tabular-nums">
                    سطح فعلی: {selectedLv.toLocaleString('fa-IR')} از {selectedDef.maxLevel.toLocaleString('fa-IR')}
                  </div>
                  <p className="text-xs text-parchment mt-1 leading-relaxed">{selectedDef.description}</p>
                </div>
              </div>

              {/* Permanent Passive Buff */}
              <div className="rounded-xl bg-obsidian-900/90 border border-gold-500/25 p-3 flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-gold-400 shrink-0 mt-0.5" />
                <div className="text-xs text-ivory leading-relaxed">
                  <span className="font-bold text-gold-300">مزیت دائمی هر سطح: </span>
                  {selectedDef.passiveBuffLabel}
                </div>
              </div>

              {/* Shortcut to Building Screen if applicable */}
              {SHORTCUT_BUILDINGS[selectedBuilding] && selectedLv > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const target = selectedBuilding;
                    setSelectedBuilding(null);
                    onOpenBuildingScreen(target);
                  }}
                  className="persian-lapis-btn w-full py-2.5 px-4 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>{SHORTCUT_BUILDINGS[selectedBuilding]}</span>
                </button>
              )}

              {/* Citadel Era Advancement Preview */}
              {triggersEraChange && (
                <div className="rounded-xl border border-gold-400/65 bg-gradient-to-l from-gold-600/20 via-obsidian-900 to-lapis-600/20 p-3 flex flex-col gap-2.5">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-gold-300">
                    <Crown className="w-4 h-4" />
                    <span>پیش‌نمایش ارتقا به عصر جدید: {ERAS[nextCitadelEra].name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <img
                      src={ERAS[nextCitadelEra].kingImage}
                      alt={ERAS[nextCitadelEra].kingName}
                      className="w-14 h-14 rounded-lg object-cover border border-gold-400/60 shrink-0"
                    />
                    <div className="text-xs">
                      <div className="font-bold text-ivory">تاج‌گذاری: {ERAS[nextCitadelEra].kingName}</div>
                      <div className="text-parchment">{ERAS[nextCitadelEra].kingTitle}</div>
                    </div>
                  </div>
                  <ul className="space-y-1 text-xs text-ivory/90 list-disc list-inside">
                    {ERAS[nextCitadelEra].unlockSummary.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Prerequisites (for Citadel or Locked buildings) */}
              {!isMaxLevel && (citadelPrereqs.length > 0 || selectedLv + 1 > state.buildings.citadel) && (
                <div className="rounded-xl bg-obsidian-900/75 border border-slate-700/60 p-3 space-y-1.5">
                  <div className="text-xs font-bold text-parchment">پیش‌نیازهای ارتقا به سطح {nextLv.toLocaleString('fa-IR')}:</div>
                  {selectedBuilding !== 'citadel' && nextLv > state.buildings.citadel && (
                    <div className="flex items-center justify-between text-xs text-red-300">
                      <span className="flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5" /> ارگ مرکزی سطح {nextLv.toLocaleString('fa-IR')}
                      </span>
                      <span className="tabular-nums">فعلی: {state.buildings.citadel.toLocaleString('fa-IR')}</span>
                    </div>
                  )}
                  {citadelPrereqs.map((req) => {
                    const ok = (state.buildings[req.buildingId] || 0) >= req.level;
                    return (
                      <div
                        key={req.buildingId}
                        className={`flex items-center justify-between text-xs ${
                          ok ? 'text-emerald-300' : 'text-red-300'
                        }`}
                      >
                        <span className="flex items-center gap-1.5">
                          {ok ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                          {BUILDINGS[req.buildingId].name} سطح {req.level.toLocaleString('fa-IR')}
                        </span>
                        <span className="tabular-nums">
                          فعلی: {(state.buildings[req.buildingId] || 0).toLocaleString('fa-IR')}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Upgrade Costs & Action */}
              {!isMaxLevel && nextCost ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    {(['food', 'wood', 'stone', 'iron', 'gold'] as ResourceKey[])
                      .filter((k) => nextCost[k] > 0)
                      .map((k) => {
                        const hasEnough = state.resources[k] >= nextCost[k];
                        return (
                          <div
                            key={k}
                            className={`rounded-lg px-2.5 py-1.5 border flex items-center justify-between text-xs ${
                              hasEnough
                                ? 'bg-obsidian-900 border-slate-700/60 text-ivory'
                                : 'bg-red-950/35 border-red-500/40 text-red-300'
                            }`}
                          >
                            <span style={{ color: RESOURCE_META[k].color }}>{RESOURCE_META[k].name}</span>
                            <span className="font-bold tabular-nums">{formatPersianNumber(nextCost[k])}</span>
                          </div>
                        );
                      })}
                  </div>

                  <div className="flex items-center justify-between text-xs text-parchment px-1">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-gold-400" />
                      مدت ساخت:
                    </span>
                    <span className="font-bold text-ivory tabular-nums">{formatDuration(nextTimeSec)}</span>
                  </div>

                  <button
                    type="button"
                    disabled={!meetsAllPrereqs || !affordable || Boolean(state.buildQueue)}
                    onClick={() => {
                      onUpgradeBuilding(selectedBuilding);
                      setSelectedBuilding(null);
                    }}
                    className="persian-gold-btn w-full py-3 px-4 rounded-xl text-sm font-extrabold flex items-center justify-center gap-2"
                  >
                    <ArrowUpCircle className="w-4 h-4" />
                    <span>
                      {state.buildQueue
                        ? 'صف ساخت مشغول است'
                        : selectedLv === 0
                          ? `احداث ${selectedDef.name}`
                          : `ارتقا به سطح ${nextLv.toLocaleString('fa-IR')}`}
                    </span>
                  </button>
                </div>
              ) : (
                <div className="rounded-xl bg-emerald-950/35 border border-emerald-500/40 p-3 text-center text-xs font-bold text-emerald-300 flex items-center justify-center gap-2">
                  <Shield className="w-4 h-4" />
                  این بنا به حداکثر سطح شاهنشاهی (۴۰) رسیده است!
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Keep Swords icon referenced if needed for future raid badge
export const _CastleIcons = { Swords };
