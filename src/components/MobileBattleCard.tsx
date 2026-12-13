import React, { useEffect, useState } from 'react';
import { Eye, Lock, Sparkles, Swords, Shield, Flame } from 'lucide-react';
import { CardInstance } from '../types/game';
import {
  ELEMENT_CONFIG,
  getCardArtCandidates,
  advanceCardArtFallback,
  getThematicCardArt,
} from '../utils/cardVisuals';
import { getCardConditionItems } from '../utils/conditionEffectsConfig';
import { getEffectivePower, getValtraxShieldDamageBonus, isDivineDanielCard } from '../logic/combat';
import { getForgedPalette, useStructureBorderModel } from '../utils/cardForgeTheme';
import { CardFiligreeCorners, SkillGrimoireFrame, StructureCardFrame } from './CardFiligreeSVG';
import { getSkillManaCost } from '../logic/manaSystem';
import {
  FORJA_TEMPER_ROUNDS,
  getMythicWeaponSpecByClass,
  getMythicWeaponSpecById,
  isForjaPrimordialCard,
} from '../logic/mythicWeapons';

interface MobileBattleCardProps {
  card: CardInstance;
  variant: 'board' | 'hand';
  board?: CardInstance[];
  votoSilencioActive?: boolean;
  isPlayable?: boolean;
  unplayableReason?: string;
  isSelected?: boolean;
  isAssignedDefender?: boolean;
  assignedToAttackerName?: string;
  hasAliancaAngiris?: boolean;
  isMiltonTelluricBuffed?: boolean;
  isValtraxDragonBuffed?: boolean;
  isValtraxSelfShieldBuffed?: boolean;
  isSynElectricBuffed?: boolean;
  isHylzFireBuffed?: boolean;
  hasOVazioActive?: boolean;
  hasZykExtraAttack?: boolean;
  actionLabel?: string;
  manaMode?: boolean;
  canAffordMana?: boolean;
  manaCostReduction?: number;
  onClick?: () => void;
  onInspect?: (e: React.MouseEvent) => void;
}

const SHORT_LOCK_REASON = (reason?: string, tier?: number): string => {
  if (!reason) return 'Bloq.';
  const lower = reason.toLowerCase();
  if (lower.includes('fractal') || lower.includes('mana')) return 'Mana🔒';
  if (lower.includes('rodada') || lower.includes('tier')) return `T${tier ?? '?'}🔒`;
  if (lower.includes('limite') || lower.includes('invoca')) return 'Max';
  if (lower.includes('turno') || lower.includes('aguarde')) return 'Vez';
  if (lower.includes('defesa')) return 'Def.';
  if (lower.includes('contra-resposta') || lower.includes('veto')) return 'Resp.';
  if (lower.includes('hélio') || lower.includes('helio')) return 'Hélio2';
  if (lower.includes('lunário') || lower.includes('lunario')) return 'Lun.2';
  if (lower.includes('sacrif')) return 'Sacr.';
  if (lower.includes('peça')) return '1/Rod';
  return 'Bloq.';
};

