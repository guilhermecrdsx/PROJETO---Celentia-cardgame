import type {
  CardInstance,
  CombatResultDetail,
  ConditionEffect,
  ConditionOriginKind,
  ConditionSourceInfo,
  ElementType,
  TierType,
} from '../types/game.ts';
import {
  setCardConditionSource,
  removeCardConditionSource,
  isCardFairy,
  isCardDragon,
} from '../utils/conditionEffectsConfig.ts';

/** Escala oficial de Vida Base por Tier (Classes padrão) */
export const UNIFIED_LIFE_BASE_HP: Record<TierType, number> = {
  1: 22,
  2: 30,
  3: 40,
  4: 52,
  5: 66,
  6: 90,
};

/** Escala oficial de Sapiência Base por Tier (Classe Cósmico) */
export const UNIFIED_COSMIC_BASE_SAPIENCE: Record<TierType, number> = {
  1: 24,
  2: 32,
  3: 44,
  4: 56,
  5: 70,
  6: 90,
};

/** Cura (coração vermelho ❤️): regenera 60% da Vida Máxima instantaneamente */
export const INSTANT_CURA_PERCENT = 0.60;

/** Regeneração (coração verde 💚): regenera 25% da Vida Máxima por rodada */
export const REGENERACAO_ROUND_PERCENT = 0.25;

/** Crítico: +50% do Dano Total como dano extra VERDADEIRO/DIRETO na Vida */
export const CRITICO_TRUE_DAMAGE_PERCENT = 0.50;

// PATCH 1.3: Sistema de Vantagem Cruzada entre Classes foi TOTALMENTE REMOVIDO.
// As vantagens e desvantagens de cada classe são próprias e exclusivas dela,
// sem nenhum bônus ou penalidade relacional entre classes diferentes.
export function isStrongAgainst(_attackerElem?: ElementType, _defenderElem?: ElementType): boolean {
  return false;
}

export function isWeakAgainst(_attackerElem: ElementType, _defenderElem: ElementType): boolean {
  return false;
}

export function isStructureCard(
  c?: Pick<CardInstance, 'type'> | null
): boolean {
  return Boolean(c && c.type === 'structure');
}

export function isUnitCard(
  c?: Pick<CardInstance, 'type'> | null
): boolean {
  return Boolean(c && c.type === 'unit');
}

export function isBoardCard(
  c?: Pick<CardInstance, 'type'> | null
): boolean {
  return Boolean(c && (c.type === 'unit' || c.type === 'structure'));
}

export function getBoardUnits(board?: CardInstance[] | null): CardInstance[] {
  if (!board || board.length === 0) return [];
  return board.filter((c) => c.type === 'unit');
}

export function getActiveStructure(board?: CardInstance[] | null): CardInstance | null {
  if (!board || board.length === 0) return null;
  return board.find((c) => c.type === 'structure' && c.hp > 0) ?? null;
}

export function getUnitBoardCount(board?: CardInstance[] | null): number {
  if (!board || board.length === 0) return 0;
  return board.filter((c) => c.type === 'unit').length;
}

export function canParticipateInDirectCombat(c?: CardInstance | null): boolean {
  return Boolean(c && c.type === 'unit' && c.hp > 0);
}

export function normalizeClassElement(el: ElementType): ElementType {
  return el === 'Terra' ? 'Telúrico' : el;
}

export function getCardClasses(card: Pick<CardInstance, 'element' | 'extraElements'>): ElementType[] {
  const result: ElementType[] = [];
  const seen = new Set<ElementType>();
  const addUnique = (el?: ElementType) => {
    if (!el || el === 'Nenhum') return;
    const norm = normalizeClassElement(el);
    if (!seen.has(norm)) {
      seen.add(norm);
      result.push(el === 'Terra' ? 'Telúrico' : el);
    }
  };
  addUnique(card.element);
  if (card.extraElements && card.extraElements.length > 0) {
    for (const extra of card.extraElements) {
      addUnique(extra);
    }
  }
  return result.length > 0 ? result : [card.element];
}

export function hasCardClass(
  card: Pick<CardInstance, 'element' | 'extraElements'>,
  targetClass: ElementType
): boolean {
  const normTarget = normalizeClassElement(targetClass);
  return getCardClasses(card).some((c) => normalizeClassElement(c) === normTarget);
}

export function canReceiveMulticlass(
  card: Pick<CardInstance, 'element' | 'extraElements' | 'type'>,
  newClass: ElementType
): boolean {
  if (card.type !== 'unit') return false;
  if (card.element === 'Cósmico') return false;
  if (hasCardClass(card, newClass)) return false;
  return true;
}

export function addClassToCard(
  card: CardInstance,
  newClass: ElementType,
  sourceName?: string
): boolean {
  if (!canReceiveMulticlass(card, newClass)) return false;
  const norm = normalizeClassElement(newClass);
  card.extraElements = [...(card.extraElements || []), norm];
  if (sourceName) {
    recordStatBuffSource(card, 'multiclass', `${sourceName} (${norm})`);
  }
  syncClassPowerBonuses(card);
  return true;
}

export function isOSolLevel2Immortal(card?: CardInstance): boolean {
  return Boolean(
    card &&
      card.level === 2 &&
      (card.templateId === 'n_o_sol' || card.name.trim().toLowerCase().startsWith('o sol'))
  );
}

export function isALuaLevel2Supreme(card?: CardInstance): boolean {
  return Boolean(
    card &&
      card.level === 2 &&
      (card.templateId === 'g_a_lua' || card.name.trim().toLowerCase().startsWith('a lua'))
  );
}

export function getBonusPowerValue(card: CardInstance): number {
  if (isOSolLevel2Immortal(card) || isALuaLevel2Supreme(card)) return 999999;
  return card.votoSilencioSavedPower !== undefined ? card.votoSilencioSavedPower : card.power;
}

export function isCardImmuneToVotoSilencio(card: CardInstance): boolean {
  return Boolean(
    isOSolLevel2Immortal(card) ||
      isALuaLevel2Supreme(card) ||
      card.conditions.has('imunidade') ||
      (card.immunedRounds ?? 0) > 0
  );
}

/**
 * True when the unit is actively silenced by Voto do Silêncio.
 * Units that already had Imunidade when Voto do Silêncio was cast never receive
 * votoSilencioRoundsRemaining > 0, so Imunidade protects them completely.
 * Units already under Voto do Silêncio have all existing condition effects suspended
 * and all new condition effects blocked for 2 rounds — while passives keep working.
 */
export function isCardConditionsSilencedByVoto(card: CardInstance): boolean {
  if (isOSolLevel2Immortal(card) || isALuaLevel2Supreme(card)) return false;
  return (card.votoSilencioRoundsRemaining ?? 0) > 0;
}

/**
 * Suspends all active condition effects on a unit affected by Voto do Silêncio,
 * storing them cleanly for restoration after 2 rounds. Passives are NEVER touched.
 */
export function suspendCardConditionsForVotoSilencio(card: CardInstance): void {
  if (isOSolLevel2Immortal(card) || isALuaLevel2Supreme(card)) return;
  const existingSuspended = new Set<ConditionEffect>(card.votoSilencioSuspendedConditions ?? []);
  const suspendedSources: Partial<Record<string, ConditionSourceInfo>> = {
    ...(card.votoSilencioSuspendedConditionSources ?? {}),
  };

  // If Praga is active and hasn't been paused yet, temporarily restore its stat reductions while suspended
  if (card.conditions.has('praga') && !card.votoSilencioSuspendedPragaSnapshot) {
    const snap = {
      reducedHp: card.pragaReducedHp ?? 0,
      reducedMaxHp: card.pragaReducedMaxHp ?? 0,
      reducedAtk: card.pragaReducedAtk ?? 0,
      reducedPower: card.pragaReducedPower ?? 0,
      reducedSapience: card.pragaReducedSapience ?? 0,
    };
    card.maxHp += snap.reducedMaxHp;
    if (card.hp > 0) {
      card.hp = Math.min(card.maxHp, card.hp + snap.reducedHp);
    }
    card.atk += snap.reducedAtk;
    if (card.votoSilencioSavedPower !== undefined) {
      card.votoSilencioSavedPower += snap.reducedPower;
      card.peakPower = Math.max(card.peakPower ?? 0, card.votoSilencioSavedPower);
    } else {
      card.power += snap.reducedPower;
    }
    if (card.element === 'Cósmico' || card.sapience != null) {
      card.sapience = card.hp;
      if (card.baseSapience != null) {
        card.baseSapience += snap.reducedSapience;
      }
    }
    card.pragaReducedHp = 0;
    card.pragaReducedMaxHp = 0;
    card.pragaReducedAtk = 0;
    card.pragaReducedPower = 0;
    card.pragaReducedSapience = 0;
    card.votoSilencioSuspendedPragaSnapshot = snap;
  }

  // Suspend active ESCUDO condition layer cleanly for restoration after Voto do Silêncio
  if (card.conditions.has('escudo') && card.shieldAmount && card.shieldAmount > 0) {
    card.votoSilencioSuspendedShield = (card.votoSilencioSuspendedShield ?? 0) + card.shieldAmount;
    if (card.shieldMaxAmount && card.shieldMaxAmount > 0) {
      card.votoSilencioSuspendedShieldMax = Math.max(
        card.votoSilencioSuspendedShieldMax ?? 0,
        card.shieldMaxAmount
      );
    }
    card.shieldAmount = 0;
    card.shieldMaxAmount = undefined;
  }

  for (const cond of card.conditions) {
    existingSuspended.add(cond);
    if (card.conditionSources?.[cond]) {
      suspendedSources[cond] = card.conditionSources[cond];
    }
  }

  if (card.hasLifeSteal) card.votoSilencioSuspendedHasLifeSteal = true;
  if (card.hasDoubleAttack) card.votoSilencioSuspendedHasDoubleAttack = true;
  if (card.asleepState) card.votoSilencioSuspendedAsleepState = true;

  card.votoSilencioSuspendedConditions = Array.from(existingSuspended);
  card.votoSilencioSuspendedConditionSources =
    Object.keys(suspendedSources).length > 0 ? suspendedSources : undefined;

  card.conditions.clear();
  card.conditionSources = undefined;
  card.hasLifeSteal = false;
  card.hasDoubleAttack = false;
  card.asleepState = false;
  card.forcedDefenderId = undefined;
}

/**
 * Applies Voto do Silêncio to a unit (zeroing Power + suspending condition effects),
 * respecting Imunidade and immortal Level 2 deities, while leaving passives intact.
 */
export function applyVotoSilencioToCard(card: CardInstance, rounds: number = 2): CardInstance {
  if (isCardImmuneToVotoSilencio(card)) {
    return card;
  }
  const savedPower = card.votoSilencioSavedPower !== undefined ? card.votoSilencioSavedPower : card.power;
  const updated: CardInstance = {
    ...card,
    votoSilencioSavedPower: savedPower,
    peakPower: savedPower,
    votoSilencioRoundsRemaining: Math.max(1, rounds),
    power: 0,
    conditions: new Set(card.conditions),
    conditionSources: card.conditionSources ? { ...card.conditionSources } : undefined,
  };
  suspendCardConditionsForVotoSilencio(updated);
  syncClassPowerBonuses(updated);
  return updated;
}

/**
 * Restores all suspended condition effects when Voto do Silêncio expires after 2 rounds.
 */
export function restoreCardConditionsFromVotoSilencio(card: CardInstance): void {
  const suspended = card.votoSilencioSuspendedConditions ?? [];
  const sources = card.votoSilencioSuspendedConditionSources ?? {};

  for (const cond of suspended) {
    card.conditions.add(cond);
    if (sources[cond]) {
      if (!card.conditionSources) card.conditionSources = {};
      card.conditionSources[cond] = sources[cond];
    }
  }

  if (card.votoSilencioSuspendedHasLifeSteal) {
    card.hasLifeSteal = true;
  }
  if (card.votoSilencioSuspendedHasDoubleAttack) {
    card.hasDoubleAttack = true;
  }
  if (card.votoSilencioSuspendedAsleepState) {
    card.asleepState = true;
  }

  // Restore suspended ESCUDO condition layer
  if (card.votoSilencioSuspendedShield && card.votoSilencioSuspendedShield > 0) {
    card.shieldAmount = (card.shieldAmount ?? 0) + card.votoSilencioSuspendedShield;
    card.shieldMaxAmount = Math.max(
      card.shieldMaxAmount ?? 0,
      card.votoSilencioSuspendedShieldMax ?? card.shieldAmount,
      card.shieldAmount
    );
    card.conditions.add('escudo');
    card.votoSilencioSuspendedShield = undefined;
    card.votoSilencioSuspendedShieldMax = undefined;
  }

  // Re-apply paused Praga safely (never killing the unit, minimum 1)
  if (card.conditions.has('praga') && card.votoSilencioSuspendedPragaSnapshot) {
    const snap = card.votoSilencioSuspendedPragaSnapshot;
    const prevMaxHp = card.maxHp;
    const prevHp = card.hp;
    const prevAtk = card.atk;
    const prevPwr = card.power;

    const nextMaxHp = Math.max(1, prevMaxHp - snap.reducedMaxHp);
    const nextHp = prevHp > 0 ? Math.max(1, Math.min(nextMaxHp, prevHp - snap.reducedHp)) : 0;
    const nextAtk = prevAtk > 0 ? Math.max(1, prevAtk - snap.reducedAtk) : 0;
    const nextPwr = prevPwr > 0 ? Math.max(1, prevPwr - snap.reducedPower) : 0;

    card.maxHp = nextMaxHp;
    card.hp = nextHp;
    card.atk = nextAtk;
    card.power = nextPwr;

    card.pragaReducedMaxHp = Math.max(0, prevMaxHp - nextMaxHp);
    card.pragaReducedHp = Math.max(0, prevHp - nextHp);
    card.pragaReducedAtk = Math.max(0, prevAtk - nextAtk);
    card.pragaReducedPower = Math.max(0, prevPwr - nextPwr);

    if (card.element === 'Cósmico' || card.sapience != null) {
      card.sapience = Math.max(1, card.hp);
      if (card.baseSapience != null) {
        const prevBaseSap = card.baseSapience;
        const nextBaseSap = Math.max(1, prevBaseSap - snap.reducedSapience);
        card.pragaReducedSapience = Math.max(0, prevBaseSap - nextBaseSap);
        card.baseSapience = nextBaseSap;
      }
    }
  }

  card.votoSilencioSuspendedConditions = undefined;
  card.votoSilencioSuspendedConditionSources = undefined;
  card.votoSilencioSuspendedHasLifeSteal = undefined;
  card.votoSilencioSuspendedHasDoubleAttack = undefined;
  card.votoSilencioSuspendedAsleepState = undefined;
  card.votoSilencioSuspendedPragaSnapshot = undefined;
}

/**
 * Strips any newly-added condition effects from a unit currently silenced by Voto do Silêncio,
 * returning the list of blocked conditions for combat logging.
 */
export function enforceVotoSilencioConditionBlock(card: CardInstance): ConditionEffect[] {
  if (!isCardConditionsSilencedByVoto(card)) return [];
  const blocked: ConditionEffect[] = [];
  if (card.conditions.size > 0) {
    for (const cond of card.conditions) {
      blocked.push(cond);
      removeCardConditionSource(card, cond);
    }
    card.conditions.clear();
  }
  if (card.shieldAmount && card.shieldAmount > 0) card.shieldAmount = 0;
  if (card.hasLifeSteal) card.hasLifeSteal = false;
  if (card.hasDoubleAttack) card.hasDoubleAttack = false;
  if (card.asleepState) card.asleepState = false;
  if (card.forcedDefenderId) card.forcedDefenderId = undefined;
  if (card.immunedRounds && card.immunedRounds > 0) card.immunedRounds = 0;
  return blocked;
}

// Calculate effective Power of a card live from its current Power & conditions/buffs
export function getEffectivePower(card: CardInstance, votoSilencioActive: boolean = false): number {
  if (isOSolLevel2Immortal(card) || isALuaLevel2Supreme(card)) return 999999;
  const isImmune =
    !isCardConditionsSilencedByVoto(card) &&
    (card.conditions.has('imunidade') || (card.immunedRounds ?? 0) > 0);
  const isUnderVoto =
    !isImmune &&
    (votoSilencioActive ||
      card.votoSilencioSavedPower !== undefined ||
      (card.votoSilencioRoundsRemaining ?? 0) > 0);
  if (isUnderVoto) return 0;
  if (card.silencedRounds > 0) return 0;
  let p = card.power;
  if (card.doublePower) p *= 2;
  return p;
}

/**
 * Regra Universal de Arredondamento do Jogo (SEMPRE):
 * - Frações com primeira casa decimal <= 5 (ex: .0 a .59): arredonda para BAIXO.
 * - Frações >= 0.6 (.6 a .99): arredonda para CIMA.
 */
export function roundGameValue(value: number): number {
  if (!Number.isFinite(value)) return value;
  const sign = value < 0 ? -1 : 1;
  const abs = Math.abs(value);
  const floored = Math.floor(abs + 1e-9);
  const frac = abs - floored;
  return sign * (frac >= 0.6 - 1e-9 ? floored + 1 : floored);
}

/**
 * Registra a origem (unidade ou habilidade externa) de um bônus de atributo/multiclasse em uma carta
 * para exibição no modal de Bônus Ativos.
 */
export function recordStatBuffSource(
  card: CardInstance,
  stat: 'hp' | 'atk' | 'power' | 'multiclass',
  sourceName?: string
): void {
  const clean = sourceName?.trim();
  if (!clean) return;
  if (!card.statBuffSources) {
    card.statBuffSources = {};
  }
  const list = card.statBuffSources[stat] ?? [];
  if (!list.includes(clean)) {
    card.statBuffSources[stat] = [...list, clean];
  }
}

/**
 * Calcula a Vida Extra dinâmica (somada à Vida Máxima e Atual) com base no Poder atual:
 * - Gelo:     +20% do Poder como Vida Extra
 * - Água:     +50% do Poder como Vida Extra
 * - Telúrico: +75% do Poder como Vida Extra
 * - Neutro:   +100% do Poder em Vida (e +100% em Ataque)
 */
export function computeUnifiedExtraHpForPower(
  card: Pick<CardInstance, 'element' | 'extraElements'>,
  power: number
): number {
  const pwr = Math.max(0, power);
  if (pwr <= 0) return 0;
  let extra = 0;
  for (const cls of getCardClasses(card)) {
    if (cls === 'Gelo') {
      extra += roundGameValue(pwr * 0.20);
    } else if (cls === 'Água') {
      extra += roundGameValue(pwr * 0.50);
    } else if (cls === 'Telúrico' || cls === 'Terra') {
      extra += roundGameValue(pwr * 0.75);
    } else if (cls === 'Neutro') {
      extra += roundGameValue(pwr);
    }
  }
  return extra;
}

/**
 * Concede pontos permanentes de Vida Máxima (e Vida Atual) a uma unidade.
 * Substitui os antigos efeitos que concediam Defesa permanente.
 */
export function addMaxHpPoints(card: CardInstance, amount: number, sourceName?: string): void {
  const safeAmount = Math.max(0, roundGameValue(amount));
  if (safeAmount <= 0) return;
  if (isOSolLevel2Immortal(card) || isALuaLevel2Supreme(card)) return;
  card.maxHp += safeAmount;
  if (card.hp > 0) {
    card.hp += safeAmount;
  }
  if (card.element === 'Cósmico' || card.sapience != null) {
    card.sapience = card.hp;
    if (card.baseSapience != null) {
      card.baseSapience += safeAmount;
    }
  }
  if (sourceName) {
    recordStatBuffSource(card, 'hp', sourceName);
  }
}

/**
 * Aplica o EFEITO DE CONDIÇÃO `ESCUDO` (permanente e acumulável até ser quebrado por dano).
 * IMPORTANTE: ESCUDO é exclusivamente um Efeito de Condição, NÃO um atributo base das unidades.
 * Respeita o bloqueio de condições do Voto do Silêncio.
 */
export function applyShieldCondition(
  target: CardInstance,
  amount: number,
  sourceName: string,
  originKind: ConditionOriginKind = 'habilidade'
): { applied: boolean; totalShield: number } {
  const safeAmount = Math.max(0, roundGameValue(amount));
  if (safeAmount <= 0 || target.hp <= 0) {
    return { applied: false, totalShield: target.shieldAmount ?? 0 };
  }
  if (isCardConditionsSilencedByVoto(target)) {
    return { applied: false, totalShield: target.shieldAmount ?? 0 };
  }
  target.shieldAmount = (target.shieldAmount ?? 0) + safeAmount;
  target.shieldMaxAmount = Math.max(target.shieldMaxAmount ?? 0, target.shieldAmount);
  target.conditions.add('escudo');
  setCardConditionSource(target, 'escudo', originKind, sourceName);
  return { applied: true, totalShield: target.shieldAmount };
}

/**
 * Aplica o escudo temporário de Carmen (+20 por 3 rodadas) junto à camada padrão de ESCUDO,
 * rastreando separadamente a parcela temporária para expirar apenas o que restar após 3 rodadas.
 */
export function applyTemporaryCarmenShield(
  target: CardInstance,
  amount: number,
  rounds: number,
  sourceName: string
): { applied: boolean; totalShield: number } {
  const safeAmount = Math.max(0, roundGameValue(amount));
  const res = applyShieldCondition(target, safeAmount, sourceName, 'unidade_compartilhada');
  if (res.applied) {
    target.carmenShieldAmount = (target.carmenShieldAmount ?? 0) + safeAmount;
    target.carmenShieldRoundsRemaining = Math.max(target.carmenShieldRoundsRemaining ?? 0, rounds);
  }
  return res;
}

/**
 * Verdadeiro quando a condição de combate BERSERKER está ativa e não foi silenciada.
 * Enquanto ativo, a unidade não pode cair abaixo de 1 de Vida (apenas OBLITERAR ou Silêncio superam).
 */
export function hasActiveBerserker(target?: CardInstance | null): boolean {
  if (!target) return false;
  if (target.silencedRounds > 0 || isCardConditionsSilencedByVoto(target)) return false;
  return Boolean(
    target.conditions.has('berserker') ||
      (target.berserkerRoundsRemaining != null && target.berserkerRoundsRemaining > 0)
  );
}

/**
 * Aplica dano a uma unidade usando a checagem condicional `if` para a condição ESCUDO:
 * - Se `!ignoreShield` E a unidade possuir a condição `'escudo'` ativa (`shieldAmount > 0`),
 *   o Escudo absorve o dano primeiro antes de atingir a Vida (dissipando a condição ao zerar).
 * - Caso contrário (ou quando `ignoreShield = true` para Dano Verdadeiro/Direto), 100% do dano atinge a Vida integralmente.
 * - Respeita BERSERKER: se ativo e não silenciado, a Vida nunca cai abaixo de 1.
 */
