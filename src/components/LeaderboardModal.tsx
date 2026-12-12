import React from 'react';
import { Award, Coins, Crown, Medal, Trophy } from 'lucide-react';
import { ERAS, WEEKLY_LEADERBOARD_PRIZES } from '../data/gameConfig';
import {
  formatPersianNumber,
  GameState,
  getNationalLeaderboard,
  getWeekKey,
} from '../engine/gameEngine';

interface LeaderboardModalProps {
  state: GameState;
  onClaimWeeklyReward: () => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  state,
  onClaimWeeklyReward,
}) => {
  const { entries, playerRank, playerPower, eligibleWeeklyGold } = getNationalLeaderboard(state);
  const alreadyClaimed = state.lastLeaderboardClaimWeek === getWeekKey(Date.now());

  return (
    <div className="flex flex-col gap-3 pb-4">
      {/* Player Standing & Weekly Gold Reward */}
      <div className="persian-panel rounded-2xl p-3.5 flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gold-500/20 border border-gold-400/60 flex items-center justify-center shrink-0">
            <Trophy className="w-6 h-6 text-gold-300" />
          </div>
          <div>
            <h2 className="text-base font-black text-gold-300">
              تالار افتخارات ۵۰ فرمانروای برتر کشور
            </h2>
            <div className="text-xs text-parchment mt-0.5 tabular-nums">
              رتبه فعلی شما: <strong className="text-ivory">رتبه {playerRank.toLocaleString('fa-IR')}</strong> · قدرت کل امپراتوری:{' '}
              <strong className="text-emerald-300">{formatPersianNumber(playerPower)}</strong>
            </div>
          </div>
        </div>

        <button
          type="button"
          disabled={alreadyClaimed || eligibleWeeklyGold <= 0}
          onClick={onClaimWeeklyReward}
          className="persian-gold-btn px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 shrink-0"
        >
          <Coins className="w-4 h-4" />
          <span>
            {alreadyClaimed
              ? 'جایزه این هفته دریافت شد'
              : eligibleWeeklyGold > 0
                ? `دریافت جایزه هفتگی (+${eligibleWeeklyGold.toLocaleString('fa-IR')} طلا)`
                : 'وارد ۵۰ نفر برتر شوید'}
          </span>
        </button>
      </div>

      {/* Weekly Gold Prize Tiers */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {WEEKLY_LEADERBOARD_PRIZES.map((tier) => (
          <div
            key={tier.rangeLabel}
            className="rounded-xl bg-obsidian-900/90 border border-gold-500/25 px-3 py-2 text-center"
          >
            <div className="text-[11px] font-bold text-parchment">{tier.rangeLabel}</div>
            <div className="text-xs font-black text-gold-300 mt-0.5 tabular-nums">
              +{tier.gold.toLocaleString('fa-IR')} سکه طلا / هفته
            </div>
          </div>
        ))}
      </div>

      {/* Top 50 Table */}
      <div className="persian-panel rounded-2xl overflow-hidden">
        <div className="grid grid-cols-12 px-3 py-2 bg-obsidian-950/90 border-b border-gold-500/25 text-[11px] font-extrabold text-gold-300">
          <div className="col-span-2">رتبه</div>
          <div className="col-span-4">فرمانروا</div>
          <div className="col-span-3">عصر و ارگ</div>
          <div className="col-span-3 text-left">قدرت امپراتوری</div>
        </div>
        <div className="max-h-[48vh] overflow-y-auto divide-y divide-gold-500/10">
          {entries.map((entry) => (
            <div
              key={`${entry.rank}-${entry.name}`}
              className={`grid grid-cols-12 items-center px-3 py-2 text-xs tabular-nums ${
                entry.isPlayer
                  ? 'bg-gold-500/20 font-extrabold text-ivory'
                  : 'hover:bg-obsidian-900/60 text-ivory/90'
              }`}
            >
              <div className="col-span-2 flex items-center gap-1 font-black">
                {entry.rank <= 3 ? (
                  <Medal
                    className={`w-4 h-4 ${
                      entry.rank === 1
                        ? 'text-gold-300'
                        : entry.rank === 2
                          ? 'text-slate-300'
                          : 'text-amber-500'
                    }`}
                  />
                ) : null}
                <span>{entry.rank.toLocaleString('fa-IR')}</span>
              </div>
              <div className="col-span-4 truncate flex items-center gap-1">
                <span>{entry.name}</span>
                {entry.prestige > 0 && (
                  <span
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-lapis-500/25 border border-lapis-400/50 text-[10px] text-lapis-400"
                    title="نشان تاج‌گذاری مجدد (Prestige)"
                  >
                    <Award className="w-2.5 h-2.5" />
                    {entry.prestige.toLocaleString('fa-IR')}
                  </span>
                )}
              </div>
              <div className="col-span-3 text-[11px] text-parchment truncate flex items-center gap-1">
                <Crown className="w-3 h-3 text-gold-400 shrink-0" />
                <span>
                  {ERAS[entry.era].name.split(' ')[1] || ERAS[entry.era].name} · ارگ{' '}
                  {entry.citadelLevel.toLocaleString('fa-IR')}
                </span>
              </div>
              <div className="col-span-3 text-left font-black text-gold-300">
                {formatPersianNumber(entry.power)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
