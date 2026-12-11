import React, { useState } from 'react';
import { BookOpen, CheckCircle2, Clock, Lock, Sparkles } from 'lucide-react';
import {
  getResearchCost,
  getResearchTimeSec,
  RESEARCH_IDS,
  RESEARCHES,
  ResearchId,
  RESOURCE_META,
  ResourceKey,
  TROOPS,
} from '../data/gameConfig';
import { canAfford, formatDuration, formatPersianNumber, GameState } from '../engine/gameEngine';

interface AcademyModalProps {
  state: GameState;
  onStartResearch: (id: ResearchId) => void;
}

export const AcademyModal: React.FC<AcademyModalProps> = ({ state, onStartResearch }) => {
  const [tab, setTab] = useState<'units' | 'passives'>('units');
  const academyLv = state.buildings.academy;

  const list = RESEARCH_IDS.filter((id) =>
    tab === 'units' ? RESEARCHES[id].category === 'units' : RESEARCHES[id].category !== 'units'
  );

  return (
    <div className="flex flex-col gap-3 pb-4">
      {/* Academy Header */}
      <div className="persian-panel rounded-xl p-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-lapis-500/25 border border-lapis-400/50 flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-lapis-400" />
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-gold-300">
              دانش‌سرا (سطح {academyLv.toLocaleString('fa-IR')})
            </h2>
            <p className="text-xs text-parchment">
              سرعت پژوهش: +{(academyLv * 2).toLocaleString('fa-IR')}٪ · پژوهش پیش‌نیاز تمامی نیروهای ارتش
            </p>
          </div>
        </div>
      </div>

      {/* Active Research Progress */}
      {state.researchQueue && (
        <div className="persian-panel rounded-xl p-3 space-y-2 border-lapis-400/50">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-lapis-400 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              در حال پژوهش: {RESEARCHES[state.researchQueue.researchId].name}
            </span>
            <span className="font-bold text-ivory tabular-nums">
              {formatDuration(state.researchQueue.remainingSec)}
            </span>
          </div>
          <div className="h-2 rounded-full bg-obsidian-950 overflow-hidden">
            <div
              className="h-full bg-gradient-to-l from-lapis-400 to-lapis-600 rounded-full transition-[width] duration-300"
              style={{
                width: `${Math.min(
                  100,
                  Math.max(
                    4,
                    ((state.researchQueue.totalSec - state.researchQueue.remainingSec) /
                      Math.max(1, state.researchQueue.totalSec)) *
                      100
                  )
                )}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* Category Switch */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-obsidian-900 border border-gold-500/25">
        <button
          type="button"
          onClick={() => setTab('units')}
          className={`py-2 px-3 rounded-lg text-xs font-bold ${
            tab === 'units'
              ? 'bg-lapis-500/30 text-lapis-400 border border-lapis-400/50'
              : 'text-parchment'
          }`}
        >
          باز کردن نیروها (۱۶ واحد)
        </button>
        <button
          type="button"
          onClick={() => setTab('passives')}
          className={`py-2 px-3 rounded-lg text-xs font-bold ${
            tab === 'passives'
              ? 'bg-lapis-500/30 text-lapis-400 border border-lapis-400/50'
              : 'text-parchment'
          }`}
        >
          فناوری‌های امپراتوری
        </button>
      </div>

      {/* Research Cards */}
      <div className="space-y-2.5">
        {list.map((id) => {
          const def = RESEARCHES[id];
          const lv = state.research[id] || 0;
          const completed = lv >= def.maxLevel;
          const nextLv = lv + 1;
          const cost = !completed ? getResearchCost(id, nextLv) : null;
          const durationSec = !completed ? getResearchTimeSec(id, nextLv, academyLv) : 0;
          const eraOk = state.era >= def.era;
          const acadOk = academyLv >= def.requiredAcademyLevel;
          const affordable = cost ? canAfford(state.resources, cost) : false;
          const unlockedTroop = def.unlocksTroopId ? TROOPS[def.unlocksTroopId] : null;

          return (
            <div key={id} className="persian-panel rounded-2xl p-3 space-y-2.5">
              <div className="flex items-start gap-3">
                {unlockedTroop ? (
                  <img
                    src={unlockedTroop.image}
                    alt={unlockedTroop.name}
                    className={`w-14 h-14 rounded-xl object-cover border border-gold-500/40 shrink-0 ${
                      !eraOk ? 'grayscale opacity-50' : ''
                    }`}
                  />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-lapis-600/25 border border-lapis-400/40 flex items-center justify-center shrink-0">
                    <Sparkles className="w-5 h-5 text-lapis-400" />
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-extrabold text-ivory truncate">{def.name}</h3>
                    <span className="text-[11px] font-bold text-gold-300 tabular-nums shrink-0">
                      {lv.toLocaleString('fa-IR')} / {def.maxLevel.toLocaleString('fa-IR')}
                    </span>
                  </div>
                  <p className="text-[11px] text-parchment mt-1 leading-relaxed">
                    {def.effectDescription}
                  </p>
                </div>
              </div>

              {completed ? (
                <div className="rounded-lg bg-emerald-950/40 border border-emerald-500/40 px-3 py-1.5 text-xs font-bold text-emerald-300 flex items-center justify-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  پژوهش تکمیل شده است
                </div>
              ) : (
                <div className="space-y-2 pt-1 border-t border-gold-500/15">
                  {(!eraOk || !acadOk) && (
                    <div className="text-[11px] text-red-300 flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {!eraOk
                          ? `نیازمند ورود به عصر ${def.era.toLocaleString('fa-IR')}`
                          : `نیازمند دانش‌سرا سطح ${def.requiredAcademyLevel.toLocaleString('fa-IR')}`}
                      </span>
                    </div>
                  )}

                  {cost && (
                    <div className="flex flex-wrap items-center gap-2 text-[11px] tabular-nums">
                      {(['food', 'wood', 'stone', 'iron'] as ResourceKey[])
                        .filter((k) => cost[k] > 0)
                        .map((k) => (
                          <span
                            key={k}
                            className={state.resources[k] >= cost[k] ? 'text-ivory' : 'text-red-300'}
                          >
                            <span style={{ color: RESOURCE_META[k].color }}>{RESOURCE_META[k].name}:</span>{' '}
                            {formatPersianNumber(cost[k])}
                          </span>
                        ))}
                      <span className="mr-auto text-lapis-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDuration(durationSec)}
                      </span>
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={!eraOk || !acadOk || !affordable || Boolean(state.researchQueue)}
                    onClick={() => onStartResearch(id)}
                    className="persian-lapis-btn w-full py-2 rounded-xl text-xs font-extrabold disabled:opacity-45"
                  >
                    {state.researchQueue ? 'پژوهش دیگری در حال اجراست' : 'آغاز پژوهش'}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
