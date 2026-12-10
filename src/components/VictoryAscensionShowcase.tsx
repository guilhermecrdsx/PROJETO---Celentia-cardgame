import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Crown, Sparkles, TrendingUp, Shield, Swords, Zap } from 'lucide-react';
import type { CardInstance } from '../types/game';
import type { RankInfo } from '../utils/rankSystem';
import { resolveCardArtUrl } from '../utils/cardVisuals';
import { useVisualPreferences } from '../utils/visualTheme';

interface VictoryAscensionShowcaseProps {
  winningCards: CardInstance[];
  rankInfo: RankInfo;
  previousRankInfo?: RankInfo | null;
  rankDelta?: number | null;
  isRankedMatch?: boolean;
  firstRankedPlacement?: boolean;
}

const ASCENSION_SPARKS = [
  { left: '8%', delay: 0.0, dur: 2.8, size: 4 },
  { left: '19%', delay: 0.45, dur: 3.1, size: 5 },
  { left: '31%', delay: 0.9, dur: 2.5, size: 3.5 },
  { left: '44%', delay: 0.25, dur: 3.4, size: 5.5 },
  { left: '56%', delay: 0.7, dur: 2.7, size: 4 },
  { left: '68%', delay: 0.15, dur: 3.2, size: 5 },
  { left: '81%', delay: 0.6, dur: 2.9, size: 3.5 },
  { left: '91%', delay: 1.05, dur: 2.6, size: 4.5 },
];

