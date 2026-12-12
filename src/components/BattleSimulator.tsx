import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  Coins,
  Crown,
  HeartPulse,
  Shield,
  Skull,
  Sparkles,
  Swords,
  Trophy,
} from 'lucide-react';
import { RESOURCE_META, ResourceKey, TroopId, TROOPS } from '../data/gameConfig';
import { BattleReport, formatPersianNumber } from '../engine/gameEngine';
import { soundEngine } from '../services/soundEngine';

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
    soundEngine.playSfx('raid_horn');
    const interval = window.setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 0.5;
        if (next === 1 || next === 2.5 || next === 5.5) soundEngine.playSfx('battle_arrow');
        else if (next === 3.5 || next === 6.5 || next === 8) soundEngine.playSfx('battle_siege');
        else if (next % 1 === 0 && next < BATTLE_DURATION_SEC) soundEngine.playSfx('battle_sword');

        if (next >= BATTLE_DURATION_SEC) {
          window.clearInterval(interval);
          setFinished(true);
          if (report.victory) soundEngine.playSfx('victory');
          else soundEngine.playSfx('defeat');
          return BATTLE_DURATION_SEC;
        }
        return next;
      });
    }, 500);
    return () => window.clearInterval(interval);
  }, [report.victory]);

  const progressPct = Math.min(100, (elapsed / BATTLE_DURATION_SEC) * 100);
  const enemyHpPct = Math.max(report.victory ? 0 : 28, Math.round(100 - progressPct * (report.victory ? 1 : 0.72)));
  const playerHpPct = Math.max(report.victory ? 34 : 8, Math.round(100 - progressPct * (report.victory ? 0.56 : 0.92)));

  const phaseText =
    elapsed < 2.5
      ? 'مرحله ۱: شیپور جنگ و تیرباران آغازین'
      : elapsed < 5.5
        ? report.wallBreached
          ? 'مرحله ۲: تجهیزات محاصره باروی دشمن را درهم می‌شکنند!'
          : 'مرحله ۲: دیوار دشمن سالم ماند! مدافعان +۵۰٪ دفاع گرفتند!'
        : elapsed < 8.5
          ? `مرحله ۳: درگیری مستقیم نیروها (+${report.rpsCounterBonusPct.toLocaleString('fa-IR')}٪ برتری تضاد تاکتیکی)`
          : 'مرحله نهایی: اعلام نتیجه نبرد...';

  const totalWounded = Object.values(report.troopsWounded).reduce((s, v) => s + (v || 0), 0);
  const totalDead = Object.values(report.troopsDead).reduce((s, v) => s + (v || 0), 0);
  const totalSurvived = Object.values(report.troopsSurvived).reduce((s, v) => s + (v || 0), 0);

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-3">
      <div className="w-full max-w-3xl max-h-[92vh] overflow-y-auto persian-panel rounded-2xl p-4 space-y-3 border-gold-400/60">
        {!finished ? (
          <>
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-gold-300">{report.empireName}</div>
                <h2 className="text-base font-black text-ivory">{report.battleTitle}</h2>
              </div>
              <div className="text-xs font-extrabold text-amber-300 bg-obsidian-950 px-3 py-1.5 rounded-lg border border-gold-500/35 tabular-nums">
                زمان باقی‌مانده: {Math.max(0, Math.ceil(BATTLE_DURATION_SEC - elapsed)).toLocaleString('fa-IR')} ثانیه
              </div>
            </div>

            {/* Landscape Side-by-Side Battlefield Clash */}
            <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-center rounded-2xl bg-obsidian-950 border border-gold-500/40 p-3">
              {/* Persian Army Side */}
              <div className="md:col-span-5 space-y-2">
                <div className="flex justify-between text-xs font-bold text-gold-300 tabular-nums">
                  <span>سپاه ایران {report.attackCommanderName ? `(سردار ${report.attackCommanderName})` : ''}</span>
                  <span>{playerHpPct.toLocaleString('fa-IR')}٪</span>
                </div>
                <div className="h-2 rounded-full bg-obsidian-900 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-l from-gold-300 to-emerald-500 transition-[width] duration-300"
                    style={{ width: `${playerHpPct}%` }}
                  />
                </div>
                <div className="grid grid-cols-4 gap-2 pt-1">
                  {sentTroopIds.slice(0, 8).map((id, idx) => (
                    <motion.div
                      key={id}
                      animate={{ x: [0, -8, 0] }}
                      transition={{ repeat: Infinity, duration: 0.75, delay: idx * 0.1 }}
                      className="relative rounded-xl overflow-hidden border border-gold-400/65 bg-obsidian-900 aspect-square"
                    >
                      <img src={TROOPS[id].image} alt={TROOPS[id].name} className="w-full h-full object-cover" />
                      <span className="absolute bottom-0.5 left-0.5 right-0.5 text-center bg-obsidian-950/90 text-[10px] font-extrabold text-gold-300 rounded tabular-nums">
                        {formatPersianNumber(report.troopsSent[id] || 0)}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Center Clashing Swords */}
              <div className="md:col-span-1 flex justify-center">
                <motion.div
                  animate={{ scale: [1, 1.2, 1], rotate: [0, -10, 10, 0] }}
                  transition={{ repeat: Infinity, duration: 0.85 }}
                  className="w-11 h-11 rounded-full bg-gradient-to-b from-gold-400/35 to-crimson-600/35 border border-gold-400 flex items-center justify-center shadow-gold"
                >
                  <Swords className="w-5 h-5 text-gold-300" />
                </motion.div>
              </div>

              {/* Enemy Fortress Wall Side */}
              <div className="md:col-span-5 space-y-2">
                <div className="flex justify-between text-xs font-bold text-red-300 tabular-nums">
                  <span>باروی {report.empireName}</span>
                  <span>{enemyHpPct.toLocaleString('fa-IR')}٪</span>
                </div>
                <div className="h-2 rounded-full bg-obsidian-900 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-l from-crimson-400 to-crimson-600 transition-[width] duration-300"
                    style={{ width: `${enemyHpPct}%` }}
                  />
                </div>
                <motion.div
                  animate={{ x: elapsed % 1 === 0 ? [0, -4, 4, 0] : 0 }}
                  transition={{ duration: 0.28 }}
                  className="relative h-32 rounded-xl overflow-hidden border border-crimson-500/60"
                >
                  <img src="./assets/battle/enemy_wall.png" alt="دیوار دشمن" className="w-full h-full object-cover" />
                  <div className="absolute top-2 right-2">
                    {report.enemyDefenseBuffApplied ? (
                      <span className="px-2 py-0.5 rounded bg-crimson-600/95 text-[10px] font-extrabold text-white flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> دیوار سالم (+۵۰٪ دفاع)
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded bg-emerald-600/95 text-[10px] font-extrabold text-white">
                        دیوار شکسته شد!
                      </span>
                    )}
                  </div>
                </motion.div>
              </div>
            </div>

            <div className="rounded-xl bg-obsidian-900 border border-gold-500/30 px-3 py-2 text-center text-xs font-bold text-ivory">
              {phaseText}
            </div>
          </>
        ) : (
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="space-y-3">
            <div
              className={`rounded-2xl p-3.5 flex items-center justify-between gap-3 border ${
                report.victory
                  ? 'bg-gradient-to-l from-gold-500/25 to-obsidian-950 border-gold-400/70'
                  : 'bg-gradient-to-l from-crimson-600/25 to-obsidian-950 border-crimson-500/70'
              }`}
            >
              <div className="flex items-center gap-3">
                {report.victory ? <Trophy className="w-9 h-9 text-gold-300 shrink-0" /> : <Skull className="w-9 h-9 text-crimson-400 shrink-0" />}
                <div>
                  <h2 className="text-lg font-black text-ivory">
                    {report.victory ? 'پیروزی شکوهمند سپاه ایران!' : 'عقب‌نشینی در برابر دشمن'}
                  </h2>
                  <p className="text-xs text-parchment">{report.battleTitle}</p>
                </div>
              </div>
              <div className="text-left text-xs space-y-1">
                <div className="text-gold-300 font-bold flex items-center justify-end gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> برتری تضاد تاکتیکی: +{report.rpsCounterBonusPct.toLocaleString('fa-IR')}٪
                </div>
                {report.attackCommanderName && (
                  <div className="text-parchment flex items-center justify-end gap-1">
                    <Crown className="w-3.5 h-3.5 text-gold-400" /> سردار {report.attackCommanderName}
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-2.5">
                <div
                  className={`rounded-xl p-3 text-xs font-bold flex items-center gap-2 border ${
                    report.wallBreached
                      ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                      : 'bg-red-950/40 border-crimson-500/50 text-red-200'
                  }`}
                >
                  {report.wallBreached ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <Shield className="w-4 h-4 shrink-0" />}
                  <span>
                    {report.wallBreached
                      ? `دیوار دشمن شکسته شد (محاصره ${formatPersianNumber(report.playerSiegePower)} / ${formatPersianNumber(report.requiredSiegePower)})`
                      : `دیوار سالم ماند و +۵۰٪ دفاع به دشمن داد (محاصره ${formatPersianNumber(report.playerSiegePower)} / ${formatPersianNumber(report.requiredSiegePower)})`}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center tabular-nums">
                  <div className="rounded-xl bg-obsidian-950 border border-emerald-500/30 p-2.5">
                    <div className="text-[11px] text-parchment">سالم</div>
                    <div className="text-sm font-extrabold text-emerald-300">{totalSurvived.toLocaleString('fa-IR')}</div>
                  </div>
                  <div className="rounded-xl bg-obsidian-950 border border-lapis-400/35 p-2.5">
                    <div className="text-[11px] text-parchment flex items-center justify-center gap-1">
                      <HeartPulse className="w-3 h-3 text-lapis-400" /> طبیب‌خانه
                    </div>
                    <div className="text-sm font-extrabold text-lapis-400">{totalWounded.toLocaleString('fa-IR')}</div>
                  </div>
                  <div className="rounded-xl bg-obsidian-950 border border-crimson-500/35 p-2.5">
                    <div className="text-[11px] text-parchment">کشته</div>
                    <div className="text-sm font-extrabold text-red-300">{totalDead.toLocaleString('fa-IR')}</div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between gap-2.5">
                {report.victory && report.rewards ? (
                  <div className="rounded-xl bg-obsidian-950/90 border border-gold-400/45 p-3 space-y-2">
                    <div className="text-xs font-extrabold text-gold-300 flex items-center gap-1.5">
                      <Coins className="w-4 h-4" /> غنایم نبرد:
                    </div>
                    <div className="grid grid-cols-3 gap-1.5 text-xs tabular-nums">
                      {(['food', 'wood', 'stone', 'iron', 'gold'] as ResourceKey[])
                        .filter((k) => (report.rewards?.[k] || 0) > 0)
                        .map((k) => (
                          <div key={k} className="rounded-lg bg-obsidian-900 px-2 py-1 text-center">
                            <span style={{ color: RESOURCE_META[k].color }}>{RESOURCE_META[k].name}:</span>{' '}
                            <strong className="text-ivory">+{formatPersianNumber(report.rewards?.[k] || 0)}</strong>
                          </div>
                        ))}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl bg-obsidian-950/80 border border-slate-700/60 p-3 text-xs text-parchment">
                    سربازان مجروح به طبیب‌خانه منتقل شدند. برای پیروزی آسان‌تر، ترکیب نیروها را مطابق تضاد تاکتیکی (+۴۰٪) و ادوات محاصره تنظیم کنید.
                  </div>
                )}

                <button type="button" onClick={onClose} className="persian-gold-btn w-full py-2.5 rounded-xl text-sm font-extrabold">
                  بازگشت به نقشه دهکده
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};
