import type { CardInstance, CardType, PlayerState, TierType } from '../types/game.ts';
import { buildDeckFromTemplateIds, dealInitialHand } from './deckFactory.ts';

/**
 * Legacy 10-Fractal Dev Lab switch (kept disabled; the permanent 3 Main + 2 Reserve
 * Skill Mana Fractals system below is active across all game modes).
 */
export const ENABLE_MANA_SYSTEM_EXPERIMENT = false;
export const ALLOW_MANA_LAB_IN_PRODUCTION = false;

export function isManaLabFeatureEnabled(): boolean {
  return false;
}

/**
 * Permanent Skill Mana Fractals System (Skills ONLY; Units remain governed by Summon Limit + Tier Unlock).
 *
 * Progression by Round:
 * - Round 1–2: 1 Main Fractal,  0 Reserve slots (1 total) — refills full every round.
 * - Round 3–4: 2 Main Fractals, 1 Reserve slot  (3 total) — unused Main overflows into Reserve.
 * - Round 5–6: 3 Main Fractals, 2 Reserve slots (5 total) — unlocks Tier 3 & 2nd Reserve slot.
 * - Round 7+:  4 Main Fractals, 2 Reserve slots (6 total) — max base ceiling (4 Main + 2 Reserve).
 *
 * Future card effects that grant additional Mana Fractals ALWAYS expand the Main limit (`bonusMaxMana`).
 */
export const INITIAL_MANA_FRACTALS = 1;
export const BASE_MAX_MAIN_MANA = 4;
export const MAX_MANA_FRACTALS = 4;
export const MAX_SKILL_MANA = 2; // Max base Reserve slots (0 in R1-2, 1 in R3-4, 2 in R5+)
export const MAX_EXPANDED_RESERVE_MANA = 10; // Full 360° circle around Nexus button = 10 Reserve bars
export const MAX_TOTAL_SKILL_MANA = BASE_MAX_MAIN_MANA + MAX_SKILL_MANA; // 6 base ceiling

/**
 * Skill Mana cost table by Tier:
 * Tier 1 = 1 | Tier 2 = 2 | Tier 3 = 3 | Tier 4 = 4 | Tier 5 = 5
 */
export const TIER_MANA_COST: Record<TierType, number> = {
  1: 1,
  2: 2,
  3: 3,
  4: 4,
  5: 5,
  6: 5,
};

/**
 * Token-exclusive skills created solely by unit abilities.
 * Always cost 1 Mana Fractal regardless of their printed Tier.
 */
export const TOKEN_ONLY_SKILL_IDS: ReadonlySet<string> = new Set([
  'g_rochedo',
  'token_flecha_eletrica',
  'token_fagulha_estelar',
  'token_centelha',
  'token_filho_da_luz',
  'token_drenar_eter',
]);

export function isArbitroCosmosCard(card?: Partial<CardInstance> | null): boolean {
  if (!card) return false;
  if (card.templateId === 'g_arbitro_cosmos') return true;
  const lower = (card.name || '').toLowerCase();
  return lower.includes('árbitro do cósmos') || lower.includes('arbitro do cosmos');
}

export function isNakarCard(card?: Partial<CardInstance> | null): boolean {
  if (!card) return false;
  if (card.templateId === 'm_nakar') return true;
  return (card.name || '').trim().toLowerCase() === 'nakar';
}

/**
 * Counts dynamic Reserve/Recarga Mana cap bonus (+1 each) from living, unsilenced Nakar units on board.
 */
export function getNakarReserveBonusFromBoard(board?: CardInstance[] | null): number {
  if (!board || board.length === 0) return 0;
  return board.filter(
    (u) => u && u.type === 'unit' && u.hp > 0 && u.silencedRounds === 0 && isNakarCard(u)
  ).length;
}

/**
 * Total effective Reserve Mana bonus combining permanent bonuses (e.g., Árbitro +2)
 * and dynamic board presence bonuses (e.g., Nakar +1 while on board).
 */
export function getEffectiveBonusMaxReserve(
  player?: Pick<PlayerState, 'bonusMaxReserve'> & { board?: CardInstance[] }
): number {
  if (!player) return 0;
  return Math.max(0, Math.floor(player.bonusMaxReserve ?? 0)) + getNakarReserveBonusFromBoard(player.board);
}

