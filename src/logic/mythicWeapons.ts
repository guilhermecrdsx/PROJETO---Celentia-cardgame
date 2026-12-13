import type { CardInstance, ConditionEffect, ElementType, PlayerState } from '../types/game.ts';
import { hasCardClass } from './combat.ts';

export const FORJA_TEMPER_ROUNDS = 3;
export const FORJA_MAX_WEAPONS_PER_MATCH = 3;

export const MYTHIC_NEUTRO_COMBAT_EFFECTS: ConditionEffect[] = [
  'bravura',
  'enfrentar',
  'furtividade',
  'etereo',
  'critico',
  'roubo_de_vida',
  'ataque_duplo',
  'berserker',
];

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
    affinity: { hp: 26, power: 13, shield: 25 },
    statSummaryBase: '+20 Vida · +10 Poder · 20 Escudo (+10/r)',
    statSummaryAffinity: '+26 Vida · +13 Poder · 25 Escudo (+12/r)',
    passiveTitle: 'Bastião da Raiz',
    passiveDescription:
      'Concede TENACIDADE por 4 rodadas e ESCUDO renovável: 20 inicial (+10 por rodada; Afinidade: 25 inicial e +12/rodada).',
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
    passiveTitle: 'Barreira Estelar & Revelação',
    passiveDescription:
      'Concede BARREIRA renovável a cada 2 rodadas e ativa REVELAR na primeira vez que a arma é entregue.',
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
    passiveTitle: 'Égide Imortal',
    passiveDescription:
      'Concede IMUNIDADE permanente e RESSURREIÇÃO que se renova automaticamente a cada 3 rodadas.',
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
    passiveTitle: 'Fúria do Eclipse',
    passiveDescription:
      'Concede CRÍTICO e BERSERKER ao equipar; ao atacar aplica CORROSÃO (2r) e SANGRAMENTO (2r).',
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
    base: { hp: 15, atk: 15, power: 15 },
    affinity: { hp: 20, atk: 20, power: 20 },
    statSummaryBase: '+15 Vida · +15 Atk · +15 Poder',
    statSummaryAffinity: '+20 Vida · +20 Atk · +20 Poder',
    passiveTitle: 'Arsenais de Guerra (Todos os Efeitos de Combate)',
    passiveDescription:
      'Concede todos os Efeitos de Combate (Bravura, Enfrentar, Furtividade, Etéreo, Crítico, Roubo de Vida, Ataque-Duplo e Berserker) por 1 rodada; renova-se a cada 4 rodadas.',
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
 * Rolls 3 distinct random classes (no repeats) for Forja Primordial for the entire match.
 */
export function rollThreeRandomForjaClasses(exclude?: ElementType[]): ForjaClassOption[] {
  const excludedSet = new Set((exclude || []).map((e) => (e === 'Terra' ? 'Telúrico' : e)));
  const pool = FORJA_CLASS_ORDER.filter((cls) => !excludedSet.has(cls));
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  return pool.slice(0, FORJA_MAX_WEAPONS_PER_MATCH);
}

/**
 * Ensures the player has a 3-class randomized match pool (no repeats) and returns remaining unforged options.
 */
export function ensureForjaMatchPool(
  planned?: ElementType[],
  forged?: ElementType[]
): { planned: ForjaClassOption[]; remaining: ForjaClassOption[] } {
  const forgedList = (forged || [])
    .map((c) => normalizeToForjaClass(c))
    .filter((c): c is ForjaClassOption => Boolean(c));
  const forgedSet = new Set<ForjaClassOption>(forgedList);

  let queue: ForjaClassOption[] = (planned || [])
    .map((c) => normalizeToForjaClass(c))
    .filter((c): c is ForjaClassOption => Boolean(c));

  if (queue.length < FORJA_MAX_WEAPONS_PER_MATCH) {
    const extras = rollThreeRandomForjaClasses([...queue, ...forgedList]);
    queue = [...queue, ...extras].slice(0, FORJA_MAX_WEAPONS_PER_MATCH);
  }

  if (forgedSet.size >= FORJA_MAX_WEAPONS_PER_MATCH) {
    return { planned: queue, remaining: [] };
  }

  const remaining = queue.filter((cls) => !forgedSet.has(cls));
  return { planned: queue, remaining };
}

/**
 * Picks the next unforged class from the player's 3-class match queue (or rolls one if not yet initialized).
 */
export function getNextForjaClassForMatch(
  planned?: ElementType[],
  forged?: ElementType[]
): { planned: ForjaClassOption[]; nextClass: ForjaClassOption | undefined } {
  const { planned: queue, remaining } = ensureForjaMatchPool(planned, forged);
  return { planned: queue, nextClass: remaining[0] };
}

/**
 * Smart AI class picker restricted to the remaining randomized pool options.
 */
export function pickAiForjaClassFromPool(
  owner: Pick<PlayerState, 'board' | 'hand'>,
  pool: ForjaClassOption[]
): ForjaClassOption {
  if (pool.length <= 1) return pool[0] || 'Neutro';
  const poolSet = new Set<ForjaClassOption>(pool);
  const livingUnits = owner.board.filter((u) => u.type === 'unit' && u.hp > 0);
  const unequippedUnits = livingUnits.filter((u) => !u.mythicWeaponId);
  const candidates = unequippedUnits.length > 0 ? unequippedUnits : livingUnits;

  if (candidates.length > 0) {
    const sorted = [...candidates].sort(
      (a, b) => b.tier * 20 + b.atk + b.power + b.hp - (a.tier * 20 + a.atk + a.power + a.hp)
    );
    for (const unit of sorted) {
      const cls = normalizeToForjaClass(unit.element);
      if (cls && poolSet.has(cls)) return cls;
    }
  }

  const handUnits = owner.hand.filter((c) => c.type === 'unit');
  if (handUnits.length > 0) {
    const topHand = [...handUnits].sort((a, b) => b.tier - a.tier);
    for (const unit of topHand) {
      const cls = normalizeToForjaClass(unit.element);
      if (cls && poolSet.has(cls)) return cls;
    }
  }

  return pool[0];
}

/**
 * Smart AI class picker (kept as fallback helper).
 */
export function pickAiForjaClass(owner: Pick<PlayerState, 'board' | 'hand'>): ForjaClassOption {
  return pickAiForjaClassFromPool(owner, FORJA_CLASS_ORDER);
}

export function unitHasWeaponAffinity(unit: CardInstance, spec: MythicWeaponSpec): boolean {
  return hasCardClass(unit, spec.element);
}
