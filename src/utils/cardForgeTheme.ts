import { useEffect, useState } from 'react';
import { HIDE_TIER_6_BORDER } from '../data/cards';

export type StructureBorderModel =
  | 'obsidian_monolith'
  | 'forged_fortress'
  | 'imperial_marble'
  | 'arcane_crystal';

export interface StructureBorderModelMeta {
  id: StructureBorderModel;
  label: string;
  shortLabel: string;
  description: string;
  swatchGradient: string;
}

export const STRUCTURE_BORDER_MODELS: StructureBorderModelMeta[] = [
  {
    id: 'obsidian_monolith',
    label: 'Monólito de Obsidiana',
    shortLabel: 'Obsidiana',
    description: 'Chassi escuro facetado com cantos chanfrados escalonados e filetes na cor do Tier.',
    swatchGradient: 'linear-gradient(135deg, #3c3748 0%, #14121b 55%, #524b63 100%)',
  },
  {
    id: 'forged_fortress',
    label: 'Fortaleza de Aço',
    shortLabel: 'Fortaleza',
    description: 'Armação dupla em aço escovado com rebites metálicos nos cantos e trilhos reforçados.',
    swatchGradient: 'linear-gradient(135deg, #7c8ca1 0%, #242d3a 52%, #4e5d73 100%)',
  },
  {
    id: 'imperial_marble',
    label: 'Mármore Imperial',
    shortLabel: 'Mármore',
    description: 'Pedra clara esculpida com entalhes geométricos clássicos e frisos iluminados pelo Tier.',
    swatchGradient: 'linear-gradient(135deg, #e5dfd2 0%, #78716c 52%, #c9c0b0 100%)',
  },
  {
    id: 'arcane_crystal',
    label: 'Cristal Arcano',
    shortLabel: 'Cristal',
    description: 'Aro de platina facetada com veios cristalinos geométricos energizados pelo Tier.',
    swatchGradient: 'linear-gradient(135deg, #cbd5e1 0%, #1e293b 50%, #94a3b8 100%)',
  },
];

const STRUCTURE_BORDER_STORAGE_KEY = 'celentia_structure_border_model_v1';

export function getStoredStructureBorderModel(): StructureBorderModel {
  return 'imperial_marble';
}

export function setStoredStructureBorderModel(_model: StructureBorderModel): void {
  // Official Structure border is locked to Mármore Imperial
}

/**
 * Returns the official Structure border model (Mármore Imperial).
 */
export function useStructureBorderModel(): [StructureBorderModel, (next: StructureBorderModel) => void] {
  const [model] = useState<StructureBorderModel>('imperial_marble');

  useEffect(() => {
    try {
      window.localStorage.setItem(STRUCTURE_BORDER_STORAGE_KEY, 'imperial_marble');
    } catch {
      // Ignore storage errors
    }
  }, []);

  return [model, setStoredStructureBorderModel];
}

export interface ForgedTierPalette {
  name: string;
  outerMetalGradient: string;
  innerFrameBorder: string;
  filigreeStroke: string;
  filigreeGlow: string;
  gemTop: string;
  gemMid: string;
  gemBottom: string;
  gemHighlight: string;
  headerBg: string;
  headerDividerColor: string;
  footerBg: string;
  statWellBg: string;
  statWellBorder: string;
  bezelShadow: string;
  textAccent: string;
}

