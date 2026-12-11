import React from 'react';
import {
  CheckCircle2,
  Clock,
  Crown,
  Lock,
  ScrollText,
  Sparkles,
  Sun,
} from 'lucide-react';
import {
  ECONOMIC_DILEMMAS,
  ERAS,
  GOVERNANCE_STYLES,
  GovernanceStyle,
  SEASON_ORDER,
  SEASONS,
} from '../data/gameConfig';
import { formatDuration, GameState, getCurrentSeason } from '../engine/gameEngine';

interface CourtModalProps {
  state: GameState;
  onChooseGovernance: (style: GovernanceStyle) => void;
  onResolveDilemma: (dilemmaId: string, optionId: string) => void;
}

export const CourtModal: React.FC<CourtModalProps> = ({
  state,
  onChooseGovernance,
  onResolveDilemma,
}) => {
  const era = ERAS[state.era];
  const currentSeasonId = getCurrentSeason(state);
  const season = SEASONS[currentSeasonId];
  const isGovLocked = state.governanceLockedForEra === state.era;
  const activeDilemma = state.activeDilemmaId
    ? ECONOMIC_DILEMMAS.find((d) => d.id === state.activeDilemmaId)
    : null;

  return (
    <div className="flex flex-col gap-3.5 pb-4">
      {/* Current Era Shahanshah Regal Card */}
      <div className="persian-panel rounded-2xl p-3.5 relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none opacity-45"
          style={{ background: era.environmentTint }}
        />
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
            <p className="text-[11px] text-ivory/85 mt-1.5 leading-relaxed">«{era.kingQuote}»</p>
          </div>
        </div>
      </div>

      {/* Royal Economic Dilemma Card */}
      <div className="persian-panel rounded-2xl p-3.5 space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-gold-300 flex items-center gap-1.5">
            <ScrollText className="w-4 h-4" />
            فرمان‌های اقتصادی دیوان‌خانه
          </h3>
          {!activeDilemma && (
            <span className="text-[11px] text-parchment tabular-nums">
              پیک بعدی: {formatDuration(state.nextDilemmaSec)}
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
                  className="w-full text-right rounded-xl px-3 py-2.5 bg-obsidian-850 hover:bg-obsidian-800 border border-gold-500/35 text-xs font-bold text-ivory transition-colors"
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="rounded-xl bg-obsidian-950/60 border border-slate-700/50 p-3 text-xs text-parchment text-center">
            در حال حاضر عریضه‌ای در دیوان‌خانه نیست. وزیران گزارش بعدی را به زودی می‌آورند.
          </div>
        )}
      </div>

      {/* Governance Style Selection (Per Era) */}
      <div className="persian-panel rounded-2xl p-3.5 space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-gold-300 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4" />
            سبک حکومت‌داری عصر {state.era.toLocaleString('fa-IR')}
          </h3>
          {isGovLocked && (
            <span className="text-[11px] text-parchment flex items-center gap-1">
              <Lock className="w-3 h-3" /> تثبیت‌شده تا عصر بعد
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-2.5">
          {(['just', 'strict'] as GovernanceStyle[]).map((styleId) => {
            const g = GOVERNANCE_STYLES[styleId];
            const active = state.governance === styleId;
            return (
              <div
                key={styleId}
                className={`rounded-xl p-3 border transition-colors ${
                  active
                    ? 'bg-gradient-to-l from-gold-500/20 to-obsidian-950 border-gold-400/70'
                    : 'bg-obsidian-950/75 border-slate-700/60'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-extrabold text-ivory flex items-center gap-1.5">
                      <span>{g.name}</span>
                      {active && <CheckCircle2 className="w-4 h-4 text-gold-300" />}
                    </div>
                    <div className="text-[11px] text-parchment mt-0.5">{g.subtitle}</div>
                  </div>
                  {!isGovLocked && (
                    <button
                      type="button"
                      onClick={() => onChooseGovernance(styleId)}
                      className={
                        active
                          ? 'persian-gold-btn px-3 py-1.5 rounded-lg text-xs font-extrabold'
                          : 'persian-lapis-btn px-3 py-1.5 rounded-lg text-xs font-bold'
                      }
                    >
                      {active ? 'تأیید و تثبیت' : 'برگزیدن'}
                    </button>
                  )}
                </div>

                <div className="mt-2 pt-2 border-t border-gold-500/15 space-y-1 text-xs">
                  {g.pros.map((p) => (
                    <div key={p} className="text-emerald-300 font-medium">
                      • {p}
                    </div>
                  ))}
                  {g.cons.map((c) => (
                    <div key={c} className="text-red-300 font-medium">
                      • {c}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Four Seasons 72-Hour Cycle Panel */}
      <div className="persian-panel rounded-2xl p-3.5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-gold-300 flex items-center gap-1.5">
            <Sun className="w-4 h-4" />
            چرخه چهار فصل (۷۲ ساعته)
          </h3>
          <span className="text-xs font-bold text-ivory tabular-nums flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-gold-400" />
            {formatDuration(state.seasonRemainingSec)}
          </span>
        </div>

        <div className="rounded-xl bg-obsidian-950/85 border border-gold-500/30 p-3 space-y-1.5">
          <div className="text-xs font-extrabold" style={{ color: season.badgeColor }}>
            فصل کنونی: {season.name}
          </div>
          <p className="text-xs text-parchment">{season.summary}</p>
          <div className="flex flex-wrap gap-2 pt-1">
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
                className={`rounded-lg p-2 text-center border text-xs font-bold ${
                  isNow
                    ? 'bg-gold-500/20 border-gold-400 text-ivory'
                    : 'bg-obsidian-950/60 border-slate-800 text-parchment'
                }`}
              >
                <span style={{ color: isNow ? s.badgeColor : undefined }}>{s.name}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