export function applyUnifiedDamage(
  target: CardInstance,
  rawDamage: number,
  ignoreShield: boolean = false
): {
  shieldAbsorbed: number;
  hpDamage: number;
  shieldBroken: boolean;
  berserkerSaved: boolean;
} {
  const dmg = Math.max(0, roundGameValue(rawDamage));
  if (dmg <= 0) {
    return { shieldAbsorbed: 0, hpDamage: 0, shieldBroken: false, berserkerSaved: false };
  }

  let shieldAbsorbed = 0;
  let shieldBroken = false;
  let berserkerSaved = false;
  let hpDamage = dmg;

  if (!ignoreShield && target.conditions.has('escudo') && target.shieldAmount && target.shieldAmount > 0) {
    shieldAbsorbed = Math.min(target.shieldAmount, dmg);
    target.shieldAmount = Math.max(0, target.shieldAmount - shieldAbsorbed);
    if (target.carmenShieldAmount && target.carmenShieldAmount > 0) {
      target.carmenShieldAmount = Math.max(0, target.carmenShieldAmount - shieldAbsorbed);
      if (target.carmenShieldAmount <= 0) {
        target.carmenShieldAmount = 0;
        target.carmenShieldRoundsRemaining = 0;
      }
    }
    hpDamage = dmg - shieldAbsorbed;
    if (target.shieldAmount <= 0) {
      target.shieldAmount = 0;
      target.shieldMaxAmount = undefined;
      target.carmenShieldAmount = 0;
      target.carmenShieldRoundsRemaining = 0;
      target.conditions.delete('escudo');
      removeCardConditionSource(target, 'escudo');
      shieldBroken = true;
    }
  }

  if (hpDamage > 0) {
    const protectedByBerserker = hasActiveBerserker(target) && target.hp > 0;
    const rawNextHp = target.hp - hpDamage;
    if (protectedByBerserker && rawNextHp <= 0) {
      target.hp = 1;
      berserkerSaved = true;
    } else {
      target.hp = Math.max(0, rawNextHp);
    }
    if (target.element === 'Cósmico' || target.sapience != null) {
      target.sapience = target.hp;
    }
  }

  return { shieldAbsorbed, hpDamage, shieldBroken, berserkerSaved };
}

/** CURA (coração vermelho ❤️): Regenera 60% da VIDA MÁXIMA instantaneamente. */
export function computeInstantCuraAmount(card: Pick<CardInstance, 'maxHp'>): number {
  return Math.max(1, roundGameValue((card.maxHp || 0) * INSTANT_CURA_PERCENT));
}

/** REGENERAÇÃO (coração verde 💚): Regenera 25% da VIDA MÁXIMA por rodada. */
export function computeRoundRegeneracaoAmount(card: Pick<CardInstance, 'maxHp'>): number {
  return Math.max(1, roundGameValue((card.maxHp || 0) * REGENERACAO_ROUND_PERCENT));
}

/** CRÍTICO: +50% do Dano Total como dano extra VERDADEIRO/DIRETO na Vida (ignora Escudo, Tenacidade e mitigadores, exceto Barreira). */
export function computeCriticoTrueDamage(totalOutgoingDamage: number): number {
  return Math.max(0, roundGameValue(Math.max(0, totalOutgoingDamage) * CRITICO_TRUE_DAMAGE_PERCENT));
}

/**
 * Live-recalculates Unified Life class Power bonuses:
 * - Gelo (+20% Poder), Água (+50% Poder), Telúrico (+75% Poder), Neutro (+100% Poder) -> Dynamic Extra Vida (`maxHp` + `hp`)
 * - Neutro (+100% Poder) -> Dynamic Ataque (`atk` + `baseAtk`)
 * Works additively for multiclass units and cleanly saves/restores across Voto do Silêncio.
 */
export function syncClassPowerBonuses(card: CardInstance): void {
  if (
    card.type === 'skill' ||
    card.silencedRounds > 0 ||
    isOSolLevel2Immortal(card) ||
    isALuaLevel2Supreme(card)
  ) {
    return;
  }

  const isMaskedByVoto =
    card.votoSilencioSavedPower !== undefined || (card.votoSilencioRoundsRemaining ?? 0) > 0;
  const currentPwr = isMaskedByVoto ? 0 : Math.max(0, card.power);

  // 1. Dynamic Extra Vida (Gelo 20% | Água 50% | Telúrico 75% | Neutro 100%)
  const expectedExtraHp = computeUnifiedExtraHpForPower(card, currentPwr);
  const prevExtraHp = card.unifiedExtraHpGranted ?? 0;
  const deltaHp = expectedExtraHp - prevExtraHp;

  if (deltaHp > 0) {
    if (
      !isMaskedByVoto &&
      (card.votoSilencioUnifiedHpRemoved !== undefined ||
        card.votoSilencioUnifiedBonusRemoved !== undefined)
    ) {
      const savedHp = card.votoSilencioUnifiedHpRemoved ?? 0;
      const savedBonus = card.votoSilencioUnifiedBonusRemoved ?? 0;
      const extraNew = Math.max(0, deltaHp - savedBonus);
      const hpRestore = Math.min(deltaHp, savedHp + extraNew);
      card.maxHp += deltaHp;
      if (card.hp > 0) {
        card.hp = Math.min(card.maxHp, card.hp + hpRestore);
      }
      card.votoSilencioUnifiedHpRemoved = undefined;
      card.votoSilencioUnifiedBonusRemoved = undefined;
    } else {
      card.maxHp += deltaHp;
      if (card.hp > 0) {
        card.hp += deltaHp;
      }
    }
  } else if (deltaHp < 0) {
    const removeHp = Math.abs(deltaHp);
    const prevHp = card.hp;
    card.maxHp = Math.max(1, card.maxHp - removeHp);
    if (card.hp > 0) {
      card.hp = Math.max(1, Math.min(card.maxHp, card.hp - removeHp));
    }
    if (isMaskedByVoto) {
      card.votoSilencioUnifiedBonusRemoved =
        (card.votoSilencioUnifiedBonusRemoved ?? 0) + removeHp;
      card.votoSilencioUnifiedHpRemoved =
        (card.votoSilencioUnifiedHpRemoved ?? 0) + Math.max(0, prevHp - card.hp);
    }
  }
  card.unifiedExtraHpGranted = expectedExtraHp;

  // 2. Classe Neutra: +100% Poder em Ataque (sem Defesa; apenas unidades possuem Ataque)
  if (card.type === 'unit' && hasCardClass(card, 'Neutro')) {
    const expectedAtkBonus = roundGameValue(currentPwr);
    const prevAtkGranted =
      card.neutroPowerAtkGranted ??
      (card.element === 'Neutro'
        ? Math.min(expectedAtkBonus, roundGameValue(card.basePower ?? card.power))
        : 0);
    const deltaAtk = expectedAtkBonus - prevAtkGranted;
    if (deltaAtk > 0) {
      if (
        !isMaskedByVoto &&
        (card.votoSilencioNeutroAtkRemoved !== undefined ||
          card.votoSilencioNeutroAtkBonusRemoved !== undefined)
      ) {
        const savedAtk = card.votoSilencioNeutroAtkRemoved ?? 0;
        const savedBonus = card.votoSilencioNeutroAtkBonusRemoved ?? 0;
        const extraNewAtk = Math.max(0, deltaAtk - savedBonus);
        const atkRestore = Math.min(deltaAtk, savedAtk + extraNewAtk);
        card.atk += atkRestore;
        card.baseAtk = (card.baseAtk ?? 0) + deltaAtk;
        card.votoSilencioNeutroAtkRemoved = undefined;
        card.votoSilencioNeutroAtkBonusRemoved = undefined;
      } else {
        card.atk += deltaAtk;
        card.baseAtk = (card.baseAtk ?? 0) + deltaAtk;
      }
    } else if (deltaAtk < 0) {
      const removeAtk = Math.abs(deltaAtk);
      const prevAtk = card.atk;
      card.atk = Math.max(0, card.atk - removeAtk);
      card.baseAtk = Math.max(0, (card.baseAtk ?? 0) - removeAtk);
      if (isMaskedByVoto) {
        card.votoSilencioNeutroAtkBonusRemoved =
          (card.votoSilencioNeutroAtkBonusRemoved ?? 0) + removeAtk;
        card.votoSilencioNeutroAtkRemoved =
          (card.votoSilencioNeutroAtkRemoved ?? 0) + Math.max(0, prevAtk - card.atk);
      }
    }
    card.neutroPowerAtkGranted = expectedAtkBonus;
  }
}

/**
 * Adds Power points to a card and live-readjusts Gelo / Telúrico class bonuses
 * according to the current Power value.
 */
export function addPowerPoints(
  card: CardInstance,
  amount: number,
  alsoIncreaseBasePower: boolean = true,
  sourceName?: string
): number {
  if (amount <= 0) return card.power;
  if (isOSolLevel2Immortal(card) || isALuaLevel2Supreme(card)) {
    card.power = 999999;
    card.basePower = 999999;
    card.peakPower = 999999;
    return 999999;
  }

  const isUnderVoto =
    card.votoSilencioSavedPower !== undefined || (card.votoSilencioRoundsRemaining ?? 0) > 0;

  if (isUnderVoto) {
    card.votoSilencioSavedPower = (card.votoSilencioSavedPower ?? card.basePower ?? 0) + amount;
    if (alsoIncreaseBasePower) {
      card.basePower = (card.basePower ?? 0) + amount;
    }
    card.power = 0;
    card.peakPower = card.votoSilencioSavedPower;
  } else {
    card.power += amount;
    if (alsoIncreaseBasePower) {
      card.basePower = (card.basePower ?? 0) + amount;
    }
    card.peakPower = card.power;
  }

  if (sourceName) {
    recordStatBuffSource(card, 'power', sourceName);
  }

  syncClassPowerBonuses(card);
  return card.power;
}

export function withAddedPowerPoints(
  card: CardInstance,
  amount: number,
  alsoIncreaseBasePower: boolean = true,
  sourceName?: string
): CardInstance {
  const clone: CardInstance = {
    ...card,
    extraElements: card.extraElements ? [...card.extraElements] : undefined,
    conditions: new Set(card.conditions),
    conditionSources: card.conditionSources ? { ...card.conditionSources } : undefined,
    statBuffSources: card.statBuffSources
      ? {
          hp: card.statBuffSources.hp ? [...card.statBuffSources.hp] : undefined,
          atk: card.statBuffSources.atk ? [...card.statBuffSources.atk] : undefined,
          power: card.statBuffSources.power ? [...card.statBuffSources.power] : undefined,
          multiclass: card.statBuffSources.multiclass ? [...card.statBuffSources.multiclass] : undefined,
        }
      : undefined,
  };
  addPowerPoints(clone, amount, alsoIncreaseBasePower, sourceName);
  return clone;
}

export function syncScaledPower(card: CardInstance, calculatedPower: number): CardInstance {
  const clone: CardInstance = {
    ...card,
    extraElements: card.extraElements ? [...card.extraElements] : undefined,
    conditions: new Set(card.conditions),
    conditionSources: card.conditionSources ? { ...card.conditionSources } : undefined,
  };
  if (clone.votoSilencioSavedPower !== undefined || (clone.votoSilencioRoundsRemaining ?? 0) > 0) {
    clone.votoSilencioSavedPower = calculatedPower;
    clone.power = 0;
    clone.peakPower = calculatedPower;
  } else {
    clone.power = calculatedPower;
    clone.peakPower = calculatedPower;
  }
  syncClassPowerBonuses(clone);
  return clone;
}

// Cálculo Oficial do Dano Final (Vida Unificada — 10 Classes + Multiclasse Aditiva):
// - Cósmico:  100% Poder
// - Mágico:   100% Poder + Ataque
// - Fogo:     Ataque + 100% Poder
// - Divino:   Ataque + 80% Poder
// - Água:     Ataque + 75% Poder (+50% Poder em Vida Extra dinâmica)
// - Elétrico: Ataque + 50% Poder (+1º ataque atordoa)
// - Gelo:     Ataque + 15% Vida Máxima + 25% Poder (+20% Poder em Vida Extra dinâmica)
// - Telúrico: Ataque + 25% Vida Máxima (+75% Poder em Vida Extra dinâmica)
// - Neutro:   Ataque (já somado com +100% Poder em Vida e Ataque)
// - Sombrio:  Ataque (+ 50% Poder como Dano Verdadeiro/Direto separado na Vida)
export function calculateCombatDamage(
  attacker: CardInstance,
  _targetElem?: ElementType,
  _targetIsNeutral: boolean = false,
  votoSilencioActive: boolean = false,
  attackerBoard?: CardInstance[],
  defender?: CardInstance
): number {
  const pwr = getEffectivePower(attacker, votoSilencioActive);
  const elem = attacker.element;

  let damage = 0;
  if (elem === 'Cósmico') {
    damage = pwr;
  } else {
    damage = attacker.atk;
    const classes = getCardClasses(attacker);
    for (const cls of classes) {
      if (cls === 'Fogo' || cls === 'Mágico') {
        damage += pwr;
      } else if (cls === 'Divino') {
        damage += roundGameValue(pwr * 0.80);
      } else if (cls === 'Água') {
        damage += roundGameValue(pwr * 0.75);
      } else if (cls === 'Elétrico') {
        damage += roundGameValue(pwr * 0.50);
      } else if (cls === 'Gelo') {
        damage += roundGameValue((attacker.maxHp || 0) * 0.15) + roundGameValue(pwr * 0.25);
      } else if (cls === 'Telúrico' || cls === 'Terra') {
        damage += roundGameValue((attacker.maxHp || 0) * 0.25);
      }
    }
  }

  // Mara effect: if powerAlwaysActive is set on a unit that doesn't already add 100% power
  if (
    attacker.powerAlwaysActive &&
    !hasCardClass(attacker, 'Fogo') &&
    elem !== 'Mágico' &&
    elem !== 'Cósmico'
  ) {
    damage += pwr;
  }

  // Passiva de Milton: +30% de dano para unidades Telúricas aliadas se Milton estiver na mesa aliada
  if (
    (hasCardClass(attacker, 'Telúrico') || hasCardClass(attacker, 'Terra')) &&
    attackerBoard &&
    attacker.silencedRounds === 0
  ) {
    const hasMilton = attackerBoard.some(
      (c) => (c.templateId === 'n_milton' || c.name.toLowerCase().includes('milton')) && c.hp > 0 && c.silencedRounds === 0
    );
    if (hasMilton) {
      damage = roundGameValue(damage * 1.30);
    }
  }

  // Inariel, o Arcanjo: Atacar inimigos já com Queimadura ativa aumenta o dano causado por Inariel em 30%
  if (
    (attacker.templateId === 'm_inariel' || attacker.name.toLowerCase().includes('inariel')) &&
    attacker.silencedRounds === 0 &&
    defender &&
    (defender.conditions.has('queimadura') || (defender.burnTurnsRemaining != null && defender.burnTurnsRemaining > 0))
  ) {
    damage = roundGameValue(damage * 1.30);
  }

  // ELETRIFICADO: Unidades eletrificadas recebem +20% de dano ELÉTRICO
  if (
    hasCardClass(attacker, 'Elétrico') &&
    defender &&
    (defender.conditions.has('eletrificado') || (defender.eletrificadoRoundsRemaining != null && defender.eletrificadoRoundsRemaining > 0))
  ) {
    damage = roundGameValue(damage * 1.20);
  }

  // Lucent (DIVINO): Causa o dobro de dano a unidades afetadas por Torpor
  const defenderHasTorpor = Boolean(
    defender &&
      (defender.conditions.has('entorpecer') ||
        defender.conditions.has('torpor') ||
        (defender.entorpecerRoundsRemaining != null && defender.entorpecerRoundsRemaining > 0))
  );
  if (
    (attacker.templateId === 'g_lucent' || attacker.name.trim().toLowerCase() === 'lucent') &&
    attacker.silencedRounds === 0 &&
    defenderHasTorpor
  ) {
    damage = damage * 2;
  }

  // Craff, o Gigante Rúnico: Enquanto estiver na mesa, concede um bônus de 40% da Vida Máxima de cada unidade aliada em dano individualmente
  if (attackerBoard && attackerBoard.length > 0) {
    const hasCraff = attackerBoard.some(
      (c) => (c.templateId === 'g_craff' || c.name.toLowerCase().includes('craff')) && c.hp > 0 && c.silencedRounds === 0
    );
    if (hasCraff) {
      damage += roundGameValue((attacker.maxHp || 0) * 0.40);
    }
  }

  // Bonetrus: Causa +25% de dano adicional em unidades afligidas por CONGELAR
  if (
    (attacker.templateId === 'm_bonetrus' || attacker.name.toLowerCase().includes('bonetrus')) &&
    attacker.silencedRounds === 0 &&
    defender &&
    (defender.conditions.has('congelado') || (defender.freezeRoundsRemaining != null && defender.freezeRoundsRemaining > 0))
  ) {
    damage = roundGameValue(damage * 1.25);
  }

  // Arma Mítica (Gelo) — Alabarda do Inverno Absoluto: +25% de dano contra alvos CONGELADOS
  if (
    attacker.mythicWeaponId === 'token_arma_gelo' &&
    attacker.silencedRounds === 0 &&
    defender &&
    (defender.conditions.has('congelado') || (defender.freezeRoundsRemaining != null && defender.freezeRoundsRemaining > 0))
  ) {
    damage = roundGameValue(damage * 1.25);
  }

  // Olga (Sombrio): Atacar inimigos ENFRAQUECIDOS detona explosão sombria causando +75% do seu valor de Poder
  const defenderIsEnfraquecido = Boolean(
    defender &&
      (defender.conditions.has('enfraquecido') ||
        (defender.enfraquecidoRoundsRemaining != null && defender.enfraquecidoRoundsRemaining > 0))
  );
  if (isOlgaCard(attacker) && attacker.silencedRounds === 0 && defenderIsEnfraquecido) {
    damage += roundGameValue(pwr * 0.75);
  }

  // Wolem (Gelo): Causa +30% de dano ao atacar uma unidade ENFRAQUECIDA
  if (isWolemCard(attacker) && attacker.silencedRounds === 0 && defenderIsEnfraquecido) {
    damage = roundGameValue(damage * 1.30);
  }

  // Aura de Syn (Elétrico): Enquanto Syn estiver na mesa, aumenta o dano de unidades elétricas aliadas em +30%
  if (isSynElectricBuffActive(attacker, attackerBoard)) {
    damage = roundGameValue(damage * 1.30);
  }

  // Aura de Hylz, o Ídolo do Sol (Estrutura - Fogo): Enquanto Hylz estiver na mesa, aumenta o dano de aliados da classe Fogo em +25%
  if (isHylzFireDamageBuffActive(attacker, attackerBoard)) {
    damage = roundGameValue(damage * 1.25);
  }

  // Valtrax, o Dragão: Escala de dano geral conforme a integridade do ESCUDO ativo
  // 100% = +50% | 80%–99% = +30% | 41%–79% = +20% | 1%–40% = +15% | 0% (quebrado/removido) = 0%
  if (isValtraxCard(attacker) && attacker.silencedRounds === 0 && !votoSilencioActive) {
    const { bonusPercent } = getValtraxShieldDamageBonus(attacker);
    if (bonusPercent > 0) {
      damage = roundGameValue(damage * (1 + bonusPercent / 100));
    }
  }

  // Aura de Valtrax, o Dragão: Enquanto Valtrax estiver na mesa, potencializa o dano de OUTROS Dragões aliados em +20%
  if (isValtraxDragonBuffActive(attacker, attackerBoard)) {
    damage = roundGameValue(damage * 1.20);
  }

  // ENFRAQUECER: Reduz o dano causado pela unidade em 40%
  if (
    attacker.conditions.has('enfraquecido') ||
    (attacker.enfraquecidoRoundsRemaining != null && attacker.enfraquecidoRoundsRemaining > 0)
  ) {
    damage = roundGameValue(damage * 0.60);
  }

  return Math.max(0, damage);
}

// Durabilidade efetiva da unidade em combate: Vida (ou Sapiência) + eventual Condição ESCUDO ativa
export function getActiveShieldAmount(card: CardInstance): number {
  if (!card.conditions.has('escudo')) return 0;
  return Math.max(0, card.shieldAmount ?? 0);
}

export function calculateCardCombatResistance(card: CardInstance, _votoSilencioActive: boolean = false): number {
  const baseLife = card.element === 'Cósmico' ? (card.sapience ?? card.hp) : card.hp;
  return baseLife + getActiveShieldAmount(card);
}

// Backwards-compatible getEffectiveAttack wrapper
export function getEffectiveAttack(
  attacker: CardInstance,
  targetElem?: ElementType,
  _targetIsMagic?: boolean,
  targetIsNeutral?: boolean,
  votoSilencioActive: boolean = false
): number {
  return calculateCombatDamage(attacker, targetElem, targetIsNeutral, votoSilencioActive);
}

// Helper to identify if a card instance is an Archangel
export function isArchangelCard(c: CardInstance): boolean {
  return (
    Boolean(c.isArchangel) ||
    Boolean(c.isRevealedFaleziel) ||
    c.templateId === 'n_zael' ||
    c.templateId === 'm_inariel' ||
    c.templateId === 'm_umael' ||
    c.templateId === 'n_seniel' ||
    c.templateId === 'n_saniel' ||
    c.templateId === 'n_polus' ||
    c.templateId === 'n_torvyx' ||
    c.templateId === 'm_fanx' ||
    c.templateId === 'g_kaliel' ||
    c.templateId === 'm_faleziel' ||
    c.name.toLowerCase().includes('zael') ||
    c.name.toLowerCase().includes('inariel') ||
    c.name.toLowerCase().includes('umael') ||
    c.name.toLowerCase().includes('seniel') ||
    c.name.toLowerCase().includes('saniel') ||
    c.name.toLowerCase().includes('polus') ||
    c.name.toLowerCase().includes('pólus') ||
    c.name.toLowerCase().includes('torvyx') ||
    c.name.toLowerCase().includes('fanx') ||
    c.name.toLowerCase().includes('fanael') ||
    c.name.toLowerCase().includes('kaliel') ||
    c.name.toLowerCase().includes('faleziel')
  );
}

// Helper to identify if a card instance is a Fairy (Corte das Fadas)
export function isFairyCard(c: CardInstance): boolean {
  return isCardFairy(c);
}

// Helper to identify if a card instance is a Dragon (Passiva: Fúria do Dragão)
export function isDragonCard(c?: CardInstance | null): boolean {
  if (!c) return false;
  return isCardDragon(c);
}

// Helper to identify Valtrax, o Dragão
export function isValtraxCard(c?: CardInstance | null): boolean {
  if (!c || c.type === 'skill') return false;
  const tid = (c.templateId || '').toLowerCase();
  const nm = (c.name || '').toLowerCase();
  return tid === 'n_valtrax' || nm.includes('valtrax') || nm.includes('voltrax');
}

// Helpers for the 14 Tier 1 Elemental Expansion units
export function isOlgaCard(c?: CardInstance | null): boolean {
  if (!c || c.type === 'skill') return false;
  return c.templateId === 'g_olga' || c.name.trim().toLowerCase() === 'olga';
}

export function isHylzCard(c?: CardInstance | null): boolean {
  if (!c || c.type === 'skill') return false;
  return c.templateId === 'n_hylz' || c.name.trim().toLowerCase().startsWith('hylz');
}

export function isNelarCard(c?: CardInstance | null): boolean {
  if (!c || c.type === 'skill') return false;
  return c.templateId === 'n_nelar' || c.name.trim().toLowerCase() === 'nelar';
}

export function isWolemCard(c?: CardInstance | null): boolean {
  if (!c || c.type === 'skill') return false;
  return c.templateId === 'n_wolem' || c.name.trim().toLowerCase() === 'wolem';
}

export function isCalimarCard(c?: CardInstance | null): boolean {
  if (!c || c.type === 'skill') return false;
  return c.templateId === 'm_calimar' || c.name.trim().toLowerCase() === 'calimar';
}

export function isFloreliaCard(c?: CardInstance | null): boolean {
  if (!c || c.type === 'skill') return false;
  const nm = c.name.trim().toLowerCase();
  return c.templateId === 'n_florelia' || nm.startsWith('florélia') || nm.startsWith('florelia');
}

export function isPlantaCarnivoraCard(c?: CardInstance | null): boolean {
  if (!c || c.type === 'skill') return false;
  const nm = c.name.trim().toLowerCase();
  return c.templateId === 'token_planta_carnivora' || nm.includes('planta carnívora') || nm.includes('planta carnivora');
}