export const FORGED_TIER_PALETTES: Record<number, ForgedTierPalette> = {
  1: {
    name: 'Ferro Temperado',
    outerMetalGradient: 'linear-gradient(145deg, #9ca3af 0%, #4b5563 26%, #1f2937 52%, #6b7280 78%, #374151 100%)',
    innerFrameBorder: 'rgba(203, 213, 225, 0.34)',
    filigreeStroke: '#cbd5e1',
    filigreeGlow: 'rgba(148, 163, 184, 0.45)',
    gemTop: '#f1f5f9',
    gemMid: '#94a3b8',
    gemBottom: '#334155',
    gemHighlight: '#ffffff',
    headerBg: 'linear-gradient(180deg, #272936 0%, #171923 55%, #0f1118 100%)',
    headerDividerColor: 'rgba(148, 163, 184, 0.48)',
    footerBg: 'linear-gradient(180deg, #1b1d27 0%, #101219 52%, #090a0f 100%)',
    statWellBg: 'rgba(12, 13, 20, 0.76)',
    statWellBorder: 'rgba(148, 163, 184, 0.28)',
    bezelShadow: '0 10px 24px rgba(0, 0, 0, 0.88)',
    textAccent: '#e2e8f0',
  },
  2: {
    name: 'Bronze Esmeralda',
    outerMetalGradient: 'linear-gradient(145deg, #6ee7b7 0%, #059669 24%, #064e3b 50%, #34d399 76%, #065f46 100%)',
    innerFrameBorder: 'rgba(110, 231, 183, 0.4)',
    filigreeStroke: '#6ee7b7',
    filigreeGlow: 'rgba(16, 185, 129, 0.58)',
    gemTop: '#d1fae5',
    gemMid: '#10b981',
    gemBottom: '#064e3b',
    gemHighlight: '#ecfdf5',
    headerBg: 'linear-gradient(180deg, #172e28 0%, #10201c 58%, #0a1513 100%)',
    headerDividerColor: 'rgba(52, 211, 153, 0.54)',
    footerBg: 'linear-gradient(180deg, #122621 0%, #0b1815 55%, #07100e 100%)',
    statWellBg: 'rgba(6, 20, 17, 0.8)',
    statWellBorder: 'rgba(52, 211, 153, 0.34)',
    bezelShadow: '0 10px 26px rgba(0, 0, 0, 0.9), 0 0 14px rgba(16, 185, 129, 0.28)',
    textAccent: '#6ee7b7',
  },
  3: {
    name: 'Titânio Celeste',
    outerMetalGradient: 'linear-gradient(145deg, #bae6fd 0%, #0284c7 26%, #172554 52%, #38bdf8 78%, #0369a1 100%)',
    innerFrameBorder: 'rgba(125, 211, 252, 0.44)',
    filigreeStroke: '#7dd3fc',
    filigreeGlow: 'rgba(56, 189, 248, 0.62)',
    gemTop: '#e0f2fe',
    gemMid: '#0ea5e9',
    gemBottom: '#1e3a8a',
    gemHighlight: '#ffffff',
    headerBg: 'linear-gradient(180deg, #18273e 0%, #101b2d 58%, #09111e 100%)',
    headerDividerColor: 'rgba(56, 189, 248, 0.58)',
    footerBg: 'linear-gradient(180deg, #132136 0%, #0c1625 55%, #070e19 100%)',
    statWellBg: 'rgba(8, 17, 32, 0.82)',
    statWellBorder: 'rgba(56, 189, 248, 0.36)',
    bezelShadow: '0 10px 26px rgba(0, 0, 0, 0.9), 0 0 16px rgba(56, 189, 248, 0.34)',
    textAccent: '#7dd3fc',
  },
  4: {
    name: 'Mithril Ametista',
    outerMetalGradient: 'linear-gradient(145deg, #e9d5ff 0%, #9333ea 26%, #3b0764 52%, #c084fc 78%, #6b21a8 100%)',
    innerFrameBorder: 'rgba(216, 180, 254, 0.46)',
    filigreeStroke: '#d8b4fe',
    filigreeGlow: 'rgba(168, 85, 247, 0.68)',
    gemTop: '#f3e8ff',
    gemMid: '#a855f7',
    gemBottom: '#4c1d95',
    gemHighlight: '#ffffff',
    headerBg: 'linear-gradient(180deg, #28193d 0%, #1b102b 58%, #110a1c 100%)',
    headerDividerColor: 'rgba(192, 132, 252, 0.6)',
    footerBg: 'linear-gradient(180deg, #211433 0%, #150c22 55%, #0d0716 100%)',
    statWellBg: 'rgba(19, 10, 32, 0.84)',
    statWellBorder: 'rgba(192, 132, 252, 0.38)',
    bezelShadow: '0 10px 28px rgba(0, 0, 0, 0.92), 0 0 18px rgba(168, 85, 247, 0.4)',
    textAccent: '#d8b4fe',
  },
  5: {
    name: 'Ouro Celestial Forjado',
    outerMetalGradient: 'linear-gradient(145deg, #fef08a 0%, #f59e0b 22%, #78350f 48%, #fbbf24 72%, #b45309 88%, #fde047 100%)',
    innerFrameBorder: 'rgba(253, 224, 71, 0.56)',
    filigreeStroke: '#fde047',
    filigreeGlow: 'rgba(251, 191, 36, 0.78)',
    gemTop: '#fef9c3',
    gemMid: '#f59e0b',
    gemBottom: '#7c2d12',
    gemHighlight: '#ffffff',
    headerBg: 'linear-gradient(180deg, #2d2115 0%, #1d1510 58%, #120d0a 100%)',
    headerDividerColor: 'rgba(251, 191, 36, 0.7)',
    footerBg: 'linear-gradient(180deg, #251b12 0%, #16100b 55%, #0d0907 100%)',
    statWellBg: 'rgba(22, 14, 7, 0.86)',
    statWellBorder: 'rgba(251, 191, 36, 0.44)',
    bezelShadow: '0 12px 30px rgba(0, 0, 0, 0.94), 0 0 22px rgba(245, 158, 11, 0.52)',
    textAccent: '#fde047',
  },
  6: {
    name: 'Astral Prismático',
    outerMetalGradient: 'linear-gradient(135deg, #f9a8d4 0%, #fbbf24 22%, #67e8f9 48%, #c084fc 74%, #f472b6 100%)',
    innerFrameBorder: 'rgba(249, 168, 212, 0.64)',
    filigreeStroke: '#f9a8d4',
    filigreeGlow: 'rgba(236, 72, 153, 0.85)',
    gemTop: '#fdf2f8',
    gemMid: '#ec4899',
    gemBottom: '#4338ca',
    gemHighlight: '#ffffff',
    headerBg: 'linear-gradient(180deg, #271535 0%, #170d25 58%, #0e0818 100%)',
    headerDividerColor: 'rgba(244, 114, 182, 0.74)',
    footerBg: 'linear-gradient(180deg, #211230 0%, #130b1f 55%, #0a0612 100%)',
    statWellBg: 'rgba(18, 9, 32, 0.88)',
    statWellBorder: 'rgba(244, 114, 182, 0.5)',
    bezelShadow: '0 12px 32px rgba(0, 0, 0, 0.96), 0 0 24px rgba(236, 72, 153, 0.62), 0 0 42px rgba(56, 189, 248, 0.38)',
    textAccent: '#f9a8d4',
  },
};

