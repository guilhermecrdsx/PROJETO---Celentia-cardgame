import React, { useState, useMemo, useEffect } from 'react';
import { CardInstance, ElementType, TierType } from '../types/game';
import { CARD_TEMPLATES, isCardDisabled, isTestingArenaOnlyCard } from '../data/cards';
import { createCardInstance } from '../logic/deckFactory';
import {
  CURATED_MANA_CARD_ID_SET,
  getSkillManaCost,
  getMaxReserveManaForRound,
  MAX_MANA_FRACTALS,
  MAX_SKILL_MANA,
} from '../logic/manaSystem';
import { CardView } from './CardView';
import { FormattedCardDescription } from './FormattedCardDescription';
import {
  X,
  Search,
  Sparkles,
  Plus,
  RefreshCw,
  Trash2,
  Layers,
  FlaskConical,
  Flame,
  Droplets,
  Mountain,
  Zap,
  Compass,
  Crown,
  Atom,
  Snowflake,
  ArrowUpToLine,
  Sun,
  Gem,
  RotateCcw,
  Heart,
  Shield,
  Crosshair,
  Flame as FlameDamageIcon,
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
} from 'lucide-react';
import { sound } from '../services/soundEffects';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { useCloudPlayerState } from '../services/accountApi';
import { isAdminUser } from '../services/patchNotesService';

interface TestingArenaDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onAddCardToHand: (card: CardInstance) => void;
  onAddCardToEnemyHand?: (card: CardInstance) => void;
  onSummonCardToBoard: (card: CardInstance) => void;
  onSummonCardToEnemyBoard?: (card: CardInstance) => void;
  onCastSkillCard?: (card: CardInstance) => void;
  onClearPlayerBoard: () => void;
  onClearEnemyBoard: () => void;
  onClearHand: () => void;
  onClearEnemyHand?: () => void;
  onRespawnDummies: () => void;
  onSummonDummy?: () => void;
  onPutCardOnTopOfDeck?: (card: CardInstance) => void;
  currentTopCardName?: string;
  deckCount?: number;
  isTestingArena?: boolean;
  isManaMode?: boolean;
  round?: number;
  freeSkillMana?: boolean;
  onToggleFreeSkillMana?: () => void;
  playerMana?: number;
  playerMaxMana?: number;
  playerSkillMana?: number;
  opponentMana?: number;
  opponentMaxMana?: number;
  opponentSkillMana?: number;
  onRefillMana?: () => void;
  onAddMaxMana?: () => void;
  onFillMaxMana?: () => void;
  onAddSkillMana?: () => void;
  onResetMana?: () => void;
  playerBoard?: CardInstance[];
  enemyBoard?: CardInstance[];
  onApplySandboxCura?: (side: 'player' | 'opponent', instanceId: string) => void;
  onApplySandboxRegen?: (side: 'player' | 'opponent', instanceId: string) => void;
  onApplySandboxShield?: (side: 'player' | 'opponent', instanceId: string, amount: number) => void;
  onApplySandboxCondition?: (
    side: 'player' | 'opponent',
    instanceId: string,
    condition: 'critico' | 'barreira' | 'tenacidade'
  ) => void;
  onApplySandboxTestDamage?: (side: 'player' | 'opponent', instanceId: string, amount: number) => void;
  onPreviewCelestialCouncil?: () => void;
}

const ELEMENTS: { label: string; value: ElementType | 'all'; icon: React.ReactNode; color: string }[] = [
  { label: 'Todos', value: 'all', icon: <Layers size={14} />, color: 'text-stone-300' },
  { label: 'Cósmico', value: 'Cósmico', icon: <Atom size={14} />, color: 'text-purple-400' },
  { label: 'Mágico', value: 'Mágico', icon: <Crown size={14} />, color: 'text-yellow-400' },
  { label: 'Fogo', value: 'Fogo', icon: <Flame size={14} />, color: 'text-red-400' },
  { label: 'Água', value: 'Água', icon: <Droplets size={14} />, color: 'text-blue-400' },
  { label: 'Gelo', value: 'Gelo', icon: <Snowflake size={14} />, color: 'text-cyan-300' },
  { label: 'Telúrico', value: 'Telúrico', icon: <Mountain size={14} />, color: 'text-emerald-400' },
  { label: 'Elétrico', value: 'Elétrico', icon: <Zap size={14} />, color: 'text-amber-400' },
  { label: 'Divino', value: 'Divino', icon: <Sun size={14} />, color: 'text-amber-300' },
  { label: 'Sombrio', value: 'Sombrio', icon: <Sparkles size={14} />, color: 'text-fuchsia-400' },
  { label: 'Neutro', value: 'Neutro', icon: <Compass size={14} />, color: 'text-stone-400' },
];