export function isLirioMisticoCard(c?: CardInstance | null): boolean {
  if (!c || c.type === 'skill') return false;
  const nm = c.name.trim().toLowerCase();
  return (
    c.templateId === 'token_lirio_mistico' ||
    nm.includes('lírio místico') ||
    nm.includes('lirio mistico') ||
    nm.includes('líria místico') ||
    nm.includes('liria mistico')
  );
}

export function isFloreliaPlantCard(c?: CardInstance | null): boolean {
  return isPlantaCarnivoraCard(c) || isLirioMisticoCard(c);
}

export function isLeyaCard(c?: CardInstance | null): boolean {
  if (!c || c.type === 'skill') return false;
  const nm = c.name.trim().toLowerCase();
  return c.templateId === 'g_leya' || nm.includes('leya');
}

export function isWattaxCard(c?: CardInstance | null): boolean {
  if (!c || c.type === 'skill') return false;
  const nm = c.name.trim().toLowerCase();
  return c.templateId === 'n_wattax' || nm.includes('wattax');
}

export function isSynCard(c?: CardInstance | null): boolean {
  if (!c || c.type === 'skill') return false;
  return c.templateId === 'm_syn' || c.name.trim().toLowerCase() === 'syn';
}

export function isOderCard(c?: CardInstance | null): boolean {
  if (!c || c.type === 'skill') return false;
  const nm = c.name.trim().toLowerCase();
  return (
    c.templateId === 'g_oder' ||
    nm === 'óder' ||
    nm === 'oder' ||
    nm.includes('torre de óder') ||
    nm.includes('torre de oder')
  );
}

export function isKadegronCard(c?: CardInstance | null): boolean {
  if (!c || c.type === 'skill') return false;
  const nm = c.name.trim().toLowerCase();
  return c.templateId === 'n_kadegron' || nm.includes('kadegron');
}

export function isCarmenCard(c?: CardInstance | null): boolean {
  if (!c || c.type === 'skill') return false;
  return c.templateId === 'm_carmen' || c.name.trim().toLowerCase() === 'carmen';
}

export function isDanielCard(
  c?: Pick<CardInstance, 'templateId' | 'name' | 'type'> | null
): boolean {
  if (!c || c.type === 'skill') return false;
  const nm = c.name.trim().toLowerCase();
  return (
    c.templateId === 'g_daniel' ||
    nm === 'pontífice daniel' ||
    nm === 'pontifice daniel' ||
    nm === 'diácono daniel' ||
    nm === 'diacono daniel' ||
    nm === 'sacerdote daniel'
  );
}

export function isDivineDanielCard(
  c?: Pick<CardInstance, 'templateId' | 'name' | 'type' | 'element' | 'extraElements'> | null
): boolean {
  return Boolean(c && isDanielCard(c) && hasCardClass(c, 'Divino'));
}

/**
 * Passiva Secreta: XADREZ
 * Verifica se as 5 peças da corte estão simultaneamente vivas na mesa:
 * Rei Mauricio, Rainha Liz, Pontífice Daniel, O Corcel e Torre de Óder.
 */
export function getXadrezCourtPieces(board: CardInstance[]): CardInstance[] | null {
  if (!board || board.length < 5) return null;
  const alive = board.filter((c) => c.type !== 'skill' && c.hp > 0);
  const rei = alive.find(
    (c) => c.templateId === 'm_rei_mauricio' || c.name.trim().toLowerCase() === 'rei mauricio'
  );
  const rainha = alive.find(
    (c) => c.templateId === 'g_rainha_liz' || c.name.trim().toLowerCase() === 'rainha liz'
  );
  const daniel = alive.find((c) => isDanielCard(c));
  const corcel = alive.find(
    (c) => c.templateId === 'g_corcel' || c.name.trim().toLowerCase() === 'o corcel'
  );
  const torre = alive.find((c) => isOderCard(c));

  if (rei && rainha && daniel && corcel && torre) {
    return [rei, rainha, daniel, corcel, torre];
  }
  return null;
}

export function hasXadrezCourtComplete(board: CardInstance[]): boolean {
  return getXadrezCourtPieces(board) !== null;
}

/**
 * Seleciona a unidade inimiga que será marcada como O REI (CHECK MATE):
 * Prioriza maior Tier e desempata por maior Vida Máxima (ignora Imunidade).
 */
export function selectXadrezKingTarget(enemyBoard: CardInstance[]): CardInstance | null {
  const living = enemyBoard.filter((u) => u.type === 'unit' && u.hp > 0);
  if (living.length === 0) return null;
  const sorted = [...living].sort((a, b) => {
    if (b.tier !== a.tier) return b.tier - a.tier;
    if (b.maxHp !== a.maxHp) return b.maxHp - a.maxHp;
    if (b.hp !== a.hp) return b.hp - a.hp;
    return b.atk + b.power - (a.atk + a.power);
  });
  return sorted[0] ?? null;
}

export function isUnitImmobile(c?: CardInstance | null): boolean {
  if (!c || c.type === 'skill') return false;
  return (
    c.type === 'structure' ||
    c.templateId === 'm_lamina_inverno' ||
    isOderCard(c) ||
    c.conditions.has('imovel')
  );
}

export function isUnitBlockedFromDefending(c?: CardInstance | null): boolean {
  if (!c || c.type === 'skill') return false;
  return c.type === 'structure' || isUnitImmobile(c) || (isSynCard(c) && c.silencedRounds === 0);
}

export function isKadegronMagicImmune(c?: CardInstance | null): boolean {
  if (!c || c.type === 'skill') return false;
  return isKadegronCard(c) && c.silencedRounds === 0;
}

// Helper: verifica se unidade elétrica está recebendo a aura de +30% de dano de Syn na mesa
export function isSynElectricBuffActive(
  card?: CardInstance | null,
  board?: CardInstance[] | null
): boolean {
  if (!card || card.type === 'skill' || card.hp <= 0 || !hasCardClass(card, 'Elétrico')) return false;
  if (!board || board.length === 0) return false;
  return board.some((c) => isSynCard(c) && c.hp > 0 && c.silencedRounds === 0);
}

// Helper: verifica se unidade de Fogo está recebendo a aura de +25% de dano de Hylz, o Ídolo do Sol na mesa
export function isHylzFireDamageBuffActive(
  card?: CardInstance | null,
  board?: CardInstance[] | null
): boolean {
  if (!card || card.type !== 'unit' || card.hp <= 0 || !hasCardClass(card, 'Fogo')) return false;
  if (!board || board.length === 0) return false;
  return board.some((c) => isHylzCard(c) && c.hp > 0 && c.silencedRounds === 0);
}

// Helper: verifica se outro Dragão aliado está recebendo a aura de +20% de dano de Valtrax na mesa
export function isValtraxDragonBuffActive(
  card?: CardInstance | null,
  board?: CardInstance[] | null
): boolean {
  if (!card || card.type === 'skill' || card.hp <= 0 || !isDragonCard(card)) return false;
  if (!board || board.length === 0) return false;
  return board.some(
    (c) =>
      c.instanceId !== card.instanceId &&
      isValtraxCard(c) &&
      c.hp > 0 &&
      c.silencedRounds === 0
  );
}

// Calcula o bônus percentual de dano geral de Valtrax baseado na integridade atual do seu ESCUDO
export function getValtraxShieldDamageBonus(card?: CardInstance | null): {
  bonusPercent: number;
  shieldPercent: number;
  shieldAmount: number;
  shieldMax: number;
} {
  if (!card || !isValtraxCard(card) || card.silencedRounds > 0 || isCardConditionsSilencedByVoto(card)) {
    return { bonusPercent: 0, shieldPercent: 0, shieldAmount: 0, shieldMax: 0 };
  }
  const rawShield = Math.max(0, card.shieldAmount ?? 0);
  const activeShield = card.conditions.has('escudo') || rawShield > 0 ? rawShield : 0;
  if (activeShield <= 0) {
    return { bonusPercent: 0, shieldPercent: 0, shieldAmount: 0, shieldMax: card.shieldMaxAmount ?? 0 };
  }
  const shieldMax = Math.max(activeShield, card.shieldMaxAmount ?? 20);
  const ratio = activeShield / shieldMax;
  const shieldPercent = Math.round(ratio * 100);

  let bonusPercent = 15;
  if (ratio >= 1) {
    bonusPercent = 50;
  } else if (ratio >= 0.8) {
    bonusPercent = 30;
  } else if (ratio > 0.4) {
    bonusPercent = 20;
  }

  return { bonusPercent, shieldPercent, shieldAmount: activeShield, shieldMax };
}

/**
 * Sincronizador idempotente das auras dinâmicas da mesa:
 * - Óder: compartilha dinamicamente 50% do seu Poder próprio com todas as outras unidades aliadas na mesa.
 * - Kadegron, o Dragão: enquanto houver outro Dragão vivo junto a Kadegron, todos os Dragões aliados recebem +5 de Poder.
 * - Hylz: enquanto vivo e não silenciado, concede Regeneração ('cura') a todos os aliados da classe Fogo.
 */
export function syncDynamicBoardAuras(
  board: CardInstance[]
): { board: CardInstance[]; changed: boolean } {
  if (!board || board.length === 0) return { board, changed: false };

  const activeOders = board.filter(
    (u) =>
      isOderCard(u) &&
      u.hp > 0 &&
      u.silencedRounds === 0 &&
      u.votoSilencioSavedPower === undefined
  );
  const activeKadegrons = board.filter(
    (u) => isKadegronCard(u) && u.hp > 0 && u.silencedRounds === 0
  );
  const aliveDragons = board.filter((u) => isDragonCard(u) && u.hp > 0);
  const hasKadegronDragonPair = activeKadegrons.length > 0 && aliveDragons.length >= 2;
  const activeHylz = board.some(
    (u) => isHylzCard(u) && u.hp > 0 && u.silencedRounds === 0
  );
  const activeLirioMistico = board.some(
    (u) => isLirioMisticoCard(u) && u.hp > 0 && u.silencedRounds === 0
  );

  // Compute each Óder's own power (excluding any shared delta from another Óder) to avoid infinite feedback loops
  const oderShares = activeOders.map((oder) => {
    const ownPower = Math.max(0, oder.power - (oder.oderSharedPowerDelta ?? 0));
    return {
      instanceId: oder.instanceId,
      share: roundGameValue(ownPower * 0.5),
    };
  });

  let changed = false;
  const nextBoard = board.map((u) => {
    const canReceivePowerAura =
      u.type === 'unit' && u.hp > 0 && u.votoSilencioSavedPower === undefined;

    // 1. Óder dynamic 50% Power share (all allied units except the source Óder itself)
    const desiredOderDelta = canReceivePowerAura
      ? oderShares.reduce(
          (sum, entry) => (entry.instanceId === u.instanceId ? sum : sum + entry.share),
          0
        )
      : 0;

    // 2. Kadegron dynamic +5 Power to all Dragons when paired with another Dragon
    const desiredKadegronDelta =
      canReceivePowerAura && hasKadegronDragonPair && isDragonCard(u)
        ? 5 * activeKadegrons.length
        : 0;

    const prevOderDelta = u.oderSharedPowerDelta ?? 0;
    const prevKadegronDelta = u.kadegronDragonPowerDelta ?? 0;
    const powerDiff =
      desiredOderDelta - prevOderDelta + (desiredKadegronDelta - prevKadegronDelta);

    // 3. Hylz dynamic Regeneration aura on Fire allies
    const shouldHaveHylzRegen =
      activeHylz &&
      u.type === 'unit' &&
      u.hp > 0 &&
      hasCardClass(u, 'Fogo') &&
      !isCardConditionsSilencedByVoto(u);
    const hadHylzRegen = Boolean(u.hylzRegenAuraApplied);
    const needsAddHylzRegen = shouldHaveHylzRegen && (!u.conditions.has('cura') || !hadHylzRegen);
    const needsRemoveHylzRegen = !shouldHaveHylzRegen && hadHylzRegen;

    // 4. Lírio Místico dynamic Regeneration aura on all Telluric allies (units + Telluric structures)
    const shouldHaveLirioRegen =
      activeLirioMistico &&
      (u.type === 'unit' || u.type === 'structure') &&
      u.hp > 0 &&
      hasCardClass(u, 'Telúrico') &&
      !isCardConditionsSilencedByVoto(u);
    const hadLirioRegen = Boolean(u.lirioRegenAuraApplied);
    const needsAddLirioRegen = shouldHaveLirioRegen && (!u.conditions.has('cura') || !hadLirioRegen);
    const needsRemoveLirioRegen = !shouldHaveLirioRegen && hadLirioRegen;

    if (
      powerDiff === 0 &&
      desiredOderDelta === prevOderDelta &&
      desiredKadegronDelta === prevKadegronDelta &&
      !needsAddHylzRegen &&
      !needsRemoveHylzRegen &&
      !needsAddLirioRegen &&
      !needsRemoveLirioRegen
    ) {
      return u;
    }

    changed = true;
    const clone: CardInstance = {
      ...u,
      conditions: new Set(u.conditions),
      conditionSources: u.conditionSources ? { ...u.conditionSources } : undefined,
      oderSharedPowerDelta: desiredOderDelta,
      kadegronDragonPowerDelta: desiredKadegronDelta,
    };

    if (powerDiff !== 0) {
      clone.power = Math.max(0, clone.power + powerDiff);
      if (clone.power > (clone.peakPower ?? 0)) {
        clone.peakPower = clone.power;
      }
      syncClassPowerBonuses(clone);
    }

    if (needsAddHylzRegen) {
      clone.hylzRegenAuraApplied = true;
      if (!clone.conditions.has('cura')) {
        clone.conditions.add('cura');
        setCardConditionSource(clone, 'cura', 'unidade_compartilhada', 'Hylz, o Ídolo do Sol');
        clone.curaTurnsRemaining = Math.max(clone.curaTurnsRemaining ?? 0, 1);
      }
    } else if (needsRemoveHylzRegen) {
      clone.hylzRegenAuraApplied = false;
      const srcName = clone.conditionSources?.cura?.sourceName;
      if (srcName === 'Hylz' || srcName === 'Hylz, o Ídolo do Sol') {
        if (shouldHaveLirioRegen) {
          setCardConditionSource(clone, 'cura', 'unidade_compartilhada', 'Lírio Místico');
        } else {
          clone.conditions.delete('cura');
          removeCardConditionSource(clone, 'cura');
          clone.curaTurnsRemaining = 0;
        }
      }
    }

    if (needsAddLirioRegen) {
      clone.lirioRegenAuraApplied = true;
      if (!clone.conditions.has('cura')) {
        clone.conditions.add('cura');
        setCardConditionSource(clone, 'cura', 'unidade_compartilhada', 'Lírio Místico');
        clone.curaTurnsRemaining = Math.max(clone.curaTurnsRemaining ?? 0, 1);
      }
    } else if (needsRemoveLirioRegen) {
      clone.lirioRegenAuraApplied = false;
      const srcName = clone.conditionSources?.cura?.sourceName;
      if (srcName === 'Lírio Místico') {
        if (shouldHaveHylzRegen) {
          setCardConditionSource(clone, 'cura', 'unidade_compartilhada', 'Hylz, o Ídolo do Sol');
        } else {
          clone.conditions.delete('cura');
          removeCardConditionSource(clone, 'cura');
          clone.curaTurnsRemaining = 0;
        }
      }
    }

    return clone;
  });

  return { board: changed ? nextBoard : board, changed };
}

/**
 * Passiva — Fúria do Dragão (Targor, Wyr, Gohr, Juci, Zyk e Valtrax):
 * Sempre que um Dragão vivo e não silenciado elimina uma unidade (atacando ou defendendo),
 * recebe +5 de Poder permanente e ativa/renova BERSERKER até o fim da rodada seguinte (2 rodadas).
 */
export function applyDragonFuryOnKill(
  dragon: CardInstance,
  _victimName?: string
): {
  triggered: boolean;
  powerBefore: number;
  powerAfter: number;
  renewed: boolean;
  berserkerApplied: boolean;
} {
  if (!isDragonCard(dragon) || dragon.hp <= 0 || dragon.silencedRounds > 0) {
    return {
      triggered: false,
      powerBefore: dragon.power,
      powerAfter: dragon.power,
      renewed: false,
      berserkerApplied: false,
    };
  }
  const powerBefore = dragon.power;
  addPowerPoints(dragon, 5, true, 'Fúria do Dragão');
  const renewed =
    dragon.conditions.has('berserker') || (dragon.berserkerRoundsRemaining ?? 0) > 0;
  let berserkerApplied = false;
  if (!isCardConditionsSilencedByVoto(dragon)) {
    dragon.conditions.add('berserker');
    dragon.berserkerRoundsRemaining = 2;
    setCardConditionSource(dragon, 'berserker', 'passiva_propria', 'Fúria do Dragão');
    berserkerApplied = true;
  }
  return {
    triggered: true,
    powerBefore,
    powerAfter: dragon.power,
    renewed,
    berserkerApplied,
  };
}

// Check if Corte das Fadas passive is active on a board (3+ living unsilenced Fairies)
export function hasCorteDasFadas(board?: CardInstance[]): boolean {
  if (!board || board.length < 3) return false;
  const activeFairies = board.filter(
    (c) => isFairyCard(c) && c.hp > 0 && (c.silencedRounds ?? 0) === 0
  );
  return activeFairies.length >= 3;
}

// Check if a unit is currently afflicted by Corrosão (cuts all healing received and deals 1 direct HP damage per turn)
export function hasCorrosao(c: CardInstance): boolean {
  return Boolean(c.conditions.has('corrosao') || (c.corrosaoRoundsRemaining && c.corrosaoRoundsRemaining > 0));
}

// Calculate Sombrio class bonus damage (50% of current Power as Critical damage directly to HP)
export function getSombrioCritBonusDamage(
  card: CardInstance,
  votoSilencioActive: boolean = false
): number {
  if (card.silencedRounds > 0 || !hasCardClass(card, 'Sombrio')) return 0;
  const pwr = getEffectivePower(card, votoSilencioActive);
  return roundGameValue(pwr * 0.5);
}

/**
 * Applies PRAGA (-25% to all attributes: Vida/Vida Máxima, Ataque, Poder) to a unit for `rounds` rounds.
 * Respects Imunidade and immortal Tier 6 units. Does not stack multiple 25% reductions if already active.
 */
export function applyPragaToUnit(
  card: CardInstance,
  rounds: number,
  sourceName: string,
  originKind: ConditionOriginKind = 'unidade_inimiga'
): boolean {
  if (card.hp <= 0) return false;
  if (isCardConditionsSilencedByVoto(card)) {
    return false;
  }
  if (
    card.conditions.has('imunidade') ||
    (card.immunedRounds ?? 0) > 0 ||
    isOSolLevel2Immortal(card) ||
    isALuaLevel2Supreme(card)
  ) {
    return false;
  }

  // If already afflicted by Praga, refresh duration without double-reducing attributes
  if (card.conditions.has('praga') || (card.pragaRoundsRemaining ?? 0) > 0) {
    card.conditions.add('praga');
    card.pragaRoundsRemaining = Math.max(card.pragaRoundsRemaining ?? 0, rounds);
    setCardConditionSource(card, 'praga', originKind, sourceName);
    return true;
  }

  const prevMaxHp = card.maxHp;
  const prevHp = card.hp;
  const prevAtk = card.atk;
  const prevPwr = card.power;

  const rawRedMaxHp = roundGameValue(prevMaxHp * 0.25);
  const rawRedHp = roundGameValue(prevHp * 0.25);
  const rawRedAtk = roundGameValue(prevAtk * 0.25);
  const rawRedPwr = roundGameValue(prevPwr * 0.25);

  // PRAGA nunca mata a unidade e reduz atributos no máximo até o mínimo de 1
  const nextMaxHp = Math.max(1, prevMaxHp - rawRedMaxHp);
  const nextHp = Math.max(1, Math.min(nextMaxHp, prevHp - rawRedHp));
  const nextAtk = prevAtk > 0 ? Math.max(1, prevAtk - rawRedAtk) : 0;
  const nextPwr = prevPwr > 0 ? Math.max(1, prevPwr - rawRedPwr) : 0;

  card.maxHp = nextMaxHp;
  card.hp = nextHp;
  card.atk = nextAtk;
  card.power = nextPwr;

  card.pragaReducedMaxHp = Math.max(0, prevMaxHp - nextMaxHp);
  card.pragaReducedHp = Math.max(0, prevHp - nextHp);
  card.pragaReducedAtk = Math.max(0, prevAtk - nextAtk);
  card.pragaReducedPower = Math.max(0, prevPwr - nextPwr);

  if (card.element === 'Cósmico' || card.sapience != null) {
    card.sapience = Math.max(1, card.hp);
    if (card.baseSapience != null) {
      const prevBaseSap = card.baseSapience;
      const nextBaseSap = Math.max(1, prevBaseSap - roundGameValue(prevBaseSap * 0.25));
      card.pragaReducedSapience = Math.max(0, prevBaseSap - nextBaseSap);
      card.baseSapience = nextBaseSap;
    }
  }

  card.conditions.add('praga');
  card.pragaRoundsRemaining = rounds;
  setCardConditionSource(card, 'praga', originKind, sourceName);
  return true;
}

/**
 * Removes PRAGA from a unit and restores its 25% reduced attributes.
 */
export function removePragaFromUnit(card: CardInstance): void {
  if (!card.conditions.has('praga') && !(card.pragaRoundsRemaining && card.pragaRoundsRemaining > 0)) {
    return;
  }
  const addMaxHp = card.pragaReducedMaxHp ?? 0;
  const addHp = card.pragaReducedHp ?? 0;
  const addAtk = card.pragaReducedAtk ?? 0;
  const addPwr = card.pragaReducedPower ?? 0;

  card.maxHp += addMaxHp;
  if (card.hp > 0) {
    card.hp = Math.min(card.maxHp, card.hp + addHp);
  }
  if (card.element === 'Cósmico' || card.sapience != null) {
    card.sapience = card.hp;
    if (card.baseSapience != null) {
      card.baseSapience += card.pragaReducedSapience ?? addMaxHp;
    }
  }
  card.atk += addAtk;
  card.power += addPwr;

  card.pragaReducedMaxHp = undefined;
  card.pragaReducedHp = undefined;
  card.pragaReducedAtk = undefined;
  card.pragaReducedPower = undefined;
  card.pragaReducedSapience = undefined;
  card.pragaRoundsRemaining = 0;
  card.conditions.delete('praga');
  removeCardConditionSource(card, 'praga');
}

// Check if a card has active Aliança Angiris (+50% damage dealt, -50% damage received)
// Activated when at least two archangels (Zael, Inariel, Umael, Saniel, Polus, Torvyx, Fanx, Kaliel, Faleziel, Atlaziel) are in field simultaneously and card is not silenced
export function hasAliancaAngiris(card: CardInstance, board?: CardInstance[]): boolean {
  if (!board || card.silencedRounds > 0) return false;
  if (!isArchangelCard(card)) return false;

  const hasAnotherArchangel = board.some(
    (c) => c.instanceId !== card.instanceId && isArchangelCard(c) && c.hp > 0 && c.silencedRounds === 0
  );
  return hasAnotherArchangel;
}

// Check additional Aliança Angiris passive: "Vitória do Conselho Celestial"
// Checked at the end of a round: if at least 1 Archangel of each Tier (1, 2, 3, 4, 5) is on the board simultaneously, heals the allied player to full HP and triggers Council victory
export function hasCelestialCouncilVictory(board?: CardInstance[]): boolean {
  if (!board || board.length < 5) return false;
  const activeArchangels = board.filter(
    (c) => isArchangelCard(c) && c.hp > 0 && (c.silencedRounds ?? 0) === 0
  );
  if (activeArchangels.length < 5) return false;

  const tiersPresent = new Set<number>(activeArchangels.map((c) => Number(c.tier)));
  return (
    tiersPresent.has(1) &&
    tiersPresent.has(2) &&
    tiersPresent.has(3) &&
    tiersPresent.has(4) &&
    tiersPresent.has(5)
  );
}