/**
 * Counts active Mana cost reduction from living, unsilenced Árbitro do Cósmos units
 * and living, unsilenced units wielding Cajado do Éter Infinito (token_arma_magico) on the player's board.
 * Each aura reduces skill mana costs by -1 (minimum 0).
 */
export function getManaCostReductionFromBoard(board?: CardInstance[] | null): number {
  if (!board || board.length === 0) return 0;
  let reduction = 0;
  for (const u of board) {
    if (!u || u.type !== 'unit' || u.hp <= 0 || u.silencedRounds > 0) continue;
    if (isArbitroCosmosCard(u)) reduction += 1;
    if (u.mythicWeaponId === 'token_arma_magico') reduction += 1;
  }
  return reduction;
}

export interface SkillManaCardLike {
  type: CardType;
  tier: TierType;
  templateId?: string;
  id?: string;
  isGeneratedCard?: boolean;
  isToken?: boolean;
}

export function isMythicWeaponSkill(card?: Partial<SkillManaCardLike> | null): boolean {
  if (!card) return false;
  const tplId = (card.templateId || card.id || '').toLowerCase();
  return tplId.startsWith('token_arma_');
}

export function isGeneratedUnitSkill(card?: Partial<SkillManaCardLike> | null): boolean {
  if (!card) return false;
  if (card.type && card.type !== 'skill') return false;
  const tplId = (card.templateId || card.id || '').toLowerCase();
  return Boolean(card.isGeneratedCard || card.isToken || TOKEN_ONLY_SKILL_IDS.has(tplId));
}

/**
 * Returns the Mana Fractal cost for a Skill card (or by Tier fallback).
 * - Unit cards always cost 0 Mana.
 * - Mythic Weapons forged by Forja Primordial (token_arma_*) always cost 0 Mana.
 * - Skills generated by units (Rochedo, Labareda Solar, Letargia Lunar fugaz, Flecha Elétrica, Drenar Éter, etc.) cost 1 Mana base.
 * - Standard Skill cards cost equal to their Tier (T1=1 .. T5=5).
 * - Optional `costReduction` (e.g., Árbitro do Cósmos or Cajado do Éter Infinito -1 aura) lowers cost down to a minimum of 0.
 */
export function getSkillManaCost(card: SkillManaCardLike, costReduction: number = 0): number {
  if (card.type !== 'skill') return 0;
  if (isMythicWeaponSkill(card)) return 0;
  const baseCost = isGeneratedUnitSkill(card)
    ? 1
    : (TIER_MANA_COST[card.tier] ?? Math.min(5, Math.max(1, card.tier)));
  const safeReduction = Math.max(0, Math.floor(costReduction || 0));
  return Math.max(0, baseCost - safeReduction);
}

/**
 * Tier-based Skill Mana cost helper (T1=1 .. T5=5) with optional cost reduction (floor 0).
 */
export function getCardManaCost(
  tier: TierType,
  card?: Partial<SkillManaCardLike>,
  costReduction: number = 0
): number {
  if (card && card.type !== 'skill') return 0;
  if (card && isMythicWeaponSkill(card)) return 0;
  const baseCost =
    card && isGeneratedUnitSkill(card)
      ? 1
      : (TIER_MANA_COST[tier] ?? Math.min(5, Math.max(1, tier)));
  const safeReduction = Math.max(0, Math.floor(costReduction || 0));
  return Math.max(0, baseCost - safeReduction);
}

/**
 * Base Main Fractals unlocked by round (before future card `bonusMaxMana` bonuses):
 * - Rounds 1–2 -> 1 Main
 * - Rounds 3–4 -> 2 Main
 * - Rounds 5–6 -> 3 Main
 * - Rounds 7+  -> 4 Main
 */
export function getBaseMainManaForRound(round: number): number {
  const safeRound = Math.max(1, Math.floor(round || 1));
  if (safeRound >= 7) return 4;
  if (safeRound >= 5) return 3;
  if (safeRound >= 3) return 2;
  return 1;
}

