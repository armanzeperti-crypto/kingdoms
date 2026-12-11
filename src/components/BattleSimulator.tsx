import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  Coins,
  HeartPulse,
  Shield,
  Skull,
  Swords,
  Trophy,
} from 'lucide-react';
import { RESOURCE_META, ResourceKey, TroopId, TROOPS } from '../data/gameConfig';
import { BattleReport, formatPersianNumber } from '../engine/gameEngine';
import {
  playDefeatSfx,
  playSiegeImpactSfx,
  playSwordClashSfx,
  playVictoryFanfareSfx,
  playWarHornSfx,
} from '../services/androidBridge';

interface BattleSimulatorProps {
  report: BattleReport;
  onClose: () => void;
}

const BATTLE_DURATION_SEC = 10;

export const BattleSimulator: React.FC<BattleSimulatorProps> = ({ report, onClose }) => {
  const [elapsed, setElapsed] = useState(0);
  const [finished, setFinished] = useState(false);

  const sentTroopIds = (Object.keys(report.troopsSent) as TroopId[]).filter(
    (id) => (report.troopsSent[id] || 0) > 0
  );

  useEffect(() => {
    playWarHornSfx();
    const interval = window.setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 0.5;
        if (next === 2 || next === 4.5 || next === 7) {
          playSiegeImpactSfx();
        } else if (next % 1 === 0 && next < BATTLE_DURATION_SEC) {
          playSwordClashSfx();
        }
        if (next >= BATTLE_DURATION_SEC) {
          window.clearInterval(interval);
          setFinished(true);
          if (report.victory) {
            playVictoryFanfareSfx();
          } else {
            playDefeatSfx();
          }
          return BATTLE_DURATION_SEC;
        }
        return next;
      });
    }, 500);

    return () => window.clearInterval(interval);
  }, [report.victory]);

  const progressPct = Math.min(100, (elapsed / BATTLE_DURATION_SEC) * 100);
  const enemyHpPct = Math.max(
    report.victory ? 0 : 28,
    Math.round(100 - (progressPct * (report.victory ? 1 : 0.72)))
  );
  const playerHpPct = Math.max(
    report.victory ? 32 : 8,
    Math.round(100 - (progressPct * (report.victory ? 0.58 : 0.92)))
  );

  const phaseText =
    elapsed < 2.5
      ? 'مرحله ۱: طنین شیپور جنگ و تیرباران آغازین'
      : elapsed < 5.5
        ? report.wallBreached
          ? 'مرحله ۲: ضربات محاصره باروی دشمن را درهم می‌شکند!'
          : 'مرحله ۲: دیوار دشمن پابرجا ماند! مدافعان +۵۰٪ دفاع گرفتند!'
        : elapsed < 8.5
          ? 'مرحله ۳: درگیری خونین صفوف در قلب میدان نبرد'
          : 'مرحله نهایی: تعیین سرنوشت نبرد...';

  const totalWounded = Object.values(report.troopsWounded).reduce((s, v) => s + (v || 0), 0);
  const totalDead = Object.values(report.troopsDead).reduce((s, v) => s + (v || 0), 0);
  const totalSurvived = Object.values(report.troopsSurvived).reduce((s, v) => s + (v || 0), 0);

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-3">
      <div className="w-full max-w-[410px] max-h-[92vh] overflow-y-auto persian-panel rounded-2xl p-4 space-y-4 border-gold-400/60">
        {!finished ? (
          /* 10-SECOND ANIMATED CLASH VIEW */
          <>
            <div className="text-center space-y-1">
              <div className="text-xs font-bold text-gold-300">{report.empireName}</div>
              <h2 className="text-base font-black text-ivory">{report.battleTitle}</h2>
              <div className="text-xs text-parchment tabular-nums">
                زمان باقی‌مانده نبرد: {Math.max(0, Math.ceil(BATTLE_DURATION_SEC - elapsed)).toLocaleString('fa-IR')} ثانیه
              </div>
            </div>

            {/* Battlefield Stage: Enemy Wall Artwork vs Actual Generated Persian Unit Portraits */}
            <div className="relative rounded-2xl overflow-hidden border border-gold-500/45 bg-obsidian-950 p-3 space-y-3">
              {/* Enemy Wall Target */}
              <motion.div
                animate={{
                  x: elapsed % 1 === 0 ? [0, -4, 4, -2, 0] : 0,
                }}
                transition={{ duration: 0.3 }}
                className="relative h-32 rounded-xl overflow-hidden border border-crimson-500/50"
              >
                <img
                  src="./assets/battle/enemy_wall.png"
                  alt="دیوار دشمن"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950/90 via-transparent to-obsidian-950/45" />
                <div className="absolute top-2 right-2 left-2 flex items-center justify-between text-[11px]">
                  <span className="px-2 py-0.5 rounded bg-obsidian-950/85 border border-crimson-500/50 text-red-200 font-bold">
                    باروی {report.empireName}
                  </span>
                  {report.enemyDefenseBuffApplied ? (
                    <span className="px-2 py-0.5 rounded bg-crimson-600/90 text-white font-extrabold flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> دیوار سالم (+۵۰٪ دفاع)
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded bg-emerald-600/90 text-white font-extrabold">
                      دیوار شکسته شد!
                    </span>
                  )}
                </div>

                {/* Enemy HP Bar */}
                <div className="absolute bottom-2 right-2 left-2 space-y-1">
                  <div className="flex justify-between text-[11px] font-bold text-red-200 tabular-nums">
                    <span>استحکامات دشمن</span>
                    <span>{enemyHpPct.toLocaleString('fa-IR')}٪</span>
                  </div>
                  <div className="h-2 rounded-full bg-obsidian-950/90 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-l from-crimson-400 to-crimson-600 transition-[width] duration-300"
                      style={{ width: `${enemyHpPct}%` }}
                    />
                  </div>
                </div>
              </motion.div>

              {/* Clashing Swords Center Emblem */}
              <div className="flex items-center justify-center">
                <motion.div
                  animate={{ scale: [1, 1.18, 1], rotate: [0, -8, 8, 0] }}
                  transition={{ repeat: Infinity, duration: 0.9 }}
                  className="w-11 h-11 rounded-full bg-gradient-to-b from-gold-400/30 to-crimson-600/30 border border-gold-400/70 flex items-center justify-center shadow-gold"
                >
                  <Swords className="w-5 h-5 text-gold-300" />
                </motion.div>
              </div>

              {/* Persian Attacking Units Clashing Upward */}
              <div className="space-y-2">
                <div className="grid grid-cols-4 gap-2">
                  {sentTroopIds.slice(0, 8).map((id, idx) => (
                    <motion.div
                      key={id}
                      animate={{
                        y: [0, -8, 0],
                      }}
                      transition={{
                        repeat: Infinity,
                        duration: 0.75,
                        delay: idx * 0.12,
                      }}
                      className="relative rounded-xl overflow-hidden border border-gold-400/65 bg-obsidian-900 aspect-square shadow-gold-sm"
                    >
                      <img
                        src={TROOPS[id].image}
                        alt={TROOPS[id].name}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-0.5 left-0.5 right-0.5 text-center bg-obsidian-950/90 text-[10px] font-extrabold text-gold-300 rounded tabular-nums">
                        {formatPersianNumber(report.troopsSent[id] || 0)}
                      </span>
                    </motion.div>
                  ))}
                </div>

                {/* Persian Army Morale/HP Bar */}
                <div className="space-y-1 pt-1">
                  <div className="flex justify-between text-[11px] font-bold text-gold-300 tabular-nums">
                    <span>سپاه شاهنشاهی پارس</span>
                    <span>{playerHpPct.toLocaleString('fa-IR')}٪</span>
                  </div>
                  <div className="h-2 rounded-full bg-obsidian-900 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-l from-gold-300 to-emerald-500 transition-[width] duration-300"
                      style={{ width: `${playerHpPct}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Live Battle Phase Log */}
            <div className="rounded-xl bg-obsidian-900/90 border border-gold-500/30 px-3 py-2.5 text-center text-xs font-bold text-ivory">
              {phaseText}
            </div>
          </>
        ) : (
          /* DETAILED BATTLE REPORT */
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-3.5"
          >
            <div
              className={`rounded-2xl p-4 text-center border ${
                report.victory
                  ? 'bg-gradient-to-b from-gold-500/25 to-obsidian-950 border-gold-400/70'
                  : 'bg-gradient-to-b from-crimson-600/25 to-obsidian-950 border-crimson-500/70'
              }`}
            >
              {report.victory ? (
                <Trophy className="w-10 h-10 text-gold-300 mx-auto mb-1.5" />
              ) : (
                <Skull className="w-10 h-10 text-crimson-400 mx-auto mb-1.5" />
              )}
              <h2 className="text-lg font-black text-ivory">
                {report.victory ? 'پیروزی شکوهمند شاهنشاهی!' : 'عقب‌نشینی سپاه در برابر دشمن'}
              </h2>
              <p className="text-xs text-parchment mt-1">{report.battleTitle}</p>
            </div>

            {/* Siege Breach Status */}
            <div
              className={`rounded-xl p-3 text-xs font-bold flex items-center gap-2 border ${
                report.wallBreached
                  ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                  : 'bg-red-950/40 border-crimson-500/50 text-red-200'
              }`}
            >
              {report.wallBreached ? (
                <>
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    باروی دشمن شکسته شد (محاصره {formatPersianNumber(report.playerSiegePower)} /{' '}
                    {formatPersianNumber(report.requiredSiegePower)})
                  </span>
                </>
              ) : (
                <>
                  <Shield className="w-4 h-4 shrink-0" />
                  <span>
                    دیوار دشمن پابرجا ماند و مدافعان +۵۰٪ دفاع گرفتند (محاصره{' '}
                    {formatPersianNumber(report.playerSiegePower)} /{' '}
                    {formatPersianNumber(report.requiredSiegePower)})
                  </span>
                </>
              )}
            </div>

            {/* Casualties & Infirmary Rescue Summary */}
            <div className="grid grid-cols-3 gap-2 text-center tabular-nums">
              <div className="rounded-xl bg-obsidian-950 border border-emerald-500/30 p-2.5">
                <div className="text-[11px] text-parchment">بازگشته سالم</div>
                <div className="text-sm font-extrabold text-emerald-300 mt-0.5">
                  {totalSurvived.toLocaleString('fa-IR')}
                </div>
              </div>
              <div className="rounded-xl bg-obsidian-950 border border-lapis-400/35 p-2.5">
                <div className="text-[11px] text-parchment flex items-center justify-center gap-1">
                  <HeartPulse className="w-3 h-3 text-lapis-400" /> طبیب‌خانه
                </div>
                <div className="text-sm font-extrabold text-lapis-400 mt-0.5">
                  {totalWounded.toLocaleString('fa-IR')}
                </div>
              </div>
              <div className="rounded-xl bg-obsidian-950 border border-crimson-500/35 p-2.5">
                <div className="text-[11px] text-parchment">کشته‌شده</div>
                <div className="text-sm font-extrabold text-red-300 mt-0.5">
                  {totalDead.toLocaleString('fa-IR')}
                </div>
              </div>
            </div>

            {/* Victory Rewards */}
            {report.victory && report.rewards && (
              <div className="rounded-xl bg-obsidian-950/90 border border-gold-400/45 p-3 space-y-2">
                <div className="text-xs font-extrabold text-gold-300 flex items-center gap-1.5">
                  <Coins className="w-4 h-4" />
                  غنایم جنگی به خزانه افزوده شد:
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs tabular-nums">
                  {(['food', 'wood', 'stone', 'iron', 'gold'] as ResourceKey[])
                    .filter((k) => (report.rewards?.[k] || 0) > 0)
                    .map((k) => (
                      <div key={k} className="rounded-lg bg-obsidian-900 px-2 py-1 text-center">
                        <span style={{ color: RESOURCE_META[k].color }}>{RESOURCE_META[k].name}:</span>{' '}
                        <strong className="text-ivory">
                          +{formatPersianNumber(report.rewards?.[k] || 0)}
                        </strong>
                      </div>
                    ))}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              className="persian-gold-btn w-full py-3 rounded-xl text-sm font-extrabold"
            >
              بازگشت به قلمرو
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
};
