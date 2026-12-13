import React, { useState, useMemo, useEffect } from 'react';
import { X, Search, Maximize2, Layers, Eye, LayoutGrid } from 'lucide-react';
import { CARD_TEMPLATES, isCardDisabled, isTestingArenaOnlyCard } from '../data/cards';
import { CardTemplate, ElementType, KingdomType } from '../types/game';
import { createCardInstance } from '../logic/deckFactory';
import { roundGameValue } from '../logic/combat';
import { ELEMENT_CONFIG, KINGDOM_THEMES, TIER_CONFIG, CONDITION_PILL_CONFIG, getCardArtPrimaryId, getCardArtCandidates, advanceCardArtFallback, getThematicCardArt } from '../utils/cardVisuals';
import { CardModal } from './CardModal';
import { CardFiligreeCorners, SkillGrimoireFrame, StructureCardFrame } from './CardFiligreeSVG';
import { getForgedPalette, useStructureBorderModel } from '../utils/cardForgeTheme';
import { FormattedCardDescription } from './FormattedCardDescription';
import { sound } from '../services/soundEffects';
import {
  useCloudPlayerState,
  isCardUnlocked,
  isEventExclusiveCard,
  getCardUnlockCost,
} from '../services/accountApi';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { isAdminUser } from '../services/patchNotesService';

interface CardGalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialElement?: 'all' | ElementType;
}

const LEVEL_2_OVERRIDES: Record<
  string,
  {
    name?: string;
    exclusiveName: string;
    effectDescription: string;
  }
> = {
  g_barao_well: {
    name: 'Barão Well (Nível 2)',
    exclusiveName: 'Soberano da Tempestade',
    effectDescription:
      'Lendária [Tier 5 - Nível 2]. Ganha REGENERAÇÃO e ROUBO DE VIDA permanentes! Além disso, a cada início de rodada, 2 inimigos aleatórios na mesa inimiga são atingidos por um raio causando 15 de dano e aplicando ELETRIFICADO por 1 rodada (+20% de dano elétrico recebido).',
  },
  g_craff: {
    name: 'Craff, o Ferreiro (Nível 2)',
    exclusiveName: 'Presença Rúnica & Rochedo',
    effectDescription:
      'Lendária [Tier 5 - Nível 2]. Presença Rúnica: Enquanto Craff estiver em campo permite invocar +1 carta por rodada (limite 3). Sempre que o jogador invocar a 3ª carta na mesma rodada com Craff Nível 2 na mesa, gere um Rochedo.',
  },
  m_licia: {
    name: 'Licia, a Fada (Nível 2)',
    exclusiveName: 'Guardiã do Véu',
    effectDescription:
      'Lendária [Tier 5 - Nível 2]. Ao subir de nível, compartilha seu valor de PODER atual e entrega Furtivo a todas as unidades aliadas na mesa! Concede +10 de PODER a todas as unidades furtivas a cada nova rodada e recebe o efeito exclusivo ETÉREO.',
  },
  m_titano: {
    name: 'Titano (Nível 2)',
    exclusiveName: 'Carrasco dos Mares & Sangramento',
    effectDescription:
      'Lendária [Tier 5 - Nível 2]. Possui Ataque-Duplo. Recebe +20 de poder e pode causar Sangramento permanentemente.\nPassiva: Causar dano em unidades afetadas por SANGRAMENTO concede REGENERAÇÃO a Titano por 2 rodadas.',
  },
  n_saniel: {
    name: 'Saniel, o Arcanjo (Nível 2)',
    exclusiveName: 'Colheita Celestial',
    effectDescription:
      'Lendária [Tier 5 - Nível 2]. Absorve permanentemente todos os atributos e condições benéficas da unidade que eliminar em combate, somando 50% de todo PODER absorvido ao seu ATAQUE! A cada 2 rodadas gera uma "Jurisdição de Saniel" FUGAZ na mão.',
  },
  n_helio: {
    name: 'Hélio, o Guerreiro do Sol (Nível 2)',
    exclusiveName: 'Arauto Solar Supremo',
    effectDescription:
      'Lendária [Tier 5 - Nível 2]. Caso seja a única unidade designada em um ATAQUE, DOBRA seu valor de ATAQUE. Se eliminar uma unidade defensora, restaura 20 de Vida e cura +1 à Vida do Jogador.',
  },
  g_lunario: {
    name: 'Lunario, Emissário Cósmico Supremo',
    exclusiveName: 'Devorador de Sonhos',
    effectDescription:
      'Lendária [Tier 5 - Nível 2]. No início de cada nova rodada, consome o efeito SONO de todas as unidades na mesa. Ganha +5/+5 de Sapiência e Poder por cada SONO consumido e causa 7 de dano à Vida da unidade afetada.',
  },
  m_bonetrus: {
    name: 'Bonetrus, Soberano do Inverno',
    exclusiveName: 'Devastação Glacial',
    effectDescription:
      'Lendária [Tier 5 - Nível 2]. Ao atacar inimigos afligidos por CONGELAR os executa caso tenham 12 ou menos de Vida. Se designado sozinho para um ataque, causa 100% do dano no defensor e 50% em TODAS as demais unidades inimigas.',
  },
  n_o_sol: {
    name: 'O Sol - O Absoluto (Nível 2)',
    exclusiveName: 'O Absoluto (Buraco Negro · Imortal)',
    effectDescription:
      'Supremo [Tier 6 - Nível 2]. O ABSOLUTO: O Sol mostra sua verdadeira forma de Buraco Negro, ficando com todos seus atributos em escala INFINITO (∞) e tornando-se IMORTAL. Em ataques e defesas (sozinho ou em mesa cheia) OBLITERA todas as unidades que atacarem ou defenderem. A cada rodada drena 1 de vida do jogador inimigo, ao chegar a zero ele é derrotado.',
  },
  g_a_lua: {
    name: 'A Lua - A Eminente (Nível 2)',
    exclusiveName: 'A Eminente (Monstruosidade Sanguinária · Imortal)',
    effectDescription:
      'Supremo [Tier 6 - Nível 2]. A EMINENTE: A Lua mostra sua verdadeira forma, uma monstruosidade sanguinária e aniquiladora. A cada rodada aplica SONO em todos os inimigos. A Lua potencializa o efeito de Lunario, fazendo com que toda vez que Lunario consuma o SONO das unidades inimigas ele OBLITERA elas. A cada início de rodada A Lua drena 1 da vida do jogador inimigo, ao chegar a zero ele é derrotado.',
  },
  g_kaliel: {
    name: 'Kaliel, o Arcanjo (Nível 2)',
    exclusiveName: 'Comunhão Angiris',
    effectDescription:
      'Lendária [Tier 5 - Nível 2]. Ao subir de nível gera um "Filho da Luz" FUGAZ na mão. Enquanto Kaliel estiver na mesa, todos os Arcanjos aliados em campo compartilham entre si os maiores valores atuais de cada atributo e todas as suas condições benéficas e de combate!',
  },
};

