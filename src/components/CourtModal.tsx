import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Crown,
  Lock,
  Moon,
  ScrollText,
  Sparkles,
  Sun,
  Users,
} from 'lucide-react';
import {
  DAY_NIGHT_MODIFIERS,
  ECONOMIC_DILEMMAS,
  ERAS,
  GOVERNANCE_STYLES,
  GovernanceStyle,
  MAX_CITADEL_LEVEL,
  SEASON_ORDER,
  SEASONS,
} from '../data/gameConfig';
import {
  formatDuration,
  GameState,
  getCurrentSeason,
  getDayNightStatus,
} from '../engine/gameEngine';
import { CommandersModal } from './CommandersModal';

interface CourtModalProps {
  state: GameState;
  initialSubTab?: 'governance' | 'commanders';
  onChooseGovernance: (style: GovernanceStyle) => void;
  onResolveDilemma: (dilemmaId: string, optionId: string) => void;
  onUnlockCommander: (commanderId: string) => void;
  onAppointCommander: (slot: 'attack' | 'defense', commanderId: string | null) => void;
  onUpgradeCommander: (commanderId: string) => void;
  onPerformPrestige: () => void;
}

export const CourtModal: React.FC<CourtModalProps> = ({
  state,
  initialSubTab = 'governance',
  onChooseGovernance,
  onResolveDilemma,
  onUnlockCommander,
  onAppointCommander,
  onUpgradeCommander,
  onPerformPrestige,
}) => {
  const [subTab, setSubTab] = useState<'governance' | 'commanders'>(initialSubTab);

  const era = ERAS[state.era];
  const currentSeasonId = getCurrentSeason(state);
  const season = SEASONS[currentSeasonId];
  const dayNight = getDayNightStatus(state);
  const dnMeta = DAY_NIGHT_MODIFIERS[dayNight.phase];
  const isGovLocked = state.governanceLockedForEra === state.era;
  const activeDilemma = state.activeDilemmaId
    ? ECONOMIC_DILEMMAS.find((d) => d.id === state.activeDilemmaId)
    : null;

  return (
    <div className="flex flex-col gap-3 pb-4">
      {/* Sub-navigation: Governance & Royal Court vs Hall of 80 Commanders */}
      <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-obsidian-900 border border-gold-500/30">
        <button
          type="button"
          onClick={() => setSubTab('governance')}
          className={`py-2 px-3 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 ${
            subTab === 'governance'
              ? 'bg-gold-500/25 text-gold-300 border border-gold-400/55'
              : 'text-parchment hover:text-ivory'
          }`}
        >
          <Crown className="w-4 h-4" />
          <span>دربار، حکمرانی و رویدادها</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('commanders')}
          className={`py-2 px-3 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 ${
            subTab === 'commanders'
              ? 'bg-gold-500/25 text-gold-300 border border-gold-400/55'
              : 'text-parchment hover:text-ivory'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>تالار ۸۰ سردار تاریخی ({state.unlockedCommanderIds.length.toLocaleString('fa-IR')}/۸۰)</span>
        </button>
      </div>

      {subTab === 'commanders' ? (
        <CommandersModal
          state={state}
          onUnlockCommander={onUnlockCommander}
          onAppointCommander={onAppointCommander}
          onUpgradeCommander={onUpgradeCommander}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {/* Left Column: King, Governance & Prestige */}
          <div className="space-y-3">
            {/* Era Shahanshah Card */}
            <div className="persian-panel rounded-2xl p-3.5 relative overflow-hidden">
              <div className="absolute inset-0 pointer-events-none opacity-40" style={{ background: era.environmentTint }} />
              <div className="relative z-10 flex items-center gap-3.5">
                <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-gold-400/75 shadow-gold shrink-0 bg-obsidian-950">
                  <img src={era.kingImage} alt={era.kingName} className="w-full h-full object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-gold-300 flex items-center gap-1.5">
                    <Crown className="w-4 h-4 shrink-0" />
                    <span>{era.name}</span>
                  </div>
                  <h2 className="text-base font-black text-ivory mt-0.5 truncate">{era.kingName}</h2>
                  <div className="text-xs text-parchment">{era.kingTitle}</div>
                  <p className="text-[11px] text-ivory/85 mt-1 leading-relaxed">«{era.kingQuote}»</p>
                </div>
              </div>
            </div>

            {/* Governance Style Selection */}
            <div className="persian-panel rounded-2xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-gold-300 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  شیوه حکمرانی عصر {state.era.toLocaleString('fa-IR')}
                </h3>
                {isGovLocked && (
                  <span className="text-[11px] text-parchment flex items-center gap-1">
                    <Lock className="w-3 h-3" /> تثبیت‌شده تا عصر بعد
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {(['just', 'strict'] as GovernanceStyle[]).map((styleId) => {
                  const g = GOVERNANCE_STYLES[styleId];
                  const active = state.governance === styleId;
                  return (
                    <div
                      key={styleId}
                      className={`rounded-xl p-3 border flex flex-col justify-between gap-2 ${
                        active
                          ? 'bg-gradient-to-b from-gold-500/20 to-obsidian-950 border-gold-400/70'
                          : 'bg-obsidian-950/75 border-slate-700/60'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-extrabold text-ivory flex items-center gap-1.5">
                          <span>{g.name}</span>
                          {active && <CheckCircle2 className="w-4 h-4 text-gold-300" />}
                        </div>
                        <div className="text-[11px] text-parchment mt-0.5">{g.subtitle}</div>
                        <div className="mt-2 pt-2 border-t border-gold-500/15 space-y-1 text-[11px]">
                          {g.pros.map((p) => (
                            <div key={p} className="text-emerald-300 font-medium">• {p}</div>
                          ))}
                          {g.cons.map((c) => (
                            <div key={c} className="text-red-300 font-medium">• {c}</div>
                          ))}
                        </div>
                      </div>
                      {!isGovLocked && (
                        <button
                          type="button"
                          onClick={() => onChooseGovernance(styleId)}
                          className={
                            active
                              ? 'persian-gold-btn w-full py-1.5 rounded-lg text-xs font-extrabold'
                              : 'persian-lapis-btn w-full py-1.5 rounded-lg text-xs font-bold'
                          }
                        >
                          {active ? 'تأیید و تثبیت' : 'برگزیدن'}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Prestige (تاج‌گذاری مجدد) */}
            <div className="persian-panel rounded-2xl p-3.5 space-y-2 border-lapis-400/45">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-lapis-400 flex items-center gap-1.5">
                  <Award className="w-4 h-4" />
                  تاج‌گذاری مجدد (Prestige)
                </h3>
                <span className="text-xs font-bold text-gold-300 tabular-nums">
                  نشان سلطنتی فعلی: {state.prestigeLevel.toLocaleString('fa-IR')} (+{(state.prestigeLevel * 10).toLocaleString('fa-IR')}٪ دائمی)
                </span>
              </div>
              <p className="text-xs text-parchment leading-relaxed">
                پس از رساندن ارگ مرکزی به سطح ۴۰، می‌توانید با حفظ طلا، کارگر دوم، مهر سلطنتی و سرداران آزادشده، دوره‌ای جدید با +۱۰٪ پاداش دائمی و دشمنان چالش‌برانگیزتر آغاز کنید.
              </p>
              <button
                type="button"
                disabled={state.buildings.citadel < MAX_CITADEL_LEVEL}
                onClick={onPerformPrestige}
                className="persian-gold-btn w-full py-2 rounded-xl text-xs font-extrabold"
              >
                {state.buildings.citadel >= MAX_CITADEL_LEVEL
                  ? 'آغاز تاج‌گذاری مجدد (+۱۰۰ طلا و نشان سلطنتی دائمی)'
                  : `نیازمند ارگ مرکزی سطح ۴۰ (فعلی: ${state.buildings.citadel.toLocaleString('fa-IR')})`}
              </button>
            </div>
          </div>

          {/* Right Column: Economic Dilemmas + Dynamic Day/Night & 4 Seasons */}
          <div className="space-y-3">
            {/* Economic Dilemmas */}
            <div className="persian-panel rounded-2xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-gold-300 flex items-center gap-1.5">
                  <ScrollText className="w-4 h-4" />
                  رویدادهای اقتصادی دیوان‌خانه
                </h3>
                {!activeDilemma && (
                  <span className="text-[11px] text-parchment tabular-nums">
                    رویداد بعدی: {formatDuration(state.nextDilemmaSec)}
                  </span>
                )}
              </div>

              {activeDilemma ? (
                <div className="rounded-xl bg-obsidian-950/85 border border-gold-400/40 p-3 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-ivory">{activeDilemma.title}</span>
                    <span className="text-[11px] text-gold-300">{activeDilemma.sender}</span>
                  </div>
                  <p className="text-xs text-parchment leading-relaxed">{activeDilemma.description}</p>
                  <div className="space-y-2 pt-1">
                    {activeDilemma.options.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onResolveDilemma(activeDilemma.id, opt.id)}
                        className="w-full text-right rounded-xl px-3 py-2 bg-obsidian-850 hover:bg-obsidian-800 border border-gold-500/35 text-xs font-bold text-ivory"
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="rounded-xl bg-obsidian-950/60 border border-slate-700/50 p-3 text-xs text-parchment text-center">
                  در حال حاضر رویداد بازی در دیوان‌خانه نیست.
                </div>
              )}
            </div>

            {/* Dynamic 11-Minute Active-Playtime Day/Night Cycle (Smooth Seasonal Interpolation) */}
            <div className="persian-panel rounded-2xl p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-gold-300 flex items-center gap-1.5">
                  {dayNight.phase === 'day' ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-sky-300" />}
                  چرخه پویای شب و روز (۱۱ دقیقه‌ای · حضور فعال)
                </h3>
                <span className="text-xs font-bold text-ivory tabular-nums">
                  {dnMeta.label} · {formatDuration(dayNight.remainingSec)}
                </span>
              </div>
              <p className="text-[11px] text-parchment leading-relaxed tabular-nums">
                نسبت فعلی (گذار تدریجی فصل): <strong className="text-amber-300">{formatDuration(dayNight.dayDurationSec)} روز</strong> و{' '}
                <strong className="text-sky-300">{formatDuration(dayNight.nightDurationSec)} شب</strong> · تابستان ۸/۳، پاییز و بهار ~۷/۴، زمستان ۶/۵ دقیقه.
              </p>
              <div className="flex flex-wrap gap-1.5">
                {dnMeta.effects.map((e) => (
                  <span key={e} className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-obsidian-950 border border-gold-500/30 text-ivory">
                    {e}
                  </span>
                ))}
              </div>
            </div>

            {/* Four Seasons 3-Hour Active-Playtime Cycle */}
            <div className="persian-panel rounded-2xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-gold-300 flex items-center gap-1.5">
                  <Clock className="w-4 h-4" />
                  چرخه چهار فصل (۳ ساعت حضور فعال در بازی)
                </h3>
                <span className="text-xs font-bold text-ivory tabular-nums">
                  {formatDuration(state.seasonRemainingSec)}
                </span>
              </div>
              <div className="text-[10.5px] text-parchment tabular-nums flex items-center justify-between">
                <span>تایمر فصل و شب‌وروز فقط هنگام باز بودن بازی می‌چرخد و در حالت بسته متوقف می‌شود.</span>
                <span className="text-gold-300 font-bold shrink-0 mr-2">
                  حضور فعال: {formatDuration(state.activePlaytimeSec || 0)}
                </span>
              </div>

              <div className="rounded-xl bg-obsidian-950/85 border border-gold-500/30 p-3 space-y-1.5">
                <div className="text-xs font-extrabold" style={{ color: season.badgeColor }}>
                  فصل کنونی: {season.name}
                </div>
                <p className="text-xs text-parchment">{season.summary}</p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {season.effectsList.map((eff) => (
                    <span
                      key={eff.label}
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                        eff.positive
                          ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/30'
                          : 'bg-red-950/60 text-red-300 border border-red-500/30'
                      }`}
                    >
                      {eff.label}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {SEASON_ORDER.map((sId) => {
                  const s = SEASONS[sId];
                  const isNow = sId === currentSeasonId;
                  return (
                    <div
                      key={sId}
                      className={`rounded-lg p-1.5 text-center border text-xs font-bold ${
                        isNow ? 'bg-gold-500/20 border-gold-400 text-ivory' : 'bg-obsidian-950/60 border-slate-800 text-parchment'
                      }`}
                    >
                      <span style={{ color: isNow ? s.badgeColor : undefined }}>{s.name}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
