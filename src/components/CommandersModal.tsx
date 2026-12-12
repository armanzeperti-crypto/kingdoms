import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Crown,
  Lock,
  Shield,
  Sparkles,
  Swords,
  UserCheck,
} from 'lucide-react';
import {
  COMMANDERS,
  COMMANDERS_BY_ID,
  CommanderSpecialty,
  SPECIALTY_META,
} from '../data/commandersData';
import { EraId, ERAS, RESOURCE_META, ResourceKey } from '../data/gameConfig';
import {
  canAfford,
  formatPersianNumber,
  GameState,
  getCommanderMissionProgress,
} from '../engine/gameEngine';

interface CommandersModalProps {
  state: GameState;
  onUnlockCommander: (commanderId: string) => void;
  onAppointCommander: (slot: 'attack' | 'defense', commanderId: string | null) => void;
  onUpgradeCommander?: (commanderId: string) => void;
}

export const CommandersModal: React.FC<CommandersModalProps> = ({
  state,
  onUnlockCommander,
  onAppointCommander,
  onUpgradeCommander,
}) => {
  const [eraFilter, setEraFilter] = useState<EraId>(state.era);
  const [specialtyFilter, setSpecialtyFilter] = useState<CommanderSpecialty | 'all'>('all');

  const attackCmd = state.attackCommanderId ? COMMANDERS_BY_ID[state.attackCommanderId] : null;
  const defenseCmd = state.defenseCommanderId ? COMMANDERS_BY_ID[state.defenseCommanderId] : null;

  const visibleList = COMMANDERS.filter(
    (c) => c.era === eraFilter && (specialtyFilter === 'all' || c.specialty === specialtyFilter)
  );

  return (
    <div className="flex flex-col gap-3 pb-4">
      {/* 2-Slot Active Appointment Bar */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        <div className="persian-panel rounded-xl p-3 border-crimson-500/45 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-12 h-12 rounded-xl overflow-hidden border border-crimson-400/70 bg-obsidian-950 shrink-0 flex items-center justify-center">
              {attackCmd ? <img src={attackCmd.portrait} alt={attackCmd.name} className="w-full h-full object-cover" /> : <Swords className="w-5 h-5 text-crimson-400" />}
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-red-300">جایگاه ۱: سردار حمله</div>
              <div className="text-sm font-black text-ivory truncate">{attackCmd ? attackCmd.name : 'منصوب نشده'}</div>
              <div className="text-[11px] text-parchment truncate">
                {attackCmd ? attackCmd.bonusSummary : 'یک سردار متخصص برای حمله انتخاب کنید'}
              </div>
            </div>
          </div>
          {attackCmd && (
            <button
              type="button"
              onClick={() => onAppointCommander('attack', null)}
              className="px-2.5 py-1 rounded-lg bg-obsidian-900 border border-slate-700 text-xs font-bold text-parchment hover:text-ivory shrink-0"
            >
              برکناری
            </button>
          )}
        </div>

        <div className="persian-panel rounded-xl p-3 border-lapis-400/45 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-12 h-12 rounded-xl overflow-hidden border border-sky-400/70 bg-obsidian-950 shrink-0 flex items-center justify-center">
              {defenseCmd ? <img src={defenseCmd.portrait} alt={defenseCmd.name} className="w-full h-full object-cover" /> : <Shield className="w-5 h-5 text-sky-400" />}
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-sky-300">جایگاه ۲: سردار دفاع شهر</div>
              <div className="text-sm font-black text-ivory truncate">{defenseCmd ? defenseCmd.name : 'منصوب نشده'}</div>
              <div className="text-[11px] text-parchment truncate">
                {defenseCmd ? defenseCmd.bonusSummary : 'یک سردار متخصص برای دفاع قلعه انتخاب کنید'}
              </div>
            </div>
          </div>
          {defenseCmd && (
            <button
              type="button"
              onClick={() => onAppointCommander('defense', null)}
              className="px-2.5 py-1 rounded-lg bg-obsidian-900 border border-slate-700 text-xs font-bold text-parchment hover:text-ivory shrink-0"
            >
              برکناری
            </button>
          )}
        </div>
      </div>

      {/* Filters: 4 Eras + 4 Troop-Class Specialties */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-obsidian-900 border border-gold-500/25">
          {([1, 2, 3, 4] as EraId[]).map((e) => (
            <button
              key={e}
              type="button"
              onClick={() => setEraFilter(e)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                eraFilter === e ? 'bg-gold-500/30 text-gold-300 border border-gold-400/60' : 'text-parchment hover:text-ivory'
              }`}
            >
              عصر {e.toLocaleString('fa-IR')} (۲۰)
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-obsidian-900 border border-slate-700/60">
          <button
            type="button"
            onClick={() => setSpecialtyFilter('all')}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold ${
              specialtyFilter === 'all' ? 'bg-obsidian-700 text-ivory' : 'text-parchment'
            }`}
          >
            همه
          </button>
          {(['infantry', 'archer', 'cavalry', 'siege'] as CommanderSpecialty[]).map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => setSpecialtyFilter(sp)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold ${
                specialtyFilter === sp ? 'bg-obsidian-700 text-ivory' : 'text-parchment'
              }`}
              style={{ color: specialtyFilter === sp ? SPECIALTY_META[sp].color : undefined }}
            >
              {SPECIALTY_META[sp].name}
            </button>
          ))}
        </div>
      </div>

      <div className="text-xs text-parchment flex flex-wrap items-center justify-between gap-2 px-1">
        <span>
          تمام ۲۰ سردار {ERAS[eraFilter].name} قدرت کلی <strong>هم‌تراز</strong> دارند و هر سردار فقط <strong>یک رده نیروی تخصصی</strong> را تقویت می‌کند.
        </span>
        <span className="font-bold text-gold-300 tabular-nums">
          آزادشده: {state.unlockedCommanderIds.length.toLocaleString('fa-IR')} / ۸۰
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {visibleList.map((cmd) => {
          const unlocked = state.unlockedCommanderIds.includes(cmd.id);
          const isAtk = state.attackCommanderId === cmd.id;
          const isDef = state.defenseCommanderId === cmd.id;
          const eraOk = state.era >= cmd.era;
          const mission = getCommanderMissionProgress(state, cmd);
          const resOk = canAfford(state.resources, cmd.unlockCost);
          const canUnlock = !unlocked && eraOk && mission.completed && resOk;
          const spMeta = SPECIALTY_META[cmd.specialty];

          return (
            <div
              key={cmd.id}
              className={`persian-panel rounded-2xl p-3 flex flex-col justify-between gap-2.5 ${
                isAtk ? 'border-crimson-400/75' : isDef ? 'border-sky-400/75' : unlocked ? 'border-gold-400/55' : 'opacity-90'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-gold-500/45 bg-obsidian-950 shrink-0">
                  <img src={cmd.portrait} alt={cmd.name} className={`w-full h-full object-cover ${!unlocked ? 'grayscale-[45%]' : ''}`} />
                  {unlocked && (
                    <span className="absolute top-0.5 right-0.5 p-0.5 rounded bg-emerald-600 text-white">
                      <UserCheck className="w-3 h-3" />
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <h3 className="text-sm font-black text-ivory truncate">{cmd.name}</h3>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md shrink-0" style={{ color: spMeta.color, backgroundColor: spMeta.bg }}>
                      {spMeta.name}
                    </span>
                  </div>
                  <div className="text-[11px] text-gold-300 font-bold">{cmd.title}</div>
                  <p className="text-[11px] text-parchment mt-1 leading-snug">{cmd.bio}</p>
                </div>
              </div>

              <div className="rounded-lg bg-obsidian-950/80 border border-gold-500/20 px-2.5 py-1.5 text-[11px] font-bold text-gold-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>{cmd.bonusSummary}</span>
              </div>

              {unlocked ? (
                <div className="space-y-1.5">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onAppointCommander('attack', isAtk ? null : cmd.id)}
                      className={`py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1 ${
                        isAtk ? 'persian-crimson-btn' : 'bg-obsidian-900 border border-crimson-500/40 text-red-200 hover:bg-obsidian-800'
                      }`}
                    >
                      <Swords className="w-3.5 h-3.5" />
                      <span>{isAtk ? 'سردار حمله فعال' : 'انتصاب حمله'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onAppointCommander('defense', isDef ? null : cmd.id)}
                      className={`py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1 ${
                        isDef ? 'persian-lapis-btn' : 'bg-obsidian-900 border border-sky-500/40 text-sky-200 hover:bg-obsidian-800'
                      }`}
                    >
                      <Shield className="w-3.5 h-3.5" />
                      <span>{isDef ? 'سردار دفاع فعال' : 'انتصاب دفاع'}</span>
                    </button>
                  </div>
                  {onUpgradeCommander && (() => {
                    const cmdLv = state.commanderLevels?.[cmd.id] || 1;
                    const booksNeed = cmdLv * 2;
                    const canBookUp = cmdLv < 10 && (state.commanderXpBooks || 0) >= booksNeed;
                    return (
                      <div className="flex items-center justify-between gap-2 rounded-lg bg-obsidian-950/75 border border-gold-500/20 px-2.5 py-1.5 text-[11px] tabular-nums">
                        <span className="text-gold-200 font-bold flex items-center gap-1">
                          <BookOpen className="w-3.5 h-3.5 text-amber-300" />
                          سطح تجربه: {cmdLv.toLocaleString('fa-IR')}/۱۰ (+{((cmdLv - 1) * 2).toLocaleString('fa-IR')}٪)
                        </span>
                        <button
                          type="button"
                          disabled={!canBookUp}
                          onClick={() => onUpgradeCommander(cmd.id)}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-black ${
                            canBookUp
                              ? 'bg-gold-500 text-obsidian-950 hover:brightness-110'
                              : 'bg-obsidian-900 text-slate-500 border border-slate-800 cursor-not-allowed'
                          }`}
                        >
                          {cmdLv >= 10 ? 'حداکثر' : `ارتقا (${booksNeed.toLocaleString('fa-IR')} کتاب)`}
                        </button>
                      </div>
                    );
                  })()}
                </div>
              ) : (
                <div className="space-y-2 pt-1 border-t border-gold-500/15">
                  <div className={`text-[11px] flex items-center justify-between gap-2 ${mission.completed ? 'text-emerald-300' : 'text-parchment'}`}>
                    <span className="flex items-center gap-1">
                      {mission.completed ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                      {cmd.mission.label}
                    </span>
                    <span className="font-bold tabular-nums shrink-0">
                      {mission.current.toLocaleString('fa-IR')} / {mission.target.toLocaleString('fa-IR')}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-[11px] tabular-nums">
                    {(['food', 'iron', 'gold'] as ResourceKey[])
                      .filter((k) => (cmd.unlockCost[k] || 0) > 0)
                      .map((k) => (
                        <span key={k} className={state.resources[k] >= (cmd.unlockCost[k] || 0) ? 'text-ivory' : 'text-red-300'}>
                          <span style={{ color: RESOURCE_META[k].color }}>{RESOURCE_META[k].name}:</span>{' '}
                          {formatPersianNumber(cmd.unlockCost[k] || 0)}
                        </span>
                      ))}
                  </div>

                  <button
                    type="button"
                    disabled={!canUnlock}
                    onClick={() => onUnlockCommander(cmd.id)}
                    className="persian-gold-btn w-full py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5"
                  >
                    <Crown className="w-3.5 h-3.5" />
                    <span>{!eraOk ? `باز در عصر ${cmd.era.toLocaleString('fa-IR')}` : 'آزادسازی سردار'}</span>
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