function getCalculatedCombatStats(card: CardTemplate) {
  if (card.type === 'skill') return null;
  if (card.type === 'structure') {
    const elem = card.element;
    const extraHp =
      elem === 'Telúrico' || elem === 'Terra'
        ? roundGameValue(card.power * 0.75)
        : elem === 'Água'
        ? roundGameValue(card.power * 0.5)
        : elem === 'Gelo'
        ? roundGameValue(card.power * 0.2)
        : 0;
    const totalHp = (elem === 'Cósmico' ? card.sapience ?? card.hp : card.hp) + extraHp;
    return {
      hp: totalHp,
      extraHp,
      atk: 0,
      power: card.power,
      effectiveDmg: 0,
      effectiveLife: totalHp,
      formulaHint: `Estrutura · Vida: ${totalHp} · Poder: ${card.power} (Suporte de mesa, sem Ataque)`,
    };
  }
  const elem = card.element;
  if (elem === 'Cósmico') {
    const sap = card.sapience ?? card.hp;
    return {
      hp: sap,
      extraHp: 0,
      atk: 0,
      power: card.power,
      effectiveDmg: card.power,
      effectiveLife: sap,
      formulaHint: `Dano: ${card.power} (100% Poder) · Vida: ${sap} Sapiência`,
    };
  }
  if (elem === 'Gelo') {
    const extraHp = roundGameValue(card.power * 0.2);
    const totalHp = card.hp + extraHp;
    const hpBonus = roundGameValue(totalHp * 0.15);
    const pwrBonus = roundGameValue(card.power * 0.25);
    const effectiveDmg = card.atk + hpBonus + pwrBonus;
    return {
      hp: totalHp,
      extraHp,
      atk: card.atk,
      power: card.power,
      effectiveDmg,
      effectiveLife: totalHp,
      formulaHint: `Vida: ${totalHp} (+${extraHp}) · Dano: ${effectiveDmg} (Atq + 15% Vida + 25% Poder)`,
    };
  }
  if (elem === 'Telúrico' || elem === 'Terra') {
    const extraHp = roundGameValue(card.power * 0.75);
    const totalHp = card.hp + extraHp;
    const hpBonus = roundGameValue(totalHp * 0.25);
    const effectiveDmg = card.atk + hpBonus;
    return {
      hp: totalHp,
      extraHp,
      atk: card.atk,
      power: card.power,
      effectiveDmg,
      effectiveLife: totalHp,
      formulaHint: `Vida: ${totalHp} (+${extraHp}) · Dano: ${effectiveDmg} (Atq + 25% Vida Máx.)`,
    };
  }
  if (elem === 'Água') {
    const extraHp = roundGameValue(card.power * 0.5);
    const totalHp = card.hp + extraHp;
    const pwrBonus = roundGameValue(card.power * 0.75);
    const effectiveDmg = card.atk + pwrBonus;
    return {
      hp: totalHp,
      extraHp,
      atk: card.atk,
      power: card.power,
      effectiveDmg,
      effectiveLife: totalHp,
      formulaHint: `Vida: ${totalHp} (+${extraHp}) · Dano: ${effectiveDmg} (Atq + 75% Poder)`,
    };
  }
  if (elem === 'Divino') {
    const bonusDmg = roundGameValue(card.power * 0.8);
    const effectiveDmg = card.atk + bonusDmg;
    return {
      hp: card.hp,
      extraHp: 0,
      atk: card.atk,
      power: card.power,
      effectiveDmg,
      effectiveLife: card.hp,
      formulaHint: `Dano: ${effectiveDmg} (Atq + ${bonusDmg} [80% Poder]) · Invocação Antecipada`,
    };
  }
  if (elem === 'Sombrio') {
    const trueDmg = roundGameValue(card.power * 0.5);
    const effectiveDmg = card.atk + trueDmg;
    return {
      hp: card.hp,
      extraHp: 0,
      atk: card.atk,
      power: card.power,
      effectiveDmg,
      effectiveLife: card.hp,
      formulaHint: `Dano Total: ${effectiveDmg} (${card.atk} Atq + ${trueDmg} Verdadeiro [50% Poder direto na Vida])`,
    };
  }
  if (elem === 'Fogo') {
    const effectiveDmg = card.atk + card.power;
    return {
      hp: card.hp,
      extraHp: 0,
      atk: card.atk,
      power: card.power,
      effectiveDmg,
      effectiveLife: card.hp,
      formulaHint: `Dano: ${effectiveDmg} (Atq + 100% Poder) · Vida: ${card.hp}`,
    };
  }
  if (elem === 'Elétrico') {
    const halfPwr = roundGameValue(card.power / 2);
    const effectiveDmg = card.atk + halfPwr;
    return {
      hp: card.hp,
      extraHp: 0,
      atk: card.atk,
      power: card.power,
      effectiveDmg,
      effectiveLife: card.hp,
      formulaHint: `Dano: ${effectiveDmg} (+${halfPwr}) · 1º Ataque Atordoa`,
    };
  }
  if (elem === 'Mágico') {
    const effectiveDmg = card.power + Math.max(0, card.atk);
    return {
      hp: card.hp,
      extraHp: 0,
      atk: card.atk,
      power: card.power,
      effectiveDmg,
      effectiveLife: card.hp,
      formulaHint: `Dano Arcano: ${effectiveDmg} (100% Poder + Ataque) · Vida: ${card.hp}`,
    };
  }
  // Neutro (+100% Poder em Vida e Ataque)
  const extraNeutro = roundGameValue(card.power);
  const totalHp = card.hp + extraNeutro;
  const totalAtk = card.atk + extraNeutro;
  return {
    hp: totalHp,
    extraHp: extraNeutro,
    atk: totalAtk,
    power: card.power,
    effectiveDmg: totalAtk,
    effectiveLife: totalHp,
    formulaHint: `Vida: ${totalHp} (+${extraNeutro}) · Ataque: ${totalAtk} (+${extraNeutro})`,
  };
}