export const MobileBattleCard: React.FC<MobileBattleCardProps> = ({
  card,
  variant,
  votoSilencioActive = false,
  isPlayable = true,
  unplayableReason,
  isSelected = false,
  isAssignedDefender = false,
  assignedToAttackerName,
  hasAliancaAngiris = false,
  isMiltonTelluricBuffed = false,
  isValtraxDragonBuffed = false,
  isValtraxSelfShieldBuffed = false,
  isSynElectricBuffed = false,
  isHylzFireBuffed = false,
  hasOVazioActive = false,
  hasZykExtraAttack = false,
  actionLabel,
  manaMode = false,
  canAffordMana,
  manaCostReduction = 0,
  onClick,
  onInspect,
}) => {
  const [structureModel] = useStructureBorderModel();
  const [imageError, setImageError] = useState(false);

  const isDivineDanielArt = isDivineDanielCard(card);

  useEffect(() => {
    setImageError(false);
  }, [card.instanceId, card.templateId, card.level, card.isRevealedFaleziel, card.isRedeemedAtlaziel, isDivineDanielArt, card.name]);

  const elementCfg = ELEMENT_CONFIG[card.element] || ELEMENT_CONFIG.Neutro;
  const isSkill = card.type === 'skill';
  const isStructure = card.type === 'structure';
  const isCosmic = card.element === 'Cósmico';
  const forged = getForgedPalette(card.tier, {
    isLevel2: !isSkill && card.level === 2,
    isFugaz: card.isFugaz,
    isSkill,
    isStructure,
    structureModel,
  });

  const artCandidates = getCardArtCandidates(card.templateId, {
    isLvl2: card.level === 2,
    isRevealedFaleziel: card.isRevealedFaleziel,
    isRedeemedAtlaziel: card.isRedeemedAtlaziel,
    isDivineDaniel: isDivineDanielArt,
    isPack: card.isPack,
    name: card.name,
  });
  const thematicFallback = getThematicCardArt(
    card.isRevealedFaleziel ? 'm_faleziel' : card.isRedeemedAtlaziel ? 'm_atlaziel_redimido' : card.templateId,
    card.element,
    isSkill
  );
  const currentArtUrl = artCandidates[0] || '';

  const conditionItems = isSkill ? [] : getCardConditionItems(card);
  const visibleConditions = conditionItems.slice(0, 4);
  const extraConditionsCount = Math.max(0, conditionItems.length - 4);

  const effectivePower = isSkill ? card.power : getEffectivePower(card, votoSilencioActive);

  const isDamaged = !isSkill && card.hp < card.maxHp;
  const isBuffedAtk = !isSkill && card.atk > card.baseAtk;
  const isBuffedPow = !isSkill && effectivePower > card.basePower;

  const sizeClass =
    variant === 'board'
      ? 'w-[66px] h-[94px] sm:w-[78px] sm:h-[110px]'
      : 'w-[70px] h-[92px] sm:w-[82px] sm:h-[104px]';

  const hasBerserker =
    !isSkill &&
    card.hp > 0 &&
    card.silencedRounds === 0 &&
    (card.conditions.has('berserker') || (card.berserkerRoundsRemaining != null && card.berserkerRoundsRemaining > 0));
  const hasCheckMateKing = !isSkill && card.hp > 0 && card.conditions.has('check_mate');

  // Non-hue-only visual border & elevation state
  const stateRingClass = isSelected
    ? 'ring-2 ring-amber-400/95 shadow-[0_0_16px_rgba(251,191,36,0.75)] -translate-y-0.5'
    : isAssignedDefender
    ? 'ring-2 ring-cyan-400/95 shadow-[0_0_16px_rgba(34,211,238,0.7)] -translate-y-0.5'
    : hasCheckMateKing
    ? 'ring-2 ring-amber-300 shadow-[0_0_18px_rgba(220,38,38,0.88),0_0_10px_rgba(251,191,36,0.75)]'
    : hasBerserker
    ? 'ring-2 ring-amber-300/95 berserker-immortal-frame'
    : hasZykExtraAttack
    ? 'ring-1 ring-purple-400/85 shadow-[0_0_14px_rgba(168,85,247,0.68)]'
    : hasOVazioActive
    ? 'ring-1 ring-fuchsia-400 shadow-[0_0_12px_rgba(192,38,211,0.55)]'
    : variant === 'hand' && isPlayable
    ? 'ring-1 ring-emerald-400/85 shadow-[0_4px_14px_rgba(16,185,129,0.3)]'
    : variant === 'hand' && !isPlayable
    ? 'opacity-75 grayscale-[25%]'
    : 'shadow-[0_4px_12px_rgba(0,0,0,0.85)]';

  const speedMeta = card.isFugaz
    ? { label: '⚡Fugaz', cls: 'bg-cyan-950/90 text-cyan-200 border-cyan-400/60' }
    : card.speed === 'rapida'
    ? { label: '🌪️Ráp.', cls: 'bg-amber-950/90 text-amber-200 border-amber-400/60' }
    : { label: '⏳Lenta', cls: 'bg-purple-950/90 text-purple-200 border-purple-400/60' };

  const tierPillBg: Record<number, string> = {
    1: 'bg-stone-800/95 text-stone-200 border-stone-400/60',
    2: 'bg-emerald-950/95 text-emerald-200 border-emerald-400/70',
    3: 'bg-sky-950/95 text-sky-200 border-sky-400/70',
    4: 'bg-purple-950/95 text-purple-200 border-purple-400/70',
    5: 'bg-amber-950/95 text-amber-200 border-amber-400/80',
    6: 'bg-fuchsia-950/95 text-fuchsia-200 border-fuchsia-300/90',
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.();
        }
      }}
      title={
        unplayableReason
          ? `${card.name} — ${unplayableReason}`
          : assignedToAttackerName
          ? `${card.name} (Defendendo ${assignedToAttackerName})`
          : card.name
      }
      className={`group relative ${sizeClass} rounded-[3px] p-[2px] overflow-hidden select-none shrink-0 transition-all duration-150 cursor-pointer active:scale-95 ${stateRingClass} ${
        hasBerserker ? 'berserker-immortal-frame' : ''
      }`}
      style={{
        background: hasCheckMateKing
          ? 'linear-gradient(135deg, #fde68a 0%, #dc2626 28%, #fbbf24 54%, #991b1b 78%, #fef08a 100%)'
          : hasBerserker
          ? 'linear-gradient(135deg, #fde68a 0%, #f59e0b 25%, #dc2626 52%, #fbbf24 78%, #991b1b 100%)'
          : forged.outerMetalGradient,
      }}
    >
      <div
        className="relative w-full h-full rounded-[2px] overflow-hidden bg-stone-950 flex flex-col justify-between"
        style={{
          border: `1px solid ${
            hasCheckMateKing
              ? 'rgba(251, 191, 36, 0.96)'
              : hasBerserker
              ? 'rgba(251, 191, 36, 0.92)'
              : forged.innerFrameBorder
          }`,
        }}
      >
        {hasBerserker && (
          <div
            aria-hidden="true"
            className="berserker-immortal-inner-blaze pointer-events-none absolute inset-0 z-15 rounded-[2px] border border-amber-300/90 shadow-[inset_0_0_14px_rgba(220,38,38,0.72),inset_0_0_6px_rgba(251,191,36,0.85)]"
          />
        )}
        {hasCheckMateKing && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-15 rounded-[2px] overflow-hidden"
          >
            <div className="checkmate-king-aura absolute inset-0 rounded-[2px] border border-amber-300/95 shadow-[inset_0_0_16px_rgba(220,38,38,0.85),inset_0_0_8px_rgba(251,191,36,0.88)] bg-gradient-to-b from-red-600/20 via-transparent to-amber-500/20" />
            <div className="absolute inset-x-0 top-[24%] flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="checkmate-reticle-spin w-11 h-11 drop-shadow-[0_0_6px_rgba(220,38,38,0.9)]">
                <circle cx="50" cy="50" r="38" fill="none" stroke="#ef4444" strokeWidth="3.2" strokeOpacity="0.88" />
                <circle cx="50" cy="50" r="28" fill="none" stroke="#fbbf24" strokeWidth="2.4" strokeDasharray="8 6" />
              </svg>
            </div>
            <div className="absolute inset-x-0 top-[14px] flex justify-center">
              <svg viewBox="0 0 64 40" className="checkmate-crown-float w-6 h-4 drop-shadow-[0_2px_6px_rgba(220,38,38,0.95)]">
                <path
                  d="M8 32 L5 13 L21 22 L32 6 L43 22 L59 13 L56 32 Z"
                  fill="#fbbf24"
                  stroke="#7f1d1d"
                  strokeWidth="2.8"
                  strokeLinejoin="round"
                />
                <circle cx="32" cy="24" r="3.6" fill="#dc2626" />
              </svg>
            </div>
            <div className="absolute inset-x-0.5 top-[50%] flex justify-center">
              <span className="checkmate-banner-pulse px-1 py-0.5 rounded-[2px] bg-red-950/95 border border-amber-300/95 text-[6px] font-serif font-black text-amber-200 uppercase tracking-tight whitespace-nowrap shadow-[0_0_8px_rgba(220,38,38,0.9)]">
                ♚ O REI
              </span>
            </div>
          </div>
        )}
        {/* AURA SOLAR DE HYLZ (+25% Dano em aliados de Fogo) */}
        {isHylzFireBuffed && card.hp > 0 && card.type === 'unit' && (
          <div className="pointer-events-none absolute inset-0 z-[26] overflow-visible rounded-[3px]" aria-hidden="true">
            <div
              className="hylz-solar-card-aura absolute inset-0 rounded-[3px] border border-amber-300/80"
              style={{
                background:
                  'radial-gradient(ellipse at 50% 88%, rgba(251, 146, 60, 0.24) 0%, rgba(250, 204, 21, 0.08) 48%, transparent 76%)',
              }}
            />
            <span
              className="hylz-solar-spark absolute bottom-7 left-1 w-[4px] h-[4px] rounded-full bg-gradient-to-t from-orange-500 via-amber-300 to-yellow-100 shadow-[0_0_6px_rgba(251,191,36,0.95)]"
              style={{ animationDelay: '0s', ['--spark-drift' as string]: '-3px' }}
            />
            <span
              className="hylz-solar-spark absolute bottom-6 right-1.5 w-[4px] h-[4px] rounded-full bg-gradient-to-t from-red-500 via-orange-400 to-yellow-100 shadow-[0_0_6px_rgba(249,115,22,0.95)]"
              style={{ animationDelay: '0.55s', ['--spark-drift' as string]: '4px' }}
            />
            <span
              className="hylz-solar-spark absolute bottom-9 left-[45%] w-[3.5px] h-[3.5px] rounded-full bg-yellow-200 shadow-[0_0_5px_rgba(254,240,138,0.95)]"
              style={{ animationDelay: '1.1s', ['--spark-drift' as string]: '-2px' }}
            />
            <div className="hylz-solar-badge-pulse absolute bottom-[27px] right-0.5 flex items-center gap-0.5 px-1 py-0.5 rounded-[2px] bg-gradient-to-r from-amber-950/95 via-orange-900/95 to-red-950/95 border border-amber-300/95 shadow-[0_0_8px_rgba(249,115,22,0.9)]">
              <svg viewBox="0 0 24 24" className="hylz-solar-sun-spin w-2 h-2 shrink-0">
                <circle cx="12" cy="12" r="4.5" fill="#fef08a" stroke="#f97316" strokeWidth="1.5" />
                <g stroke="#fde047" strokeWidth="2" strokeLinecap="round">
                  <line x1="12" y1="1.5" x2="12" y2="5" />
                  <line x1="12" y1="19" x2="12" y2="22.5" />
                  <line x1="1.5" y1="12" x2="5" y2="12" />
                  <line x1="19" y1="12" x2="22.5" y2="12" />
                </g>
              </svg>
              <span className="font-mono font-black text-[6px] text-amber-200 leading-none">+25%</span>
            </div>
          </div>
        )}
        {/* FORJA PRIMORDIAL — Progresso da Têmpera (Mobile) */}
        {isStructure && isForjaPrimordialCard(card) && card.hp > 0 && (() => {
          const targetSpec = getMythicWeaponSpecByClass(card.forjaTargetClass);
          const progress = Math.max(0, card.forjaTemperProgress ?? 0);
          const target = card.forjaTemperTarget || FORJA_TEMPER_ROUNDS;
          const completed = card.forjaCompletedCount || 0;
          const isPendingBlessing = Boolean(card.forjaPendingBlessing) && !card.forjaExhausted;
          const isExhausted = Boolean(card.forjaExhausted) || (!isPendingBlessing && completed >= 3);
          return (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0.5 bottom-[26px] z-[27] flex items-center justify-center"
            >
              <div
                className={`px-1 py-0.5 rounded-[2px] border flex items-center gap-0.5 shadow ${
                  isExhausted
                    ? 'bg-stone-950/92 border-amber-500/45'
                    : isPendingBlessing
                    ? 'bg-amber-950/95 border-yellow-300/95 animate-pulse'
                    : !targetSpec
                    ? 'bg-amber-950/95 border-amber-300/90 animate-pulse'
                    : 'bg-stone-950/92 border-amber-400/80'
                }`}
                style={
                  !isExhausted && !isPendingBlessing && targetSpec
                    ? { borderColor: `${targetSpec.accentHex}cc`, boxShadow: `0 0 8px ${targetSpec.accentHex}66` }
                    : undefined
                }
              >
                <span className="text-[6.5px] font-mono font-black leading-none text-amber-100 whitespace-nowrap">
                  {isExhausted
                    ? '⚒️✨ 3/3'
                    : isPendingBlessing
                    ? '⚒️✨ PRÓX.'
                    : targetSpec
                    ? `⚒️${targetSpec.icon} ${progress}/${target}`
                    : '⚒️ ESCOLHER'}
                </span>
              </div>
            </div>
          );
        })()}
        {/* ARMA MÍTICA VINCULADA (Mobile) */}
        {!isSkill && !isStructure && card.mythicWeaponId && card.hp > 0 && (() => {
          const wSpec = getMythicWeaponSpecById(card.mythicWeaponId);
          if (!wSpec) return null;
          const isAff = Boolean(card.mythicWeaponAffinityActive);
          const isBlessed = Boolean(card.blacksmithBlessingApplied);
          return (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[27] rounded-[2px] overflow-hidden"
            >
              <div
                className="absolute inset-0 rounded-[2px]"
                style={{
                  boxShadow: isBlessed
                    ? `inset 0 0 14px rgba(251, 191, 36, 0.9), inset 0 0 7px ${wSpec.accentHex}aa`
                    : isAff
                    ? `inset 0 0 12px ${wSpec.accentHex}99, inset 0 0 5px rgba(253,224,71,0.8)`
                    : `inset 0 0 8px ${wSpec.accentHex}66`,
                }}
              />
              <div
                className="absolute bottom-[27px] left-0.5 px-1 py-0.5 rounded-[2px] border flex items-center gap-0.5 shadow"
                style={{
                  backgroundColor: 'rgba(12, 10, 18, 0.92)',
                  borderColor: isBlessed || isAff ? '#fde047' : `${wSpec.accentHex}cc`,
                }}
              >
                <span className="text-[7px] leading-none">{wSpec.secondaryRune}</span>
                {isAff && <span className="text-[6px] leading-none text-yellow-200 font-black">✨</span>}
                {isBlessed && <span className="text-[5.5px] leading-none text-amber-200 font-mono font-black">+50%</span>}
              </div>
            </div>
          );
        })()}
        {isStructure ? (
          <StructureCardFrame
            model={structureModel}
            accentColor={forged.filigreeStroke}
            glowColor={forged.filigreeGlow}
            size="xs"
          />
        ) : isSkill ? (
          <SkillGrimoireFrame
            color={forged.filigreeStroke}
            glowColor={forged.filigreeGlow}
            size="xs"
          />
        ) : (
          <CardFiligreeCorners color={forged.filigreeStroke} sizeClass="w-2.5 h-2.5" />
        )}

        {/* Background Art Layer */}
        <div className="absolute inset-0 bg-gradient-to-b from-stone-900 via-stone-950 to-black">
          {!imageError && currentArtUrl ? (
            <img
              src={currentArtUrl}
              alt={card.name}
              draggable={false}
              onError={(e) => {
                const advanced = advanceCardArtFallback(e.currentTarget, artCandidates);
                if (!advanced) {
                  setImageError(true);
                }
              }}
              className="w-full h-full object-cover object-top"
            />
          ) : (
            <div
              className={`w-full h-full flex items-center justify-center ${thematicFallback.backdropClass} opacity-90`}
            >
              <span className="text-xl drop-shadow">{thematicFallback.icon || elementCfg.icon}</span>
            </div>
          )}
          {/* High-contrast legibility scrims top & bottom */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-6 bg-gradient-to-b from-black/85 via-black/45 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-black via-black/92 to-transparent" />
        </div>

        {/* TOP OVERLAY: Tier, Element, Level & Inspect */}
        <div className="relative z-10 w-full flex items-start justify-between p-0.5 gap-0.5">
          <div className="flex items-center gap-0.5 min-w-0">
            <span
              className={`px-1 py-[1px] rounded text-[8px] font-mono font-black leading-none border tabular-nums shadow ${
                tierPillBg[card.tier] || tierPillBg[1]
              }`}
            >
              T{card.tier}
            </span>
            <span
              className="w-3.5 h-3.5 rounded bg-black/80 border border-white/20 flex items-center justify-center text-[8px] leading-none shrink-0"
              title={isSkill ? speedMeta.label : isStructure ? `Estrutura · ${card.element}` : card.element}
            >
              {isSkill ? (card.speed === 'lenta' ? '⏳' : '🌪️') : elementCfg.icon}
            </span>
            {isStructure && (
              <span
                className="px-1 py-[1px] rounded bg-amber-950/95 border border-amber-400/70 text-amber-200 text-[6.5px] font-black leading-none shadow"
                title="Carta de Estrutura"
              >
                🏛️
              </span>
            )}
            {!isSkill && card.level === 2 && (
              <span
                className="px-1 py-[1px] rounded bg-amber-400 text-stone-950 text-[7px] font-black leading-none shadow"
                title="Nível 2"
              >
                ★2
              </span>
            )}
            {hasAliancaAngiris && (
              <span
                className="w-3.5 h-3.5 rounded bg-amber-500/90 text-stone-950 flex items-center justify-center text-[8px] leading-none shadow"
                title="Aliança Angiris Ativa"
              >
                🪽
              </span>
            )}
            {hasBerserker && (
              <span
                className="px-1 py-[1px] rounded bg-gradient-to-r from-red-700 via-orange-500 to-amber-300 text-stone-950 text-[6px] font-black leading-none border border-amber-100/90 shadow-[0_0_8px_rgba(245,158,11,0.95)]"
                title="🔥 BERSERKER (IMORTAL em 1 ❤️)"
              >
                IMORTAL
              </span>
            )}
          </div>

          {/* Dedicated Inspect Button on board cards so players can read details even when selectable */}
          {variant === 'board' && onInspect && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onInspect(e);
              }}
              aria-label={`Inspecionar ${card.name}`}
              title={`Ver detalhes de ${card.name}`}
              className="w-4 h-4 sm:w-[18px] sm:h-[18px] rounded-md bg-black/80 hover:bg-amber-500 text-amber-200 hover:text-stone-950 border border-amber-400/50 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <Eye size={9} />
            </button>
          )}

          {/* Hand Playable / Lock indicator */}
          {variant === 'hand' && !isPlayable && (
            <span className="px-1 py-[1px] rounded bg-stone-950/90 border border-rose-500/50 text-rose-300 text-[7px] font-mono font-bold leading-none flex items-center gap-0.5 shrink-0">
              <Lock size={7} />
              {SHORT_LOCK_REASON(unplayableReason, card.tier)}
            </span>
          )}
          {variant === 'hand' && isPlayable && (
            <span className="w-3.5 h-3.5 rounded-full bg-emerald-500/95 text-stone-950 flex items-center justify-center shadow-[0_0_6px_rgba(16,185,129,0.9)] shrink-0">
              <Sparkles size={8} />
            </span>
          )}
        </div>

        {/* MIDDLE OVERLAY: Action Ribbon / Conditions Strip */}
        <div className="relative z-10 flex flex-col items-center justify-center px-0.5 gap-0.5 my-auto pointer-events-none">
          {actionLabel && (
            <div
              className={`px-1.5 py-[1px] rounded-full text-[7px] sm:text-[8px] font-serif font-black uppercase tracking-wider border shadow-md flex items-center gap-0.5 ${
                actionLabel === 'Remover'
                  ? 'bg-rose-600/95 text-white border-rose-200'
                  : actionLabel === 'Atacar'
                  ? 'bg-amber-400/95 text-stone-950 border-amber-100'
                  : 'bg-cyan-400/95 text-stone-950 border-cyan-100'
              }`}
            >
              {actionLabel === 'Atacar' && <Swords size={7} />}
              {(actionLabel === 'Defender' || actionLabel === 'Bloquear') && <Shield size={7} />}
              <span>{actionLabel}</span>
            </div>
          )}

          {isAssignedDefender && assignedToAttackerName && !actionLabel && (
            <div className="max-w-full px-1 py-[1px] rounded bg-cyan-950/95 border border-cyan-300/70 text-[7px] font-bold text-cyan-200 truncate">
              🛡️ {assignedToAttackerName}
            </div>
          )}

          {hasZykExtraAttack && !actionLabel && (
            <div className="px-1 py-[1px] rounded bg-purple-950/90 border border-purple-300/70 text-[7px] font-bold text-purple-200 flex items-center gap-0.5">
              <Flame size={7} className="text-purple-300" />
              <span>+1 Atq</span>
            </div>
          )}

          {visibleConditions.length > 0 && (
            <div className="flex items-center justify-center flex-wrap gap-0.5 max-w-full">
              {visibleConditions.map((cond) => {
                const isShieldWithValue =
                  cond.key === 'escudo' && typeof card.shieldAmount === 'number' && card.shieldAmount > 0;
                return (
                  <span
                    key={cond.key}
                    className={`px-[3px] py-[0.5px] rounded leading-none shadow-sm ${
                      isShieldWithValue
                        ? 'bg-sky-950/95 border border-sky-400/85 text-sky-200 text-[7px] font-mono font-black tabular-nums'
                        : 'bg-black/85 border border-white/25 text-[8px]'
                    }`}
                    title={
                      isShieldWithValue
                        ? `${cond.config.name} (+${card.shieldAmount})`
                        : cond.config.name
                    }
                  >
                    {isShieldWithValue ? `${cond.config.icon}+${card.shieldAmount}` : cond.config.icon}
                  </span>
                );
              })}
              {extraConditionsCount > 0 && (
                <span className="px-1 py-[0.5px] rounded bg-amber-950/90 border border-amber-400/60 text-[7px] font-mono font-black text-amber-200 leading-none">
                  +{extraConditionsCount}
                </span>
              )}
            </div>
          )}
        </div>

        {/* BOTTOM OVERLAY: Crisp Nameplate + Forged Stat Plaque */}
        <div
          className="relative z-10 w-full px-1 pb-1 pt-0.5 flex flex-col gap-0.5"
          style={{ borderTop: `1px solid ${forged.headerDividerColor}` }}
        >
          <div className="w-full text-center">
            <span className="block text-[8px] sm:text-[9px] font-serif font-black text-white leading-tight truncate drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
              {card.name}
            </span>
          </div>

          {isSkill ? (() => {
            const baseCost = getSkillManaCost(card, 0);
            const skillCost = getSkillManaCost(card, manaCostReduction);
            const isDiscounted = skillCost < baseCost;
            return (
              <div
                className="w-full flex items-center justify-center gap-0.5"
                title={`Custo: ${skillCost} ${skillCost === 1 ? 'Fractal' : 'Fractais'} de Mana${isDiscounted ? ` (Reduzido de ${baseCost} pelo Árbitro do Cósmos)` : ''} · ${speedMeta.label}`}
              >
                <div
                  className={`px-2 py-[2px] rounded border leading-none flex flex-col items-center justify-center gap-[1.5px] ${
                    canAffordMana === false
                      ? 'bg-rose-950/90 text-rose-200 border-rose-400/80'
                      : isDiscounted
                      ? 'bg-emerald-950/90 text-emerald-200 border-emerald-400/80 shadow-[0_0_6px_rgba(52,211,153,0.45)]'
                      : 'bg-sky-950/90 text-cyan-100 border-cyan-400/75 shadow-[0_0_6px_rgba(56,189,248,0.35)]'
                  }`}
                >
                  <span
                    className={`text-[5.5px] font-sans font-bold uppercase tracking-wider leading-none ${
                      canAffordMana === false ? 'text-rose-300/90' : isDiscounted ? 'text-emerald-300' : 'text-sky-300/90'
                    }`}
                  >
                    {isDiscounted ? 'Custo −' : 'Custo'}
                  </span>
                  <span className="text-[7.5px] sm:text-[8.5px] font-mono font-black tabular-nums leading-none flex items-center gap-1">
                    <svg viewBox="0 0 24 22" width={9} height={9} aria-hidden="true" className="shrink-0">
                      <polygon
                        points="12,1.5 22.5,20 1.5,20"
                        fill={canAffordMana === false ? '#4c0519' : isDiscounted ? '#064e3b' : '#0c2d4d'}
                        stroke={canAffordMana === false ? '#fb7185' : isDiscounted ? '#34d399' : '#38bdf8'}
                        strokeWidth="2.4"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span>{skillCost} MANA</span>
                  </span>
                </div>
              </div>
            );
          })() : isStructure ? (
            <div
              className="w-full grid grid-cols-2 gap-1 rounded-md px-1 py-[2px] font-mono tabular-nums border"
              style={{
                backgroundColor: forged.statWellBg,
                borderColor: forged.statWellBorder,
              }}
            >
              {/* HP */}
              <div
                className="relative flex flex-col items-center leading-none"
                title={`Vida da Estrutura: ${card.hp}/${card.maxHp}`}
              >
                <span className="text-[5.5px] font-sans font-bold uppercase text-amber-200/80">
                  ❤️ VIDA
                </span>
                <span
                  className={`text-[8.5px] sm:text-[9.5px] font-black ${
                    isDamaged ? 'text-rose-400' : 'text-emerald-300'
                  }`}
                >
                  {card.hp}
                </span>
              </div>

              {/* POD */}
              <div
                className="relative flex flex-col items-center leading-none"
                title={`Poder da Estrutura: ${effectivePower}`}
              >
                <span className="text-[5.5px] font-sans font-bold uppercase text-amber-200/80">
                  ⚡ POD
                </span>
                <span
                  className={`text-[8.5px] sm:text-[9.5px] font-black ${
                    votoSilencioActive && card.votoSilencioSavedPower !== undefined
                      ? 'text-stone-400'
                      : isBuffedPow
                      ? 'text-fuchsia-300'
                      : 'text-amber-200'
                  }`}
                >
                  {effectivePower}
                </span>
              </div>
            </div>
          ) : (
            <div
              className="w-full grid grid-cols-3 gap-[2px] rounded-md px-[2px] py-[2px] font-mono tabular-nums border"
              style={{
                backgroundColor: forged.statWellBg,
                borderColor: forged.statWellBorder,
              }}
            >
              {/* HP / SAP */}
              <div
                className="relative flex flex-col items-center leading-none"
                title={isCosmic ? `Sapiência: ${card.hp}/${card.maxHp}` : `Vida: ${card.hp}/${card.maxHp}`}
              >
                <span className="text-[5.5px] font-sans font-bold uppercase text-stone-400">
                  {isCosmic ? 'SAP' : '❤️ HP'}
                </span>
                <span
                  className={`text-[8px] sm:text-[9px] font-black ${
                    isDamaged
                      ? 'text-rose-400'
                      : isCosmic
                      ? 'text-fuchsia-300'
                      : 'text-emerald-300'
                  }`}
                >
                  {isCosmic && card.sapience !== undefined ? card.sapience : card.hp}
                </span>
              </div>

              {/* ATK */}
              <div
                className={`relative flex flex-col items-center leading-none rounded ${
                  (isValtraxDragonBuffed || isValtraxSelfShieldBuffed) && !isCosmic
                    ? 'valtrax-atk-buff-well bg-orange-950/45'
                    : isHylzFireBuffed && !isCosmic
                    ? 'hylz-atk-buff-well bg-amber-950/45'
                    : isSynElectricBuffed && !isCosmic
                    ? 'syn-atk-buff-well bg-yellow-950/40'
                    : isMiltonTelluricBuffed
                    ? 'milton-atk-buff-well bg-lime-950/35'
                    : ''
                }`}
                title={
                  isValtraxSelfShieldBuffed && !isCosmic
                    ? `Ataque: ${card.atk} (🛡️🔥 Valtrax Escudo: +${getValtraxShieldDamageBonus(card).bonusPercent}% Dano)`
                    : isValtraxDragonBuffed && !isCosmic
                    ? `Ataque: ${card.atk} (🐉🔥 Valtrax: +20% Dano Dracônico)`
                    : isHylzFireBuffed && !isCosmic
                    ? `Ataque: ${card.atk} (☀️🔥 Hylz, o Ídolo do Sol: +25% Dano Solar)`
                    : isSynElectricBuffed && !isCosmic
                    ? `Ataque: ${card.atk} (⚡ Syn: +30% Dano Elétrico)`
                    : isMiltonTelluricBuffed
                    ? `Ataque: ${card.atk} (🪨 Milton: +30% Dano Telúrico)`
                    : 'Ataque'
                }
              >
                {(isValtraxDragonBuffed || isValtraxSelfShieldBuffed || isHylzFireBuffed) && !isCosmic && (
                  <div className="pointer-events-none absolute -inset-1 z-30 overflow-visible" aria-hidden="true">
                    <span className="valtrax-ember-a absolute -top-0.5 -left-0.5 w-[4.5px] h-[4.5px] rounded-full bg-gradient-to-br from-yellow-200 via-orange-500 to-red-700 border border-amber-200/85 shadow-[0_0_5px_rgba(249,115,22,0.95)]" />
                    <span
                      className="valtrax-ember-b absolute top-0.5 -right-0.5 w-[4px] h-[4px] rounded-full bg-gradient-to-br from-amber-100 via-orange-400 to-red-600 border border-yellow-200/85"
                      style={{ animationDelay: '0.45s' }}
                    />
                    <span
                      className="valtrax-ember-c absolute -bottom-0.5 left-0.5 w-[3.5px] h-[3.5px] rounded-full bg-gradient-to-br from-orange-200 via-red-500 to-red-800 border border-amber-300/80"
                      style={{ animationDelay: '0.9s' }}
                    />
                  </div>
                )}
                {isMiltonTelluricBuffed && !((isValtraxDragonBuffed || isValtraxSelfShieldBuffed || isHylzFireBuffed) && !isCosmic) && (
                  <div className="pointer-events-none absolute -inset-1 z-30 overflow-visible" aria-hidden="true">
                    <span className="milton-pebble-a absolute -top-0.5 -left-0.5 w-[4.5px] h-[4px] rounded-[40%_60%_55%_45%] bg-gradient-to-br from-amber-300 via-stone-400 to-stone-700 border border-lime-300/80 shadow-[0_0_4px_rgba(163,230,53,0.9)]" />
                    <span
                      className="milton-pebble-b absolute top-0.5 -right-0.5 w-[4px] h-[4px] rounded-[55%_45%_40%_60%] bg-gradient-to-br from-lime-200 via-amber-500 to-stone-700 border border-amber-200/80"
                      style={{ animationDelay: '0.5s' }}
                    />
                    <span
                      className="milton-pebble-c absolute -bottom-0.5 left-0.5 w-[3.5px] h-[3px] rounded-full bg-amber-300 border border-lime-300/75"
                      style={{ animationDelay: '1.0s' }}
                    />
                  </div>
                )}
                <span className="text-[5.5px] font-sans font-bold uppercase text-stone-400">ATK</span>
                <span
                  className={`text-[8px] sm:text-[9px] font-black ${
                    (isValtraxDragonBuffed || isValtraxSelfShieldBuffed) && !isCosmic
                      ? 'text-orange-300'
                      : isHylzFireBuffed && !isCosmic
                      ? 'text-amber-300'
                      : isSynElectricBuffed && !isCosmic
                      ? 'text-yellow-300'
                      : isMiltonTelluricBuffed
                      ? 'text-lime-200'
                      : isBuffedAtk
                      ? 'text-amber-300'
                      : 'text-orange-200'
                  }`}
                >
                  {card.atk}
                </span>
              </div>

              {/* POD */}
              <div
                className={`relative flex flex-col items-center leading-none rounded ${
                  isValtraxDragonBuffed && isCosmic
                    ? 'valtrax-atk-buff-well bg-orange-950/45'
                    : card.rainhaLizBuffed && card.hp > 0
                    ? 'liz-power-buff-well bg-amber-950/40'
                    : ''
                }`}
                title={
                  isValtraxDragonBuffed && isCosmic
                    ? `Poder: ${effectivePower} (🐉🔥 Valtrax: +20% Dano Dracônico)`
                    : card.rainhaLizBuffed && card.hp > 0
                    ? `Poder: ${effectivePower} (👑 Potencializado pela Rainha Liz)`
                    : 'Poder'
                }
              >
                {isValtraxDragonBuffed && isCosmic && (
                  <div className="pointer-events-none absolute -inset-1 z-30 overflow-visible" aria-hidden="true">
                    <span className="valtrax-ember-a absolute -top-0.5 -left-0.5 w-[4.5px] h-[4.5px] rounded-full bg-gradient-to-br from-yellow-200 via-orange-500 to-red-700 border border-amber-200/85 shadow-[0_0_5px_rgba(249,115,22,0.95)]" />
                    <span
                      className="valtrax-ember-b absolute top-0.5 -right-0.5 w-[4px] h-[4px] rounded-full bg-gradient-to-br from-amber-100 via-orange-400 to-red-600 border border-yellow-200/85"
                      style={{ animationDelay: '0.45s' }}
                    />
                    <span
                      className="valtrax-ember-c absolute -bottom-0.5 left-0.5 w-[3.5px] h-[3.5px] rounded-full bg-gradient-to-br from-orange-200 via-red-500 to-red-800 border border-amber-300/80"
                      style={{ animationDelay: '0.9s' }}
                    />
                  </div>
                )}
                {card.rainhaLizBuffed && card.hp > 0 && (
                  <div className="pointer-events-none absolute -top-3.5 left-1/2 z-30 liz-floating-crown flex items-center justify-center" aria-hidden="true">
                    <span className="text-[10px] leading-none drop-shadow-[0_0_6px_rgba(251,191,36,0.95)]">👑</span>
                  </div>
                )}
                <span className="text-[5.5px] font-sans font-bold uppercase text-stone-400">POD</span>
                <span
                  className={`text-[8px] sm:text-[9px] font-black ${
                    votoSilencioActive && card.votoSilencioSavedPower !== undefined
                      ? 'text-stone-400'
                      : isValtraxDragonBuffed && isCosmic
                      ? 'text-orange-300'
                      : card.rainhaLizBuffed && card.hp > 0
                      ? 'text-amber-200'
                      : isBuffedPow
                      ? 'text-fuchsia-300'
                      : 'text-purple-200'
                  }`}
                >
                  {effectivePower}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