export const VictoryAscensionShowcase: React.FC<VictoryAscensionShowcaseProps> = ({
  winningCards,
  rankInfo,
  previousRankInfo = null,
  rankDelta = null,
  isRankedMatch = false,
  firstRankedPlacement = false,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const { animationMode } = useVisualPreferences();
  const disableMotion = Boolean(prefersReducedMotion || animationMode === 'off' || animationMode === 'static');

  const hasRankGain = Boolean(isRankedMatch && (rankDelta ?? 0) > 0 && !rankInfo.isTotallyBlocked);
  const hasPromoted = Boolean(
    isRankedMatch &&
      !rankInfo.isTotallyBlocked &&
      (firstRankedPlacement ||
        (previousRankInfo && previousRankInfo.label !== rankInfo.label && (rankDelta ?? 0) > 0))
  );

  // When promoted, show previous crest briefly then trigger the Framer Motion ascension morph
  const [ascendedToNewRank, setAscendedToNewRank] = useState(!hasPromoted || disableMotion);

  useEffect(() => {
    if (!hasPromoted || disableMotion) {
      setAscendedToNewRank(true);
      return;
    }
    setAscendedToNewRank(false);
    const timer = window.setTimeout(() => {
      setAscendedToNewRank(true);
    }, 850);
    return () => window.clearTimeout(timer);
  }, [hasPromoted, disableMotion, rankInfo.label]);

  const displayedCards = winningCards.slice(0, 4);
  const accent = rankInfo.accentColor || '#fbbf24';
  const activeRankDisplay = !ascendedToNewRank && previousRankInfo ? previousRankInfo : rankInfo;

  // Fan geometry for 1..4 cards
  const getCardFanStyle = (idx: number, total: number) => {
    if (total <= 1) return { rotate: 0, baseOffsetY: 0 };
    const center = (total - 1) / 2;
    const rel = idx - center;
    return {
      rotate: rel * 6.5,
      baseOffsetY: Math.abs(rel) * 7,
    };
  };

  return (
    <div
      className="relative mt-3 mb-2 w-full rounded-2xl border overflow-hidden px-3 py-3.5"
      style={{
        borderColor: hasPromoted ? `${accent}cc` : 'rgba(251, 191, 36, 0.38)',
        background: hasPromoted
          ? `radial-gradient(ellipse at 50% 15%, ${accent}33 0%, rgba(28, 25, 23, 0.94) 62%, rgba(9, 9, 11, 0.98) 100%)`
          : 'radial-gradient(ellipse at 50% 20%, rgba(245, 158, 11, 0.20) 0%, rgba(24, 24, 27, 0.92) 65%, rgba(9, 9, 11, 0.98) 100%)',
        boxShadow: hasPromoted
          ? `0 0 36px ${accent}40, inset 0 1px 0 rgba(255,255,255,0.16)`
          : '0 0 24px rgba(245, 158, 11, 0.18), inset 0 1px 0 rgba(255,255,255,0.08)',
      }}
    >
      {/* Rising Ascension Particles */}
      {!disableMotion && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {ASCENSION_SPARKS.map((spark, i) => (
            <motion.span
              key={i}
              className="absolute bottom-0 rounded-full"
              style={{
                left: spark.left,
                width: spark.size,
                height: spark.size,
                backgroundColor: hasPromoted ? accent : '#fde68a',
                boxShadow: `0 0 10px ${hasPromoted ? accent : '#fbbf24'}`,
              }}
              initial={{ y: 12, opacity: 0, scale: 0.5 }}
              animate={{
                y: [12, -165],
                opacity: [0, 0.95, 0.85, 0],
                scale: [0.5, 1.15, 0.7],
              }}
              transition={{
                duration: hasPromoted ? spark.dur * 0.78 : spark.dur,
                delay: spark.delay,
                repeat: Infinity,
                ease: 'easeOut',
              }}
            />
          ))}

          {/* Rank-Up Shockwave Ring Climax */}
          {hasPromoted && ascendedToNewRank && (
            <motion.div
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2"
              style={{
                width: 90,
                height: 90,
                borderColor: accent,
                boxShadow: `0 0 28px ${accent}`,
              }}
              initial={{ scale: 0.35, opacity: 0.95 }}
              animate={{ scale: 4.4, opacity: 0 }}
              transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
            />
          )}
        </div>
      )}

      {/* Header Strip */}
      <div className="relative z-10 flex items-center justify-between gap-2 mb-2.5 px-1">
        <div className="flex items-center gap-1.5 min-w-0">
          <Sparkles
            size={13}
            className="shrink-0"
            style={{ color: hasPromoted ? accent : '#fde68a' }}
          />
          <span
            className="text-[10px] font-mono font-black uppercase tracking-[0.18em] truncate"
            style={{ color: hasPromoted ? accent : '#fde68a' }}
          >
            {hasPromoted
              ? 'Ascensão de Patente'
              : hasRankGain
              ? 'Ascensão Ranqueada'
              : 'Ascensão da Vitória'}
          </span>
        </div>

        {/* Floating Rank Crest Summary */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeRankDisplay.label}
            initial={disableMotion ? false : { opacity: 0, y: 8, scale: 0.82 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={disableMotion ? undefined : { opacity: 0, y: -10, scale: 1.15 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
            className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[10.5px] font-bold shrink-0"
            style={{
              borderColor: `${activeRankDisplay.accentColor}88`,
              backgroundColor: 'rgba(12, 10, 9, 0.85)',
              boxShadow: hasPromoted && ascendedToNewRank ? `0 0 18px ${activeRankDisplay.accentColor}80` : 'none',
            }}
          >
            <span className="text-sm leading-none">{activeRankDisplay.icon}</span>
            <span className="font-serif tracking-wide text-amber-100">
              {activeRankDisplay.label}
            </span>
            {hasRankGain && rankDelta !== null && (
              <span className="inline-flex items-center gap-0.5 text-emerald-300 font-mono text-[10px] tabular-nums">
                <TrendingUp size={10} />+{rankDelta}
              </span>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Ascending Cards Fan + Floating Rank Medallion */}
      <div className="relative z-10 flex flex-col items-center">
        {displayedCards.length > 0 && (
          <div className="relative flex items-end justify-center gap-2 sm:gap-2.5 pt-2 pb-1.5 min-h-[126px] w-full">
            {displayedCards.map((card, idx) => {
              const { rotate, baseOffsetY } = getCardFanStyle(idx, displayedCards.length);
              const artUrl = resolveCardArtUrl(card.templateId, card.level === 2);
              const liftPeak = hasPromoted && ascendedToNewRank ? -13 : hasRankGain ? -9 : -6;
              const floatDuration = 2.6 + idx * 0.35;

              return (
                <motion.div
                  key={card.instanceId || `${card.templateId}-${idx}`}
                  initial={
                    disableMotion
                      ? false
                      : { opacity: 0, y: 38, scale: 0.72, rotate: rotate * 1.4 }
                  }
                  animate={
                    disableMotion
                      ? { opacity: 1, y: baseOffsetY, scale: 1, rotate }
                      : {
                          opacity: 1,
                          y: [baseOffsetY, baseOffsetY + liftPeak, baseOffsetY],
                          scale: hasPromoted && ascendedToNewRank ? [1, 1.05, 1] : 1,
                          rotate,
                        }
                  }
                  transition={
                    disableMotion
                      ? { duration: 0.01 }
                      : {
                          opacity: { duration: 0.45, delay: 0.12 + idx * 0.09 },
                          rotate: { type: 'spring', stiffness: 140, damping: 14, delay: 0.12 + idx * 0.09 },
                          scale: {
                            duration: 2.2,
                            delay: 0.15 + idx * 0.1,
                            repeat: hasPromoted && ascendedToNewRank ? Infinity : 0,
                            ease: 'easeInOut',
                          },
                          y: {
                            duration: floatDuration,
                            delay: 0.25 + idx * 0.14,
                            repeat: Infinity,
                            ease: 'easeInOut',
                          },
                        }
                  }
                  whileHover={disableMotion ? undefined : { y: baseOffsetY - 14, scale: 1.09, zIndex: 20 }}
                  className="relative w-[76px] sm:w-[86px] aspect-[3/4] rounded-xl overflow-hidden border-[1.5px] bg-stone-950 shrink-0 cursor-default"
                  style={{
                    borderColor:
                      card.level === 2 || hasPromoted
                        ? accent
                        : 'rgba(251, 191, 36, 0.72)',
                    boxShadow: hasPromoted
                      ? `0 10px 26px rgba(0,0,0,0.85), 0 0 20px ${accent}75`
                      : '0 10px 22px rgba(0,0,0,0.8), 0 0 14px rgba(251,191,36,0.35)',
                  }}
                >
                  {/* Card Artwork */}
                  <img
                    src={artUrl}
                    alt={card.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display = 'none';
                    }}
                  />

                  {/* Fallback Surface + Contrast Scrim */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/92 via-black/20 to-amber-400/10" />

                  {/* Luminous Ascension Shimmer Sweep */}
                  {!disableMotion && (
                    <motion.div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 skew-x-[-22deg]"
                      style={{
                        background: `linear-gradient(90deg, transparent 0%, ${
                          hasPromoted ? `${accent}66` : 'rgba(254, 240, 138, 0.48)'
                        } 50%, transparent 100%)`,
                      }}
                      animate={{ x: ['-40%', '320%'] }}
                      transition={{
                        duration: hasPromoted ? 1.9 : 2.8,
                        delay: 0.4 + idx * 0.35,
                        repeat: Infinity,
                        repeatDelay: hasPromoted ? 1.2 : 2.1,
                        ease: 'easeInOut',
                      }}
                    />
                  )}

                  {/* Tier / Level Crown Tag */}
                  <div className="absolute top-1 left-1 right-1 flex items-center justify-between pointer-events-none">
                    <span className="px-1 py-0.5 rounded bg-black/75 border border-amber-400/40 text-[8px] font-mono font-bold text-amber-200 leading-none">
                      T{card.tier}
                    </span>
                    {card.level === 2 && (
                      <span className="p-0.5 rounded bg-amber-500/30 border border-amber-300/70">
                        <Crown size={9} className="text-yellow-200" />
                      </span>
                    )}
                  </div>

                  {/* Card Name & Quick Stats */}
                  <div className="absolute bottom-0 inset-x-0 px-1.5 pb-1 pt-2 text-left pointer-events-none">
                    <span className="block text-[9px] font-serif font-bold text-amber-50 truncate leading-tight drop-shadow">
                      {card.name}
                    </span>
                    {card.type === 'unit' && (
                      <div className="mt-0.5 flex items-center justify-between text-[8px] font-mono font-bold tabular-nums">
                        <span className="inline-flex items-center gap-0.5 text-amber-300">
                          <Swords size={8} />
                          {card.atk}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-sky-300">
                          <Zap size={8} />
                          {card.power}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-emerald-300">
                          <Shield size={8} />
                          {card.hp}
                        </span>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Ascending Rank Crest Bar & Promotion Celebration */}
        <motion.div
          initial={disableMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.32 }}
          className="mt-2 w-full rounded-xl bg-black/55 border px-3 py-2 flex items-center gap-3"
          style={{
            borderColor: hasPromoted && ascendedToNewRank ? `${accent}99` : 'rgba(255,255,255,0.10)',
          }}
        >
          {/* Floating Rank Emblem */}
          <motion.div
            animate={
              disableMotion
                ? undefined
                : {
                    y: hasPromoted && ascendedToNewRank ? [0, -5, 0] : [0, -2.5, 0],
                    boxShadow: [
                      `0 0 12px ${activeRankDisplay.accentColor}44`,
                      `0 0 26px ${activeRankDisplay.accentColor}aa`,
                      `0 0 12px ${activeRankDisplay.accentColor}44`,
                    ],
                  }
            }
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            className="w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 bg-stone-950/90"
            style={{ borderColor: `${activeRankDisplay.accentColor}aa` }}
          >
            <span className="text-xl leading-none">{activeRankDisplay.icon}</span>
          </motion.div>

          <div className="min-w-0 flex-1 text-left">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-[11px] font-serif font-black uppercase tracking-wider text-amber-100 truncate">
                  {hasPromoted && ascendedToNewRank
                    ? `Nova Patente: ${rankInfo.label}!`
                    : `Patente ${activeRankDisplay.label}`}
                </span>
              </div>
              <span className="text-[10px] font-mono font-bold text-amber-300 tabular-nums shrink-0">
                {rankInfo.nextLabel ? `${rankInfo.pointsInDivision}/100 RP` : `${rankInfo.totalPoints} RP`}
              </span>
            </div>

            {/* Smooth Animated Framer Motion Ascension Progress Bar */}
            <div className="mt-1.5 w-full h-1.5 rounded-full bg-stone-900 border border-white/10 overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{
                  background: `linear-gradient(90deg, ${accent}, #fef08a)`,
                  boxShadow: `0 0 10px ${accent}`,
                }}
                initial={
                  disableMotion
                    ? false
                    : {
                        width: `${
                          previousRankInfo && !hasPromoted
                            ? previousRankInfo.progressPercent
                            : hasPromoted
                            ? 8
                            : Math.max(6, rankInfo.progressPercent - 18)
                        }%`,
                      }
                }
                animate={{ width: `${Math.max(4, rankInfo.progressPercent)}%` }}
                transition={{ duration: 1.05, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