export const CardGalleryModal: React.FC<CardGalleryModalProps> = ({
  isOpen,
  onClose,
  initialElement = 'all',
}) => {
  const { playerState } = useCloudPlayerState();
  const [firebaseUser, setFirebaseUser] = useState<User | null>(auth.currentUser);
  const isAdminAccount = Boolean(playerState?.isAdmin || isAdminUser(firebaseUser));
  const [catalogScope, setCatalogScope] = useState<'main' | 'testing_t1'>('main');
  const [selectedKingdom, setSelectedKingdom] = useState<'all' | KingdomType>('all');
  const [selectedElement, setSelectedElement] = useState<'all' | ElementType>(initialElement);
  const [selectedTier, setSelectedTier] = useState<number | 'all'>('all');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'unit' | 'structure' | 'skill' | 'archangel' | 'legendary'>('all');
  const [viewMode, setViewMode] = useState<'detailed' | 'art_showcase'>('detailed');
  const [searchQuery, setSearchQuery] = useState('');
  const [structureModel] = useStructureBorderModel();
  const [inspectedTemplate, setInspectedTemplate] = useState<{ card: CardTemplate; level?: 1 | 2 } | null>(null);
  const [cardLevels, setCardLevels] = useState<Record<string, 1 | 2>>({});
  const [failedArtIds, setFailedArtIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => setFirebaseUser(user));
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!isAdminAccount && catalogScope === 'testing_t1') {
      setCatalogScope('main');
    }
  }, [isAdminAccount, catalogScope]);

  useEffect(() => {
    if (isOpen) {
      setFailedArtIds({});
      setCatalogScope('main');
      setSelectedElement(initialElement);
      setSelectedKingdom('all');
      setSelectedTier('all');
      setSelectedCategory('all');
      setSearchQuery('');
    }
  }, [isOpen, initialElement]);

  const toggleCardLevel = (e: React.MouseEvent, cardId: string) => {
    e.stopPropagation();
    sound.playTick();
    setCardLevels((prev) => ({
      ...prev,
      [cardId]: prev[cardId] === 2 ? 1 : 2,
    }));
  };

  const effectiveCatalogScope = isAdminAccount ? catalogScope : 'main';

  const filteredCards = useMemo(() => {
    return CARD_TEMPLATES.filter((card) => {
      if (card.id === 'dummy_target' || card.isSecret || isCardDisabled(card)) return false;
      const isReviewCard = isTestingArenaOnlyCard(card);
      if (effectiveCatalogScope === 'main' && isReviewCard) return false;
      if (effectiveCatalogScope === 'testing_t1' && !isReviewCard) return false;

      if (selectedKingdom !== 'all' && card.kingdom !== selectedKingdom) return false;
      if (selectedElement !== 'all') {
        if (selectedElement === 'Telúrico') {
          if (card.element !== 'Telúrico' && card.element !== 'Terra') return false;
        } else if (card.element !== selectedElement) {
          return false;
        }
      }
      if (selectedTier !== 'all') {
        if (card.tier !== selectedTier) {
          return false;
        }
      }
      if (selectedCategory === 'unit' && card.type !== 'unit') return false;
      if (selectedCategory === 'structure' && card.type !== 'structure') return false;
      if (selectedCategory === 'skill' && card.type !== 'skill') return false;
      if (selectedCategory === 'archangel' && !card.isArchangel) return false;
      if (selectedCategory === 'legendary' && card.tier !== 5) return false;

      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesName = card.name.toLowerCase().includes(query);
        const matchesDesc = (card.effectDescription || '').toLowerCase().includes(query);
        const matchesElem = (card.element || '').toLowerCase().includes(query);
        const matchesExcl = (card.exclusiveName || '').toLowerCase().includes(query);
        const matchesCond = (card.conditionPill || '').toLowerCase().includes(query);
        if (!matchesName && !matchesDesc && !matchesElem && !matchesExcl && !matchesCond) return false;
      }
      return true;
    });
  }, [effectiveCatalogScope, selectedKingdom, selectedElement, selectedTier, selectedCategory, searchQuery]);

  const inspectedInstance = useMemo(() => {
    if (!inspectedTemplate) return null;
    const inst = createCardInstance(inspectedTemplate.card);
    if (inspectedTemplate.level === 2) {
      inst.level = 2;
    }
    return inst;
  }, [inspectedTemplate]);

  if (!isOpen) return null;

  const mainCatalogCount = CARD_TEMPLATES.filter(
    (c) => c.id !== 'dummy_target' && !c.isSecret && !isCardDisabled(c) && !isTestingArenaOnlyCard(c)
  ).length;
  const testingT1Count = CARD_TEMPLATES.filter(
    (c) => c.id !== 'dummy_target' && !c.isSecret && !isCardDisabled(c) && isTestingArenaOnlyCard(c)
  ).length;
  const activeScopeTotalCount = effectiveCatalogScope === 'testing_t1' ? testingT1Count : mainCatalogCount;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-black/90 backdrop-blur-md animate-fadeIn select-none">
        {/* Ambient Glow */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-[650px] h-[650px] bg-amber-600/10 rounded-full blur-[160px]" />
          <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[150px]" />
        </div>

        <div className="relative z-10 w-full max-w-[1440px] h-[94dvh] flex flex-col rounded-3xl bg-[#0c0b10] border-2 border-stone-700/80 shadow-[0_0_60px_rgba(0,0,0,0.95)] overflow-hidden">
          {/* Header Bar */}
          <div className="py-3.5 px-5 sm:px-7 flex flex-wrap items-center justify-between gap-3 border-b border-stone-800 bg-gradient-to-r from-[#171520] via-[#110f18] to-[#171520]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-xl shadow-inner">
                📜
              </div>
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="text-lg sm:text-2xl font-serif font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-b from-amber-100 via-amber-300 to-amber-500">
                    GALERIA DE CARTAS
                  </h2>
                  <span
                    className={`text-xs font-mono font-bold px-2.5 py-0.5 rounded-md border ${
                      catalogScope === 'testing_t1'
                        ? 'text-fuchsia-200 bg-fuchsia-950/70 border-fuchsia-500/45'
                        : 'text-amber-300 bg-stone-900/90 border-amber-500/30'
                    }`}
                  >
                    {filteredCards.length} / {activeScopeTotalCount} cartas
                  </span>
                </div>
                <p className="text-[11px] text-stone-400 hidden sm:block">
                  Artes oficiais 100% integrais sem cortes · Clique em qualquer carta para inspecionar fórmulas e ampliar em tela cheia
                </p>
              </div>
            </div>

            {/* Right Controls: Gold Balance, View Mode Switcher & Close */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-950 border border-amber-500/40 font-mono text-xs text-amber-300 font-bold">
                <span>🪙</span>
                <span>{playerState?.gold ?? 1000} Ouro</span>
              </div>

              <div className="flex items-center bg-stone-950 p-1 rounded-xl border border-stone-800">
                <button
                  onClick={() => {
                    sound.playTick();
                    setViewMode('detailed');
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    viewMode === 'detailed'
                      ? 'bg-amber-500 text-stone-950 shadow-md'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                  title="Exibir Arte Absoluta + Ficha Completa de Atributos e Efeitos"
                >
                  <LayoutGrid size={14} />
                  <span>Ficha Detalhada</span>
                </button>
                <button
                  onClick={() => {
                    sound.playTick();
                    setViewMode('art_showcase');
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    viewMode === 'art_showcase'
                      ? 'bg-amber-500 text-stone-950 shadow-md'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                  title="Focar na Arte Completa em Destaque"
                >
                  <Eye size={14} />
                  <span>Vitrine de Arte</span>
                </button>
              </div>

              <button
                onClick={onClose}
                className="p-2 rounded-xl bg-stone-900 hover:bg-rose-950/80 border border-stone-700 hover:border-rose-500/50 text-stone-300 hover:text-rose-200 transition-all cursor-pointer"
                title="Fechar Galeria"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Filters Bar */}
          <div className="px-4 sm:px-6 py-3 border-b border-stone-800/80 bg-[#121018] flex flex-col gap-2.5 text-xs">
            {/* Dedicated Catalog Separation Switcher: Main Catalog vs New Tier 1 (Admin Only) */}
            {isAdminAccount && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-stone-950 border border-stone-800">
                  <button
                    type="button"
                    onClick={() => {
                      sound.playTick();
                      setCatalogScope('main');
                    }}
                    className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                      effectiveCatalogScope === 'main'
                        ? 'bg-amber-500 text-stone-950 shadow-md'
                        : 'text-stone-400 hover:text-stone-200'
                    }`}
                  >
                    <span>📜 Catálogo Principal</span>
                    <span className="text-[10px] font-mono opacity-80">({mainCatalogCount})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playTick();
                      setCatalogScope('testing_t1');
                      setSelectedTier('all');
                      setSelectedCategory('all');
                    }}
                    className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                      effectiveCatalogScope === 'testing_t1'
                        ? 'bg-fuchsia-600 text-white shadow-[0_0_16px_rgba(192,38,211,0.45)]'
                        : 'text-fuchsia-300/85 hover:text-fuchsia-200 hover:bg-fuchsia-950/40'
                    }`}
                    title="Filtro exclusivo das novas cartas Tier 1 em revisão — visível apenas para administradores"
                  >
                    <span>🧪 Novas Tier 1 (Em Revisão)</span>
                    <span className="text-[10px] font-mono opacity-90">({testingT1Count})</span>
                  </button>
                </div>

                {effectiveCatalogScope === 'testing_t1' && (
                  <div className="text-[11px] text-fuchsia-200/90 bg-fuchsia-950/45 border border-fuchsia-500/35 px-3 py-1 rounded-xl">
                    🧪 Separadas das cartas principais para pente fino · Visível apenas para <strong>Administradores</strong>
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2.5">
              {/* Search Input */}
              <div className="relative flex-1 min-w-[220px] max-w-sm">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                <input
                  type="text"
                  placeholder="Buscar por nome, efeito, condição ou classe..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-8 py-1.5 rounded-xl bg-stone-950 border border-stone-700/90 text-stone-100 placeholder-stone-500 focus:outline-none focus:border-amber-400 text-xs"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-500 hover:text-stone-200 cursor-pointer"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>

              {/* Category Filter */}
              <div className="flex items-center gap-1 p-1 rounded-xl bg-stone-950 border border-stone-800">
                {(
                  [
                    { id: 'all', label: 'Todas' },
                    { id: 'unit', label: '⚔️ Unidades' },
                    { id: 'structure', label: '🏛️ Estruturas' },
                    { id: 'skill', label: '📜 Habilidades' },
                    { id: 'archangel', label: '🪽 Arcanjos' },
                    { id: 'legendary', label: '👑 Lendárias (T5)' },
                  ] as const
                ).map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition-all cursor-pointer whitespace-nowrap ${
                      selectedCategory === cat.id
                        ? 'bg-indigo-600 text-white shadow'
                        : 'text-stone-400 hover:text-stone-200'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Kingdom Tabs */}
              <div className="flex items-center gap-1 p-1 rounded-xl bg-stone-950 border border-stone-800">
                <span className="text-[10px] text-stone-500 px-1.5 font-mono uppercase">Reino:</span>
                {(['all', 'granty', 'musmo', 'naneya'] as const).map((k) => (
                  <button
                    key={k}
                    onClick={() => setSelectedKingdom(k)}
                    className={`px-2.5 py-1 rounded-lg font-bold text-[11px] capitalize transition-all cursor-pointer whitespace-nowrap ${
                      selectedKingdom === k
                        ? 'bg-amber-600 text-white shadow'
                        : 'text-stone-400 hover:text-amber-300'
                    }`}
                  >
                    {k === 'all' ? 'Todos' : k === 'granty' ? '🏰 Granty' : k === 'musmo' ? '🏛️ Musmo' : '🏯 Naneya'}
                  </button>
                ))}
              </div>

              {/* Tier Buttons */}
              <div className="flex items-center gap-1 p-1 rounded-xl bg-stone-950 border border-stone-800">
                <span className="text-[10px] text-stone-500 px-1.5 font-mono uppercase">Tier:</span>
                {(['all', 1, 2, 3, 4, 5] as const).map((t) => (
                  <button
                    key={String(t)}
                    onClick={() => setSelectedTier(t)}
                    className={`px-2 h-6 rounded-lg font-mono font-bold flex items-center justify-center transition-all cursor-pointer text-xs ${
                      selectedTier === t
                        ? 'bg-cyan-500 text-stone-950 shadow'
                        : 'text-stone-400 hover:text-stone-200'
                    }`}
                  >
                    {t === 'all' ? 'Todos' : `T${t}`}
                  </button>
                ))}
              </div>
            </div>

            {/* Elements Row */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-stone-950 border border-stone-800 overflow-x-auto">
              <span className="text-[10px] text-stone-500 px-2 font-mono uppercase shrink-0">Classe:</span>
              {(['all', 'Fogo', 'Água', 'Gelo', 'Telúrico', 'Elétrico', 'Mágico', 'Cósmico', 'Divino', 'Sombrio', 'Neutro'] as const).map((elem) => (
                <button
                  key={elem}
                  onClick={() => setSelectedElement(elem)}
                  className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition-all cursor-pointer whitespace-nowrap ${
                    selectedElement === elem
                      ? 'bg-amber-500 text-stone-950 shadow'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  {elem === 'all'
                    ? 'Todas as Classes'
                    : elem === 'Telúrico'
                    ? '🌿 Telúrico'
                    : elem === 'Fogo'
                    ? '🔥 Fogo'
                    : elem === 'Água'
                    ? '💧 Água'
                    : elem === 'Gelo'
                    ? '❄️ Gelo'
                    : elem === 'Elétrico'
                    ? '⚡ Elétrico'
                    : elem === 'Mágico'
                    ? '✨ Mágico'
                    : elem === 'Cósmico'
                    ? '🧬 Cósmico'
                    : elem === 'Divino'
                    ? '⚜️ Divino'
                    : elem === 'Sombrio'
                    ? '🌑 Sombrio'
                    : '🧭 Neutro'}
                </button>
              ))}
            </div>
          </div>

          {/* Cards Grid */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
            {filteredCards.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center text-stone-400 gap-2">
                <span className="text-3xl">🔍</span>
                <p className="text-sm font-semibold">Nenhuma carta encontrada para os filtros selecionados.</p>
                <button
                  onClick={() => {
                    setSelectedKingdom('all');
                    setSelectedElement('all');
                    setSelectedTier('all');
                    setSelectedCategory('all');
                    setSearchQuery('');
                  }}
                  className="mt-1 px-4 py-1.5 rounded-xl bg-amber-500/20 border border-amber-500/50 text-amber-300 text-xs font-bold hover:bg-amber-500/30 transition-colors cursor-pointer"
                >
                  Limpar Filtros
                </button>
              </div>
            ) : (
              <div
                className={
                  viewMode === 'detailed'
                    ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5'
                    : 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4'
                }
              >
                {filteredCards.map((card) => {
                  const isSpell = card.type === 'skill';
                  const isStructure = card.type === 'structure';
                  const isCosmic = card.element === 'Cósmico';
                  const hasLvl2 =
                    !isSpell &&
                    (card.tier === 5 || card.tier === 6) &&
                    Boolean(
                      LEVEL_2_OVERRIDES[card.id] ||
                        card.level !== undefined
                    );
                  const activeLvl = cardLevels[card.id] || 1;
                  const isLvl2Active = hasLvl2 && activeLvl === 2;
                  const isOSolLvl2 = isLvl2Active && card.id === 'n_o_sol';

                  const lvl2Info = isLvl2Active ? LEVEL_2_OVERRIDES[card.id] : undefined;
                  const displayName = lvl2Info?.name || card.name;
                  const displayExclusive = lvl2Info?.exclusiveName || card.exclusiveName;
                  const displayDesc = lvl2Info?.effectDescription || card.effectDescription || 'Guerreiro convocado para lutar pelo reino.';

                  const tierCfg = TIER_CONFIG[card.tier] || TIER_CONFIG[1];
                  const kingdomCfg = KINGDOM_THEMES[card.kingdom];
                  const elemCfg = ELEMENT_CONFIG[card.element] || ELEMENT_CONFIG.Neutro;
                  const combatStats = getCalculatedCombatStats(card);

                  const { primaryId: primaryArtId } = getCardArtPrimaryId(card.id, {
                    isLvl2: isLvl2Active,
                    isPack: card.isPack,
                    name: card.name,
                  });
                  const artCandidates = getCardArtCandidates(card.id, {
                    isLvl2: isLvl2Active,
                    isPack: card.isPack,
                    name: card.name,
                  });
                  const initialSrc = artCandidates[0];

                  const pillKey = card.conditionPill?.toLowerCase();
                  const pillCfg = pillKey ? CONDITION_PILL_CONFIG[pillKey] : null;
                  const isArtFailed = Boolean(failedArtIds[primaryArtId]) || !initialSrc;
                  const thematicArt = getThematicCardArt(card.id, card.element, isSpell);
                  const unlockRoundText =
                    card.element === 'Divino' && card.type !== 'skill'
                      ? card.tier === 1
                        ? 'Rodada 1 (Divino)'
                        : card.tier === 2
                        ? 'Rodada 2 (Divino)'
                        : card.tier === 3
                        ? 'Rodada 4 (Divino)'
                        : card.tier === 4
                        ? 'Rodada 5 (Divino)'
                        : 'Rodada 7 (Divino)'
                      : tierCfg.unlockRound;

                  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
                    if (!advanceCardArtFallback(e.currentTarget, artCandidates)) {
                      setFailedArtIds((prev) => (prev[primaryArtId] ? prev : { ...prev, [primaryArtId]: true }));
                    }
                  };

                  const forged = getForgedPalette(card.tier, {
                    isLevel2: isLvl2Active,
                    isSkill: isSpell,
                    isStructure,
                    structureModel,
                  });

                  // MODE 2: ART SHOWCASE (Vitrine de Arte Absoluta)
                  if (viewMode === 'art_showcase') {
                    return (
                      <div
                        key={card.id}
                        onClick={() => {
                          sound.playDraw();
                          setInspectedTemplate({ card, level: activeLvl });
                        }}
                        className="group relative flex flex-col rounded-[3px] p-[2.5px] overflow-hidden transition-all duration-200 cursor-pointer hover:-translate-y-1.5 shadow-xl"
                        style={{
                          background: forged.outerMetalGradient,
                          boxShadow: forged.bezelShadow,
                        }}
                      >
                        <div
                          className="relative flex flex-col flex-1 rounded-[2px] overflow-hidden bg-[#13111c]"
                          style={{ border: `1px solid ${forged.innerFrameBorder}` }}
                        >
                          {isStructure ? (
                            <StructureCardFrame
                              model={structureModel}
                              accentColor={forged.filigreeStroke}
                              glowColor={forged.filigreeGlow}
                              size="sm"
                            />
                          ) : isSpell ? (
                            <SkillGrimoireFrame
                              color={forged.filigreeStroke}
                              glowColor={forged.filigreeGlow}
                              size="sm"
                            />
                          ) : (
                            <CardFiligreeCorners
                              color={forged.filigreeStroke}
                              glowColor={forged.filigreeGlow}
                              sizeClass="w-3.5 h-3.5"
                            />
                          )}
                        {/* Square 1:1 Uncropped Artwork Container */}
                        <div className="relative w-full aspect-square bg-[#09080d] overflow-hidden flex items-center justify-center">
                          {isArtFailed ? (
                            <div
                              className={`w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br ${thematicArt.backdropClass} relative p-4`}
                            >
                              <div className={`absolute inset-3 rounded-[2px] border ${thematicArt.ringColor} pointer-events-none`} />
                              <span className="absolute top-10 right-4 text-lg opacity-50 pointer-events-none">{thematicArt.secondaryRune}</span>
                              <div
                                className={`w-16 h-16 rounded-[3px] bg-black/50 border ${thematicArt.ringColor} flex items-center justify-center text-4xl shadow-2xl`}
                                style={{ boxShadow: `0 0 24px ${thematicArt.glowColor}` }}
                              >
                                {thematicArt.icon}
                              </div>
                              <span className={`px-2.5 py-0.5 rounded-[2px] text-[10px] font-mono font-bold uppercase tracking-widest border bg-black/55 text-white ${thematicArt.ringColor}`}>
                                {thematicArt.tagLabel}
                              </span>
                            </div>
                          ) : (
                            <img
                              key={`showcase_${card.id}_${primaryArtId}`}
                              src={initialSrc}
                              alt={displayName}
                              onError={handleImageError}
                              className="w-full h-full object-contain select-none transition-transform duration-300 group-hover:scale-[1.03]"
                              loading="lazy"
                            />
                          )}

                          {/* Top Floating Badges */}
                          <div className="absolute top-2 inset-x-2 flex items-center justify-between pointer-events-none">
                            <span
                              className="px-2 py-0.5 rounded-md text-[10px] font-mono font-black border backdrop-blur-md shadow"
                              style={{
                                backgroundColor: 'rgba(12, 10, 18, 0.85)',
                                color: tierCfg.color,
                                borderColor: tierCfg.color,
                              }}
                            >
                              TIER {card.tier}
                            </span>

                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-bold border backdrop-blur-md shadow ${
                                isStructure
                                  ? 'bg-[#2a1f16]/95 text-[#e9c896] border-[#c99a5b]/70'
                                  : `${elemCfg.bgBadge} ${elemCfg.textBadge} ${elemCfg.border}`
                              }`}
                            >
                              {isSpell
                                ? card.speed === 'lenta'
                                  ? '⏳ Lenta'
                                  : '🌪️ Rápida'
                                : isStructure
                                ? `🏛️ Estrutura · ${elemCfg.name}`
                                : `${elemCfg.icon} ${elemCfg.name}`}
                            </span>
                          </div>

                          {/* Level 1 / Level 2 Toggle Button */}
                          {hasLvl2 && (
                            <button
                              onClick={(e) => toggleCardLevel(e, card.id)}
                              className={`absolute bottom-2 right-2 z-20 px-2.5 py-1 rounded-lg text-[10px] font-mono font-black border shadow-lg transition-all cursor-pointer flex items-center gap-1 ${
                                isLvl2Active
                                  ? 'bg-amber-400 text-stone-950 border-yellow-200 shadow-amber-500/50'
                                  : 'bg-stone-900/90 text-amber-300 border-amber-500/60 hover:bg-stone-800'
                              }`}
                              title="Alternar visualização Nível 1 / Nível 2"
                            >
                              <Layers size={11} />
                              <span>{isLvl2Active ? 'NÍVEL 2' : 'VER NV. 2'}</span>
                            </button>
                          )}
                        </div>

                        {/* Minimal Footer Info with Harmonious Effect Breakdown */}
                        <div className="p-3 bg-gradient-to-b from-[#191625] to-[#0f0d17] border-t border-stone-800 flex-1 flex flex-col justify-between gap-2">
                          <div className="space-y-1">
                            <div className="flex items-center justify-between gap-1">
                              <h4 className="font-serif font-black text-xs text-white truncate" title={displayName}>
                                {displayName}
                              </h4>
                              <span className="text-[10px] text-stone-400 shrink-0">{kingdomCfg.crest}</span>
                            </div>
                            {combatStats ? (
                              isStructure ? (
                                <div className="flex items-center justify-between text-[10px] font-mono tabular-nums pb-1 border-b border-[#c99a5b]/30">
                                  <span className="text-emerald-400 font-bold">❤️ {combatStats.hp} Vida</span>
                                  <span className="text-amber-300 font-bold">⚡ {combatStats.power} Poder</span>
                                </div>
                              ) : isCosmic ? (
                                <div className="flex items-center justify-between text-[10px] font-mono text-indigo-300 pb-1 border-b border-stone-800/80">
                                  <span>🔮 {combatStats.hp} Sapiência</span>
                                  <span className="text-amber-300">⚡ {combatStats.power} Poder</span>
                                </div>
                              ) : (
                                <div className="flex items-center justify-between text-[10px] font-mono tabular-nums pb-1 border-b border-stone-800/80">
                                  <span className="text-emerald-400 font-bold">❤️ {isOSolLvl2 ? '∞' : combatStats.hp}</span>
                                  <span className="text-rose-400 font-bold">⚔️ {isOSolLvl2 ? '∞' : combatStats.atk}</span>
                                  <span className="text-amber-300 font-bold">⚡ {isOSolLvl2 ? '∞' : combatStats.power}</span>
                                </div>
                              )
                            ) : (
                              <div className="text-[10px] text-purple-300 font-semibold pb-1 border-b border-stone-800/80">
                                Carta de Habilidade ({card.speed === 'lenta' ? 'Lenta' : 'Rápida'})
                              </div>
                            )}
                          </div>

                          <FormattedCardDescription
                            text={displayDesc}
                            variant="compact"
                            hideLevelRequirement={true}
                          />
                        </div>
                        </div>
                      </div>
                    );
                  }

                  // MODE 1: DETAILED FULL-ART CARD SHEET (Padrão)
                  return (
                    <div
                      key={card.id}
                      onClick={() => {
                        sound.playDraw();
                        setInspectedTemplate({ card, level: activeLvl });
                      }}
                      className="group relative flex flex-col rounded-[3px] p-[2.5px] overflow-hidden transition-all duration-200 cursor-pointer hover:-translate-y-1 shadow-xl"
                      style={{
                        background: forged.outerMetalGradient,
                        boxShadow: forged.bezelShadow,
                      }}
                    >
                      <div
                        className="relative flex flex-col flex-1 rounded-[2px] overflow-hidden bg-gradient-to-b from-[#191724] via-[#13111b] to-[#0c0b12]"
                        style={{ border: `1px solid ${forged.innerFrameBorder}` }}
                      >
                        {isStructure ? (
                          <StructureCardFrame
                            model={structureModel}
                            accentColor={forged.filigreeStroke}
                            glowColor={forged.filigreeGlow}
                            size="sm"
                          />
                        ) : isSpell ? (
                          <SkillGrimoireFrame
                            color={forged.filigreeStroke}
                            glowColor={forged.filigreeGlow}
                            size="sm"
                          />
                        ) : (
                          <CardFiligreeCorners
                            color={forged.filigreeStroke}
                            glowColor={forged.filigreeGlow}
                            sizeClass="w-3.5 h-3.5"
                          />
                        )}
                      {/* 1. Card Header: Kingdom, Name & Tier */}
                      <div className="px-3.5 py-2.5 bg-gradient-to-b from-[#242031] to-[#161420] border-b border-stone-800 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`w-8 h-8 rounded-lg flex items-center justify-center text-base border shrink-0 ${
                              isStructure
                                ? 'bg-[#2a1f16] border-[#c99a5b]/70 text-[#e9c896]'
                                : `${elemCfg.bgBadge} ${elemCfg.border}`
                            }`}
                            title={
                              isSpell
                                ? 'Habilidade'
                                : isStructure
                                ? `Estrutura · Classe: ${elemCfg.name}`
                                : `Classe: ${elemCfg.name}`
                            }
                          >
                            {isSpell ? (card.speed === 'lenta' ? '⏳' : '🌪️') : isStructure ? '🏛️' : elemCfg.icon}
                          </span>
                          <div className="min-w-0">
                            <h3
                              className="font-serif font-black text-sm text-white truncate leading-tight group-hover:text-amber-300 transition-colors"
                              title={displayName}
                            >
                              {displayName}
                            </h3>
                            <div className="flex items-center gap-1.5 text-[10px] text-stone-400 mt-0.5">
                              <span>
                                {kingdomCfg.crest} {kingdomCfg.name.replace('Reino de ', '')}
                              </span>
                              <span>·</span>
                              <span className={`font-bold ${isStructure ? 'text-[#e5c088]' : elemCfg.textBadge}`}>
                                {isSpell
                                  ? card.speed === 'lenta'
                                    ? 'Habilidade Lenta'
                                    : 'Habilidade Rápida'
                                  : isStructure
                                  ? `Estrutura · ${elemCfg.name}`
                                  : elemCfg.name}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Tier Coin */}
                        <div
                          className="shrink-0 px-2.5 py-1 rounded-xl border-2 flex flex-col items-center justify-center bg-[#121018] shadow-inner"
                          style={{ borderColor: tierCfg.color }}
                          title={`Tier ${card.tier} (${tierCfg.name}) - ${tierCfg.unlockRound}`}
                        >
                          <span className="font-serif font-black text-xs leading-none" style={{ color: tierCfg.color }}>
                            T{card.tier}
                          </span>
                          <span className="text-[8px] font-mono uppercase tracking-wider text-stone-400 mt-0.5">
                            {tierCfg.name}
                          </span>
                        </div>
                      </div>

                      {/* 2. Absolute Full Uncropped Artwork Window (1:1 Square Aspect Ratio) */}
                      <div className="relative w-full aspect-square bg-[#08070c] border-b border-stone-800/90 overflow-hidden flex items-center justify-center">
                        {isArtFailed ? (
                          <div
                            className={`w-full h-full flex flex-col items-center justify-center gap-2.5 bg-gradient-to-br ${thematicArt.backdropClass} relative p-5`}
                          >
                            <div className={`absolute inset-3 rounded-2xl border ${thematicArt.ringColor} pointer-events-none`} />
                            <span className="absolute top-11 right-5 text-xl opacity-50 pointer-events-none">{thematicArt.secondaryRune}</span>
                            <div
                              className={`w-20 h-20 rounded-2xl bg-black/50 border ${thematicArt.ringColor} flex items-center justify-center text-5xl shadow-2xl`}
                              style={{ boxShadow: `0 0 28px ${thematicArt.glowColor}` }}
                            >
                              {thematicArt.icon}
                            </div>
                            <span className={`px-3 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase tracking-widest border bg-black/55 text-white ${thematicArt.ringColor}`}>
                              {thematicArt.tagLabel}
                            </span>
                          </div>
                        ) : (
                          <>
                            {/* Subtle ambient backdrop */}
                            <img
                              key={`bg_${card.id}_${primaryArtId}`}
                              src={initialSrc}
                              alt=""
                              aria-hidden="true"
                              onError={(e) => {
                                if (!advanceCardArtFallback(e.currentTarget, artCandidates)) {
                                  e.currentTarget.style.display = 'none';
                                }
                              }}
                              className="absolute inset-0 w-full h-full object-cover blur-xl opacity-25 scale-110 pointer-events-none"
                            />

                            {/* Main 100% Uncropped Artwork */}
                            <img
                              key={`main_${card.id}_${primaryArtId}`}
                              src={initialSrc}
                              alt={displayName}
                              onError={handleImageError}
                              className="relative z-10 w-full h-full object-contain select-none transition-transform duration-300 group-hover:scale-[1.02]"
                              loading="lazy"
                            />
                          </>
                        )}

                        {/* Top-Left Special Tags (Arcanjo, Fugaz, Token, Mini-Pacote, Nível) */}
                        <div className="absolute top-2.5 left-2.5 z-20 flex flex-wrap gap-1 max-w-[75%] pointer-events-none">
                          {card.isArchangel && (
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-amber-500/95 text-stone-950 border border-yellow-200 shadow-lg">
                              🪽 ARCANJO
                            </span>
                          )}
                          {card.isFugaz && (
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-orange-600/95 text-white border border-yellow-300 shadow-lg">
                              ⚡ FUGAZ
                            </span>
                          )}
                          {card.isPack && (
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-purple-700/95 text-white border border-purple-300 shadow-lg">
                              📦 PACOTE 3 EM 1
                            </span>
                          )}
                          {card.isToken && (
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-sky-900/95 text-sky-200 border border-sky-400/50 shadow-lg">
                              🔹 TOKEN
                            </span>
                          )}
                          {isTestingArenaOnlyCard(card) && (
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-fuchsia-700/95 text-white border border-fuchsia-300/70 shadow-lg">
                              🧪 ARENA DE TESTES
                            </span>
                          )}
                        </div>

                        {/* Top-Right Zoom Hint Icon */}
                        <div className="absolute top-2.5 right-2.5 z-20 p-1.5 rounded-lg bg-black/75 border border-white/15 text-stone-300 group-hover:text-amber-300 group-hover:border-amber-400/60 transition-colors backdrop-blur-sm shadow-lg">
                          <Maximize2 size={14} />
                        </div>

                        {/* Bottom-Left Condition Pill Badge */}
                        {pillCfg && (
                          <div className="absolute bottom-2.5 left-2.5 z-20 pointer-events-none">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border shadow-lg ${pillCfg.bg} ${pillCfg.text} ${pillCfg.border}`}
                            >
                              {pillCfg.label}
                            </span>
                          </div>
                        )}

                        {/* Bottom-Right Level 1 / Level 2 Interactive Switcher for Tier 5 Legendaries */}
                        {hasLvl2 && (
                          <button
                            onClick={(e) => toggleCardLevel(e, card.id)}
                            className={`absolute bottom-2.5 right-2.5 z-20 px-2.5 py-1 rounded-lg text-[10px] font-mono font-black border shadow-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                              isLvl2Active
                                ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-stone-950 border-yellow-100 shadow-amber-500/40'
                                : 'bg-stone-900/95 text-amber-300 border-amber-500/60 hover:bg-stone-800'
                            }`}
                            title="Clique para alternar entre Nível 1 e Nível 2"
                          >
                            <Layers size={12} />
                            <span>{isLvl2Active ? '👑 NÍVEL 2 ATIVO' : '★ NÍVEL 1 (VER NV.2)'}</span>
                          </button>
                        )}
                      </div>

                      {/* 3. Complete Stats Bar & Class Passive Calculation */}
                      {combatStats ? (
                        <div className="bg-[#15131f] border-b border-stone-800 px-3 py-2">
                          {isStructure ? (
                            <div className="grid grid-cols-2 gap-2 text-center">
                              <div className="bg-emerald-950/40 border border-[#c99a5b]/35 rounded-lg py-1 px-2 flex items-center justify-between">
                                <span className="text-[10px] font-bold text-emerald-300 uppercase">❤️ Vida</span>
                                <span className="font-mono font-black tabular-nums text-sm text-emerald-100">
                                  {combatStats.hp}
                                  {combatStats.extraHp > 0 ? (
                                    <span
                                      className="text-[9px] text-emerald-400 ml-0.5"
                                      title={`Base ${card.hp} + ${combatStats.extraHp} Vida Extra de classe`}
                                    >
                                      *
                                    </span>
                                  ) : null}
                                </span>
                              </div>
                              <div className="bg-amber-950/40 border border-[#c99a5b]/35 rounded-lg py-1 px-2 flex items-center justify-between">
                                <span className="text-[10px] font-bold text-amber-300 uppercase">⚡ Poder</span>
                                <span className="font-mono font-black tabular-nums text-sm text-amber-200">{combatStats.power}</span>
                              </div>
                            </div>
                          ) : isCosmic ? (
                            <div className="grid grid-cols-2 gap-2 text-center">
                              <div className="bg-indigo-950/50 border border-indigo-500/30 rounded-lg py-1 px-2 flex items-center justify-between">
                                <span className="text-[10px] font-bold text-indigo-300 uppercase">🔮 Sapiência</span>
                                <span className="font-mono font-black text-sm text-indigo-100">{combatStats.hp}</span>
                              </div>
                              <div className="bg-amber-950/40 border border-amber-500/30 rounded-lg py-1 px-2 flex items-center justify-between">
                                <span className="text-[10px] font-bold text-amber-300 uppercase">⚡ Poder</span>
                                <span className="font-mono font-black text-sm text-amber-200">{combatStats.power}</span>
                              </div>
                            </div>
                          ) : (
                            <div className="grid grid-cols-3 gap-1.5 text-center">
                              <div className="bg-emerald-950/40 border border-emerald-500/25 rounded-lg py-1 px-1.5 flex flex-col items-center">
                                <span className="text-[9px] text-emerald-400 font-bold uppercase leading-none">❤️ Vida</span>
                                <span className="font-mono font-black tabular-nums text-xs text-emerald-200 mt-0.5">
                                  {isOSolLvl2 ? '∞' : combatStats.hp}
                                  {combatStats.extraHp > 0 ? (
                                    <span
                                      className="text-[9px] text-emerald-400 ml-0.5"
                                      title={`Base ${card.hp} + ${combatStats.extraHp} Vida Extra de classe`}
                                    >
                                      *
                                    </span>
                                  ) : null}
                                </span>
                              </div>
                              <div className="bg-rose-950/40 border border-rose-500/25 rounded-lg py-1 px-1.5 flex flex-col items-center">
                                <span className="text-[9px] text-rose-400 font-bold uppercase leading-none">⚔️ Ataque</span>
                                <span className="font-mono font-black tabular-nums text-xs text-rose-200 mt-0.5">
                                  {isOSolLvl2 ? '∞' : combatStats.atk}
                                </span>
                              </div>
                              <div className="bg-amber-950/40 border border-amber-500/25 rounded-lg py-1 px-1.5 flex flex-col items-center">
                                <span className="text-[9px] text-amber-400 font-bold uppercase leading-none">⚡ Poder</span>
                                <span className="font-mono font-black tabular-nums text-xs text-amber-200 mt-0.5">{isOSolLvl2 ? '∞' : combatStats.power}</span>
                              </div>
                            </div>
                          )}

                          {/* Effective Combat Summary Line */}
                          <div className="mt-1.5 pt-1.5 border-t border-stone-800/80 flex items-center justify-between text-[10px] font-mono tabular-nums text-stone-300">
                            {isStructure ? (
                              <>
                                <span className="text-[#e2be89]">🏛️ Slot Exclusivo · Suporte</span>
                                <span>
                                  ❤️ Vida:{' '}
                                  <strong className="text-emerald-300">{combatStats.effectiveLife}</strong>
                                </span>
                              </>
                            ) : (
                              <>
                                <span>
                                  💥 Dano Efetivo: <strong className="text-amber-300">{isOSolLvl2 ? '∞' : combatStats.effectiveDmg}</strong>
                                </span>
                                <span>
                                  {isCosmic ? '🔮 Sapiência:' : '❤️ Vida Total:'}{' '}
                                  <strong className={isCosmic ? 'text-indigo-300' : 'text-emerald-300'}>
                                    {isOSolLvl2 ? '∞ (IMORTAL)' : combatStats.effectiveLife}
                                  </strong>
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="bg-purple-950/30 border-b border-stone-800 px-3 py-2 flex items-center justify-between text-[11px]">
                          <span className="font-bold text-purple-300">
                            {card.speed === 'lenta' ? '⏳ Habilidade Lenta (Consome o turno)' : '🌪️ Habilidade Rápida (Ação livre no turno)'}
                          </span>
                          <span className="text-[10px] font-mono text-stone-400">{unlockRoundText}</span>
                        </div>
                      )}

                      {/* 4. Full Effect Details & Level-Up Requirement */}
                      <div className="p-3.5 flex-1 flex flex-col justify-between gap-2 bg-gradient-to-b from-[#12101a] to-[#0b0a10]">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-1 flex-wrap border-b border-stone-800/80 pb-1.5">
                            <span className="text-[10px] font-serif font-black uppercase tracking-wider text-amber-400">
                              {displayExclusive ? `★ ${displayExclusive}` : isSpell ? 'Efeito da Habilidade' : 'Efeito Único'}
                            </span>
                            <span className="text-[9px] font-mono text-stone-500">{unlockRoundText}</span>
                          </div>

                          <FormattedCardDescription
                            text={displayDesc}
                            variant="gallery"
                          />
                        </div>

                        {!card.isToken && !card.isSpecialSummon && (
                          <div className="pt-2 border-t border-stone-800/80 flex items-center justify-between">
                            {isCardUnlocked(card.id) ? (
                              <span className="text-[11px] font-mono font-bold text-emerald-400">
                                ✓ Desbloqueada na Coleção
                              </span>
                            ) : isEventExclusiveCard(card.id) ? (
                              <span className="text-[11px] font-mono font-bold text-fuchsia-300">
                                🔒 Exclusivo · Evento / Admin
                              </span>
                            ) : (
                              <span className="text-[11px] font-mono font-bold text-amber-300/90">
                                🔒 Disponível na Loja · {getCardUnlockCost(card.id)} 🪙
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal de Inspeção Completa com Zoom e Fórmula de Combate */}
      {inspectedInstance && (
        <CardModal
          card={inspectedInstance}
          onClose={() => setInspectedTemplate(null)}
        />
      )}
    </>
  );
};
