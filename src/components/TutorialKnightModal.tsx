import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Coins, Gift, Sparkles } from 'lucide-react';
import {
  EraOnboardingGuide,
  RESOURCE_META,
  ResourceKey,
  TutorialStepDefinition,
} from '../data/gameConfig';
import { formatPersianNumber } from '../engine/gameEngine';

interface TutorialKnightModalProps {
  mode: 'tutorial' | 'era';
  tutorialStep?: TutorialStepDefinition;
  stepReady?: boolean;
  totalSteps?: number;
  eraGuide?: EraOnboardingGuide;
  onAcknowledge: () => void;
  onDismissForNow?: () => void;
}

export const TutorialKnightModal: React.FC<TutorialKnightModalProps> = ({
  mode,
  tutorialStep,
  stepReady = false,
  totalSteps = 8,
  eraGuide,
  onAcknowledge,
  onDismissForNow,
}) => {
  const title = mode === 'era' ? eraGuide?.title : tutorialStep?.title;
  const message = mode === 'era' ? eraGuide?.knightMessage : tutorialStep?.knightMessage;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.94, opacity: 0, y: 12 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="w-full max-w-2xl persian-panel rounded-2xl border-2 border-gold-400/75 p-4 md:p-5 shadow-[0_20px_60px_rgba(0,0,0,0.85)]"
      >
        <div className="flex flex-col sm:flex-row items-center sm:items-stretch gap-4">
          {/* Royal Persian Knight Advisor Portrait */}
          <div className="flex flex-col items-center shrink-0">
            <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-2xl overflow-hidden border-2 border-gold-400 shadow-gold bg-obsidian-950">
              <img
                src="./assets/knight/royal_knight.png"
                alt="شوالیه راهنمای سلطنتی"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="mt-2 px-2.5 py-0.5 rounded-full bg-gold-500/20 border border-gold-400/50 text-[11px] font-extrabold text-gold-300">
              سردار راهنمای سلطنتی
            </div>
          </div>

          {/* Speech Box & Rewards */}
          <div className="flex-1 flex flex-col justify-between gap-3 text-right">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-black text-gold-300 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>{title}</span>
                </h2>
                {mode === 'tutorial' && tutorialStep && (
                  <span className="text-xs font-bold text-parchment tabular-nums shrink-0">
                    مرحله {tutorialStep.order.toLocaleString('fa-IR')} از {totalSteps.toLocaleString('fa-IR')}
                  </span>
                )}
              </div>

              <p className="text-xs sm:text-sm text-ivory/95 leading-relaxed">{message}</p>

              {/* Era Onboarding Highlights */}
              {mode === 'era' && eraGuide && (
                <ul className="space-y-1.5 pt-1 text-xs text-ivory/90 list-disc list-inside bg-obsidian-950/75 rounded-xl p-3 border border-gold-500/25">
                  {eraGuide.highlights.map((h) => (
                    <li key={h} className="leading-relaxed">
                      {h}
                    </li>
                  ))}
                </ul>
              )}

              {/* Beginner Tutorial Action Hint & Reward Preview */}
              {mode === 'tutorial' && tutorialStep && (
                <div className="space-y-2 pt-1">
                  <div
                    className={`rounded-xl px-3 py-2 text-xs font-bold border flex items-center gap-2 ${
                      stepReady
                        ? 'bg-emerald-950/50 border-emerald-400/60 text-emerald-300'
                        : 'bg-obsidian-950/80 border-lapis-400/45 text-lapis-400'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>
                      {stepReady
                        ? 'این مرحله با موفقیت انجام شد! پاداش شما آماده دریافت است.'
                        : `وظیفه فعلی: ${tutorialStep.actionHint}`}
                    </span>
                  </div>

                  <div className="rounded-xl bg-obsidian-950/75 border border-gold-500/25 px-3 py-2 flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold text-gold-300 flex items-center gap-1">
                      <Gift className="w-3.5 h-3.5" /> پاداش این مرحله:
                    </span>
                    {(['food', 'wood', 'stone', 'iron', 'gold'] as ResourceKey[])
                      .filter((k) => (tutorialStep.reward[k] || 0) > 0)
                      .map((k) => (
                        <span key={k} className="tabular-nums font-bold text-ivory">
                          <span style={{ color: RESOURCE_META[k].color }}>{RESOURCE_META[k].name}:</span>{' '}
                          +{formatPersianNumber(tutorialStep.reward[k] || 0)}
                        </span>
                      ))}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Action Row ("متوجه شدم") */}
            <div className="flex items-center justify-end gap-2 pt-1">
              {mode === 'tutorial' && !stepReady && onDismissForNow ? (
                <button
                  type="button"
                  onClick={onDismissForNow}
                  className="persian-gold-btn px-6 py-2.5 rounded-xl text-sm font-black"
                >
                  متوجه شدم
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onAcknowledge}
                  className="persian-gold-btn px-6 py-2.5 rounded-xl text-sm font-black flex items-center gap-2"
                >
                  {mode === 'tutorial' && stepReady && <Coins className="w-4 h-4" />}
                  <span>{mode === 'tutorial' && stepReady ? 'دریافت پاداش و مرحله بعد' : 'متوجه شدم'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
