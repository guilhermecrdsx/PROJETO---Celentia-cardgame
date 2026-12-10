import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { CardType, TierType } from '../types/game';
import {
  BASE_MAX_MAIN_MANA,
  MAX_EXPANDED_RESERVE_MANA,
  MAX_SKILL_MANA,
  computeManaSpendBreakdown,
  getMaxReserveManaForRound,
} from '../logic/manaSystem';

export interface ManaCardPreview {
  tier: TierType;
  type: CardType;
  templateId?: string;
  isGeneratedCard?: boolean;
  isToken?: boolean;
}

interface ManaNexusRingProps {
  mana: number;
  maxMana: number;
  skillMana: number;
  maxReserve?: number;
  round?: number;
  freeSkillMana?: boolean;
  previewCard?: ManaCardPreview | null;
  manaCostReduction?: number;
  compact?: boolean;
  children: React.ReactNode;
}

const CX = 116;
const CY = 116;
const RING_RADIUS = 75;
const RESERVE_ARC_RADIUS = 100.2;
const RESERVE_INNER_HOUSING_R = 86.5;
const RESERVE_OUTER_HOUSING_R = 113.5;
const RESERVE_SLOT_STEP_DEG = 360 / MAX_EXPANDED_RESERVE_MANA; // 36° per bar -> 10 bars = full 360° circle
const RESERVE_SLOT_ARC_DEG = 24.5; // Fixed angular width of every Reserve bar (never squeezes/shrinks)

