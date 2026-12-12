import type { CardInstance, ElementType, PlayerState } from '../types/game.ts';
import { hasCardClass } from './combat.ts';

export const FORJA_TEMPER_ROUNDS = 3;

export type ForjaClassOption =
  | 'Fogo'
  | 'Água'
  | 'Gelo'
  | 'Telúrico'
  | 'Elétrico'
  | 'Mágico'
  | 'Cósmico'
  | 'Divino'
  | 'Sombrio'
  | 'Neutro';

export type MythicWeaponShape =
  | 'blade'
  | 'trident'
  | 'halberd'
  | 'hammer'
  | 'spear'
  | 'staff'
  | 'orb'
  | 'greatsword'
  | 'scythe'
  | 'claymore';

export interface MythicWeaponStats {
  hp?: number;
  atk?: number;
  power?: number;
  shield?: number;
  sapience?: number;
}

export interface MythicWeaponSpec {
  id: string;
  name: string;
  element: ForjaClassOption;
  icon: string;
  secondaryRune: string;
  shape: MythicWeaponShape;
  accentHex: string;
  glowHex: string;
  ringHex: string;
  base: MythicWeaponStats;
  affinity: MythicWeaponStats;
  statSummaryBase: string;
  statSummaryAffinity: string;
  passiveTitle: string;
  passiveDescription: string;
}

export const FORJA_CLASS_ORDER: ForjaClassOption[] = [
  'Fogo',
  'Água',
  'Gelo',
  'Telúrico',
  'Elétrico',
  'Mágico',
  'Cósmico',
  'Divino',
  'Sombrio',
  'Neutro',
];