// Execute single combat interaction between Attacker and optional Defender
export function resolveCombatPair(
  attacker: CardInstance,
  defender: CardInstance | undefined,
  votoSilencioActive: boolean,
  attackerBoard?: CardInstance[],
  defenderBoard?: CardInstance[],
  defenderTenacidadeActive: boolean = false,
  onAttackerHealedPlayer?: (amount: number) => void,
  isAttackerSolo: boolean = false,
  hasOSolLvl2Attacking: boolean = false,
  hasOSolLvl2Defending: boolean = false,
  isEnfrentarChallenge: boolean = false
): CombatResultDetail {
  const attackerAngiris = hasAliancaAngiris(attacker, attackerBoard);
  const defenderAngiris = defender ? hasAliancaAngiris(defender, defenderBoard) : false;

  const isHelioLvl2 =
    attacker.level === 2 &&
    (attacker.templateId === 'n_helio' || attacker.name.toLowerCase().includes('helio') || attacker.name.toLowerCase().includes('hélio')) &&
    attacker.silencedRounds === 0;

  const isBonetrusLvl2 =
    (attacker.templateId === 'm_bonetrus' || attacker.name.toLowerCase().includes('bonetrus')) &&
    attacker.level === 2 &&
    attacker.silencedRounds === 0;

  // Case 1: DIRECT ATTACK ON PLAYER (unblocked)
  if (!defender) {
    // Regra: Cada ataque direto retira 1 de Vida. Unidades com Ataque-Duplo causam 2 de dano.
    // Lilia, a Fada causa o DOBRO de dano à vida do jogador (2 normal, ou 4 com Ataque-Duplo ativo).
    let directDamage = 1;
    let hitCount = 1;

    const isLilia =
      (attacker.templateId === 'g_lilia' || attacker.name.toLowerCase().includes('lilia')) &&
      attacker.silencedRounds === 0;

    const hasDoubleAttack =
      attacker.conditions.has('ataque_duplo') ||
      Boolean(attacker.hasDoubleAttack) ||
      attacker.templateId === 'm_moira' ||
      attacker.templateId === 'm_titano' ||
      attacker.templateId === 'g_sebastian';

    const isDoubleAttackActive = hasDoubleAttack && attacker.silencedRounds === 0;

    if (isDoubleAttackActive) {
      directDamage = 2;
      hitCount = 2;
    }

    if (isLilia) {
      directDamage = directDamage * 2;
      hitCount = hitCount * 2;
    }

    if (isHelioLvl2 && isAttackerSolo) {
      directDamage = directDamage * 2;
    }

    // Tenacidade (Cavaleiro Sem Nome): Reduz dano recebido à vida do jogador em 35%
    if (defenderTenacidadeActive) {
      directDamage = Math.max(1, roundGameValue(directDamage * 0.65));
    }

    // Roubo de Vida ao atacar diretamente a vida do jogador: cura proporcional aos golpes desferidos!
    const hasLifeSteal =
      attacker.conditions.has('roubo_de_vida') ||
      attacker.hasLifeSteal ||
      (attacker.templateId === 'g_barao_well' && attacker.level === 2 && attacker.silencedRounds === 0);

    if (hasLifeSteal && onAttackerHealedPlayer) {
      onAttackerHealedPlayer(hitCount);
    }

    // Tiryu: Auto-flagelar (Sempre que ataca ou defende, perde 5 de Sapiência)
    let tiryuAttackerSelfHarm = false;
    if (attacker.templateId === 'm_tiryu' && attacker.silencedRounds === 0) {
      attacker.hp = Math.max(0, attacker.hp - 5);
      attacker.sapience = attacker.hp;
      tiryuAttackerSelfHarm = true;
    }

    // Bonetrus Nível 2 Solo Attack (Sem defensor): causa 75% do seu dano em TODAS as unidades inimigas
    const unblockedBonetrusCleavedIds: string[] = [];
    let unblockedSplashLog = '';
    if (isBonetrusLvl2 && isAttackerSolo && defenderBoard && defenderBoard.length > 0) {
      const hitLogNames: string[] = [];
      for (const otherEnemy of defenderBoard) {
        if (otherEnemy.hp <= 0) continue;
        const isOtherCeliaImmune =
          (otherEnemy.templateId === 'm_celia' ||
            otherEnemy.name.toLowerCase().includes('celia') ||
            otherEnemy.name.toLowerCase().includes('célia')) &&
          otherEnemy.silencedRounds === 0;
        if (
          otherEnemy.conditions.has('imunidade') ||
          isOtherCeliaImmune ||
          isOSolLevel2Immortal(otherEnemy) ||
          isALuaLevel2Supreme(otherEnemy)
        ) {
          continue;
        }
        let baseCombatDmg = calculateCombatDamage(
          attacker,
          otherEnemy.element,
          otherEnemy.element === 'Neutro',
          votoSilencioActive,
          attackerBoard,
          otherEnemy
        );
        if (attackerAngiris) baseCombatDmg = roundGameValue(baseCombatDmg * 1.5);
        let splashDamage = roundGameValue(baseCombatDmg * 0.75);
        const silverSkin = applyLunarioSilverSkinReduction(otherEnemy, splashDamage);
        splashDamage = silverSkin.finalDamage;
        if (splashDamage <= 0) continue;
        applyUnifiedDamage(otherEnemy, splashDamage, false);
        unblockedBonetrusCleavedIds.push(otherEnemy.instanceId);
        hitLogNames.push(`${otherEnemy.name} (-${splashDamage}${silverSkin.mitigated ? ' 🌔' : ''})`);
      }
      if (hitLogNames.length > 0) {
        unblockedSplashLog = ` [❄️🌪️ NEVASCA SOBERANA: Bonetrus atacou sozinho sem defensor e varreu TODA a mesa inimiga com 75% de dano em: ${hitLogNames.join(', ')}!]`;
      }
    }

    let desc = `${attacker.name} atacou diretamente o jogador causando ${directDamage} ponto(s) de dano à vida!`;
    if (isLilia && isDoubleAttackActive) {
      desc += ' [Lilia, a Fada + Ataque-Duplo: Dobro de 2 Golpes = 4 de dano à Vida]';
    } else if (isLilia) {
      desc += ' [Lilia, a Fada: Dobro de dano direto = 2 de dano à Vida]';
    } else if (isDoubleAttackActive) {
      desc += ' [Ataque-Duplo: 2 Golpes Diretos = 2 de dano à Vida]';
    }
    if (defenderTenacidadeActive) desc += ' [🛡️ Tenacidade: -35% dano à vida]';
    if (hasLifeSteal) desc += ` [🩸 Roubo de Vida: Líder recuperou ${hitCount} de Vida]`;
    if (tiryuAttackerSelfHarm) desc += ' [🩸 Auto-flagelar: Tiryu perdeu 5 de Sapiência ao atacar]';
    if (unblockedSplashLog) desc += unblockedSplashLog;

    return {
      attackerName: attacker.name,
      attackerCard: { ...attacker },
      defenderName: undefined,
      defenderCard: undefined,
      attackerDamageDealt: attacker.atk,
      reboundDamageDealt: 0,
      directPlayerDamage: directDamage,
      defenderDied: false,
      attackerDied: attacker.hp <= 0,
      bravuraPierce: false,
      doubleAttackTriggered: Boolean(hasDoubleAttack && attacker.silencedRounds === 0),
      tiryuAttackerSelfHarm: tiryuAttackerSelfHarm || undefined,
      bonetrusLvl2CleaveTargetIds: unblockedBonetrusCleavedIds.length > 0 ? unblockedBonetrusCleavedIds : undefined,
      bonetrusLvl2SoloAttack: Boolean(isBonetrusLvl2 && isAttackerSolo),
      bonetrusLvl2SoloUndefended: Boolean(isBonetrusLvl2 && isAttackerSolo),
      helioLvl2SoloOverdrive: Boolean(isHelioLvl2 && isAttackerSolo) || undefined,
      description: desc,
    };
  }

  // Case 2: BLOCKED COMBAT
  // O SOL (Nível 2) - O ABSOLUTO & A LUA (Nível 2) - A EMINENTE (IMORTAIS & ESCALA INFINITO):
  const isAttackerOSolLvl2 = isOSolLevel2Immortal(attacker);
  const isDefenderOSolLvl2 = isOSolLevel2Immortal(defender);
  const isAttackerALuaLvl2 = isALuaLevel2Supreme(attacker);
  const isDefenderALuaLvl2 = isALuaLevel2Supreme(defender);

  if (isDefenderALuaLvl2) {
    defender.hp = 999999;
    defender.maxHp = 999999;
    defender.sapience = 999999;
    defender.baseSapience = 999999;
    defender.power = 999999;
    defender.basePower = 999999;
    defender.conditions.add('imunidade');
    defender.conditions.add('obliteracao');
    setCardConditionSource(defender, 'imunidade', 'efeito_unico_proprio', defender.name);
    setCardConditionSource(defender, 'obliteracao', 'efeito_unico_proprio', defender.name);
    return {
      attackerName: attacker.name,
      defenderName: defender.name,
      attackerCard: { ...attacker },
      defenderCard: { ...defender },
      attackerDamageDealt: 0,
      reboundDamageDealt: 0,
      directPlayerDamage: 0,
      defenderDied: false,
      attackerDied: false,
      bravuraPierce: false,
      bonetrusLvl2SoloAttack: Boolean(isBonetrusLvl2 && isAttackerSolo),
      description: `🌕🩸 [IMORTAL - A EMINENTE] ${defender.name} (Nível 2) é IMORTAL e possui atributos cósmicos infinitos (∞), anulando todo o dano de ${attacker.name}!`,
    };
  }

  if (isDefenderOSolLvl2) {
    // O Sol Nível 2 é IMORTAL e possui atributos em escala INFINITO (∞):
    // Jamais sofre dano ou morre, e destrói o atacante com seu rebote infinito (a menos que o atacante também seja O Sol ou A Lua Nível 2)
    defender.hp = 999999;
    defender.maxHp = 999999;
    defender.atk = 999999;
    defender.power = 999999;
    defender.conditions.delete('obliteracao');
    removeCardConditionSource(defender, 'obliteracao');

    const attackerImmuneToSol = isAttackerOSolLvl2 || isAttackerALuaLvl2;
    if (!attackerImmuneToSol) {
      attacker.conditions.add('obliteracao');
      attacker.conditions.delete('ressurreicao');
      attacker.conditions.delete('escudo');
      setCardConditionSource(attacker, 'obliteracao', 'unidade_inimiga', defender.name);
      removeCardConditionSource(attacker, 'ressurreicao');
      removeCardConditionSource(attacker, 'escudo');
      attacker.hp = 0;
      attacker.shieldAmount = 0;
      if (attacker.sapience != null) attacker.sapience = 0;
    }

    return {
      attackerName: attacker.name,
      defenderName: defender.name,
      attackerCard: { ...attacker },
      defenderCard: { ...defender },
      attackerDamageDealt: 0,
      reboundDamageDealt: attackerImmuneToSol ? 0 : 999999,
      directPlayerDamage: 0,
      defenderDied: false,
      attackerDied: !attackerImmuneToSol,
      bravuraPierce: false,
      obliteratedTarget: !attackerImmuneToSol,
      oSolAttackerObliterated: !attackerImmuneToSol || undefined,
      bonetrusLvl2SoloAttack: Boolean(isBonetrusLvl2 && isAttackerSolo),
      description: `🕳️☀️ [IMORTAL - ESCALA INFINITO] ${defender.name} (Nível 2) é IMORTAL e possui atributos infinitos (∞)! Anulou todo o dano de ${attacker.name}${
        !attackerImmuneToSol ? ` e OBLITEROU ${attacker.name} instantaneamente no contra-ataque!` : '!'
      }`,
    };
  }

  // Se O Sol (Nível 2) estiver defendendo (sozinho ou em mesa cheia), OBLITERA todas as unidades que atacarem!
  let oSolObliteratedAttacker = false;
  if (hasOSolLvl2Defending && !isAttackerOSolLvl2 && !isAttackerALuaLvl2) {
    oSolObliteratedAttacker = true;
    attacker.conditions.add('obliteracao');
    attacker.conditions.delete('ressurreicao');
    attacker.conditions.delete('escudo');
    setCardConditionSource(attacker, 'obliteracao', 'unidade_inimiga', 'O Sol - O Absoluto (Nível 2)');
    removeCardConditionSource(attacker, 'ressurreicao');
    removeCardConditionSource(attacker, 'escudo');
    attacker.hp = 0;
    attacker.shieldAmount = 0;
    if (attacker.sapience != null) attacker.sapience = 0;
  }

  if (hasOSolLvl2Attacking || isAttackerOSolLvl2) {
    defender.conditions.add('obliteracao');
    defender.conditions.delete('ressurreicao');
    defender.conditions.delete('escudo');
    setCardConditionSource(defender, 'obliteracao', 'unidade_inimiga', 'O Sol - O Absoluto (Nível 2)');
    removeCardConditionSource(defender, 'ressurreicao');
    removeCardConditionSource(defender, 'escudo');
    defender.hp = 0;
    defender.shieldAmount = 0;
    if (defender.sapience != null) {
      defender.sapience = 0;
    }
    const hasBravura = attacker.conditions.has('bravura');
    const bravuraPierce = Boolean(hasBravura);
    const directPlayerDamage = bravuraPierce ? 1 : 0;
    return {
      attackerName: attacker.name,
      defenderName: defender.name,
      attackerCard: { ...attacker },
      defenderCard: { ...defender },
      attackerDamageDealt: 999999,
      reboundDamageDealt: 0,
      directPlayerDamage,
      defenderDied: true,
      attackerDied: false,
      bravuraPierce,
      obliteratedTarget: true,
      oSolDefenderObliterated: true,
      description: `🕳️☀️ [O ABSOLUTO - OBLITERAÇÃO] O Sol em sua verdadeira forma de Buraco Negro (Atributos ∞ · Imortal) OBLITEROU instantaneamente ${defender.name} ao defender o ataque!${
        bravuraPierce ? ' [Bravura: +1 dano à vida do líder inimigo]' : ''
      }`,
    };
  }

  // Umael, o Arcanjo: "Quando Umael desafiar uma unidade com ENFRENTAR ele lança uma rajada elétrica
  // na unidade antes do ataque ser concluído. Essa rajada causa 7 de dano e aplica ELETRIFICADO por 1 rodada."
  const isUmaelAttacker =
    (attacker.templateId === 'm_umael' || attacker.name.toLowerCase().includes('umael')) &&
    attacker.silencedRounds === 0;
  let umaelEnfrentarBoltTriggered = false;
  let umaelEnfrentarBoltDamage = 0;
  let umaelBoltDesc = '';

  if (isUmaelAttacker && isEnfrentarChallenge) {
    umaelEnfrentarBoltTriggered = true;
    if (defender.conditions.has('imunidade')) {
      umaelBoltDesc = `[⚡🌟 Rajada Elétrica de Umael: ${defender.name} possui IMUNIDADE e anulou os 7 de dano e ELETRIFICADO!]`;
    } else {
      let boltDmg = 7;
      if (
        defender.conditions.has('eletrificado') ||
        (defender.eletrificadoRoundsRemaining != null && defender.eletrificadoRoundsRemaining > 0)
      ) {
        boltDmg = roundGameValue(boltDmg * 1.2);
      }
      if (defender.conditions.has('congelado')) {
        boltDmg = roundGameValue(boltDmg * 1.5);
      }
      const defHasTen = defender.conditions.has('tenacidade');
      if (defHasTen && defenderAngiris) {
        boltDmg = roundGameValue(boltDmg * 0.325);
      } else if (defHasTen) {
        boltDmg = roundGameValue(boltDmg * 0.65);
      } else if (defenderAngiris) {
        boltDmg = roundGameValue(boltDmg * 0.5);
      }

      if (defender.conditions.has('barreira') && boltDmg > 0) {
        defender.conditions.delete('barreira');
        removeCardConditionSource(defender, 'barreira');
        umaelEnfrentarBoltDamage = 0;
        defender.conditions.add('eletrificado');
        defender.eletrificadoRoundsRemaining = Math.max(defender.eletrificadoRoundsRemaining || 0, 1);
        setCardConditionSource(defender, 'eletrificado', 'unidade_inimiga', attacker.name);
        umaelBoltDesc = `[⚡🛡️ Rajada Elétrica de Umael (Enfrentar): A rajada de ${boltDmg} dano quebrou a BARREIRA de ${defender.name} e aplicou ELETRIFICADO por 1 rodada antes do ataque!]`;
      } else {
        applyUnifiedDamage(defender, boltDmg, false);
        umaelEnfrentarBoltDamage = boltDmg;
        defender.conditions.add('eletrificado');
        defender.eletrificadoRoundsRemaining = Math.max(defender.eletrificadoRoundsRemaining || 0, 1);
        setCardConditionSource(defender, 'eletrificado', 'unidade_inimiga', attacker.name);
        umaelBoltDesc = `[⚡🪽 Rajada Elétrica de Umael (Enfrentar): Causou ${boltDmg} de dano elétrico e aplicou ELETRIFICADO (1r) em ${defender.name} antes do ataque!]`;
      }

      // Se a rajada elétrica pré-ataque eliminou o defensor antes do golpe principal
      if (defender.hp <= 0) {
        return {
          attackerName: attacker.name,
          defenderName: defender.name,
          attackerCard: { ...attacker },
          defenderCard: { ...defender },
          attackerDamageDealt: umaelEnfrentarBoltDamage,
          reboundDamageDealt: 0,
          directPlayerDamage: 0,
          defenderDied: true,
          attackerDied: false,
          bravuraPierce: false,
          umaelEnfrentarBoltTriggered: true,
          umaelEnfrentarBoltDamage,
          umaelEnfrentarBoltKilledDefender: true,
          description: `⚡🪽 [IMPOSIÇÃO DO DUELO] ${attacker.name} desafiou ${defender.name} com ENFRENTAR e disparou uma rajada elétrica pré-ataque (${umaelEnfrentarBoltDamage} dano + ELETRIFICADO), eliminando ${defender.name} antes mesmo de concluir o golpe!`,
        };
      }
    }
  }

  // Check Pcie 30% chance to block attack completely:
  const isPcie =
    (defender.templateId === 'g_pcie' || defender.name.toLowerCase().includes('pcie')) &&
    defender.silencedRounds === 0;
  if (isPcie && Math.random() < 0.3) {
    return {
      attackerName: attacker.name,
      defenderName: defender.name,
      attackerCard: { ...attacker },
      defenderCard: { ...defender },
      attackerDamageDealt: umaelEnfrentarBoltDamage,
      reboundDamageDealt: 0,
      directPlayerDamage: 0,
      defenderDied: false,
      attackerDied: false,
      bravuraPierce: false,
      pcieBlocked: true,
      pcieCardSide: 'defender',
      umaelEnfrentarBoltTriggered: umaelEnfrentarBoltTriggered || undefined,
      umaelEnfrentarBoltDamage: umaelEnfrentarBoltDamage > 0 ? umaelEnfrentarBoltDamage : undefined,
      description: `${umaelBoltDesc ? `${umaelBoltDesc} ` : ''}🛡️ BLOQUEIO PERFEITO! O escudo mágico de ${defender.name} bloqueou completamente o ataque de ${attacker.name}!`,
    };
  }

  // Check Tyn 40% chance to dodge attack completely:
  const isTyn =
    (defender.templateId === 'n_tyn' || defender.name.toLowerCase().includes('tyn')) &&
    defender.silencedRounds === 0;
  if (isTyn && Math.random() < 0.4) {
    return {
      attackerName: attacker.name,
      defenderName: defender.name,
      attackerCard: { ...attacker },
      defenderCard: { ...defender },
      attackerDamageDealt: umaelEnfrentarBoltDamage,
      reboundDamageDealt: 0,
      directPlayerDamage: 0,
      defenderDied: false,
      attackerDied: false,
      bravuraPierce: false,
      tynDodged: true,
      tynCardSide: 'defender',
      umaelEnfrentarBoltTriggered: umaelEnfrentarBoltTriggered || undefined,
      umaelEnfrentarBoltDamage: umaelEnfrentarBoltDamage > 0 ? umaelEnfrentarBoltDamage : undefined,
      description: `${umaelBoltDesc ? `${umaelBoltDesc} ` : ''}⚡ ESQUIVA RELÂMPAGO! Com velocidade extrema, ${defender.name} desviou completamente do ataque de ${attacker.name}!`,
    };
  }

  // Check Ataque Duplo (Moira e Jasmim contra Fogo)
  const isMoira =
    (attacker.templateId === 'm_moira' || attacker.name.toLowerCase().includes('moira')) &&
    attacker.silencedRounds === 0;
  const isJasmimVsFogo =
    (attacker.templateId === 'm_jasmim' || attacker.name.toLowerCase().includes('jasmim')) &&
    hasCardClass(defender, 'Fogo') &&
    attacker.silencedRounds === 0;
  const hasDoubleAttack = attacker.conditions.has('ataque_duplo') || attacker.hasDoubleAttack || isMoira || isJasmimVsFogo;

  // NOVO Cálculo do Dano Final
  const attackerValtraxShieldSnapshot =
    isValtraxCard(attacker) && attacker.silencedRounds === 0 && !votoSilencioActive
      ? getValtraxShieldDamageBonus(attacker)
      : null;
  const defenderWasEnfraquecidoPreHit =
    defender.conditions.has('enfraquecido') ||
    (defender.enfraquecidoRoundsRemaining != null && defender.enfraquecidoRoundsRemaining > 0);
  const olgaIgneousBlastDamage =
    isOlgaCard(attacker) && attacker.silencedRounds === 0 && defenderWasEnfraquecidoPreHit
      ? roundGameValue(getEffectivePower(attacker, votoSilencioActive) * 0.75)
      : 0;
  const wolemWeakenedBonusTriggered =
    isWolemCard(attacker) && attacker.silencedRounds === 0 && defenderWasEnfraquecidoPreHit;

  let singleStrikeDamage = calculateCombatDamage(
    attacker,
    defender.element,
    defender.element === 'Neutro',
    votoSilencioActive,
    attackerBoard,
    defender
  );

  // Vilma, a Bruxa do Fogo: Imune a dano de FOGO
  const isDefenderVilmaImmuneToFire =
    (defender.templateId === 'm_vilma' || defender.name.toLowerCase().includes('vilma')) &&
    hasCardClass(attacker, 'Fogo') &&
    defender.silencedRounds === 0;
  // Celia, a Bruxa do Gelo: Imune a dano de GELO
  const isDefenderCeliaImmuneToIce =
    (defender.templateId === 'm_celia' ||
      defender.name.toLowerCase().includes('celia') ||
      defender.name.toLowerCase().includes('célia')) &&
    hasCardClass(attacker, 'Gelo') &&
    defender.silencedRounds === 0;
  // Zael, o Arcanjo: Imune a dano MÁGICO e CÓSMICO
  const isDefenderZaelImmuneToMagicOrCosmic =
    (defender.templateId === 'n_zael' || defender.name.toLowerCase().includes('zael')) &&
    (hasCardClass(attacker, 'Mágico') || hasCardClass(attacker, 'Cósmico')) &&
    defender.silencedRounds === 0;
  // Kadegron, o Dragão: Escamas Rúnicas — Imune a dano MÁGICO
  const isDefenderKadegronImmuneToMagic =
    isKadegronMagicImmune(defender) && hasCardClass(attacker, 'Mágico');
  if (
    isDefenderVilmaImmuneToFire ||
    isDefenderCeliaImmuneToIce ||
    isDefenderZaelImmuneToMagicOrCosmic ||
    isDefenderKadegronImmuneToMagic
  ) {
    singleStrikeDamage = 0;
  }

  // Gambeta receives Cura for 2 rounds if attacked by Fogo
  if (defender.templateId === 'n_gambeta' && hasCardClass(attacker, 'Fogo') && defender.silencedRounds === 0) {
    defender.conditions.add('cura');
    setCardConditionSource(defender, 'cura', 'efeito_unico_proprio', defender.name);
    defender.curaTurnsRemaining = 2;
  }

  // CONGELAR: Faz com que a unidade congelada receba +50% de dano de qualquer fonte
  if (defender.conditions.has('congelado')) {
    singleStrikeDamage = roundGameValue(singleStrikeDamage * 1.5);
  }

  // Aliança Angiris: Attacker deals +50% damage
  if (attackerAngiris) {
    singleStrikeDamage = roundGameValue(singleStrikeDamage * 1.5);
  }

  // Hélio Nível 2: Caso seja a única unidade designada em um ATAQUE, DOBRA seu valor de ATAQUE
  if (isHelioLvl2 && isAttackerSolo) {
    singleStrikeDamage = singleStrikeDamage * 2;
  }

  // Snapshot pré-Tenacidade/Angiris do defensor para a divisão de dano do Cavaleiro sem Nome / Faleziel
  const preMitigationSingleStrikeDamage = singleStrikeDamage;

  // Barão Well em defesa ativa Tenacidade
  const isWellDefending =
    (defender.templateId === 'g_barao_well' || defender.name.toLowerCase().includes('well')) &&
    defender.silencedRounds === 0;
  if (isWellDefending) {
    defender.conditions.add('tenacidade');
    setCardConditionSource(defender, 'tenacidade', 'efeito_unico_proprio', defender.name);
  }

  // Tenacidade: reduz 35% do dano sofrido. Com Aliança Angiris: reduz cumulativamente
  const defenderHasTenacidade = defender.conditions.has('tenacidade');
  if (defenderHasTenacidade && defenderAngiris) {
    singleStrikeDamage = roundGameValue(singleStrikeDamage * 0.325);
  } else if (defenderHasTenacidade) {
    singleStrikeDamage = roundGameValue(singleStrikeDamage * 0.65);
  } else if (defenderAngiris) {
    singleStrikeDamage = roundGameValue(singleStrikeDamage * 0.5);
  }

  // Passiva de Lunario — Pele de Prata: 15% de Redução de Dano
  let defenderLunarioSilverSkin = false;
  if (singleStrikeDamage > 0 && isLunarioSilverSkinActive(defender)) {
    singleStrikeDamage = roundGameValue(singleStrikeDamage * 0.85);
    defenderLunarioSilverSkin = true;
  }

  // Tiryu: Auto-flagelar (Sempre que ataca ou defende, perde 5 de Sapiência)
  // Nota: o auto-flagelo do atacante é aplicado após o verificador pré-rebote de Roubo de Vida e Berserker
  let tiryuAttackerSelfHarm = false;
  let tiryuDefenderSelfHarm = false;
  if (defender.templateId === 'm_tiryu' && defender.silencedRounds === 0) {
    const tiryuDefBerserker = hasActiveBerserker(defender) && defender.hp > 0;
    const rawDefHp = defender.hp - 5;
    if (tiryuDefBerserker && rawDefHp <= 0) {
      defender.hp = 1;
    } else {
      defender.hp = Math.max(0, rawDefHp);
    }
    defender.sapience = defender.hp;
    tiryuDefenderSelfHarm = true;
  }

  // Ataque-duplo: A unidade executa um segundo ataque na unidade causando 60% do seu dano original.
  const secondStrikeDamage = roundGameValue(singleStrikeDamage * 0.60);
  const preMitigationSecondStrikeDamage = roundGameValue(preMitigationSingleStrikeDamage * 0.60);

  // Classe Sombrio: Causa 50% do seu Poder atual como DANO VERDADEIRO/DIRETO na Vida
  // (ignora ESCUDO, Tenacidade, Aliança Angiris e Pele de Prata — bloqueado APENAS por Barreira!).
  let singleSombrioTrueDamage = getSombrioCritBonusDamage(attacker, votoSilencioActive);
  if (singleSombrioTrueDamage > 0) {
    if (
      isDefenderVilmaImmuneToFire ||
      isDefenderCeliaImmuneToIce ||
      isDefenderZaelImmuneToMagicOrCosmic ||
      isDefenderKadegronImmuneToMagic
    ) {
      singleSombrioTrueDamage = 0;
    } else {
      if (isValtraxDragonBuffActive(attacker, attackerBoard)) {
        singleSombrioTrueDamage = roundGameValue(singleSombrioTrueDamage * 1.20);
      }
      if (defender.conditions.has('congelado')) {
        singleSombrioTrueDamage = roundGameValue(singleSombrioTrueDamage * 1.5);
      }
      if (attackerAngiris) {
        singleSombrioTrueDamage = roundGameValue(singleSombrioTrueDamage * 1.5);
      }
    }
  }
  const secondSombrioTrueDamage = roundGameValue(singleSombrioTrueDamage * 0.60);

  // Condição CRÍTICO: Causa +50% do DANO TOTAL como dano extra VERDADEIRO/DIRETO diretamente na Vida
  // (ignora ESCUDO, Tenacidade, Aliança Angiris e passivas de redução de dano — bloqueado APENAS por Barreira!).
  const attackerHasCritico =
    attacker.conditions.has('critico') &&
    attacker.silencedRounds === 0 &&
    !isDefenderVilmaImmuneToFire &&
    !isDefenderCeliaImmuneToIce &&
    !isDefenderZaelImmuneToMagicOrCosmic &&
    !isDefenderKadegronImmuneToMagic;
  const singleCritTrueDamage = attackerHasCritico
    ? computeCriticoTrueDamage(preMitigationSingleStrikeDamage + singleSombrioTrueDamage)
    : 0;
  const secondCritTrueDamage = attackerHasCritico
    ? roundGameValue(singleCritTrueDamage * 0.60)
    : 0;

  // Barreira do Defensor: Bloqueia completamente qualquer forma de dano 1 vez (inclusive Crítico e Sombrio verdadeiros!).
  // Se o atacante tiver ATAQUE-DUPLO, a barreira bloqueia o 1º golpe e o 2º golpe (60%) atinge normalmente.
  const defenderHadBarreira =
    defender.conditions.has('barreira') &&
    !isDefenderVilmaImmuneToFire &&
    !isDefenderCeliaImmuneToIce &&
    !isDefenderZaelImmuneToMagicOrCosmic &&
    !isDefenderKadegronImmuneToMagic;
  let totalAttackerDamage = 0;
  let totalSombrioTrueDamage = 0;
  let totalCritTrueDamage = 0;
  let preMitigationTotalDamage = 0;

  if (
    isDefenderVilmaImmuneToFire ||
    isDefenderCeliaImmuneToIce ||
    isDefenderZaelImmuneToMagicOrCosmic ||
    isDefenderKadegronImmuneToMagic
  ) {
    totalAttackerDamage = 0;
    totalSombrioTrueDamage = 0;
    totalCritTrueDamage = 0;
    preMitigationTotalDamage = 0;
  } else if (defenderHadBarreira) {
    defender.conditions.delete('barreira');
    removeCardConditionSource(defender, 'barreira');
    if (hasDoubleAttack) {
      totalAttackerDamage = secondStrikeDamage;
      totalSombrioTrueDamage = secondSombrioTrueDamage;
      totalCritTrueDamage = secondCritTrueDamage;
      preMitigationTotalDamage = preMitigationSecondStrikeDamage;
    } else {
      totalAttackerDamage = 0;
      totalSombrioTrueDamage = 0;
      totalCritTrueDamage = 0;
      preMitigationTotalDamage = 0;
    }
  } else {
    totalAttackerDamage = hasDoubleAttack
      ? singleStrikeDamage + secondStrikeDamage
      : singleStrikeDamage;
    totalSombrioTrueDamage = hasDoubleAttack
      ? singleSombrioTrueDamage + secondSombrioTrueDamage
      : singleSombrioTrueDamage;
    totalCritTrueDamage = hasDoubleAttack
      ? singleCritTrueDamage + secondCritTrueDamage
      : singleCritTrueDamage;
    preMitigationTotalDamage = hasDoubleAttack
      ? preMitigationSingleStrikeDamage + preMitigationSecondStrikeDamage
      : preMitigationSingleStrikeDamage;
  }

  // Lunario (Nível 1): Requisito para subir de nível: precisa DEFENDER ataques duas vezes
  const isLunarioLvl1 =
    (defender.templateId === 'g_lunario' || defender.name.toLowerCase().includes('lunario')) &&
    defender.level === 1 &&
    defender.silencedRounds === 0;
  if (isLunarioLvl1) {
    defender.defendCount = (defender.defendCount || 0) + 1;
    if (defender.defendCount >= 2) {
      defender.level = 2;
      defender.name = 'Lunario, Emissário Cósmico Supremo';
      defender.exclusiveName = 'Devorador de Sonhos';
      defender.effectDescription =
        'Lendária [Tier 5 - Nível 2]. No início de cada nova rodada, consome o efeito SONO de todas as unidades na mesa, ganhando +5/+5 de Sapiência e Poder por cada SONO consumido e causando 7 de dano à Vida da unidade afetada. A cada 2 rodadas gera uma Letargia Lunar fugaz na mão.';
    }
  }

  // Check Torpor / Entorpecer (35% de chance de atacar aliado por engano) for Attacker:
  const attackerHasTorpor =
    (attacker.conditions.has('entorpecer') || attacker.conditions.has('torpor') || (attacker.entorpecerRoundsRemaining != null && attacker.entorpecerRoundsRemaining > 0)) &&
    attacker.silencedRounds === 0;

  let attackerFriendlyFireTarget: CardInstance | null = null;
  if (attackerHasTorpor && Math.random() < 0.35) {
    const allies = (attackerBoard || []).filter((c) => c.instanceId !== attacker.instanceId && c.hp > 0);
    if (allies.length > 0) {
      attackerFriendlyFireTarget = allies[Math.floor(Math.random() * allies.length)];
    }
  }

  // Durabilidade total do defensor antes do ataque: Vida + eventual condição ESCUDO
  const defenderTotalDurability = defender.hp + getActiveShieldAmount(defender);

  // Check Bravura: Dano excedente à Vida (+ eventual Escudo) atinge a vida do jogador (1 de dano)
  const hasBravura = attacker.conditions.has('bravura');
  let bravuraPierce = false;
  let directPlayerDamage = 0;

  const combinedTotalDamage =
    totalAttackerDamage + totalSombrioTrueDamage + totalCritTrueDamage;

  if (hasBravura && combinedTotalDamage > defenderTotalDurability && !attackerFriendlyFireTarget) {
    bravuraPierce = true;
    directPlayerDamage = 1;
    if (attacker.templateId === 'g_lilia' && attacker.silencedRounds === 0) {
      directPlayerDamage = 2;
    }
    if (defenderTenacidadeActive) {
      directPlayerDamage = Math.max(1, roundGameValue(directPlayerDamage * 0.65));
    }
  }

  // Roubo de Vida (Verificador / Somador Pré-Rebote):
  // Cura 40% do dano causado por cada golpe ao ATACAR (respeitando o limite de Vida Máxima)
  // e soma instantaneamente à Vida do atacante ANTES de receber rebote ou qualquer outro dano de contra-ataque.
  // Em Ataque-Duplo, calcula individualmente 40% do 1º golpe (100%) e 40% do 2º golpe (60%), ambos antes do rebote.
  const attackerHasLifeSteal =
    attacker.conditions.has('roubo_de_vida') ||
    attacker.hasLifeSteal ||
    (attacker.templateId === 'g_barao_well' && attacker.level === 2 && attacker.silencedRounds === 0);

  const isDefenderElementallyImmune =
    isDefenderVilmaImmuneToFire ||
    isDefenderCeliaImmuneToIce ||
    isDefenderZaelImmuneToMagicOrCosmic ||
    isDefenderKadegronImmuneToMagic;

  const strike1EffectiveDamage =
    isDefenderElementallyImmune || defenderHadBarreira
      ? 0
      : singleStrikeDamage + singleSombrioTrueDamage + singleCritTrueDamage;
  const strike2EffectiveDamage =
    !hasDoubleAttack || isDefenderElementallyImmune
      ? 0
      : secondStrikeDamage + secondSombrioTrueDamage + secondCritTrueDamage;

  const extraEffectsDesc: string[] = [];
  let lifeStealHealedAmount = 0;
  const lifeStealStrikeHeals: number[] = [];
  if (attackerHasLifeSteal && !attackerFriendlyFireTarget && combinedTotalDamage > 0) {
    if (hasCorrosao(attacker)) {
      extraEffectsDesc.push(`[🧪 Corrosão: Cortou toda a cura do Roubo de Vida de ${attacker.name}!]`);
    } else {
      const applyPreReboundLifeStealStrike = (strikeDmg: number): number => {
        if (strikeDmg <= 0) return 0;
        const rawHeal = roundGameValue(strikeDmg * 0.40);
        const actualHeal = Math.max(0, Math.min(attacker.maxHp - attacker.hp, rawHeal));
        if (actualHeal > 0) {
          attacker.hp += actualHeal;
          if (attacker.element === 'Cósmico' || attacker.sapience != null) {
            attacker.sapience = attacker.hp;
          }
        }
        return actualHeal;
      };

      const heal1 = applyPreReboundLifeStealStrike(strike1EffectiveDamage);
      if (strike1EffectiveDamage > 0) {
        lifeStealStrikeHeals.push(heal1);
      }

      let heal2 = 0;
      if (hasDoubleAttack && strike2EffectiveDamage > 0) {
        heal2 = applyPreReboundLifeStealStrike(strike2EffectiveDamage);
        lifeStealStrikeHeals.push(heal2);
      }

      lifeStealHealedAmount = heal1 + heal2;
      if (lifeStealHealedAmount > 0) {
        if (hasDoubleAttack && strike1EffectiveDamage > 0 && strike2EffectiveDamage > 0) {
          extraEffectsDesc.push(
            `[🩸 Roubo de Vida (Ataque-Duplo): +${heal1} HP (1º golpe: 40% de ${strike1EffectiveDamage}) + +${heal2} HP (2º golpe 60%: 40% de ${strike2EffectiveDamage}) = +${lifeStealHealedAmount} HP somados antes do rebote]`
          );
        } else if (hasDoubleAttack && defenderHadBarreira && strike2EffectiveDamage > 0) {
          extraEffectsDesc.push(
            `[🩸 Roubo de Vida (2º golpe · 60%): +${lifeStealHealedAmount} HP somados antes do rebote (40% de ${strike2EffectiveDamage})]`
          );
        } else {
          extraEffectsDesc.push(
            `[🩸 Roubo de Vida: +${lifeStealHealedAmount} HP somados antes do rebote (40% de ${strike1EffectiveDamage})]`
          );
        }
      }
    }
  }

  // Pre-damage snapshot of defender stats and conditions for Saniel Level 2 & Titano Sangramento passive
  const defenderHadSangramento =
    defender.conditions.has('sangramento') || (defender.sangramentoRoundsRemaining ?? 0) > 0;
  const attackerHadSangramento =
    attacker.conditions.has('sangramento') || (attacker.sangramentoRoundsRemaining ?? 0) > 0;
  const defenderPreHp = defender.hp;
  const defenderPreAtk = defender.atk;
  const defenderPrePower = defender.power;
  const defenderPreConds = new Set(defender.conditions);

  let defenderDied = false;
  let heroxCosmicExecuted = false;
  let berserkerSavedDefender = false;
  let berserkerSavedAttacker = false;
  const bonetrusCleavedIds: string[] = [];
  const cavaleiroDamageShared: Array<{ unitId: string; unitName: string; damage: number; died?: boolean }> = [];
  let cavaleiroShareSourceId: string | undefined;
  let cavaleiroShareSide: 'attacker' | 'defender' | undefined;
  const criticoTriggered =
    !attackerFriendlyFireTarget && (totalCritTrueDamage > 0 || totalSombrioTrueDamage > 0);

  if (attackerFriendlyFireTarget) {
    // Damage is redirected to allied unit instead of defender
    applyUnifiedDamage(attackerFriendlyFireTarget, totalAttackerDamage, false);
    if (totalSombrioTrueDamage + totalCritTrueDamage > 0) {
      applyUnifiedDamage(
        attackerFriendlyFireTarget,
        totalSombrioTrueDamage + totalCritTrueDamage,
        true
      );
    }
  } else {
    // Bonetrus Nível 2 Execution:
    // "Ao atacar inimigos afligidos por CONGELAR os executam caso tenha 12 ou menos de Vida"
    const isFrozen = defender.conditions.has('congelado');
    const isDefenderCavaleiroOrFaleziel =
      (defender.templateId === 'm_cavaleiro_sem_nome' ||
        defender.templateId === 'm_faleziel' ||
        Boolean(defender.isRevealedFaleziel)) &&
      defender.silencedRounds === 0;
    const livingDefenderAllies = (defenderBoard || []).filter(
      (u) => u.instanceId !== defender.instanceId && u.hp > 0
    );
    const shouldShareCavaleiroDamage =
      isDefenderCavaleiroOrFaleziel &&
      livingDefenderAllies.length > 0 &&
      !isDefenderVilmaImmuneToFire &&
      !isDefenderCeliaImmuneToIce &&
      !isDefenderZaelImmuneToMagicOrCosmic &&
      (preMitigationTotalDamage > 0 || totalSombrioTrueDamage > 0 || totalCritTrueDamage > 0);

    if (isBonetrusLvl2 && isFrozen && defender.hp <= 12) {
      if (hasActiveBerserker(defender)) {
        defender.hp = 1;
        if (defender.element === 'Cósmico' || defender.sapience != null) {
          defender.sapience = 1;
        }
        berserkerSavedDefender = true;
        extraEffectsDesc.push(
          `[💢 BERSERKER IMORTAL: ${defender.name} resistiu à Execução Gélida de Bonetrus permanecendo com 1 de Vida! Apenas OBLITERAR ou Silêncio podem eliminá-lo!]`
        );
      } else {
        defender.hp = 0;
        defenderDied = true;
        extraEffectsDesc.push(`[💀❄️ EXECUÇÃO GÉLIDA: Bonetrus (Nível 2) executou ${defender.name} congelado instantaneamente (Vida <= 12)!]`);
      }
    } else if (shouldShareCavaleiroDamage) {
      // Cavaleiro sem Nome / Faleziel: divide igualmente o dano de ataques diretos de combate entre si e todos os aliados na mesa;
      // a Tenacidade (e Aliança Angiris) mitiga individualmente a parcela normal recebida por cada unidade;
      // danos Verdadeiros/Diretos (Crítico e Sombrio) ignoram mitigadores e Escudo!
      const participants = [defender, ...livingDefenderAllies];
      const shareCount = participants.length;
      const rawSharePerUnit = roundGameValue(preMitigationTotalDamage / shareCount);
      const rawSombrioTrueSharePerUnit =
        totalSombrioTrueDamage > 0 ? roundGameValue(totalSombrioTrueDamage / shareCount) : 0;
      const rawCritTrueSharePerUnit =
        totalCritTrueDamage > 0 ? roundGameValue(totalCritTrueDamage / shareCount) : 0;
      cavaleiroShareSourceId = defender.instanceId;
      cavaleiroShareSide = 'defender';

      let summedSharedDamage = 0;
      const shareLogParts: string[] = [];
      for (const unit of participants) {
        const unitVilmaImmune =
          (unit.templateId === 'm_vilma' || unit.name.toLowerCase().includes('vilma')) &&
          hasCardClass(attacker, 'Fogo') &&
          unit.silencedRounds === 0;
        const unitCeliaImmune =
          (unit.templateId === 'm_celia' ||
            unit.name.toLowerCase().includes('celia') ||
            unit.name.toLowerCase().includes('célia')) &&
          hasCardClass(attacker, 'Gelo') &&
          unit.silencedRounds === 0;
        const unitZaelImmune =
          (unit.templateId === 'n_zael' || unit.name.toLowerCase().includes('zael')) &&
          (hasCardClass(attacker, 'Mágico') || hasCardClass(attacker, 'Cósmico')) &&
          unit.silencedRounds === 0;

        if (
          isOSolLevel2Immortal(unit) ||
          isALuaLevel2Supreme(unit) ||
          unit.conditions.has('imunidade') ||
          unitVilmaImmune ||
          unitCeliaImmune ||
          unitZaelImmune
        ) {
          cavaleiroDamageShared.push({ unitId: unit.instanceId, unitName: unit.name, damage: 0, died: false });
          shareLogParts.push(`${unit.name} (Imune)`);
          continue;
        }
        if (unit.instanceId !== defender.instanceId && unit.conditions.has('barreira')) {
          unit.conditions.delete('barreira');
          removeCardConditionSource(unit, 'barreira');
          cavaleiroDamageShared.push({ unitId: unit.instanceId, unitName: unit.name, damage: 0, died: false });
          shareLogParts.push(`${unit.name} (Barreira)`);
          continue;
        }

        const unitHasTen = unit.conditions.has('tenacidade');
        const unitHasAng = hasAliancaAngiris(unit, defenderBoard);
        let mult = unitHasTen && unitHasAng ? 0.325 : unitHasTen ? 0.65 : unitHasAng ? 0.5 : 1;
        if (isLunarioSilverSkinActive(unit)) {
          mult *= 0.85;
        }
        const unitDmg = roundGameValue(rawSharePerUnit * mult);

        applyUnifiedDamage(unit, unitDmg, false);
        const unitTrueDmg = rawSombrioTrueSharePerUnit + rawCritTrueSharePerUnit;
        if (unitTrueDmg > 0) {
          applyUnifiedDamage(unit, unitTrueDmg, true);
        }

        const unitTotal = unitDmg + unitTrueDmg;
        summedSharedDamage += unitTotal;
        cavaleiroDamageShared.push({
          unitId: unit.instanceId,
          unitName: unit.name,
          damage: unitTotal,
          died: unit.hp <= 0,
        });
        shareLogParts.push(`${unit.name} (-${unitTotal}${unitHasTen ? ' 🛡️' : ''})`);
      }
      totalAttackerDamage = summedSharedDamage;
      defenderDied = defender.hp <= 0;
      extraEffectsDesc.push(
        `[🛡️⚔️ PARTILHA DE DANO (${defender.name}): ${preMitigationTotalDamage} dividido entre ${shareCount} aliados (base ${rawSharePerUnit}/unid., mitigado por Tenacidade) → ${shareLogParts.join(', ')}!]`
      );
    } else {
      // Resolução Oficial Vida Unificada + Condição ESCUDO:
      // 1) Dano normal passa pelo `if (escudo)` (se ativa, absorve antes da Vida; senão atinge 100% na Vida)
      // 2) Crítico (+50% Dano Total) e Sombrio (+50% Poder) entram como Dano Verdadeiro/Direto na Vida (ignoram Escudo e mitigadores, exceto Barreira)
      if (isDefenderVilmaImmuneToFire) {
        extraEffectsDesc.push(`[🔥🛡️ Imune a Fogo: ${defender.name} anulou todo o dano de FOGO de ${attacker.name}!]`);
      } else if (isDefenderCeliaImmuneToIce) {
        extraEffectsDesc.push(`[❄️🛡️ Imune a Gelo: ${defender.name} anulou todo o dano de GELO de ${attacker.name}!]`);
      } else if (isDefenderZaelImmuneToMagicOrCosmic) {
        extraEffectsDesc.push(`[🪽✨ Imune a Mágico/Cósmico: ${defender.name} anulou completamente o dano ${attacker.element} de ${attacker.name}!]`);
      } else if (isDefenderKadegronImmuneToMagic) {
        extraEffectsDesc.push(`[🐉✨ Escamas Rúnicas: ${defender.name} anulou todo o dano MÁGICO de ${attacker.name}!]`);
      } else {
        const normalHit = applyUnifiedDamage(defender, totalAttackerDamage, false);
        if (normalHit.berserkerSaved) berserkerSavedDefender = true;
        if (normalHit.shieldAbsorbed > 0) {
          extraEffectsDesc.push(
            `[🛡️ Condição Escudo: absorveu ${normalHit.shieldAbsorbed} de dano em ${defender.name}${normalHit.shieldBroken ? ' (Escudo quebrado!)' : ` (restam ${defender.shieldAmount ?? 0})`}!]`
          );
        }
        if (totalCritTrueDamage > 0) {
          const critHit = applyUnifiedDamage(defender, totalCritTrueDamage, true);
          if (critHit.berserkerSaved) berserkerSavedDefender = true;
          extraEffectsDesc.push(
            `[🎯💥 CRÍTICO VERDADEIRO: +${totalCritTrueDamage} de dano direto (50% do Dano Total) ignorou Escudo e mitigadores direto na Vida de ${defender.name}!]`
          );
        }
        if (totalSombrioTrueDamage > 0) {
          const sombrioHit = applyUnifiedDamage(defender, totalSombrioTrueDamage, true);
          if (sombrioHit.berserkerSaved) berserkerSavedDefender = true;
          extraEffectsDesc.push(
            `[🌑🎯 Dano Verdadeiro Sombrio: +${totalSombrioTrueDamage} de dano direto (50% do Poder) ignorou Escudo e mitigadores na Vida de ${defender.name}!]`
          );
        }
        if (berserkerSavedDefender) {
          extraEffectsDesc.push(
            `[💢 BERSERKER: ${defender.name} recusou-se a cair e permaneceu imortal com 1 de Vida!]`
          );
        }
        defenderDied = defender.hp <= 0;
      }
    }

    // Herox, o Vigilante (T3 Cósmico): EXECUTA inimigos com 15 ou menos de Vida atual ao serem atacados,
    // mesmo que o dano seja mitigado por Escudo ou outros mitigadores (respeita Imunidade / Berserker / O Sol Lv2 / A Lua Lv2).
    const isHeroxAttacker =
      (attacker.templateId === 'g_herox' || attacker.name.toLowerCase().includes('herox')) &&
      attacker.silencedRounds === 0;
    if (isHeroxAttacker && (defenderPreHp <= 15 || (defender.hp > 0 && defender.hp <= 15))) {
      if (
        defender.conditions.has('imunidade') ||
        isOSolLevel2Immortal(defender) ||
        isALuaLevel2Supreme(defender)
      ) {
        if (!defenderDied) {
          extraEffectsDesc.push(
            `[🌟 Imunidade: ${defender.name} resistiu à Execução Cósmica de ${attacker.name}!]`
          );
        }
      } else if (hasActiveBerserker(defender)) {
        defender.hp = 1;
        if (defender.element === 'Cósmico' || defender.sapience != null) {
          defender.sapience = 1;
        }
        berserkerSavedDefender = true;
        defenderDied = false;
        extraEffectsDesc.push(
          `[💢 BERSERKER IMORTAL: ${defender.name} resistiu à Execução Cósmica de ${attacker.name} com 1 de Vida! Apenas OBLITERAR ou Silêncio superam Berserker!]`
        );
      } else {
        heroxCosmicExecuted = true;
        defender.hp = 0;
        if (defender.element === 'Cósmico' || defender.sapience != null) {
          defender.sapience = 0;
        }
        defenderDied = true;
        extraEffectsDesc.push(
          `[🌌⚔️ EXECUÇÃO CÓSMICA! A Espada Cósmica de ${attacker.name} partiu ${defender.name} ao meio (Vida atual ≤ 15), executando-a mesmo através de Escudo e mitigadores!]`
        );
      }
    }

    // Bonetrus Nível 2 Solo Attack Splash Damage:
    // "Se Bonetrus for designado sozinho para um ataque ele causa dano em TODAS as unidades da mesa inimiga além da carta que defende seu ataque. Na unidade que o defende ele causa 100% do seu dano, nas demais causa 50%."
    if (isBonetrusLvl2 && isAttackerSolo && defenderBoard && defenderBoard.length > 0) {
      const baseSplashDamage = roundGameValue(totalAttackerDamage * 0.5);
      if (baseSplashDamage > 0) {
        const otherEnemies = defenderBoard.filter((u) => u.instanceId !== defender.instanceId && u.hp > 0);
        const hitLogNames: string[] = [];
        for (const otherEnemy of otherEnemies) {
          const isOtherCeliaImmune =
            (otherEnemy.templateId === 'm_celia' ||
              otherEnemy.name.toLowerCase().includes('celia') ||
              otherEnemy.name.toLowerCase().includes('célia')) &&
            otherEnemy.silencedRounds === 0;
          if (
            otherEnemy.conditions.has('imunidade') ||
            isOtherCeliaImmune ||
            isOSolLevel2Immortal(otherEnemy) ||
            isALuaLevel2Supreme(otherEnemy)
          ) {
            continue;
          }
          const silverSkin = applyLunarioSilverSkinReduction(otherEnemy, baseSplashDamage);
          const splashDamage = silverSkin.finalDamage;
          applyUnifiedDamage(otherEnemy, splashDamage, false);
          bonetrusCleavedIds.push(otherEnemy.instanceId);
          hitLogNames.push(`${otherEnemy.name} (-${splashDamage}${silverSkin.mitigated ? ' 🌔' : ''})`);
        }
        if (hitLogNames.length > 0) {
          extraEffectsDesc.push(`[❄️🌪️ NEVASCA DEVASTADORA: Bonetrus atacou sozinho e varreu o campo com 50% de dano em: ${hitLogNames.join(', ')}!]`);
        }
      }
    }
  }

  // Verificador Antecipado — Passiva Fúria do Dragão (Atacante):
  // Se o ataque garantiu a eliminação do defensor (mesmo que o defensor possua Ressurreição ou O Mesofênix),
  // ativa +5 de Poder e desperta/renova BERSERKER ANTES do rebote para impedir uma eliminação no contra-ataque.
  const dragonFuryTriggers: Array<{
    dragonId: string;
    dragonName: string;
    element: ElementType;
    side: 'attacker' | 'defender';
    victimName: string;
  }> = [];
  let attackerDragonFuryTriggered = false;
  let berserkerTriggeredPreRebound = false;

  if (
    defenderDied &&
    !attackerFriendlyFireTarget &&
    attacker.hp > 0 &&
    isDragonCard(attacker) &&
    attacker.silencedRounds === 0
  ) {
    const fury = applyDragonFuryOnKill(attacker, defender.name);
    if (fury.triggered) {
      attackerDragonFuryTriggered = true;
      berserkerTriggeredPreRebound = fury.berserkerApplied;
      dragonFuryTriggers.push({
        dragonId: attacker.instanceId,
        dragonName: attacker.name,
        element: attacker.element,
        side: 'attacker',
        victimName: defender.name,
      });
      extraEffectsDesc.push(
        `[🐉🔥 FÚRIA DO DRAGÃO: ${attacker.name} eliminou ${defender.name}, ganhou +5 de Poder (${fury.powerBefore} → ${fury.powerAfter}) e ${
          fury.berserkerApplied
            ? fury.renewed
              ? 'renovou BERSERKER antes do rebote até o fim da próxima rodada!'
              : 'despertou BERSERKER antes do rebote até o fim da próxima rodada!'
            : 'teve Berserker bloqueado pelo Voto do Silêncio!'
        }]`
      );
    }
  }

  // Tiryu (Atacante): Auto-flagelar (-5 Sapiência) aplicado após Roubo de Vida e eventual Berserker pré-rebote
  if (attacker.templateId === 'm_tiryu' && attacker.silencedRounds === 0) {
    const tiryuAtkBerserker = hasActiveBerserker(attacker) && attacker.hp > 0;
    const rawAtkHp = attacker.hp - 5;
    if (tiryuAtkBerserker && rawAtkHp <= 0) {
      attacker.hp = 1;
      berserkerSavedAttacker = true;
    } else {
      attacker.hp = Math.max(0, rawAtkHp);
    }
    attacker.sapience = attacker.hp;
    tiryuAttackerSelfHarm = true;
  }

  // Defender applies REBOTE (Contra-ataque com 50% do seu dano calculado, aplicado apenas uma vez mesmo em Ataque Duplo)
  // Unidades sob efeito de SONO não conseguem aplicar rebote!
  const isDefenderSleeping = defender.conditions.has('dormindo');
  const defenderBaseDmg = isDefenderSleeping
    ? 0
    : calculateCombatDamage(
        defender,
        attacker.element,
        attacker.element === 'Neutro',
        votoSilencioActive,
        defenderBoard,
        attacker
      );
  let reboundDamage = isDefenderSleeping ? 0 : roundGameValue(defenderBaseDmg * 0.5);

  // Aliança Angiris: Defender deals +50% on rebound
  if (defenderAngiris && !isDefenderSleeping) {
    reboundDamage = roundGameValue(reboundDamage * 1.5);
  }

  // Vilma, a Bruxa do Fogo: Imune a dano de FOGO (inclusive no rebote contra defensores de Fogo)
  const isAttackerVilmaImmuneToFire =
    (attacker.templateId === 'm_vilma' || attacker.name.toLowerCase().includes('vilma')) &&
    hasCardClass(defender, 'Fogo') &&
    attacker.silencedRounds === 0;
  // Celia, a Bruxa do Gelo: Imune a dano de GELO (inclusive no rebote contra defensores de Gelo)
  const isAttackerCeliaImmuneToIce =
    (attacker.templateId === 'm_celia' ||
      attacker.name.toLowerCase().includes('celia') ||
      attacker.name.toLowerCase().includes('célia')) &&
    hasCardClass(defender, 'Gelo') &&
    attacker.silencedRounds === 0;
  // Zael, o Arcanjo: Imune a dano MÁGICO e CÓSMICO (inclusive no rebote)
  const isAttackerZaelImmuneToMagicOrCosmic =
    (attacker.templateId === 'n_zael' || attacker.name.toLowerCase().includes('zael')) &&
    (hasCardClass(defender, 'Mágico') || hasCardClass(defender, 'Cósmico')) &&
    attacker.silencedRounds === 0;
  // Kadegron, o Dragão: Escamas Rúnicas — Imune a dano MÁGICO (inclusive no rebote)
  const isAttackerKadegronImmuneToMagic =
    isKadegronMagicImmune(attacker) && hasCardClass(defender, 'Mágico');
  if (
    isAttackerVilmaImmuneToFire ||
    isAttackerCeliaImmuneToIce ||
    isAttackerZaelImmuneToMagicOrCosmic ||
    isAttackerKadegronImmuneToMagic
  ) {
    reboundDamage = 0;
  }

  // Pcie (30% chance de bloquear rebote ao atacar) e Tyn (40% chance de esquivar do rebote ao atacar):
  let attackerPcieBlockedRebound = false;
  let attackerTynDodgedRebound = false;
  const isAttackerPcie =
    (attacker.templateId === 'g_pcie' || attacker.name.toLowerCase().includes('pcie')) &&
    attacker.silencedRounds === 0;
  const isAttackerTyn =
    (attacker.templateId === 'n_tyn' || attacker.name.toLowerCase().includes('tyn')) &&
    attacker.silencedRounds === 0;

  if (reboundDamage > 0 && isAttackerPcie && Math.random() < 0.3) {
    reboundDamage = 0;
    attackerPcieBlockedRebound = true;
  } else if (reboundDamage > 0 && isAttackerTyn && Math.random() < 0.4) {
    reboundDamage = 0;
    attackerTynDodgedRebound = true;
  }

  // Barreira do Atacante contra o Rebote:
  const attackerHadBarreira = attacker.conditions.has('barreira') && reboundDamage > 0;
  if (attackerHadBarreira && reboundDamage > 0) {
    attacker.conditions.delete('barreira');
    removeCardConditionSource(attacker, 'barreira');
    reboundDamage = 0;
  }

  // Check Torpor / Entorpecer (35% Friendly Fire) for Defender:
  const defenderHasTorpor =
    (defender.conditions.has('entorpecer') || defender.conditions.has('torpor') || (defender.entorpecerRoundsRemaining != null && defender.entorpecerRoundsRemaining > 0)) &&
    defender.silencedRounds === 0;

  let defenderFriendlyFireTarget: CardInstance | null = null;
  if (defenderHasTorpor && Math.random() < 0.35) {
    const allies = (defenderBoard || []).filter((c) => c.instanceId !== defender.instanceId && c.hp > 0);
    if (allies.length > 0) {
      defenderFriendlyFireTarget = allies[Math.floor(Math.random() * allies.length)];
    }
  }

  let attackerLunarioSilverSkin = false;
  if (defenderFriendlyFireTarget) {
    // Rebound hit ally instead of attacker
    const silverAlly = applyLunarioSilverSkinReduction(defenderFriendlyFireTarget, reboundDamage);
    const allyRebound = silverAlly.finalDamage;
    applyUnifiedDamage(defenderFriendlyFireTarget, allyRebound, false);
    reboundDamage = 0;
  } else {
    // Attacker mitigation against rebound (Tenacidade, Aliança Angiris e Pele de Prata de Lunario):
    const attackerHasTenacidade = attacker.conditions.has('tenacidade');
    if (attackerHasTenacidade && attackerAngiris) {
      reboundDamage = roundGameValue(reboundDamage * 0.325);
    } else if (attackerHasTenacidade) {
      reboundDamage = roundGameValue(reboundDamage * 0.65);
    } else if (attackerAngiris) {
      reboundDamage = roundGameValue(reboundDamage * 0.5);
    }
    if (reboundDamage > 0 && isLunarioSilverSkinActive(attacker)) {
      reboundDamage = roundGameValue(reboundDamage * 0.85);
      attackerLunarioSilverSkin = true;
    }

    // Rebound damage passes through `if (escudo)` else hits HP integrally (respeitando Berserker)
    const reboundHit = applyUnifiedDamage(attacker, reboundDamage, false);
    if (reboundHit.berserkerSaved) {
      berserkerSavedAttacker = true;
      extraEffectsDesc.push(
        `[💢 BERSERKER: ${attacker.name} resistiu ao rebote permanecendo imortal com 1 de Vida!]`
      );
    }
  }
  const attackerDied = attacker.hp <= 0;

  let desc = '';
  if (attackerFriendlyFireTarget) {
    desc = `🌀 TORPOR DESORIENTADOR! ${attacker.name} ficou confuso pelo Torpor e atacou sua aliada ${attackerFriendlyFireTarget.name} (${totalAttackerDamage} dano)!`;
  } else {
    desc = `${umaelBoltDesc ? `${umaelBoltDesc} ` : ''}${attacker.name} atacou ${defender.name} (${totalAttackerDamage} dano${hasDoubleAttack ? ' [Ataque Duplo: 2x golpes]' : ''}${isHelioLvl2 && isAttackerSolo ? ' [☀️ Hélio Nível 2: Ataque Solo Dobrado!]' : ''}).`;
    if (extraEffectsDesc.length > 0) {
      desc += ' ' + extraEffectsDesc.join(' ');
    }
  }

  if (defenderFriendlyFireTarget) {
    desc += ` [🌀 TORPOR DEFENSIVO! ${defender.name} desferiu seu contra-ataque confuso contra a unidade aliada ${defenderFriendlyFireTarget.name}!]`;
  } else if (isDefenderSleeping) {
    desc += ` [💤 SONO: ${defender.name} está dormindo e não conseguiu aplicar rebote!]`;
  } else if (attackerPcieBlockedRebound) {
    desc += ` [🛡️ BLOQUEIO PERFEITO: O escudo mágico de ${attacker.name} bloqueou completamente o rebote de ${defender.name}!]`;
  } else if (attackerTynDodgedRebound) {
    desc += ` [⚡ ESQUIVA RELÂMPAGO: ${attacker.name} desviou completamente do rebote de ${defender.name}!]`;
  } else {
    desc += ` ${defender.name} aplicou rebote (${reboundDamage} dano).`;
  }

  if (isAttackerZaelImmuneToMagicOrCosmic) {
    desc += ` [🪽✨ Imune a Mágico/Cósmico: ${attacker.name} anulou o rebote ${defender.element} de ${defender.name}!]`;
  }
  if (defenderHadBarreira) {
    desc += ` [🛡️✨ BARREIRA: ${defender.name} absorveu o primeiro golpe com sua Barreira Celestial!]`;
  }
  if (attackerHadBarreira && reboundDamage === 0) {
    desc += ` [🛡️✨ BARREIRA: ${attacker.name} bloqueou o dano do rebote!]`;
  }
  if (attacker.templateId === 'm_tiryu' && attacker.silencedRounds === 0) {
    desc += ` [🩸 Auto-flagelar: Tiryu perdeu 5 de Sapiência ao atacar]`;
  }
  if (defender.templateId === 'm_tiryu' && defender.silencedRounds === 0) {
    desc += ` [🩸 Auto-flagelar: Tiryu perdeu 5 de Sapiência ao defender]`;
  }
  if (defenderHasTenacidade && defenderAngiris) {
    desc += ` [🛡️⚡ Tenacidade + Aliança Angiris: -67,5% Dano Geral]`;
  } else if (defenderHasTenacidade) {
    desc += ` [🛡️ Tenacidade: -35% Dano]`;
  } else if (defenderAngiris) {
    desc += ` [Aliança Angiris: -50% Dano Recebido]`;
  }

  if (attackerHasLifeSteal && !attackerFriendlyFireTarget) {
    desc += ` [🩸 Roubo de Vida: ${attacker.name} recuperou vida no ataque]`;
  }

  if (bravuraPierce && !attackerFriendlyFireTarget) {
    desc += ` Bravura ativada! O dano excedente atingiu a vida do jogador (-${directPlayerDamage} HP${defenderTenacidadeActive ? ' [-35% Tenacidade]' : ''})!`;
  }

  // Kyn & Bimo: Ao atacar, atordoam o defensor até o fim da próxima rodada (respeita Imunidade)
  let kynBimoBonk = false;
  if (
    (attacker.templateId === 'n_kyn' ||
      attacker.templateId === 'n_bimo' ||
      attacker.name.toLowerCase() === 'kyn' ||
      attacker.name.toLowerCase() === 'bimo') &&
    attacker.silencedRounds === 0 &&
    !attackerFriendlyFireTarget
  ) {
    kynBimoBonk = true;
    if (!defenderDied && !defender.conditions.has('imunidade')) {
      defender.conditions.add('atordoado');
      setCardConditionSource(defender, 'atordoado', 'unidade_inimiga', attacker.name);
      defender.stunRoundsRemaining = 1;
      desc += ` [⚡ Atordoamento Telúrico: ${attacker.name} atordoou ${defender.name} até o fim da próxima rodada!]`;
    }
  }

  // Passiva Global da Classe Elétrico (Patch 1.3):
  // O primeiro ataque de toda unidade elétrica sempre atordoa a carta inimiga na rodada seguinte.
  if (hasCardClass(attacker, 'Elétrico') && !attacker.hasFirstAttacked && attacker.silencedRounds === 0 && !defenderDied && !attackerFriendlyFireTarget) {
    attacker.hasFirstAttacked = true;
    if (!defender.conditions.has('imunidade')) {
      defender.conditions.add('atordoado');
      setCardConditionSource(defender, 'atordoado', 'unidade_inimiga', `${attacker.name} (Passiva Elétrico)`);
      defender.stunRoundsRemaining = 1;
      desc += ` [⚡ Choque de Classe Elétrica: Primeiro ataque de ${attacker.name} atordoou ${defender.name} para a próxima rodada!]`;
    } else {
      desc += ` [🌟 Imunidade: ${defender.name} resistiu ao atordoamento elétrico!]`;
    }
  }

  // Lucent (Divino): Consome Torpor do alvo atingido e converte em Queimadura por 2 rodadas
  const isAttackerLucent =
    (attacker.templateId === 'g_lucent' || attacker.name.trim().toLowerCase() === 'lucent') &&
    attacker.silencedRounds === 0;
  const defenderHadTorporForLucent =
    defender.conditions.has('entorpecer') ||
    defender.conditions.has('torpor') ||
    (defender.entorpecerRoundsRemaining != null && defender.entorpecerRoundsRemaining > 0);
  const lucentTorporConvert = Boolean(isAttackerLucent && defenderHadTorporForLucent && !attackerFriendlyFireTarget);
  if (lucentTorporConvert) {
    defender.conditions.delete('entorpecer');
    defender.conditions.delete('torpor');
    defender.entorpecerRoundsRemaining = 0;
    defender.atlazielTorporSourceSide = undefined;
    removeCardConditionSource(defender, 'entorpecer');
    if (!defenderDied) {
      const isDefenderVilma =
        (defender.templateId === 'm_vilma' || defender.name.toLowerCase().includes('vilma')) &&
        defender.silencedRounds === 0;
      if (defender.element === 'Cósmico' && defender.silencedRounds === 0) {
        desc += ` [☀️ Lucent: Causou 2x de dano e consumiu o Torpor de ${defender.name} (Cósmico é imune a Queimadura)!]`;
      } else if (isDefenderVilma) {
        desc += ` [☀️ Lucent: Causou 2x de dano e consumiu o Torpor de ${defender.name} (Vilma é imune a Queimadura)!]`;
      } else if (defender.conditions.has('imunidade')) {
        desc += ` [☀️ Lucent: Causou 2x de dano e consumiu o Torpor de ${defender.name} (Imunidade bloqueou a Queimadura)!]`;
      } else {
        defender.conditions.add('queimadura');
        setCardConditionSource(defender, 'queimadura', 'unidade_inimiga', attacker.name);
        defender.burnTurnsRemaining = 2;
        desc += ` [☀️🔥 Purificação Ardente: Lucent causou 2x de dano, consumiu o TORPOR de ${defender.name} e aplicou QUEIMADURA por 2 rodadas!]`;
      }
    } else {
      desc += ` [☀️🔥 Purificação Ardente: Lucent causou 2x de dano e consumiu o TORPOR de ${defender.name}!]`;
    }
  }

  // Incineração / Queimadura nos ataques de Gael, Leo e Inariel (Cósmicos e Imunes não recebem Queimadura)
  const appliesQueimadura =
    ((attacker.templateId === 'g_gael' ||
      attacker.templateId === 'g_leo' ||
      attacker.templateId === 'm_inariel') &&
      attacker.silencedRounds === 0);

  const inarielFireHit =
    (attacker.templateId === 'm_inariel' || attacker.name.toLowerCase().includes('inariel')) &&
    attacker.silencedRounds === 0 &&
    !attackerFriendlyFireTarget &&
    totalAttackerDamage > 0;

  if (appliesQueimadura && !defenderDied && !attackerFriendlyFireTarget) {
    const isDefenderVilma =
      (defender.templateId === 'm_vilma' || defender.name.toLowerCase().includes('vilma')) &&
      defender.silencedRounds === 0;
    if (defender.element === 'Cósmico' && defender.silencedRounds === 0) {
      desc += ` [🧬 Cósmico: ${defender.name} é imune a Queimadura!]`;
    } else if (isDefenderVilma) {
      desc += ` [🔥🛡️ Imune a Fogo: ${defender.name} é imune a Queimadura!]`;
    } else if (defender.conditions.has('imunidade')) {
      desc += ` [🌟 Imunidade: ${defender.name} resistiu à Queimadura!]`;
    } else {
      defender.conditions.add('queimadura');
      setCardConditionSource(defender, 'queimadura', 'unidade_inimiga', attacker.name);
      defender.burnTurnsRemaining = 2;
      desc += ` [🔥 Queimadura: ${defender.name} começou a queimar (4 de dano por rodada)!]`;
    }
  }

  // Sangramento em ataques: Gangnyr, Moira, Tiryu e Titano (Nível 2)
  const isGangnyrAttacker =
    (attacker.templateId === 'g_gangnyr' || attacker.name.toLowerCase().includes('gangnyr')) &&
    attacker.silencedRounds === 0;
  const isMoiraAttacker =
    (attacker.templateId === 'm_moira' || attacker.name.toLowerCase().includes('moira')) &&
    attacker.silencedRounds === 0;
  const isTiryuAttacker =
    (attacker.templateId === 'm_tiryu' || attacker.name.toLowerCase().includes('tiryu')) &&
    attacker.silencedRounds === 0;
  const isTitanoLvl2Attacker =
    (attacker.templateId === 'm_titano' || attacker.name.toLowerCase().includes('titano')) &&
    attacker.level === 2 &&
    attacker.silencedRounds === 0;

  let bleedAppliedToDefender = false;
  let hemorrhageTriggeredDefender = false;
  let hemorrhageDamageDealt = 0;
  if (
    (isGangnyrAttacker || isMoiraAttacker || isTiryuAttacker || isTitanoLvl2Attacker) &&
    !defenderDied &&
    !attackerFriendlyFireTarget
  ) {
    if (defender.conditions.has('imunidade') || isOSolLevel2Immortal(defender) || isALuaLevel2Supreme(defender)) {
      desc += ` [🌟 Imunidade: ${defender.name} resistiu ao Sangramento de ${attacker.name}!]`;
    } else {
      const bleedHits = hasDoubleAttack ? 2 : 1;
      let bleedRoundsExtendedThisAttack = false;
      let renewalMarksAddedThisAttack = 0;
      for (let hitIdx = 0; hitIdx < bleedHits; hitIdx++) {
        if (defender.hp <= 0) break;

        const isCurrentlyBleeding =
          defender.conditions.has('sangramento') || (defender.sangramentoRoundsRemaining ?? 0) > 0;

        if (!isCurrentlyBleeding) {
          // 1ª aplicação (ou reaplicação após sangramento expirar/detonar):
          // Ativa Sangramento por 2 rodadas com +0 marcas (preservando eventuais marcas intercaladas anteriores).
          // A 1ª marca só acumula ao receber dano de Sangramento na rodada ou em uma renovação enquanto já estiver ativo.
          defender.conditions.add('sangramento');
          defender.sangramentoRoundsRemaining = 2;
          setCardConditionSource(defender, 'sangramento', 'unidade_inimiga', attacker.name);
          bleedRoundsExtendedThisAttack = true;
        } else {
          // Renovação: alvo JÁ está com Sangramento ativo -> renova duração e acumula +1 marca extra de Hemorragia!
          if (!bleedRoundsExtendedThisAttack) {
            defender.sangramentoRoundsRemaining = (defender.sangramentoRoundsRemaining || 0) + 2;
            bleedRoundsExtendedThisAttack = true;
          } else {
            defender.sangramentoRoundsRemaining = Math.max(defender.sangramentoRoundsRemaining || 0, 2);
          }
          defender.conditions.add('sangramento');
          setCardConditionSource(defender, 'sangramento', 'unidade_inimiga', attacker.name);

          defender.sangramentoMarks = (defender.sangramentoMarks || 0) + 1;
          renewalMarksAddedThisAttack += 1;

          if (defender.sangramentoMarks >= 4) {
            const hitHemo = Math.max(1, roundGameValue(defender.maxHp * 0.30));
            const hemoBerserkerProtected = hasActiveBerserker(defender) && defender.hp > 0;
            const rawNextHp = defender.hp - hitHemo;
            if (hemoBerserkerProtected && rawNextHp <= 0) {
              defender.hp = 1;
              berserkerSavedDefender = true;
            } else {
              defender.hp = Math.max(0, rawNextHp);
            }
            if (defender.element === 'Cósmico' || defender.sapience != null) {
              defender.sapience = defender.hp;
            }
            defender.sangramentoMarks = 0;
            defender.sangramentoRoundsRemaining = 0;
            defender.conditions.delete('sangramento');
            removeCardConditionSource(defender, 'sangramento');
            hemorrhageTriggeredDefender = true;
            hemorrhageDamageDealt += hitHemo;
            bleedRoundsExtendedThisAttack = false;

            if (defender.hp <= 0) {
              defenderDied = true;
              break;
            }
          }
        }
      }

      bleedAppliedToDefender = defender.conditions.has('sangramento');
      if (hemorrhageTriggeredDefender) {
        desc += ` [💔🩸 HEMORRAGIA ACELERADA! ${attacker.name} completou a 4ª marca de Sangramento em ${defender.name}, causando ${hemorrhageDamageDealt} de dano direto na Vida (30% da Vida Máxima, ignorando Escudo) e resetando as marcas!${
          bleedAppliedToDefender
            ? ` (2º golpe reaplicou Sangramento: ${defender.sangramentoRoundsRemaining}r · Marcas: ${defender.sangramentoMarks || 0}/4)`
            : ''
        }]`;
      } else if (renewalMarksAddedThisAttack > 0) {
        desc += ` [🩸 ${attacker.name}: Renovou SANGRAMENTO em ${defender.name} (+${renewalMarksAddedThisAttack} marca${
          renewalMarksAddedThisAttack > 1 ? 's' : ''
        } de Hemorragia${hasDoubleAttack ? ' · Ataque-Duplo' : ''} · Total: ${defender.sangramentoRoundsRemaining}r · Marcas: ${
          defender.sangramentoMarks || 0
        }/4)!]`;
      } else {
        desc += ` [🩸 ${attacker.name}: ${defender.name} recebeu SANGRAMENTO por 2 rodadas (10% Vida Máx/rodada direto na Vida · Marcas: ${
          defender.sangramentoMarks || 0
        }/4)!]`;
      }
    }
  }

  // Titano (Nível 1): Causar dano a unidades afligidas por SANGRAMENTO as ENFRAQUECE (-40% dano) por 2 rodadas (atacando ou defendendo).
  const titanoWeakenTargetIds: string[] = [];
  const isTitanoAttackerUnit =
    (attacker.templateId === 'm_titano' || attacker.name.toLowerCase().includes('titano')) &&
    attacker.silencedRounds === 0;
  if (
    isTitanoAttackerUnit &&
    !attackerFriendlyFireTarget &&
    combinedTotalDamage > 0 &&
    defenderHadSangramento
  ) {
    if (!defender.conditions.has('imunidade')) {
      defender.conditions.add('enfraquecido');
      defender.enfraquecidoRoundsRemaining = Math.max(defender.enfraquecidoRoundsRemaining || 0, 2);
      setCardConditionSource(defender, 'enfraquecido', 'unidade_inimiga', attacker.name);
      titanoWeakenTargetIds.push(defender.instanceId);
      desc += ` [🌊🔻 ENFRAQUECER: ${attacker.name} golpeou ${defender.name} sob SANGRAMENTO e a ENFRAQUECEU (-40% dano) por 2 rodadas!]`;
    }
  }

  const isTitanoDefenderUnit =
    (defender.templateId === 'm_titano' || defender.name.toLowerCase().includes('titano')) &&
    defender.silencedRounds === 0;
  if (
    isTitanoDefenderUnit &&
    !defenderDied &&
    !defenderFriendlyFireTarget &&
    !isDefenderSleeping &&
    reboundDamage > 0 &&
    attackerHadSangramento
  ) {
    if (!attacker.conditions.has('imunidade')) {
      attacker.conditions.add('enfraquecido');
      attacker.enfraquecidoRoundsRemaining = Math.max(attacker.enfraquecidoRoundsRemaining || 0, 2);
      setCardConditionSource(attacker, 'enfraquecido', 'unidade_inimiga', defender.name);
      titanoWeakenTargetIds.push(attacker.instanceId);
      desc += ` [🌊🔻 ENFRAQUECER: ${defender.name} contra-atacou ${attacker.name} sob SANGRAMENTO e a ENFRAQUECEU (-40% dano) por 2 rodadas!]`;
    }
  }

  if (defenderLunarioSilverSkin) {
    desc += ` [🌔🛡️ Pele de Prata: ${defender.name} reduziu o dano sofrido em 15%!]`;
  }
  if (attackerLunarioSilverSkin) {
    desc += ` [🌔🛡️ Pele de Prata: ${attacker.name} reduziu o dano de rebote em 15%!]`;
  }
  if (isAttackerKadegronImmuneToMagic) {
    desc += ` [🐉✨ Escamas Rúnicas: ${attacker.name} anulou o rebote MÁGICO de ${defender.name}!]`;
  }
  if (attackerValtraxShieldSnapshot && attackerValtraxShieldSnapshot.bonusPercent > 0) {
    desc += ` [🛡️🔥 Égide Flamejante (${attacker.name}): Escudo ${attackerValtraxShieldSnapshot.shieldAmount}/${attackerValtraxShieldSnapshot.shieldMax} (${attackerValtraxShieldSnapshot.shieldPercent}%) → +${attackerValtraxShieldSnapshot.bonusPercent}% Dano Geral!]`;
  }
  if (olgaIgneousBlastDamage > 0 && !attackerFriendlyFireTarget && combinedTotalDamage > 0) {
    desc += ` [🌑💥 Explosão Sombria (Olga): +${olgaIgneousBlastDamage} dano extra (75% do Poder) contra ${defender.name} enfraquecido!]`;
  }
  if (wolemWeakenedBonusTriggered && !attackerFriendlyFireTarget && combinedTotalDamage > 0) {
    if (!defenderDied && !defender.conditions.has('imunidade')) {
      defender.conditions.add('atordoado');
      defender.stunRoundsRemaining = Math.max(defender.stunRoundsRemaining ?? 0, 2);
      setCardConditionSource(defender, 'atordoado', 'unidade_inimiga', attacker.name);
      desc += ` [❄️💫 Golpe Glaciante (Wolem): +30% de dano contra alvo enfraquecido e ATORDOOU ${defender.name} por 2 rodadas!]`;
    } else {
      desc += ` [❄️💫 Golpe Glaciante (Wolem): +30% de dano contra ${defender.name} enfraquecido!]`;
    }
  }
  let plantaCorrosaoAppliedToDefender = false;
  if (
    isPlantaCarnivoraCard(attacker) &&
    attacker.silencedRounds === 0 &&
    !attackerFriendlyFireTarget &&
    !defenderDied &&
    !defender.conditions.has('imunidade')
  ) {
    defender.conditions.add('corrosao');
    defender.corrosaoRoundsRemaining = Math.max(defender.corrosaoRoundsRemaining || 0, 2);
    setCardConditionSource(defender, 'corrosao', 'unidade_inimiga', attacker.name);
    plantaCorrosaoAppliedToDefender = true;
    desc += ` [🪴🧪 Mordida Corrosiva (${attacker.name}): Aplicou CORROSÃO por 2 rodadas em ${defender.name}!]`;
  }

  // Efeitos de Combate das Armas Míticas (Forja Primordial)
  const mythicFireSplashTargetIds: string[] = [];
  let mythicFireSplashDamage = 0;
  const mythicWeaponEffectsApplied: NonNullable<CombatResultDetail['mythicWeaponEffectsApplied']> = [];

  if (attacker.mythicWeaponId && attacker.silencedRounds === 0 && !attackerFriendlyFireTarget) {
    const weaponLabel = attacker.mythicWeaponName || 'Arma Mítica';
    if (attacker.mythicWeaponId === 'token_arma_fogo') {
      if (!defenderDied && !defender.conditions.has('imunidade')) {
        defender.conditions.add('queimadura');
        defender.burnTurnsRemaining = Math.max(defender.burnTurnsRemaining || 0, 2);
        setCardConditionSource(defender, 'queimadura', 'habilidade', weaponLabel);
        mythicWeaponEffectsApplied.push({ weaponId: 'token_arma_fogo', effect: 'queimadura' });
      }
      const splashBase = Math.max(1, roundGameValue(getEffectivePower(attacker, votoSilencioActive) * 0.30));
      if (defenderBoard && defenderBoard.length > 0 && splashBase > 0) {
        const otherEnemies = defenderBoard.filter(
          (u) => u.instanceId !== defender.instanceId && u.hp > 0
        );
        const splashedNames: string[] = [];
        for (const other of otherEnemies) {
          if (other.conditions.has('imunidade')) continue;
          if (other.conditions.has('barreira')) {
            other.conditions.delete('barreira');
            removeCardConditionSource(other, 'barreira');
            splashedNames.push(`${other.name} (Barreira)`);
            mythicFireSplashTargetIds.push(other.instanceId);
            continue;
          }
          let dmg = splashBase;
          if (other.conditions.has('congelado')) dmg = roundGameValue(dmg * 1.5);
          if (other.conditions.has('tenacidade')) dmg = Math.max(1, roundGameValue(dmg * 0.65));
          const hadBerserker =
            other.silencedRounds === 0 &&
            (other.conditions.has('berserker') || (other.berserkerRoundsRemaining ?? 0) > 0);
          applyUnifiedDamage(other, dmg, false);
          if (other.hp <= 0 && hadBerserker) {
            other.hp = 1;
          } else if (other.hp <= 0 && other.conditions.has('ressurreicao')) {
            other.hp = other.maxHp;
            other.conditions.delete('ressurreicao');
            other.permanentRessurreicao = false;
            removeCardConditionSource(other, 'ressurreicao');
          }
          mythicFireSplashTargetIds.push(other.instanceId);
          mythicFireSplashDamage = Math.max(mythicFireSplashDamage, dmg);
          splashedNames.push(`${other.name} (-${dmg})`);
        }
        if (splashedNames.length > 0) {
          desc += ` [🔥🗡️ ${weaponLabel}: Queimadura (2r) + explosão solar (${splashBase}) em ${splashedNames.join(', ')}!]`;
        } else if (!defenderDied && !defender.conditions.has('imunidade')) {
          desc += ` [🔥🗡️ ${weaponLabel}: Aplicou QUEIMADURA (2r) em ${defender.name}!]`;
        }
      }
    } else if (attacker.mythicWeaponId === 'token_arma_gelo') {
      if (!defenderDied && !defender.conditions.has('imunidade')) {
        defender.conditions.add('congelado');
        defender.freezeRoundsRemaining = Math.max(defender.freezeRoundsRemaining || 0, 1);
        setCardConditionSource(defender, 'congelado', 'habilidade', weaponLabel);
        mythicWeaponEffectsApplied.push({ weaponId: 'token_arma_gelo', effect: 'congelado' });
        desc += ` [❄️🪓 ${weaponLabel}: Aplicou CONGELAR (1r) em ${defender.name}!]`;
      }
    } else if (attacker.mythicWeaponId === 'token_arma_eletrico') {
      if (!defenderDied && !defender.conditions.has('imunidade')) {
        defender.conditions.add('eletrificado');
        defender.eletrificadoRoundsRemaining = Math.max(defender.eletrificadoRoundsRemaining || 0, 2);
        setCardConditionSource(defender, 'eletrificado', 'habilidade', weaponLabel);
        mythicWeaponEffectsApplied.push({ weaponId: 'token_arma_eletrico', effect: 'eletrificado' });
        desc += ` [⚡🔱 ${weaponLabel}: Aplicou ELETRIFICADO (2r) em ${defender.name}!]`;
      }
    } else if (attacker.mythicWeaponId === 'token_arma_sombrio') {
      if (!defenderDied && !defender.conditions.has('imunidade')) {
        defender.conditions.add('corrosao');
        defender.corrosaoRoundsRemaining = Math.max(defender.corrosaoRoundsRemaining || 0, 2);
        setCardConditionSource(defender, 'corrosao', 'habilidade', weaponLabel);
        defender.conditions.add('sangramento');
        defender.sangramentoRoundsRemaining = Math.max(defender.sangramentoRoundsRemaining || 0, 2);
        setCardConditionSource(defender, 'sangramento', 'habilidade', weaponLabel);
        mythicWeaponEffectsApplied.push(
          { weaponId: 'token_arma_sombrio', effect: 'corrosao' },
          { weaponId: 'token_arma_sombrio', effect: 'sangramento' }
        );
        desc += ` [🌑⚰️ ${weaponLabel}: Aplicou CORROSÃO (2r) e SANGRAMENTO (2r) em ${defender.name}!]`;
      }
    }
  }
  if (isSynElectricBuffActive(attacker, attackerBoard)) {
    desc += ` [⚡ Aura de Syn: +30% Dano Elétrico em ${attacker.name}!]`;
  }
  if (reboundDamage > 0 && isSynElectricBuffActive(defender, defenderBoard)) {
    desc += ` [⚡ Aura de Syn: +30% Dano Elétrico no rebote de ${defender.name}!]`;
  }
  if (isHylzFireDamageBuffActive(attacker, attackerBoard)) {
    desc += ` [☀️🔥 Aura de Hylz: +25% Dano Solar em ${attacker.name}!]`;
  }
  if (reboundDamage > 0 && isHylzFireDamageBuffActive(defender, defenderBoard)) {
    desc += ` [☀️🔥 Aura de Hylz: +25% Dano Solar no rebote de ${defender.name}!]`;
  }
  if (isValtraxDragonBuffActive(attacker, attackerBoard)) {
    desc += ` [🐉🔥 Aura de Valtrax: +20% Dano Dracônico em ${attacker.name}!]`;
  }
  if (reboundDamage > 0 && isValtraxDragonBuffActive(defender, defenderBoard)) {
    desc += ` [🐉🔥 Aura de Valtrax: +20% Dano Dracônico no rebote de ${defender.name}!]`;
  }

  let sanielLvl2Absorbed = false;
  let sanielAbsorbedStats: CombatResultDetail['sanielAbsorbedStats'] = undefined;
  let helioLvl2KillHeal = false;

  if (defenderDied && !attackerFriendlyFireTarget) {
    desc += ` ${defender.name} foi derrotado!`;

    // Hélio Nível 2: Se eliminar uma unidade defensora, se cura em 20 de Vida (respeitando Corrosão)
    if (isHelioLvl2) {
      helioLvl2KillHeal = true;
      if (hasCorrosao(attacker)) {
        desc += ` [☀️🧪 Hélio (Nível 2): Eliminou o defensor, mas Corrosão cortou a cura de 20 de Vida!]`;
      } else {
        const missingHp = Math.max(0, attacker.maxHp - attacker.hp);
        const hpHeal = Math.min(missingHp, 20);
        attacker.hp += hpHeal;
        desc += ` [☀️ Hélio (Nível 2): Eliminou o defensor e recuperou +${hpHeal} de Vida!]`;
      }
    }

    // Saniel Nível 2 absorve atributos e condições benéficas, e 50% do Poder absorvido é somado ao seu Ataque
    const isSanielLvl2 =
      (attacker.templateId === 'n_seniel' ||
        attacker.templateId === 'n_saniel' ||
        attacker.name.toLowerCase().includes('seniel') ||
        attacker.name.toLowerCase().includes('saniel')) &&
      attacker.level === 2;
    if (isSanielLvl2) {
      sanielLvl2Absorbed = true;
      const bonusAtkFromPower = roundGameValue(defenderPrePower * 0.5);
      attacker.hp += defenderPreHp;
      attacker.maxHp += defenderPreHp;
      attacker.atk += defenderPreAtk + bonusAtkFromPower;
      attacker.baseAtk += defenderPreAtk + bonusAtkFromPower;
      addPowerPoints(attacker, defenderPrePower);

      const absorbedConditions: string[] = [];
      if (defenderPreConds.has('bravura')) {
        attacker.conditions.add('bravura');
        setCardConditionSource(attacker, 'bravura', 'unidade_compartilhada', `${defender.name} (absorvido por Saniel Nível 2)`);
        absorbedConditions.push('Bravura');
      }
      if (defenderPreConds.has('furtividade')) {
        attacker.conditions.add('furtividade');
        setCardConditionSource(attacker, 'furtividade', 'unidade_compartilhada', `${defender.name} (absorvido por Saniel Nível 2)`);
        absorbedConditions.push('Furtividade');
      }
      if (defenderPreConds.has('cura')) {
        attacker.conditions.add('cura');
        setCardConditionSource(attacker, 'cura', 'unidade_compartilhada', `${defender.name} (absorvido por Saniel Nível 2)`);
        absorbedConditions.push('Regeneração');
      }
      if (defenderPreConds.has('tenacidade')) {
        attacker.conditions.add('tenacidade');
        setCardConditionSource(attacker, 'tenacidade', 'unidade_compartilhada', `${defender.name} (absorvido por Saniel Nível 2)`);
        absorbedConditions.push('Tenacidade');
      }
      if (defenderPreConds.has('ressurreicao')) {
        attacker.conditions.add('ressurreicao');
        setCardConditionSource(attacker, 'ressurreicao', 'unidade_compartilhada', `${defender.name} (absorvido por Saniel Nível 2)`);
        absorbedConditions.push('Ressurreição');
      }
      if (defenderPreConds.has('etereo')) {
        attacker.conditions.add('etereo');
        setCardConditionSource(attacker, 'etereo', 'unidade_compartilhada', `${defender.name} (absorvido por Saniel Nível 2)`);
        absorbedConditions.push('Etéreo');
      }

      sanielAbsorbedStats = {
        hp: defenderPreHp,
        atk: defenderPreAtk + bonusAtkFromPower,
        power: defenderPrePower,
        victimName: defender.name,
        victimId: defender.instanceId,
        conditions: absorbedConditions,
      };

      desc += ` [👑 Saniel (Nível 2) absorveu os atributos de ${defender.name}: +${defenderPreHp} Vida, +${defenderPreAtk + bonusAtkFromPower} Atk (incluindo +${bonusAtkFromPower} de 50% do Poder), +${defenderPrePower} Poder!]`;
    }

    // Felicia TIER 2: Recebe +1/+3 de Ataque/Vida Máxima ao abater uma unidade inimiga
    if (
      (attacker.templateId === 'm_felicia' || attacker.name.toLowerCase().includes('felicia')) &&
      attacker.silencedRounds === 0
    ) {
      attacker.atk += 1;
      attacker.baseAtk += 1;
      addMaxHpPoints(attacker, 3);
      desc += ` [❄️ Felicia eliminou ${defender.name} e ganhou +1 Ataque e +3 Vida Máxima (Vida: ${attacker.hp}/${attacker.maxHp}, Atk: ${attacker.atk})!]`;
    }

    // Mavie TIER 2 (Divino): Recebe Roubo de Vida até o fim da próxima rodada e +3 Poder permanente por abate
    if (
      (attacker.templateId === 'n_mavie' || attacker.name.trim().toLowerCase() === 'mavie') &&
      attacker.silencedRounds === 0
    ) {
      attacker.conditions.add('roubo_de_vida');
      attacker.hasLifeSteal = true;
      attacker.lifeStealRoundsRemaining = 2;
      setCardConditionSource(attacker, 'roubo_de_vida', 'efeito_unico_proprio', attacker.name);
      const prevPwr = attacker.power;
      addPowerPoints(attacker, 3);
      desc += ` [🪽🩸 Ceifa Luminosa: Mavie eliminou ${defender.name}, recebeu ROUBO DE VIDA até o fim da próxima rodada e +3 Poder permanente (${prevPwr} → ${attacker.power})!]`;
    }
  }

  if (attackerDied) {
    desc += ` ${attacker.name} foi derrotado pelo rebote!`;

    // Felicia eliminou o atacante no rebote
    if (
      (defender.templateId === 'm_felicia' || defender.name.toLowerCase().includes('felicia')) &&
      defender.silencedRounds === 0
    ) {
      defender.atk += 1;
      defender.baseAtk += 1;
      addMaxHpPoints(defender, 3);
      desc += ` [❄️ Felicia eliminou ${attacker.name} no contra-ataque: +1 Ataque e +3 Vida Máxima!]`;
    }

    // Mavie eliminou o atacante no rebote
    if (
      (defender.templateId === 'n_mavie' || defender.name.trim().toLowerCase() === 'mavie') &&
      defender.silencedRounds === 0 &&
      !defenderFriendlyFireTarget
    ) {
      defender.conditions.add('roubo_de_vida');
      defender.hasLifeSteal = true;
      defender.lifeStealRoundsRemaining = 2;
      setCardConditionSource(defender, 'roubo_de_vida', 'efeito_unico_proprio', defender.name);
      const prevPwr = defender.power;
      addPowerPoints(defender, 3);
      desc += ` [🪽🩸 Ceifa Luminosa: Mavie eliminou ${attacker.name} no rebote, recebeu ROUBO DE VIDA até o fim da próxima rodada e +3 Poder permanente (${prevPwr} → ${defender.power})!]`;
    }
  }

  const mavieAtkKill = Boolean(
    defenderDied &&
      !attackerFriendlyFireTarget &&
      (attacker.templateId === 'n_mavie' || attacker.name.trim().toLowerCase() === 'mavie') &&
      attacker.silencedRounds === 0
  );
  const mavieDefKill = Boolean(
    attackerDied &&
      !defenderFriendlyFireTarget &&
      (defender.templateId === 'n_mavie' || defender.name.trim().toLowerCase() === 'mavie') &&
      defender.silencedRounds === 0
  );

  const elementalImmunityTriggers: Array<{
    targetId: string;
    element: 'Gelo' | 'Fogo';
    side: 'attacker' | 'defender';
  }> = [];
  if (isDefenderVilmaImmuneToFire) {
    elementalImmunityTriggers.push({ targetId: defender.instanceId, element: 'Fogo', side: 'defender' });
  }
  if (isDefenderCeliaImmuneToIce) {
    elementalImmunityTriggers.push({ targetId: defender.instanceId, element: 'Gelo', side: 'defender' });
  }
  if (isAttackerVilmaImmuneToFire) {
    elementalImmunityTriggers.push({ targetId: attacker.instanceId, element: 'Fogo', side: 'attacker' });
  }
  if (isAttackerCeliaImmuneToIce) {
    elementalImmunityTriggers.push({ targetId: attacker.instanceId, element: 'Gelo', side: 'attacker' });
  }

  // Passiva — Fúria do Dragão (Fallback pós-rebote apenas caso o defensor tenha morrido por efeito tardio como Hemorragia,
  // e gatilho defensivo caso o Dragão defensor tenha sobrevivido e eliminado o atacante no rebote):
  if (
    !attackerDragonFuryTriggered &&
    defenderDied &&
    !attackerFriendlyFireTarget &&
    attacker.hp > 0 &&
    isDragonCard(attacker) &&
    attacker.silencedRounds === 0
  ) {
    const fury = applyDragonFuryOnKill(attacker, defender.name);
    if (fury.triggered) {
      attackerDragonFuryTriggered = true;
      dragonFuryTriggers.push({
        dragonId: attacker.instanceId,
        dragonName: attacker.name,
        element: attacker.element,
        side: 'attacker',
        victimName: defender.name,
      });
      desc += ` [🐉🔥 FÚRIA DO DRAGÃO: ${attacker.name} eliminou ${defender.name}, ganhou +5 de Poder (${fury.powerBefore} → ${fury.powerAfter}) e ${
        fury.berserkerApplied
          ? fury.renewed
            ? 'renovou BERSERKER até o fim da próxima rodada!'
            : 'despertou BERSERKER até o fim da próxima rodada!'
          : 'teve Berserker bloqueado pelo Voto do Silêncio!'
      }]`;
    }
  }

  if (attackerDied && !defenderFriendlyFireTarget && defender.hp > 0 && isDragonCard(defender) && defender.silencedRounds === 0) {
    const fury = applyDragonFuryOnKill(defender, attacker.name);
    if (fury.triggered) {
      dragonFuryTriggers.push({
        dragonId: defender.instanceId,
        dragonName: defender.name,
        element: defender.element,
        side: 'defender',
        victimName: attacker.name,
      });
      desc += ` [🐉🔥 FÚRIA DO DRAGÃO (Defesa): ${defender.name} eliminou ${attacker.name} no rebote, ganhou +5 de Poder (${fury.powerBefore} → ${fury.powerAfter}) e ${
        fury.berserkerApplied
          ? fury.renewed
            ? 'renovou BERSERKER até o fim da próxima rodada!'
            : 'despertou BERSERKER até o fim da próxima rodada!'
          : 'teve Berserker bloqueado pelo Voto do Silêncio!'
      }]`;
    }
  }

  // Calimar: Ao eliminar unidades inimigas gera 1 fractal de mana (ou compra 1 carta se a mana estiver cheia)
  const calimarKillTriggers: Array<{
    side: 'attacker' | 'defender';
    unitId: string;
    unitName: string;
  }> = [];
  if (defenderDied && !attackerFriendlyFireTarget && attacker.hp > 0 && isCalimarCard(attacker) && attacker.silencedRounds === 0) {
    calimarKillTriggers.push({ side: 'attacker', unitId: attacker.instanceId, unitName: attacker.name });
  }
  if (attackerDied && !defenderFriendlyFireTarget && defender.hp > 0 && isCalimarCard(defender) && defender.silencedRounds === 0) {
    calimarKillTriggers.push({ side: 'defender', unitId: defender.instanceId, unitName: defender.name });
  }

  // Voto do Silêncio: bloqueia novas condições aplicadas durante o combate (passivas permanecem ativas)
  const blockedAtkConds = enforceVotoSilencioConditionBlock(attacker);
  const blockedDefConds = enforceVotoSilencioConditionBlock(defender);
  if (blockedAtkConds.length > 0) {
    desc += ` [🔇 Voto do Silêncio bloqueou condição em ${attacker.name}!]`;
  }
  if (blockedDefConds.length > 0) {
    desc += ` [🔇 Voto do Silêncio bloqueou condição em ${defender.name}!]`;
  }

  return {
    attackerName: attacker.name,
    defenderName: defender.name,
    attackerCard: { ...attacker },
    defenderCard: { ...defender },
    attackerDamageDealt: combinedTotalDamage,
    reboundDamageDealt: reboundDamage,
    directPlayerDamage,
    defenderDied,
    attackerDied,
    bravuraPierce,
    torporTriggeredAttacker: Boolean(attackerFriendlyFireTarget),
    torporTriggeredDefender: Boolean(defenderFriendlyFireTarget),
    torporFriendlyTargetId: attackerFriendlyFireTarget?.instanceId || defenderFriendlyFireTarget?.instanceId,
    criticoTriggered,
    criticoTrueDamageDealt: totalCritTrueDamage > 0 ? totalCritTrueDamage : undefined,
    sombrioCritDamageDealt: totalSombrioTrueDamage > 0 ? totalSombrioTrueDamage : undefined,
    lifeStealHealed: lifeStealHealedAmount,
    doubleAttackTriggered: Boolean(hasDoubleAttack && !attackerFriendlyFireTarget && combinedTotalDamage > 0),
    defenderBarreiraBroken: defenderHadBarreira,
    attackerBarreiraBroken: attackerHadBarreira,
    obliteratedTarget: oSolObliteratedAttacker || undefined,
    oSolAttackerObliterated: oSolObliteratedAttacker || undefined,
    pcieBlocked: attackerPcieBlockedRebound || undefined,
    pcieCardSide: attackerPcieBlockedRebound ? 'attacker' : undefined,
    tynDodged: attackerTynDodgedRebound || undefined,
    tynCardSide: attackerTynDodgedRebound ? 'attacker' : undefined,
    inarielFireHit: inarielFireHit || undefined,
    kynBimoBonk: kynBimoBonk || undefined,
    tiryuAttackerSelfHarm: tiryuAttackerSelfHarm || undefined,
    tiryuDefenderSelfHarm: tiryuDefenderSelfHarm || undefined,
    bonetrusLvl2CleaveTargetIds: bonetrusCleavedIds.length > 0 ? bonetrusCleavedIds : undefined,
    bonetrusLvl2SoloAttack: Boolean(isBonetrusLvl2 && isAttackerSolo),
    sanielLvl2Absorbed: sanielLvl2Absorbed || undefined,
    sanielAbsorbedStats,
    lucentTorporConvert: lucentTorporConvert || undefined,
    mavieAtkKill: mavieAtkKill || undefined,
    mavieDefKill: mavieDefKill || undefined,
    bleedAppliedToDefender: bleedAppliedToDefender || undefined,
    bleedMarksAfterAttack: bleedAppliedToDefender ? defender.sangramentoMarks || 0 : undefined,
    hemorrhageTriggeredDefender: hemorrhageTriggeredDefender || undefined,
    hemorrhageDamageDealt: hemorrhageDamageDealt > 0 ? hemorrhageDamageDealt : undefined,
    titanoWeakenTargetIds: titanoWeakenTargetIds.length > 0 ? titanoWeakenTargetIds : undefined,
    lunarioSilverSkinTriggered:
      attackerLunarioSilverSkin && defenderLunarioSilverSkin
        ? 'both'
        : attackerLunarioSilverSkin
        ? 'attacker'
        : defenderLunarioSilverSkin
        ? 'defender'
        : undefined,
    helioLvl2SoloOverdrive: Boolean(isHelioLvl2 && isAttackerSolo) || undefined,
    helioLvl2KillHeal: helioLvl2KillHeal || undefined,
    heroxCosmicExecuted: heroxCosmicExecuted || undefined,
    umaelEnfrentarBoltTriggered: umaelEnfrentarBoltTriggered || undefined,
    umaelEnfrentarBoltDamage: umaelEnfrentarBoltDamage > 0 ? umaelEnfrentarBoltDamage : undefined,
    cavaleiroDamageShared: cavaleiroDamageShared.length > 0 ? cavaleiroDamageShared : undefined,
    cavaleiroShareSourceId,
    cavaleiroShareSide,
    zaelMagicCosmicBlocked: isDefenderZaelImmuneToMagicOrCosmic
      ? 'defender'
      : isAttackerZaelImmuneToMagicOrCosmic
      ? 'attacker'
      : undefined,
    elementalImmunityTriggers:
      elementalImmunityTriggers.length > 0 ? elementalImmunityTriggers : undefined,
    dragonFuryTriggers: dragonFuryTriggers.length > 0 ? dragonFuryTriggers : undefined,
    berserkerSavedAttacker: berserkerSavedAttacker || undefined,
    berserkerSavedDefender: berserkerSavedDefender || undefined,
    berserkerTriggeredPreRebound: berserkerTriggeredPreRebound || undefined,
    lifeStealStrikeHeals: lifeStealStrikeHeals.length > 0 ? lifeStealStrikeHeals : undefined,
    valtraxShieldBonusPercent:
      attackerValtraxShieldSnapshot && attackerValtraxShieldSnapshot.bonusPercent > 0
        ? attackerValtraxShieldSnapshot.bonusPercent
        : undefined,
    olgaIgneousBlastDamage: olgaIgneousBlastDamage > 0 ? olgaIgneousBlastDamage : undefined,
    wolemWeakenedBonusTriggered: wolemWeakenedBonusTriggered || undefined,
    kadegronMagicBlocked: isDefenderKadegronImmuneToMagic
      ? 'defender'
      : isAttackerKadegronImmuneToMagic
      ? 'attacker'
      : undefined,
    calimarKillTriggers: calimarKillTriggers.length > 0 ? calimarKillTriggers : undefined,
    plantaCorrosaoAppliedToDefender: plantaCorrosaoAppliedToDefender || undefined,
    mythicFireSplashTargetIds:
      mythicFireSplashTargetIds.length > 0 ? mythicFireSplashTargetIds : undefined,
    mythicFireSplashDamage: mythicFireSplashDamage > 0 ? mythicFireSplashDamage : undefined,
    mythicWeaponEffectsApplied:
      mythicWeaponEffectsApplied.length > 0 ? mythicWeaponEffectsApplied : undefined,
    description: desc,
  };
}

