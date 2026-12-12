import React, { useState } from 'react';
import {
  ArrowLeftRight,
  CheckCircle2,
  Coins,
  Crown,
  PlayCircle,
  Scale,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import {
  GOLD_PACKS,
  MAX_REWARDED_ADS_PER_DAY,
  RESOURCE_META,
  ResourceKey,
  REWARDED_AD_GOLD_REWARD,
  SEASONS,
} from '../data/gameConfig';
import {
  formatPersianNumber,
  GameState,
  getCurrentSeason,
  getMarketRates,
} from '../engine/gameEngine';

interface MarketModalProps {
  state: GameState;
  onTrade: (resource: Exclude<ResourceKey, 'gold'>, mode: 'buy' | 'sell', amount: number) => void;
  onWatchRewardedAd: () => Promise<void>;
  onBuyGoldPack: (packId: string) => Promise<void>;
  busyPayment: boolean;
}

const TRADE_RESOURCES: Exclude<ResourceKey, 'gold'>[] = ['food', 'wood', 'stone', 'iron'];

export const MarketModal: React.FC<MarketModalProps> = ({
  state,
  onTrade,
  onWatchRewardedAd,
  onBuyGoldPack,
  busyPayment,
}) => {
  const [selectedRes, setSelectedRes] = useState<Exclude<ResourceKey, 'gold'>>('food');
  const [amount, setAmount] = useState<number>(500);

  const season = SEASONS[getCurrentSeason(state)];
  const rates = getMarketRates(state, selectedRes);
  const buyGoldCost = Number(((amount / 100) * rates.buyGoldPer100).toFixed(2));
  const sellGoldEarned = Number(
    ((amount / 100) * rates.sellGoldPer100 * season.modifiers.marketValueMult).toFixed(2)
  );
  const buyReceiveQty = Math.round(amount * season.modifiers.marketValueMult);
  const adsRemaining = Math.max(0, MAX_REWARDED_ADS_PER_DAY - state.adsWatchedToday);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pb-4">
      {/* Left: Resource Buy/Sell Market */}
      <div className="space-y-3">
        <div className="persian-panel rounded-xl p-3 flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-gold-500/20 border border-gold-400/50 flex items-center justify-center shrink-0">
            <Scale className="w-5 h-5 text-gold-300" />
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-gold-300">
              بازار بزرگ شاهنشاهی (سطح {state.buildings.market.toLocaleString('fa-IR')})
            </h2>
            <p className="text-[11px] text-parchment">
              فروش همواره ۳۵٪ ارزان‌تر از خرید است · خرید مستقیم سرباز با طلا غیرمجاز است
            </p>
          </div>
        </div>

        {season.id === 'autumn' && (
          <div className="rounded-xl bg-amber-950/40 border border-amber-500/45 px-3 py-2 text-xs font-bold text-amber-300 flex items-center gap-2">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>پاداش فصل پاییز فعال است: +۲۰٪ سود و ارزش معاملات بازار!</span>
          </div>
        )}

        <div className="grid grid-cols-4 gap-1.5">
          {TRADE_RESOURCES.map((res) => (
            <button
              key={res}
              type="button"
              onClick={() => setSelectedRes(res)}
              className={`py-2 px-1 rounded-xl border text-xs font-bold transition-colors ${
                selectedRes === res
                  ? 'bg-gold-500/25 border-gold-400/60 text-gold-300'
                  : 'bg-obsidian-900 border-slate-700/50 text-parchment'
              }`}
            >
              <span style={{ color: RESOURCE_META[res].color }}>{RESOURCE_META[res].name}</span>
            </button>
          ))}
        </div>

        <div className="persian-panel rounded-2xl p-3.5 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-parchment">مقدار مبادله ({RESOURCE_META[selectedRes].name}):</span>
            <span className="font-bold text-ivory tabular-nums">
              موجودی انبار: {formatPersianNumber(state.resources[selectedRes])}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            {[100, 500, 2000, 5000].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setAmount(val)}
                className={`py-1.5 rounded-lg text-xs font-bold tabular-nums border ${
                  amount === val
                    ? 'bg-gold-500/30 border-gold-400 text-gold-300'
                    : 'bg-obsidian-950 border-slate-700/60 text-parchment'
                }`}
              >
                {val.toLocaleString('fa-IR')}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <div className="rounded-xl bg-obsidian-950/85 border border-emerald-500/30 p-3 space-y-2">
              <div className="text-xs font-bold text-emerald-300">خرید با طلا</div>
              <div className="text-[11px] text-parchment tabular-nums">
                دریافتی: <strong className="text-ivory">{formatPersianNumber(buyReceiveQty)}</strong>
              </div>
              <div className="text-xs font-extrabold text-gold-300 tabular-nums">
                هزینه: {buyGoldCost.toLocaleString('fa-IR')} طلا
              </div>
              <button
                type="button"
                disabled={state.resources.gold < buyGoldCost}
                onClick={() => onTrade(selectedRes, 'buy', amount)}
                className="persian-gold-btn w-full py-2 rounded-lg text-xs font-extrabold"
              >
                خرید منبع
              </button>
            </div>

            <div className="rounded-xl bg-obsidian-950/85 border border-amber-500/30 p-3 space-y-2">
              <div className="text-xs font-bold text-amber-300 flex items-center justify-between">
                <span>فروش (-۳۵٪)</span>
                <ArrowLeftRight className="w-3.5 h-3.5" />
              </div>
              <div className="text-[11px] text-parchment tabular-nums">
                پرداختی: <strong className="text-ivory">{formatPersianNumber(amount)}</strong>
              </div>
              <div className="text-xs font-extrabold text-gold-300 tabular-nums">
                دریافتی: +{sellGoldEarned.toLocaleString('fa-IR')} طلا
              </div>
              <button
                type="button"
                disabled={state.resources[selectedRes] < amount}
                onClick={() => onTrade(selectedRes, 'sell', amount)}
                className="persian-lapis-btn w-full py-2 rounded-lg text-xs font-extrabold disabled:opacity-45"
              >
                فروش منبع
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Scarce Gold Treasury (Tapsell + Exact 5 Cafe Bazaar / Myket Rial Packs) */}
      <div className="persian-panel rounded-2xl p-3.5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-gold-300 flex items-center gap-1.5">
            <Coins className="w-4 h-4" />
            خزانه طلا (کافه‌بازار / مایکت و تپسل)
          </h3>
          <span className="text-xs font-bold text-ivory tabular-nums">
            طلای شما: {state.resources.gold.toLocaleString('fa-IR')}
          </span>
        </div>

        {/* Tapsell Rewarded Ad (Max 3/day) */}
        <div className="rounded-xl bg-gradient-to-l from-gold-600/20 to-obsidian-950 border border-gold-400/45 p-3 flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-extrabold text-ivory">
              تبلیغ جایزه‌دار تپسل (+{REWARDED_AD_GOLD_REWARD.toLocaleString('fa-IR')} سکه طلا)
            </div>
            <div className="text-[11px] text-parchment tabular-nums mt-0.5">
              سهمیه روزانه: {adsRemaining.toLocaleString('fa-IR')} از {MAX_REWARDED_ADS_PER_DAY.toLocaleString('fa-IR')} بار باقی‌مانده
            </div>
          </div>
          <button
            type="button"
            disabled={adsRemaining <= 0 || busyPayment}
            onClick={onWatchRewardedAd}
            className="persian-gold-btn px-3 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 shrink-0"
          >
            <PlayCircle className="w-4 h-4" />
            <span>{busyPayment ? 'در حال پخش...' : 'دریافت طلا'}</span>
          </button>
        </div>

        {/* 5 Exact Rial Packs */}
        <div className="space-y-2">
          <div className="text-xs font-bold text-parchment flex items-center gap-1.5">
            <ShoppingBag className="w-3.5 h-3.5 text-emerald-400" />
            بسته‌های طلا و مهر سلطنتی (کافه‌بازار / مایکت)
          </div>
          {GOLD_PACKS.map((pack) => {
            const ownedSeal = pack.grantsRoyalSeal && state.hasRoyalSeal;
            return (
              <div
                key={pack.id}
                className={`rounded-xl px-3 py-2.5 border flex items-center justify-between gap-2 ${
                  pack.grantsRoyalSeal
                    ? 'bg-gradient-to-l from-gold-600/25 via-obsidian-950 to-lapis-600/20 border-gold-400/65'
                    : 'bg-obsidian-950/85 border-gold-500/25'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-ivory flex items-center gap-1.5 flex-wrap">
                    {pack.grantsRoyalSeal && <Crown className="w-3.5 h-3.5 text-gold-300 shrink-0" />}
                    <span>{pack.title}</span>
                    {pack.bonusLabel && (
                      <span className="text-[10px] font-bold text-gold-300 bg-gold-500/20 px-1.5 py-0.5 rounded">
                        {pack.bonusLabel}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-parchment mt-0.5">
                    {pack.subtitle || `+${pack.goldAmount.toLocaleString('fa-IR')} سکه طلای خالص`}
                  </div>
                </div>
                {ownedSeal ? (
                  <span className="text-xs font-extrabold text-emerald-300 flex items-center gap-1 shrink-0">
                    <CheckCircle2 className="w-4 h-4" /> فعال
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={busyPayment}
                    onClick={() => onBuyGoldPack(pack.id)}
                    className="persian-lapis-btn px-3 py-1.5 rounded-lg text-xs font-bold shrink-0"
                  >
                    {pack.priceToman}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
