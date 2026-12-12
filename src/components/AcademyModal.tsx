import React, { useState } from 'react';
import { BookOpen, CheckCircle2, Clock, Coins, Lock, Sparkles, Swords } from 'lucide-react';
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
  const [branch, setBranch] = useState<'military' | 'economy'>('military');
  const academyLv = state.buildings.academy;

  const classUpgrades = RESEARCH_IDS.filter(
    (id) => RESEARCHES[id].branch === 'military' && RESEARCHES[id].subGroup === 'class_upgrade'
  );
  const unitUnlocks = RESEARCH_IDS.filter(
    (id) => RESEARCHES[id].branch === 'military' && RESEARCHES[id].subGroup === 'unit_unlock'
  );
  const economyTechs = RESEARCH_IDS.filter((id) => RESEARCHES[id].branch === 'economy');

  const renderCard = (id: ResearchId) => {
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
      <div key={id} className="persian-panel rounded-2xl p-3 flex flex-col justify-between gap-2.5">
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
            <div
              className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 ${
                def.branch === 'military'
                  ? 'bg-crimson-600/20 border-crimson-400/50 text-red-300'
                  : 'bg-emerald-600/20 border-emerald-400/50 text-emerald-300'
              }`}
            >
              {def.branch === 'military' ? <Swords className="w-5 h-5" /> : <Coins className="w-5 h-5" />}
            </div>
          )}

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-extrabold text-ivory truncate">{def.name}</h4>
              <span className="text-[11px] font-bold text-gold-300 tabular-nums shrink-0">
                {lv.toLocaleString('fa-IR')} / {def.maxLevel.toLocaleString('fa-IR')}
              </span>
            </div>
            <p className="text-[11px] text-parchment mt-1 leading-relaxed">{def.effectDescription}</p>
          </div>
        </div>

        {completed ? (
          <div className="rounded-lg bg-emerald-950/40 border border-emerald-500/40 px-3 py-1.5 text-xs font-bold text-emerald-300 flex items-center justify-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            پژوهش تکمیل شد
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
                    <span key={k} className={state.resources[k] >= cost[k] ? 'text-ivory' : 'text-red-300'}>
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
  };

  return (
    <div className="flex flex-col gap-3 pb-4">
      {/* Header + 2 Strictly Separate Branches (Military vs Economy) */}
      <div className="persian-panel rounded-xl p-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-lapis-500/25 border border-lapis-400/50 flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-lapis-400" />
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-gold-300">
              دانش‌سرا (سطح {academyLv.toLocaleString('fa-IR')})
            </h2>
            <p className="text-xs text-parchment">
              سرعت پژوهش: +{(academyLv * 2).toLocaleString('fa-IR')}٪ · ۲ شاخه مجزا: تحقیقات نظامی و تحقیقات اقتصادی
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-obsidian-950 border border-gold-500/30">
          <button
            type="button"
            onClick={() => setBranch('military')}
            className={`px-3.5 py-2 rounded-lg text-xs font-extrabold flex items-center gap-1.5 ${
              branch === 'military'
                ? 'bg-crimson-600/35 text-red-200 border border-crimson-400/60'
                : 'text-parchment hover:text-ivory'
            }`}
          >
            <Swords className="w-3.5 h-3.5" />
            <span>بخش نظامی</span>
          </button>
          <button
            type="button"
            onClick={() => setBranch('economy')}
            className={`px-3.5 py-2 rounded-lg text-xs font-extrabold flex items-center gap-1.5 ${
              branch === 'economy'
                ? 'bg-emerald-600/30 text-emerald-200 border border-emerald-400/60'
                : 'text-parchment hover:text-ivory'
            }`}
          >
            <Coins className="w-3.5 h-3.5" />
            <span>بخش اقتصادی</span>
          </button>
        </div>
      </div>

      {/* Active Research Queue */}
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

      {branch === 'military' ? (
        <div className="space-y-4">
          <div className="space-y-2">
            <h3 className="text-xs font-black text-red-300 px-1">
              ارتقای تخصصی مجزا برای هر رده نیرو (پیاده‌نظام، کماندار، سواره‌نظام، محاصره)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {classUpgrades.map(renderCard)}
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-black text-gold-300 px-1">
              بازگشایی نیروهای ۱۶گانه ارتش در ۴ عصر تاریخی
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {unitUnlocks.map(renderCard)}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <h3 className="text-xs font-black text-emerald-300 px-1">
            تحقیقات مجزای تولید منابع و ظرفیت انبارها (غذا، سنگ، آهن، چوب و انبار)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {economyTechs.map(renderCard)}
          </div>
        </div>
      )}
    </div>
  );
};
