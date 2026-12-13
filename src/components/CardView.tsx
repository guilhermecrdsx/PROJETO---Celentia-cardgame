import React, { useState, useEffect, useRef } from 'react';
import { Eye } from 'lucide-react';
import { CardInstance } from '../types/game';
import { ELEMENT_CONFIG, getCardArtCandidates, getThematicCardArt } from '../utils/cardVisuals';
import { getCardConditionItems } from '../utils/conditionEffectsConfig';
import { getCardClasses, getValtraxShieldDamageBonus, isDivineDanielCard } from '../logic/combat';
import { CardBackTheme, useVisualPreferences } from '../utils/visualTheme';
import { HIDE_TIER_6_BORDER } from '../data/cards';
import { getForgedPalette, StructureBorderModel, useStructureBorderModel } from '../utils/cardForgeTheme';
import { CardFiligreeCorners, CardFiligreeDivider, FacetedGemMedallion, SkillGrimoireFrame, StructureCardFrame } from './CardFiligreeSVG';
import { CardBackArt } from './CardBackArt';
import { getSkillManaCost, isGeneratedUnitSkill } from '../logic/manaSystem';
import { getCardStatColors } from '../utils/statColors';
import {
  FORJA_TEMPER_ROUNDS,
  getMythicWeaponSpecByClass,
  getMythicWeaponSpecById,
  isForjaPrimordialCard,
} from '../logic/mythicWeapons';

interface CardViewProps {
  card: CardInstance;
  isPlayable?: boolean;
  unplayableReason?: string;
  isSelected?: boolean;
  isTargetCandidate?: boolean;
  isTargetable?: boolean;
  isAssignedDefender?: boolean;
  assignedToAttackerName?: string;
  isCombatAttacker?: boolean;
  isOpponentHand?: boolean;
  isDying?: boolean;
  isNewDrawn?: boolean;
  isDiscarding?: boolean;
  isLevelingUp?: boolean;
  hasAliancaAngiris?: boolean;
  isMiltonTelluricBuffed?: boolean;
  isValtraxDragonBuffed?: boolean;
  isValtraxSelfShieldBuffed?: boolean;
  isSynElectricBuffed?: boolean;
  isHylzFireBuffed?: boolean;
  isLockedByTier?: boolean;
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
  onInspect?: (e?: React.MouseEvent) => void;
  actionLabel?: string;
  badgeText?: string;
  hasOVazioActive?: boolean;
  cardBackOverride?: CardBackTheme;
  manaMode?: boolean;
  canAffordMana?: boolean;
  manaCostReduction?: number;
  structureModelOverride?: StructureBorderModel;
}

