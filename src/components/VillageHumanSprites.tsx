import React from 'react';
import { motion } from 'framer-motion';

export type HumanSpriteRole =
  | 'king'
  | 'commander_atk'
  | 'commander_def'
  | 'archer_guard'
  | 'soldier'
  | 'citizen'
  | 'merchant'
  | 'farmer'
  | 'miner'
  | 'builder';

interface VillageHumanSpriteProps {
  role: HumanSpriteRole;
  label?: string;
  size?: number;
}

/**
 * Animated miniature Persian human character sprite with head, historical headwear,
 * torso/armor/robe, swinging arms, striding legs, and held tools/weapons.
 */
export const VillageHumanSprite: React.FC<VillageHumanSpriteProps> = ({
  role,
  label,
  size = 34,
}) => {
  const isStationary = role === 'archer_guard' || role === 'builder';

  const palette: Record<
    HumanSpriteRole,
    { robe: string; cape?: string; hat: string; accent: string; badgeBg: string; badgeText: string }
  > = {
    king: { robe: '#1E3A8A', cape: '#B91C1C', hat: '#F5DF98', accent: '#E5C158', badgeBg: 'bg-obsidian-950/85 border-gold-400/70', badgeText: 'text-gold-300' },
    commander_atk: { robe: '#991B1B', cape: '#DC2626', hat: '#CBD5E1', accent: '#F5DF98', badgeBg: 'bg-red-950/90 border-red-400/70', badgeText: 'text-red-200' },
    commander_def: { robe: '#0E7490', cape: '#1D4ED8', hat: '#CBD5E1', accent: '#67E8F9', badgeBg: 'bg-sky-950/90 border-sky-400/70', badgeText: 'text-sky-200' },
    archer_guard: { robe: '#1B5E73', hat: '#D4AF37', accent: '#FDE68A', badgeBg: 'bg-obsidian-950/85 border-gold-400/50', badgeText: 'text-gold-200' },
    soldier: { robe: '#7F1D1D', hat: '#94A3B8', accent: '#E5C158', badgeBg: 'bg-black/70 border-red-400/40', badgeText: 'text-red-100' },
    citizen: { robe: '#15803D', hat: '#F5E6CA', accent: '#D97706', badgeBg: 'bg-black/65 border-emerald-400/40', badgeText: 'text-emerald-100' },
    merchant: { robe: '#0369A1', hat: '#FDE68A', accent: '#F59E0B', badgeBg: 'bg-black/65 border-sky-400/40', badgeText: 'text-sky-100' },
    farmer: { robe: '#65A30D', hat: '#CA8A04', accent: '#A16207', badgeBg: 'bg-black/65 border-lime-400/40', badgeText: 'text-lime-100' },
    miner: { robe: '#57534E', hat: '#A8A29E', accent: '#60A5FA', badgeBg: 'bg-black/65 border-slate-400/40', badgeText: 'text-slate-100' },
    builder: { robe: '#B45309', hat: '#FCD34D', accent: '#92400E', badgeBg: 'bg-amber-950/85 border-amber-400/60', badgeText: 'text-amber-200' },
  };

  const p = palette[role];

  return (
    <div className="flex flex-col items-center pointer-events-none select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 46"
        className="drop-shadow-[0_4px_4px_rgba(0,0,0,0.65)] overflow-visible"
      >
        {/* Ground contact shadow under feet */}
        <ellipse cx="20" cy="43" rx="9" ry="3" fill="#000" opacity="0.48" />

        {/* Flowing Cape (King & Commanders) */}
        {p.cape && (
          <motion.path
            d="M15 18 L9 36 L20 33 L31 36 L25 18 Z"
            fill={p.cape}
            animate={{ skewX: [-4, 4, -4] }}
            transition={{ repeat: Infinity, duration: 1.4, ease: 'easeInOut' }}
            style={{ transformOrigin: '20px 18px' }}
          />
        )}

        {/* Animated Striding Legs */}
        <motion.line
          x1="17"
          y1="30"
          x2="14"
          y2="41"
          stroke="#2A1D12"
          strokeWidth="3.2"
          strokeLinecap="round"
          animate={isStationary ? {} : { x2: [13, 21, 13] }}
          transition={{ repeat: Infinity, duration: 0.7, ease: 'easeInOut' }}
        />
        <motion.line
          x1="23"
          y1="30"
          x2="26"
          y2="41"
          stroke="#1C140C"
          strokeWidth="3.2"
          strokeLinecap="round"
          animate={isStationary ? {} : { x2: [27, 19, 27] }}
          transition={{ repeat: Infinity, duration: 0.7, ease: 'easeInOut' }}
        />

        {/* Historical Persian Tunic / Armor Torso */}
        <path
          d="M14 18 Q20 15 26 18 L28 32 H12 Z"
          fill={p.robe}
          stroke={p.accent}
          strokeWidth="1.2"
        />
        {/* Golden Sash / Belt */}
        <rect x="13" y="25" width="14" height="2.6" rx="1" fill={p.accent} />

        {/* Animated Left & Right Arms + Held Tool/Weapon */}
        <motion.g
          animate={
            role === 'builder'
              ? { rotate: [-28, 32, -28] }
              : role === 'archer_guard'
                ? { x: [0, -1.5, 0] }
                : { rotate: [-14, 14, -14] }
          }
          transition={{ repeat: Infinity, duration: role === 'builder' ? 0.55 : 0.9, ease: 'easeInOut' }}
          style={{ transformOrigin: '26px 20px' }}
        >
          <line x1="25" y1="20" x2="32" y2="26" stroke="#D8A07A" strokeWidth="2.8" strokeLinecap="round" />
          {/* Role-specific Held Prop */}
          {(role === 'soldier' || role === 'commander_atk' || role === 'commander_def') && (
            <>
              <line x1="32" y1="7" x2="32" y2="33" stroke="#92400E" strokeWidth="2" />
              <polygon points="32,3 29.5,9 34.5,9" fill="#E2E8F0" />
            </>
          )}
          {role === 'archer_guard' && (
            <>
              <path d="M32 13 Q37 21 32 29" fill="none" stroke="#D97706" strokeWidth="2" />
              <line x1="27" y1="21" x2="37" y2="21" stroke="#FEF08A" strokeWidth="1.4" />
            </>
          )}
          {role === 'builder' && (
            <>
              <line x1="31" y1="26" x2="36" y2="14" stroke="#78350F" strokeWidth="2.2" />
              <rect x="33" y="11" width="7" height="4" rx="1" fill="#94A3B8" />
            </>
          )}
          {role === 'miner' && (
            <>
              <line x1="31" y1="28" x2="35" y2="14" stroke="#78350F" strokeWidth="2" />
              <path d="M31 14 Q35 11 39 15" fill="none" stroke="#CBD5E1" strokeWidth="2.2" />
            </>
          )}
          {role === 'farmer' && (
            <path d="M31 28 L34 14 Q38 14 38 18" fill="none" stroke="#CBD5E1" strokeWidth="2" />
          )}
        </motion.g>

        {/* Left Arm / Shield or Bundle */}
        <line x1="15" y1="20" x2="9" y2="26" stroke="#D8A07A" strokeWidth="2.6" strokeLinecap="round" />
        {(role === 'soldier' || role === 'commander_def') && (
          <ellipse cx="9" cy="26" rx="4" ry="5.5" fill="#D4AF37" stroke="#78350F" strokeWidth="1.2" />
        )}
        {role === 'merchant' && (
          <circle cx="9" cy="27" r="3.8" fill="#B45309" stroke="#FDE68A" strokeWidth="1" />
        )}

        {/* Head & Persian Beard */}
        <circle cx="20" cy="11.5" r="5" fill="#DDA680" />
        {(role === 'king' || role === 'commander_atk' || role === 'commander_def' || role === 'soldier') && (
          <path d="M16 12.5 Q20 17.5 24 12.5 Z" fill="#1C1917" />
        )}

        {/* Historical Headwear: Crown / Helmet / Persian Cap / Turban */}
        {role === 'king' ? (
          <path d="M14.5 9 L15.5 3 L18 6 L20 2 L22 6 L24.5 3 L25.5 9 Z" fill="#F5DF98" stroke="#926616" strokeWidth="1" />
        ) : role === 'commander_atk' || role === 'commander_def' || role === 'soldier' ? (
          <>
            <path d="M14.5 10 C15 5 25 5 25.5 10 Z" fill={p.hat} stroke="#F5DF98" strokeWidth="1" />
            <path d="M20 3 Q24 5 24 8" fill="none" stroke="#DC2626" strokeWidth="2" />
          </>
        ) : (
          <path d="M14.5 10 C15 5.5 25 5.5 25.5 10 Z" fill={p.hat} stroke="#451A03" strokeWidth="0.8" />
        )}
      </svg>

      {label && (
        <span
          className={`-mt-1 px-1.5 py-[1px] rounded-full border text-[8.5px] font-extrabold whitespace-nowrap shadow ${p.badgeBg} ${p.badgeText}`}
        >
          {label}
        </span>
      )}
    </div>
  );
};
