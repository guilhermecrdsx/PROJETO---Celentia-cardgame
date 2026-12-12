import { CardInstance } from '../types/game';
import { CARD_TEMPLATES } from '../data/cards';

export type HpVisualState = 'original' | 'buffed' | 'damaged_above_base' | 'below_base';
export type StatVisualState = 'original' | 'buffed' | 'debuffed';

export interface CardStatColors {
  origHp: number;
  origAtk: number;
  origPower: number;
  hpState: HpVisualState;
  hpClass: string;
  maxHpState: StatVisualState;
  maxHpClass: string;
  atkState: StatVisualState;
  atkClass: string;
  powerState: StatVisualState;
  powerClass: string;
}

/**
 * Resolve dynamic visual colors for Vida/Sapiência, Ataque and Poder:
 * - Buffed stat (class passive OR unit/skill): green (text-emerald-400)
 * - Debuffed stat: red (text-red-500)
 * - Unmodified original value: white (text-white)
 * - Vida (4 states, e.g. Tier 1 base ceiling = 22):
 *   - curHp < origHp: dark red (text-red-600)
 *   - curHp < curMaxHp && curHp >= origHp: light red (text-red-300)
 *   - curHp > origHp && curHp >= curMaxHp: green (text-emerald-400)
 *   - curHp === origHp && curHp >= curMaxHp: white (text-white)
 */
export function getCardStatColors(
  card: CardInstance,
  options?: {
    isMiltonTelluricBuffed?: boolean;
    isValtraxDragonBuffed?: boolean;
    isValtraxSelfShieldBuffed?: boolean;
    isSynElectricBuffed?: boolean;
    isHylzFireBuffed?: boolean;
  }
): CardStatColors {
  const lookupId = card.isRevealedFaleziel
    ? 'm_faleziel'
    : card.isRedeemedAtlaziel
    ? 'm_atlaziel_redimido'
    : card.templateId;

  const template = CARD_TEMPLATES.find((t) => t.id === lookupId);
  const isCosmic = card.element === 'Cósmico';

  const origHp = template
    ? isCosmic
      ? template.sapience ?? template.hp
      : template.hp
    : card.maxHp;
  const origAtk = template ? template.atk : card.baseAtk;
  const origPower = template ? template.power : card.basePower;

  const curHp = card.hp;
  const curMaxHp = card.maxHp;

  let hpState: HpVisualState;
  let hpClass: string;
  if (curHp < origHp) {
    hpState = 'below_base';
    hpClass = 'text-red-600';
  } else if (curHp < curMaxHp) {
    hpState = 'damaged_above_base';
    hpClass = 'text-red-300';
  } else if (curHp > origHp) {
    hpState = 'buffed';
    hpClass = 'text-emerald-400';
  } else {
    hpState = 'original';
    hpClass = 'text-white';
  }

  let maxHpState: StatVisualState;
  let maxHpClass: string;
  if (curMaxHp > origHp) {
    maxHpState = 'buffed';
    maxHpClass = 'text-emerald-400';
  } else if (curMaxHp < origHp) {
    maxHpState = 'debuffed';
    maxHpClass = 'text-red-600';
  } else {
    maxHpState = 'original';
    maxHpClass = 'text-white';
  }

  let atkState: StatVisualState;
  let atkClass: string;
  if (card.atk < origAtk) {
    atkState = 'debuffed';
    atkClass = 'text-red-500';
  } else if ((Boolean(options?.isValtraxDragonBuffed) || Boolean(options?.isValtraxSelfShieldBuffed)) && !isCosmic) {
    atkState = 'buffed';
    atkClass = 'text-orange-300';
  } else if (Boolean(options?.isHylzFireBuffed) && !isCosmic) {
    atkState = 'buffed';
    atkClass = 'text-amber-300';
  } else if (Boolean(options?.isSynElectricBuffed) && !isCosmic) {
    atkState = 'buffed';
    atkClass = 'text-yellow-300';
  } else if (card.atk > origAtk || Boolean(options?.isMiltonTelluricBuffed)) {
    atkState = 'buffed';
    atkClass = 'text-emerald-400';
  } else {
    atkState = 'original';
    atkClass = 'text-white';
  }

  const isDoublePowerActive =
    Boolean(card.doublePower) &&
    card.silencedRounds === 0 &&
    card.votoSilencioSavedPower === undefined;
  const effectiveDisplayedPower = isDoublePowerActive ? card.power * 2 : card.power;

  let powerState: StatVisualState;
  let powerClass: string;
  if (effectiveDisplayedPower < origPower) {
    powerState = 'debuffed';
    powerClass = 'text-red-500';
  } else if ((Boolean(options?.isValtraxDragonBuffed) || Boolean(options?.isHylzFireBuffed)) && isCosmic) {
    powerState = 'buffed';
    powerClass = 'text-orange-300';
  } else if (effectiveDisplayedPower > origPower) {
    powerState = 'buffed';
    powerClass = 'text-emerald-400';
  } else {
    powerState = 'original';
    powerClass = 'text-white';
  }

  return {
    origHp,
    origAtk,
    origPower,
    hpState,
    hpClass,
    maxHpState,
    maxHpClass,
    atkState,
    atkClass,
    powerState,
    powerClass,
  };
}