function polarToCartesian(cx: number, cy: number, radius: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

function describeArcPath(
  cx: number,
  cy: number,
  radius: number,
  startDeg: number,
  endDeg: number
): string {
  const start = polarToCartesian(cx, cy, radius, startDeg);
  const end = polarToCartesian(cx, cy, radius, endDeg);
  const sweep = ((endDeg - startDeg) % 360 + 360) % 360;
  const largeArc = sweep <= 180 ? '0' : '1';
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

/**
 * Builds the sculpted curved outer housing arc coupled seamlessly onto the circular bezel,
 * expanding symmetrically from the right (0°) as bonus Reserve chambers are unlocked (2..9 bars).
 * At 10 bars the housing transitions into a complete 360° closed ring around the button.
 */
function buildSymmetricReserveHousingPath(slotCount: number): string {
  const clampedCount = Math.max(MAX_SKILL_MANA, Math.min(MAX_EXPANDED_RESERVE_MANA - 1, slotCount));
  const halfSpanDeg = (clampedCount * RESERVE_SLOT_STEP_DEG) / 2;
  const outerHalf = Math.min(173, halfSpanDeg + 5);
  const innerHalf = Math.min(176, halfSpanDeg + 11);
  const ctrlHalf = Math.min(178, halfSpanDeg + 14.5);

  const innerTop = polarToCartesian(CX, CY, RESERVE_INNER_HOUSING_R, -innerHalf);
  const innerBottom = polarToCartesian(CX, CY, RESERVE_INNER_HOUSING_R, innerHalf);
  const outerTop = polarToCartesian(CX, CY, RESERVE_OUTER_HOUSING_R, -outerHalf);
  const outerBottom = polarToCartesian(CX, CY, RESERVE_OUTER_HOUSING_R, outerHalf);
  const topCtrl = polarToCartesian(CX, CY, 108, -ctrlHalf);
  const bottomCtrl = polarToCartesian(CX, CY, 108, ctrlHalf);

  const outerLargeArc = outerHalf * 2 > 180 ? '1' : '0';
  const innerLargeArc = innerHalf * 2 > 180 ? '1' : '0';

  return [
    `M ${innerTop.x.toFixed(2)} ${innerTop.y.toFixed(2)}`,
    `Q ${topCtrl.x.toFixed(2)} ${topCtrl.y.toFixed(2)} ${outerTop.x.toFixed(2)} ${outerTop.y.toFixed(2)}`,
    `A ${RESERVE_OUTER_HOUSING_R} ${RESERVE_OUTER_HOUSING_R} 0 ${outerLargeArc} 1 ${outerBottom.x.toFixed(2)} ${outerBottom.y.toFixed(2)}`,
    `Q ${bottomCtrl.x.toFixed(2)} ${bottomCtrl.y.toFixed(2)} ${innerBottom.x.toFixed(2)} ${innerBottom.y.toFixed(2)}`,
    `A ${RESERVE_INNER_HOUSING_R} ${RESERVE_INNER_HOUSING_R} 0 ${innerLargeArc} 0 ${innerTop.x.toFixed(2)} ${innerTop.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

/**
 * Computes fixed-size (36° pitch) Reserve Mana chambers expanding symmetrically from the right (0°):
 * - 2 bars:  ±18° (72° arc)
 * - 4 bars:  ±18°, ±54° (144° arc)
 * - 6 bars:  ±18°, ±54°, ±90° (216° arc)
 * - 8 bars:  ±18°, ±54°, ±90°, ±126° (288° arc)
 * - 10 bars: ±18°, ±54°, ±90°, ±126°, ±162° (full 360° circle around the button)
 * Odd counts (3, 5, 7, 9) center symmetrically at 0° plus balanced ±36° pairs.
 */
function buildSymmetricReserveSlots(totalSlots: number) {
  const count = Math.max(MAX_SKILL_MANA, Math.min(MAX_EXPANDED_RESERVE_MANA, totalSlots));
  const halfArc = RESERVE_SLOT_ARC_DEG / 2;
  const isOdd = count % 2 === 1;

  return Array.from({ length: count }, (_, slotIdx) => {
    let midDeg: number;
    if (isOdd) {
      if (slotIdx === 0) {
        midDeg = 0;
      } else {
        const pairStep = Math.ceil(slotIdx / 2);
        midDeg = (slotIdx % 2 === 1 ? 1 : -1) * (pairStep * RESERVE_SLOT_STEP_DEG);
      }
    } else {
      const pairIdx = Math.floor(slotIdx / 2);
      // slotIdx 0 -> lower right (+18°), slotIdx 1 -> upper right (-18°), then ±54°, ±90°, ±126°, ±162°
      midDeg = (slotIdx % 2 === 0 ? 1 : -1) * (RESERVE_SLOT_STEP_DEG / 2 + pairIdx * RESERVE_SLOT_STEP_DEG);
    }

    const startDeg = midDeg - halfArc;
    const endDeg = midDeg + halfArc;
    return {
      slotIdx,
      startDeg,
      endDeg,
      midDeg,
      unlockRound: slotIdx === 0 ? 3 : slotIdx === 1 ? 5 : 1,
      unlockHint: slotIdx === 0 ? 'R3' : slotIdx === 1 ? 'R5' : `+${slotIdx - 1}`,
      pathD: describeArcPath(CX, CY, RESERVE_ARC_RADIUS, startDeg, endDeg),
    };
  });
}

/**
 * Radial Skill Mana Fractal Ring (4 base Main Fractals + dynamic expansion for future cards)
 * encircling the Pass Turn / Attack / Defend Nexus Orb, with a sculpted concentric Reserve
 * Mana outer dial that expands symmetrically from the right rim up to 10 bars (full 360° circle).
 *
 * Unlock schedule:
 * - Round 1–2: 1 Main Fractal,  0 Reserve slots (1 total)
 * - Round 3–4: 2 Main Fractals, 1 Reserve slot  (3 total)
 * - Round 5–6: 3 Main Fractals, 2 Reserve slots (5 total)
 * - Round 7+:  4 Main Fractals, 2 Reserve slots (6 total)
 * - Árbitro do Cósmos expands Reserve slots (+2 each, up to 10 bars completing the full ring).
 */
export const ManaNexusRing: React.FC<ManaNexusRingProps> = ({
  mana,
  maxMana,
  skillMana,
  maxReserve,
  round = 1,
  freeSkillMana = false,
  previewCard = null,
  manaCostReduction = 0,
  compact = false,
  children,
}) => {
  const effectiveMaxReserve = Math.min(
    MAX_EXPANDED_RESERVE_MANA,
    Math.max(
      0,
      Math.floor(typeof maxReserve === 'number' ? maxReserve : getMaxReserveManaForRound(round))
    )
  );
  const totalReserveSlots = Math.min(
    MAX_EXPANDED_RESERVE_MANA,
    Math.max(MAX_SKILL_MANA, effectiveMaxReserve)
  );
  const isFullReserveCircle = totalReserveSlots >= MAX_EXPANDED_RESERVE_MANA;
  const clampedMax = Math.max(1, Math.floor(maxMana || 1));
  const totalMainRingSlots = Math.max(BASE_MAX_MAIN_MANA, clampedMax);
  const clampedMana = Math.max(0, Math.min(clampedMax, Math.floor(mana)));
  const clampedSkill = Math.max(0, Math.min(effectiveMaxReserve, Math.floor(skillMana)));

  const reserveCapsuleSlots = useMemo(
    () => buildSymmetricReserveSlots(totalReserveSlots),
    [totalReserveSlots]
  );

  const reserveHousingPath = useMemo(
    () => (isFullReserveCircle ? '' : buildSymmetricReserveHousingPath(totalReserveSlots)),
    [isFullReserveCircle, totalReserveSlots]
  );

  const reserveRidgeArcPath = useMemo(() => {
    if (isFullReserveCircle) return '';
    const outerHalf = Math.min(171, (totalReserveSlots * RESERVE_SLOT_STEP_DEG) / 2 + 3);
    return describeArcPath(CX, CY, 110.2, -outerHalf, outerHalf);
  }, [isFullReserveCircle, totalReserveSlots]);

  const segments = useMemo(() => {
    const step = 360 / totalMainRingSlots;
    const gap = totalMainRingSlots <= 4 ? 12 : totalMainRingSlots <= 6 ? 8 : 6;
    return Array.from({ length: totalMainRingSlots }, (_, idx) => {
      const startDeg = -90 + idx * step + gap / 2;
      const endDeg = -90 + (idx + 1) * step - gap / 2;
      return {
        idx,
        startDeg,
        endDeg,
        pathD: describeArcPath(CX, CY, RING_RADIUS, startDeg, endDeg),
      };
    });
  }, [totalMainRingSlots]);

  // Only preview Mana spend for Skill cards (Units cost 0 Mana and use Summon Limit)
  const skillPreview = previewCard && previewCard.type === 'skill' && !freeSkillMana ? previewCard : null;

  const breakdown = skillPreview
    ? computeManaSpendBreakdown(
        { mana: clampedMana, skillMana: clampedSkill },
        skillPreview.tier,
        'skill',
        skillPreview,
        manaCostReduction
      )
    : null;

  const isInsufficient = Boolean(breakdown && !breakdown.canAfford);
  const previewMainStart =
    breakdown && breakdown.canAfford && breakdown.spendFromMain > 0
      ? Math.max(0, clampedMana - breakdown.spendFromMain)
      : -1;
  const previewSkillStart =
    breakdown && breakdown.canAfford && breakdown.spendFromSkill > 0
      ? Math.max(0, clampedSkill - breakdown.spendFromSkill)
      : -1;

  const prevRef = useRef({ mana: clampedMana, maxMana: clampedMax, skill: clampedSkill, maxReserve: effectiveMaxReserve });
  const [refillPulse, setRefillPulse] = useState(false);
  const [skillTransferPulse, setSkillTransferPulse] = useState(false);
  const [newlyUnlockedIdx, setNewlyUnlockedIdx] = useState<number | null>(null);

  useEffect(() => {
    const prev = prevRef.current;
    const increasedMain = clampedMana > prev.mana || clampedMax > prev.maxMana;
    const increasedMax = clampedMax > prev.maxMana;
    const increasedSkill = clampedSkill > prev.skill || effectiveMaxReserve > prev.maxReserve;

    let mainTimer: ReturnType<typeof setTimeout> | null = null;
    let skillTimer: ReturnType<typeof setTimeout> | null = null;

    if (increasedMain) {
      setRefillPulse(true);
      if (increasedMax) {
        setNewlyUnlockedIdx(clampedMax - 1);
      }
      mainTimer = setTimeout(() => {
        setRefillPulse(false);
        setNewlyUnlockedIdx(null);
      }, 720);
    }

    if (increasedSkill) {
      setSkillTransferPulse(true);
      skillTimer = setTimeout(() => {
        setSkillTransferPulse(false);
      }, 820);
    }

    prevRef.current = { mana: clampedMana, maxMana: clampedMax, skill: clampedSkill, maxReserve: effectiveMaxReserve };
    return () => {
      if (mainTimer) clearTimeout(mainTimer);
      if (skillTimer) clearTimeout(skillTimer);
    };
  }, [clampedMana, clampedMax, clampedSkill, effectiveMaxReserve]);

  const tooltipText = freeSkillMana
    ? 'Arena de Testes · Mana Livre ATIVA: habilidades podem ser conjuradas sem gastar Fractais de Mana.'
    : `Fractais de Mana (Exclusivo para Habilidades): ${clampedMana}/${clampedMax} Principais · ${clampedSkill}/${effectiveMaxReserve} Reserva (Total: ${clampedMana + clampedSkill}/${clampedMax + effectiveMaxReserve}). R1–2: 1 Princ. · R3–4: 2 Princ. + 1 Res. · R5–6: 3 Princ. + 2 Res. · R7+: 4 Princ. + 2 Res. Sobras de Principais vão para a Reserva desbloqueada.`;

  const idPrefix = compact ? 'mnr-c' : 'mnr-d';

  const renderCoupledReserveCrescent = () => {
    const hasReserveSpendPreview = Boolean(breakdown && breakdown.spendFromSkill > 0);
    const housingStroke = freeSkillMana
      ? '#34d399'
      : isInsufficient
      ? '#fb7185'
      : hasReserveSpendPreview
      ? '#fbbf24'
      : skillTransferPulse
      ? '#e879f9'
      : effectiveMaxReserve > 0
      ? `url(#${idPrefix}-res-rim)`
      : 'rgba(100,116,139,0.45)';

    return (
      <g
        className="transition-all duration-200"
        style={
          skillTransferPulse
            ? { filter: 'drop-shadow(0 0 8px rgba(56,189,248,0.85))' }
            : hasReserveSpendPreview
            ? { filter: 'drop-shadow(0 0 7px rgba(251,191,36,0.75))' }
            : undefined
        }
      >
        <title>
          {`Reserva de Mana acoplada: ${clampedSkill}/${effectiveMaxReserve} (R3 libera 1º slot · R5 libera 2º slot). Sobras dos Fractais Principais fluem para a Reserva na virada da rodada.`}
        </title>

        {/* Sculpted crescent bracket (2..9 bars) OR full 360° circular ring housing (10 bars) */}
        {isFullReserveCircle ? (
          <>
            <circle
              cx={CX}
              cy={CY}
              r={RESERVE_ARC_RADIUS}
              fill="none"
              stroke={`url(#${idPrefix}-res-housing)`}
              strokeWidth={RESERVE_OUTER_HOUSING_R - RESERVE_INNER_HOUSING_R}
            />
            <circle
              cx={CX}
              cy={CY}
              r={RESERVE_OUTER_HOUSING_R}
              fill="none"
              stroke={housingStroke}
              strokeWidth={compact ? '2.4' : '2.2'}
            />
            <circle
              cx={CX}
              cy={CY}
              r="110.2"
              fill="none"
              stroke="rgba(186,230,253,0.18)"
              strokeWidth="1"
            />
          </>
        ) : (
          <>
            <path
              d={reserveHousingPath}
              fill={`url(#${idPrefix}-res-housing)`}
              stroke={housingStroke}
              strokeWidth={compact ? '2.4' : '2.2'}
              strokeLinejoin="round"
            />
            {/* Subtle inner metallic ridge along the outer curve of the expanding arc */}
            <path
              d={reserveRidgeArcPath}
              fill="none"
              stroke="rgba(186,230,253,0.18)"
              strokeWidth="1"
              strokeLinecap="round"
            />
          </>
        )}

        {/* Curved capsule chambers stacked inside the crescent (2 base + dynamic bonus slots) */}
        {reserveCapsuleSlots.map((slot) => {
          const isLocked = !freeSkillMana && slot.slotIdx >= effectiveMaxReserve;
          const isFilled = freeSkillMana || (!isLocked && slot.slotIdx < clampedSkill);
          const isPreviewSpend =
            !freeSkillMana && isFilled && previewSkillStart !== -1 && slot.slotIdx >= previewSkillStart;
          const midPt = polarToCartesian(CX, CY, RESERVE_ARC_RADIUS, slot.midDeg);

          const fillStroke = freeSkillMana
            ? '#34d399'
            : isPreviewSpend
            ? '#fbbf24'
            : isFilled
            ? `url(#${idPrefix}-res-fill)`
            : 'none';

          return (
            <g key={slot.slotIdx}>
              <title>
                {isLocked
                  ? `Reserva ${slot.slotIdx + 1}: bloqueada até a Rodada ${slot.unlockRound}`
                  : isFilled
                  ? `Reserva ${slot.slotIdx + 1}: carregada (consumida primeiro ao conjurar habilidades)`
                  : `Reserva ${slot.slotIdx + 1}: vazia (recebe sobras de Fractais Principais na virada de rodada)`}
              </title>

              {/* Carved recessed capsule socket */}
              <path
                d={slot.pathD}
                fill="none"
                stroke="rgba(4,9,20,0.95)"
                strokeWidth="13.5"
                strokeLinecap="round"
              />

              {/* Capsule chamber outline */}
              <path
                d={slot.pathD}
                fill="none"
                stroke={
                  freeSkillMana
                    ? 'rgba(110,231,183,0.9)'
                    : isPreviewSpend
                    ? '#fef08a'
                    : isFilled
                    ? '#bae6fd'
                    : isLocked
                    ? 'rgba(100,116,139,0.42)'
                    : isInsufficient
                    ? 'rgba(251,113,133,0.75)'
                    : 'rgba(56,189,248,0.55)'
                }
                strokeWidth={isFilled ? '11.2' : '9.6'}
                strokeLinecap="round"
                strokeDasharray={isLocked ? '2.5 3.5' : undefined}
                opacity={isLocked ? 0.55 : 1}
              />

              {/* Inner dark hollow for unlocked empty chambers */}
              {!isFilled && (
                <path
                  d={slot.pathD}
                  fill="none"
                  stroke="rgba(8,14,28,0.94)"
                  strokeWidth="7.4"
                  strokeLinecap="round"
                />
              )}

              {/* Active glowing curved mana crystal capsule */}
              {isFilled && (
                <>
                  <path
                    d={slot.pathD}
                    fill="none"
                    stroke={fillStroke}
                    strokeWidth="9.2"
                    strokeLinecap="round"
                    className={isPreviewSpend ? 'animate-pulse' : 'transition-all duration-200'}
                    style={{
                      filter: freeSkillMana
                        ? 'drop-shadow(0 0 5px rgba(52,211,153,0.85))'
                        : isPreviewSpend
                        ? 'drop-shadow(0 0 6px rgba(251,191,36,0.95))'
                        : 'drop-shadow(0 0 6px rgba(56,189,248,0.9))',
                    }}
                  />
                  {/* Specular luminous core highlight */}
                  <path
                    d={slot.pathD}
                    fill="none"
                    stroke={
                      freeSkillMana
                        ? 'rgba(236,253,245,0.82)'
                        : isPreviewSpend
                        ? 'rgba(254,249,195,0.9)'
                        : 'rgba(224,242,254,0.85)'
                    }
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </>
              )}

              {/* Unlock round indicator on locked reserve slot */}
              {isLocked && (
                <text
                  x={midPt.x}
                  y={midPt.y + 2.4}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="6.6"
                  fontWeight="800"
                  fontFamily="ui-monospace, monospace"
                >
                  {slot.unlockHint}
                </text>
              )}
            </g>
          );
        })}
      </g>
    );
  };

  if (compact) {
    return (
      <div
        className="w-full flex flex-col items-center gap-1 select-none"
        title={tooltipText}
        aria-label={`Fractais de Mana para Habilidades: ${clampedMana} de ${clampedMax} principais, ${clampedSkill} de ${effectiveMaxReserve} reserva`}
      >
        {/* Radial Skill Mana Ring with Symmetrically Expanding Outer Reserve Ring (Mobile) */}
        <div className="relative w-[114px] h-[114px] sm:w-[126px] sm:h-[126px] shrink-0">
          <svg
            viewBox="0 0 232 232"
            className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={`${idPrefix}-res-housing`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#081326" />
                <stop offset="55%" stopColor="#0a1932" />
                <stop offset="100%" stopColor="#070e1d" />
              </linearGradient>
              <linearGradient id={`${idPrefix}-res-rim`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#7dd3fc" />
                <stop offset="50%" stopColor="#0ea5e9" />
                <stop offset="100%" stopColor="#818cf8" />
              </linearGradient>
              <linearGradient id={`${idPrefix}-res-fill`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#67e8f9" />
                <stop offset="50%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#6366f1" />
              </linearGradient>
            </defs>

            {/* Coupled Reserve Crescent Wing rendered seamlessly alongside the bezel */}
            {renderCoupledReserveCrescent()}

            <circle
              cx={CX}
              cy={CY}
              r="86"
              fill="rgba(7,10,20,0.9)"
              stroke={
                freeSkillMana
                  ? 'rgba(52,211,153,0.78)'
                  : isInsufficient
                  ? 'rgba(251,113,133,0.75)'
                  : refillPulse
                  ? 'rgba(125,211,252,0.85)'
                  : 'rgba(56,189,248,0.45)'
              }
              strokeWidth="2"
            />
            <circle cx={CX} cy={CY} r={RING_RADIUS} fill="none" stroke="rgba(15,23,42,0.92)" strokeWidth="17" />
            {segments.map((seg) => {
              const isLocked = seg.idx >= clampedMax;
              const isFilled = freeSkillMana || seg.idx < clampedMana;
              const isPreviewMain = !freeSkillMana && isFilled && previewMainStart !== -1 && seg.idx >= previewMainStart;
              const strokeColor = freeSkillMana
                ? '#34d399'
                : isPreviewMain
                ? '#fbbf24'
                : isFilled
                ? '#38bdf8'
                : !isLocked
                ? isInsufficient
                  ? 'rgba(159,18,57,0.75)'
                  : 'rgba(30,41,59,0.95)'
                : 'rgba(30,41,59,0.42)';
              return (
                <path
                  key={seg.idx}
                  d={seg.pathD}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={isPreviewMain ? '14' : isFilled ? '13' : isLocked ? '8' : '11'}
                  strokeLinecap="butt"
                  strokeDasharray={isLocked && !freeSkillMana ? '4 4' : undefined}
                  className={isPreviewMain ? 'animate-pulse' : 'transition-all duration-200'}
                />
              );
            })}
            <polygon points="204.5,116 199.5,112.5 196.5,116 199.5,119.5" fill="#fbbf24" opacity="0.85" />
          </svg>
          <div
            className="absolute z-10 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
            style={{ left: '50%', top: '50%' }}
          >
            {children}
          </div>
        </div>

        {/* Compact Numeric Readout */}
        <div
          className={`w-full rounded-lg border px-1.5 py-0.5 flex flex-col gap-0.5 transition-colors ${
            freeSkillMana
              ? 'bg-emerald-950/85 border-emerald-400/70'
              : isInsufficient
              ? 'bg-rose-950/90 border-rose-400/75'
              : skillTransferPulse
              ? 'bg-sky-950/90 border-cyan-300/80 shadow-[0_0_12px_rgba(56,189,248,0.4)]'
              : 'bg-slate-950/92 border-sky-400/40'
          }`}
        >
          {freeSkillMana ? (
            <div className="w-full text-center text-[8px] font-mono font-black text-emerald-200 tracking-wider leading-tight py-0.5">
              ∞ MANA LIVRE
            </div>
          ) : (
            <>
              <div className="w-full flex items-center justify-between text-[8.5px] font-mono font-black tabular-nums leading-none">
                <span className={isInsufficient ? 'text-rose-200' : 'text-sky-200'}>
                  M {clampedMana}/{clampedMax}
                </span>
                <span className={effectiveMaxReserve > 0 ? 'text-cyan-200' : 'text-slate-500'}>
                  R {clampedSkill}/{effectiveMaxReserve}
                </span>
              </div>
              {isInsufficient && breakdown && (
                <span className="text-[7.5px] font-mono font-bold text-rose-200 text-center leading-none">
                  Falta {breakdown.deficit}
                </span>
              )}
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className="w-full flex flex-col items-center gap-1.5 select-none"
      title={tooltipText}
      aria-label={`Fractais de Mana para Habilidades: ${clampedMana} de ${clampedMax} principais, ${clampedSkill} de ${effectiveMaxReserve} reserva`}
    >
      {/* Unified Radial Skill Mana Ring + Symmetrically Expanding Outer Reserve Dial (up to 10 bars = 360°) */}
      <div
        data-tutorial-target="action-orb"
        className="relative w-[158px] h-[158px] lg:w-[174px] lg:h-[174px] shrink-0"
      >
        {/* Ambient aura behind the radial instrument */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-3 rounded-full blur-md transition-colors duration-300 ${
            freeSkillMana
              ? 'bg-emerald-400/28'
              : isInsufficient
              ? 'bg-rose-500/28'
              : refillPulse
              ? 'bg-cyan-400/35'
              : 'bg-sky-500/18'
          }`}
        />

        <svg
          viewBox="0 0 232 232"
          className="absolute inset-0 w-full h-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="manaRingRimGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#bae6fd" stopOpacity="0.78" />
              <stop offset="50%" stopColor="#0284c7" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#fde68a" stopOpacity="0.72" />
            </linearGradient>
            <linearGradient id={`${idPrefix}-res-housing`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#081326" />
              <stop offset="55%" stopColor="#0c1d38" />
              <stop offset="100%" stopColor="#060d1b" />
            </linearGradient>
            <linearGradient id={`${idPrefix}-res-rim`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#7dd3fc" />
              <stop offset="50%" stopColor="#0ea5e9" />
              <stop offset="100%" stopColor="#38bdf8" />
            </linearGradient>
            <linearGradient id={`${idPrefix}-res-fill`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#67e8f9" />
              <stop offset="45%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>
          </defs>

          {/* Coupled Curved Reserve Crescent Wing hugging the right outer bezel */}
          {renderCoupledReserveCrescent()}

          {/* Outer sculpted astrolabe bezel */}
          <circle
            cx={CX}
            cy={CY}
            r="87"
            fill="rgba(7,10,22,0.92)"
            stroke={freeSkillMana ? '#34d399' : isInsufficient ? '#fb7185' : 'url(#manaRingRimGrad)'}
            strokeWidth="2"
            className="pointer-events-none"
          />
          <circle
            cx={CX}
            cy={CY}
            r="83.5"
            fill="none"
            stroke="rgba(255,255,255,0.07)"
            strokeWidth="1"
            className="pointer-events-none"
          />

          {/* Recessed channel track for Main Fractals */}
          <circle
            cx={CX}
            cy={CY}
            r={RING_RADIUS}
            fill="none"
            stroke="rgba(10,14,26,0.95)"
            strokeWidth="17"
            className="pointer-events-none"
          />

          {/* Inner metallic lip framing the Pass Turn Orb */}
          <circle
            cx={CX}
            cy={CY}
            r="63.5"
            fill="rgba(8,10,18,0.95)"
            stroke={freeSkillMana ? 'rgba(52,211,153,0.75)' : refillPulse ? 'rgba(125,211,252,0.8)' : 'rgba(245,158,11,0.42)'}
            strokeWidth="1.5"
            className="pointer-events-none"
          />

          {/* 4 Cardinal compass diamond ticks */}
          <polygon points="116,27.5 119.5,32.5 116,35.5 112.5,32.5" fill="#38bdf8" opacity="0.85" className="pointer-events-none" />
          <polygon points="116,204.5 119.5,199.5 116,196.5 112.5,199.5" fill="#38bdf8" opacity="0.85" className="pointer-events-none" />
          <polygon points="27.5,116 32.5,112.5 35.5,116 32.5,119.5" fill="#fbbf24" opacity="0.8" className="pointer-events-none" />
          <polygon points="204.5,116 199.5,112.5 196.5,116 199.5,119.5" fill="#fbbf24" opacity="0.85" className="pointer-events-none" />

          {/* Segmented Main Mana Fractal Arcs (3 base + dynamic bonus expansion) */}
          {segments.map((seg) => {
            const isLocked = seg.idx >= clampedMax;
            const isFilled = freeSkillMana || seg.idx < clampedMana;
            const isPreviewMain =
              !freeSkillMana && isFilled && previewMainStart !== -1 && seg.idx >= previewMainStart;
            const isJustUnlocked = newlyUnlockedIdx === seg.idx;

            const strokeColor = freeSkillMana
              ? '#34d399'
              : isPreviewMain
              ? '#fbbf24'
              : isFilled
              ? isJustUnlocked
                ? '#a5f3fc'
                : '#38bdf8'
              : !isLocked
              ? isInsufficient
                ? 'rgba(159,18,57,0.75)'
                : 'rgba(30,41,59,0.95)'
              : 'rgba(30,41,59,0.45)';

            return (
              <g key={seg.idx} className="pointer-events-none">
                {/* Subtle recessed bevel behind each segment */}
                <path
                  d={seg.pathD}
                  fill="none"
                  stroke="rgba(0,0,0,0.82)"
                  strokeWidth="15.5"
                  strokeLinecap="butt"
                />
                {/* Main Fractal arc */}
                <path
                  d={seg.pathD}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={isPreviewMain || isJustUnlocked ? '14' : isFilled ? '13' : isLocked ? '8.5' : '11.5'}
                  strokeLinecap="butt"
                  strokeDasharray={isLocked && !freeSkillMana ? '4.5 4' : undefined}
                  className={isPreviewMain ? 'animate-pulse transition-all duration-200' : 'transition-all duration-200'}
                  style={
                    freeSkillMana
                      ? { filter: 'drop-shadow(0 0 5px rgba(52,211,153,0.75))' }
                      : isPreviewMain
                      ? { filter: 'drop-shadow(0 0 6px rgba(251,191,36,0.9))' }
                      : isFilled
                      ? { filter: 'drop-shadow(0 0 5px rgba(56,189,248,0.82))' }
                      : undefined
                  }
                />
                {/* Specular crystalline ridge on active filled arcs */}
                {isFilled && (
                  <path
                    d={seg.pathD}
                    fill="none"
                    stroke={
                      freeSkillMana
                        ? 'rgba(209,250,229,0.78)'
                        : isPreviewMain
                        ? 'rgba(254,249,195,0.85)'
                        : 'rgba(224,242,254,0.72)'
                    }
                    strokeWidth="2.2"
                    strokeLinecap="butt"
                  />
                )}
                {/* Spent hollow inner outline */}
                {!isFilled && !isLocked && (
                  <path
                    d={seg.pathD}
                    fill="none"
                    stroke={isInsufficient ? 'rgba(251,113,133,0.65)' : 'rgba(100,116,139,0.45)'}
                    strokeWidth="1.2"
                    strokeLinecap="butt"
                  />
                )}
              </g>
            );
          })}
        </svg>

        {/* Center Core: Pass Turn / Attack / Defend Nexus Orb */}
        <div
          className="absolute z-10 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
          style={{ left: '50%', top: '50%' }}
        >
          {children}
        </div>
      </div>

      {/* Unified Tabular Readout & Explicit Spend / Deficit Feedback */}
      <div
        className={`w-full rounded-xl border px-2 py-1 flex items-center justify-between gap-1.5 transition-colors duration-200 ${
          freeSkillMana
            ? 'bg-emerald-950/85 border-emerald-400/70 text-emerald-100'
            : isInsufficient
            ? 'bg-rose-950/90 border-rose-400/80 text-rose-100 shadow-[0_0_12px_rgba(244,63,94,0.3)]'
            : breakdown && breakdown.canAfford
            ? 'bg-amber-950/85 border-amber-400/75 text-amber-100'
            : refillPulse
            ? 'bg-sky-950/90 border-cyan-300/80 text-cyan-100'
            : 'bg-slate-950/90 border-sky-400/40 text-slate-200'
        }`}
      >
        {freeSkillMana ? (
          <div className="w-full flex items-center justify-between gap-1 text-[10px] font-mono font-black tabular-nums">
            <span className="text-emerald-300 whitespace-nowrap">∞ MANA LIVRE</span>
            <span className="text-[9px] text-emerald-200/90 whitespace-nowrap">Habilidades</span>
          </div>
        ) : isInsufficient && breakdown ? (
          <div className="w-full flex items-center justify-between gap-1 text-[10px] font-mono font-bold tabular-nums">
            <span className="text-rose-200 whitespace-nowrap">Falta {breakdown.deficit}</span>
            <span className="text-[9px] text-rose-300/95 truncate">Custo {breakdown.cost}▲</span>
          </div>
        ) : breakdown && breakdown.canAfford ? (
          <div className="w-full flex items-center justify-between gap-1 text-[10px] font-mono font-bold tabular-nums">
            <span className="text-amber-200 whitespace-nowrap">Custo −{breakdown.cost}</span>
            <span className="text-[9px] text-amber-100/95 whitespace-nowrap">
              {breakdown.spendFromSkill > 0 && breakdown.spendFromMain > 0
                ? `${breakdown.spendFromSkill} Res + ${breakdown.spendFromMain} Princ`
                : breakdown.spendFromSkill > 0
                ? `${breakdown.spendFromSkill} Reserva`
                : `${breakdown.spendFromMain} Principal`}
            </span>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-1 text-[10px] font-mono tabular-nums whitespace-nowrap">
              <span className="font-serif font-bold uppercase text-[9px] text-sky-300">Mana</span>
              <span className="font-black text-white">
                {clampedMana}
                <span className="text-slate-400 font-semibold">/{clampedMax}</span>
              </span>
            </div>
            <span aria-hidden="true" className="text-slate-600 text-[9px]">·</span>
            <div className="flex items-center gap-1 text-[10px] font-mono tabular-nums whitespace-nowrap">
              <span className="font-serif font-bold uppercase text-[9px] text-cyan-300">Res.</span>
              <span
                className={`font-black ${
                  clampedSkill > 0
                    ? 'text-cyan-200'
                    : effectiveMaxReserve > 0
                    ? 'text-slate-400'
                    : 'text-slate-600'
                }`}
              >
                {clampedSkill}/{effectiveMaxReserve}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

interface OpponentManaCompactMeterProps {
  mana: number;
  maxMana: number;
  skillMana: number;
  maxReserve?: number;
  round?: number;
  freeSkillMana?: boolean;
  compact?: boolean;
}

/**
 * Clean dual Skill Mana + Reserve readout tucked beneath Opponent HP in the Right Wing,
 * showing the opponent's 3+ Main Fractals and 2 Reserve Prisms (with locked vs unlocked slots).
 */
export const OpponentManaCompactMeter: React.FC<OpponentManaCompactMeterProps> = ({
  mana,
  maxMana,
  skillMana,
  maxReserve,
  round = 1,
  freeSkillMana = false,
  compact = false,
}) => {
  const effectiveMaxReserve = Math.max(
    0,
    Math.floor(typeof maxReserve === 'number' ? maxReserve : getMaxReserveManaForRound(round))
  );
  const totalReservePrisms = Math.max(MAX_SKILL_MANA, effectiveMaxReserve);
  const clampedMax = Math.max(1, Math.floor(maxMana || 1));
  const totalMainSlots = Math.max(BASE_MAX_MAIN_MANA, clampedMax);
  const clampedMana = Math.max(0, Math.min(clampedMax, Math.floor(mana)));
  const clampedSkill = Math.max(0, Math.min(effectiveMaxReserve, Math.floor(skillMana)));

  return (
    <div
      className={`w-full rounded-xl bg-slate-950/90 border flex flex-col gap-1 select-none ${
        freeSkillMana ? 'border-emerald-400/50' : 'border-indigo-400/35'
      } ${compact ? 'px-1.5 py-1' : 'px-2.5 py-1.5'}`}
      title={
        freeSkillMana
          ? 'Arena de Testes · Mana Livre ativa para habilidades'
          : `Mana de Habilidades do Oponente: ${clampedMana}/${clampedMax} Principais · ${clampedSkill}/${effectiveMaxReserve} Reserva (Total ${clampedMana + clampedSkill}/${clampedMax + effectiveMaxReserve})`
      }
      aria-label={`Mana do Oponente: ${clampedMana} de ${clampedMax} principais, ${clampedSkill} de ${effectiveMaxReserve} reserva`}
    >
      {/* Top Row: Main Fractals (3 base + dynamic bonus) */}
      <div className="w-full flex items-center justify-between gap-1 text-[9px] font-mono tabular-nums leading-none">
        <span className="font-serif font-bold uppercase tracking-wider text-sky-300">
          {compact ? 'Mana' : 'Fractais Hab.'}
        </span>
        <span className="font-black text-sky-100">
          {freeSkillMana ? (
            <span className="text-emerald-300">∞ Livre</span>
          ) : (
            <>
              {clampedMana}
              <span className="text-slate-400 font-semibold">/{clampedMax}</span>
            </>
          )}
        </span>
      </div>
      <div
        className="w-full grid gap-[3px]"
        style={{ gridTemplateColumns: `repeat(${totalMainSlots}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: totalMainSlots }).map((_, idx) => {
          const isLocked = idx >= clampedMax;
          const isFilled = freeSkillMana || idx < clampedMana;
          return (
            <div
              key={idx}
              className={`rounded-xs transition-all duration-200 ${compact ? 'h-1.5' : 'h-2'} ${
                freeSkillMana
                  ? 'bg-gradient-to-t from-emerald-600 to-emerald-300 shadow-[0_0_5px_rgba(52,211,153,0.6)]'
                  : isFilled
                  ? 'bg-gradient-to-t from-sky-600 to-cyan-300 shadow-[0_0_5px_rgba(56,189,248,0.75)]'
                  : !isLocked
                  ? 'bg-slate-800 border border-slate-600/60'
                  : 'bg-slate-900/60 border border-dashed border-slate-700/70 opacity-45'
              }`}
            />
          );
        })}
      </div>

      {/* Bottom Row: Reserve Prisms (2 base + dynamic bonus up to 10) */}
      <div className="w-full flex items-center justify-between gap-1 pt-0.5 border-t border-slate-800/80">
        <span className="text-[8.5px] font-serif font-bold uppercase tracking-wider text-violet-300 leading-none shrink-0">
          {compact ? 'Res.' : 'Reserva'}
        </span>
        <div className="flex items-center justify-end flex-wrap gap-1">
          {Array.from({ length: Math.min(MAX_EXPANDED_RESERVE_MANA, totalReservePrisms) }).map((_, idx) => {
            const isLocked = idx >= effectiveMaxReserve;
            const isFilled = !isLocked && idx < clampedSkill;
            return (
              <span
                key={idx}
                className={`inline-block rotate-45 rounded-[1px] border transition-all duration-200 ${
                  compact ? 'w-1.5 h-1.5' : 'w-2 h-2'
                } ${
                  isFilled
                    ? 'bg-violet-400 border-fuchsia-100 shadow-[0_0_6px_rgba(192,132,252,0.85)]'
                    : isLocked
                    ? 'bg-slate-950 border-slate-700/60 opacity-40'
                    : 'bg-slate-900 border-violet-500/45'
                }`}
              />
            );
          })}
          <span className="text-[9px] font-mono font-black text-violet-200 tabular-nums leading-none ml-0.5">
            {clampedSkill}/{effectiveMaxReserve}
          </span>
        </div>
      </div>
    </div>
  );
};
