import React from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Coins,
  Crown,
  Gift,
  ScrollText,
  Shield,
  Sparkles,
  Swords,
} from 'lucide-react';
import { RESOURCE_META, ResourceKey } from '../data/gameConfig';
import { COMMANDERS_BY_ID } from '../data/commandersData';
import { MAIN_QUEST_CHAPTERS } from '../data/questsData';
import {
  formatPersianNumber,
  GameState,
  getActiveMainQuestProgress,
} from '../engine/gameEngine';

interface MainQuestsModalProps {
  state: GameState;
  onClaimChapter: () => void;
  onUpgradeCommander: (commanderId: string) => void;
}

export const MainQuestsModal: React.FC<MainQuestsModalProps> = ({
  state,
  onClaimChapter,
  onUpgradeCommander,
}) => {
  const progress = getActiveMainQuestProgress(state);
  const { chapter, objectives, allCompleted, completedChapters, totalChapters } = progress;
  const pct = Math.round((completedChapters / totalChapters) * 100);

  return (
    <div className="space-y-4">
      {/* Empire Campaign Progress Banner */}
      <div className="rounded-2xl bg-gradient-to-l from-obsidian-900 via-obsidian-950 to-amber-950/35 border border-gold-400/45 p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <ScrollText className="w-5 h-5 text-gold-300" />
            <div>
              <h3 className="text-sm font-black text-gold-300">مسیر زنجیره‌ای ماموریت‌های اصلی (تا ارگ سطح ۴۰)</h3>
              <p className="text-[11px] text-parchment">
                هر فصل با پیشرفت ارگ، دانش‌سرا، سرداران و ۴۰ چالش تاریخی باز شده و جوایز متناسب با عصر شما می‌دهد.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs font-extrabold tabular-nums">
            <span className="px-2.5 py-1 rounded-lg bg-amber-950/70 border border-gold-400/45 text-gold-200 flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5 text-amber-300" />
              کتاب تجربه سردار: {(state.commanderXpBooks || 0).toLocaleString('fa-IR')}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-crimson-950/60 border border-crimson-400/45 text-red-200 flex items-center gap-1">
              <Swords className="w-3.5 h-3.5 text-amber-300" />
              تجهیزات جنگی: +{(state.warEquipmentLevel || 0).toLocaleString('fa-IR')}٪
            </span>
          </div>
        </div>
        <div className="h-2.5 rounded-full bg-obsidian-950 border border-gold-500/25 overflow-hidden">
          <div
            className="h-full bg-gradient-to-l from-gold-300 via-amber-400 to-emerald-400 transition-[width] duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="mt-1 flex justify-between text-[10px] text-parchment tabular-nums">
          <span>فصل‌های تکمیل‌شده: {completedChapters.toLocaleString('fa-IR')} از {totalChapters.toLocaleString('fa-IR')}</span>
          <span>{pct.toLocaleString('fa-IR')}٪ مسیر تا شاهنشاه جاودان</span>
        </div>
      </div>

      {/* Active Chapter Details */}
      {chapter ? (
        <div className="rounded-2xl bg-obsidian-950/90 border border-gold-400/50 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gold-500/20 pb-2.5">
            <div>
              <div className="text-[11px] font-bold text-gold-300">{chapter.subtitle}</div>
              <h4 className="text-base font-black text-ivory flex items-center gap-1.5">
                <Crown className="w-4 h-4 text-gold-300" />
                {chapter.title}
              </h4>
            </div>
            <button
              type="button"
              onClick={onClaimChapter}
              disabled={!allCompleted}
              className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all ${
                allCompleted
                  ? 'bg-gradient-to-l from-emerald-500 to-emerald-600 text-white shadow-lg hover:brightness-110 animate-pulse'
                  : 'bg-obsidian-900 text-slate-400 border border-slate-700 cursor-not-allowed'
              }`}
            >
              <Gift className="w-4 h-4" />
              <span>{allCompleted ? 'دریافت جایزه و ورود به فصل بعد' : 'اهداف این فصل را کامل کنید'}</span>
            </button>
          </div>

          {/* 3 Chapter Objectives */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {objectives.map((obj) => {
              const opct = Math.min(100, Math.round((obj.current / Math.max(1, obj.target)) * 100));
              return (
                <div
                  key={obj.id}
                  className={`rounded-xl p-3 border ${
                    obj.done
                      ? 'bg-emerald-950/35 border-emerald-400/50'
                      : 'bg-obsidian-900/90 border-gold-500/25'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="text-xs font-bold text-ivory leading-snug">{obj.label}</span>
                    {obj.done && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                  </div>
                  <div className="h-1.5 rounded-full bg-obsidian-950 overflow-hidden mb-1">
                    <div
                      className={`h-full ${obj.done ? 'bg-emerald-400' : 'bg-gold-400'}`}
                      style={{ width: `${opct}%` }}
                    />
                  </div>
                  <div className="text-[10px] text-parchment tabular-nums text-left">
                    {obj.current.toLocaleString('fa-IR')} / {obj.target.toLocaleString('fa-IR')}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Scaled Chapter Rewards */}
          <div className="rounded-xl bg-obsidian-900/80 border border-gold-500/25 p-3">
            <div className="text-[11px] font-extrabold text-gold-300 mb-2 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>جوایز متناسب با سطح این فصل:</span>
            </div>
            <div className="flex flex-wrap gap-2 text-xs font-extrabold tabular-nums">
              {(['food', 'wood', 'stone', 'iron', 'gold'] as ResourceKey[]).map((k) => {
                const amt = chapter.rewards.resources[k];
                if (!amt) return null;
                return (
                  <span
                    key={k}
                    className="px-2.5 py-1 rounded-lg bg-obsidian-950 border border-slate-700/80 flex items-center gap-1"
                    style={{ color: RESOURCE_META[k].color }}
                  >
                    {k === 'gold' && <Coins className="w-3.5 h-3.5" />}
                    +{formatPersianNumber(amt)} {RESOURCE_META[k].name}
                  </span>
                );
              })}
              <span className="px-2.5 py-1 rounded-lg bg-amber-950/60 border border-gold-400/45 text-gold-200 flex items-center gap-1">
                <BookOpen className="w-3.5 h-3.5 text-amber-300" />
                +{chapter.rewards.commanderXpBooks.toLocaleString('fa-IR')} کتاب تجربه سردار
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-crimson-950/50 border border-crimson-400/45 text-red-200 flex items-center gap-1">
                <Shield className="w-3.5 h-3.5 text-amber-300" />
                {chapter.rewards.equipmentName} (+{chapter.rewards.warEquipmentCrate.toLocaleString('fa-IR')}٪ قدرت ارتش)
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl bg-emerald-950/40 border border-emerald-400/50 p-5 text-center space-y-2">
          <Award className="w-10 h-10 text-gold-300 mx-auto" />
          <h4 className="text-base font-black text-gold-300">تمامی ۴۰ فصل شاهنشاهی با افتخار تکمیل شدند!</h4>
          <p className="text-xs text-parchment">اکنون می‌توانید در دیوان‌خانه تاج‌گذاری مجدد (Prestige) را آغاز کنید.</p>
        </div>
      )}

      {/* Spend Commander XP Books Directly on Unlocked Commanders */}
      {state.unlockedCommanderIds.length > 0 && (
        <div className="rounded-2xl bg-obsidian-950/85 border border-gold-500/30 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-black text-gold-300 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4" />
              <span>ارتقای سطح سرداران با کتاب تجربه (+۲٪ قدرت تخصصی در هر سطح، تا سطح ۱۰)</span>
            </h4>
            <span className="text-[11px] font-bold text-amber-300 tabular-nums">
              موجودی: {(state.commanderXpBooks || 0).toLocaleString('fa-IR')} کتاب
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-56 overflow-y-auto pr-1">
            {state.unlockedCommanderIds.map((cid) => {
              const cmd = COMMANDERS_BY_ID[cid];
              if (!cmd) return null;
              const lv = state.commanderLevels?.[cid] || 1;
              const cost = lv * 2;
              const canLv = lv < 10 && (state.commanderXpBooks || 0) >= cost;
              return (
                <div
                  key={cid}
                  className="rounded-xl bg-obsidian-900 border border-slate-700/80 p-2.5 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-xs font-black text-ivory">{cmd.name}</div>
                    <div className="text-[10px] text-gold-300 tabular-nums">
                      سطح {lv.toLocaleString('fa-IR')} / ۱۰ (+{((lv - 1) * 2).toLocaleString('fa-IR')}٪ اضافه)
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!canLv}
                    onClick={() => onUpgradeCommander(cid)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-black tabular-nums ${
                      canLv
                        ? 'bg-gold-500 text-obsidian-950 hover:brightness-110'
                        : 'bg-obsidian-950 text-slate-500 border border-slate-800 cursor-not-allowed'
                    }`}
                  >
                    {lv >= 10 ? 'حداکثر' : `ارتقا (${cost.toLocaleString('fa-IR')} کتاب)`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Roadmap Preview of Upcoming Chapters */}
      <div className="rounded-2xl bg-obsidian-950/75 border border-gold-500/20 p-3">
        <div className="text-xs font-black text-parchment mb-2">نقشه راه فصل‌های آینده تا سطح ۴۰ ارگ</div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-h-40 overflow-y-auto pr-1">
          {MAIN_QUEST_CHAPTERS.map((ch) => {
            const done = ch.chapter <= completedChapters;
            const current = ch.chapter === completedChapters + 1;
            return (
              <div
                key={ch.chapter}
                className={`rounded-lg px-2.5 py-1.5 border text-[10px] ${
                  done
                    ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
                    : current
                      ? 'bg-amber-950/45 border-gold-400 text-gold-200 font-extrabold'
                      : 'bg-obsidian-900/70 border-slate-800 text-slate-400'
                }`}
              >
                <div className="tabular-nums font-black">فصل {ch.chapter.toLocaleString('fa-IR')}</div>
                <div className="truncate">{ch.title}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