// Helper reutilizável: verifica se o alvo é Lunario (não silenciado) com Passiva Pele de Prata ativa (15% Redução de Dano)
export function isLunarioSilverSkinActive(target?: CardInstance | null): boolean {
  if (!target || target.silencedRounds > 0) return false;
  return target.templateId === 'g_lunario' || target.name.toLowerCase().includes('lunario');
}

export function applyLunarioSilverSkinReduction(
  target: CardInstance,
  rawDamage: number
): { finalDamage: number; mitigated: boolean } {
  if (rawDamage <= 0 || !isLunarioSilverSkinActive(target)) {
    return { finalDamage: Math.max(0, rawDamage), mitigated: false };
  }
  return { finalDamage: Math.max(0, roundGameValue(rawDamage * 0.85)), mitigated: true };
}

// Helper reutilizável: verifica se o alvo é Zael (não silenciado) imune a dano de origem Mágica ou Cósmica
export function isZaelImmuneToMagicOrCosmic(
  target: CardInstance,
  sourceElement?: ElementType | CardInstance | null
): boolean {
  if (target.silencedRounds > 0) return false;
  const isZael = target.templateId === 'n_zael' || target.name.toLowerCase().includes('zael');
  if (!isZael) return false;
  if (!sourceElement) return false;
  if (typeof sourceElement === 'string') {
    return sourceElement === 'Mágico' || sourceElement === 'Cósmico';
  }
  return hasCardClass(sourceElement, 'Mágico') || hasCardClass(sourceElement, 'Cósmico');
}