/**
 * Reserve Fractal slots unlocked by round + permanent bonus slots (e.g., Árbitro do Cósmos +2):
 * - Rounds 1–2 -> 0 Base Reserve slots
 * - Rounds 3–4 -> 1 Base Reserve slot
 * - Rounds 5+  -> 2 Base Reserve slots
 */
export function getMaxReserveManaForRound(round: number, bonusMaxReserve: number = 0): number {
  const safeRound = Math.max(1, Math.floor(round || 1));
  const baseReserve = safeRound >= 5 ? 2 : safeRound >= 3 ? 1 : 0;
  return Math.min(MAX_EXPANDED_RESERVE_MANA, baseReserve + Math.max(0, Math.floor(bonusMaxReserve || 0)));
}

/**
 * Effective caps for a given round + permanent Main/Reserve bonuses (`bonusMaxMana`, `bonusMaxReserve`).
 */
export function getSkillManaCapsForRound(
  round: number,
  bonusMaxMana: number = 0,
  bonusMaxReserve: number = 0
): {
  baseMain: number;
  maxMain: number;
  maxReserve: number;
  totalCeiling: number;
} {
  const safeBonus = Math.max(0, Math.floor(bonusMaxMana || 0));
  const safeReserveBonus = Math.max(0, Math.floor(bonusMaxReserve || 0));
  const baseMain = getBaseMainManaForRound(round);
  const maxMain = baseMain + safeBonus;
  const maxReserve = getMaxReserveManaForRound(round, safeReserveBonus);
  return {
    baseMain,
    maxMain,
    maxReserve,
    totalCeiling: maxMain + maxReserve,
  };
}

export function getMaxManaForRound(round: number, bonusMaxMana: number = 0): number {
  return getSkillManaCapsForRound(round, bonusMaxMana).maxMain;
}

export function getNextRoundMaxMana(currentMaxMana?: number): number {
  const base =
    typeof currentMaxMana === 'number' && Number.isFinite(currentMaxMana)
      ? currentMaxMana
      : INITIAL_MANA_FRACTALS;
  return Math.max(INITIAL_MANA_FRACTALS, base + 1);
}

/**
 * Utility for cards/effects that increase Main Mana Fractals:
 * Expands the Main Fractal limit (`bonusMaxMana`) and refills the gained fractals immediately.
 */
export function grantBonusMainMana(
  player: Pick<PlayerState, 'mana' | 'maxMana' | 'bonusMaxMana'>,
  round: number,
  amount: number = 1
): {
  mana: number;
  maxMana: number;
  bonusMaxMana: number;
} {
  const delta = Math.max(1, Math.floor(amount));
  const nextBonus = Math.max(0, Math.floor(player.bonusMaxMana ?? 0)) + delta;
  const { maxMain } = getSkillManaCapsForRound(round, nextBonus);
  const prevMain = Math.max(0, Math.floor(typeof player.mana === 'number' ? player.mana : INITIAL_MANA_FRACTALS));
  return {
    mana: Math.min(maxMain, prevMain + delta),
    maxMana: maxMain,
    bonusMaxMana: nextBonus,
  };
}

/**
 * Utility for cards/effects like Árbitro do Cósmos that grant extra Reserve/Recarga Mana:
 * Permanently expands the Reserve cap (`bonusMaxReserve`) by `amount` AND immediately fills `amount` Reserve fractals.
 */
export function grantBonusReserveMana(
  player: Pick<PlayerState, 'skillMana' | 'bonusMaxReserve'>,
  round: number,
  amount: number = 2
): {
  skillMana: number;
  maxReserve: number;
  bonusMaxReserve: number;
} {
  const delta = Math.max(1, Math.floor(amount));
  const baseReserve = getMaxReserveManaForRound(round, 0);
  const maxAllowedBonus = Math.max(0, MAX_EXPANDED_RESERVE_MANA - baseReserve);
  const nextBonusReserve = Math.min(
    maxAllowedBonus,
    Math.max(0, Math.floor(player.bonusMaxReserve ?? 0)) + delta
  );
  const maxReserve = getMaxReserveManaForRound(round, nextBonusReserve);
  const prevReserve = Math.max(0, Math.floor(typeof player.skillMana === 'number' ? player.skillMana : 0));
  return {
    skillMana: Math.min(maxReserve, prevReserve + delta),
    maxReserve,
    bonusMaxReserve: nextBonusReserve,
  };
}