export const MYTHIC_WEAPON_BY_CLASS: Record<ForjaClassOption, MythicWeaponSpec> = {
  Fogo: {
    id: 'token_arma_fogo',
    name: 'Lâmina do Sol Ardente',
    element: 'Fogo',
    icon: '🔥',
    secondaryRune: '🗡️',
    shape: 'blade',
    accentHex: '#f97316',
    glowHex: '#fb923c',
    ringHex: '#fde047',
    base: { atk: 12, power: 10 },
    affinity: { atk: 15, power: 13 },
    statSummaryBase: '+12 Atk · +10 Poder',
    statSummaryAffinity: '+15 Atk · +13 Poder',
    passiveTitle: 'Chama Solar em Área',
    passiveDescription:
      'Ao atacar aplica QUEIMADURA (2r) no alvo e causa 30% do Poder como dano solar em área nos demais inimigos.',
  },
  Água: {
    id: 'token_arma_agua',
    name: 'Tridente da Maré Eterna',
    element: 'Água',
    icon: '💧',
    secondaryRune: '🔱',
    shape: 'trident',
    accentHex: '#0ea5e9',
    glowHex: '#38bdf8',
    ringHex: '#67e8f9',
    base: { hp: 15, power: 12 },
    affinity: { hp: 20, power: 15 },
    statSummaryBase: '+15 Vida Máx. · +12 Poder',
    statSummaryAffinity: '+20 Vida Máx. · +15 Poder',
    passiveTitle: 'Maré Inesgotável',
    passiveDescription: 'Concede REGENERAÇÃO permanente e ROUBO DE VIDA permanente ao portador.',
  },
  Gelo: {
    id: 'token_arma_gelo',
    name: 'Alabarda do Inverno Absoluto',
    element: 'Gelo',
    icon: '❄️',
    secondaryRune: '🪓',
    shape: 'halberd',
    accentHex: '#22d3ee',
    glowHex: '#67e8f9',
    ringHex: '#e0f2fe',
    base: { atk: 10, power: 10 },
    affinity: { atk: 13, power: 13 },
    statSummaryBase: '+10 Atk · +10 Poder · Barreira',
    statSummaryAffinity: '+13 Atk · +13 Poder · Barreira',
    passiveTitle: 'Gume Glacial',
    passiveDescription:
      'Concede BARREIRA ao equipar. Ao atacar aplica CONGELAR (1r) e causa +25% de dano contra alvos congelados.',
  },
  Telúrico: {
    id: 'token_arma_telurico',
    name: 'Martelo da Raiz Ancestral',
    element: 'Telúrico',
    icon: '🌿',
    secondaryRune: '🔨',
    shape: 'hammer',
    accentHex: '#10b981',
    glowHex: '#34d399',
    ringHex: '#a7f3d0',
    base: { hp: 20, power: 10, shield: 20 },
    affinity: { hp: 26, power: 13, shield: 26 },
    statSummaryBase: '+20 Vida · +10 Poder · 20 Escudo',
    statSummaryAffinity: '+26 Vida · +13 Poder · 26 Escudo',
    passiveTitle: 'Bastião da Terra',
    passiveDescription: 'Concede ESCUDO e TENACIDADE permanente (-35% dano recebido).',
  },
  Elétrico: {
    id: 'token_arma_eletrico',
    name: 'Lança do Trovão Vivo',
    element: 'Elétrico',
    icon: '⚡',
    secondaryRune: '🔱',
    shape: 'spear',
    accentHex: '#eab308',
    glowHex: '#fde047',
    ringHex: '#fef08a',
    base: { atk: 12, power: 10 },
    affinity: { atk: 15, power: 13 },
    statSummaryBase: '+12 Atk · +10 Poder',
    statSummaryAffinity: '+15 Atk · +13 Poder',
    passiveTitle: 'Descarga Dupla',
    passiveDescription:
      'Concede ATAQUE-DUPLO permanente; ao atacar aplica ELETRIFICADO (2r) no inimigo.',
  },
  Mágico: {
    id: 'token_arma_magico',
    name: 'Cajado do Éter Infinito',
    element: 'Mágico',
    icon: '✨',
    secondaryRune: '🪄',
    shape: 'staff',
    accentHex: '#a855f7',
    glowHex: '#c084fc',
    ringHex: '#e9d5ff',
    base: { power: 18 },
    affinity: { power: 23 },
    statSummaryBase: '+18 Poder · Compra 1 Carta',
    statSummaryAffinity: '+23 Poder · Compra 1 Carta',
    passiveTitle: 'Fluxo de Mana Mítico',
    passiveDescription:
      'Compra 1 carta ao equipar e reduz em -1 o custo de Mana das suas habilidades enquanto o portador estiver vivo em campo.',
  },
  Cósmico: {
    id: 'token_arma_cosmico',
    name: 'Orbe do Horizonte Estelar',
    element: 'Cósmico',
    icon: '🧬',
    secondaryRune: '🌌',
    shape: 'orb',
    accentHex: '#818cf8',
    glowHex: '#a5b4fc',
    ringHex: '#f0abfc',
    base: { hp: 16, power: 16, sapience: 16 },
    affinity: { hp: 20, power: 20, sapience: 20 },
    statSummaryBase: '+16 Vida/Sap. · +16 Poder',
    statSummaryAffinity: '+20 Vida/Sap. · +20 Poder',
    passiveTitle: 'Singularidade Crítica',
    passiveDescription: 'Concede CRÍTICO permanente (50% de chance de dano crítico +25% verdadeiro).',
  },
  Divino: {
    id: 'token_arma_divino',
    name: 'Espada da Aurora Sagrada',
    element: 'Divino',
    icon: '⚜️',
    secondaryRune: '⚔️',
    shape: 'greatsword',
    accentHex: '#f59e0b',
    glowHex: '#fcd34d',
    ringHex: '#fef3c7',
    base: { atk: 10, power: 10 },
    affinity: { atk: 13, power: 13 },
    statSummaryBase: '+10 Atk · +10 Poder',
    statSummaryAffinity: '+13 Atk · +13 Poder',
    passiveTitle: 'Égide da Ressurreição',
    passiveDescription: 'Concede IMUNIDADE por 2 rodadas e RESSURREIÇÃO permanente (até consumir).',
  },
  Sombrio: {
    id: 'token_arma_sombrio',
    name: 'Foice do Eclipse Profano',
    element: 'Sombrio',
    icon: '🌑',
    secondaryRune: '⚰️',
    shape: 'scythe',
    accentHex: '#be123c',
    glowHex: '#f43f5e',
    ringHex: '#c084fc',
    base: { atk: 12, power: 12 },
    affinity: { atk: 15, power: 15 },
    statSummaryBase: '+12 Atk · +12 Poder',
    statSummaryAffinity: '+15 Atk · +15 Poder',
    passiveTitle: 'Lâmina Maldita',
    passiveDescription:
      'Concede FURTIVIDADE ao equipar; ao atacar aplica CORROSÃO (2r) e SANGRAMENTO (2r).',
  },
  Neutro: {
    id: 'token_arma_neutro',
    name: 'Montante do Campeão Real',
    element: 'Neutro',
    icon: '🧭',
    secondaryRune: '⚔️',
    shape: 'claymore',
    accentHex: '#d4a359',
    glowHex: '#fbbf24',
    ringHex: '#e7e5e4',
    base: { hp: 10, atk: 10, power: 10 },
    affinity: { hp: 13, atk: 13, power: 13 },
    statSummaryBase: '+10 Vida · +10 Atk · +10 Poder',
    statSummaryAffinity: '+13 Vida · +13 Atk · +13 Poder',
    passiveTitle: 'Soberania do Duelo',
    passiveDescription: 'Concede BRAVURA permanente e ENFRENTAR permanente ao portador.',
  },
};

