import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  Coins,
  Flag,
  Lock,
  Mail,
  Moon,
  Shield,
  Sun,
  Swords,
  X,
} from 'lucide-react';
import { CAMPAIGNS, CampaignStage, EraId, ERAS, TROOP_IDS, TroopId, TROOPS } from '../data/gameConfig';
import { COMMANDERS_BY_ID } from '../data/commandersData';
import {
  computeSquadStats,
  formatPersianNumber,
  GameState,
  getDayNightStatus,
} from '../engine/gameEngine';

interface CampaignMapProps {
  state: GameState;
  onLaunchBattle: (stage: CampaignStage) => void;
  onSplitSquad: (troopId: TroopId, attackCount: number) => void;
}

export const CampaignMap: React.FC<CampaignMapProps> = ({
  state,
  onLaunchBattle,
  onSplitSquad,
}) => {
  const [eraTab, setEraTab] = useState<EraId>(state.era);
  const [selectedStage, setSelectedStage] = useState<CampaignStage | null>(null);
  const [showQuickSplit, setShowQuickSplit] = useState(false);

  const attackStats = computeSquadStats(state, state.attackSquad, false);
  const defenseStats = computeSquadStats(state, state.cityDefense, true);
  const dayNight = getDayNightStatus(state);
  const attackCmd = state.attackCommanderId ? COMMANDERS_BY_ID[state.attackCommanderId] : null;

  const stagesInEra = CAMPAIGNS.filter((c) => c.era === eraTab);

  return (
    <div className="flex flex-col gap-3 pb-4">
      {/* Header + 40-Stage Counter + Tactical RPS Triangle */}
      <div className="persian-panel rounded-2xl p-3.5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-extrabold text-gold-300 flex items-center gap-1.5">
              <Flag className="w-4 h-4" />
              ۴۰ چالش تاریخی امپراتوری پارس (۱۰ نبرد در هر عصر)
            </h2>
            <p className="text-xs text-parchment mt-0.5">
              تضاد تاکتیکی (+۴۰٪): <strong className="text-amber-300">سواره‌نظام &gt; کماندار &gt; پیاده‌نظام &gt; سواره‌نظام</strong>
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-lg bg-obsidian-950 border border-gold-500/35 font-bold flex items-center gap-1">
              {dayNight.phase === 'day' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-300" />
                  <span className="text-amber-200">روز (+۱۰٪ حمله)</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-sky-300" />
                  <span className="text-sky-200">شب (-۱۵٪ حمله مهاجم)</span>
                </>
              )}
            </span>
            <span className="font-extrabold text-gold-300 tabular-nums bg-obsidian-950 px-2.5 py-1 rounded-lg border border-gold-500/35">
              {state.completedCampaignIds.length.toLocaleString('fa-IR')} / ۴۰
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-gold-500/20 text-center tabular-nums">
          <div className="rounded-lg bg-obsidian-950/75 p-2">
            <div className="text-[11px] text-parchment">قدرت حمله گروه</div>
            <div className="text-xs font-extrabold text-red-300 mt-0.5">{formatPersianNumber(attackStats.attack)}</div>
          </div>
          <div className="rounded-lg bg-obsidian-950/75 p-2">
            <div className="text-[11px] text-parchment">قدرت محاصره دیوار</div>
            <div className="text-xs font-extrabold text-amber-300 mt-0.5">{formatPersianNumber(attackStats.siegePower)}</div>
          </div>
          <div className="rounded-lg bg-obsidian-950/75 p-2">
            <div className="text-[11px] text-parchment">سردار حمله فعال</div>
            <div className="text-xs font-extrabold text-gold-300 mt-0.5 truncate">{attackCmd ? attackCmd.name : 'منصوب نشده'}</div>
          </div>
          <div className="rounded-lg bg-obsidian-950/75 p-2">
            <div className="text-[11px] text-parchment">پادگان دفاعی شهر</div>
            <div className="text-xs font-extrabold text-sky-300 mt-0.5">{formatPersianNumber(defenseStats.totalUnits)} نفر</div>
          </div>
        </div>
      </div>

      {/* 4 Era Tabs (10 Stages per Era = 40 Total Challenges) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-xl bg-obsidian-900 border border-gold-500/30">
        {([1, 2, 3, 4] as EraId[]).map((e) => {
          const clearedInEra = CAMPAIGNS.filter((c) => c.era === e && state.completedCampaignIds.includes(c.id)).length;
          return (
            <button
              key={e}
              type="button"
              onClick={() => setEraTab(e)}
              className={`py-2 px-2 rounded-lg text-xs font-extrabold flex flex-col items-center gap-0.5 transition-colors ${
                eraTab === e ? 'bg-gold-500/30 text-gold-300 border border-gold-400/60' : 'text-parchment hover:text-ivory'
              }`}
            >
              <span>عصر {e.toLocaleString('fa-IR')}: {ERAS[e].name.replace('عصر ', '')}</span>
              <span className="text-[10px] tabular-nums opacity-85">
                {clearedInEra.toLocaleString('fa-IR')} / ۱۰ چالش
              </span>
            </button>
          );
        })}
      </div>

      {/* 10 Stages in Selected Era */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {stagesInEra.map((stage) => {
          const globalIdx = stage.order - 1;
          const completed = state.completedCampaignIds.includes(stage.id);
          const prevCompleted = globalIdx === 0 || state.completedCampaignIds.includes(CAMPAIGNS[globalIdx - 1].id);
          const locked = !prevCompleted;
          const siegeSufficient = attackStats.siegePower >= stage.requiredSiegePower;

          return (
            <button
              key={stage.id}
              type="button"
              disabled={locked}
              onClick={() => {
                setShowQuickSplit(false);
                setSelectedStage(stage);
              }}
              className={`w-full text-right persian-panel rounded-2xl p-3.5 transition-colors flex flex-col justify-between gap-2 ${
                locked
                  ? 'opacity-55 cursor-not-allowed'
                  : completed
                    ? 'border-emerald-500/40 hover:border-emerald-400/70'
                    : 'border-gold-400/50 hover:border-gold-300'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-bold text-gold-300 tabular-nums">
                    چالش {stage.order.toLocaleString('fa-IR')} از ۴۰ · {stage.empireName}
                  </div>
                  <h3 className="text-sm font-extrabold text-ivory mt-0.5">{stage.battleTitle}</h3>
                  <div className="text-[11px] text-parchment mt-0.5">
                    دشمن: پیاده {stage.enemyComposition.infantryPct.toLocaleString('fa-IR')}٪ · کماندار{' '}
                    {stage.enemyComposition.archerPct.toLocaleString('fa-IR')}٪ · سواره{' '}
                    {stage.enemyComposition.cavalryPct.toLocaleString('fa-IR')}٪
                  </div>
                </div>
                {locked ? (
                  <Lock className="w-5 h-5 text-parchment shrink-0" />
                ) : completed ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                ) : (
                  <Swords className="w-5 h-5 text-crimson-400 shrink-0" />
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gold-500/15 text-[11px] tabular-nums">
                <span className="text-parchment">
                  دیوار سطح {stage.enemyWallLevel.toLocaleString('fa-IR')} (محاصره:{' '}
                  <strong className={siegeSufficient ? 'text-emerald-300' : 'text-red-300'}>
                    {formatPersianNumber(stage.requiredSiegePower)}
                  </strong>
                  )
                </span>
                <span className="text-gold-300 font-bold flex items-center gap-1">
                  <Coins className="w-3.5 h-3.5" />+{stage.rewards.gold.toLocaleString('fa-IR')} طلا
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Pre-Battle Story & Diplomatic Letters Modal */}
      <AnimatePresence>
        {selectedStage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3"
            onClick={() => setSelectedStage(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl max-h-[90vh] overflow-y-auto persian-panel rounded-2xl p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-gold-300">
                    چالش {selectedStage.order.toLocaleString('fa-IR')} · {selectedStage.empireName}
                  </div>
                  <h3 className="text-base font-black text-ivory">{selectedStage.battleTitle}</h3>
                </div>
                <button type="button" onClick={() => setSelectedStage(null)} className="p-1.5 rounded-lg bg-obsidian-800 text-parchment">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-2.5">
                  <div className="relative h-28 rounded-xl overflow-hidden border border-gold-500/40">
                    <img src="./assets/battle/enemy_wall.png" alt={selectedStage.battleTitle} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950 via-obsidian-950/35 to-transparent" />
                    <div className="absolute bottom-2 right-3 left-3 flex items-center justify-between text-xs">
                      <span className="font-bold text-ivory">
                        باروی {selectedStage.commanderName} (سطح {selectedStage.enemyWallLevel.toLocaleString('fa-IR')})
                      </span>
                      <span className="font-bold text-red-300 tabular-nums">
                        دفاع: {formatPersianNumber(selectedStage.enemyPower.defense)}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-ivory/90 leading-relaxed">{selectedStage.historicalContext}</p>

                  <div className="rounded-xl bg-obsidian-950/85 border border-gold-500/35 p-2.5 space-y-1">
                    <div className="text-[11px] font-extrabold text-gold-300 flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5" /> نامه دربار ایران:
                    </div>
                    <p className="text-xs text-ivory/90 leading-relaxed">«{selectedStage.persianLetter}»</p>
                  </div>

                  <div className="rounded-xl bg-red-950/30 border border-crimson-500/40 p-2.5 space-y-1">
                    <div className="text-[11px] font-extrabold text-red-300 flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5" /> پاسخ {selectedStage.commanderName}:
                    </div>
                    <p className="text-xs text-red-100/90 leading-relaxed">«{selectedStage.enemyLetter}»</p>
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-2.5">
                  <div className="space-y-2.5">
                    <div className="rounded-xl bg-obsidian-950/85 border border-gold-500/30 p-3 text-xs space-y-1">
                      <div className="font-extrabold text-gold-300">ترکیب ارتش دشمن (تضاد +۴۰٪):</div>
                      <div className="text-parchment tabular-nums">
                        پیاده: {selectedStage.enemyComposition.infantryPct.toLocaleString('fa-IR')}٪ · کماندار:{' '}
                        {selectedStage.enemyComposition.archerPct.toLocaleString('fa-IR')}٪ · سواره:{' '}
                        {selectedStage.enemyComposition.cavalryPct.toLocaleString('fa-IR')}٪
                      </div>
                    </div>

                    {attackStats.siegePower < selectedStage.requiredSiegePower ? (
                      <div className="rounded-xl bg-crimson-600/20 border border-crimson-500/60 p-3 flex items-start gap-2 text-xs">
                        <AlertTriangle className="w-5 h-5 text-crimson-400 shrink-0 mt-0.5" />
                        <div className="space-y-1">
                          <div className="font-extrabold text-red-200">هشدار محاصره: دیوار سالم می‌ماند (+۵۰٪ دفاع دشمن!)</div>
                          <div className="text-red-200/85 tabular-nums">
                            محاصره شما: {formatPersianNumber(attackStats.siegePower)} / لازم: {formatPersianNumber(selectedStage.requiredSiegePower)}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-xl bg-emerald-950/40 border border-emerald-500/45 p-3 text-xs text-emerald-300 font-bold flex items-center gap-2">
                        <Shield className="w-4 h-4 shrink-0" /> قدرت محاصره کافی است و دیوار دشمن شکسته خواهد شد!
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => setShowQuickSplit((v) => !v)}
                      className="w-full py-2 px-3 rounded-xl bg-obsidian-900 border border-gold-500/30 text-xs font-bold text-gold-300 flex items-center justify-between"
                    >
                      <span>تنظیم سریع گروه حمله ({formatPersianNumber(attackStats.totalUnits)} نفر)</span>
                      <span>{showQuickSplit ? 'بستن' : 'تغییر ترکیب'}</span>
                    </button>

                    {showQuickSplit && (
                      <div className="rounded-xl bg-obsidian-950/90 border border-slate-700/60 p-2.5 space-y-2 max-h-36 overflow-y-auto">
                        {TROOP_IDS.filter((id) => (state.attackSquad[id] || 0) + (state.cityDefense[id] || 0) > 0).map((id) => {
                          const atk = state.attackSquad[id] || 0;
                          const total = atk + (state.cityDefense[id] || 0);
                          return (
                            <div key={id} className="space-y-0.5">
                              <div className="flex justify-between text-[11px] tabular-nums">
                                <span className="font-bold text-ivory">{TROOPS[id].name}</span>
                                <span className="text-gold-300">حمله: {atk.toLocaleString('fa-IR')} / {total.toLocaleString('fa-IR')}</span>
                              </div>
                              <input
                                type="range"
                                min={0}
                                max={total}
                                value={atk}
                                onChange={(e) => onSplitSquad(id, parseInt(e.target.value, 10))}
                                className="w-full accent-[#D4AF37]"
                              />
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={attackStats.totalUnits <= 0}
                    onClick={() => {
                      const stage = selectedStage;
                      setSelectedStage(null);
                      onLaunchBattle(stage);
                    }}
                    className="persian-crimson-btn w-full py-3 rounded-xl text-sm font-black flex items-center justify-center gap-2 disabled:opacity-45"
                  >
                    <Swords className="w-4 h-4" />
                    <span>{attackStats.totalUnits <= 0 ? 'ابتدا نیرو به گروه حمله اختصاص دهید' : 'آغاز نبرد حماسی (۱۰ ثانیه)'}</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