/**
 * Drenar Éter helper: drains up to `amount` Mana Fractals from enemy (Main + Reserve/Recarga included)
 * and adds the drained fractals to caster's Mana bar (Main + Reserve/Recarga included, up to caps).
 */
export function drainEnemyManaFractals(
  caster: Pick<PlayerState, 'mana' | 'maxMana' | 'skillMana' | 'bonusMaxMana' | 'bonusMaxReserve'> & {
    board?: CardInstance[];
  },
  enemy: Pick<PlayerState, 'mana' | 'skillMana'>,
  round: number,
  amount: number = 2
): {
  drainedTotal: number;
  drainedFromEnemyMain: number;
  drainedFromEnemyReserve: number;
  addedToCasterMain: number;
  addedToCasterReserve: number;
  nextCasterMana: number;
  nextCasterSkillMana: number;
  nextEnemyMana: number;
  nextEnemySkillMana: number;
} {
  const targetDrain = Math.max(0, Math.floor(amount));
  const enemyMain = Math.max(0, Math.floor(typeof enemy.mana === 'number' ? enemy.mana : 0));
  const enemyReserve = Math.max(0, Math.floor(typeof enemy.skillMana === 'number' ? enemy.skillMana : 0));

  // Drain Main first, then Reserve (Recarga) so up to 2 fractals across both bars are siphoned
  const drainedFromEnemyMain = Math.min(enemyMain, targetDrain);
  const remainingDrain = targetDrain - drainedFromEnemyMain;
  const drainedFromEnemyReserve = Math.min(enemyReserve, remainingDrain);
  const drainedTotal = drainedFromEnemyMain + drainedFromEnemyReserve;

  const casterCaps = getSkillManaCapsForRound(
    round,
    caster.bonusMaxMana ?? 0,
    getEffectiveBonusMaxReserve(caster)
  );
  const effectiveCasterMaxMain = Math.max(
    casterCaps.maxMain,
    Math.floor(typeof caster.maxMana === 'number' ? caster.maxMana : casterCaps.maxMain)
  );
  const casterMain = Math.max(0, Math.floor(typeof caster.mana === 'number' ? caster.mana : 0));
  const casterReserve = Math.max(0, Math.floor(typeof caster.skillMana === 'number' ? caster.skillMana : 0));

  const mainRoom = Math.max(0, effectiveCasterMaxMain - casterMain);
  const addedToCasterMain = Math.min(mainRoom, drainedTotal);
  const overflowAfterMain = drainedTotal - addedToCasterMain;
  const reserveRoom = Math.max(0, casterCaps.maxReserve - casterReserve);
  const addedToCasterReserve = Math.min(reserveRoom, overflowAfterMain);

  return {
    drainedTotal,
    drainedFromEnemyMain,
    drainedFromEnemyReserve,
    addedToCasterMain,
    addedToCasterReserve,
    nextCasterMana: casterMain + addedToCasterMain,
    nextCasterSkillMana: casterReserve + addedToCasterReserve,
    nextEnemyMana: enemyMain - drainedFromEnemyMain,
    nextEnemySkillMana: enemyReserve - drainedFromEnemyReserve,
  };
}

export interface ManaSpendBreakdown {
  canAfford: boolean;
  cost: number;
  spendFromSkill: number;
  spendFromMain: number;
  deficit: number;
  blockedByUnitSkillRule: boolean;
}

/**
 * Computes exact spend breakdown between Reserve Fractals (`skillMana`) and Main Fractals (`mana`):
 * - Unit cards cost 0 Mana (always affordable wrt Mana; governed by Summon Limit + Tier Unlock).
 * - Skill cards spend Reserve Fractals FIRST, then Main Fractals.
 * - Optional `costReduction` (e.g., Árbitro do Cósmos -1) reduces cost down to 0.
 */
