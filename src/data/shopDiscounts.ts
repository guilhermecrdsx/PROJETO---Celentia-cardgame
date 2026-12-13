// Shared pure pricing & validation engine for Admin-configured Shop Discounts (cards & packs).
// Safe for both Node.js server (authoritative enforcement) and browser client (live UI).

import { getCardCrystalCostByTier, getCardGoldCostByTier } from './economy.ts';
import type { PackType } from './packs.ts';

export type ShopDiscountScope = 'card' | 'element' | 'tier' | 'pack';

export interface ShopDiscountRule {
  id: string;
  scope: ShopDiscountScope;
  target: string;
  percent: number;
  active: boolean;
  label: string;
}

export interface ShopDiscountsConfig {
  rules: ShopDiscountRule[];
}

export interface ResolvedCardShopPricing {
  baseGold: number;
  finalGold: number;
  baseCrystals: number | null;
  finalCrystals: number | null;
  discountPercent: number;
  appliedRule: ShopDiscountRule | null;
}

export interface ResolvedPackShopPricing {
  baseGold: number;
  finalGold: number;
  discountPercent: number;
  appliedRule: ShopDiscountRule | null;
}

export const MAX_SHOP_DISCOUNT_RULES = 60;
export const MIN_SHOP_DISCOUNT_PERCENT = 1;
export const MAX_SHOP_DISCOUNT_PERCENT = 90;

export const SHOP_DISCOUNT_ELEMENTS = [
  'Fogo',
  'Água',
  'Telúrico',
  'Elétrico',
  'Gelo',
  'Neutro',
  'Mágico',
  'Cósmico',
  'Sombrio',
  'Divino',
] as const;

export const SHOP_DISCOUNT_TIERS = ['1', '2', '3', '4', '5'] as const;

export const SHOP_DISCOUNT_PACK_TARGETS = [
  'all',
  'common',
  'uncommon',
  'rare',
  'epic',
  'legendary',
  'lucky',
] as const;

const VALID_TIER_STRINGS = new Set(['1', '2', '3', '4', '5', '6']);
const VALID_ELEMENT_SET = new Set<string>(SHOP_DISCOUNT_ELEMENTS);
const VALID_PACK_TARGET_SET = new Set<string>(SHOP_DISCOUNT_PACK_TARGETS);
const VALID_ID_REGEX = /^[a-zA-Z0-9_-]{1,64}$/;

export const DEFAULT_SHOP_DISCOUNTS_CONFIG: ShopDiscountsConfig = {
  rules: [],
};

export function normalizeDiscountElement(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed === 'Terra') return 'Telúrico';
  return trimmed;
}

export function sanitizeShopDiscountRule(
  raw: unknown,
  fallbackIndex = 0
): ShopDiscountRule | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  const scope = obj.scope;
  if (scope !== 'card' && scope !== 'element' && scope !== 'tier' && scope !== 'pack') {
    return null;
  }

  const rawTarget = typeof obj.target === 'string' ? obj.target.trim() : '';
  if (!rawTarget || rawTarget.length > 64) return null;

  let target = rawTarget;
  if (scope === 'element') {
    target = normalizeDiscountElement(rawTarget);
    if (!VALID_ELEMENT_SET.has(target)) return null;
  } else if (scope === 'tier') {
    if (!VALID_TIER_STRINGS.has(rawTarget)) return null;
  } else if (scope === 'card') {
    if (!VALID_ID_REGEX.test(rawTarget)) return null;
  } else if (scope === 'pack') {
    target = rawTarget.toLowerCase();
    if (!VALID_PACK_TARGET_SET.has(target)) return null;
  }

  const rawPercent = Number(obj.percent);
  if (!Number.isFinite(rawPercent)) return null;
  const percent = Math.round(rawPercent);
  if (percent < MIN_SHOP_DISCOUNT_PERCENT || percent > MAX_SHOP_DISCOUNT_PERCENT) {
    return null;
  }

  const rawId = typeof obj.id === 'string' ? obj.id.trim() : '';
  const id = VALID_ID_REGEX.test(rawId)
    ? rawId
    : `disc_${scope}_${fallbackIndex}_${Math.abs(
        Array.from(target).reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) | 0, 7)
      )}`;

  const active = typeof obj.active === 'boolean' ? obj.active : true;
  const label = typeof obj.label === 'string' ? obj.label.trim().slice(0, 48) : '';

  return {
    id,
    scope,
    target,
    percent,
    active,
    label,
  };
}

