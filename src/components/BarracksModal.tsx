import React, { useEffect, useState } from 'react';
import { Clock, Lock, Shield, Swords, Users, Wheat } from 'lucide-react';
import {
  BUILDINGS,
  RESEARCHES,
  RESOURCE_META,
  ResourceKey,
  TROOP_IDS,
  TroopCategory,
  TroopId,
  TROOPS,
} from '../data/gameConfig';
import {
  computeSquadStats,
  formatDuration,
  formatPersianNumber,
  GameState,
  getArmyFoodSupplyCap,
  getUsedArmyFoodSupply,
} from '../engine/gameEngine';

interface BarracksModalProps {
  state: GameState;
  initialCategory?: TroopCategory;
  onTrainTroop: (troopId: TroopId, qty: number) => void;
  onSplitSquad: (troopId: TroopId, attackCount: number) => void;
}

const CATEGORIES: {
  id: TroopCategory;
  label: string;
  barracksId: 'infantry_barracks' | 'archery_range' | 'stables' | 'siege_workshop';
}[] = [
  { id: 'infantry', label: 'پیاده‌نظام', barracksId: 'infantry_barracks' },
  { id: 'archer', label: 'تیرانداز', barracksId: 'archery_range' },
  { id: 'cavalry', label: 'سواره‌نظام', barracksId: 'stables' },
  { id: 'siege', label: 'محاصره و فیل', barracksId: 'siege_workshop' },
];