export function computeManaSpendBreakdown(
  player: Pick<PlayerState, 'mana' | 'skillMana'>,
  tier: TierType,
  cardType: CardType,
  card?: Partial<SkillManaCardLike>,
  costReduction: number = 0
): ManaSpendBreakdown {
  if (cardType !== 'skill') {
    return {
      canAfford: true,
      cost: 0,
      spendFromSkill: 0,
      spendFromMain: 0,
      deficit: 0,
      blockedByUnitSkillRule: false,
    };
  }

  const cost = getCardManaCost(tier, { ...card, type: 'skill', tier }, costReduction);
  const mainMana = Math.max(0, Math.floor(typeof player.mana === 'number' ? player.mana : 0));
  const reserveMana = Math.max(0, Math.floor(typeof player.skillMana === 'number' ? player.skillMana : 0));

  const totalAvailable = mainMana + reserveMana;
  const canAfford = totalAvailable >= cost;
  if (!canAfford) {
    return {
      canAfford: false,
      cost,
      spendFromSkill: 0,
      spendFromMain: 0,
      deficit: cost - totalAvailable,
      blockedByUnitSkillRule: false,
    };
  }

  const spendFromSkill = Math.min(reserveMana, cost);
  const spendFromMain = cost - spendFromSkill;
  return {
    canAfford: true,
    cost,
    spendFromSkill,
    spendFromMain,
    deficit: 0,
    blockedByUnitSkillRule: false,
  };
}

export function canAffordManaCost(
  player: Pick<PlayerState, 'mana' | 'skillMana'>,
  tier: TierType,
  cardType: CardType,
  enforceMana: boolean = true,
  card?: Partial<SkillManaCardLike>,
  costReduction: number = 0
): boolean {
  if (!enforceMana || cardType !== 'skill') return true;
  return computeManaSpendBreakdown(player, tier, cardType, card, costReduction).canAfford;
}

export function deductCardManaCost(
  player: Pick<PlayerState, 'mana' | 'skillMana'>,
  tier: TierType,
  cardType: CardType,
  card?: Partial<SkillManaCardLike>,
  costReduction: number = 0
): {
  mana: number;
  skillMana: number;
  spendFromSkill: number;
  spendFromMain: number;
  cost: number;
} {
  const currentMain = Math.max(0, Math.floor(typeof player.mana === 'number' ? player.mana : 0));
  const currentSkill = Math.max(0, Math.floor(typeof player.skillMana === 'number' ? player.skillMana : 0));
  const breakdown = computeManaSpendBreakdown(player, tier, cardType, card, costReduction);
  return {
    mana: Math.max(0, currentMain - breakdown.spendFromMain),
    skillMana: Math.max(0, currentSkill - breakdown.spendFromSkill),
    spendFromSkill: breakdown.spendFromSkill,
    spendFromMain: breakdown.spendFromMain,
    cost: breakdown.cost,
  };
}

/**
 * Round transition for Skill Mana Fractals:
 * 1. Compute the new round's caps (respecting both `bonusMaxMana` and `bonusMaxReserve`).
 * 2. Any unused Main Fractals from the ending round overflow into Reserve up to `nextMaxReserve`.
 * 3. Main Fractals recharge to full (`nextMaxMain`).
 */