export const TestingArenaDrawer: React.FC<TestingArenaDrawerProps> = ({
  isOpen,
  onClose,
  onAddCardToHand,
  onAddCardToEnemyHand,
  onSummonCardToBoard,
  onSummonCardToEnemyBoard,
  onCastSkillCard,
  onClearPlayerBoard,
  onClearEnemyBoard,
  onClearHand,
  onClearEnemyHand,
  onRespawnDummies,
  onSummonDummy,
  onPutCardOnTopOfDeck,
  currentTopCardName,
  deckCount,
  isTestingArena = true,
  isManaMode = false,
  round = 1,
  freeSkillMana = false,
  onToggleFreeSkillMana,
  playerMana = 1,
  playerMaxMana = 1,
  playerSkillMana = 0,
  opponentMana = 1,
  opponentMaxMana = 1,
  opponentSkillMana = 0,
  onRefillMana,
  onAddMaxMana,
  onFillMaxMana,
  onAddSkillMana,
  onResetMana,
  playerBoard = [],
  enemyBoard = [],
  onApplySandboxCura,
  onApplySandboxRegen,
  onApplySandboxShield,
  onApplySandboxCondition,
  onApplySandboxTestDamage,
  onPreviewCelestialCouncil,
}) => {
  const { playerState } = useCloudPlayerState();
  const [firebaseUser, setFirebaseUser] = useState<User | null>(auth.currentUser);
  const isAdminAccount = Boolean(playerState?.isAdmin || isAdminUser(firebaseUser));
  const canAccessReviewCards = isTestingArena && isAdminAccount;

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedType, setSelectedType] = useState<'all' | 'unit' | 'structure' | 'skill'>('all');
  const [selectedSkillFilter, setSelectedSkillFilter] = useState<'all' | 'rapida' | 'lenta' | 'fugaz'>('all');
  const [selectedElement, setSelectedElement] = useState<ElementType | 'all'>('all');
  const [selectedTier, setSelectedTier] = useState<TierType | 'all'>('all');
  const [catalogScope, setCatalogScope] = useState<'main' | 'testing_t1'>('main');
  const [poolScope, setPoolScope] = useState<'curated' | 'all'>(isManaMode ? 'curated' : 'all');
  const [selectedSandboxTarget, setSelectedSandboxTarget] = useState<string>('');
  const [showQuickActions, setShowQuickActions] = useState<boolean>(false);
  const [showManaPanel, setShowManaPanel] = useState<boolean>(false);
  const [showCombatTools, setShowCombatTools] = useState<boolean>(false);
  const [showFilters, setShowFilters] = useState<boolean>(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => setFirebaseUser(user));
    return () => unsub();
  }, []);

  const hasActiveFilter =
    selectedType !== 'all' ||
    selectedSkillFilter !== 'all' ||
    selectedElement !== 'all' ||
    selectedTier !== 'all';

  const hasSandboxCombatTools = Boolean(
    onApplySandboxCura || onApplySandboxRegen || onApplySandboxShield || onApplySandboxCondition || onApplySandboxTestDamage
  );

  const sandboxUnits = useMemo(() => {
    const list: { key: string; side: 'player' | 'opponent'; card: CardInstance }[] = [];
    for (const c of playerBoard) {
      if (c.hp > 0) list.push({ key: `player:${c.instanceId}`, side: 'player', card: c });
    }
    for (const c of enemyBoard) {
      if (c.hp > 0) list.push({ key: `opponent:${c.instanceId}`, side: 'opponent', card: c });
    }
    return list;
  }, [playerBoard, enemyBoard]);

  const activeSandboxUnit = useMemo(() => {
    if (sandboxUnits.length === 0) return null;
    return sandboxUnits.find((u) => u.key === selectedSandboxTarget) || sandboxUnits[0];
  }, [sandboxUnits, selectedSandboxTarget]);

  const buildInstance = (template: (typeof CARD_TEMPLATES)[number]): CardInstance => {
    return createCardInstance(template);
  };

  useEffect(() => {
    setPoolScope(isManaMode ? 'curated' : 'all');
  }, [isManaMode]);

  useEffect(() => {
    if (!canAccessReviewCards && catalogScope === 'testing_t1') {
      setCatalogScope('main');
    }
  }, [canAccessReviewCards, catalogScope]);

  const testingT1TotalCount = useMemo(
    () =>
      CARD_TEMPLATES.filter(
        (t) =>
          t.id !== 'pack_atormentador' &&
          t.id !== 'dummy_target' &&
          !t.isSecret &&
          !isCardDisabled(t) &&
          isTestingArenaOnlyCard(t)
      ).length,
    []
  );

  const filteredCards = useMemo(() => {
    return CARD_TEMPLATES.filter((template) => {
      if (template.id === 'pack_atormentador' || template.id === 'dummy_target' || template.isSecret || isCardDisabled(template)) return false;

      const isReviewT1 = isTestingArenaOnlyCard(template);
      if (!canAccessReviewCards) {
        if (isReviewT1) return false;
      } else {
        if (catalogScope === 'main' && isReviewT1) return false;
        if (catalogScope === 'testing_t1' && !isReviewT1) return false;
      }

      if (catalogScope !== 'testing_t1' && isManaMode && poolScope === 'curated' && !CURATED_MANA_CARD_ID_SET.has(template.id)) return false;

      if (selectedType === 'unit' && template.type !== 'unit') return false;
      if (selectedType === 'structure' && template.type !== 'structure') return false;
      if (selectedType === 'skill' && template.type !== 'skill') return false;

      if (selectedSkillFilter !== 'all') {
        if (template.type !== 'skill') return false;
        if (selectedSkillFilter === 'fugaz') {
          const isTokenFugaz =
            template.id === 'g_rochedo' ||
            template.id === 'token_fagulha_estelar' ||
            template.id === 'token_flecha_eletrica' ||
            template.id === 'token_centelha' ||
            template.id === 'token_filho_da_luz';
          if (!isTokenFugaz) return false;
        } else if (selectedSkillFilter === 'rapida') {
          if (template.speed !== 'rapida') return false;
        } else if (selectedSkillFilter === 'lenta') {
          if (template.speed !== 'lenta') return false;
        }
      }

      if (selectedElement !== 'all') {
        if (selectedElement === 'Telúrico') {
          if (template.element !== 'Telúrico' && template.element !== 'Terra') return false;
        } else if (template.element !== selectedElement) {
          return false;
        }
      }
      if (selectedTier !== 'all') {
        if (template.tier !== selectedTier) {
          return false;
        }
      }
      if (searchTerm.trim() !== '') {
        const query = searchTerm.toLowerCase();
        const matchesName = template.name.toLowerCase().includes(query);
        const matchesEffect = template.effectDescription?.toLowerCase().includes(query) || false;
        return matchesName || matchesEffect;
      }
      return true;
    });
  }, [searchTerm, selectedType, selectedSkillFilter, selectedElement, selectedTier, canAccessReviewCards, isManaMode, poolScope, catalogScope]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl h-full bg-stone-950 border-l border-amber-500/40 shadow-2xl flex flex-col text-stone-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header (Pinned, Compact) */}
        <div className="shrink-0 px-4 py-3 border-b border-amber-500/20 bg-stone-900/95 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="p-1.5 rounded-xl bg-stone-950 border border-amber-500/40 text-amber-300 shrink-0">
                <FlaskConical size={18} />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm sm:text-base font-serif font-black text-amber-300 truncate">
                  Grimório da Arena de Testes
                </h2>
                <p className="text-[10px] text-stone-400 truncate">
                  Puxe cartas, invoque livremente e teste Cura, Regeneração, Escudo e Crítico.
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white border border-stone-700 transition-colors cursor-pointer shrink-0"
              title="Fechar Grimório"
            >
              <X size={17} />
            </button>
          </div>

          {/* Search + Quick Expand/Collapse Bar for Extra Panels */}
          <div className="flex flex-col gap-2">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-2 text-stone-500" />
              <input
                type="text"
                placeholder="Buscar por nome ou efeito da carta..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-stone-950 border border-white/10 rounded-xl pl-9 pr-16 py-1.5 text-xs text-stone-200 placeholder-stone-500 focus:outline-none focus:border-amber-500"
              />
              <span className="absolute right-3 top-2 text-[10px] font-mono tabular-nums text-stone-500">
                {filteredCards.length}
              </span>
            </div>

            {canAccessReviewCards && (
              <div className="flex items-center gap-1.5 bg-stone-950/90 p-1 rounded-xl border border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    sound.playTick();
                    setCatalogScope('main');
                  }}
                  className={`flex-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    catalogScope === 'main'
                      ? 'bg-amber-500 text-stone-950 shadow'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  <span>📜 Catálogo Principal</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playTick();
                    setCatalogScope('testing_t1');
                    setSelectedType('all');
                    setSelectedSkillFilter('all');
                    setSelectedTier('all');
                  }}
                  className={`flex-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    catalogScope === 'testing_t1'
                      ? 'bg-fuchsia-600 text-white shadow-[0_0_14px_rgba(192,38,211,0.45)]'
                      : 'text-fuchsia-300/85 hover:text-fuchsia-200 hover:bg-fuchsia-950/40'
                  }`}
                  title="Filtro exclusivo das novas cartas Tier 1 separadas para revisão — visível apenas para administradores"
                >
                  <FlaskConical size={12} />
                  <span>Novas Tier 1 ({testingT1TotalCount})</span>
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
              <button
                type="button"
                onClick={() => setShowQuickActions((v) => !v)}
                className={`px-2 py-1 rounded-lg border flex items-center gap-1 transition-colors cursor-pointer ${
                  showQuickActions
                    ? 'bg-amber-500/20 border-amber-400/70 text-amber-200'
                    : 'bg-stone-950/90 border-white/10 text-stone-300 hover:border-amber-500/40'
                }`}
              >
                <RefreshCw size={11} className="text-amber-400" />
                <span>Ações</span>
                {showQuickActions ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
              </button>

              <button
                type="button"
                onClick={() => setShowManaPanel((v) => !v)}
                className={`px-2 py-1 rounded-lg border flex items-center gap-1 transition-colors cursor-pointer ${
                  showManaPanel
                    ? 'bg-cyan-500/20 border-cyan-400/70 text-cyan-200'
                    : 'bg-stone-950/90 border-white/10 text-stone-300 hover:border-cyan-500/40'
                }`}
              >
                <Gem size={11} className="text-cyan-300" />
                <span>Mana ({playerMana}/{playerMaxMana})</span>
                {showManaPanel ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
              </button>

              {hasSandboxCombatTools && (
                <button
                  type="button"
                  onClick={() => setShowCombatTools((v) => !v)}
                  className={`px-2 py-1 rounded-lg border flex items-center gap-1 transition-colors cursor-pointer ${
                    showCombatTools
                      ? 'bg-rose-500/20 border-rose-400/70 text-rose-200'
                      : 'bg-stone-950/90 border-white/10 text-stone-300 hover:border-rose-500/40'
                  }`}
                >
                  <Heart size={11} className="text-rose-400" />
                  <span>Combate & Condições</span>
                  {showCombatTools ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowFilters((v) => !v)}
                className={`px-2 py-1 rounded-lg border flex items-center gap-1 transition-colors cursor-pointer ${
                  showFilters || hasActiveFilter
                    ? 'bg-amber-500/20 border-amber-400/70 text-amber-200'
                    : 'bg-stone-950/90 border-white/10 text-stone-300 hover:border-amber-500/40'
                }`}
              >
                <SlidersHorizontal size={11} className="text-amber-300" />
                <span>Filtros{hasActiveFilter ? ' •' : ''}</span>
                {showFilters ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
              </button>
            </div>
          </div>
        </div>

        {/* Single Unified Scroll Area: Extra Panels + Filters scroll up smoothly with the Cards */}
        <div className="flex-1 overflow-y-auto">
          {/* Quick Testing Actions Toolbar (Collapsible) */}
          {showQuickActions && (
            <div className="px-4 py-2.5 bg-stone-900/60 border-b border-white/10 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-serif font-black uppercase tracking-wider text-amber-300">
                  Ações Rápidas de Mesa & Mão
                </span>
                <button
                  type="button"
                  onClick={() => setShowQuickActions(false)}
                  className="text-[10px] text-stone-400 hover:text-amber-200 flex items-center gap-0.5 cursor-pointer"
                >
                  Ocultar <ChevronUp size={12} />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {/* Par 1: Dummies */}
                <button
                  onClick={() => {
                    onRespawnDummies();
                    sound.playSummon();
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-amber-200 border border-amber-500/40 font-serif font-bold text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  title="Recria 3 bonecos de teste (Dummies) no campo oponente"
                >
                  <RefreshCw size={12} className="text-amber-400 shrink-0" /> Restaurar Dummies
                </button>
                <button
                  onClick={() => {
                    if (onSummonDummy) {
                      onSummonDummy();
                    } else {
                      onRespawnDummies();
                    }
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-amber-200 border border-amber-500/40 font-serif font-bold text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  title="Invoca 1 boneco de teste (Dummy) na mesa inimiga"
                >
                  <Plus size={12} className="text-amber-400 shrink-0" /> Invocar Dummy
                </button>

                {/* Par 2: Limpar Minha Mesa & Limpar Minha Mão */}
                <button
                  onClick={() => {
                    onClearPlayerBoard();
                    sound.playDiscard();
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-rose-950/80 hover:bg-rose-900 text-rose-200 border border-rose-500/40 font-serif font-bold text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  title="Limpa todas as suas cartas na mesa"
                >
                  <Trash2 size={12} className="text-rose-300 shrink-0" /> Limpar Minha Mesa
                </button>
                <button
                  onClick={() => {
                    onClearHand();
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-rose-950/80 hover:bg-rose-900 text-rose-200 border border-rose-500/40 font-serif font-bold text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  title="Remove todas as cartas da sua mão atual"
                >
                  <Trash2 size={12} className="text-rose-300 shrink-0" /> Limpar Minha Mão
                </button>

                {/* Par 3: Limpar Mesa Inimiga & Limpar Mão Inimiga */}
                <button
                  onClick={() => {
                    onClearEnemyBoard();
                    sound.playDiscard();
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-stone-200 border border-stone-600/70 font-serif font-bold text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  title="Elimina todos os inimigos da mesa"
                >
                  <Trash2 size={12} className="text-stone-400 shrink-0" /> Limpar Mesa Inimiga
                </button>
                {onClearEnemyHand && (
                  <button
                    onClick={() => {
                      onClearEnemyHand();
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-stone-200 border border-stone-600/70 font-serif font-bold text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    title="Remove todas as cartas da mão inimiga"
                  >
                    <Trash2 size={12} className="text-stone-400 shrink-0" /> Limpar Mão Inimiga
                  </button>
                )}

                {/* Prévia Cinematográfica: Vitória do Conselho Celestial */}
                {onPreviewCelestialCouncil && (
                  <button
                    type="button"
                    onClick={() => onPreviewCelestialCouncil()}
                    className="col-span-2 w-full min-h-[36px] px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#0d1638] via-[#1c2b5e] to-[#0d1638] hover:from-[#142254] hover:via-[#263a7d] hover:to-[#142254] text-[#fffbeb] border border-amber-400/65 hover:border-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.2)] font-serif font-bold text-[11px] tracking-wide flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap"
                    title="Reproduz a sequência cinematográfica de vitória do Conselho Celestial (Aliança Angiris) sem alterar a partida atual"
                  >
                    <Crown size={13} className="text-amber-300 shrink-0" />
                    Testar Conselho Celestial
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Skill Mana Fractals Sandbox Controls (Collapsible) */}
          {showManaPanel && (
            <div className="px-4 py-2.5 bg-gradient-to-r from-sky-950/60 via-indigo-950/55 to-sky-950/60 border-b border-cyan-500/30 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 text-[11px] flex-wrap">
                <span className="font-serif font-black text-cyan-200 uppercase tracking-wider flex items-center gap-1.5 whitespace-nowrap">
                  <Gem size={13} className="text-cyan-300 shrink-0" />
                  Mana de Habilidades ({MAX_MANA_FRACTALS}+{MAX_SKILL_MANA} Res.)
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-mono tabular-nums text-[10px] text-cyan-200/90 whitespace-nowrap">
                    Você <strong>{playerMana}/{playerMaxMana}</strong>{' '}
                    <span className="text-violet-300">(+{playerSkillMana}/{getMaxReserveManaForRound(round)})</span> · Rival{' '}
                    <strong>{opponentMana}/{opponentMaxMana}</strong>{' '}
                    <span className="text-violet-300">(+{opponentSkillMana})</span>
                  </span>
                  {onToggleFreeSkillMana && (
                    <button
                      type="button"
                      onClick={() => onToggleFreeSkillMana()}
                      className={`px-2 py-0.5 rounded-lg border font-mono font-black text-[10px] transition-all cursor-pointer whitespace-nowrap ${
                        freeSkillMana
                          ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200 shadow-[0_0_10px_rgba(52,211,153,0.4)]'
                          : 'bg-stone-900/90 border-stone-600 text-stone-300 hover:border-cyan-400/60'
                      }`}
                      title="Alterna Mana Livre para conjurar qualquer Habilidade sem custo de Fractais na Arena de Testes"
                    >
                      {freeSkillMana ? '∞ Mana Livre: ON' : 'Mana Livre: OFF'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowManaPanel(false)}
                    className="text-[10px] text-cyan-300/80 hover:text-cyan-100 flex items-center gap-0.5 cursor-pointer"
                  >
                    Ocultar <ChevronUp size={12} />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                <button
                  type="button"
                  onClick={() => onRefillMana?.()}
                  className="px-1.5 py-1.5 rounded-lg bg-cyan-950/80 hover:bg-cyan-900 text-cyan-100 border border-cyan-400/45 font-serif font-bold text-[10px] flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                  title="Recarrega os Fractais principais atuais até o limite da rodada"
                >
                  <RefreshCw size={11} className="text-cyan-300 shrink-0" /> Recarregar
                </button>
                <button
                  type="button"
                  onClick={() => onAddMaxMana?.()}
                  className="px-1.5 py-1.5 rounded-lg bg-sky-950/80 hover:bg-sky-900 text-sky-100 border border-sky-400/45 font-serif font-bold text-[10px] flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                  title="Concede +1 Fractal Principal permanente (simula cartas futuras que expandem o limite principal)"
                >
                  <Plus size={11} className="text-sky-300 shrink-0" /> +1 Princ.
                </button>
                <button
                  type="button"
                  onClick={() => onFillMaxMana?.()}
                  className="px-1.5 py-1.5 rounded-lg bg-indigo-950/80 hover:bg-indigo-900 text-amber-200 border border-amber-400/45 font-serif font-bold text-[10px] flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                  title={`Preenche os ${MAX_MANA_FRACTALS} Fractais Principais + ${MAX_SKILL_MANA} de Reserva (teto ${MAX_MANA_FRACTALS + MAX_SKILL_MANA})`}
                >
                  <Gem size={11} className="text-amber-300 shrink-0" /> Cheio {MAX_MANA_FRACTALS}+{MAX_SKILL_MANA}
                </button>
                <button
                  type="button"
                  onClick={() => onAddSkillMana?.()}
                  className="px-1.5 py-1.5 rounded-lg bg-violet-950/80 hover:bg-violet-900 text-violet-100 border border-violet-400/50 font-serif font-bold text-[10px] flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                  title={`Preenche a Reserva de Habilidades para ${MAX_SKILL_MANA}/${MAX_SKILL_MANA}`}
                >
                  <Sparkles size={11} className="text-violet-300 shrink-0" /> +{MAX_SKILL_MANA} Res.
                </button>
                <button
                  type="button"
                  onClick={() => onResetMana?.()}
                  className="px-1.5 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-stone-200 border border-stone-600/70 font-serif font-bold text-[10px] flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                  title="Reseta Fractais para o valor base da rodada atual (remove bônus e zera Reserva)"
                >
                  <RotateCcw size={11} className="text-stone-400 shrink-0" /> Reset
                </button>
              </div>
            </div>
          )}

          {/* Ferramentas de Combate · Sandbox (Collapsible) */}
          {hasSandboxCombatTools && showCombatTools && (
            <div className="px-4 py-2.5 bg-gradient-to-r from-rose-950/60 via-stone-950/85 to-emerald-950/60 border-b border-rose-500/35 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 flex-wrap text-[11px]">
                <span className="font-serif font-black text-rose-200 uppercase tracking-wider flex items-center gap-1.5 whitespace-nowrap">
                  <Heart size={13} className="text-rose-400 fill-rose-500/50 shrink-0" />
                  Ferramentas de Combate & Condições
                </span>
                <div className="flex items-center gap-2">
                  {activeSandboxUnit ? (
                    <select
                      value={activeSandboxUnit.key}
                      onChange={(e) => setSelectedSandboxTarget(e.target.value)}
                      className="bg-stone-900 border border-rose-400/45 rounded-lg px-2 py-1 text-[11px] font-bold text-stone-100 max-w-[230px] focus:outline-none focus:border-emerald-400 cursor-pointer"
                    >
                      {sandboxUnits.map((u) => {
                        const activeShield =
                          u.card.conditions.has('escudo') && (u.card.shieldAmount ?? 0) > 0
                            ? u.card.shieldAmount ?? 0
                            : 0;
                        return (
                          <option key={u.key} value={u.key}>
                            {u.side === 'player' ? '🟦 Aliado' : '🟥 IA'} · {u.card.name} (❤️{u.card.hp}/{u.card.maxHp}
                            {activeShield > 0 ? ` +🛡️${activeShield}` : ''})
                          </option>
                        );
                      })}
                    </select>
                  ) : (
                    <span className="text-[10px] text-stone-400 italic">
                      Invoque uma unidade na mesa
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowCombatTools(false)}
                    className="text-[10px] text-rose-200/80 hover:text-rose-100 flex items-center gap-0.5 cursor-pointer"
                  >
                    Ocultar <ChevronUp size={12} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                <button
                  type="button"
                  disabled={!activeSandboxUnit}
                  onClick={() => {
                    if (!activeSandboxUnit) return;
                    onApplySandboxCura?.(activeSandboxUnit.side, activeSandboxUnit.card.instanceId);
                    setToastMessage(`❤️ Cura (+60% Vida Máx.) aplicada em ${activeSandboxUnit.card.name}!`);
                    setTimeout(() => setToastMessage(null), 2600);
                  }}
                  className="px-1.5 py-1.5 rounded-lg bg-rose-950/85 hover:bg-rose-900 disabled:opacity-40 text-rose-100 border border-rose-400/55 font-serif font-bold text-[10px] flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                  title="Cura Instantânea: regenera 60% da Vida Máxima"
                >
                  <Heart size={11} className="text-rose-400 fill-rose-400 shrink-0" /> Cura 60%
                </button>
                <button
                  type="button"
                  disabled={!activeSandboxUnit}
                  onClick={() => {
                    if (!activeSandboxUnit) return;
                    onApplySandboxRegen?.(activeSandboxUnit.side, activeSandboxUnit.card.instanceId);
                    setToastMessage(`💚 Regeneração (25%/rodada · 2r) aplicada em ${activeSandboxUnit.card.name}!`);
                    setTimeout(() => setToastMessage(null), 2600);
                  }}
                  className="px-1.5 py-1.5 rounded-lg bg-emerald-950/85 hover:bg-emerald-900 disabled:opacity-40 text-emerald-100 border border-emerald-400/55 font-serif font-bold text-[10px] flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                  title="Regeneração: recupera 25% da Vida Máxima por rodada (2 rodadas)"
                >
                  <Heart size={11} className="text-emerald-400 fill-emerald-400 shrink-0" /> Regen 25%
                </button>
                <button
                  type="button"
                  disabled={!activeSandboxUnit}
                  onClick={() => {
                    if (!activeSandboxUnit) return;
                    onApplySandboxShield?.(activeSandboxUnit.side, activeSandboxUnit.card.instanceId, 10);
                    setToastMessage(`🛡️ Condição ESCUDO (+10) aplicada em ${activeSandboxUnit.card.name}!`);
                    setTimeout(() => setToastMessage(null), 2600);
                  }}
                  className="px-1.5 py-1.5 rounded-lg bg-sky-950/85 hover:bg-sky-900 disabled:opacity-40 text-sky-100 border border-sky-400/55 font-serif font-bold text-[10px] flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                  title="Aplica +10 da Condição ESCUDO (acumulável, absorve dano normal antes da Vida até ser quebrado)"
                >
                  <Shield size={11} className="text-sky-300 shrink-0" /> Escudo +10
                </button>
                <button
                  type="button"
                  disabled={!activeSandboxUnit}
                  onClick={() => {
                    if (!activeSandboxUnit) return;
                    onApplySandboxShield?.(activeSandboxUnit.side, activeSandboxUnit.card.instanceId, 20);
                    setToastMessage(`🛡️ Condição ESCUDO (+20) aplicada em ${activeSandboxUnit.card.name}!`);
                    setTimeout(() => setToastMessage(null), 2600);
                  }}
                  className="px-1.5 py-1.5 rounded-lg bg-sky-950/85 hover:bg-sky-900 disabled:opacity-40 text-sky-100 border border-cyan-400/55 font-serif font-bold text-[10px] flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                  title="Aplica +20 da Condição ESCUDO (acumulável, absorve dano normal antes da Vida até ser quebrado)"
                >
                  <Shield size={11} className="text-cyan-300 shrink-0" /> Escudo +20
                </button>
                <button
                  type="button"
                  disabled={!activeSandboxUnit}
                  onClick={() => {
                    if (!activeSandboxUnit) return;
                    onApplySandboxCondition?.(activeSandboxUnit.side, activeSandboxUnit.card.instanceId, 'critico');
                    setToastMessage(`🎯 Crítico (+50% Dano Total Verdadeiro) aplicado em ${activeSandboxUnit.card.name}!`);
                    setTimeout(() => setToastMessage(null), 2600);
                  }}
                  className="px-1.5 py-1.5 rounded-lg bg-amber-950/85 hover:bg-amber-900 disabled:opacity-40 text-amber-100 border border-amber-400/55 font-serif font-bold text-[10px] flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                  title="Aplica Crítico (+50% do dano total como Dano Verdadeiro/Direto que ignora Escudo, Tenacidade e mitigadores, exceto Barreira)"
                >
                  <Crosshair size={11} className="text-amber-300 shrink-0" /> Crítico
                </button>
                <button
                  type="button"
                  disabled={!activeSandboxUnit}
                  onClick={() => {
                    if (!activeSandboxUnit) return;
                    onApplySandboxCondition?.(activeSandboxUnit.side, activeSandboxUnit.card.instanceId, 'barreira');
                    setToastMessage(`🌐 Barreira aplicada em ${activeSandboxUnit.card.name}!`);
                    setTimeout(() => setToastMessage(null), 2600);
                  }}
                  className="px-1.5 py-1.5 rounded-lg bg-indigo-950/85 hover:bg-indigo-900 disabled:opacity-40 text-indigo-100 border border-indigo-400/55 font-serif font-bold text-[10px] flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                  title="Aplica Barreira (bloqueia totalmente o próximo golpe, inclusive Crítico e Sombrio)"
                >
                  <Sparkles size={11} className="text-indigo-300 shrink-0" /> Barreira
                </button>
                <button
                  type="button"
                  disabled={!activeSandboxUnit}
                  onClick={() => {
                    if (!activeSandboxUnit) return;
                    onApplySandboxCondition?.(activeSandboxUnit.side, activeSandboxUnit.card.instanceId, 'tenacidade');
                    setToastMessage(`🛡️ Tenacidade aplicada em ${activeSandboxUnit.card.name}!`);
                    setTimeout(() => setToastMessage(null), 2600);
                  }}
                  className="px-1.5 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 disabled:opacity-40 text-stone-100 border border-stone-500/60 font-serif font-bold text-[10px] flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                  title="Aplica Tenacidade (mitiga dano normal, mas ignorada por Dano Verdadeiro de Crítico/Sombrio)"
                >
                  <Shield size={11} className="text-stone-300 shrink-0" /> Tenacidade
                </button>
                <button
                  type="button"
                  disabled={!activeSandboxUnit}
                  onClick={() => {
                    if (!activeSandboxUnit) return;
                    onApplySandboxTestDamage?.(activeSandboxUnit.side, activeSandboxUnit.card.instanceId, 15);
                    setToastMessage(`💥 -15 Dano Teste aplicado em ${activeSandboxUnit.card.name}!`);
                    setTimeout(() => setToastMessage(null), 2600);
                  }}
                  className="px-1.5 py-1.5 rounded-lg bg-red-950/85 hover:bg-red-900 disabled:opacity-40 text-red-100 border border-red-500/55 font-serif font-bold text-[10px] flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                  title="Aplica 15 de dano normal (passa pela Condição Escudo ativa antes de atingir a Vida)"
                >
                  <FlameDamageIcon size={11} className="text-red-400 shrink-0" /> Dano -15
                </button>
              </div>
            </div>
          )}

          {/* Top of Deck Status Banner */}
          {currentTopCardName && (
            <div className="mx-4 mt-2.5 px-3 py-1.5 rounded-xl bg-stone-900/90 border border-amber-500/35 flex items-center justify-between text-xs shadow-md">
              <div className="flex items-center gap-2 min-w-0">
                <ArrowUpToLine size={15} className="text-amber-400 shrink-0" />
                <span className="text-[11px] text-stone-300 truncate">
                  Topo do baralho: <strong className="text-amber-200">{currentTopCardName}</strong>
                </span>
              </div>
              {deckCount !== undefined && (
                <span className="text-[10px] font-mono tabular-nums text-stone-400 shrink-0 ml-2">
                  {deckCount} cartas
                </span>
              )}
            </div>
          )}

          {/* Interactive Toast Message */}
          {toastMessage && (
            <div className="mx-4 mt-2 px-3.5 py-1.5 rounded-xl bg-amber-950/95 border border-amber-400/80 text-amber-200 text-xs font-bold flex items-center gap-2 shadow-lg animate-in fade-in duration-150">
              <Sparkles size={14} className="text-amber-400 shrink-0" />
              <span>{toastMessage}</span>
            </div>
          )}

          {/* Collapsible Filter bar */}
          {showFilters && (
            <div className="p-3 border-b border-white/10 bg-stone-900/40 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-serif font-black uppercase tracking-wider text-amber-300">
                  Filtros de Cartas
                </span>
                <button
                  type="button"
                  onClick={() => setShowFilters(false)}
                  className="text-[10px] text-stone-400 hover:text-amber-200 flex items-center gap-0.5 cursor-pointer"
                >
                  Ocultar <ChevronUp size={12} />
                </button>
              </div>

          {/* Card Type & Skill Speed Filters */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-[11px] font-semibold text-stone-500 mr-0.5">Categoria:</span>
            <button
              onClick={() => {
                setSelectedType('all');
                setSelectedSkillFilter('all');
              }}
              className={`px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                selectedType === 'all' && selectedSkillFilter === 'all'
                  ? 'bg-amber-500 text-stone-950 shadow'
                  : 'bg-stone-900 hover:bg-stone-800 text-stone-300 border border-white/10'
              }`}
            >
              Todas
            </button>
            <button
              onClick={() => {
                setSelectedType('unit');
                setSelectedSkillFilter('all');
              }}
              className={`px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                selectedType === 'unit'
                  ? 'bg-amber-500 text-stone-950 shadow'
                  : 'bg-stone-900 hover:bg-stone-800 text-stone-300 border border-white/10'
              }`}
            >
              ⚔️ Unidades
            </button>
            <button
              onClick={() => {
                setSelectedType('structure');
                setSelectedSkillFilter('all');
              }}
              className={`px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                selectedType === 'structure'
                  ? 'bg-[#c99a5b] text-stone-950 shadow'
                  : 'bg-stone-900 hover:bg-stone-800 text-stone-300 border border-white/10'
              }`}
            >
              🏛️ Estruturas
            </button>
            <button
              onClick={() => {
                setSelectedType('skill');
                setSelectedSkillFilter('all');
              }}
              className={`px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                selectedType === 'skill' && selectedSkillFilter === 'all'
                  ? 'bg-amber-500 text-stone-950 shadow'
                  : 'bg-stone-900 hover:bg-stone-800 text-stone-300 border border-white/10'
              }`}
            >
              ✨ Habilidades
            </button>
            <button
              onClick={() => {
                setSelectedType('skill');
                setSelectedSkillFilter('rapida');
              }}
              className={`px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                selectedSkillFilter === 'rapida'
                  ? 'bg-amber-500 text-stone-950 shadow'
                  : 'bg-stone-900 hover:bg-stone-800 text-stone-300 border border-white/10'
              }`}
            >
              ⚡ Rápidas
            </button>
            <button
              onClick={() => {
                setSelectedType('skill');
                setSelectedSkillFilter('lenta');
              }}
              className={`px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                selectedSkillFilter === 'lenta'
                  ? 'bg-amber-500 text-stone-950 shadow'
                  : 'bg-stone-900 hover:bg-stone-800 text-stone-300 border border-white/10'
              }`}
            >
              🔮 Lentas
            </button>
            <button
              onClick={() => {
                setSelectedType('skill');
                setSelectedSkillFilter('fugaz');
              }}
              className={`px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                selectedSkillFilter === 'fugaz'
                  ? 'bg-amber-500 text-stone-950 shadow'
                  : 'bg-stone-900 hover:bg-stone-800 text-stone-300 border border-white/10'
              }`}
            >
              ⏳ Fugazes
            </button>
          </div>

          {/* Element filters */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 text-xs">
            {ELEMENTS.map((el) => (
              <button
                key={el.value}
                onClick={() => setSelectedElement(el.value)}
                className={`px-2.5 py-1 rounded-lg flex items-center gap-1 shrink-0 transition-colors cursor-pointer ${
                  selectedElement === el.value
                    ? 'bg-amber-500 text-stone-950 font-bold shadow'
                    : 'bg-stone-900 hover:bg-stone-800 text-stone-400 border border-white/5'
                }`}
              >
                {el.icon} {el.label}
              </button>
            ))}
          </div>

          {/* Tier filters & Curated Mana Pool toggle */}
          <div className="flex flex-wrap items-center gap-1 text-[11px] text-stone-400">
            <span className="font-semibold text-stone-500 mr-1">Tier:</span>
            {(['all', 1, 2, 3, 4, 5] as const).map((t) => (
              <button
                key={t}
                onClick={() => setSelectedTier(t)}
                className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                  selectedTier === t
                    ? isManaMode
                      ? 'bg-cyan-400 text-stone-950 font-bold'
                      : 'bg-amber-400 text-stone-950 font-bold'
                    : 'bg-stone-900 hover:bg-stone-800 text-stone-400'
                }`}
              >
                {t === 'all' ? 'Todos' : `T${t}`}
              </button>
            ))}

            {isManaMode && (
              <div className="ml-2 inline-flex items-center rounded-lg bg-stone-900 border border-cyan-500/30 p-0.5 text-[10px]">
                <button
                  type="button"
                  onClick={() => setPoolScope('curated')}
                  className={`px-2 py-0.5 rounded font-bold transition-colors cursor-pointer ${
                    poolScope === 'curated'
                      ? 'bg-cyan-500/90 text-stone-950'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                  title="Base curada de testes (5–10 cartas por Tier)"
                >
                  Base Mana ({CURATED_MANA_CARD_ID_SET.size})
                </button>
                <button
                  type="button"
                  onClick={() => setPoolScope('all')}
                  className={`px-2 py-0.5 rounded font-bold transition-colors cursor-pointer ${
                    poolScope === 'all'
                      ? 'bg-amber-500/90 text-stone-950'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  Todas
                </button>
              </div>
            )}

            <span className="ml-auto text-stone-500 tabular-nums">{filteredCards.length} cartas</span>
          </div>
            </div>
          )}

          {canAccessReviewCards && catalogScope === 'testing_t1' && (
            <div className="mx-4 mt-3 px-3 py-2 rounded-xl bg-fuchsia-950/45 border border-fuchsia-500/40 text-fuchsia-200 text-[11px] flex items-center gap-2">
              <FlaskConical size={14} className="text-fuchsia-300 shrink-0" />
              <span>
                <strong>Novas Tier 1 (Em Revisão):</strong> separadas das cartas principais e visíveis exclusivamente para administradores na Arena de Testes.
              </span>
            </div>
          )}

          {/* Card catalog grid */}
          <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {filteredCards.map((template) => {
            const previewCard = buildInstance(template);
            const isReviewCard = isTestingArenaOnlyCard(template);
            return (
              <div
                key={template.id}
                className={`p-3 rounded-2xl bg-stone-900/75 border transition-all flex flex-col justify-between gap-2 shadow-md group ${
                  isReviewCard
                    ? 'border-fuchsia-500/35 hover:border-fuchsia-400/75'
                    : 'border-white/10 hover:border-amber-500/50'
                }`}
              >
                <div className="flex items-center justify-center py-1">
                  <CardView card={previewCard} size="sm" isPlayable={false} manaMode={isManaMode} />
                </div>

                <div className="text-center">
                  <div className="flex items-center justify-center gap-1.5">
                    <div className="font-bold text-xs text-amber-200 line-clamp-1">{template.name}</div>
                    {isReviewCard && (
                      <span className="px-1.5 py-0.5 rounded bg-fuchsia-700/80 text-[9px] font-mono font-black text-fuchsia-100 border border-fuchsia-400/50 shrink-0">
                        EM REVISÃO
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-stone-400 font-mono">
                    Tier {template.tier}
                    {template.type === 'skill' ? ` · ${getSkillManaCost(template)}◆ Mana` : ''} · {template.element} ·{' '}
                    {template.type === 'unit' ? 'Unidade' : template.type === 'structure' ? 'Estrutura' : 'Habilidade'}
                  </div>
                  {previewCard.effectDescription && (
                    <div className="mt-1.5 p-2 rounded-xl bg-stone-950/70 border border-stone-800/80">
                      <FormattedCardDescription
                        text={previewCard.effectDescription}
                        variant="compact"
                        hideLevelRequirement={true}
                      />
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-1.5 mt-1 pt-2 border-t border-white/5">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => {
                        const newInst = buildInstance(template);
                        onAddCardToHand(newInst);
                      }}
                      className="py-1.5 px-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/40 text-[10px] font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                    >
                      <Plus size={12} /> Para a Mão
                    </button>
                    {template.type === 'unit' || template.type === 'structure' ? (
                      <button
                        onClick={() => {
                          const newInst = buildInstance(template);
                          onSummonCardToBoard(newInst);
                        }}
                        className="py-1.5 px-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-amber-200 border border-amber-500/35 text-[10px] font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                      >
                        <Sparkles size={12} className="text-amber-400" />{' '}
                        {template.type === 'structure' ? 'Erguer Aliada' : 'Invocar Aliado'}
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          const newInst = buildInstance(template);
                          if (onCastSkillCard) {
                            onCastSkillCard(newInst);
                          } else {
                            onAddCardToHand(newInst);
                          }
                        }}
                        className="py-1.5 px-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-cyan-200 border border-cyan-500/40 text-[10px] font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                      >
                        <Sparkles size={12} className="text-cyan-400" /> Usar na Mesa
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {onAddCardToEnemyHand && (
                      <button
                        onClick={() => {
                          const newInst = buildInstance(template);
                          onAddCardToEnemyHand(newInst);
                        }}
                        className="py-1.5 px-2 rounded-lg bg-stone-900 hover:bg-stone-800 text-stone-300 border border-stone-700 text-[10px] font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                      >
                        <Plus size={11} /> Mão Inimiga
                      </button>
                    )}
                    {(template.type === 'unit' || template.type === 'structure') && onSummonCardToEnemyBoard && (
                      <button
                        onClick={() => {
                          const newInst = buildInstance(template);
                          onSummonCardToEnemyBoard(newInst);
                        }}
                        className="py-1.5 px-2 rounded-lg bg-rose-950/60 hover:bg-rose-900/70 text-rose-200 border border-rose-500/40 text-[10px] font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                      >
                        <Sparkles size={11} />{' '}
                        {template.type === 'structure' ? 'Estrutura Rival' : 'Mesa Inimiga'}
                      </button>
                    )}
                  </div>
                  {onPutCardOnTopOfDeck && (
                    <button
                      onClick={() => {
                        const newInst = buildInstance(template);
                        onPutCardOnTopOfDeck(newInst);
                        setToastMessage(`⭐ "${template.name}" foi colocada no TOPO do seu baralho!`);
                        setTimeout(() => setToastMessage(null), 3500);
                      }}
                      className="w-full py-1.5 px-2 rounded-lg bg-stone-900 hover:bg-stone-800 text-amber-200 border border-amber-500/35 text-[10px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-sm"
                      title="Coloca esta carta no TOPO do seu baralho. Ela será a próxima carta puxada ao comprar!"
                    >
                      <ArrowUpToLine size={12} className="text-amber-400" />
                      <span>Topo do Baralho (Próxima Compra)</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          </div>
        </div>
      </div>
    </div>
  );
};