export const BarracksModal: React.FC<BarracksModalProps> = ({
  state,
  initialCategory = 'infantry',
  onTrainTroop,
  onSplitSquad,
}) => {
  const [subTab, setSubTab] = useState<'train' | 'split'>('train');
  const [category, setCategory] = useState<TroopCategory>(initialCategory);
  const [quantities, setQuantities] = useState<Partial<Record<TroopId, number>>>({});

  useEffect(() => {
    setCategory(initialCategory);
  }, [initialCategory]);

  const supplyCap = getArmyFoodSupplyCap(state);
  const usedSupply = getUsedArmyFoodSupply(state);
  const supplyPct = Math.min(100, Math.round((usedSupply / Math.max(1, supplyCap)) * 100));

  const attackStats = computeSquadStats(state, state.attackSquad, false);
  const defenseStats = computeSquadStats(state, state.cityDefense, true);

  const activeCategoryMeta = CATEGORIES.find((c) => c.id === category)!;
  const activeQueue = state.troopQueues[activeCategoryMeta.barracksId];
  const troopsInCategory = TROOP_IDS.filter((id) => TROOPS[id].category === category);

  const getQty = (id: TroopId) => quantities[id] ?? 10;

  const computeMaxTrainable = (troopId: TroopId): number => {
    const t = TROOPS[troopId];
    const supplyRemaining = Math.max(0, supplyCap - usedSupply);
    const supplyMax = Math.floor(supplyRemaining / t.foodSupply);
    let resMax = Infinity;
    (['food', 'wood', 'stone', 'iron', 'gold'] as ResourceKey[]).forEach((k) => {
      if (t.trainCost[k] > 0) {
        resMax = Math.min(resMax, Math.floor(state.resources[k] / t.trainCost[k]));
      }
    });
    return Math.max(0, Math.min(supplyMax, resMax));
  };

  return (
    <div className="flex flex-col gap-3 pb-4">
      {/* Army Food Supply Hard Cap Panel */}
      <div className="persian-panel rounded-xl p-3 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-emerald-300 flex items-center gap-1.5">
            <Wheat className="w-4 h-4" />
            سقف جمعیت و جیره ارتش فعال
          </span>
          <span className="font-extrabold text-ivory tabular-nums">
            {usedSupply.toLocaleString('fa-IR')} / {supplyCap.toLocaleString('fa-IR')}
          </span>
        </div>
        <div className="h-2 rounded-full bg-obsidian-950 overflow-hidden border border-emerald-500/20">
          <div
            className={`h-full rounded-full transition-[width] duration-300 ${
              supplyPct >= 90 ? 'bg-crimson-500' : 'bg-gradient-to-l from-emerald-400 to-emerald-600'
            }`}
            style={{ width: `${supplyPct}%` }}
          />
        </div>
        <div className="text-[11px] text-parchment">
          آموزش نیروها مستقیماً با منابع اصلی (غذا، چوب، سنگ، آهن و طلا در رده‌های بالا) و تحقیق دانش‌سرا انجام می‌شود.
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-obsidian-900 border border-gold-500/25">
        <button
          type="button"
          onClick={() => setSubTab('train')}
          className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 ${
            subTab === 'train' ? 'bg-gold-500/25 text-gold-300 border border-gold-400/50' : 'text-parchment'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>آموزش نیرو (صف نامحدود)</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('split')}
          className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 ${
            subTab === 'split' ? 'bg-gold-500/25 text-gold-300 border border-gold-400/50' : 'text-parchment'
          }`}
        >
          <Swords className="w-3.5 h-3.5" />
          <span>تقسیم گروه حمله و دفاع</span>
        </button>
      </div>

      {subTab === 'train' ? (
        <>
          <div className="grid grid-cols-4 gap-1.5">
            {CATEGORIES.map((c) => {
              const qCount = state.troopQueues[c.barracksId].reduce((s, item) => s + item.quantity, 0);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategory(c.id)}
                  className={`py-2 px-1 rounded-xl text-[11px] font-bold border transition-colors ${
                    category === c.id
                      ? 'bg-gradient-to-b from-gold-500/30 to-obsidian-900 border-gold-400/60 text-gold-300'
                      : 'bg-obsidian-900/75 border-slate-700/50 text-parchment'
                  }`}
                >
                  {c.label}
                  {qCount > 0 ? (
                    <span className="block text-[10px] text-emerald-300 tabular-nums mt-0.5">
                      صف: {formatPersianNumber(qCount)}
                    </span>
                  ) : (
                    <span className="block text-[10px] text-amber-300/80 mt-0.5">آماده</span>
                  )}
                </button>
              );
            })}
          </div>

          {activeQueue.length > 0 && (
            <div className="persian-panel rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-gold-300">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  صف آموزش {BUILDINGS[activeCategoryMeta.barracksId].name}
                </span>
                <span className="tabular-nums text-ivory">
                  {formatPersianNumber(activeQueue.reduce((s, i) => s + i.quantity, 0))} نفر در صف
                </span>
              </div>
              {activeQueue.slice(0, 3).map((item, idx) => (
                <div key={item.id} className="rounded-lg bg-obsidian-950/75 px-2.5 py-1.5 flex items-center justify-between text-xs">
                  <span className="text-ivory font-medium">
                    {TROOPS[item.troopId].name} × {item.quantity.toLocaleString('fa-IR')}
                  </span>
                  <span className="text-gold-300 tabular-nums font-bold">
                    {idx === 0 ? `نفر بعدی: ${formatDuration(item.currentUnitRemainingSec)}` : 'در نوبت'}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {troopsInCategory.map((troopId) => {
              const t = TROOPS[troopId];
              const researched = (state.research[t.requiredResearch] || 0) >= 1;
              const eraUnlocked = state.era >= t.era;
              const unlocked = researched && eraUnlocked;
              const ownedTotal = (state.attackSquad[troopId] || 0) + (state.cityDefense[troopId] || 0);
              const qty = getQty(troopId);
              const maxTrain = computeMaxTrainable(troopId);

              return (
                <div key={troopId} className={`persian-panel rounded-2xl p-3 space-y-2.5 ${!unlocked ? 'opacity-80' : ''}`}>
                  <div className="flex gap-3">
                    <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-gold-500/45 bg-obsidian-950 shrink-0">
                      <img src={t.image} alt={t.name} className={`w-full h-full object-cover ${!unlocked ? 'grayscale opacity-50' : ''}`} />
                      <span className="absolute bottom-0.5 left-0.5 px-1 rounded bg-obsidian-950/90 text-[10px] font-bold text-gold-300">
                        عصر {t.era.toLocaleString('fa-IR')}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-extrabold text-ivory truncate">{t.name}</h3>
                        <span className="text-xs font-bold text-gold-300 tabular-nums shrink-0">
                          موجود: {ownedTotal.toLocaleString('fa-IR')}
                        </span>
                      </div>
                      <p className="text-[11px] text-parchment mt-0.5 leading-snug">{t.description}</p>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-[11px] tabular-nums">
                        <span className="text-red-300">حمله: {t.attack.toLocaleString('fa-IR')}</span>
                        <span className="text-sky-300">دفاع: {t.defense.toLocaleString('fa-IR')}</span>
                        <span className="text-amber-300">محاصره: {t.siegePower.toLocaleString('fa-IR')}</span>
                        <span className="text-emerald-300">جیره: {t.foodSupply.toLocaleString('fa-IR')}</span>
                      </div>
                    </div>
                  </div>

                  {!unlocked ? (
                    <div className="rounded-xl bg-obsidian-950/80 border border-slate-700/60 px-3 py-2 text-xs text-parchment flex items-center gap-2">
                      <Lock className="w-4 h-4 text-gold-400 shrink-0" />
                      <span>
                        {!eraUnlocked
                          ? `نیازمند ورود به عصر ${t.era.toLocaleString('fa-IR')} (ارتقای ارگ مرکزی)`
                          : `نیازمند پژوهش «${RESEARCHES[t.requiredResearch].name}» در دانش‌سرا`}
                      </span>
                    </div>
                  ) : (
                    <div className="space-y-2 pt-1 border-t border-gold-500/15">
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          min={1}
                          value={qty}
                          onChange={(e) => setQuantities({ ...quantities, [troopId]: Math.max(1, parseInt(e.target.value, 10) || 1) })}
                          className="w-20 rounded-lg bg-obsidian-950 border border-gold-500/35 px-2 py-1.5 text-xs font-bold text-ivory text-center tabular-nums"
                        />
                        {[10, 100, 1000].map((preset) => (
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
                          onClick={() => setQuantities({ ...quantities, [troopId]: Math.max(1, maxTrain) })}
                          className="px-2 py-1.5 rounded-lg bg-gold-500/20 border border-gold-400/40 text-[11px] font-bold text-gold-300"
                        >
                          حداکثر ({formatPersianNumber(maxTrain)})
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-parchment tabular-nums">
                        {(['food', 'wood', 'stone', 'iron', 'gold'] as ResourceKey[])
                          .filter((k) => t.trainCost[k] > 0)
                          .map((k) => {
                            const totalReq = k === 'gold' ? Number((t.trainCost[k] * qty).toFixed(1)) : Math.round(t.trainCost[k] * qty);
                            return (
                              <span key={k} className={state.resources[k] >= totalReq ? 'text-ivory' : 'text-red-300'}>
                                <span style={{ color: RESOURCE_META[k].color }}>{RESOURCE_META[k].name}:</span>{' '}
                                {k === 'gold' ? totalReq.toLocaleString('fa-IR') : formatPersianNumber(totalReq)}
                              </span>
                            );
                          })}
                        <span className="mr-auto text-gold-300">{t.trainTimeSec.toLocaleString('fa-IR')}ث / واحد</span>
                      </div>

                      <button
                        type="button"
                        disabled={maxTrain < 1 || qty > maxTrain}
                        onClick={() => onTrainTroop(troopId, qty)}
                        className="persian-gold-btn w-full py-2 rounded-xl text-xs font-extrabold"
                      >
                        افزودن {qty.toLocaleString('fa-IR')} واحد به صف آموزش
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="persian-panel rounded-xl p-3 border-crimson-500/40">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-red-300">
                <Swords className="w-4 h-4" />
                <span>گروه حمله (چالش‌ها)</span>
              </div>
              <div className="mt-2 space-y-1 text-xs tabular-nums">
                <div className="flex justify-between"><span className="text-parchment">قدرت حمله:</span><span className="font-bold text-ivory">{formatPersianNumber(attackStats.attack)}</span></div>
                <div className="flex justify-between"><span className="text-parchment">قدرت محاصره:</span><span className="font-bold text-gold-300">{formatPersianNumber(attackStats.siegePower)}</span></div>
                <div className="flex justify-between"><span className="text-parchment">تعداد نیرو:</span><span className="font-bold text-ivory">{formatPersianNumber(attackStats.totalUnits)}</span></div>
              </div>
            </div>

            <div className="persian-panel rounded-xl p-3 border-lapis-400/40">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-sky-300">
                <Shield className="w-4 h-4" />
                <span>پادگان دفاعی شهر</span>
              </div>
              <div className="mt-2 space-y-1 text-xs tabular-nums">
                <div className="flex justify-between"><span className="text-parchment">قدرت دفاع (+دیوار):</span><span className="font-bold text-ivory">{formatPersianNumber(defenseStats.defense)}</span></div>
                <div className="flex justify-between"><span className="text-parchment">پشتیبانی دیوار:</span><span className="font-bold text-emerald-300">+{(state.buildings.wall * 2).toLocaleString('fa-IR')}٪</span></div>
                <div className="flex justify-between"><span className="text-parchment">تعداد مدافع:</span><span className="font-bold text-ivory">{formatPersianNumber(defenseStats.totalUnits)}</span></div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {TROOP_IDS.filter((id) => (state.attackSquad[id] || 0) + (state.cityDefense[id] || 0) > 0).map((id) => {
              const t = TROOPS[id];
              const atk = state.attackSquad[id] || 0;
              const def = state.cityDefense[id] || 0;
              const total = atk + def;
              return (
                <div key={id} className="persian-panel rounded-xl p-3 space-y-2">
                  <div className="flex items-center gap-2.5">
                    <img src={t.image} alt={t.name} className="w-11 h-11 rounded-lg object-cover border border-gold-500/40 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-extrabold text-ivory">{t.name}</div>
                      <div className="flex items-center justify-between text-[11px] mt-0.5 tabular-nums">
                        <span className="text-red-300">حمله: {atk.toLocaleString('fa-IR')}</span>
                        <span className="text-sky-300">دفاع شهر: {def.toLocaleString('fa-IR')}</span>
                      </div>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={total}
                    value={atk}
                    onChange={(e) => onSplitSquad(id, parseInt(e.target.value, 10))}
                    className="w-full accent-[#D4AF37]"
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