// Karlo explosion on death:
// "Ao morrer Karlo explode e causa 100% do seu Poder como dano em todas as unidades inimigas."
export function triggerKarloExplosion(
  karlo: CardInstance,
  enemyBoard: CardInstance[],
  votoSilencioActive: boolean = false
): { damageDealt: number; killedNames: string[]; blockedVilmaIds: string[]; blockedZaelIds: string[] } {
  if (karlo.templateId !== 'g_karlo' || karlo.silencedRounds > 0) {
    return { damageDealt: 0, killedNames: [], blockedVilmaIds: [], blockedZaelIds: [] };
  }
  const explosionDamage = getEffectivePower(karlo, votoSilencioActive);
  if (explosionDamage <= 0) return { damageDealt: 0, killedNames: [], blockedVilmaIds: [], blockedZaelIds: [] };

  const killedNames: string[] = [];
  const blockedVilmaIds: string[] = [];
  const blockedZaelIds: string[] = [];
  for (const enemy of enemyBoard) {
    const isVilmaImmune =
      (enemy.templateId === 'm_vilma' || enemy.name.toLowerCase().includes('vilma')) &&
      enemy.silencedRounds === 0;
    if (enemy.hp <= 0 || isOSolLevel2Immortal(enemy) || isALuaLevel2Supreme(enemy) || enemy.conditions.has('imunidade')) continue;
    if (isZaelImmuneToMagicOrCosmic(enemy, karlo.element)) {
      blockedZaelIds.push(enemy.instanceId);
      continue;
    }
    if (isVilmaImmune) {
      blockedVilmaIds.push(enemy.instanceId);
      continue;
    }
    const { finalDamage: enemyExplosionDmg } = applyLunarioSilverSkinReduction(enemy, explosionDamage);
    applyUnifiedDamage(enemy, enemyExplosionDmg, false);
    if (enemy.hp <= 0) {
      killedNames.push(enemy.name);
    }
  }

  return { damageDealt: explosionDamage, killedNames, blockedVilmaIds, blockedZaelIds };
}

