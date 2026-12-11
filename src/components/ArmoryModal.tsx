import React, { useState } from 'react';
import { Clock, Flame, Lock, Wrench } from 'lucide-react';
import {
  RESEARCHES,
  RESOURCE_META,
  ResourceKey,
  TROOP_IDS,
  TroopId,
  TROOPS,
} from '../data/gameConfig';
import { formatDuration, formatPersianNumber, GameState } from '../engine/gameEngine';

interface ArmoryModalProps {
  state: GameState;
  onCraftWeapon: (troopId: TroopId, qty: number) => void;
}

export const ArmoryModal: React.FC<ArmoryModalProps> = ({ state, onCraftWeapon }) => {
  const [quantities, setQuantities] = useState<Partial<Record<TroopId, number>>>({});
  const armoryLv = state.buildings.armory;
  const speedBonusPct = armoryLv * 3;

  const getQty = (id: TroopId) => quantities[id] ?? 10;

  const computeMaxCraftable = (troopId: TroopId): number => {
    const t = TROOPS[troopId];
    let maxQty = Infinity;
    (['food', 'wood', 'stone', 'iron', 'gold'] as ResourceKey[]).forEach((k) => {
      if (t.weaponCost[k] > 0) {
        maxQty = Math.min(maxQty, Math.floor(state.resources[k] / t.weaponCost[k]));
      }
    });
    return Number.isFinite(maxQty) ? Math.max(0, maxQty) : 0;
  };

  const totalQueuedWeapons = state.weaponQueue.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="flex flex-col gap-3 pb-4">
      {/* Armory Header & Passive Speed Bonus */}
      <div className="persian-panel rounded-xl p-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center">
            <Flame className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-gold-300">
              اسلحه‌سازی شاهی (سطح {armoryLv.toLocaleString('fa-IR')})
            </h2>
            <p className="text-xs text-parchment">
              سرعت آهنگری: +{speedBonusPct.toLocaleString('fa-IR')}٪ · صف تولید متوالی نامحدود
            </p>
          </div>
        </div>
      </div>

      {/* Active Weapon Queue */}
      {state.weaponQueue.length > 0 && (
        <div className="persian-panel rounded-xl p-3 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-gold-300">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              کوره‌های فعال اسلحه‌سازی
            </span>
            <span className="tabular-nums text-ivory">
              {formatPersianNumber(totalQueuedWeapons)} قبضه در صف
            </span>
          </div>
          {state.weaponQueue.slice(0, 4).map((item, idx) => (
            <div
              key={item.id}
              className="rounded-lg bg-obsidian-950/75 px-2.5 py-1.5 flex items-center justify-between text-xs"
            >
              <span className="text-ivory truncate">
                {TROOPS[item.troopId].weaponName} × {item.quantity.toLocaleString('fa-IR')}
              </span>
              <span className="text-amber-300 tabular-nums font-bold shrink-0 mr-2">
                {idx === 0 ? formatDuration(item.currentUnitRemainingSec) : 'در نوبت'}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* 16 Weapons List */}
      <div className="space-y-2.5">
        {TROOP_IDS.map((troopId) => {
          const t = TROOPS[troopId];
          const researched = (state.research[t.requiredResearch] || 0) >= 1;
          const stock = state.weapons[troopId] || 0;
          const qty = getQty(troopId);
          const maxCraft = computeMaxCraftable(troopId);
          const craftSecPerUnit = Math.max(1, Number((t.weaponCraftTimeSec / (1 + armoryLv * 0.03)).toFixed(1)));

          return (
            <div
              key={troopId}
              className={`persian-panel rounded-2xl p-3 space-y-2.5 ${!researched ? 'opacity-70' : ''}`}
            >
              <div className="flex items-center gap-3">
                <img
                  src={t.image}
                  alt={t.weaponName}
                  className={`w-14 h-14 rounded-xl object-cover border border-gold-500/40 shrink-0 ${
                    !researched ? 'grayscale opacity-50' : ''
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-extrabold text-ivory truncate">{t.weaponName}</h3>
                    <span className="text-xs font-bold text-gold-300 tabular-nums shrink-0">
                      موجود: {stock.toLocaleString('fa-IR')}
                    </span>
                  </div>
                  <div className="text-[11px] text-parchment mt-0.5">
                    مخصوص: {t.name} (عصر {t.era.toLocaleString('fa-IR')})
                  </div>
                  <div className="flex flex-wrap gap-2 mt-1 text-[11px] tabular-nums">
                    {(['wood', 'stone', 'iron'] as ResourceKey[])
                      .filter((k) => t.weaponCost[k] > 0)
                      .map((k) => (
                        <span key={k} className="text-ivory/90">
                          <span style={{ color: RESOURCE_META[k].color }}>{RESOURCE_META[k].name}:</span>{' '}
                          {formatPersianNumber(t.weaponCost[k] * qty)}
                        </span>
                      ))}
                    <span className="mr-auto text-amber-300">
                      {craftSecPerUnit.toLocaleString('fa-IR')}ث/قبضه
                    </span>
                  </div>
                </div>
              </div>

              {!researched ? (
                <div className="rounded-lg bg-obsidian-950/75 px-3 py-1.5 text-[11px] text-parchment flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-gold-400" />
                  <span>پیش‌نیاز دانش‌سرا: {RESEARCHES[t.requiredResearch].name}</span>
                </div>
              ) : (
                <div className="space-y-2 pt-1 border-t border-gold-500/15">
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={1}
                      value={qty}
                      onChange={(e) =>
                        setQuantities({
                          ...quantities,
                          [troopId]: Math.max(1, parseInt(e.target.value, 10) || 1),
                        })
                      }
                      className="w-20 rounded-lg bg-obsidian-950 border border-gold-500/35 px-2 py-1.5 text-xs font-bold text-ivory text-center tabular-nums"
                    />
                    {[10, 100, 500].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setQuantities({ ...quantities, [troopId]: preset })}
                        className="px-2 py-1.5 rounded-lg bg-obsidian-800 border border-slate-700 text-[11px] font-bold text-parchment hover:text-ivory tabular-nums"
                      >
                        {preset.toLocaleString('fa-IR')}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        setQuantities({ ...quantities, [troopId]: Math.max(1, maxCraft) })
                      }
                      className="px-2 py-1.5 rounded-lg bg-gold-500/20 border border-gold-400/40 text-[11px] font-bold text-gold-300"
                    >
                      حداکثر ({formatPersianNumber(maxCraft)})
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={maxCraft < 1 || qty > maxCraft}
                    onClick={() => onCraftWeapon(troopId, qty)}
                    className="persian-gold-btn w-full py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5"
                  >
                    <Wrench className="w-3.5 h-3.5" />
                    <span>ساخت {qty.toLocaleString('fa-IR')} قبضه سلاح</span>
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