export function computeNextRoundManaState(
  player: Pick<PlayerState, 'mana' | 'maxMana' | 'skillMana' | 'bonusMaxMana' | 'bonusMaxReserve'> & {
    board?: CardInstance[];
  },
  nextRound: number = 1
): {
  mana: number;
  maxMana: number;
  skillMana: number;
  maxReserve: number;
  transferredToSkill: number;
  unlockedNewMain: boolean;
  unlockedNewReserve: boolean;
} {
  const prevMain = Math.max(0, Math.floor(typeof player.mana === 'number' ? player.mana : 0));
  const prevMaxMain = Math.max(1, Math.floor(typeof player.maxMana === 'number' ? player.maxMana : INITIAL_MANA_FRACTALS));
  const prevReserve = Math.max(0, Math.floor(typeof player.skillMana === 'number' ? player.skillMana : 0));
  const bonusMaxMana = Math.max(0, Math.floor(player.bonusMaxMana ?? 0));
  const bonusMaxReserve = getEffectiveBonusMaxReserve(player);

  const prevMaxReserve = getMaxReserveManaForRound(Math.max(1, nextRound - 1), bonusMaxReserve);
  const { maxMain: nextMaxMain, maxReserve: nextMaxReserve } = getSkillManaCapsForRound(
    nextRound,
    bonusMaxMana,
    bonusMaxReserve
  );

  const nextSkillMana = Math.min(nextMaxReserve, prevReserve + prevMain);
  const transferredToSkill = Math.max(0, nextSkillMana - prevReserve);

  return {
    mana: nextMaxMain,
    maxMana: nextMaxMain,
    skillMana: nextSkillMana,
    maxReserve: nextMaxReserve,
    transferredToSkill,
    unlockedNewMain: nextMaxMain > prevMaxMain,
    unlockedNewReserve: nextMaxReserve > prevMaxReserve,
  };
}

/**
 * Legacy curated pool helpers preserved for reference/backwards compatibility.
 */
export const CURATED_MANA_POOL_BY_TIER: Record<TierType, string[]> = {
  1: ['g_hugo', 'g_glauco', 'm_celia', 'm_vilma', 'm_fanx', 'n_cristalys', 'g_uhr', 'g_enganar'],
  2: ['m_kore', 'm_felicia', 'g_comandante_virtus', 'g_sebastian', 'g_lucent', 'm_moira', 'g_desafio_real', 'm_voto_caidos'],
  3: ['m_crizelia', 'g_bronx', 'g_lilia', 'g_aurora', 'm_inariel', 'm_umael', 'g_voto_do_silencio', 'g_subjugar'],
  4: ['m_juci', 'g_bor', 'g_rainha_liz', 'm_cavaleiro_sem_nome', 'm_krust', 'g_soberania', 'm_grao_mestre'],
  5: ['g_barao_well', 'm_licia', 'm_titano', 'n_saniel', 'g_lunario', 'g_concessao_divina', 'n_escolhido_das_estrelas', 'n_veto_do_indomito'],
  6: [],
};

export const CURATED_MANA_CARD_IDS: string[] = [
  ...CURATED_MANA_POOL_BY_TIER[1],
  ...CURATED_MANA_POOL_BY_TIER[2],
  ...CURATED_MANA_POOL_BY_TIER[3],
  ...CURATED_MANA_POOL_BY_TIER[4],
  ...CURATED_MANA_POOL_BY_TIER[5],
];

export const CURATED_MANA_CARD_ID_SET: ReadonlySet<string> = new Set(CURATED_MANA_CARD_IDS);

export const MANA_TEST_PLAYER_DECK_IDS: string[] = [
  'g_hugo', 'g_glauco', 'm_vilma', 'n_cristalys', 'g_enganar',
  'm_kore', 'g_comandante_virtus', 'g_sebastian', 'g_desafio_real',
  'm_crizelia', 'g_bronx', 'g_aurora', 'g_voto_do_silencio',
  'm_juci', 'g_bor', 'g_soberania',
  'n_saniel', 'g_barao_well', 'm_titano', 'n_veto_do_indomito',
];

export const MANA_TEST_AI_DECK_IDS: string[] = [
  'm_celia', 'm_fanx', 'g_uhr', 'g_hugo', 'g_enganar',
  'm_felicia', 'g_lucent', 'm_moira', 'm_voto_caidos',
  'g_lilia', 'm_inariel', 'm_umael', 'g_subjugar',
  'g_rainha_liz', 'm_cavaleiro_sem_nome', 'm_grao_mestre',
  'm_licia', 'g_lunario', 'g_concessao_divina', 'n_veto_do_indomito',
];

export function buildCuratedManaMatchDeck(side: 'player' | 'opponent'): {
  hand: CardInstance[];
  remainingDeck: CardInstance[];
} {
  const templateIds = side === 'player' ? MANA_TEST_PLAYER_DECK_IDS : MANA_TEST_AI_DECK_IDS;
  const fullDeck = buildDeckFromTemplateIds(templateIds);
  return dealInitialHand(fullDeck);
}