// Kore death trigger:
// "Ao morrer Kore Congela todas as unidades inimigas e causa 80% da sua Vida Máxima + 20% do seu Poder como dano."
export function triggerKoreDeath(
  kore: CardInstance,
  enemyBoard: CardInstance[],
  votoSilencioActive: boolean = false
): { damageDealt: number; killedNames: string[]; blockedCeliaIds: string[] } {
  if (kore.templateId !== 'm_kore' || kore.silencedRounds > 0) {
    return { damageDealt: 0, killedNames: [], blockedCeliaIds: [] };
  }
  const pwrEffective = getEffectivePower(kore, votoSilencioActive);
  const freezeDamage = Math.max(
    1,
    roundGameValue((kore.maxHp || 30) * 0.8) + roundGameValue(pwrEffective * 0.2)
  );
  const killedNames: string[] = [];
  const blockedCeliaIds: string[] = [];

  for (const enemy of enemyBoard) {
    const isCeliaImmune =
      (enemy.templateId === 'm_celia' ||
        enemy.name.toLowerCase().includes('celia') ||
        enemy.name.toLowerCase().includes('célia')) &&
      enemy.silencedRounds === 0;
    if (enemy.hp <= 0 || isOSolLevel2Immortal(enemy)) continue;
    if (isCeliaImmune) {
      blockedCeliaIds.push(enemy.instanceId);
      continue;
    }
    if (!enemy.conditions.has('imunidade') && !isCardConditionsSilencedByVoto(enemy)) {
      enemy.conditions.add('congelado');
      setCardConditionSource(enemy, 'congelado', 'unidade_inimiga', kore.name);
    }
    const { finalDamage: enemyFreezeDmg } = applyLunarioSilverSkinReduction(enemy, freezeDamage);
    applyUnifiedDamage(enemy, enemyFreezeDmg, false);
    if (enemy.hp <= 0) {
      killedNames.push(enemy.name);
    }
  }

  return { damageDealt: freezeDamage, killedNames, blockedCeliaIds };
}

