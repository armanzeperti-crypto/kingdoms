import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  Coins,
  Flag,
  Lock,
  Mail,
  Shield,
  Swords,
  X,
} from 'lucide-react';
import { CAMPAIGNS, CampaignStage, ERAS, TROOP_IDS, TroopId, TROOPS } from '../data/gameConfig';
import { computeSquadStats, formatPersianNumber, GameState } from '../engine/gameEngine';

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
  const [selectedStage, setSelectedStage] = useState<CampaignStage | null>(null);
  const [showQuickSplit, setShowQuickSplit] = useState(false);

  const attackStats = computeSquadStats(state, state.attackSquad, false);
  const defenseStats = computeSquadStats(state, state.cityDefense, true);

  return (
    <div className="flex flex-col gap-3 pb-4">
      {/* Campaign Banner Header */}
      <div className="persian-panel rounded-2xl p-3.5 relative overflow-hidden">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-extrabold text-gold-300 flex items-center gap-1.5">
              <Flag className="w-4 h-4" />
              کارزارهای تاریخی امپراتوری پارس
            </h2>
            <p className="text-xs text-parchment mt-0.5">
              از نبرد با آشور تا یونان، لژیون‌های روم و ائتلاف بیزانس و هپتالیان
            </p>
          </div>
          <span className="text-xs font-extrabold text-gold-300 tabular-nums bg-obsidian-950 px-2.5 py-1 rounded-lg border border-gold-500/35">
            {state.completedCampaignIds.length.toLocaleString('fa-IR')} / {CAMPAIGNS.length.toLocaleString('fa-IR')}
          </span>
        </div>

        {/* Squad Readiness Summary */}
        <div className="grid grid-cols-3 gap-2 mt-3 pt-2.5 border-t border-gold-500/20 text-center tabular-nums">
          <div className="rounded-lg bg-obsidian-950/75 p-2">
            <div className="text-[11px] text-parchment">قدرت حمله</div>
            <div className="text-xs font-extrabold text-red-300 mt-0.5">
              {formatPersianNumber(attackStats.attack)}
            </div>
          </div>
          <div className="rounded-lg bg-obsidian-950/75 p-2">
            <div className="text-[11px] text-parchment">قدرت محاصره</div>
            <div className="text-xs font-extrabold text-amber-300 mt-0.5">
              {formatPersianNumber(attackStats.siegePower)}
            </div>
          </div>
          <div className="rounded-lg bg-obsidian-950/75 p-2">
            <div className="text-[11px] text-parchment">مدافع شهر</div>
            <div className="text-xs font-extrabold text-sky-300 mt-0.5">
              {formatPersianNumber(defenseStats.totalUnits)} نفر
            </div>
          </div>
        </div>
      </div>

      {/* Campaign Stages List */}
      <div className="space-y-2.5">
        {CAMPAIGNS.map((stage, idx) => {
          const completed = state.completedCampaignIds.includes(stage.id);
          const prevCompleted = idx === 0 || state.completedCampaignIds.includes(CAMPAIGNS[idx - 1].id);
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
              className={`w-full text-right persian-panel rounded-2xl p-3.5 transition-colors flex flex-col gap-2 ${
                locked
                  ? 'opacity-55 cursor-not-allowed'
                  : completed
                    ? 'border-emerald-500/40 hover:border-emerald-400/70'
                    : 'border-gold-400/50 hover:border-gold-300'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-bold text-gold-300">
                    {ERAS[stage.era].name} · {stage.empireName}
                  </div>
                  <h3 className="text-sm font-extrabold text-ivory mt-0.5">{stage.battleTitle}</h3>
                  <div className="text-[11px] text-parchment mt-0.5">
                    فرمانده دشمن: {stage.commanderName} ({stage.commanderTitle})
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
                  دیوار دشمن سطح {stage.enemyWallLevel.toLocaleString('fa-IR')} (محاصره لازم:{' '}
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

      {/* Pre-Battle Story, Diplomatic Letters & Tactical Split Modal */}
      <AnimatePresence>
        {selectedStage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end justify-center p-3"
            onClick={() => setSelectedStage(null)}
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[410px] max-h-[88vh] overflow-y-auto persian-panel rounded-2xl p-4 space-y-3.5"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-gold-300">{selectedStage.empireName}</div>
                  <h3 className="text-base font-black text-ivory mt-0.5">
                    {selectedStage.battleTitle}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedStage(null)}
                  className="p-1.5 rounded-lg bg-obsidian-800 text-parchment"
                  aria-label="بستن"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Enemy Wall Visual Preview */}
              <div className="relative h-28 rounded-xl overflow-hidden border border-gold-500/40">
                <img
                  src="./assets/battle/enemy_wall.png"
                  alt={selectedStage.battleTitle}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950 via-obsidian-950/35 to-transparent" />
                <div className="absolute bottom-2 right-3 left-3 flex items-center justify-between text-xs">
                  <span className="font-bold text-ivory">
                    باروی {selectedStage.commanderName} (سطح {selectedStage.enemyWallLevel.toLocaleString('fa-IR')})
                  </span>
                  <span className="font-bold text-red-300 tabular-nums">
                    دفاع پایه: {formatPersianNumber(selectedStage.enemyPower.defense)}
                  </span>
                </div>
              </div>

              {/* Historical Background */}
              <p className="text-xs text-ivory/90 leading-relaxed">{selectedStage.historicalContext}</p>

              {/* Historical Diplomatic Letters */}
              <div className="space-y-2">
                <div className="rounded-xl bg-obsidian-950/85 border border-gold-500/35 p-3 space-y-1">
                  <div className="text-[11px] font-extrabold text-gold-300 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5" />
                    نامه دربار شاهنشاهی پارس:
                  </div>
                  <p className="text-xs text-ivory/90 leading-relaxed">«{selectedStage.persianLetter}»</p>
                </div>

                <div className="rounded-xl bg-red-950/30 border border-crimson-500/40 p-3 space-y-1">
                  <div className="text-[11px] font-extrabold text-red-300 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5" />
                    پاسخ تهدیدآمیز {selectedStage.commanderName}:
                  </div>
                  <p className="text-xs text-red-100/90 leading-relaxed">«{selectedStage.enemyLetter}»</p>
                </div>
              </div>

              {/* Siege Rule Warning Box */}
              {attackStats.siegePower < selectedStage.requiredSiegePower ? (
                <div className="rounded-xl bg-crimson-600/20 border border-crimson-500/60 p-3 flex items-start gap-2.5 text-xs">
                  <AlertTriangle className="w-5 h-5 text-crimson-400 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <div className="font-extrabold text-red-200">
                      هشدار قاعده محاصره: دیوار دشمن سالم می‌ماند (+۵۰٪ دفاع دشمن!)
                    </div>
                    <div className="text-red-200/85 tabular-nums">
                      قدرت محاصره گروه حمله شما ({formatPersianNumber(attackStats.siegePower)}) کمتر از حداقل لازم (
                      {formatPersianNumber(selectedStage.requiredSiegePower)}) است. دژکوب، منجنیق یا فیل جنگی بیشتری به گروه حمله اضافه کنید.
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl bg-emerald-950/40 border border-emerald-500/45 p-3 text-xs text-emerald-300 font-bold flex items-center gap-2">
                  <Shield className="w-4 h-4 shrink-0" />
                  قدرت محاصره کافی است! دیوار دشمن در نبرد شکسته خواهد شد.
                </div>
              )}

              {/* Quick Tactical Army Split Toggle */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setShowQuickSplit((v) => !v)}
                  className="w-full py-2 px-3 rounded-xl bg-obsidian-900 border border-gold-500/30 text-xs font-bold text-gold-300 flex items-center justify-between"
                >
                  <span>تنظیم سریع گروه حمله ({formatPersianNumber(attackStats.totalUnits)} نفر)</span>
                  <span>{showQuickSplit ? 'بستن' : 'تغییر ترکیب'}</span>
                </button>

                {showQuickSplit && (
                  <div className="rounded-xl bg-obsidian-950/90 border border-slate-700/60 p-3 space-y-2.5 max-h-44 overflow-y-auto">
                    {TROOP_IDS.filter(
                      (id) => (state.attackSquad[id] || 0) + (state.cityDefense[id] || 0) > 0
                    ).map((id) => {
                      const atk = state.attackSquad[id] || 0;
                      const total = atk + (state.cityDefense[id] || 0);
                      return (
                        <div key={id} className="space-y-1">
                          <div className="flex justify-between text-[11px] tabular-nums">
                            <span className="font-bold text-ivory">{TROOPS[id].name}</span>
                            <span className="text-gold-300">
                              حمله: {atk.toLocaleString('fa-IR')} / {total.toLocaleString('fa-IR')}
                            </span>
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

              {/* Launch 10-Second Animated Battle */}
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
                <span>
                  {attackStats.totalUnits <= 0
                    ? 'ابتدا نیرو به گروه حمله اختصاص دهید'
                    : 'آغاز نبرد حماسی (۱۰ ثانیه)'}
                </span>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
