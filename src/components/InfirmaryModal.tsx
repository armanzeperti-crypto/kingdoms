import React from 'react';
import { Clock, HeartPulse, ShieldPlus } from 'lucide-react';
import { RESOURCE_META, ResourceKey, TROOP_IDS, TroopId, TROOPS } from '../data/gameConfig';
import {
  formatDuration,
  formatPersianNumber,
  GameState,
  getInfirmaryCapacity,
  getTotalWoundedCount,
} from '../engine/gameEngine';

interface InfirmaryModalProps {
  state: GameState;
  onHealTroop: (troopId: TroopId, qty: number) => void;
}

export const InfirmaryModal: React.FC<InfirmaryModalProps> = ({ state, onHealTroop }) => {
  const cap = getInfirmaryCapacity(state);
  const totalWounded = getTotalWoundedCount(state);
  const woundedList = TROOP_IDS.filter((id) => (state.wounded[id] || 0) > 0);
  const pct = Math.min(100, Math.round((totalWounded / Math.max(1, cap)) * 100));

  return (
    <div className="flex flex-col gap-3 pb-4">
      {/* Infirmary Header & Capacity Bar */}
      <div className="persian-panel rounded-xl p-3.5 space-y-2.5">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/45 flex items-center justify-center">
            <HeartPulse className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="flex-1">
            <h2 className="text-sm font-extrabold text-gold-300">
              طبیب‌خانه سلطنتی (سطح {state.buildings.infirmary.toLocaleString('fa-IR')})
            </h2>
            <p className="text-[11px] text-parchment">
              نجات مجروحین نبرد تا سقف ظرفیت · درمان با ۱/۳ هزینه و ۱/۳ زمان آموزش
            </p>
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs tabular-nums">
            <span className="text-parchment">ظرفیت تخت مجروحین:</span>
            <span className="font-bold text-emerald-300">
              {totalWounded.toLocaleString('fa-IR')} / {cap.toLocaleString('fa-IR')}
            </span>
          </div>
          <div className="h-2 rounded-full bg-obsidian-950 overflow-hidden">
            <div
              className="h-full bg-gradient-to-l from-emerald-400 to-emerald-600 rounded-full"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Active Healing Queue */}
      {state.healQueue.length > 0 && (
        <div className="persian-panel rounded-xl p-3 space-y-2">
          <div className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
            <Clock className="w-4 h-4" />
            در حال مداوا و بازگشت به پادگان
          </div>
          {state.healQueue.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-lg bg-obsidian-950/75 px-3 py-1.5 flex items-center justify-between text-xs"
            >
              <span className="text-ivory font-medium">
                {TROOPS[item.troopId].name} × {item.quantity.toLocaleString('fa-IR')}
              </span>
              <span className="text-emerald-300 tabular-nums font-bold">
                {idx === 0 ? formatDuration(item.currentUnitRemainingSec) : 'در نوبت'}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Wounded Soldiers List */}
      {woundedList.length === 0 ? (
        <div className="persian-panel rounded-2xl p-6 text-center space-y-2">
          <ShieldPlus className="w-8 h-8 text-emerald-400/75 mx-auto" />
          <div className="text-sm font-bold text-ivory">طبیب‌خانه آرام است</div>
          <p className="text-xs text-parchment">
            هم‌اکنون سرباز مجروحی وجود ندارد. در نبردها و شبیخون‌ها، سربازان آسیب‌دیده تا سقف ظرفیت اینجا منتقل می‌شوند.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {woundedList.map((id) => {
            const t = TROOPS[id];
            const count = state.wounded[id] || 0;
            const foodCost = Math.max(1, Math.round((t.trainCost.food * count) / 3));
            const woodCost = Math.round((t.trainCost.wood * count) / 3);
            const ironCost = Math.round((t.trainCost.iron * count) / 3);
            const canPay =
              state.resources.food >= foodCost &&
              state.resources.wood >= woodCost &&
              state.resources.iron >= ironCost;

            return (
              <div key={id} className="persian-panel rounded-2xl p-3 space-y-2.5">
                <div className="flex items-center gap-3">
                  <img
                    src={t.image}
                    alt={t.name}
                    className="w-14 h-14 rounded-xl object-cover border border-emerald-500/40 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-extrabold text-ivory">{t.name}</h3>
                      <span className="text-xs font-bold text-red-300 tabular-nums">
                        مجروح: {count.toLocaleString('fa-IR')}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-1.5 text-[11px] tabular-nums">
                      {(
                        [
                          ['food', foodCost],
                          ['wood', woodCost],
                          ['iron', ironCost],
                        ] as [ResourceKey, number][]
                      )
                        .filter(([, v]) => v > 0)
                        .map(([k, v]) => (
                          <span key={k}>
                            <span style={{ color: RESOURCE_META[k].color }}>{RESOURCE_META[k].name}:</span>{' '}
                            {formatPersianNumber(v)}
                          </span>
                        ))}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!canPay}
                  onClick={() => onHealTroop(id, count)}
                  className="persian-gold-btn w-full py-2 rounded-xl text-xs font-extrabold"
                >
                  مداوای فوری همه ({count.toLocaleString('fa-IR')} سرباز · ۱/۳ هزینه)
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