export function sanitizeShopDiscountsConfig(raw: unknown): ShopDiscountsConfig {
  if (!raw || typeof raw !== 'object') {
    return { rules: [] };
  }
  const obj = raw as Record<string, unknown>;
  const rawRules = Array.isArray(obj.rules) ? obj.rules : [];

  const dedupedByKey = new Map<string, ShopDiscountRule>();
  for (let i = 0; i < rawRules.length && dedupedByKey.size < MAX_SHOP_DISCOUNT_RULES; i++) {
    const clean = sanitizeShopDiscountRule(rawRules[i], i);
    if (!clean) continue;
    const key = `${clean.scope}:${clean.target}`;
    dedupedByKey.set(key, clean);
  }

  return {
    rules: Array.from(dedupedByKey.values()),
  };
}

export function doesDiscountRuleMatchCard(
  rule: ShopDiscountRule,
  card: { id: string; element: string; tier: number }
): boolean {
  if (!rule.active) return false;
  if (rule.scope === 'card') {
    return rule.target === card.id;
  }
  if (rule.scope === 'element') {
    const cardElem = normalizeDiscountElement(card.element || '');
    return normalizeDiscountElement(rule.target) === cardElem;
  }
  if (rule.scope === 'tier') {
    return String(card.tier) === rule.target;
  }
  return false;
}

export function doesDiscountRuleMatchPack(
  rule: ShopDiscountRule,
  packId: PackType
): boolean {
  if (!rule.active || rule.scope !== 'pack') return false;
  return rule.target === 'all' || rule.target === packId;
}

const SCOPE_SPECIFICITY: Record<ShopDiscountScope, number> = {
  card: 3,
  element: 2,
  tier: 1,
  pack: 2,
};

export function resolveCardShopPricing(
  card: { id: string; element: string; tier: number },
  config?: ShopDiscountsConfig | null
): ResolvedCardShopPricing {
  const baseGold = getCardGoldCostByTier(card.tier);
  const baseCrystals = getCardCrystalCostByTier(card.tier);
  const rules = config?.rules ?? [];

  let bestRule: ShopDiscountRule | null = null;
  for (const rule of rules) {
    if (!doesDiscountRuleMatchCard(rule, card)) continue;
    if (
      !bestRule ||
      rule.percent > bestRule.percent ||
      (rule.percent === bestRule.percent &&
        SCOPE_SPECIFICITY[rule.scope] > SCOPE_SPECIFICITY[bestRule.scope])
    ) {
      bestRule = rule;
    }
  }

  const discountPercent = bestRule ? bestRule.percent : 0;
  const finalGold =
    discountPercent > 0
      ? Math.max(1, Math.round((baseGold * (100 - discountPercent)) / 100))
      : baseGold;
  const finalCrystals =
    baseCrystals === null
      ? null
      : discountPercent > 0
        ? Math.max(1, Math.round((baseCrystals * (100 - discountPercent)) / 100))
        : baseCrystals;

  return {
    baseGold,
    finalGold,
    baseCrystals,
    finalCrystals,
    discountPercent,
    appliedRule: bestRule,
  };
}

export function resolvePackShopPricing(
  pack: { id: PackType; cost: number },
  config?: ShopDiscountsConfig | null
): ResolvedPackShopPricing {
  const baseGold = Math.max(0, Math.round(pack.cost));
  const rules = config?.rules ?? [];

  let bestRule: ShopDiscountRule | null = null;
  for (const rule of rules) {
    if (!doesDiscountRuleMatchPack(rule, pack.id)) continue;
    const ruleSpecificity = rule.target === 'all' ? 1 : 2;
    const bestSpecificity = bestRule ? (bestRule.target === 'all' ? 1 : 2) : 0;
    if (
      !bestRule ||
      rule.percent > bestRule.percent ||
      (rule.percent === bestRule.percent && ruleSpecificity > bestSpecificity)
    ) {
      bestRule = rule;
    }
  }

  const discountPercent = bestRule ? bestRule.percent : 0;
  const finalGold =
    discountPercent > 0
      ? Math.max(1, Math.round((baseGold * (100 - discountPercent)) / 100))
      : baseGold;

  return {
    baseGold,
    finalGold,
    discountPercent,
    appliedRule: bestRule,
  };
}