// Hylz, o Ídolo do Sol (Estrutura Tier 2 - Fogo) — Detonação do Núcleo Solar ao ser destruído:
// Emite uma rajada de fogo solar que causa 7 (+35% do Poder) de dano em todos os inimigos e aplica Queimadura por 2 rodadas.
export function triggerHylzSolarCoreDetonation(
  hylz: CardInstance,
  enemyBoard: CardInstance[],
  votoSilencioActive: boolean = false,
  enemyTenacidadeActive: boolean = false
): {
  explosionDamage: number;
  damagedEnemyIds: string[];
  burnedEnemyIds: string[];
  killedEnemyNames: string[];
  blockedVilmaIds: string[];
  damagedEnemyLogs: string[];
} {
  if (!isHylzCard(hylz) || hylz.silencedRounds > 0 || hylz.conditions.has('obliteracao')) {
    return {
      explosionDamage: 0,
      damagedEnemyIds: [],
      burnedEnemyIds: [],
      killedEnemyNames: [],
      blockedVilmaIds: [],
      damagedEnemyLogs: [],
    };
  }

  const pwrEffective = getEffectivePower(hylz, votoSilencioActive);
  const explosionDamage = 7 + roundGameValue(pwrEffective * 0.35);

  const damagedEnemyIds: string[] = [];
  const burnedEnemyIds: string[] = [];
  const killedEnemyNames: string[] = [];
  const blockedVilmaIds: string[] = [];
  const damagedEnemyLogs: string[] = [];

  for (const enemy of enemyBoard) {
    if (enemy.hp <= 0) continue;
    if (
      isOSolLevel2Immortal(enemy) ||
      isALuaLevel2Supreme(enemy) ||
      enemy.conditions.has('imunidade')
    ) {
      damagedEnemyLogs.push(`${enemy.name} (Imune)`);
      continue;
    }
    const isVilmaImmune =
      (enemy.templateId === 'm_vilma' || enemy.name.toLowerCase().includes('vilma')) &&
      enemy.silencedRounds === 0;
    if (isVilmaImmune) {
      blockedVilmaIds.push(enemy.instanceId);
      damagedEnemyLogs.push(`${enemy.name} (Imune a Fogo)`);
      continue;
    }
    if (enemy.conditions.has('barreira')) {
      enemy.conditions.delete('barreira');
      removeCardConditionSource(enemy, 'barreira');
      damagedEnemyLogs.push(`${enemy.name} (Barreira quebrada)`);
      continue;
    }

    let dmg = explosionDamage;
    if (enemy.conditions.has('congelado')) dmg = roundGameValue(dmg * 1.50);
    if (enemyTenacidadeActive || enemy.conditions.has('tenacidade')) dmg = roundGameValue(dmg * 0.65);
    if (hasAliancaAngiris(enemy, enemyBoard)) dmg = roundGameValue(dmg * 0.50);
    dmg = applyLunarioSilverSkinReduction(enemy, dmg).finalDamage;

    const dmgRes = applyUnifiedDamage(enemy, dmg, false);
    const totalDmg = dmgRes.shieldAbsorbed + dmgRes.hpDamage;
    damagedEnemyIds.push(enemy.instanceId);

    if (enemy.hp > 0) {
      if (!isCardConditionsSilencedByVoto(enemy)) {
        enemy.conditions.add('queimadura');
        setCardConditionSource(enemy, 'queimadura', 'unidade_inimiga', hylz.name);
        enemy.burnTurnsRemaining = Math.max(enemy.burnTurnsRemaining || 0, 2);
        burnedEnemyIds.push(enemy.instanceId);
      }
      damagedEnemyLogs.push(`${enemy.name} (-${totalDmg} + 🔥 Queimadura 2r)`);
    } else {
      killedEnemyNames.push(enemy.name);
      damagedEnemyLogs.push(`${enemy.name} (-${totalDmg})`);
    }
  }

  return {
    explosionDamage,
    damagedEnemyIds,
    burnedEnemyIds,
    killedEnemyNames,
    blockedVilmaIds,
    damagedEnemyLogs,
  };
}

// Nova Curva de Liberação de Tiers por Rodada:
// Padrão: T1 (R1), T2 (R3), T3 (R5), T4 (R7), T5 (R9)
// Divino (Patch 1.4): T1 (R1), T2 (R2), T3 (R4), T4 (R5), T5 (R7)
// Cartas geradas em combate (tokens ou geradas por efeitos/subida de nível) ignoram a restrição de Tier por rodada.
export function isTierAllowedInRound(
  tier: TierType,
  round: number,
  card?: Pick<CardInstance, 'element' | 'extraElements' | 'isToken' | 'isGeneratedCard' | 'templateId'>
): boolean {
  if (
    card &&
    (card.isToken ||
      card.isGeneratedCard ||
      (typeof card.templateId === 'string' && card.templateId.startsWith('token_')))
  ) {
    return true;
  }
  const isDivino = card ? hasCardClass(card, 'Divino') : false;
  if (isDivino) {
    if (round >= 7) return tier <= 5;
    if (round >= 5) return tier <= 4;
    if (round >= 4) return tier <= 3;
    if (round >= 2) return tier <= 2;
    return tier === 1;
  }
  if (round >= 9) return tier <= 5;
  if (round >= 7) return tier <= 4;
  if (round >= 5) return tier <= 3;
  if (round >= 3) return tier <= 2;
  return tier === 1;
}

// Check fusion: Tor, Men, Tador on the same board (only if not silenced)
export function checkAtormentadorFusion(board: CardInstance[]): { canFuse: boolean; pieceIds: string[] } {
  const tor = board.find((c) => c.templateId === 'm_tor' && c.silencedRounds === 0);
  const men = board.find((c) => c.templateId === 'm_men' && c.silencedRounds === 0);
  const tador = board.find((c) => c.templateId === 'm_tador' && c.silencedRounds === 0);

  if (tor && men && tador) {
    return {
      canFuse: true,
      pieceIds: [tor.instanceId, men.instanceId, tador.instanceId],
    };
  }
  return { canFuse: false, pieceIds: [] };
}