export function getForgedPalette(
  tier: number,
  options?: {
    isLevel2?: boolean;
    isFugaz?: boolean;
    isSkill?: boolean;
    isStructure?: boolean;
    structureModel?: StructureBorderModel;
    allowHiddenTier6?: boolean;
  }
): ForgedTierPalette {
  const effectiveTier = HIDE_TIER_6_BORDER && !options?.allowHiddenTier6 && tier >= 6 ? 5 : tier;
  const base = FORGED_TIER_PALETTES[effectiveTier] || FORGED_TIER_PALETTES[1];

  if (options?.isFugaz) {
    return {
      ...base,
      outerMetalGradient: 'linear-gradient(145deg, #fde68a 0%, #f97316 28%, #7c2d12 56%, #fbbf24 82%, #ea580c 100%)',
      innerFrameBorder: 'rgba(251, 146, 60, 0.68)',
      filigreeStroke: '#fdba74',
      filigreeGlow: 'rgba(249, 115, 22, 0.85)',
      bezelShadow: '0 0 24px rgba(245, 158, 11, 0.85), 0 0 38px rgba(239, 68, 68, 0.6)',
    };
  }

  // Structures: distinct architectural chassis material paired with Tier-tinted details & glow
  if (options?.isStructure) {
    const model = options.structureModel ?? getStoredStructureBorderModel();

    if (model === 'forged_fortress') {
      return {
        ...base,
        name: `Fortaleza de Aço · ${base.name}`,
        outerMetalGradient: `linear-gradient(145deg, #7c8ca1 0%, #334155 24%, #111620 50%, ${base.gemMid} 74%, #1e2633 100%)`,
        innerFrameBorder: base.headerDividerColor,
        headerBg: 'linear-gradient(180deg, #1d2430 0%, #131822 58%, #0b0e14 100%)',
        footerBg: 'linear-gradient(180deg, #181e28 0%, #10141c 55%, #090c11 100%)',
        statWellBg: 'rgba(13, 17, 25, 0.88)',
        statWellBorder: base.statWellBorder,
        bezelShadow: `0 10px 26px rgba(0, 0, 0, 0.94), 0 0 16px ${base.filigreeGlow}`,
      };
    }

    if (model === 'imperial_marble') {
      return {
        ...base,
        name: `Mármore Imperial · ${base.name}`,
        outerMetalGradient: `linear-gradient(145deg, #ebe4d6 0%, #9b9387 24%, #312c26 48%, #d6cdc0 72%, ${base.gemMid} 92%, #575148 100%)`,
        innerFrameBorder: base.headerDividerColor,
        headerBg: 'linear-gradient(180deg, #27231e 0%, #1a1714 58%, #100e0c 100%)',
        footerBg: 'linear-gradient(180deg, #211d19 0%, #151210 55%, #0d0b0a 100%)',
        statWellBg: 'rgba(20, 17, 14, 0.88)',
        statWellBorder: base.statWellBorder,
        bezelShadow: `0 10px 26px rgba(0, 0, 0, 0.92), 0 0 15px ${base.filigreeGlow}`,
      };
    }

    if (model === 'arcane_crystal') {
      return {
        ...base,
        name: `Cristal Arcano · ${base.name}`,
        outerMetalGradient: `linear-gradient(135deg, #e2e8f0 0%, ${base.gemMid} 24%, #111827 50%, #cbd5e1 76%, ${base.gemTop} 100%)`,
        innerFrameBorder: base.innerFrameBorder,
        headerBg: 'linear-gradient(180deg, #171e2e 0%, #0f1421 58%, #090c15 100%)',
        footerBg: 'linear-gradient(180deg, #131927 0%, #0c101b 55%, #070a11 100%)',
        statWellBg: 'rgba(10, 14, 26, 0.88)',
        statWellBorder: base.statWellBorder,
        bezelShadow: `0 10px 28px rgba(0, 0, 0, 0.94), 0 0 20px ${base.filigreeGlow}`,
      };
    }

    // Default: obsidian_monolith
    return {
      ...base,
      name: `Monólito de Obsidiana · ${base.name}`,
      outerMetalGradient: `linear-gradient(145deg, #433e52 0%, #191722 28%, #0b0a10 52%, ${base.gemMid} 78%, #16141e 100%)`,
      innerFrameBorder: base.headerDividerColor,
      headerBg: 'linear-gradient(180deg, #1d1a26 0%, #121019 58%, #0a090f 100%)',
      footerBg: 'linear-gradient(180deg, #171420 0%, #0e0c14 55%, #08070c 100%)',
      statWellBg: 'rgba(13, 11, 20, 0.9)',
      statWellBorder: base.statWellBorder,
      bezelShadow: `0 10px 28px rgba(0, 0, 0, 0.96), 0 0 18px ${base.filigreeGlow}`,
    };
  }

  if (options?.isLevel2 && effectiveTier < 6) {
    return {
      ...base,
      outerMetalGradient: 'linear-gradient(145deg, #fef9c3 0%, #fbbf24 24%, #92400e 50%, #fde047 76%, #b45309 100%)',
      innerFrameBorder: 'rgba(254, 240, 138, 0.72)',
      filigreeStroke: '#fef08a',
      filigreeGlow: 'rgba(251, 191, 36, 0.9)',
      headerDividerColor: 'rgba(253, 224, 71, 0.8)',
      bezelShadow: '0 0 26px rgba(251, 191, 36, 0.85), 0 0 44px rgba(217, 70, 239, 0.28)',
    };
  }

  // Skills: Grimório Arcano — slender dark midnight grimoire edge threaded with the Tier's metallic brilliance
  if (options?.isSkill) {
    return {
      ...base,
      name: `Grimório Arcano · ${base.name}`,
      outerMetalGradient: `linear-gradient(145deg, ${base.gemTop} 0%, #1e2544 20%, ${base.gemMid} 50%, #141932 80%, ${base.gemTop} 100%)`,
      innerFrameBorder: base.headerDividerColor,
      headerBg: 'linear-gradient(180deg, #181f38 0%, #101529 58%, #0a0d1b 100%)',
      footerBg: 'linear-gradient(180deg, #141a30 0%, #0d1223 55%, #080b16 100%)',
      statWellBg: 'rgba(11, 15, 32, 0.86)',
      statWellBorder: base.headerDividerColor,
      bezelShadow: `0 10px 26px rgba(0, 0, 0, 0.92), 0 0 18px ${base.filigreeGlow}`,
    };
  }

  return base;
}