export const MYTHIC_WEAPON_BY_ID: Record<string, MythicWeaponSpec> = Object.values(
  MYTHIC_WEAPON_BY_CLASS
).reduce<Record<string, MythicWeaponSpec>>((acc, spec) => {
  acc[spec.id] = spec;
  return acc;
}, {});

export function isForjaPrimordialCard(card?: Partial<CardInstance> | null): boolean {
  if (!card) return false;
  if (card.templateId === 'n_forja_primordial') return true;
  const lower = (card.name || '').trim().toLowerCase();
  return lower.includes('forja primordial');
}

export function isMythicWeaponCard(
  card?: { templateId?: string; id?: string; name?: string } | null
): boolean {
  if (!card) return false;
  const tid = (card.templateId || card.id || '').toLowerCase();
  return Boolean(MYTHIC_WEAPON_BY_ID[tid]);
}

export function getMythicWeaponSpecByClass(el?: ElementType | null): MythicWeaponSpec | undefined {
  if (!el) return undefined;
  const normalized = el === 'Terra' ? 'Telúrico' : el;
  return MYTHIC_WEAPON_BY_CLASS[normalized as ForjaClassOption];
}

export function getMythicWeaponSpecById(id?: string | null): MythicWeaponSpec | undefined {
  if (!id) return undefined;
  return MYTHIC_WEAPON_BY_ID[id.toLowerCase()];
}

export function normalizeToForjaClass(el?: ElementType | null): ForjaClassOption | undefined {
  if (!el || el === 'Nenhum') return undefined;
  const normalized = el === 'Terra' ? 'Telúrico' : el;
  return FORJA_CLASS_ORDER.includes(normalized as ForjaClassOption)
    ? (normalized as ForjaClassOption)
    : undefined;
}

/**
 * Smart AI class picker for Forja Primordial:
 * Prefers the class of its strongest living unequipped unit on board,
 * falling back to the most frequent unit class in hand, or 'Fogo' / 'Neutro'.
 */
export function pickAiForjaClass(owner: Pick<PlayerState, 'board' | 'hand'>): ForjaClassOption {
  const livingUnits = owner.board.filter((u) => u.type === 'unit' && u.hp > 0);
  const unequippedUnits = livingUnits.filter((u) => !u.mythicWeaponId);
  const candidates = unequippedUnits.length > 0 ? unequippedUnits : livingUnits;

  if (candidates.length > 0) {
    const sorted = [...candidates].sort(
      (a, b) => b.tier * 20 + b.atk + b.power + b.hp - (a.tier * 20 + a.atk + a.power + a.hp)
    );
    for (const unit of sorted) {
      const cls = normalizeToForjaClass(unit.element);
      if (cls) return cls;
    }
  }

  const handCounts: Partial<Record<ForjaClassOption, number>> = {};
  for (const c of owner.hand) {
    if (c.type !== 'unit') continue;
    const cls = normalizeToForjaClass(c.element);
    if (cls) {
      handCounts[cls] = (handCounts[cls] || 0) + 1;
    }
  }
  let bestCls: ForjaClassOption | undefined;
  let bestCount = 0;
  for (const [cls, count] of Object.entries(handCounts) as [ForjaClassOption, number][]) {
    if (count > bestCount) {
      bestCount = count;
      bestCls = cls;
    }
  }
  return bestCls || 'Neutro';
}

export function unitHasWeaponAffinity(unit: CardInstance, spec: MythicWeaponSpec): boolean {
  return hasCardClass(unit, spec.element);
}