export const CardView: React.FC<CardViewProps> = ({
  card,
  isPlayable = true,
  unplayableReason,
  isSelected = false,
  isTargetCandidate = false,
  isTargetable = false,
  isAssignedDefender = false,
  assignedToAttackerName,
  isCombatAttacker = false,
  isOpponentHand = false,
  isDying = false,
  isNewDrawn = false,
  isDiscarding = false,
  isLevelingUp = false,
  hasAliancaAngiris = false,
  isMiltonTelluricBuffed = false,
  isValtraxDragonBuffed = false,
  isValtraxSelfShieldBuffed = false,
  isSynElectricBuffed = false,
  isHylzFireBuffed = false,
  hasOVazioActive = false,
  size = 'md',
  onClick,
  onInspect,
  actionLabel,
  badgeText,
  cardBackOverride,
  manaMode = false,
  canAffordMana = true,
  manaCostReduction = 0,
  structureModelOverride,
}) => {
  const [storedStructureModel] = useStructureBorderModel();
  const activeStructureModel = structureModelOverride ?? storedStructureModel;
  const [imageError, setImageError] = useState(false);
  const [artCandidateIndex, setArtCandidateIndex] = useState(0);
  const [artAspectRatio, setArtAspectRatio] = useState(1);
  const [justLeveledUp, setJustLeveledUp] = useState(false);
  const prevLevelRef = useRef<{ id: string; level?: 1 | 2 }>({
    id: card.instanceId,
    level: card.level,
  });
  const { foilEffects, cardBack, isTouchDevice } = useVisualPreferences();

  const isDivineDanielArt = isDivineDanielCard(card);

  useEffect(() => {
    setImageError(false);
    setArtCandidateIndex(0);
    setArtAspectRatio(1);
  }, [card.instanceId, card.templateId, card.level, card.isRevealedFaleziel, card.isRedeemedAtlaziel, isDivineDanielArt, card.name]);

  // Universal Level-Up detector: triggers for ANY card transitioning from Level 1 to Level 2
  useEffect(() => {
    if (
      prevLevelRef.current.id === card.instanceId &&
      prevLevelRef.current.level === 1 &&
      card.level === 2
    ) {
      setJustLeveledUp(true);
      const timer = setTimeout(() => setJustLeveledUp(false), 1850);
      prevLevelRef.current = { id: card.instanceId, level: card.level };
      return () => clearTimeout(timer);
    }
    prevLevelRef.current = { id: card.instanceId, level: card.level };
  }, [card.instanceId, card.level]);

  const showLevelUpAnim = Boolean(isLevelingUp || justLeveledUp);

  // If face-down in opponent's hand
  if (isOpponentHand) {
    const dimClass =
      size === 'sm' ? 'w-28 h-44' : size === 'lg' ? 'w-64 h-96' : 'w-44 h-64';

    return (
      <CardBackArt
        theme={cardBackOverride ?? cardBack}
        context="live"
        compact={size === 'sm'}
        className={`${dimClass} rounded-[3px] shadow-2xl cursor-default transition-transform ${
          isNewDrawn ? 'animate-in fade-in slide-in-from-top-6 duration-300' : ''
        }`}
      />
    );
  }

  // Size styling dimensions
  const sizeClasses = {
    sm: 'w-28 h-44 text-[10px]',
    md: 'w-44 h-64 text-xs',
    lg: 'w-72 h-[420px] text-sm',
  }[size];

  const isSkill = card.type === 'skill';
  const isStructure = card.type === 'structure';
  const hasBerserkerImmortal =
    !isSkill &&
    card.hp > 0 &&
    card.silencedRounds === 0 &&
    (card.conditions.has('berserker') || (card.berserkerRoundsRemaining != null && card.berserkerRoundsRemaining > 0));
  const isSeniel =
    !isSkill &&
    (card.templateId === 'n_seniel' ||
      card.templateId === 'n_saniel' ||
      (card.name.toLowerCase().includes('saniel') && !card.name.toLowerCase().includes('jurisdição')));
  const isArchangel =
    Boolean(card.isArchangel) ||
    Boolean(card.isRevealedFaleziel) ||
    hasAliancaAngiris ||
    card.templateId === 'n_zael' ||
    card.templateId === 'm_inariel' ||
    card.templateId === 'm_umael' ||
    card.templateId === 'n_seniel' ||
    card.templateId === 'n_saniel' ||
    card.templateId === 'n_polus' ||
    card.templateId === 'n_torvyx' ||
    card.templateId === 'm_fanx' ||
    card.templateId === 'g_kaliel' ||
    card.templateId === 'm_faleziel' ||
    card.name.toLowerCase().includes('fanael') ||
    card.name.toLowerCase().includes('kaliel') ||
    card.name.toLowerCase().includes('faleziel');
  const hasLevelSystem =
    !isSkill &&
    (card.tier === 5 || card.tier === 6) &&
    (card.level !== undefined ||
      isSeniel ||
      card.templateId === 'g_barao_well' ||
      card.templateId === 'm_licia' ||
      card.templateId === 'g_craff' ||
      card.templateId === 'm_titano' ||
      card.templateId === 'n_helio' ||
      card.templateId === 'g_lunario' ||
      card.templateId === 'm_bonetrus' ||
      card.templateId === 'g_kaliel' ||
      card.name.toLowerCase().includes('kaliel') ||
      card.templateId === 'n_o_sol' ||
      card.templateId === 'g_a_lua');
  const isLevel2 = !isSkill && card.level === 2;
  const isOSolLvl2 =
    isLevel2 &&
    (card.templateId === 'n_o_sol' || card.name.trim().toLowerCase().startsWith('o sol'));
  const isALuaLvl2 =
    isLevel2 &&
    (card.templateId === 'g_a_lua' || card.name.trim().toLowerCase().startsWith('a lua'));
  const isTier5 = card.tier === 5 || (HIDE_TIER_6_BORDER && card.tier === 6);
  const isTier6 = !HIDE_TIER_6_BORDER && card.tier === 6;
  const isSilenced = card.silencedRounds > 0;
  const isEffectivelyDying = isDying || card.isDying;
  // EXCLUSIVELY Tier 5 and Tier 6 cards get Foil & Prismatic Sheen!
  const isFoilCard = foilEffects && (isTier5 || isTier6);

  // Kingdom styling colors
  const kingdomColor = {
    granty: 'text-amber-400',
    musmo: 'text-sky-400',
    naneya: 'text-emerald-400',
  }[card.kingdom] || 'text-stone-300';

  const kingdomLabel = {
    granty: 'Granty',
    musmo: 'Musmo',
    naneya: 'Naneya',
  }[card.kingdom] || 'Reino';

  const conditionBadges = getCardConditionItems(card);
  const hasBarreira = card.conditions.has('barreira') || (card.barreiraRoundsRemaining != null && card.barreiraRoundsRemaining > 0);
  const isAuroraIceBarreira = hasBarreira && (card.templateId === 'g_aurora' || card.element === 'Gelo');
  const hasCongelado = card.conditions.has('congelado') || (card.freezeRoundsRemaining != null && card.freezeRoundsRemaining > 0);
  const hasEletrificado = card.conditions.has('eletrificado') || (card.eletrificadoRoundsRemaining != null && card.eletrificadoRoundsRemaining > 0);
  const hasTorpor = card.conditions.has('entorpecer') || card.conditions.has('torpor') || (card.entorpecerRoundsRemaining != null && card.entorpecerRoundsRemaining > 0);
  const hasQueimadura = card.conditions.has('queimadura') || (card.burnTurnsRemaining != null && card.burnTurnsRemaining > 0);
  const hasPraga = card.conditions.has('praga') || (card.pragaRoundsRemaining != null && card.pragaRoundsRemaining > 0);
  const hasCorrosao = card.conditions.has('corrosao') || (card.corrosaoRoundsRemaining != null && card.corrosaoRoundsRemaining > 0);
  const hasSangramento = card.conditions.has('sangramento') || (card.sangramentoRoundsRemaining != null && card.sangramentoRoundsRemaining > 0);
  const hasEnfraquecido = card.conditions.has('enfraquecido') || (card.enfraquecidoRoundsRemaining != null && card.enfraquecidoRoundsRemaining > 0);
  const hasEtereo = card.conditions.has('etereo');
  const hasImunidade = card.conditions.has('imunidade') || (card.immunedRounds != null && card.immunedRounds > 0);
  const hasBerserker =
    !isSkill &&
    card.silencedRounds === 0 &&
    (card.conditions.has('berserker') || (card.berserkerRoundsRemaining != null && card.berserkerRoundsRemaining > 0));
  const hasCheckMateKing = !isSkill && card.hp > 0 && card.conditions.has('check_mate');

  const forged = getForgedPalette(card.tier, {
    isLevel2,
    isFugaz: card.isFugaz,
    isSkill,
    isStructure,
    structureModel: activeStructureModel,
  });
  const medallionSizePx = size === 'sm' ? 26 : size === 'lg' ? 42 : 31;

  // Top-left Element/Skill Faceted Gem Medallion
  const renderElementOrSpeedMedallion = () => {
    if (isSkill) {
      const isSlow = card.speed === 'lenta';
      return (
        <FacetedGemMedallion
          topColor={isSlow ? '#ddd6fe' : '#bae6fd'}
          midColor={isSlow ? '#8b5cf6' : '#0ea5e9'}
          bottomColor={isSlow ? '#3b0764' : '#0369a1'}
          borderColor={isSlow ? 'rgba(139,92,246,0.65)' : 'rgba(56,189,248,0.65)'}
          sizePx={medallionSizePx}
          title={isSlow ? 'Habilidade Lenta' : 'Habilidade Rápida'}
        >
          <span className={`${size === 'sm' ? 'text-[10px]' : size === 'lg' ? 'text-base' : 'text-[11px]'} leading-none select-none`}>
            {isSlow ? '⏳' : '🌪️'}
          </span>
          <span
            className={`font-black uppercase tracking-tight text-slate-200 leading-none ${
              size === 'sm' ? 'text-[5px]' : size === 'lg' ? 'text-[8px]' : 'text-[6px]'
            }`}
          >
            {isSlow ? 'LENTO' : 'RÁPIDO'}
          </span>
        </FacetedGemMedallion>
      );
    }

    let elemIcon = '🛡️';
    let elemText = card.element || 'Neutro';
    let elemTextColor = 'text-stone-300';
    let gemColors = { top: '#e2e8f0', mid: '#64748b', bottom: '#1e293b', glow: 'rgba(148,163,184,0.45)' };

    switch (card.element) {
      case 'Telúrico':
      case 'Terra':
        elemIcon = '🌿';
        elemText = 'Telúrico';
        elemTextColor = 'text-emerald-300';
        gemColors = { top: '#a7f3d0', mid: '#10b981', bottom: '#064e3b', glow: 'rgba(16,185,129,0.55)' };
        break;
      case 'Cósmico':
        elemIcon = '🧬';
        elemText = 'Cósmico';
        elemTextColor = 'text-indigo-300';
        gemColors = { top: '#c7d2fe', mid: '#6366f1', bottom: '#1e1b4b', glow: 'rgba(99,102,241,0.65)' };
        break;
      case 'Mágico':
        elemIcon = '✨';
        elemText = 'Mágico';
        elemTextColor = 'text-purple-300';
        gemColors = { top: '#e9d5ff', mid: '#a855f7', bottom: '#3b0764', glow: 'rgba(168,85,247,0.55)' };
        break;
      case 'Neutro':
        elemIcon = '🧭';
        elemText = 'Neutro';
        elemTextColor = 'text-stone-200';
        gemColors = { top: '#e7e5e4', mid: '#78716c', bottom: '#292524', glow: 'rgba(168,162,158,0.45)' };
        break;
      case 'Fogo':
        elemIcon = '🔥';
        elemText = 'Fogo';
        elemTextColor = 'text-rose-300';
        gemColors = { top: '#fecdd3', mid: '#f43f5e', bottom: '#881337', glow: 'rgba(244,63,94,0.55)' };
        break;
      case 'Água':
        elemIcon = '💧';
        elemText = 'Água';
        elemTextColor = 'text-sky-300';
        gemColors = { top: '#bae6fd', mid: '#0ea5e9', bottom: '#0c4a6e', glow: 'rgba(56,189,248,0.55)' };
        break;
      case 'Elétrico':
        elemIcon = '⚡';
        elemText = 'Elétrico';
        elemTextColor = 'text-amber-300';
        gemColors = { top: '#fef08a', mid: '#f59e0b', bottom: '#78350f', glow: 'rgba(251,191,36,0.55)' };
        break;
      case 'Gelo':
        elemIcon = '❄️';
        elemText = 'Gelo';
        elemTextColor = 'text-cyan-200';
        gemColors = { top: '#cffafe', mid: '#06b6d4', bottom: '#164e63', glow: 'rgba(6,182,212,0.65)' };
        break;
      case 'Divino':
        elemIcon = '⚜️';
        elemText = 'Divino';
        elemTextColor = 'text-amber-200';
        gemColors = { top: '#fef9c3', mid: '#fbbf24', bottom: '#92400e', glow: 'rgba(251,191,36,0.75)' };
        break;
      case 'Sombrio':
        elemIcon = '🌑';
        elemText = 'Sombrio';
        elemTextColor = 'text-fuchsia-300';
        gemColors = { top: '#f5d0fe', mid: '#c026d3', bottom: '#4a044e', glow: 'rgba(192,38,211,0.75)' };
        break;
    }

    return (
      <FacetedGemMedallion
        topColor={gemColors.top}
        midColor={gemColors.mid}
        bottomColor={gemColors.bottom}
        borderColor={gemColors.glow}
        sizePx={medallionSizePx}
        glowShadow={`0 0 8px ${gemColors.glow}`}
        title={`Elemento: ${card.element}`}
      >
        <span className={`${size === 'sm' ? 'text-[10px]' : size === 'lg' ? 'text-base' : 'text-[11px]'} leading-none select-none`}>
          {elemIcon}
        </span>
        <span
          className={`font-black uppercase tracking-tight leading-none ${elemTextColor} ${
            size === 'sm' ? 'text-[5px]' : size === 'lg' ? 'text-[8px]' : 'text-[6px]'
          }`}
        >
          {elemText}
        </span>
      </FacetedGemMedallion>
    );
  };

  const isLvl2Art = card.level === 2;
  const isPackArt = card.templateId === 'pack_atormentador' || card.isPack;
  const artCandidates = getCardArtCandidates(card.templateId, {
    isLvl2: isLvl2Art,
    isRevealedFaleziel: card.isRevealedFaleziel,
    isRedeemedAtlaziel: card.isRedeemedAtlaziel,
    isDivineDaniel: isDivineDanielArt,
    isPack: isPackArt,
    name: card.name,
  });
  const currentArtSrc = artCandidates[artCandidateIndex];
  const hasRealArt = !imageError && Boolean(currentArtSrc);
  const minBarHeightPx = size === 'sm' ? 28 : size === 'lg' ? 44 : 34;

  // Dedicated artwork or thematic fantasy scene
  const renderCardArtCenter = () => {
    if (hasRealArt && currentArtSrc) {
      return (
        <div className="absolute inset-0 w-full h-full overflow-hidden bg-[#0e0c16]">
          <img
            key={currentArtSrc}
            src={currentArtSrc}
            alt={card.name}
            onLoad={(e) => {
              const { naturalWidth, naturalHeight } = e.currentTarget;
              if (naturalWidth > 0 && naturalHeight > 0) {
                setArtAspectRatio(naturalWidth / naturalHeight);
              }
            }}
            onError={() => {
              if (artCandidateIndex + 1 < artCandidates.length) {
                setArtCandidateIndex((idx) => idx + 1);
              } else {
                setImageError(true);
              }
            }}
            className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0d0b14]/45 via-transparent to-black/15 pointer-events-none" />
        </div>
      );
    }

    const thematic = getThematicCardArt(
      card.isRevealedFaleziel
        ? 'm_faleziel'
        : card.isRedeemedAtlaziel
        ? 'm_atlaziel_redimido'
        : card.templateId,
      card.element,
      isSkill
    );
    const primaryIcon = isArchangel && !card.templateId.startsWith('g_lucent') && card.templateId !== 'n_kamui' ? '🪽' : thematic.icon;

    return (
      <div
        className={`absolute inset-0 bg-gradient-to-br ${thematic.backdropClass} flex flex-col items-center justify-center p-2 text-center select-none overflow-hidden`}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background: `radial-gradient(circle at 50% 45%, ${thematic.glowColor}, transparent 68%)`,
          }}
        />
        <div
          className={`relative z-10 flex items-center justify-center rounded-full border-2 ${thematic.ringColor} bg-black/45 backdrop-blur-sm shadow-2xl ${
            size === 'sm' ? 'w-11 h-11' : size === 'lg' ? 'w-24 h-24' : 'w-14 h-14'
          }`}
          style={{ boxShadow: `0 0 18px ${thematic.glowColor}` }}
        >
          <span
            className={`${
              size === 'sm' ? 'text-xl' : size === 'lg' ? 'text-5xl' : 'text-3xl'
            } filter drop-shadow-[0_4px_8px_rgba(0,0,0,0.9)] leading-none`}
          >
            {primaryIcon}
          </span>
          <span
            className={`absolute -bottom-1 -right-1 rounded-full bg-stone-950/90 border border-white/25 flex items-center justify-center ${
              size === 'sm' ? 'w-4 h-4 text-[8px]' : size === 'lg' ? 'w-7 h-7 text-sm' : 'w-5 h-5 text-[10px]'
            }`}
          >
            {thematic.secondaryRune}
          </span>
        </div>
        <span
          className={`relative z-10 font-serif tracking-wider font-bold text-stone-200/90 uppercase mt-1.5 drop-shadow ${
            size === 'sm' ? 'text-[6.5px]' : size === 'lg' ? 'text-[11px]' : 'text-[8.5px]'
          }`}
        >
          {thematic.tagLabel} · {kingdomLabel}
        </span>
      </div>
    );
  };

  // Level 1 progress label for all progressive cards
  const getLevel1ProgressLabel = () => {
    if (isSilenced) return 'NV 1 (SILENCIADO)';
    if (isSeniel) return `NV 1 (${card.attackCount || 0}/2)`;
    if (card.templateId === 'g_barao_well') return `NV 1 (${card.skillsUsedWhileAlive || 0}/2)`;
    if (card.templateId === 'm_titano') return `NV 1 (${card.levelUpProgress || 0}/3)`;
    if (card.templateId === 'g_lunario') return `NV 1 (${card.defendCount || 0}/2)`;
    if (card.templateId === 'g_kaliel') return 'NV 1 (3 ANGIRIS)';
    return 'NÍVEL 1';
  };

  return (
    <div
      onClick={!isEffectivelyDying && isPlayable && onClick ? onClick : (onInspect ? () => onInspect() : undefined)}
      onContextMenu={(e) => {
        if (onInspect) {
          e.preventDefault();
          onInspect(e);
        }
      }}
      className={`group relative select-none transition-all duration-300 overflow-hidden rounded-[3px] ${
        size === 'sm' ? 'p-[2.5px]' : 'p-[3px]'
      } ${sizeClasses} tcg-card-3d celentia-forged-card ${showLevelUpAnim ? 'animate-card-levelup-ascension z-40' : ''} ${
        hasBerserkerImmortal && !isEffectivelyDying ? 'berserker-immortal-frame' : ''
      } ${
        isEffectivelyDying
          ? 'scale-90 opacity-40 rotate-6 filter grayscale contrast-150 bg-red-950 transition-all duration-700'
          : isDiscarding
          ? 'scale-75 opacity-20 -translate-y-8 filter blur-[1px] transition-all duration-500'
          : isNewDrawn
          ? 'animate-in fade-in zoom-in-75 slide-in-from-bottom-4 duration-300 ring-2 ring-amber-400 shadow-amber-500/40'
          : isSelected
          ? 'ring-4 ring-amber-400 scale-105 shadow-[0_0_24px_rgba(251,191,36,0.75)] -translate-y-2'
          : isCombatAttacker
          ? 'ring-4 ring-red-500 shadow-[0_0_24px_rgba(239,68,68,0.75)] -translate-y-1.5'
          : isAssignedDefender
          ? 'ring-4 ring-blue-500 shadow-[0_0_24px_rgba(59,130,246,0.75)]'
          : isTargetCandidate || isTargetable
          ? 'ring-4 ring-emerald-400 animate-pulse cursor-pointer shadow-[0_0_24px_rgba(16,185,129,0.75)]'
          : hasCheckMateKing
          ? 'ring-2 ring-amber-400 shadow-[0_0_26px_rgba(220,38,38,0.85),0_0_14px_rgba(251,191,36,0.75)]'
          : hasBerserkerImmortal
          ? 'ring-2 ring-amber-300/95'
          : !isPlayable
          ? 'opacity-65 filter grayscale-[30%] cursor-not-allowed'
          : 'hover:-translate-y-1.5 hover:shadow-[0_14px_32px_rgba(0,0,0,0.92)] cursor-pointer'
      }`}
      style={{
        background:
          hasCheckMateKing && !isEffectivelyDying
            ? 'linear-gradient(135deg, #fde68a 0%, #dc2626 26%, #fbbf24 52%, #991b1b 78%, #fef08a 100%)'
            : hasBerserkerImmortal && !isEffectivelyDying
            ? 'linear-gradient(135deg, #fde68a 0%, #f59e0b 24%, #dc2626 52%, #fbbf24 78%, #991b1b 100%)'
            : forged.outerMetalGradient,
        boxShadow: forged.bezelShadow,
      }}
      title={
        hasCheckMateKing
          ? `${card.name} — ♚ O REI (CHECK MATE): Derrote O REI e vença a partida.`
          : hasBerserkerImmortal
          ? `${unplayableReason || card.name} — 🔥 BERSERKER (IMORTAL em 1 ❤️ — apenas Obliterar ou Silêncio podem abater)`
          : unplayableReason || card.name
      }
    >
      {/* Inner Dark-Steel Engraved Card Chassis */}
      <div
        className="relative w-full h-full rounded-[2px] overflow-hidden flex flex-col justify-between bg-[#0c0a12]"
        style={{
          border: `1px solid ${
            hasCheckMateKing && !isEffectivelyDying
              ? 'rgba(251, 191, 36, 0.95)'
              : hasBerserkerImmortal && !isEffectivelyDying
              ? 'rgba(251, 191, 36, 0.9)'
              : forged.innerFrameBorder
          }`,
          boxShadow: 'inset 0 0 10px rgba(0,0,0,0.9)',
        }}
      >
      {/* TCG Holographic Foil Sweep on Tier 5 and Prismatic Rainbow on Tier 6 */}
      {isTier6 ? (
        <div className="pointer-events-none absolute inset-0 z-25 tcg-prismatic-overlay" />
      ) : isFoilCard ? (
        <div className="pointer-events-none absolute inset-0 z-25 tcg-foil-overlay" />
      ) : null}

      {/* Universal Level-Up Ascension Effects Overlay (Shockwave + Light Beam + Floating Badge) */}
      {showLevelUpAnim && (
        <div className="pointer-events-none absolute inset-0 z-50 overflow-hidden rounded-[2px]">
          <div className="absolute inset-0 bg-gradient-to-t from-amber-500/45 via-yellow-300/65 to-white/40 animate-levelup-beam mix-blend-screen" />
          <div className="absolute inset-2 rounded-[2px] border-4 border-amber-300 animate-levelup-shockwave shadow-[0_0_30px_rgba(251,191,36,1)]" />
          <div className="absolute top-1/2 left-1/2 animate-levelup-badge px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-500 text-stone-950 font-serif font-black text-[9px] tracking-wider uppercase shadow-[0_0_20px_rgba(251,191,36,1)] border border-white whitespace-nowrap">
            👑 NÍVEL 2!
          </div>
        </div>
      )}

      {/* Card-Type Dedicated Border Ornament: Structure (4 Models) | Skill (Arcane Grimoire) | Unit (Celestial Filigree) */}
      {isStructure ? (
        <StructureCardFrame
          model={activeStructureModel}
          accentColor={forged.filigreeStroke}
          glowColor={forged.filigreeGlow}
          size={size}
        />
      ) : isSkill ? (
        <SkillGrimoireFrame
          color={forged.filigreeStroke}
          glowColor={forged.filigreeGlow}
          size={size}
        />
      ) : (
        <CardFiligreeCorners
          color={forged.filigreeStroke}
          glowColor={forged.filigreeGlow}
          sizeClass={size === 'sm' ? 'w-3.5 h-3.5' : size === 'lg' ? 'w-6 h-6' : 'w-4 h-4'}
        />
      )}

      {/* Evolved Level 2 Imperial Sun Hairline Glow */}
      {isLevel2 && (
        <div className="absolute inset-[1.5px] rounded-[2px] border border-amber-300/55 pointer-events-none z-20 shadow-[inset_0_0_12px_rgba(251,191,36,0.35)]" />
      )}

      {/* Fugaz smoky pulsating vapor border & aura */}
      {card.isFugaz && (
        <div className="absolute inset-0 pointer-events-none z-20 rounded-[2px] border-2 border-amber-400/90 animate-pulse shadow-[inset_0_0_24px_rgba(245,158,11,0.55),0_0_30px_rgba(239,68,68,0.7)] mix-blend-screen bg-gradient-to-t from-amber-500/15 via-transparent to-red-500/15" />
      )}

      {/* Berserker Immortality blazing golden-crimson frame overlay */}
      {hasBerserkerImmortal && !isEffectivelyDying && (
        <div
          aria-hidden="true"
          className="berserker-immortal-inner-blaze pointer-events-none absolute inset-0 z-22 rounded-[2px] border-2 border-amber-300/90 shadow-[inset_0_0_20px_rgba(220,38,38,0.72),inset_0_0_8px_rgba(251,191,36,0.85)] bg-gradient-to-t from-red-700/18 via-transparent to-amber-400/14"
        />
      )}

      {/* Passiva Secreta XADREZ — "O REI" (CHECK MATE): Coroa Real Flutuante + Alvo Giratório + Aura Escarlate-Dourada */}
      {hasCheckMateKing && !isEffectivelyDying && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-24 rounded-[2px] overflow-hidden"
        >
          {/* Aura escarlate-dourada pulsante */}
          <div className="checkmate-king-aura absolute inset-0 rounded-[2px] border-2 border-amber-300/95 shadow-[inset_0_0_26px_rgba(220,38,38,0.82),inset_0_0_12px_rgba(251,191,36,0.88)] bg-gradient-to-b from-red-600/20 via-transparent to-amber-500/20" />

          {/* Mira giratória de Xeque-Mate sobre o centro da arte */}
          <div className="absolute inset-x-0 top-[22%] flex items-center justify-center">
            <svg
              viewBox="0 0 100 100"
              className={`checkmate-reticle-spin ${size === 'sm' ? 'w-14 h-14' : size === 'lg' ? 'w-28 h-28' : 'w-20 h-20'} drop-shadow-[0_0_10px_rgba(220,38,38,0.9)]`}
            >
              <circle cx="50" cy="50" r="38" fill="none" stroke="#ef4444" strokeWidth="2.8" strokeOpacity="0.88" />
              <circle cx="50" cy="50" r="29" fill="none" stroke="#fbbf24" strokeWidth="2" strokeDasharray="8 6" strokeOpacity="0.95" />
              <line x1="50" y1="4" x2="50" y2="20" stroke="#fef08a" strokeWidth="3" strokeLinecap="round" />
              <line x1="50" y1="80" x2="50" y2="96" stroke="#fef08a" strokeWidth="3" strokeLinecap="round" />
              <line x1="4" y1="50" x2="20" y2="50" stroke="#fef08a" strokeWidth="3" strokeLinecap="round" />
              <line x1="80" y1="50" x2="96" y2="50" stroke="#fef08a" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </div>

          {/* Coroa Real Dourada Flutuante acima da arte */}
          <div className={`absolute inset-x-0 ${size === 'sm' ? 'top-[20px]' : size === 'lg' ? 'top-[38px]' : 'top-[26px]'} flex flex-col items-center`}>
            <svg
              viewBox="0 0 64 40"
              className={`checkmate-crown-float ${size === 'sm' ? 'w-7 h-5' : size === 'lg' ? 'w-14 h-9' : 'w-10 h-6'} drop-shadow-[0_3px_8px_rgba(220,38,38,0.95)]`}
            >
              <path
                d="M8 32 L5 13 L21 22 L32 6 L43 22 L59 13 L56 32 Z"
                fill="url(#xadrezCrownGrad)"
                stroke="#7f1d1d"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <line x1="32" y1="6" x2="32" y2="1" stroke="#fef08a" strokeWidth="2.4" strokeLinecap="round" />
              <line x1="28.5" y1="3.5" x2="35.5" y2="3.5" stroke="#fef08a" strokeWidth="2.2" strokeLinecap="round" />
              <circle cx="32" cy="24" r="3.4" fill="#dc2626" stroke="#fef08a" strokeWidth="1" />
              <circle cx="17" cy="26" r="2.2" fill="#fef08a" />
              <circle cx="47" cy="26" r="2.2" fill="#fef08a" />
              <defs>
                <linearGradient id="xadrezCrownGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fef08a" />
                  <stop offset="55%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#b45309" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          {/* Faixa imperial O REI · CHECK MATE */}
          <div className={`absolute inset-x-1 ${size === 'sm' ? 'top-[47%]' : 'top-[49%]'} flex justify-center`}>
            <div
              className={`checkmate-banner-pulse px-1.5 py-0.5 rounded bg-gradient-to-r from-red-950/95 via-red-800/95 to-red-950/95 border border-amber-300/95 shadow-[0_0_12px_rgba(220,38,38,0.95)] flex items-center gap-1 ${
                size === 'sm' ? 'text-[6.5px]' : size === 'lg' ? 'text-[10px]' : 'text-[8px]'
              } font-serif font-black tracking-wider text-amber-200 uppercase whitespace-nowrap`}
            >
              <span>♚</span>
              <span>O REI · CHECK MATE</span>
            </div>
          </div>
        </div>
      )}

      {/* AURA SOLAR DE HYLZ, O ÍDOLO DO SOL (+25% Dano em aliados de Fogo) */}
      {isHylzFireBuffed && card.hp > 0 && card.type === 'unit' && (
        <div
          className="pointer-events-none absolute inset-0 z-[26] overflow-visible rounded-[3px]"
          aria-hidden="true"
        >
          {/* Halo perimetral solar pulsante */}
          <div
            className="hylz-solar-card-aura absolute inset-0 rounded-[3px] border border-amber-300/80"
            style={{
              background:
                'radial-gradient(ellipse at 50% 88%, rgba(251, 146, 60, 0.24) 0%, rgba(250, 204, 21, 0.08) 45%, transparent 74%)',
            }}
          />

          {/* Brasas e fagulhas solares ascendendo pelas bordas da unidade */}
          <span
            className="hylz-solar-spark absolute bottom-8 left-1.5 w-[5px] h-[5px] rounded-full bg-gradient-to-t from-orange-500 via-amber-300 to-yellow-100 shadow-[0_0_8px_rgba(251,191,36,0.95)]"
            style={{ animationDelay: '0s', ['--spark-drift' as string]: '-4px' }}
          />
          <span
            className="hylz-solar-spark absolute bottom-6 right-2 w-[5.5px] h-[5.5px] rounded-full bg-gradient-to-t from-red-500 via-orange-400 to-yellow-100 shadow-[0_0_8px_rgba(249,115,22,0.95)]"
            style={{ animationDelay: '0.45s', ['--spark-drift' as string]: '5px' }}
          />
          <span
            className="hylz-solar-spark absolute bottom-10 left-[32%] w-[4px] h-[4px] rounded-full bg-gradient-to-t from-amber-500 to-yellow-100 shadow-[0_0_6px_rgba(253,224,71,0.95)]"
            style={{ animationDelay: '0.85s', ['--spark-drift' as string]: '3px' }}
          />
          <span
            className="hylz-solar-spark absolute bottom-9 right-[30%] w-[4.5px] h-[4.5px] rounded-full bg-gradient-to-t from-orange-600 via-amber-400 to-yellow-100 shadow-[0_0_7px_rgba(251,146,60,0.95)]"
            style={{ animationDelay: '1.2s', ['--spark-drift' as string]: '-5px' }}
          />
          <span
            className="hylz-solar-spark absolute bottom-12 left-2.5 w-[3.5px] h-[3.5px] rounded-full bg-yellow-200 shadow-[0_0_6px_rgba(254,240,138,0.95)]"
            style={{ animationDelay: '1.5s', ['--spark-drift' as string]: '4px' }}
          />

          {/* Selo Solar Flutuante (+25% Dano Solar de Hylz) com coroa giratória */}
          <div
            className={`hylz-solar-badge-pulse absolute ${
              size === 'sm' ? 'bottom-[34px] right-1' : size === 'lg' ? 'bottom-[52px] right-1.5' : 'bottom-[40px] right-1'
            } flex items-center gap-0.5 px-1.5 py-0.5 rounded-[2px] bg-gradient-to-r from-amber-950/95 via-orange-900/95 to-red-950/95 border border-amber-300/95 shadow-[0_0_10px_rgba(249,115,22,0.9)]`}
          >
            <svg
              viewBox="0 0 24 24"
              className={`hylz-solar-sun-spin shrink-0 ${
                size === 'sm' ? 'w-2.5 h-2.5' : size === 'lg' ? 'w-3.5 h-3.5' : 'w-3 h-3'
              }`}
            >
              <circle cx="12" cy="12" r="4.5" fill="#fef08a" stroke="#f97316" strokeWidth="1.5" />
              <g stroke="#fde047" strokeWidth="1.8" strokeLinecap="round">
                <line x1="12" y1="1.5" x2="12" y2="4.5" />
                <line x1="12" y1="19.5" x2="12" y2="22.5" />
                <line x1="1.5" y1="12" x2="4.5" y2="12" />
                <line x1="19.5" y1="12" x2="22.5" y2="12" />
                <line x1="4.6" y1="4.6" x2="6.8" y2="6.8" />
                <line x1="17.2" y1="17.2" x2="19.4" y2="19.4" />
                <line x1="19.4" y1="4.6" x2="17.2" y2="6.8" />
                <line x1="6.8" y1="17.2" x2="4.6" y2="19.4" />
              </g>
            </svg>
            <span
              className={`font-mono font-black tracking-tight text-amber-200 leading-none ${
                size === 'sm' ? 'text-[7px]' : size === 'lg' ? 'text-[10px]' : 'text-[8px]'
              }`}
            >
              +25%
            </span>
          </div>
        </div>
      )}

      {/* FORJA PRIMORDIAL — Indicador de Têmpera (3 rodadas · Máx. 3 armas/partida) */}
      {isStructure && isForjaPrimordialCard(card) && card.hp > 0 && !isEffectivelyDying && (() => {
        const targetSpec = getMythicWeaponSpecByClass(card.forjaTargetClass);
        const progress = Math.max(0, card.forjaTemperProgress ?? 0);
        const target = card.forjaTemperTarget || FORJA_TEMPER_ROUNDS;
        const completed = card.forjaCompletedCount || 0;
        const isPendingBlessing = Boolean(card.forjaPendingBlessing) && !card.forjaExhausted;
        const isExhausted = Boolean(card.forjaExhausted) || (!isPendingBlessing && completed >= 3);
        return (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute z-[27] inset-x-1.5 ${
              size === 'sm' ? 'bottom-[34px]' : size === 'lg' ? 'bottom-[54px]' : 'bottom-[40px]'
            } flex flex-col items-center gap-0.5`}
          >
            <div
              className={`w-full px-1.5 py-0.5 rounded-[3px] border backdrop-blur-sm flex items-center justify-between gap-1 shadow-lg ${
                isExhausted
                  ? 'bg-stone-950/92 border-amber-500/45'
                  : isPendingBlessing
                  ? 'bg-amber-950/95 border-yellow-300/95 animate-pulse shadow-[0_0_14px_rgba(251,191,36,0.55)]'
                  : !targetSpec
                  ? 'bg-amber-950/95 border-amber-300/90 animate-pulse'
                  : 'bg-stone-950/92 border-amber-400/80'
              }`}
              style={
                !isExhausted && !isPendingBlessing && targetSpec
                  ? {
                      borderColor: `${targetSpec.accentHex}cc`,
                      boxShadow: `0 0 12px ${targetSpec.accentHex}66`,
                    }
                  : undefined
              }
            >
              <span
                className={`font-serif font-black uppercase tracking-tight truncate leading-none ${
                  size === 'sm' ? 'text-[6.5px]' : size === 'lg' ? 'text-[9.5px]' : 'text-[7.5px]'
                }`}
                style={{
                  color: isExhausted
                    ? '#d6d3d1'
                    : isPendingBlessing
                    ? '#fef08a'
                    : targetSpec
                    ? targetSpec.ringHex
                    : '#fde68a',
                }}
              >
                {isExhausted
                  ? '⚒️✨ BÊNÇÃO (3/3)'
                  : isPendingBlessing
                  ? '⚒️✨ BÊNÇÃO PRÓX. ROD.'
                  : targetSpec
                  ? `⚒️ ${targetSpec.icon} ${targetSpec.element}`
                  : '⚒️ ESCOLHER ARMA'}
              </span>
              {!isExhausted && !isPendingBlessing && targetSpec && (
                <div className="flex items-center gap-0.5 shrink-0">
                  {Array.from({ length: target }).map((_, idx) => (
                    <span
                      key={idx}
                      className={`rounded-[1px] border ${
                        size === 'sm' ? 'w-2 h-1.5' : size === 'lg' ? 'w-3 h-2' : 'w-2.5 h-1.5'
                      }`}
                      style={{
                        borderColor: idx < progress ? targetSpec.ringHex : 'rgba(255,255,255,0.22)',
                        backgroundColor: idx < progress ? targetSpec.accentHex : 'rgba(28,25,23,0.85)',
                        boxShadow: idx < progress ? `0 0 6px ${targetSpec.glowHex}` : 'none',
                      }}
                    />
                  ))}
                  <span
                    className={`font-mono font-black leading-none ml-0.5 ${
                      size === 'sm' ? 'text-[6.5px]' : size === 'lg' ? 'text-[9px]' : 'text-[7.5px]'
                    }`}
                    style={{ color: targetSpec.ringHex }}
                  >
                    {progress}/{target}
                  </span>
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* ARMA MÍTICA VINCULADA — Brasão e Aura da Relíquia Forjada */}
      {!isSkill && !isStructure && card.mythicWeaponId && card.hp > 0 && !isEffectivelyDying && (() => {
        const wSpec = getMythicWeaponSpecById(card.mythicWeaponId);
        if (!wSpec) return null;
        const isAff = Boolean(card.mythicWeaponAffinityActive);
        const isBlessed = Boolean(card.blacksmithBlessingApplied);
        return (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[27] overflow-hidden rounded-[2px]"
          >
            <div
              className="absolute inset-0 rounded-[2px]"
              style={{
                boxShadow: isBlessed
                  ? `inset 0 0 22px rgba(251, 191, 36, 0.9), inset 0 0 12px ${wSpec.accentHex}aa`
                  : isAff
                  ? `inset 0 0 18px ${wSpec.accentHex}95, inset 0 0 8px rgba(253, 224, 71, 0.8)`
                  : `inset 0 0 12px ${wSpec.accentHex}66`,
              }}
            />
            <div
              className={`absolute ${
                size === 'sm' ? 'bottom-[34px] left-1 max-w-[88%]' : size === 'lg' ? 'bottom-[54px] left-1.5 max-w-[90%]' : 'bottom-[40px] left-1 max-w-[88%]'
              } flex items-center gap-0.5 px-1.5 py-0.5 rounded-[3px] border shadow-lg backdrop-blur-sm`}
              style={{
                background: isAff || isBlessed
                  ? `linear-gradient(90deg, rgba(28,18,6,0.96), ${wSpec.accentHex}55, rgba(28,18,6,0.96))`
                  : 'rgba(12, 10, 18, 0.92)',
                borderColor: isBlessed || isAff ? '#fde047' : `${wSpec.accentHex}cc`,
                boxShadow: isBlessed || isAff
                  ? `0 0 10px ${wSpec.accentHex}aa, 0 0 6px rgba(253,224,71,0.75)`
                  : `0 0 8px ${wSpec.accentHex}70`,
              }}
            >
              <span className={size === 'sm' ? 'text-[8px] leading-none' : size === 'lg' ? 'text-[11px] leading-none' : 'text-[9px] leading-none'}>
                {wSpec.secondaryRune}
              </span>
              <span
                className={`font-serif font-black tracking-tight truncate leading-none ${
                  size === 'sm' ? 'text-[6.5px]' : size === 'lg' ? 'text-[9px]' : 'text-[7.5px]'
                }`}
                style={{ color: isBlessed || isAff ? '#fef08a' : wSpec.ringHex }}
              >
                {isAff ? `✨ ${wSpec.name}` : wSpec.name}
              </span>
              {isBlessed && (
                <span
                  className={`font-mono font-black leading-none shrink-0 text-amber-200 ${
                    size === 'sm' ? 'text-[6px]' : size === 'lg' ? 'text-[8.5px]' : 'text-[7px]'
                  }`}
                >
                  ⚒️+50%
                </span>
              )}
            </div>
          </div>
        );
      })()}

      {/* ========================================================
          1. TOP HEADER (Forged Metal Plate + Faceted Medallions)
      ======================================================== */}
      <div
        className={`relative celentia-forged-engrave px-1.5 ${
          size === 'sm' ? 'py-0.5' : 'py-1'
        } flex items-center justify-between shrink-0 z-20`}
        style={{
          background: forged.headerBg,
          borderBottom: `1px solid ${forged.headerDividerColor}`,
        }}
      >
        <div className="shrink-0 flex items-center justify-center">
          {renderElementOrSpeedMedallion()}
        </div>

        <div className="flex-1 px-1 text-center min-w-0">
          <h3
            className={`font-serif font-black text-white tracking-tight truncate leading-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] ${
              size === 'sm' ? 'text-[10px]' : size === 'lg' ? 'text-sm' : 'text-xs'
            }`}
            title={card.name}
          >
            {card.name}
          </h3>
          <div
            className={`text-[7px] sm:text-[8px] font-sans font-medium truncate leading-none mt-0.5 ${
              isStructure ? 'text-amber-200/95 font-bold tracking-wide' : 'text-stone-300/90'
            }`}
          >
            {isSkill
              ? 'Carta de habilidade'
              : isStructure
              ? '🏛️ Carta de Estrutura'
              : isArchangel
              ? '🪽 Unidade Arcanjo'
              : 'Carta de Unidade'}
          </div>
          <div className={`text-[8px] sm:text-[9px] font-serif font-extrabold truncate leading-none mt-0.5 ${kingdomColor} drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]`}>
            {kingdomLabel}
          </div>
        </div>

        <div className="shrink-0 flex items-center justify-center">
          <FacetedGemMedallion
            topColor={forged.gemTop}
            midColor={forged.gemMid}
            bottomColor={forged.gemBottom}
            borderColor={forged.filigreeGlow}
            sizePx={medallionSizePx}
            glowShadow={isTier6 || isTier5 ? `0 0 10px ${forged.filigreeGlow}` : undefined}
          >
            <span
              className={`font-serif font-black tracking-tight leading-none ${
                size === 'sm' ? 'text-[11px]' : size === 'lg' ? 'text-base' : 'text-[13px]'
              }`}
              style={{ color: isTier6 ? '#f9a8d4' : forged.textAccent }}
            >
              {card.tier}
            </span>
            <span
              className={`font-black uppercase tracking-wider leading-none mt-[1px] ${
                size === 'sm' ? 'text-[4.5px]' : size === 'lg' ? 'text-[7px]' : 'text-[5.5px]'
              }`}
              style={{ color: isTier6 ? '#f9a8d4' : forged.textAccent }}
            >
              {isTier6 ? 'SUP' : 'TIER'}
            </span>
          </FacetedGemMedallion>
        </div>

        <CardFiligreeDivider
          lineColor={forged.headerDividerColor}
          gemTop={forged.gemTop}
          gemMid={forged.gemMid}
          gemBottom={forged.gemBottom}
          gemSize={size === 'sm' ? 'xs' : size === 'lg' ? 'md' : 'sm'}
          positionClass="-bottom-[5px]"
          variant={isSkill ? 'skill' : isStructure ? 'structure' : 'unit'}
        />
      </div>

      {/* ========================================================
          2. ADAPTIVE BODY (Exact-Fit Artwork + Dynamic Bottom Bar)
      ======================================================== */}
      <div className="relative flex-1 min-h-0 w-full flex flex-col overflow-hidden bg-[#0a0810]">
      <div
        className={`relative w-full bg-[#100e17] flex items-center justify-center overflow-hidden ${
          hasRealArt ? 'shrink-0' : 'flex-1 min-h-0'
        }`}
        style={
          hasRealArt
            ? {
                aspectRatio: `${artAspectRatio}`,
                maxHeight: `calc(100% - ${minBarHeightPx}px)`,
              }
            : undefined
        }
      >
        {renderCardArtCenter()}

        <div className="absolute inset-0 shadow-[inset_0_0_15px_rgba(0,0,0,0.7)] pointer-events-none" />

        {/* Persistent Condition Atmospheric Visuals on Card */}
        {hasImunidade && (
          <div className="pointer-events-none absolute inset-0 z-10 border-2 border-amber-300/75 shadow-[inset_0_0_18px_rgba(253,224,71,0.42)]" />
        )}
        {hasBerserker && (
          <div className="pointer-events-none absolute inset-0 z-10 border-2 border-orange-500/85 bg-gradient-to-t from-red-600/20 via-transparent to-orange-500/15 shadow-[inset_0_0_22px_rgba(249,115,22,0.55)] animate-pulse" />
        )}
        {hasEtereo && (
          <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-tr from-cyan-500/20 via-indigo-400/15 to-sky-300/25 border border-cyan-300/60 shadow-[inset_0_0_16px_rgba(34,211,238,0.45)]" />
        )}
        {hasBarreira && (
          <div
            className={`pointer-events-none absolute inset-0 z-10 ${
              isAuroraIceBarreira
                ? 'border-2 border-cyan-200/85 bg-gradient-to-b from-cyan-200/25 via-transparent to-sky-300/25 shadow-[inset_0_0_18px_rgba(165,243,252,0.55)]'
                : 'border-2 border-sky-400/70 bg-sky-400/10 shadow-[inset_0_0_14px_rgba(56,189,248,0.45)]'
            }`}
          >
            {isAuroraIceBarreira && (
              <>
                <span className="absolute top-1 left-1/2 -translate-x-1/2 text-[9px] drop-shadow-[0_0_6px_#67e8f9]">❄️</span>
                <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-white/90" />
                <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-white/90" />
              </>
            )}
          </div>
        )}
        {hasCongelado && (
          <div className="pointer-events-none absolute inset-0 z-10 condition-frost-aura bg-gradient-to-br from-cyan-200/35 via-sky-400/15 to-white/30 border-2 border-cyan-200/80 shadow-[inset_0_0_20px_rgba(103,232,249,0.6)]" />
        )}
        {hasQueimadura && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 z-10 bg-gradient-to-t from-orange-600/40 via-red-500/15 to-transparent animate-pulse" />
        )}
        {hasEletrificado && (
          <div className="pointer-events-none absolute inset-0 z-10 condition-electric-aura border-2 border-yellow-300/80" />
        )}
        {hasTorpor && (
          <div className="pointer-events-none absolute inset-0 z-10 condition-torpor-aura bg-gradient-to-br from-white/50 via-fuchsia-400/35 to-white/40 mix-blend-screen" />
        )}
        {hasPraga && (
          <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-lime-900/50 via-purple-900/25 to-transparent border-2 border-lime-400/75 shadow-[inset_0_0_16px_rgba(132,204,22,0.45)] animate-pulse" />
        )}
        {hasCorrosao && (
          <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-lime-500/30 via-emerald-900/20 to-lime-950/55 border-2 border-lime-300/85 shadow-[inset_0_0_18px_rgba(163,230,53,0.6)] animate-pulse" />
        )}
        {hasSangramento && (
          <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-rose-900/55 via-red-800/20 to-transparent border-2 border-rose-500/80 shadow-[inset_0_0_18px_rgba(244,63,94,0.65)] animate-pulse" />
        )}
        {hasEnfraquecido && (
          <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-purple-950/45 via-slate-900/25 to-violet-950/50 border-2 border-purple-400/75 shadow-[inset_0_0_16px_rgba(168,85,247,0.55)]" />
        )}
        {card.imprisonedUnit && (
          <>
            <svg
              className="pointer-events-none absolute inset-0 w-full h-full z-20 opacity-90"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id={`barelio-chain-${card.instanceId}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#f0abfc" />
                  <stop offset="50%" stopColor="#a855f7" />
                  <stop offset="100%" stopColor="#581c87" />
                </linearGradient>
              </defs>
              <path
                d="M 10 92 Q 35 50 50 8"
                fill="none"
                stroke={`url(#barelio-chain-${card.instanceId})`}
                strokeWidth="3.2"
                strokeDasharray="5 2.5"
              />
              <path
                d="M 90 92 Q 65 50 50 8"
                fill="none"
                stroke={`url(#barelio-chain-${card.instanceId})`}
                strokeWidth="3.2"
                strokeDasharray="5 2.5"
              />
            </svg>
            <div
              className="absolute top-1 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1 bg-purple-950/95 border border-fuchsia-400 text-fuchsia-100 font-black text-[7px] px-1.5 py-0.5 rounded shadow-[0_0_12px_rgba(168,85,247,0.95)] whitespace-nowrap"
              title={`Prisioneiro em correntes: ${card.imprisonedUnit.name} (${card.imprisonedUnit.hp}/${card.imprisonedUnit.maxHp} Vida)`}
            >
              <span>⛓️</span>
              <span>{card.imprisonedUnit.name.split(',')[0]} ({card.imprisonedUnit.hp}❤️)</span>
            </div>
          </>
        )}

        {/* Fugaz Special Badge */}
        {card.isFugaz && (
          <div
            className="absolute top-1 left-1 z-30 flex items-center gap-1 bg-gradient-to-r from-amber-600 via-orange-500 to-red-600 text-white font-black text-[7px] sm:text-[8px] px-1.5 py-0.5 rounded shadow-[0_0_12px_rgba(245,158,11,0.95)] border border-yellow-300 animate-pulse"
            title="FUGAZ: Esta carta desaparece no fim da rodada se não for usada!"
          >
            <span>⚡💨</span>
            <span>FUGAZ</span>
          </div>
        )}

        {/* Pack Special Badge */}
        {card.isPack && (
          <div
            className="absolute top-1 left-1 z-30 flex items-center gap-1 bg-gradient-to-r from-purple-700 via-fuchsia-600 to-indigo-700 text-white font-black text-[7px] sm:text-[8px] px-1.5 py-0.5 rounded shadow-[0_0_12px_rgba(168,85,247,0.9)] border border-purple-300"
            title="MINI-PACOTE: Ocupa 1 slot no baralho e se divide em Tor, Men e Tador no jogo!"
          >
            <span>📦</span>
            <span>3 EM 1</span>
          </div>
        )}

        {/* Legendary Level Indicator */}
        {hasLevelSystem && !card.isFugaz && !card.isPack && (
          <div className="absolute top-1 left-1 z-20 select-none">
            {isLevel2 ? (
              <div
                className={`flex items-center gap-1 bg-gradient-to-r from-amber-600 via-yellow-400 to-amber-500 text-stone-950 font-black rounded-md border border-yellow-100 shadow-[0_0_12px_rgba(251,191,36,0.95)] ${
                  size === 'sm' ? 'px-1 py-0.2 text-[7px]' : size === 'lg' ? 'px-2 py-0.5 text-xs' : 'px-1.5 py-0.5 text-[8px]'
                }`}
                title={`${card.name} Nível 2 Desperto!`}
              >
                <span>👑</span>
                <span className="font-mono font-black tracking-wider">NÍVEL 2</span>
              </div>
            ) : (
              <div
                className={`flex items-center gap-1 bg-stone-900/95 text-stone-200 font-bold rounded-md border border-amber-400/60 shadow-[0_2px_6px_rgba(0,0,0,0.9)] ${
                  size === 'sm' ? 'px-1 py-0.2 text-[7px]' : size === 'lg' ? 'px-2 py-0.5 text-xs' : 'px-1.5 py-0.5 text-[8px]'
                }`}
              >
                <span className="text-amber-400">★</span>
                <span className="font-mono tracking-tight text-amber-200">
                  {getLevel1ProgressLabel()}
                </span>
              </div>
            )}
          </div>
        )}


        {/* Bottom-Right Acquired Multiclass Badges */}
        {card.extraElements && card.extraElements.length > 0 && (
          <div
            className="absolute bottom-1.5 right-1 z-25 flex flex-wrap justify-end gap-0.5 max-w-[65%] pointer-events-auto"
            title={`Multiclasse: ${getCardClasses(card).join(' + ')}`}
          >
            {card.extraElements.map((extra) => {
              const cfg = ELEMENT_CONFIG[extra] || ELEMENT_CONFIG.Neutro;
              return (
                <span
                  key={extra}
                  className={`inline-flex items-center gap-0.5 rounded-full border ${cfg.border} ${cfg.bgBadge} ${cfg.textBadge} font-black uppercase shadow-lg ${
                    size === 'sm' ? 'px-1 py-0 text-[7px]' : size === 'lg' ? 'px-2 py-0.5 text-[10px]' : 'px-1.5 py-0.5 text-[8px]'
                  }`}
                >
                  <span>{cfg.icon}</span>
                  {size !== 'sm' && <span>+{cfg.name}</span>}
                </span>
              );
            })}
          </div>
        )}

        {/* Bottom-Left Crisp Condition Badges (ESCUDO appears strictly here when active) */}
        {conditionBadges.length > 0 && (
          <div className="absolute bottom-1.5 left-1.5 z-20 flex flex-wrap gap-1 max-w-[90%] pointer-events-auto">
            {conditionBadges.slice(0, 8).map((item) => {
              const isShieldWithValue =
                item.key === 'escudo' && typeof card.shieldAmount === 'number' && card.shieldAmount > 0;
              return (
                <span
                  key={item.key}
                  title={`${item.config.icon} ${item.config.name}${
                    isShieldWithValue ? ` (+${card.shieldAmount})` : ''
                  } (${item.config.categoryName})\nNatureza: ${item.sourceLabel}\n${item.config.shortDesc}`}
                  className={`inline-flex items-center justify-center font-bold rounded-[2px] shadow-[0_2px_6px_rgba(0,0,0,0.95)] border-2 ${item.sourceBorderClass} ${item.sourceBgClass} ${item.sourceTextClass} transition-transform hover:scale-115 cursor-help ${
                    isShieldWithValue
                      ? size === 'sm'
                        ? 'h-4 px-1 gap-0.5 text-[8px] font-mono tabular-nums'
                        : size === 'lg'
                        ? 'h-6 px-1.5 gap-0.5 text-xs font-mono tabular-nums'
                        : 'h-5 px-1 gap-0.5 text-[9.5px] font-mono tabular-nums'
                      : size === 'sm'
                      ? 'w-4 h-4 text-[9px]'
                      : size === 'lg'
                      ? 'w-6 h-6 text-sm'
                      : 'w-5 h-5 text-xs'
                  }`}
                >
                  <span className="leading-none">{item.config.icon}</span>
                  {isShieldWithValue && (
                    <span className="leading-none font-black">+{card.shieldAmount}</span>
                  )}
                </span>
              );
            })}
          </div>
        )}

        {/* Special Synergy / Status badges */}
        {hasAliancaAngiris && (
          <div
            className={`absolute ${
              hasLevelSystem ? 'top-6 sm:top-7' : 'top-1'
            } left-1 z-20 bg-amber-500 text-stone-950 font-black text-[7px] px-1 py-0.2 rounded shadow-[0_0_8px_rgba(245,158,11,0.8)] border border-amber-300`}
          >
            🪽 Angiris
          </div>
        )}

        {hasBerserkerImmortal && !isEffectivelyDying && (
          <div
            className="absolute top-1 right-1 z-25 flex items-center gap-0.5 bg-gradient-to-r from-red-800 via-orange-600 to-amber-400 text-stone-950 font-black tracking-wider uppercase rounded-[4px] border border-amber-100/90 shadow-[0_0_12px_rgba(245,158,11,0.95)] px-1 py-[1px]"
            title={`🔥 BERSERKER (IMORTAL): Não pode morrer por dano convencional (mín. 1 ❤️). Apenas Obliterar ou Silêncio superam.`}
          >
            <span className={size === 'sm' ? 'text-[7px] leading-none' : 'text-[8.5px] leading-none'}>🔥</span>
            <span className={size === 'sm' ? 'text-[6.5px] leading-none' : 'text-[7.5px] leading-none'}>IMORTAL</span>
          </div>
        )}

        {isSilenced && (
          <div
            className={`absolute ${
              hasLevelSystem && hasAliancaAngiris ? 'top-11 sm:top-12' : hasLevelSystem ? 'top-6 sm:top-7' : 'top-1'
            } left-1 z-20 bg-rose-600 text-white font-bold text-[7px] px-1 py-0.2 rounded shadow border border-rose-400`}
          >
            🔇 Silêncio ({card.silencedRounds}r)
          </div>
        )}

        {(actionLabel || badgeText) && isPlayable && !isAssignedDefender && (
          <div
            className={`pointer-events-none absolute top-1 left-1/2 -translate-x-1/2 z-30 transition-opacity bg-amber-400 text-stone-950 font-black text-[7.5px] px-1.5 py-0.2 rounded-full shadow border border-yellow-100 uppercase ${
              isTouchDevice ? 'opacity-95' : 'opacity-0 group-hover:opacity-100'
            }`}
          >
            {badgeText || actionLabel}
          </div>
        )}

        {onInspect && size !== 'lg' && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onInspect(e);
            }}
            className={`absolute top-1/2 right-1 -translate-y-1/2 z-35 rounded-full bg-stone-950/90 hover:bg-amber-500 text-amber-300 hover:text-stone-950 border border-amber-400/70 shadow-md flex items-center justify-center transition-opacity cursor-pointer ${
              size === 'sm' ? 'w-5 h-5' : 'w-6 h-6'
            } ${isTouchDevice ? 'opacity-90' : 'opacity-0 group-hover:opacity-100'}`}
            title={`Inspecionar ${card.name}`}
            aria-label={`Inspecionar ${card.name}`}
          >
            <Eye size={size === 'sm' ? 11 : 13} />
          </button>
        )}

        {hasOVazioActive && (isOSolLvl2 || isALuaLvl2) && (
          <div className="pointer-events-none absolute top-1 left-1/2 -translate-x-1/2 z-35 px-1.5 py-0.5 rounded-full bg-black/90 border border-purple-400 text-purple-200 font-black text-[7px] tracking-wider uppercase shadow-[0_0_12px_rgba(168,85,247,0.9)] animate-pulse whitespace-nowrap">
            🌌 O VAZIO
          </div>
        )}

      </div>

      {/* ========================================================
          3. ADAPTIVE BOTTOM BAR (Forged Metal Engraved Stat Wells)
      ======================================================== */}
      {card.type === 'structure' ? (
        (() => {
          const statColors = getCardStatColors(card, {
            isMiltonTelluricBuffed: false,
            isValtraxDragonBuffed: false,
            isValtraxSelfShieldBuffed: false,
            isSynElectricBuffed: false,
          });
          const hpWellBorder =
            statColors.hpState === 'below_base'
              ? 'rgba(220, 38, 38, 0.8)'
              : statColors.hpState === 'damaged_above_base'
              ? 'rgba(252, 165, 165, 0.65)'
              : statColors.hpState === 'buffed'
              ? 'rgba(52, 211, 153, 0.55)'
              : forged.statWellBorder;
          return (
            <div
              className={`relative z-25 w-full ${
                hasRealArt ? 'flex-1' : 'shrink-0'
              } celentia-forged-engrave grid grid-cols-2 gap-1.5 px-2.5 py-1 text-center shadow-[0_-4px_14px_rgba(0,0,0,0.88)]`}
              style={{
                minHeight: `${minBarHeightPx}px`,
                background: forged.footerBg,
                borderTop: `1px solid ${forged.headerDividerColor}`,
              }}
            >
              <CardFiligreeDivider
                lineColor={forged.headerDividerColor}
                gemTop={forged.gemTop}
                gemMid={forged.gemMid}
                gemBottom={forged.gemBottom}
                gemSize={size === 'sm' ? 'xs' : 'sm'}
                positionClass="-top-[5px]"
                variant="structure"
              />
              {/* ESTRUTURA SLOT 1: VIDA */}
              <div
                className="relative flex flex-col items-center justify-center rounded-[2px] border px-1"
                style={{
                  backgroundColor: forged.statWellBg,
                  borderColor: hpWellBorder,
                }}
                title={`Vida da Estrutura: ${card.hp}/${card.maxHp} (Base: ${statColors.origHp})`}
              >
                <div className="flex items-center gap-0.5 leading-none">
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    className={`shrink-0 drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)] ${
                      size === 'sm' ? 'w-2.5 h-2.5' : size === 'lg' ? 'w-3.5 h-3.5' : 'w-3 h-3'
                    }`}
                  >
                    <path
                      d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                      fill="#ef4444"
                      stroke="#fecaca"
                      strokeWidth="1.2"
                    />
                  </svg>
                  {size !== 'sm' && (
                    <span className={`font-black uppercase tracking-wider text-stone-300 leading-none ${size === 'lg' ? 'text-[9px]' : 'text-[7px]'}`}>
                      Vida
                    </span>
                  )}
                </div>
                <span
                  className={`font-mono font-black tabular-nums leading-none mt-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] ${
                    size === 'sm' ? 'text-[10.5px]' : size === 'lg' ? 'text-base' : 'text-xs'
                  }`}
                >
                  {size === 'sm' ? (
                    <span className={statColors.hpClass}>{card.hp}</span>
                  ) : (
                    <>
                      <span className={statColors.hpClass}>{card.hp}</span>
                      <span className="text-stone-400/90">/</span>
                      <span className={statColors.maxHpClass}>{card.maxHp}</span>
                    </>
                  )}
                </span>
              </div>

              {/* ESTRUTURA SLOT 2: PODER */}
              <div
                className="relative flex flex-col items-center justify-center rounded-[2px] border px-1"
                style={{
                  backgroundColor: forged.statWellBg,
                  borderColor: forged.statWellBorder,
                }}
                title={`Poder da Estrutura: ${card.power} (Base: ${statColors.origPower})`}
              >
                <div className="flex items-center gap-0.5 leading-none">
                  <span className={`text-amber-300 leading-none select-none drop-shadow ${size === 'sm' ? 'text-[9px]' : size === 'lg' ? 'text-xs' : 'text-[10px]'}`}>
                    ⚡
                  </span>
                  {size !== 'sm' && (
                    <span className={`font-black uppercase tracking-wider text-amber-200/90 leading-none ${size === 'lg' ? 'text-[9px]' : 'text-[7px]'}`}>
                      Poder
                    </span>
                  )}
                </div>
                <span
                  className={`font-mono font-black tabular-nums leading-none mt-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] ${statColors.powerClass} ${
                    size === 'sm' ? 'text-[10.5px]' : size === 'lg' ? 'text-base' : 'text-xs'
                  }`}
                >
                  {card.power}
                </span>
              </div>
            </div>
          );
        })()
      ) : card.type === 'unit' ? (
        card.element === 'Cósmico' ? (
          (() => {
            const statColors = getCardStatColors(card, {
              isMiltonTelluricBuffed,
              isValtraxDragonBuffed,
              isValtraxSelfShieldBuffed,
              isSynElectricBuffed,
              isHylzFireBuffed,
            });
            return (
              <div
                className={`relative z-25 w-full ${
                  hasRealArt ? 'flex-1' : 'shrink-0'
                } celentia-forged-engrave grid grid-cols-2 gap-1 p-1 text-center shadow-[0_-4px_14px_rgba(0,0,0,0.8)]`}
                style={{
                  minHeight: `${minBarHeightPx}px`,
                  background: 'linear-gradient(180deg, #1d193d 0%, #100e26 55%, #090818 100%)',
                  borderTop: `1px solid ${forged.headerDividerColor}`,
                }}
              >
                <CardFiligreeDivider
                  lineColor="rgba(129, 140, 248, 0.55)"
                  gemTop="#e0e7ff"
                  gemMid="#6366f1"
                  gemBottom="#312e81"
                  gemSize={size === 'sm' ? 'xs' : 'sm'}
                  positionClass="-top-[5px]"
                />
                <div
                  className="relative flex flex-col items-center justify-center px-1 rounded-[2px] border"
                  style={{ backgroundColor: 'rgba(15, 13, 40, 0.85)', borderColor: 'rgba(129, 140, 248, 0.35)' }}
                  title={`Sapiência (Vida Cósmica): ${card.hp}/${card.maxHp}`}
                >
                  <div className="flex items-center gap-0.5 leading-none">
                    <span className={`text-indigo-300 select-none drop-shadow leading-none ${size === 'lg' ? 'text-xs' : 'text-[9px]'}`}>🔮</span>
                    <span className={`font-black uppercase tracking-wider text-indigo-300 leading-none ${size === 'lg' ? 'text-[9px]' : 'text-[6.5px] sm:text-[7.5px]'}`}>Sapiência</span>
                  </div>
                  <span className={`font-mono font-black tabular-nums leading-none mt-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] ${isALuaLvl2 ? '' : statColors.hpClass} ${size === 'sm' ? 'text-[11px]' : size === 'lg' ? 'text-base' : 'text-sm'}`}>
                    {isALuaLvl2 ? <span className="text-pink-300 font-extrabold">∞</span> : card.hp}
                  </span>
                </div>

                <div
                  className={`relative flex flex-col items-center justify-center px-1 rounded-[2px] border ${
                    isValtraxDragonBuffed
                      ? 'valtrax-atk-buff-well'
                      : card.rainhaLizBuffed && card.hp > 0
                      ? 'liz-power-buff-well'
                      : ''
                  }`}
                  style={{
                    backgroundColor: 'rgba(15, 13, 40, 0.85)',
                    borderColor: isValtraxDragonBuffed
                      ? 'rgba(249, 115, 22, 0.88)'
                      : card.rainhaLizBuffed && card.hp > 0
                      ? 'rgba(251, 191, 36, 0.85)'
                      : 'rgba(251, 191, 36, 0.32)',
                  }}
                  title={
                    isValtraxDragonBuffed
                      ? `Poder (Dano Cósmico): ${card.power} (🐉🔥 Potencializado por Valtrax: +20% Dano Dracônico)`
                      : card.rainhaLizBuffed && card.hp > 0
                      ? `Poder (Dano Cósmico): ${card.power} (👑 Potencializado pela Rainha Liz)`
                      : `Poder (Dano Cósmico): ${card.power}`
                  }
                >
                  {isValtraxDragonBuffed && (
                    <div className="pointer-events-none absolute -inset-1.5 z-30 overflow-visible" aria-hidden="true">
                      <span className="valtrax-ember-a absolute -top-0.5 -left-0.5 w-[6px] h-[6px] rounded-full bg-gradient-to-br from-yellow-200 via-orange-500 to-red-700 border border-amber-200/85 shadow-[0_0_7px_rgba(249,115,22,0.95)]" />
                      <span
                        className="valtrax-ember-b absolute top-1 -right-1 w-[5px] h-[5px] rounded-full bg-gradient-to-br from-amber-100 via-orange-400 to-red-600 border border-yellow-200/85 shadow-[0_0_6px_rgba(251,146,60,0.95)]"
                        style={{ animationDelay: '0.4s' }}
                      />
                      <span
                        className="valtrax-ember-c absolute -bottom-0.5 left-1.5 w-[4.5px] h-[4.5px] rounded-full bg-gradient-to-br from-orange-200 via-red-500 to-red-800 border border-amber-300/80 shadow-[0_0_5px_rgba(239,68,68,0.9)]"
                        style={{ animationDelay: '0.85s' }}
                      />
                      <span
                        className="valtrax-ember-a absolute -top-1 right-2 w-[4px] h-[4px] rounded-full bg-gradient-to-br from-yellow-100 via-amber-400 to-orange-600 border border-amber-100/80"
                        style={{ animationDelay: '1.2s' }}
                      />
                    </div>
                  )}
                  {card.rainhaLizBuffed && card.hp > 0 && (
                    <div className="pointer-events-none absolute -top-4 left-1/2 z-35 liz-floating-crown flex items-center justify-center" aria-hidden="true">
                      <span className="text-[13px] leading-none drop-shadow-[0_0_8px_rgba(251,191,36,0.95)]">👑</span>
                      <span className="liz-crown-sparkle absolute -top-1 -right-1.5 text-[7px] text-amber-200">✦</span>
                    </div>
                  )}
                  <div className="flex items-center gap-0.5 leading-none">
                    <span className={`text-amber-400 select-none drop-shadow leading-none ${size === 'lg' ? 'text-xs' : 'text-[9px]'}`}>⚡</span>
                    <span className={`font-black uppercase tracking-wider text-amber-300 leading-none ${size === 'lg' ? 'text-[9px]' : 'text-[6.5px] sm:text-[7.5px]'}`}>Poder</span>
                  </div>
                  <span className={`font-mono font-black tabular-nums leading-none mt-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] ${isALuaLvl2 ? '' : statColors.powerClass} ${size === 'sm' ? 'text-[11px]' : size === 'lg' ? 'text-base' : 'text-sm'}`}>
                    {isALuaLvl2 ? <span className="text-pink-300 font-extrabold">∞</span> : card.power}
                  </span>
                </div>
              </div>
            );
          })()
        ) : (
          (() => {
            const statColors = getCardStatColors(card, {
              isMiltonTelluricBuffed,
              isValtraxDragonBuffed,
              isValtraxSelfShieldBuffed,
              isSynElectricBuffed,
              isHylzFireBuffed,
            });
            const hasValtraxFlameAtk = isValtraxDragonBuffed || isValtraxSelfShieldBuffed;
            const valtraxSelfBonusPct = isValtraxSelfShieldBuffed ? getValtraxShieldDamageBonus(card).bonusPercent : 0;
            const hpWellBorder =
              statColors.hpState === 'below_base'
                ? 'rgba(220, 38, 38, 0.8)'
                : statColors.hpState === 'damaged_above_base'
                ? 'rgba(252, 165, 165, 0.65)'
                : statColors.hpState === 'buffed'
                ? 'rgba(52, 211, 153, 0.55)'
                : forged.statWellBorder;
            return (
              <div
                className={`relative z-25 w-full ${
                  hasRealArt ? 'flex-1' : 'shrink-0'
                } celentia-forged-engrave grid grid-cols-3 gap-1 p-1 text-center shadow-[0_-4px_14px_rgba(0,0,0,0.85)]`}
                style={{
                  minHeight: `${minBarHeightPx}px`,
                  background: forged.footerBg,
                  borderTop: `1px solid ${forged.headerDividerColor}`,
                }}
              >
                <CardFiligreeDivider
                  lineColor={forged.headerDividerColor}
                  gemTop={forged.gemTop}
                  gemMid={forged.gemMid}
                  gemBottom={forged.gemBottom}
                  gemSize={size === 'sm' ? 'xs' : 'sm'}
                  positionClass="-top-[5px]"
                />
                {/* SLOT 1 (VIDA): Atributo único de sobrevivência [VIDA | ATAQUE | PODER] */}
                <div
                  className="relative flex flex-col items-center justify-center rounded-[2px] border"
                  style={{
                    backgroundColor: forged.statWellBg,
                    borderColor: hpWellBorder,
                  }}
                  title={
                    isOSolLvl2
                      ? 'Vida em Escala Infinita (Imortal): ∞'
                      : `Vida Atual / Máxima: ${card.hp}/${card.maxHp} (Base: ${statColors.origHp})`
                  }
                >
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    className={`shrink-0 drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)] ${
                      size === 'sm' ? 'w-2.5 h-2.5' : size === 'lg' ? 'w-3.5 h-3.5' : 'w-3 h-3'
                    }`}
                  >
                    <path
                      d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                      fill="#ef4444"
                      stroke="#fecaca"
                      strokeWidth="1.2"
                    />
                  </svg>
                  <span
                    className={`font-mono font-black tabular-nums leading-none mt-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] ${
                      size === 'sm' ? 'text-[9.5px]' : size === 'lg' ? 'text-sm' : 'text-[11px]'
                    }`}
                  >
                    {isOSolLvl2 ? (
                      <span className="text-amber-300 font-extrabold">∞</span>
                    ) : size === 'sm' ? (
                      <span className={statColors.hpClass}>{card.hp}</span>
                    ) : (
                      <>
                        <span className={statColors.hpClass}>{card.hp}</span>
                        <span className="text-stone-400/90">/</span>
                        <span className={statColors.maxHpClass}>{card.maxHp}</span>
                      </>
                    )}
                  </span>
                </div>

                {/* SLOT 2 (ATAQUE) */}
                <div
                  className={`relative flex flex-col items-center justify-center rounded-[2px] border ${
                    hasValtraxFlameAtk
                      ? 'valtrax-atk-buff-well'
                      : isHylzFireBuffed
                      ? 'hylz-atk-buff-well'
                      : isSynElectricBuffed
                      ? 'syn-atk-buff-well'
                      : isMiltonTelluricBuffed
                      ? 'milton-atk-buff-well'
                      : ''
                  }`}
                  style={{
                    backgroundColor: forged.statWellBg,
                    borderColor: hasValtraxFlameAtk
                      ? 'rgba(249, 115, 22, 0.88)'
                      : isHylzFireBuffed
                      ? 'rgba(250, 204, 21, 0.9)'
                      : isSynElectricBuffed
                      ? 'rgba(250, 204, 21, 0.85)'
                      : isMiltonTelluricBuffed
                      ? 'rgba(163, 230, 53, 0.72)'
                      : forged.statWellBorder,
                  }}
                  title={
                    isOSolLvl2
                      ? 'Ataque em Escala Infinita: ∞'
                      : isValtraxSelfShieldBuffed
                      ? `Ataque: ${card.atk} (🛡️🔥 Égide Flamejante de Valtrax: +${valtraxSelfBonusPct}% Dano Geral)`
                      : isValtraxDragonBuffed
                      ? `Ataque: ${card.atk} (🐉🔥 Potencializado por Valtrax: +20% Dano Dracônico)`
                      : isHylzFireBuffed
                      ? `Ataque: ${card.atk} (☀️🔥 Potencializado por Hylz, o Ídolo do Sol: +25% Dano Solar)`
                      : isSynElectricBuffed
                      ? `Ataque: ${card.atk} (⚡ Potencializado por Syn: +30% Dano Elétrico)`
                      : isMiltonTelluricBuffed
                      ? `Ataque: ${card.atk} (🪨 Potencializado por Milton: +30% Dano Telúrico)`
                      : card.element === 'Mágico'
                      ? card.atk > 0
                        ? `Ataque: ${card.atk} (somado integralmente ao Poder)`
                        : 'Ataque: 0 (Dano = 100% Poder + Ataque recebido)'
                      : `Ataque: ${card.atk} (Base: ${statColors.origAtk})`
                  }
                >
                  {(hasValtraxFlameAtk || isHylzFireBuffed) && (
                    <div className="pointer-events-none absolute -inset-1.5 z-30 overflow-visible" aria-hidden="true">
                      <span className="valtrax-ember-a absolute -top-0.5 -left-0.5 w-[6px] h-[6px] rounded-full bg-gradient-to-br from-yellow-200 via-orange-500 to-red-700 border border-amber-200/85 shadow-[0_0_7px_rgba(249,115,22,0.95)]" />
                      <span
                        className="valtrax-ember-b absolute top-1 -right-1 w-[5px] h-[5px] rounded-full bg-gradient-to-br from-amber-100 via-orange-400 to-red-600 border border-yellow-200/85 shadow-[0_0_6px_rgba(251,146,60,0.95)]"
                        style={{ animationDelay: '0.4s' }}
                      />
                      <span
                        className="valtrax-ember-c absolute -bottom-0.5 left-1 w-[4.5px] h-[4.5px] rounded-full bg-gradient-to-br from-orange-200 via-red-500 to-red-800 border border-amber-300/80 shadow-[0_0_5px_rgba(239,68,68,0.9)]"
                        style={{ animationDelay: '0.85s' }}
                      />
                      <span
                        className="valtrax-ember-a absolute -top-1 right-1.5 w-[4px] h-[4px] rounded-full bg-gradient-to-br from-yellow-100 via-amber-400 to-orange-600 border border-amber-100/80"
                        style={{ animationDelay: '1.2s' }}
                      />
                    </div>
                  )}
                  {isMiltonTelluricBuffed && !hasValtraxFlameAtk && !isHylzFireBuffed && (
                    <div className="pointer-events-none absolute -inset-1.5 z-30 overflow-visible" aria-hidden="true">
                      <span className="milton-pebble-a absolute -top-0.5 -left-0.5 w-[6px] h-[5px] rounded-[40%_60%_55%_45%] bg-gradient-to-br from-amber-300 via-stone-400 to-stone-700 border border-lime-300/75 shadow-[0_0_5px_rgba(163,230,53,0.85)]" />
                      <span
                        className="milton-pebble-b absolute top-1 -right-1 w-[5px] h-[5px] rounded-[55%_45%_40%_60%] bg-gradient-to-br from-lime-200 via-amber-500 to-stone-700 border border-amber-200/80 shadow-[0_0_5px_rgba(217,119,6,0.85)]"
                        style={{ animationDelay: '0.45s' }}
                      />
                      <span
                        className="milton-pebble-c absolute -bottom-0.5 left-1 w-[4.5px] h-[4px] rounded-[50%_50%_35%_65%] bg-gradient-to-br from-stone-300 via-amber-600 to-stone-800 border border-lime-300/70 shadow-[0_0_4px_rgba(132,204,22,0.8)]"
                        style={{ animationDelay: '0.9s' }}
                      />
                      <span
                        className="milton-pebble-a absolute -top-1 right-1.5 w-[4px] h-[3.5px] rounded-[45%_55%_60%_40%] bg-gradient-to-br from-amber-200 via-stone-400 to-stone-600 border border-lime-200/70"
                        style={{ animationDelay: '1.3s' }}
                      />
                    </div>
                  )}
                  <span className={`text-stone-300 leading-none select-none drop-shadow ${size === 'sm' ? 'text-[9px]' : size === 'lg' ? 'text-xs' : 'text-[10px]'}`}>⚔️</span>
                  <span className={`font-mono font-black tabular-nums leading-none mt-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] ${isOSolLvl2 ? '' : statColors.atkClass} ${size === 'sm' ? 'text-[11px]' : size === 'lg' ? 'text-base' : 'text-sm'}`}>
                    {isOSolLvl2 ? <span className="text-amber-300 font-extrabold">∞</span> : card.atk}
                  </span>
                </div>

                {/* SLOT 3 (PODER) */}
                <div
                  className={`relative flex flex-col items-center justify-center rounded-[2px] border ${
                    card.rainhaLizBuffed && card.hp > 0 ? 'liz-power-buff-well' : ''
                  }`}
                  style={{
                    backgroundColor: forged.statWellBg,
                    borderColor: card.rainhaLizBuffed && card.hp > 0 ? 'rgba(251, 191, 36, 0.85)' : forged.statWellBorder,
                  }}
                  title={
                    isOSolLvl2
                      ? 'Poder em Escala Infinita: ∞'
                      : card.rainhaLizBuffed && card.hp > 0
                      ? `Poder: ${card.power} (👑 Potencializado pela Rainha Liz: +15 Poder)`
                      : `Poder: ${card.power} (Base: ${statColors.origPower})`
                  }
                >
                  {card.rainhaLizBuffed && card.hp > 0 && (
                    <div className="pointer-events-none absolute -top-4 left-1/2 z-35 liz-floating-crown flex items-center justify-center" aria-hidden="true">
                      <span className="text-[13px] leading-none drop-shadow-[0_0_8px_rgba(251,191,36,0.95)]">👑</span>
                      <span className="liz-crown-sparkle absolute -top-1 -right-1.5 text-[7px] text-amber-200">✦</span>
                    </div>
                  )}
                  <span className={`text-amber-400 leading-none select-none drop-shadow ${size === 'sm' ? 'text-[9px]' : size === 'lg' ? 'text-xs' : 'text-[10px]'}`}>⚡</span>
                  <span className={`font-mono font-black tabular-nums leading-none mt-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] ${isOSolLvl2 ? '' : statColors.powerClass} ${size === 'sm' ? 'text-[11px]' : size === 'lg' ? 'text-base' : 'text-sm'}`}>
                    {isOSolLvl2 ? <span className="text-amber-300 font-extrabold">∞</span> : card.power}
                  </span>
                </div>
              </div>
            );
          })()
        )
      ) : (() => {
        const baseSkillCost = getSkillManaCost(card, 0);
        const skillManaCost = getSkillManaCost(card, manaCostReduction);
        const isDiscounted = skillManaCost < baseSkillCost;
        const isGenerated = isGeneratedUnitSkill(card);
        const triSize = size === 'sm' ? 12 : size === 'lg' ? 18 : 14;
        return (
          <div
            className={`relative z-25 w-full ${
              hasRealArt ? 'flex-1' : 'shrink-0'
            } celentia-forged-engrave flex items-center justify-center px-2 shadow-[0_-4px_14px_rgba(0,0,0,0.75)]`}
            style={{
              minHeight: `${minBarHeightPx}px`,
              background: forged.footerBg,
              borderTop: `1px solid ${forged.headerDividerColor}`,
            }}
            title={`Custo: ${skillManaCost} ${skillManaCost === 1 ? 'Fractal' : 'Fractais'} de Mana${isDiscounted ? ` (Reduzido de ${baseSkillCost} pelo Árbitro do Cósmos)` : ''}${isGenerated ? ' (Habilidade gerada por unidade)' : ''} · ${card.speed === 'lenta' ? 'Habilidade Lenta' : 'Habilidade Rápida'}`}
          >
            <CardFiligreeDivider
              lineColor={forged.headerDividerColor}
              gemTop={forged.gemTop}
              gemMid={forged.gemMid}
              gemBottom={forged.gemBottom}
              gemSize={size === 'sm' ? 'xs' : 'sm'}
              positionClass="-top-[5px]"
              variant="skill"
            />
            <div className="w-full flex items-center justify-center gap-1.5">
              <div
                className={`h-px flex-1 bg-gradient-to-r from-transparent ${
                  !canAffordMana
                    ? 'via-rose-400/45 to-rose-300/75'
                    : isDiscounted
                    ? 'via-emerald-400/50 to-emerald-300/80'
                    : isGenerated
                    ? 'via-amber-400/45 to-amber-300/75'
                    : 'via-sky-400/40 to-cyan-300/75'
                }`}
              />
              <div
                className={`flex flex-col items-center justify-center shrink-0 rounded-[2px] border shadow-inner ${
                  size === 'sm' ? 'px-2 py-[1.5px] gap-[1px]' : size === 'lg' ? 'px-3.5 py-1 gap-0.5' : 'px-2.5 py-[2px] gap-[1.5px]'
                } ${
                  !canAffordMana
                    ? 'border-rose-400/75 bg-rose-950/80 text-rose-100'
                    : isDiscounted
                    ? 'border-emerald-400/75 bg-emerald-950/80 text-emerald-100 shadow-[0_0_8px_rgba(52,211,153,0.45)]'
                    : isGenerated
                    ? 'border-amber-300/65 bg-sky-950/75 text-sky-100'
                    : 'border-sky-400/45 bg-slate-950/80 text-sky-100'
                }`}
              >
                <span
                  className={`font-serif font-bold uppercase tracking-widest leading-none ${
                    size === 'sm' ? 'text-[5.5px]' : size === 'lg' ? 'text-[9px]' : 'text-[6.5px]'
                  } ${!canAffordMana ? 'text-rose-300/90' : isDiscounted ? 'text-emerald-300' : 'text-sky-300/90'}`}
                >
                  {isDiscounted ? 'Custo −' : 'Custo'}
                </span>
                <div className="flex items-center justify-center gap-1 leading-none">
                  <svg
                    viewBox="0 0 24 22"
                    width={triSize}
                    height={triSize}
                    aria-hidden="true"
                    className="shrink-0 drop-shadow-[0_0_4px_rgba(56,189,248,0.65)]"
                  >
                    <polygon
                      points="12,1.5 22.5,20 1.5,20"
                      fill={!canAffordMana ? '#4c0519' : isDiscounted ? '#064e3b' : '#0c2d4d'}
                      stroke={!canAffordMana ? '#fb7185' : isDiscounted ? '#34d399' : isGenerated ? '#fbbf24' : '#38bdf8'}
                      strokeWidth="2.1"
                      strokeLinejoin="round"
                    />
                    <polygon
                      points="12,5.5 18.2,17.2 5.8,17.2"
                      fill={!canAffordMana ? '#fb7185' : isDiscounted ? '#34d399' : '#38bdf8'}
                      opacity="0.4"
                    />
                  </svg>
                  <span
                    className={`font-mono font-black tabular-nums leading-none ${
                      size === 'sm' ? 'text-[10px]' : size === 'lg' ? 'text-sm' : 'text-xs'
                    } ${!canAffordMana ? 'text-rose-200' : isDiscounted ? 'text-emerald-200' : 'text-cyan-100'}`}
                  >
                    {skillManaCost}
                  </span>
                  <span
                    className={`font-serif font-black uppercase tracking-wider leading-none ${
                      size === 'sm' ? 'text-[6.5px]' : size === 'lg' ? 'text-[10.5px]' : 'text-[8px]'
                    } ${!canAffordMana ? 'text-rose-300' : isDiscounted ? 'text-emerald-300' : 'text-sky-300'}`}
                  >
                    Mana
                  </span>
                </div>
              </div>
              <div
                className={`h-px flex-1 bg-gradient-to-l from-transparent ${
                  !canAffordMana
                    ? 'via-rose-400/45 to-rose-300/75'
                    : isDiscounted
                    ? 'via-emerald-400/50 to-emerald-300/80'
                    : isGenerated
                    ? 'via-amber-400/45 to-amber-300/75'
                    : 'via-sky-400/40 to-cyan-300/75'
                }`}
              />
            </div>
          </div>
        );
      })()}
      </div>
      </div>

      {/* Target/Blocker Banner */}
      {isAssignedDefender && (
        <div className="absolute top-0 inset-x-0 bg-blue-600 text-white text-[9px] font-black text-center py-0.5 shadow-md z-30">
          Defendendo: {assignedToAttackerName || 'Ataque'}
        </div>
      )}
    </div>
  );
};
