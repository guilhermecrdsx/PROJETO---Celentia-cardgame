import React, { useEffect, useRef } from 'react';
import { sound } from '../services/soundEffects';
import { useVisualPreferences } from '../utils/visualTheme';
import { getUnitVfxImpactProgress } from '../utils/animationSequencer';

export type UnitVfxType =
  | 'fernando_ember'
  | 'vilma_fire_wave'
  | 'virtus_impetus'
  | 'salazar_torpor'
  | 'inariel_fire_hit'
  | 'bor_phoenix_rebirth'
  | 'helio_solar_flare'
  | 'o_sol_heal_helio'
  | 'o_sol_lvl2_oblit_disintegrate'
  | 'o_sol_lvl2_drain'
  | 'fanx_aqua_blessing'
  | 'cristalys_aqua_heal'
  | 'vanusa_reveal'
  | 'krust_crypt_reopen'
  | 'glauco_snowflake_def'
  | 'kore_death_blast'
  | 'juci_dragon_breath'
  | 'bonetrus_frost_fog'
  | 'bonetrus_lvl2_solo_slash'
  | 'bonetrus_lamina_attach'
  | 'finn_hp_boost'
  | 'kyn_bonk'
  | 'mara_potion_power'
  | 'tyn_lightning_dodge'
  | 'atormentador_fusion'
  | 'atormentador_stun_bolt'
  | 'karaty_chain_lightning'
  | 'barao_well_lvl2_bolts'
  | 'mipo_purple_hp'
  | 'karlo_death_shockwave'
  | 'mesmerino_mirror'
  | 'rainha_liz_power_decree'
  | 'licia_lvl2_light_wave'
  | 'philio_soul_orb'
  | 'tiryu_self_harm'
  | 'zyk_purple_coin'
  | 'lunario_sleep_beam'
  | 'lunario_lvl2_consume'
  | 'a_lua_heal_lunario'
  | 'a_lua_lvl2_sleep'
  | 'a_lua_lvl2_drain'
  | 'a_lua_lunario_obliterate'
  | 'pcie_shield_block'
  | 'wyr_dragon_heal'
  | 'rei_mauricio_decree'
  | 'saniel_lvl2_drain'
  | 'ambroz_alvorada_crit'
  | 'bia_furto_feerico'
  | 'nulio_luz_revigorante'
  | 'lucent_purificacao_ardente'
  | 'mavie_ceifa_luminosa'
  | 'falanx_onda_luz'
  | 'kamui_chamado_sagrado'
  | 'torvyx_visao_celestial'
  | 'umael_imposicao_duelo'
  | 'polus_golpe_penetrante'
  | 'vergor_metamorfo_divino'
  | 'xeno_julgamento_paralizante'
  | 'zael_bencao_ressurreicao'
  | 'zael_exilio_crepusculo'
  | 'faleziel_revelacao_angiris'
  | 'kaliel_bencao_global'
  | 'kaliel_comunhao_angiris'
  | 'saniel_ascensao_lvl2'
  | 'targor_praga_breath'
  | 'atlaziel_plague_wings'
  | 'atlaziel_redeemed_radiance_wings'
  | 'atlaziel_torpor_detonation'
  | 'atlaziel_fallen_execute'
  | 'barelio_chains_imprison'
  | 'barelio_usurp_tick'
  | 'corte_das_fadas_miracle'
  | 'gangnyr_bleed_slash'
  | 'gangnyr_hemorrhage_burst'
  | 'hamelia_putrid_corrosion'
  | 'celia_frost_bonus'
  | 'celia_ice_barrier'
  | 'vilma_fire_bonus'
  | 'vilma_fire_barrier'
  | 'mago_uhr_draw_arcana'
  | 'gough_arrow_forge'
  | 'herox_cosmic_execute'
  | 'inariel_fire_wings'
  | 'umael_enfrentar_bolt'
  | 'milton_stone_blessing'
  | 'lamina_criogenese'
  | 'cavaleiro_tenacidade_onda'
  | 'cavaleiro_partilha_dano'
  | 'bor_fire_rally'
  | 'ilio_sleep_growth'
  | 'krust_player_heal'
  | 'daniel_summon_block'
  | 'zael_magic_cosmic_ward'
  | 'barao_well_stance_shift'
  | 'barao_well_storm_ascension'
  | 'bonetrus_global_power_blessing'
  | 'bonetrus_lvl2_ice_wave'
  | 'craff_runic_presence'
  | 'craff_rochedo_power_surge'
  | 'helio_dual_flare_conjure'
  | 'helio_first_attack_rally'
  | 'helio_solar_overdrive'
  | 'lunario_letargia_conjure'
  | 'lunario_sleep_siphon'
  | 'lunario_silver_skin_ward'
  | 'titano_abyssal_weaken'
  | 'dragon_fury_roar'
  | 'arbitro_ether_drain'
  | 'oder_arcane_laser'
  | 'xadrez_checkmate_mark'
  | 'nelar_shadow_eclipse'
  | 'hylz_solar_core_detonation'
  | 'florelia_floral_bloom'
  | 'forja_temper_charge'
  | 'forja_temper_complete'
  | 'forja_blacksmith_blessing'
  | 'mythic_weapon_bind';

export interface UnitVfxEvent {
  id: string;
  type: UnitVfxType;
  sourceId?: string;
  secondarySourceId?: string;
  targetIds?: string[];
  targetPoints?: Point[];
  ownerSide?: 'player' | 'opponent';
  targetPlayerSide?: 'player' | 'opponent';
  label?: string;
  previewMode?: boolean;
  powerValue?: number;
  impactAt?: number;
  metadata?: {
    stance?: 'attack' | 'defense';
    undefended?: boolean;
    dragonElement?: string;
    dragonName?: string;
    drainedFractals?: number;
    courtPieceIds?: string[];
    nelarDrawKind?: 'shadow_buff' | 'skill_copy' | 'both' | 'normal' | 'empty';
    floreliaPlantVariant?: 'carnivora' | 'lirio' | 'overgrow';
    mythicWeaponId?: string;
    mythicWeaponName?: string;
    mythicWeaponElement?: string;
    mythicWeaponShape?: string;
    mythicWeaponAccent?: string;
    mythicWeaponAffinity?: boolean;
    forjaChargeCurrent?: number;
    forjaChargeTarget?: number;
    sanielStats?: {
      hp: number;
      atk: number;
      power: number;
      victimName: string;
      conditions: string[];
    };
  };
}

export const UNIT_VFX_DURATIONS: Record<UnitVfxType, number> = {
  fernando_ember: 1000,
  vilma_fire_wave: 900,
  virtus_impetus: 880,
  salazar_torpor: 1250,
  inariel_fire_hit: 920,
  bor_phoenix_rebirth: 2750,
  helio_solar_flare: 950,
  o_sol_heal_helio: 900,
  o_sol_lvl2_oblit_disintegrate: 1900,
  o_sol_lvl2_drain: 900,
  fanx_aqua_blessing: 1080,
  cristalys_aqua_heal: 880,
  vanusa_reveal: 900,
  krust_crypt_reopen: 1120,
  glauco_snowflake_def: 1000,
  kore_death_blast: 1400,
  juci_dragon_breath: 1320,
  bonetrus_frost_fog: 950,
  bonetrus_lvl2_solo_slash: 2250,
  bonetrus_lamina_attach: 2100,
  finn_hp_boost: 900,
  kyn_bonk: 820,
  mara_potion_power: 1000,
  tyn_lightning_dodge: 1120,
  atormentador_fusion: 2650,
  atormentador_stun_bolt: 1180,
  karaty_chain_lightning: 1280,
  barao_well_lvl2_bolts: 2050,
  mipo_purple_hp: 850,
  karlo_death_shockwave: 1500,
  mesmerino_mirror: 1320,
  rainha_liz_power_decree: 1360,
  licia_lvl2_light_wave: 1800,
  philio_soul_orb: 880,
  tiryu_self_harm: 800,
  zyk_purple_coin: 1380,
  lunario_sleep_beam: 880,
  lunario_lvl2_consume: 2150,
  a_lua_heal_lunario: 900,
  a_lua_lvl2_sleep: 950,
  a_lua_lvl2_drain: 950,
  a_lua_lunario_obliterate: 1350,
  pcie_shield_block: 1100,
  wyr_dragon_heal: 880,
  rei_mauricio_decree: 900,
  saniel_lvl2_drain: 2450,
  ambroz_alvorada_crit: 900,
  bia_furto_feerico: 980,
  nulio_luz_revigorante: 1040,
  lucent_purificacao_ardente: 980,
  mavie_ceifa_luminosa: 960,
  falanx_onda_luz: 1450,
  kamui_chamado_sagrado: 980,
  torvyx_visao_celestial: 960,
  umael_imposicao_duelo: 960,
  polus_golpe_penetrante: 1250,
  vergor_metamorfo_divino: 1720,
  xeno_julgamento_paralizante: 1580,
  zael_bencao_ressurreicao: 1420,
  zael_exilio_crepusculo: 1120,
  faleziel_revelacao_angiris: 2350,
  kaliel_bencao_global: 2450,
  kaliel_comunhao_angiris: 2250,
  saniel_ascensao_lvl2: 2350,
  targor_praga_breath: 1350,
  atlaziel_plague_wings: 1700,
  atlaziel_redeemed_radiance_wings: 1700,
  atlaziel_torpor_detonation: 1450,
  atlaziel_fallen_execute: 1650,
  barelio_chains_imprison: 1900,
  barelio_usurp_tick: 1380,
  corte_das_fadas_miracle: 1850,
  gangnyr_bleed_slash: 1250,
  gangnyr_hemorrhage_burst: 1520,
  hamelia_putrid_corrosion: 1620,
  celia_frost_bonus: 960,
  celia_ice_barrier: 880,
  vilma_fire_bonus: 960,
  vilma_fire_barrier: 880,
  mago_uhr_draw_arcana: 920,
  gough_arrow_forge: 820,
  herox_cosmic_execute: 1450,
  inariel_fire_wings: 1620,
  umael_enfrentar_bolt: 1150,
  milton_stone_blessing: 1120,
  lamina_criogenese: 1580,
  cavaleiro_tenacidade_onda: 1480,
  cavaleiro_partilha_dano: 1180,
  bor_fire_rally: 1380,
  ilio_sleep_growth: 1350,
  krust_player_heal: 1420,
  daniel_summon_block: 1450,
  zael_magic_cosmic_ward: 1020,
  barao_well_stance_shift: 1480,
  barao_well_storm_ascension: 2250,
  bonetrus_global_power_blessing: 2150,
  bonetrus_lvl2_ice_wave: 2200,
  craff_runic_presence: 1950,
  craff_rochedo_power_surge: 1680,
  helio_dual_flare_conjure: 1950,
  helio_first_attack_rally: 2200,
  helio_solar_overdrive: 1780,
  lunario_letargia_conjure: 1850,
  lunario_sleep_siphon: 1650,
  lunario_silver_skin_ward: 1380,
  titano_abyssal_weaken: 1850,
  dragon_fury_roar: 1650,
  arbitro_ether_drain: 1350,
  oder_arcane_laser: 1480,
  xadrez_checkmate_mark: 1750,
  nelar_shadow_eclipse: 1850,
  hylz_solar_core_detonation: 1950,
  florelia_floral_bloom: 1850,
  forja_temper_charge: 1450,
  forja_temper_complete: 2600,
  forja_blacksmith_blessing: 2450,
  mythic_weapon_bind: 2200,
};

export function getUnitVfxDuration(vfx: UnitVfxEvent): number {
  if (vfx.type === 'karlo_death_shockwave') {
    const pwr = Math.max(1, vfx.powerValue ?? 12);
    if (pwr >= 100) {
      // Pináculo Secreto (100+ Poder): 2000ms exatos de acúmulo de energia + 1600ms de explosão cataclísmica
      return 3600;
    }
    const norm = Math.max(0, Math.min(1, (pwr - 10) / 90));
    return Math.round(1450 + norm * 1100);
  }
  return UNIT_VFX_DURATIONS[vfx.type] || 850;
}

interface Point {
  x: number;
  y: number;
  w?: number;
  h?: number;
}

interface UnitAnimationsOverlayProps {
  vfx: UnitVfxEvent | null;
  onImpact?: (vfxId: string) => void;
  onComplete: () => void;
}

function getElementCenter(selector: string): Point | null {
  const els = Array.from(document.querySelectorAll(selector)) as HTMLElement[];
  for (const el of els) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
    }
  }
  return null;
}

/**
 * Desenha uma corrente forjada abissal com elos metálicos entrelaçados reais,
 * brilho espectral e partículas de drenagem ao longo da curva quadrática.
 */
function drawForgedAbyssalChain(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  curveOffset: number,
  sec: number,
  alpha: number,
  options?: {
    linkSpacing?: number;
    linkLength?: number;
    linkWidth?: number;
    primaryColor?: string;
    highlightColor?: string;
    glowColor?: string;
    siphonParticles?: number;
  }
) {
  const spacing = options?.linkSpacing ?? 13;
  const linkLen = options?.linkLength ?? 15;
  const linkWid = options?.linkWidth ?? 7.5;
  const primary = options?.primaryColor ?? '#a855f7';
  const highlight = options?.highlightColor ?? '#f5d0fe';
  const glow = options?.glowColor ?? '#d946ef';
  const siphonCount = options?.siphonParticles ?? 3;

  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy);
  if (dist < 4) return;

  const nx = -dy / dist;
  const ny = dx / dist;
  const sway = Math.sin(sec * 3.4 + curveOffset * 0.05) * 6;
  const cx = (x1 + x2) / 2 + nx * (curveOffset + sway);
  const cy = (y1 + y2) / 2 + ny * (curveOffset + sway);

  const sampleQuad = (t: number) => {
    const mt = 1 - t;
    const x = mt * mt * x1 + 2 * mt * t * cx + t * t * x2;
    const y = mt * mt * y1 + 2 * mt * t * cy + t * t * y2;
    const tx = 2 * mt * (cx - x1) + 2 * t * (x2 - cx);
    const ty = 2 * mt * (cy - y1) + 2 * t * (y2 - cy);
    const angle = Math.atan2(ty, tx);
    return { x, y, angle };
  };

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

  // 1. Feixe energético abissal de fundo sob os elos
  ctx.strokeStyle = glow;
  ctx.lineWidth = linkWid + 4;
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha * 0.25));
  ctx.shadowColor = glow;
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(cx, cy, x2, y2);
  ctx.stroke();

  // 2. Elos metálicos entrelaçados (alternando elos abertos e elos de perfil)
  const steps = Math.max(3, Math.floor(dist / spacing));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const pt = sampleQuad(t);
    const isFlatLink = i % 2 === 0;

    ctx.save();
    ctx.translate(pt.x, pt.y);
    ctx.rotate(pt.angle);

    if (isFlatLink) {
      // Elo oval aberto com furo central
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha * 0.95));
      ctx.fillStyle = '#1e1030';
      ctx.strokeStyle = primary;
      ctx.lineWidth = 2.6;
      ctx.shadowColor = glow;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.roundRect(-linkLen / 2, -linkWid / 2, linkLen, linkWid, linkWid / 2);
      ctx.fill();
      ctx.stroke();

      // Brilho especular metálico no topo do elo
      ctx.strokeStyle = highlight;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.roundRect(-linkLen / 2 + 2, -linkWid / 2 + 1.2, linkLen - 4, linkWid - 2.4, (linkWid - 2.4) / 2);
      ctx.stroke();
    } else {
      // Elo conector de perfil (entrelaçando os elos planos)
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.fillStyle = highlight;
      ctx.strokeStyle = '#3b0764';
      ctx.lineWidth = 1.6;
      ctx.shadowColor = glow;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.roundRect(-linkLen * 0.36, -linkWid * 0.26, linkLen * 0.72, linkWid * 0.52, 2.5);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // 3. Partículas de usurpação fluindo do prisioneiro (x2,y2) para Barelio (x1,y1)
  for (let pIdx = 0; pIdx < siphonCount; pIdx++) {
    const flowT = 1 - ((sec * 0.85 + pIdx / Math.max(1, siphonCount)) % 1);
    const pt = sampleQuad(flowT);
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha * 0.9));
    ctx.fillStyle = pIdx % 2 === 0 ? '#f0abfc' : '#fb7185';
    ctx.shadowColor = '#e879f9';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawShackleCollar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  sec: number,
  alpha: number
) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.translate(x, y);
  ctx.rotate(sec * 0.9);

  ctx.strokeStyle = '#c084fc';
  ctx.fillStyle = 'rgba(24, 9, 38, 0.78)';
  ctx.lineWidth = 3.2;
  ctx.shadowColor = '#a855f7';
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  // Cravos/argolas da algema
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const rx = Math.cos(a) * radius;
    const ry = Math.sin(a) * radius;
    ctx.fillStyle = '#f5d0fe';
    ctx.beginPath();
    ctx.arc(rx, ry, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export const UnitAnimationsOverlay: React.FC<UnitAnimationsOverlayProps> = ({
  vfx,
  onImpact,
  onComplete,
}) => {
  const { animationMode, skillAndUnitVfx } = useVisualPreferences();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const onImpactRef = useRef(onImpact);
  onImpactRef.current = onImpact;
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const isOff = animationMode === 'off' || !skillAndUnitVfx;
  const isStatic = !isOff && animationMode === 'static';

  useEffect(() => {
    if (!vfx) return;

    const durationMs = isOff ? 40 : isStatic ? 650 : getUnitVfxDuration(vfx);
    const impactProgress = getUnitVfxImpactProgress(vfx.type, vfx.impactAt);
    const impactDelayMs = isOff
      ? 10
      : isStatic
      ? Math.round(durationMs * 0.35)
      : Math.round(durationMs * impactProgress);

    let completed = false;
    let impactFired = false;
    const fireImpact = () => {
      if (impactFired) return;
      impactFired = true;
      try {
        onImpactRef.current?.(vfx.id);
      } catch (err) {
        console.error('Erro no callback onImpact de animação de unidade:', err);
      }
    };

    const finish = () => {
      if (completed) return;
      completed = true;
      fireImpact();
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      onCompleteRef.current();
    };
    const impactTimer = window.setTimeout(fireImpact, impactDelayMs);
    const safetyTimer = window.setTimeout(finish, isOff ? 40 : isStatic ? 650 : durationMs + 250);

    try {
      sound.playUnitVfx(vfx.type, vfx.powerValue, vfx.metadata?.dragonElement);
    } catch {
      // Ignore audio block before user gesture
    }

    if (isOff || isStatic) {
      return () => {
        completed = true;
        window.clearTimeout(impactTimer);
        window.clearTimeout(safetyTimer);
      };
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      return () => {
        completed = true;
        window.clearTimeout(impactTimer);
        window.clearTimeout(safetyTimer);
      };
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return () => {
        completed = true;
        window.clearTimeout(impactTimer);
        window.clearTimeout(safetyTimer);
      };
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isPreview = Boolean(vfx.previewMode);

    const resolveSource = (): Point => {
      if (isPreview) {
        return { x: vw * 0.34, y: vh * 0.56, w: 120, h: 170 };
      }
      if (vfx.sourceId) {
        const pt = getElementCenter(`[data-unit-instance-id="${vfx.sourceId}"]`);
        if (pt) return pt;
      }
      return {
        x: vw * 0.5,
        y: vfx.ownerSide === 'opponent' ? vh * 0.28 : vh * 0.72,
        w: 110,
        h: 150,
      };
    };

    const resolveSecondarySource = (): Point => {
      if (isPreview) {
        return { x: vw * 0.5, y: vh * 0.64, w: 110, h: 150 };
      }
      if (vfx.secondarySourceId) {
        const pt = getElementCenter(`[data-unit-instance-id="${vfx.secondarySourceId}"]`);
        if (pt) return pt;
      }
      return { x: vw * 0.65, y: vh * 0.72, w: 110, h: 150 };
    };

    const resolveTargets = (): Point[] => {
      if (isPreview) {
        if (
          vfx.type === 'vilma_fire_wave' ||
          vfx.type === 'kore_death_blast' ||
          vfx.type === 'juci_dragon_breath' ||
          vfx.type === 'bonetrus_frost_fog' ||
          vfx.type === 'karaty_chain_lightning' ||
          vfx.type === 'karlo_death_shockwave' ||
          vfx.type === 'a_lua_lvl2_sleep' ||
          vfx.type === 'a_lua_lunario_obliterate' ||
          vfx.type === 'licia_lvl2_light_wave' ||
          vfx.type === 'rainha_liz_power_decree' ||
          vfx.type === 'rei_mauricio_decree' ||
          vfx.type === 'virtus_impetus' ||
          vfx.type === 'bonetrus_lvl2_solo_slash' ||
          vfx.type === 'falanx_onda_luz' ||
          vfx.type === 'zael_bencao_ressurreicao' ||
          vfx.type === 'kaliel_bencao_global' ||
          vfx.type === 'kaliel_comunhao_angiris' ||
          vfx.type === 'corte_das_fadas_miracle' ||
          vfx.type === 'atlaziel_plague_wings' ||
          vfx.type === 'atlaziel_redeemed_radiance_wings' ||
          vfx.type === 'atlaziel_torpor_detonation' ||
          vfx.type === 'inariel_fire_wings' ||
          vfx.type === 'lamina_criogenese' ||
          vfx.type === 'cavaleiro_tenacidade_onda' ||
          vfx.type === 'cavaleiro_partilha_dano' ||
          vfx.type === 'bor_fire_rally' ||
          vfx.type === 'bonetrus_global_power_blessing' ||
          vfx.type === 'bonetrus_lvl2_ice_wave' ||
          vfx.type === 'craff_runic_presence' ||
          vfx.type === 'helio_first_attack_rally' ||
          vfx.type === 'lunario_lvl2_consume' ||
          vfx.type === 'lunario_sleep_siphon' ||
          vfx.type === 'oder_arcane_laser' ||
          vfx.type === 'nelar_shadow_eclipse' ||
          vfx.type === 'hylz_solar_core_detonation' ||
          vfx.type === 'florelia_floral_bloom'
        ) {
          const isAlliedBand =
            vfx.type === 'zael_bencao_ressurreicao' ||
            vfx.type === 'kaliel_bencao_global' ||
            vfx.type === 'kaliel_comunhao_angiris' ||
            vfx.type === 'corte_das_fadas_miracle' ||
            vfx.type === 'rainha_liz_power_decree' ||
            vfx.type === 'cavaleiro_tenacidade_onda' ||
            vfx.type === 'cavaleiro_partilha_dano' ||
            vfx.type === 'bor_fire_rally' ||
            vfx.type === 'bonetrus_global_power_blessing' ||
            vfx.type === 'craff_runic_presence' ||
            vfx.type === 'helio_first_attack_rally' ||
            vfx.type === 'florelia_floral_bloom';
          const bandY = isAlliedBand ? vh * 0.58 : vh * 0.36;
          return [
            { x: vw * 0.36, y: bandY, w: 110, h: 150 },
            { x: vw * 0.5, y: bandY - 10, w: 110, h: 150 },
            { x: vw * 0.64, y: bandY, w: 110, h: 150 },
          ];
        }
        if (
          vfx.type === 'barao_well_lvl2_bolts' ||
          vfx.type === 'salazar_torpor' ||
          vfx.type === 'xeno_julgamento_paralizante' ||
          vfx.type === 'targor_praga_breath' ||
          vfx.type === 'atlaziel_fallen_execute'
        ) {
          return [
            { x: vw * 0.41, y: vh * 0.38, w: 110, h: 150 },
            { x: vw * 0.59, y: vh * 0.38, w: 110, h: 150 },
          ];
        }
        return [{ x: vw * 0.64, y: vh * 0.44, w: 120, h: 170 }];
      }

      if (vfx.targetPlayerSide) {
        const hpEl = getElementCenter(`[data-hp-bar="${vfx.targetPlayerSide}"]`);
        if (hpEl) return [hpEl];
        return [{ x: vw * 0.12, y: vfx.targetPlayerSide === 'opponent' ? vh * 0.14 : vh * 0.86 }];
      }

      if (vfx.type === 'krust_crypt_reopen') {
        const side = vfx.ownerSide || 'player';
        const gy = getElementCenter(`[data-graveyard="${side}"]`);
        if (gy) return [gy];
        return [{ x: vw * 0.88, y: side === 'opponent' ? vh * 0.2 : vh * 0.8 }];
      }

      if (vfx.type === 'zyk_purple_coin') {
        const coin = getElementCenter('[data-role-coin="true"]');
        if (coin) return [coin];
        return [{ x: 74, y: vh * 0.5 }];
      }

      if (vfx.targetPoints && vfx.targetPoints.length > 0) {
        return vfx.targetPoints;
      }

      if (vfx.targetIds && vfx.targetIds.length > 0) {
        const pts = vfx.targetIds
          .map(
            (id) =>
              getElementCenter(`[data-unit-instance-id="${id}"]`) ||
              getElementCenter(`[data-barelio-prisoner-id="${id}"]`)
          )
          .filter((p): p is Point => p !== null);
        if (pts.length > 0) return pts;
      }

      const enemySideY = vfx.ownerSide === 'opponent' ? vh * 0.68 : vh * 0.3;
      return [{ x: vw * 0.5, y: enemySideY, w: 110, h: 150 }];
    };

    const resolveZonePoint = (selector: string, fallback: Point): Point => {
      if (isPreview) return fallback;
      const found = getElementCenter(selector);
      return found || fallback;
    };

    const src = resolveSource();
    const secSrc = resolveSecondarySource();
    const targets = resolveTargets();
    const primaryTarget = targets[0] || { x: vw * 0.5, y: vh * 0.5 };

    const seeds = Array.from({ length: 42 }, (_, i) => ({
      angle: (i / 42) * Math.PI * 2 + (i % 3) * 0.17,
      dist: 0.35 + ((i * 29) % 100) / 100,
      speed: 0.6 + ((i * 19) % 100) / 100,
      size: 2.2 + ((i * 13) % 7),
    }));

    const drawBadge = (x: number, y: number, text: string, border: string, textColor: string, alpha: number) => {
      if (!text) return;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.font = '800 13px "Cinzel", system-ui, sans-serif';
      const padX = 14;
      const metrics = ctx.measureText(text);
      const bw = metrics.width + padX * 2;
      const bh = 28;
      const bx = Math.max(bw / 2 + 12, Math.min(vw - bw / 2 - 12, x));
      const by = Math.max(30, Math.min(vh - 30, y));

      ctx.fillStyle = 'rgba(10, 8, 18, 0.92)';
      ctx.strokeStyle = border;
      ctx.lineWidth = 2;
      ctx.shadowColor = border;
      ctx.shadowBlur = 16;

      ctx.beginPath();
      ctx.roundRect(bx - bw / 2, by - bh / 2, bw, bh, 8);
      ctx.fill();
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.fillStyle = textColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, bx, by + 0.5);
      ctx.restore();
    };

    const drawBolt = (x1: number, y1: number, x2: number, y2: number, color: string, width: number, alpha: number, phase: number) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.shadowColor = color;
      ctx.shadowBlur = 22;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      const steps = 8;
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const jx = Math.sin(phase * 32 + i * 4.3) * 18;
        const jy = Math.cos(phase * 27 + i * 3.7) * 14;
        ctx.lineTo(x1 + (x2 - x1) * t + jx, y1 + (y2 - y1) * t + jy);
      }
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();
    };

    const drawWingPair = (
      cx: number,
      cy: number,
      span: number,
      openFactor: number,
      primaryColor: string,
      secondaryColor: string,
      alpha: number
    ) => {
      const safeOpen = Math.max(0, Math.min(1.5, openFactor));
      const safeAlpha = Math.max(0, Math.min(1, alpha));
      if (safeAlpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = safeAlpha;
      ctx.shadowColor = primaryColor;
      ctx.shadowBlur = 24;
      [-1, 1].forEach((dir) => {
        for (let f = 0; f < 5; f++) {
          const ang = (-0.52 + f * 0.22) * safeOpen;
          const len = Math.max(4, span * (1 - f * 0.11));
          ctx.strokeStyle = f % 2 === 0 ? primaryColor : secondaryColor;
          ctx.lineWidth = Math.max(2.2, 8.5 - f * 1.3);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(cx + dir * 12, cy);
          ctx.quadraticCurveTo(
            cx + dir * len * 0.55,
            cy - Math.abs(Math.cos(ang)) * (span * 0.42) - 10,
            cx + dir * Math.cos(ang * 0.48) * len,
            cy + Math.sin(ang) * (span * 0.35) - 8
          );
          ctx.stroke();
        }
      });
      ctx.restore();
    };

    /**
     * Renderizador procedural de asas emplumadas articuladas e fluidas (3 camadas anatômicas):
     * - Cinemática real de batida de asa: abertura/elevação -> ápice -> golpe descendente com flexão das pontas -> planar.
     * - 9 rêmiges primárias esculpidas com cálamo central + 7 penas secundárias + 5 coberteiras escapulares + crista óssea.
     */
    const drawArticulatedFeatheredWings = (
      cx: number,
      cy: number,
      span: number,
      progress: number,
      palette: 'fallen_plague' | 'redeemed_divine' | 'solar_fire',
      alpha: number,
      timeSec: number
    ) => {
      const safeAlpha = Math.max(0, Math.min(1, alpha));
      if (safeAlpha <= 0.01) return;

      const isDivine = palette === 'redeemed_divine';
      const isSolarFire = palette === 'solar_fire';
      // Multi-phase wingbeat kinematics (upstroke lift -> apex pause -> sweeping downstroke -> smooth hover recovery)
      let unfurl = 1;
      let wingLift = 0; // positive = raised high, negative = swept downward
      let tipLag = 0; // secondary feather drag/whip flexibility
      if (progress < 0.28) {
        const u = progress / 0.28;
        const ease = 1 - Math.pow(1 - u, 3);
        unfurl = 0.22 + 0.78 * ease;
        wingLift = 0.85 * ease;
        tipLag = -0.32 * Math.sin(u * Math.PI);
      } else if (progress < 0.37) {
        const u = (progress - 0.28) / 0.09;
        unfurl = 1.0 + 0.06 * Math.sin(u * Math.PI);
        wingLift = 0.85 + 0.14 * Math.sin(u * Math.PI);
        tipLag = 0.08 * u;
      } else if (progress < 0.66) {
        const u = (progress - 0.37) / 0.29;
        // Powerful aerodynamic downstroke
        const stroke = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
        unfurl = 1.04 - 0.08 * Math.sin(u * Math.PI);
        wingLift = 0.85 - 1.58 * stroke;
        tipLag = 0.56 * Math.sin(u * Math.PI);
      } else {
        const u = (progress - 0.66) / 0.34;
        const recover = 1 - Math.pow(1 - u, 2);
        unfurl = 0.96 - 0.14 * recover;
        wingLift = -0.73 + 0.78 * recover + Math.sin(timeSec * 6) * 0.04;
        tipLag = -0.18 * Math.sin(u * Math.PI);
      }

      const drawSingleFeather = (
        ox: number,
        oy: number,
        angle: number,
        length: number,
        width: number,
        bend: number,
        fillOuter: string,
        fillInner: string,
        rimColor: string,
        shaftColor: string
      ) => {
        ctx.save();
        ctx.translate(ox, oy);
        ctx.rotate(angle);
        const grad = ctx.createLinearGradient(0, 0, length, 0);
        grad.addColorStop(0, fillInner);
        grad.addColorStop(0.65, fillOuter);
        grad.addColorStop(1, rimColor);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(
          length * 0.26,
          -width * 0.95 + bend * 0.3,
          length * 0.74,
          -width * 0.62 + bend * 0.85,
          length,
          bend
        );
        ctx.bezierCurveTo(
          length * 0.76,
          width * 0.72 + bend * 0.9,
          length * 0.28,
          width * 0.86 + bend * 0.35,
          0,
          0
        );
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = rimColor;
        ctx.lineWidth = 1.1;
        ctx.stroke();

        // Central rachis feather shaft
        ctx.strokeStyle = shaftColor;
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.moveTo(2, 0);
        ctx.quadraticCurveTo(length * 0.52, bend * 0.45, length * 0.92, bend * 0.95);
        ctx.stroke();
        ctx.restore();
      };

      ctx.save();
      ctx.globalAlpha = safeAlpha;

      const primaryOuter = isSolarFire ? '#f97316' : isDivine ? '#fef08a' : '#1b102c';
      const primaryInner = isSolarFire ? '#991b1b' : isDivine ? '#fffbeb' : '#090512';
      const primaryRim = isSolarFire ? '#fef08a' : isDivine ? '#ffffff' : '#c084fc';
      const primaryShaft = isSolarFire ? 'rgba(254, 240, 138, 0.92)' : isDivine ? 'rgba(255, 255, 255, 0.9)' : 'rgba(216, 180, 254, 0.55)';

      const secOuter = isSolarFire ? '#ea580c' : isDivine ? '#fbbf24' : '#2e1065';
      const secInner = isSolarFire ? '#7f1d1d' : isDivine ? '#fef3c7' : '#0f071f';
      const secRim = isSolarFire ? '#fde047' : isDivine ? '#fef08a' : '#a855f7';

      const covertOuter = isSolarFire ? '#dc2626' : isDivine ? '#f59e0b' : '#3b0764';
      const covertInner = isSolarFire ? '#450a0a' : isDivine ? '#fde68a' : '#140826';
      const covertRim = isSolarFire ? '#fbbf24' : isDivine ? '#fffbeb' : '#e879f9';

      [-1, 1].forEach((dir) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(dir, 1);

        // Articulated skeletal joints (Shoulder -> Elbow -> Wrist -> Wingtip)
        const shoulderX = 14;
        const shoulderY = 4;
        const elbowX = span * 0.31 * unfurl;
        const elbowY = -span * (0.28 * wingLift + 0.14) * unfurl;
        const wristX = span * 0.64 * unfurl;
        const wristY = -span * (0.48 * wingLift + 0.22 - tipLag * 0.14) * unfurl;
        const tipX = span * 1.02 * unfurl;
        const tipY = -span * (0.42 * wingLift + 0.08 - tipLag * 0.38) * unfurl;

        ctx.shadowColor = isSolarFire ? '#f97316' : isDivine ? '#fbbf24' : '#9333ea';
        ctx.shadowBlur = isSolarFire ? 30 : isDivine ? 28 : 22;

        // Layer 1: 9 Primary Flight Feathers (Remiges) fanning from wrist -> wingtip with graceful phase lag
        const primaryCount = 9;
        for (let i = primaryCount - 1; i >= 0; i--) {
          const frac = i / (primaryCount - 1);
          const ox = wristX + (tipX - wristX) * (frac * 0.84);
          const oy = wristY + (tipY - wristY) * (frac * 0.84);
          const baseFan = 0.58 - frac * 0.92;
          const phaseBend = (tipLag * (0.45 + frac * 0.95)) * 18;
          const featherAngle = baseFan - wingLift * (0.36 + frac * 0.18) + tipLag * (0.24 + frac * 0.28);
          const featherLen = span * (0.46 + 0.24 * Math.sin(frac * Math.PI * 0.82)) * unfurl;
          const featherW = Math.max(6.5, 13.5 - frac * 4.5);
          drawSingleFeather(
            ox,
            oy,
            featherAngle,
            featherLen,
            featherW,
            phaseBend,
            primaryOuter,
            primaryInner,
            primaryRim,
            primaryShaft
          );
        }

        // Layer 2: 7 Secondary Flight Feathers along elbow -> wrist
        const secCount = 7;
        for (let i = secCount - 1; i >= 0; i--) {
          const frac = i / (secCount - 1);
          const ox = elbowX + (wristX - elbowX) * frac;
          const oy = elbowY + (wristY - elbowY) * frac;
          const featherAngle = 1.08 - frac * 0.56 - wingLift * 0.28 + tipLag * 0.16;
          const featherLen = span * (0.36 + frac * 0.13) * unfurl;
          const featherW = Math.max(7.5, 14 - frac * 2.5);
          drawSingleFeather(
            ox,
            oy,
            featherAngle,
            featherLen,
            featherW,
            tipLag * 10,
            secOuter,
            secInner,
            secRim,
            primaryShaft
          );
        }

        // Layer 3: 5 Sculpted Scapular / Covert Mantle Plumes anchoring shoulder -> elbow
        const covertCount = 5;
        for (let i = covertCount - 1; i >= 0; i--) {
          const frac = i / (covertCount - 1);
          const ox = shoulderX + (wristX - shoulderX) * (frac * 0.72);
          const oy = shoulderY + (wristY - shoulderY) * (frac * 0.72) + 2;
          const featherAngle = 1.28 - frac * 0.68 - wingLift * 0.24;
          const featherLen = span * (0.22 + frac * 0.11) * unfurl;
          const featherW = 12.5 - frac * 1.6;
          drawSingleFeather(
            ox,
            oy,
            featherAngle,
            featherLen,
            featherW,
            tipLag * 5,
            covertOuter,
            covertInner,
            covertRim,
            primaryShaft
          );
        }

        // Leading Pinion Crest Bone (sculpted highlight along upper wing arch)
        ctx.strokeStyle = isDivine ? '#ffffff' : '#e879f9';
        ctx.lineWidth = isDivine ? 4.2 : 3.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(shoulderX, shoulderY);
        ctx.bezierCurveTo(elbowX, elbowY - 8, wristX, wristY - 6, tipX, tipY);
        ctx.stroke();

        ctx.restore();
      });

      ctx.restore();
    };

    const drawDivineMandala = (
      cx: number,
      cy: number,
      radius: number,
      rot: number,
      outerColor: string,
      innerColor: string,
      alpha: number
    ) => {
      const safeRadius = Math.max(1, radius);
      const safeAlpha = Math.max(0, Math.min(1, alpha));
      if (safeAlpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = safeAlpha;
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.strokeStyle = outerColor;
      ctx.lineWidth = 2.6;
      ctx.shadowColor = outerColor;
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.arc(0, 0, safeRadius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = innerColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const r = i % 2 === 0 ? safeRadius * 0.94 : safeRadius * 0.56;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    };

    const startTime = performance.now();

    const render = (now: number) => {
      if (completed) return;
      const elapsed = Math.max(0, now - startTime);
      const p = Math.max(0, Math.min(1, elapsed / durationMs));
      if (!impactFired && p >= impactProgress) {
        fireImpact();
      }
      const sec = elapsed / 1000;
      const fadeIn = Math.min(1, p / 0.14);
      const fadeOut = p > 0.78 ? Math.max(0, 1 - (p - 0.78) / 0.22) : 1;
      const masterAlpha = Math.max(0, Math.min(fadeIn, fadeOut));

      ctx.clearRect(0, 0, vw, vh);

      try {
      // Helper: Pequena Orbe Elemental com trajetória curva fluida, captura espiralada e fusão suave na unidade alvo
      const drawElementalIntegrationOrb = (opts: {
        coreColor: string;
        midColor: string;
        outerColor: string;
        glowColor: string;
        elementKind: 'fire' | 'ice' | 'electric' | 'divine';
        badgeText: string;
        badgeBorder: string;
        badgeTextCol: string;
      }) => {
        const tx = primaryTarget.x;
        const ty = primaryTarget.y;
        const cw = primaryTarget.w || 96;
        const ch = primaryTarget.h || 134;
        const selfCast = Math.hypot(src.x - tx, src.y - ty) < 22;

        // Curva orgânica S-Bézier com aproximação em espiral suave até o coração da carta
        const dx = tx - src.x;
        const dy = ty - src.y;
        const dist = Math.max(1, Math.hypot(dx, dy));
        const perpX = -dy / dist;
        const perpY = dx / dist;
        const curveSign = src.x <= tx ? 1 : -1;
        const ctrl1X = src.x + dx * 0.28 + perpX * 48 * curveSign;
        const ctrl1Y = src.y + dy * 0.28 + perpY * 48 * curveSign - 34;
        const ctrl2X = src.x + dx * 0.76 - perpX * 26 * curveSign;
        const ctrl2Y = src.y + dy * 0.76 - perpY * 26 * curveSign - 24;

        const sampleOrbPos = (prog: number): { x: number; y: number } => {
          if (selfCast) {
            const orbitT = Math.min(1, prog / 0.68);
            const easeOrb = 1 - Math.pow(1 - orbitT, 2.35);
            const rad = 46 * (1 - easeOrb);
            const ang = -Math.PI * 0.55 + easeOrb * Math.PI * 2.85;
            return {
              x: tx + Math.cos(ang) * rad,
              y: ty + Math.sin(ang) * rad * 0.82,
            };
          }
          const flightEnd = 0.54;
          const spiralEnd = 0.70;
          if (prog <= flightEnd) {
            const u = Math.max(0, Math.min(1, prog / flightEnd));
            // Smoothstep cúbico para aceleração e desaceleração orgânicas
            const t = u * u * (3 - 2 * u);
            const mt = 1 - t;
            // Aproxima-se da borda orbital (raio 24px) antes de espiralar para o centro
            const entryX = tx + Math.cos(-Math.PI * 0.35) * 24;
            const entryY = ty + Math.sin(-Math.PI * 0.35) * 20;
            const x =
              mt * mt * mt * src.x +
              3 * mt * mt * t * ctrl1X +
              3 * mt * t * t * ctrl2X +
              t * t * t * entryX;
            const y =
              mt * mt * mt * src.y +
              3 * mt * mt * t * ctrl1Y +
              3 * mt * t * t * ctrl2Y +
              t * t * t * entryY;
            return { x, y };
          }
          const s = Math.max(0, Math.min(1, (prog - flightEnd) / (spiralEnd - flightEnd)));
          const sEase = 1 - Math.pow(1 - s, 2.2);
          const rad = 24 * (1 - sEase);
          const ang = -Math.PI * 0.35 + sEase * Math.PI * 1.95;
          return {
            x: tx + Math.cos(ang) * rad,
            y: ty + Math.sin(ang) * rad * 0.84,
          };
        };

        const spawnT = Math.min(1, p / 0.14);
        const orbPos = sampleOrbPos(p);
        const ox = orbPos.x;
        const oy = orbPos.y;
        const mergeStart = selfCast ? 0.56 : 0.60;
        const integrateT = Math.max(0, Math.min(1, (p - mergeStart) / (1 - mergeStart)));

        ctx.save();
        ctx.globalAlpha = masterAlpha;

        // Fase 1: Anel suave de condensação na carta de origem (0..0.24)
        if (!selfCast && p < 0.28) {
          const launchT = p / 0.28;
          ctx.save();
          ctx.globalAlpha = (1 - launchT) * 0.72 * masterAlpha;
          ctx.strokeStyle = opts.coreColor;
          ctx.lineWidth = 2.2 * (1 - launchT * 0.4);
          ctx.shadowColor = opts.glowColor;
          ctx.shadowBlur = 14;
          ctx.beginPath();
          ctx.arc(src.x, src.y, 10 + launchT * 28, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Fase 2: Fita luminosa contínua e partículas elementais acompanhando a curva da orbe
        if (integrateT < 0.42) {
          const trailFade = 1 - integrateT / 0.42;
          const samples = 16;
          ctx.save();
          for (let s = samples; s >= 1; s--) {
            const sampleP = Math.max(0, p - s * 0.015);
            const prevP = Math.max(0, p - (s - 1) * 0.015);
            const ptA = sampleOrbPos(sampleP);
            const ptB = sampleOrbPos(prevP);
            const ratio = 1 - s / (samples + 1);
            ctx.strokeStyle = s % 3 === 0 ? '#ffffff' : s % 2 === 0 ? opts.coreColor : opts.midColor;
            ctx.lineWidth = Math.max(1.2, ratio * 10.5 * spawnT);
            ctx.lineCap = 'round';
            ctx.globalAlpha = trailFade * ratio * ratio * 0.72 * masterAlpha;
            ctx.shadowColor = opts.glowColor;
            ctx.shadowBlur = 14;
            ctx.beginPath();
            ctx.moveTo(ptA.x, ptA.y);
            ctx.lineTo(ptB.x, ptB.y);
            ctx.stroke();
          }

          // Micro-faíscas orbitando a cauda durante o trajeto
          for (let m = 0; m < 7; m++) {
            const mP = Math.max(0, p - 0.02 - m * 0.025);
            const mPt = sampleOrbPos(mP);
            const mAng = sec * 9 + m * 1.4;
            const mRad = 6 + (m % 3) * 4.5;
            ctx.fillStyle = m % 2 === 0 ? '#ffffff' : opts.coreColor;
            ctx.globalAlpha = trailFade * (1 - m / 8) * 0.85 * masterAlpha;
            ctx.beginPath();
            ctx.arc(
              mPt.x + Math.cos(mAng) * mRad,
              mPt.y + Math.sin(mAng) * mRad,
              Math.max(1.2, 2.8 - m * 0.25),
              0,
              Math.PI * 2
            );
            ctx.fill();
          }
          ctx.restore();
        }

        // Pequena Orbe Elemental translúcida e fluida (contrai suavemente ao fundir-se no centro da carta)
        if (integrateT < 0.45) {
          const shrinkEase = integrateT <= 0 ? 1 : Math.pow(1 - integrateT / 0.45, 1.55);
          const orbScale = Math.min(1, spawnT * 1.15) * shrinkEase;
          const breathe = 1 + Math.sin(sec * 20) * 0.08;
          const rOuter = 14.5 * orbScale * breathe;

          ctx.save();
          ctx.globalAlpha = masterAlpha * Math.min(1, orbScale * 1.15);

          // Halo volumétrico macio
          const orbGrad = ctx.createRadialGradient(ox, oy, 1, ox, oy, Math.max(2, rOuter * 2.15));
          orbGrad.addColorStop(0, '#ffffff');
          orbGrad.addColorStop(0.24, opts.coreColor);
          orbGrad.addColorStop(0.56, opts.midColor);
          orbGrad.addColorStop(0.84, opts.outerColor);
          orbGrad.addColorStop(1, 'transparent');
          ctx.fillStyle = orbGrad;
          ctx.shadowColor = opts.glowColor;
          ctx.shadowBlur = 24;
          ctx.beginPath();
          ctx.arc(ox, oy, Math.max(2, rOuter * 2.15), 0, Math.PI * 2);
          ctx.fill();

          // Núcleo cristalino brilhante
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(ox, oy, Math.max(1.5, 5.4 * orbScale), 0, Math.PI * 2);
          ctx.fill();

          // Assinatura elemental exclusiva da orbe
          if (opts.elementKind === 'fire') {
            // Línguas de chama sinuosas envolvendo a orbe ígnea de Fernando
            for (let f = 0; f < 3; f++) {
              const fa = sec * 8 + (f * Math.PI * 2) / 3;
              const fx = ox + Math.cos(fa) * 10 * orbScale;
              const fy = oy + Math.sin(fa) * 10 * orbScale;
              ctx.strokeStyle = f === 0 ? '#fef08a' : '#fb923c';
              ctx.lineWidth = 2.2 * orbScale;
              ctx.beginPath();
              ctx.arc(ox, oy, (11 + f * 3) * orbScale, fa, fa + Math.PI * 0.72);
              ctx.stroke();
              ctx.fillStyle = '#fde047';
              ctx.beginPath();
              ctx.arc(fx, fy, 2.4 * orbScale, 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (opts.elementKind === 'ice') {
            // Duplo floco hexagonal cristalino rotativo da orbe gélida de Glauco
            ctx.save();
            ctx.translate(ox, oy);
            ctx.rotate(sec * 4.5);
            ctx.strokeStyle = '#e0f2fe';
            ctx.lineWidth = 1.65;
            for (let b = 0; b < 6; b++) {
              const a = (b * Math.PI) / 3;
              const len = 15.5 * orbScale;
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
              ctx.stroke();
              // Ramos do cristal
              const bx = Math.cos(a) * len * 0.58;
              const by = Math.sin(a) * len * 0.58;
              ctx.beginPath();
              ctx.moveTo(bx, by);
              ctx.lineTo(bx + Math.cos(a + 0.6) * 4.8 * orbScale, by + Math.sin(a + 0.6) * 4.8 * orbScale);
              ctx.moveTo(bx, by);
              ctx.lineTo(bx + Math.cos(a - 0.6) * 4.8 * orbScale, by + Math.sin(a - 0.6) * 4.8 * orbScale);
              ctx.stroke();
            }
            ctx.restore();
          } else if (opts.elementKind === 'electric') {
            // Micro-arcos voltaicos orbitais da orbe elétrica de Mara
            ctx.strokeStyle = '#fde047';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(ox, oy, 14.5 * orbScale, 0, Math.PI * 2);
            ctx.stroke();
            for (let k = 0; k < 4; k++) {
              const a1 = (k / 4) * Math.PI * 2 + sec * 13;
              const a2 = a1 + 0.9;
              const rx1 = ox + Math.cos(a1) * 16.5 * orbScale;
              const ry1 = oy + Math.sin(a1) * 16.5 * orbScale;
              const rx2 = ox + Math.cos(a2) * 18.5 * orbScale;
              const ry2 = oy + Math.sin(a2) * 18.5 * orbScale;
              drawBolt(ox, oy, rx1, ry1, '#fef08a', 1.7, masterAlpha * orbScale, sec + k);
              drawBolt(rx1, ry1, rx2, ry2, '#c084fc', 1.2, masterAlpha * orbScale * 0.85, sec + k + 5);
            }
          } else if (opts.elementKind === 'divine') {
            // Micro-halo celestial e estrela de 4 pontas da orbe divina de Nulio
            ctx.save();
            ctx.translate(ox, oy);
            ctx.rotate(sec * 3.2);
            ctx.strokeStyle = '#fef9c3';
            ctx.lineWidth = 1.7;
            ctx.beginPath();
            ctx.arc(0, 0, 14.5 * orbScale, 0, Math.PI * 2);
            ctx.stroke();
            ctx.strokeStyle = '#a7f3d0';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(0, 0, 19 * orbScale, sec, sec + Math.PI * 1.2);
            ctx.stroke();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(-19 * orbScale, 0);
            ctx.lineTo(19 * orbScale, 0);
            ctx.moveTo(0, -19 * orbScale);
            ctx.lineTo(0, 19 * orbScale);
            ctx.stroke();
            ctx.restore();
          }
          ctx.restore();
        }

        // Fase 3: Fusão & Integração Suave dentro da carta escolhida
        if (integrateT > 0) {
          const easeOut = 1 - Math.pow(1 - integrateT, 2.8);
          const bellAlpha = Math.sin(integrateT * Math.PI);
          const impFade = 1 - integrateT;

          // 3A. Brilho interno suave irradiando do coração da unidade + varredura especular líquida sobre a carta
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(tx - cw / 2 - 2, ty - ch / 2 - 2, cw + 4, ch + 4, 11);
          ctx.clip();

          // Núcleo de absorção interna
          ctx.globalAlpha = bellAlpha * 0.72 * masterAlpha;
          const absorbGrad = ctx.createRadialGradient(tx, ty, 3, tx, ty, Math.max(cw, ch) * 0.85);
          absorbGrad.addColorStop(0, '#ffffff');
          absorbGrad.addColorStop(0.32, opts.coreColor);
          absorbGrad.addColorStop(0.68, opts.midColor);
          absorbGrad.addColorStop(1, 'transparent');
          ctx.fillStyle = absorbGrad;
          ctx.fillRect(tx - cw / 2 - 6, ty - ch / 2 - 6, cw + 12, ch + 12);

          // Varredura diagonal de luz líquida integrando o buff na superfície da carta
          const sweepShift = -cw * 1.15 + easeOut * (cw * 2.3 + ch * 0.55);
          ctx.globalAlpha = bellAlpha * 0.82 * masterAlpha;
          const sheenGrad = ctx.createLinearGradient(
            tx - cw / 2 + sweepShift - 36,
            ty - ch / 2,
            tx - cw / 2 + sweepShift + 36,
            ty + ch / 2
          );
          sheenGrad.addColorStop(0, 'transparent');
          sheenGrad.addColorStop(0.42, opts.coreColor);
          sheenGrad.addColorStop(0.5, '#ffffff');
          sheenGrad.addColorStop(0.58, opts.midColor);
          sheenGrad.addColorStop(1, 'transparent');
          ctx.fillStyle = sheenGrad;
          ctx.fillRect(tx - cw / 2 - 6, ty - ch / 2 - 6, cw + 12, ch + 12);
          ctx.restore();

          // 3B. Moldura luminosa respirando em harmonia com o elemento
          ctx.save();
          ctx.globalAlpha = bellAlpha * 0.95 * masterAlpha;
          ctx.strokeStyle = opts.coreColor;
          ctx.lineWidth = 3.2;
          ctx.shadowColor = opts.glowColor;
          ctx.shadowBlur = 22;
          ctx.beginPath();
          ctx.roundRect(tx - cw / 2 - 3, ty - ch / 2 - 3, cw + 6, ch + 6, 11);
          ctx.stroke();

          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.25;
          ctx.globalAlpha = bellAlpha * 0.7 * masterAlpha;
          ctx.beginPath();
          ctx.roundRect(tx - cw / 2 - 1, ty - ch / 2 - 1, cw + 2, ch + 2, 10);
          ctx.stroke();
          ctx.restore();

          // 3C. Dois anéis harmônicos concêntricos de ressonância elemental
          for (let r = 0; r < 2; r++) {
            const rt = Math.max(0, easeOut - r * 0.14);
            if (rt <= 0) continue;
            ctx.save();
            ctx.globalAlpha = impFade * (r === 0 ? 0.9 : 0.68) * masterAlpha;
            ctx.strokeStyle = r === 0 ? opts.coreColor : opts.outerColor;
            ctx.lineWidth = (r === 0 ? 3.2 : 1.9) * (1 - integrateT * 0.45);
            ctx.shadowColor = opts.glowColor;
            ctx.shadowBlur = 18;
            ctx.beginPath();
            ctx.arc(tx, ty, 12 + rt * (62 + r * 20), 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }

          // 3D. Emanação final temática ao redor da unidade integrada
          ctx.save();
          if (opts.elementKind === 'electric') {
            for (let e = 0; e < 4; e++) {
              const ea = (e / 4) * Math.PI * 2 + sec * 6;
              const sx = tx + Math.cos(ea) * (cw * 0.45);
              const sy = ty + Math.sin(ea) * (ch * 0.42);
              const ex = tx + Math.cos(ea + 0.5) * (cw * 0.56 + easeOut * 14);
              const ey = ty + Math.sin(ea + 0.5) * (ch * 0.5 + easeOut * 14);
              drawBolt(sx, sy, ex, ey, e % 2 === 0 ? '#fef08a' : '#c084fc', 1.8, impFade * masterAlpha, sec + e * 3);
            }
          }
          for (let i = 0; i < 16; i++) {
            const ang = (i / 16) * Math.PI * 2 + (opts.elementKind === 'divine' ? sec * 1.2 : sec * 2.1);
            const distP = 14 + easeOut * (46 + (i % 3) * 16);
            const rise =
              opts.elementKind === 'fire' || opts.elementKind === 'divine'
                ? easeOut * 28
                : opts.elementKind === 'ice'
                ? -easeOut * 8
                : 0;
            const px = tx + Math.cos(ang) * distP;
            const py = ty + Math.sin(ang) * distP * 0.88 - rise;
            ctx.fillStyle = i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? opts.coreColor : opts.midColor;
            ctx.shadowColor = opts.glowColor;
            ctx.shadowBlur = 10;
            ctx.globalAlpha = impFade * 0.92 * masterAlpha;
            ctx.beginPath();
            if (opts.elementKind === 'ice' && i % 2 === 0) {
              // Pequeno losango de cristal gélido
              const sz = 4.2 * (1 - integrateT * 0.35);
              ctx.moveTo(px, py - sz);
              ctx.lineTo(px + sz * 0.72, py);
              ctx.lineTo(px, py + sz);
              ctx.lineTo(px - sz * 0.72, py);
              ctx.closePath();
            } else {
              ctx.arc(px, py, Math.max(1.2, 3.1 * (1 - integrateT * 0.42)), 0, Math.PI * 2);
            }
            ctx.fill();
          }
          ctx.restore();
        }

        ctx.restore();
        drawBadge(tx, ty - 86, vfx.label || opts.badgeText, opts.badgeBorder, opts.badgeTextCol, masterAlpha);
      };

      switch (vfx.type) {
        // 1. FERNANDO (MODERNIZADO): Pequena orbe ígnea se integrando à unidade escolhida
        case 'fernando_ember': {
          drawElementalIntegrationOrb({
            coreColor: '#fef08a',
            midColor: '#fb923c',
            outerColor: '#ef4444',
            glowColor: '#f97316',
            elementKind: 'fire',
            badgeText: '🔥 +4 PODER (ORBE ÍGNEA DE FERNANDO)',
            badgeBorder: '#f97316',
            badgeTextCol: '#ffedd5',
          });
          break;
        }

        // 2. VILMA (MODERNIZADA): Onda de chamas ígneas e brasas varrendo todas as unidades inimigas
        case 'vilma_fire_wave': {
          const sweepProg = Math.min(1, p / 0.72);
          const easeSweep = 1 - Math.pow(1 - sweepProg, 2.2);
          const sweepX = vw * (0.04 + easeSweep * 0.92);
          const bandY = targets.length > 0 ? targets[0].y : vh * 0.32;

          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // Frente de onda ígnea volumétrica em camadas
          const waveGrad = ctx.createLinearGradient(sweepX - 240, bandY, sweepX + 55, bandY);
          waveGrad.addColorStop(0, 'transparent');
          waveGrad.addColorStop(0.32, 'rgba(185, 28, 28, 0.48)');
          waveGrad.addColorStop(0.68, 'rgba(249, 115, 22, 0.85)');
          waveGrad.addColorStop(0.9, 'rgba(254, 240, 138, 0.96)');
          waveGrad.addColorStop(1, 'transparent');
          ctx.fillStyle = waveGrad;
          ctx.beginPath();
          ctx.moveTo(sweepX - 240, bandY - 78);
          ctx.quadraticCurveTo(sweepX + 46, bandY - 56, sweepX + 52, bandY);
          ctx.quadraticCurveTo(sweepX + 46, bandY + 56, sweepX - 240, bandY + 78);
          ctx.closePath();
          ctx.fill();

          // Línguas de fogo e brasas acompanhando a frente da onda
          for (let f = 0; f < 16; f++) {
            const fy = bandY - 68 + (f / 15) * 136;
            const fx = sweepX - (f % 5) * 34 - Math.sin(sec * 16 + f) * 14;
            const fr = 5 + (f % 3) * 3;
            ctx.fillStyle = f % 3 === 0 ? '#fef08a' : f % 2 === 0 ? '#fb923c' : '#ef4444';
            ctx.shadowColor = '#f97316';
            ctx.shadowBlur = 16;
            ctx.beginPath();
            ctx.arc(fx, fy, fr * (1 - p * 0.35), 0, Math.PI * 2);
            ctx.fill();
          }

          // Impacto flamejante em cada inimigo atingido
          targets.forEach((tg, idx) => {
            const hitDelay = Math.min(0.45, Math.max(0, (tg.x / vw) * 0.55));
            const localT = Math.max(0, Math.min(1, (p - hitDelay) / (1 - hitDelay)));
            if (localT <= 0) return;

            const burstGrad = ctx.createRadialGradient(tg.x, tg.y, 4, tg.x, tg.y, 58 + localT * 26);
            burstGrad.addColorStop(0, `rgba(255, 255, 255, ${(1 - localT) * 0.9})`);
            burstGrad.addColorStop(0.35, `rgba(251, 146, 60, ${(1 - localT * 0.65) * 0.85})`);
            burstGrad.addColorStop(0.75, `rgba(220, 38, 38, ${(1 - localT) * 0.45})`);
            burstGrad.addColorStop(1, 'transparent');
            ctx.fillStyle = burstGrad;
            ctx.beginPath();
            ctx.arc(tg.x, tg.y, 58 + localT * 26, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = '#fde047';
            ctx.lineWidth = 3.2 * (1 - localT * 0.6);
            ctx.shadowColor = '#f97316';
            ctx.shadowBlur = 18;
            ctx.beginPath();
            ctx.arc(tg.x, tg.y, 16 + localT * 52, 0, Math.PI * 2);
            ctx.stroke();

            // Fagulhas subindo da unidade queimada
            for (let e = 0; e < 6; e++) {
              const ang = (e / 6) * Math.PI * 2 + idx + sec * 3;
              const ex = tg.x + Math.cos(ang) * (18 + localT * 28);
              const ey = tg.y + Math.sin(ang) * 18 - localT * 36;
              ctx.fillStyle = e % 2 === 0 ? '#fef08a' : '#fb923c';
              ctx.beginPath();
              ctx.arc(ex, ey, 3 * (1 - localT * 0.5), 0, Math.PI * 2);
              ctx.fill();
            }
          });
          ctx.restore();
          drawBadge(vw * 0.5, bandY - 96, vfx.label || '🔥 CHAMA DE VILMA · -2 DANO EM TODOS OS INIMIGOS', '#f97316', '#fef3c7', masterAlpha);
          break;
        }

        // 3. VIRTUS: Ímpeto flamejante acende em todas as unidades aliadas
        case 'virtus_impetus': {
          ctx.save();
          ctx.globalAlpha = masterAlpha;
          targets.forEach((tg) => {
            const h = 44 + Math.sin(p * Math.PI) * 58;
            const g = ctx.createRadialGradient(tg.x, tg.y + 20, 6, tg.x, tg.y - 10, h);
            g.addColorStop(0, 'rgba(254, 240, 138, 0.88)');
            g.addColorStop(0.5, 'rgba(249, 115, 22, 0.55)');
            g.addColorStop(1, 'transparent');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(tg.x, tg.y, h, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#fb923c';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.roundRect(tg.x - 46, tg.y - 62, 92, 124, 10);
            ctx.stroke();
          });
          ctx.restore();
          drawBadge(primaryTarget.x, primaryTarget.y - 82, vfx.label || '🔥 ÍMPETO DE VIRTUS · +1/+1/+1', '#f97316', '#ffedd5', masterAlpha);
          break;
        }

        // 4. SALAZAR (MODERNIZADO): Pólen feérico ígneo serpenteando até os alvos e florescendo em espiral hipnótica de TORPOR
        case 'salazar_torpor': {
          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // Brilho feérico de lançamento em Salazar
          const castPulse = Math.sin(Math.min(1, p * 2.2) * Math.PI);
          const cg = ctx.createRadialGradient(src.x, src.y, 4, src.x, src.y, 68 + castPulse * 24);
          cg.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
          cg.addColorStop(0.45, 'rgba(249, 115, 22, 0.52)');
          cg.addColorStop(0.8, 'rgba(168, 85, 247, 0.28)');
          cg.addColorStop(1, 'transparent');
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.arc(src.x, src.y, 68 + castPulse * 24, 0, Math.PI * 2);
          ctx.fill();

          targets.forEach((tg, idx) => {
            const travelP = Math.min(1, p / 0.42);
            const curveSign = idx % 2 === 0 ? -1 : 1;
            const midX = (src.x + tg.x) * 0.5 + curveSign * 92;
            const midY = (src.y + tg.y) * 0.5 - 38;

            // Fluxo sinuoso de pólen feérico ígneo-violeta
            const trailSteps = 18;
            for (let s = 0; s < trailSteps; s++) {
              const st = Math.max(0, travelP - (s / trailSteps) * 0.45);
              if (st <= 0) continue;
              const inv = 1 - st;
              const px = inv * inv * src.x + 2 * inv * st * midX + st * st * tg.x;
              const py = inv * inv * src.y + 2 * inv * st * midY + st * st * tg.y;
              const wobble = Math.sin(sec * 16 + s * 0.9 + idx) * 6;
              const rad = Math.max(2, (1 - s / trailSteps) * 9.5);
              ctx.fillStyle = s % 3 === 0 ? '#fef08a' : s % 2 === 0 ? '#f97316' : '#c084fc';
              ctx.shadowColor = s % 2 === 0 ? '#f97316' : '#a855f7';
              ctx.shadowBlur = 16;
              ctx.beginPath();
              ctx.arc(px + wobble, py - wobble * 0.5, rad, 0, Math.PI * 2);
              ctx.fill();
            }

            // Impacto hipnótico de Torpor no alvo
            if (p >= 0.26) {
              const impP = Math.min(1, (p - 0.26) / 0.74);
              const impFade = impP > 0.78 ? 1 - (impP - 0.78) / 0.22 : 1;
              ctx.save();
              ctx.globalAlpha = masterAlpha * impFade;

              // Névoa hipnótica púrpura-âmbar
              const hg = ctx.createRadialGradient(tg.x, tg.y, 4, tg.x, tg.y, 64 + impP * 20);
              hg.addColorStop(0, 'rgba(254, 240, 138, 0.52)');
              hg.addColorStop(0.45, 'rgba(192, 132, 252, 0.46)');
              hg.addColorStop(0.78, 'rgba(249, 115, 22, 0.25)');
              hg.addColorStop(1, 'transparent');
              ctx.fillStyle = hg;
              ctx.beginPath();
              ctx.arc(tg.x, tg.y, 64 + impP * 20, 0, Math.PI * 2);
              ctx.fill();

              // Espiral de Arquimedes hipnótica giratória
              ctx.save();
              ctx.translate(tg.x, tg.y);
              ctx.rotate(sec * 4.2 * (idx % 2 === 0 ? 1 : -1));
              ctx.strokeStyle = '#e879f9';
              ctx.lineWidth = 3.2;
              ctx.shadowColor = '#a855f7';
              ctx.shadowBlur = 18;
              ctx.beginPath();
              for (let a = 0; a < Math.PI * 4.5; a += 0.16) {
                const r = 4 + a * 3.8 * Math.min(1, impP * 1.4);
                const sx = Math.cos(a) * r;
                const sy = Math.sin(a) * r;
                if (a === 0) ctx.moveTo(sx, sy);
                else ctx.lineTo(sx, sy);
              }
              ctx.stroke();
              ctx.restore();

              // 3 anéis de desorientação inclinados + brasas feéricas orbitais
              for (let ring = 0; ring < 3; ring++) {
                ctx.save();
                ctx.translate(tg.x, tg.y);
                ctx.rotate(sec * (2.8 + ring * 0.9) * (ring % 2 === 0 ? 1 : -1) + ring);
                ctx.strokeStyle = ring === 0 ? '#fde047' : ring === 1 ? '#f97316' : '#c084fc';
                ctx.lineWidth = 2.8;
                ctx.setLineDash([14, 9]);
                ctx.beginPath();
                ctx.ellipse(0, 0, 30 + ring * 15, 20 + ring * 10, 0.35 * ring, 0, Math.PI * 1.72);
                ctx.stroke();
                ctx.setLineDash([]);
                ctx.restore();
              }

              // Pétalas/fagulhas feéricas em órbita
              for (let m = 0; m < 10; m++) {
                const ang = (m / 10) * Math.PI * 2 + sec * 3.6 + idx;
                const d = 26 + Math.sin(impP * Math.PI) * 34 + (m % 3) * 8;
                ctx.fillStyle = m % 2 === 0 ? '#fef08a' : '#d946ef';
                ctx.beginPath();
                ctx.arc(tg.x + Math.cos(ang) * d, tg.y + Math.sin(ang) * d * 0.72, 3.2, 0, Math.PI * 2);
                ctx.fill();
              }
              ctx.restore();
            }
          });
          ctx.restore();
          drawBadge(primaryTarget.x, primaryTarget.y - 84, vfx.label || '🧚🌀 BRASA ENTORPECEDORA DE SALAZAR · TORPOR!', '#c084fc', '#fef08a', masterAlpha);
          break;
        }

        // 5. INARIEL (RENOVADO): Asas seráficas flamejantes + lâmina solar gravando Queimadura
        case 'inariel_fire_hit': {
          const tx = primaryTarget.x;
          const ty = primaryTarget.y;
          const wingOpen = Math.min(1, p / 0.48);
          drawWingPair(src.x, src.y, 118, wingOpen, '#fbbf24', '#ef4444', masterAlpha * 0.85);

          ctx.save();
          ctx.globalAlpha = masterAlpha;
          // Halo flamejante ao redor do alvo
          ctx.strokeStyle = '#f97316';
          ctx.lineWidth = 3;
          ctx.shadowColor = '#ef4444';
          ctx.shadowBlur = 22;
          ctx.beginPath();
          ctx.arc(tx, ty, 38 + Math.sin(p * Math.PI) * 26, 0, Math.PI * 2);
          ctx.stroke();

          // Corte duplo em cruz flamejante
          const s1 = Math.min(1, p / 0.5);
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 6.5;
          ctx.beginPath();
          ctx.moveTo(tx - 64, ty - 64);
          ctx.lineTo(tx - 64 + 128 * s1, ty - 64 + 128 * s1);
          ctx.stroke();
          if (p > 0.18) {
            const s2 = Math.min(1, (p - 0.18) / 0.45);
            ctx.strokeStyle = '#fb923c';
            ctx.beginPath();
            ctx.moveTo(tx + 64, ty - 64);
            ctx.lineTo(tx + 64 - 128 * s2, ty - 64 + 128 * s2);
            ctx.stroke();
          }

          for (let i = 0; i < 16; i++) {
            const ang = (i / 16) * Math.PI * 2 + sec * 2.4;
            const d = 22 + p * 68;
            ctx.fillStyle = i % 2 === 0 ? '#fef08a' : '#ef4444';
            ctx.beginPath();
            ctx.arc(tx + Math.cos(ang) * d, ty + Math.sin(ang) * d, 5 * (1 - p * 0.55), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
          drawBadge(tx, ty - 84, vfx.label || '🔥🪽 LÂMINA ARDENTE DE INARIEL · QUEIMADURA!', '#ef4444', '#fef3c7', masterAlpha);
          break;
        }

        // 6. GENERAL BOR: Renascimento Exclusivo do Mesofênix (2.45s cinematográfico)
        case 'bor_phoenix_rebirth': {
          const cx = src.x;
          const cy = src.y;
          const cardW = src.w || 110;
          const cardH = src.h || 154;
          const prefersReduced =
            typeof window !== 'undefined' &&
            Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

          if (prefersReduced) {
            ctx.save();
            ctx.globalAlpha = masterAlpha;
            const halo = ctx.createRadialGradient(cx, cy, 10, cx, cy, 165);
            halo.addColorStop(0, 'rgba(255, 247, 237, 0.85)');
            halo.addColorStop(0.35, 'rgba(249, 115, 22, 0.65)');
            halo.addColorStop(0.7, 'rgba(185, 28, 28, 0.35)');
            halo.addColorStop(1, 'transparent');
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(cx, cy, 165, 0, Math.PI * 2);
            ctx.fill();

            drawWingPair(cx, cy - 10, 175, 1.0, '#f97316', '#fde047', masterAlpha * 0.92);

            ctx.strokeStyle = '#fb923c';
            ctx.lineWidth = 3.5;
            ctx.shadowColor = '#ea580c';
            ctx.shadowBlur = 18;
            ctx.beginPath();
            ctx.roundRect(cx - cardW * 0.56, cy - cardH * 0.56, cardW * 1.12, cardH * 1.12, 14);
            ctx.stroke();
            ctx.restore();

            drawBadge(
              cx,
              cy - cardH * 0.72 - 26,
              vfx.label || '🔥🦅 O MESOFÊNIX RENASCEU! +50% ATRIBUTOS · REGENERAÇÃO',
              '#f97316',
              '#fef3c7',
              masterAlpha
            );
            break;
          }

          // Timelines for 4 dramatic phases
          const ashPhase = Math.min(1, p / 0.25); // 0..0.25: Ash implosion & molten egg
          const eruptPhase = Math.max(0, Math.min(1, (p - 0.18) / 0.30)); // 0.18..0.48: Fire pillar & Phoenix eruption
          const eruptEase = 1 - Math.pow(1 - eruptPhase, 3);
          const wingPhase = Math.max(0, Math.min(1, (p - 0.22) / 0.36)); // 0.22..0.58: Giant Phoenix wings unfurl
          const wingEase = 1 - Math.pow(1 - wingPhase, 2.6);
          const shockPhase = Math.max(0, Math.min(1, (p - 0.24) / 0.42)); // 0.24..0.66: Blazing shockwave rings
          const emberPhase = Math.max(0, Math.min(1, (p - 0.20) / 0.80)); // 0.20..1.00: Swirling rising embers & fire feathers

          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // ── STAGE 0: Subtle volcanic heat backdrop vignette focused on Bor ──
          const heatGlow = ctx.createRadialGradient(cx, cy, 12, cx, cy, 340);
          const heatAlpha = Math.sin(Math.min(1, p / 0.85) * Math.PI) * 0.42;
          heatGlow.addColorStop(0, `rgba(251, 146, 60, ${heatAlpha})`);
          heatGlow.addColorStop(0.45, `rgba(185, 28, 28, ${heatAlpha * 0.72})`);
          heatGlow.addColorStop(1, 'transparent');
          ctx.fillStyle = heatGlow;
          ctx.beginPath();
          ctx.arc(cx, cy, 340, 0, Math.PI * 2);
          ctx.fill();

          // ── STAGE 1: Ash Vortex Implosion & Molten Flame Sigil (0.00 - 0.32) ──
          if (p < 0.38) {
            const implodeFade = p < 0.24 ? 1 : Math.max(0, 1 - (p - 0.24) / 0.14);
            for (let i = 0; i < 28; i++) {
              const seed = (i * 137.5 * Math.PI) / 180;
              const startDist = 115 + (i % 5) * 26;
              const dist = Math.max(4, startDist * (1 - Math.pow(ashPhase, 1.55)));
              const ang = seed + ashPhase * 3.6;
              const ax = cx + Math.cos(ang) * dist;
              const ay = cy + Math.sin(ang) * dist * 0.82;
              const sz = 2.6 + (i % 4) * 1.4;

              ctx.save();
              ctx.globalAlpha = masterAlpha * implodeFade * 0.92;
              ctx.fillStyle = i % 3 === 0 ? '#1c1917' : i % 3 === 1 ? '#dc2626' : '#fb923c';
              ctx.shadowColor = '#f97316';
              ctx.shadowBlur = i % 3 === 0 ? 4 : 12;
              ctx.translate(ax, ay);
              ctx.rotate(ang);
              ctx.beginPath();
              ctx.ellipse(0, 0, sz * 1.4, sz * 0.65, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
          }

          // Rotating Molten Phoenix Flame Sigil beneath Bor
          const sigilRadius = 56 + eruptEase * 46;
          const sigilAlpha = masterAlpha * (p < 0.82 ? 0.85 : Math.max(0, 1 - (p - 0.82) / 0.18) * 0.85);
          if (sigilAlpha > 0.02) {
            ctx.save();
            ctx.translate(cx, cy + cardH * 0.18);
            ctx.scale(1, 0.42);
            ctx.rotate(sec * 1.6);
            ctx.globalAlpha = sigilAlpha;
            ctx.strokeStyle = '#f97316';
            ctx.lineWidth = 3;
            ctx.shadowColor = '#ea580c';
            ctx.shadowBlur = 20;
            ctx.beginPath();
            ctx.arc(0, 0, sigilRadius, 0, Math.PI * 2);
            ctx.stroke();

            ctx.strokeStyle = '#fde047';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(0, 0, sigilRadius * 0.78, 0, Math.PI * 2);
            ctx.stroke();

            // 8-point blazing solar star
            ctx.beginPath();
            for (let s = 0; s < 16; s++) {
              const a = (s * Math.PI) / 8;
              const r = s % 2 === 0 ? sigilRadius * 1.08 : sigilRadius * 0.56;
              if (s === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
              else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
            }
            ctx.closePath();
            ctx.stroke();
            ctx.restore();
          }

          // ── STAGE 2: Erupting Solar Fire Pillar (0.18 - 0.88) ──
          if (eruptPhase > 0) {
            const pillarFade = p < 0.68 ? Math.min(1, eruptPhase * 1.4) : Math.max(0, 1 - (p - 0.68) / 0.24);
            const pillarW = (62 + Math.sin(sec * 18) * 8) * (0.55 + eruptEase * 0.65);
            const pillarTop = Math.max(0, cy - 60 - eruptEase * (cy + 140));
            const pillarBot = cy + cardH * 0.62;

            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = masterAlpha * pillarFade * 0.85;

            // Outer crimson flame column
            const outerPillar = ctx.createLinearGradient(cx - pillarW, cy, cx + pillarW, cy);
            outerPillar.addColorStop(0, 'transparent');
            outerPillar.addColorStop(0.22, 'rgba(220, 38, 38, 0.55)');
            outerPillar.addColorStop(0.5, 'rgba(249, 115, 22, 0.9)');
            outerPillar.addColorStop(0.78, 'rgba(220, 38, 38, 0.55)');
            outerPillar.addColorStop(1, 'transparent');
            ctx.fillStyle = outerPillar;
            ctx.fillRect(cx - pillarW, pillarTop, pillarW * 2, pillarBot - pillarTop);

            // Inner white-hot plasma core
            const innerW = pillarW * 0.42;
            const innerPillar = ctx.createLinearGradient(cx - innerW, cy, cx + innerW, cy);
            innerPillar.addColorStop(0, 'transparent');
            innerPillar.addColorStop(0.5, 'rgba(255, 247, 237, 0.92)');
            innerPillar.addColorStop(1, 'transparent');
            ctx.fillStyle = innerPillar;
            ctx.fillRect(cx - innerW, pillarTop + 20, innerW * 2, Math.max(10, pillarBot - pillarTop - 20));
            ctx.restore();
          }

          // ── STAGE 2B: Incandescent Central Phoenix Heart Flash ──
          const corePulse = p < 0.26 ? 0.35 + ashPhase * 0.65 : Math.max(0.2, 1 - (p - 0.26) * 0.95);
          const coreRadius = 38 + eruptEase * 125;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = masterAlpha * corePulse;
          const coreG = ctx.createRadialGradient(cx, cy, 4, cx, cy, coreRadius);
          coreG.addColorStop(0, 'rgba(255, 251, 235, 1)');
          coreG.addColorStop(0.24, 'rgba(254, 240, 138, 0.92)');
          coreG.addColorStop(0.52, 'rgba(249, 115, 22, 0.68)');
          coreG.addColorStop(0.82, 'rgba(185, 28, 28, 0.28)');
          coreG.addColorStop(1, 'transparent');
          ctx.fillStyle = coreG;
          ctx.beginPath();
          ctx.arc(cx, cy, coreRadius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          // ── STAGE 2C: Sculpted Blazing Phoenix Rising with Sweeping Multi-Layered Wings ──
          if (wingPhase > 0) {
            const phoenixRise = eruptEase * 32 + Math.sin(sec * 5.2) * 5;
            const px = cx;
            const py = cy - 6 - phoenixRise;
            const flap = Math.sin(sec * 7.8) * 0.11;
            const wingSpan = 65 + wingEase * Math.min(245, vw * 0.24);
            const phoenixAlpha =
              masterAlpha * (p < 0.78 ? Math.min(1, wingPhase * 1.45) : Math.max(0, 1 - (p - 0.78) / 0.22));

            ctx.save();
            ctx.globalAlpha = phoenixAlpha;
            ctx.globalCompositeOperation = 'lighter';

            // 1. Flowing Phoenix Tail Flame Plumes (3 graceful ribbons trailing below Bor)
            for (let tIdx = -1; tIdx <= 1; tIdx++) {
              const tailSway = Math.sin(sec * 8 + tIdx * 1.4) * 16;
              const tailLen = (85 + (tIdx === 0 ? 35 : 0)) * wingEase;
              const tailGrad = ctx.createLinearGradient(px, py + 14, px + tIdx * 36 + tailSway, py + 24 + tailLen);
              tailGrad.addColorStop(0, '#fef08a');
              tailGrad.addColorStop(0.45, '#f97316');
              tailGrad.addColorStop(0.85, '#dc2626');
              tailGrad.addColorStop(1, 'transparent');
              ctx.strokeStyle = tailGrad;
              ctx.lineWidth = tIdx === 0 ? 7.5 : 5;
              ctx.lineCap = 'round';
              ctx.shadowColor = '#ea580c';
              ctx.shadowBlur = 18;
              ctx.beginPath();
              ctx.moveTo(px + tIdx * 6, py + 12);
              ctx.bezierCurveTo(
                px + tIdx * 24 - tailSway * 0.6,
                py + 18 + tailLen * 0.42,
                px + tIdx * 14 + tailSway,
                py + 22 + tailLen * 0.75,
                px + tIdx * 34 + tailSway * 0.7,
                py + 24 + tailLen
              );
              ctx.stroke();
            }

            // 2. Massive Sweeping Phoenix Wings (8 primary + 5 inner molten feathers per wing)
            [-1, 1].forEach((dir) => {
              // Back crimson fire wash of the wing
              ctx.save();
              ctx.fillStyle = 'rgba(220, 38, 38, 0.28)';
              ctx.shadowColor = '#dc2626';
              ctx.shadowBlur = 32;
              ctx.beginPath();
              ctx.moveTo(px + dir * 10, py + 4);
              ctx.quadraticCurveTo(
                px + dir * wingSpan * 0.56,
                py - wingSpan * (0.58 + flap),
                px + dir * wingSpan * 1.02,
                py - wingSpan * (0.28 + flap * 0.8)
              );
              ctx.quadraticCurveTo(
                px + dir * wingSpan * 0.62,
                py + wingSpan * 0.22,
                px + dir * 10,
                py + 26
              );
              ctx.closePath();
              ctx.fill();
              ctx.restore();

              // 8 sculpted blazing primary wing feathers
              for (let f = 0; f < 8; f++) {
                const ratio = f / 7;
                const fAng = (-0.82 + ratio * 1.38 + flap) * wingEase;
                const fLen = wingSpan * (1.06 - ratio * 0.34);
                const wave = Math.sin(sec * 10 + f * 0.85) * 6;

                const tipX = px + dir * Math.cos(fAng * 0.48) * fLen;
                const tipY = py + Math.sin(fAng) * fLen * 0.56 - (1 - ratio) * 42 + wave;
                const ctrlX = px + dir * fLen * 0.52;
                const ctrlY = py - (1 - ratio) * wingSpan * (0.56 + flap) - 18;

                // Outer crimson-orange fire plume
                const fGrad = ctx.createLinearGradient(px, py, tipX, tipY);
                fGrad.addColorStop(0, '#fff7ed');
                fGrad.addColorStop(0.28, '#fde047');
                fGrad.addColorStop(0.65, '#f97316');
                fGrad.addColorStop(1, '#dc2626');

                ctx.strokeStyle = fGrad;
                ctx.lineWidth = Math.max(3, 13.5 - f * 1.25);
                ctx.lineCap = 'round';
                ctx.shadowColor = '#f97316';
                ctx.shadowBlur = 24;
                ctx.beginPath();
                ctx.moveTo(px + dir * 10, py + f * 2.4);
                ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
                ctx.stroke();

                // White-hot incandescent inner quill on upper feathers
                if (f < 5) {
                  ctx.strokeStyle = 'rgba(255, 251, 235, 0.82)';
                  ctx.lineWidth = Math.max(1.4, 4.2 - f * 0.55);
                  ctx.shadowBlur = 10;
                  ctx.beginPath();
                  ctx.moveTo(px + dir * 12, py + f * 2.2);
                  ctx.quadraticCurveTo(ctrlX, ctrlY + 2, px + (tipX - px) * 0.78, py + (tipY - py) * 0.78);
                  ctx.stroke();
                }
              }
            });

            // 3. Crested Phoenix Head & Solar Crown rising above the wings
            const headY = py - 24 - wingEase * 34;
            ctx.save();
            ctx.translate(px, headY);
            ctx.shadowColor = '#fbbf24';
            ctx.shadowBlur = 22;

            // Neck & chest flame silhouette
            const bodyGrad = ctx.createLinearGradient(0, -18, 0, 34);
            bodyGrad.addColorStop(0, '#fff7ed');
            bodyGrad.addColorStop(0.45, '#fde047');
            bodyGrad.addColorStop(1, '#f97316');
            ctx.fillStyle = bodyGrad;
            ctx.beginPath();
            ctx.moveTo(0, -16);
            ctx.quadraticCurveTo(13, -4, 10, 22);
            ctx.quadraticCurveTo(0, 34, -10, 22);
            ctx.quadraticCurveTo(-13, -4, 0, -16);
            ctx.fill();

            // 3 Swept-back Fiery Crown Plumes
            [-1, 0, 1].forEach((cDir) => {
              const crestH = cDir === 0 ? 32 : 22;
              const sway = Math.sin(sec * 12 + cDir) * 3;
              ctx.strokeStyle = cDir === 0 ? '#fef08a' : '#f97316';
              ctx.lineWidth = cDir === 0 ? 4.2 : 3;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(cDir * 4, -12);
              ctx.quadraticCurveTo(cDir * 14 + sway, -18 - crestH * 0.55, cDir * 18 + sway, -14 - crestH);
              ctx.stroke();
            });

            // Blazing amber Phoenix eyes
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.ellipse(-4.2, -5, 2.4, 1.4, -0.25, 0, Math.PI * 2);
            ctx.ellipse(4.2, -5, 2.4, 1.4, 0.25, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            ctx.restore();
          }

          // ── STAGE 3: Twin Fiery Shockwaves & Molten Card Frame ──
          if (shockPhase > 0 && shockPhase < 1) {
            const ring1R = 26 + Math.pow(shockPhase, 0.72) * 235;
            const ring1Alpha = masterAlpha * (1 - shockPhase) * 0.92;
            ctx.save();
            ctx.globalAlpha = ring1Alpha;
            ctx.strokeStyle = '#fde047';
            ctx.lineWidth = Math.max(1.5, 7 * (1 - shockPhase));
            ctx.shadowColor = '#f97316';
            ctx.shadowBlur = 24;
            ctx.beginPath();
            ctx.arc(cx, cy, ring1R, 0, Math.PI * 2);
            ctx.stroke();

            if (shockPhase > 0.16) {
              const s2 = (shockPhase - 0.16) / 0.84;
              const ring2R = 18 + Math.pow(s2, 0.78) * 195;
              ctx.globalAlpha = masterAlpha * (1 - s2) * 0.8;
              ctx.strokeStyle = '#ef4444';
              ctx.lineWidth = Math.max(1.2, 5.5 * (1 - s2));
              ctx.shadowColor = '#dc2626';
              ctx.shadowBlur = 18;
              ctx.beginPath();
              ctx.arc(cx, cy, ring2R, 0, Math.PI * 2);
              ctx.stroke();
            }
            ctx.restore();
          }

          // Molten glowing border hugging General Bor's card
          if (p > 0.22) {
            const frameFade = p < 0.76 ? Math.min(1, (p - 0.22) / 0.18) : Math.max(0, 1 - (p - 0.76) / 0.24);
            ctx.save();
            ctx.globalAlpha = masterAlpha * frameFade;
            ctx.strokeStyle = '#fb923c';
            ctx.lineWidth = 3.5;
            ctx.shadowColor = '#f97316';
            ctx.shadowBlur = 22;
            ctx.beginPath();
            ctx.roundRect(cx - cardW * 0.56, cy - cardH * 0.56, cardW * 1.12, cardH * 1.12, 14);
            ctx.stroke();

            ctx.strokeStyle = '#fef08a';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.roundRect(cx - cardW * 0.52, cy - cardH * 0.52, cardW * 1.04, cardH * 1.04, 12);
            ctx.stroke();
            ctx.restore();
          }

          // ── STAGE 3B: 42 Swirling Rising Embers & Burning Phoenix Feathers ──
          if (emberPhase > 0) {
            for (let i = 0; i < 42; i++) {
              const seedA = (i * 2.39996) % (Math.PI * 2);
              const speed = 0.65 + (i % 7) * 0.14;
              const localP = Math.max(0, Math.min(1, emberPhase * speed));
              const spreadX = Math.cos(seedA) * (32 + (i % 9) * 22) + Math.sin(sec * 5 + i) * 18;
              const riseY = localP * (135 + (i % 6) * 34);
              const ex = cx + spreadX;
              const ey = cy + 36 - riseY;
              const eAlpha = masterAlpha * Math.sin(localP * Math.PI);

              if (eAlpha <= 0.02) continue;

              ctx.save();
              ctx.globalAlpha = eAlpha;
              ctx.translate(ex, ey);
              ctx.rotate(seedA + sec * (i % 2 === 0 ? 2.4 : -2.2));

              if (i % 5 === 0) {
                // Burning Phoenix feather ember
                ctx.fillStyle = i % 10 === 0 ? '#fde047' : '#f97316';
                ctx.shadowColor = '#ea580c';
                ctx.shadowBlur = 12;
                ctx.beginPath();
                ctx.moveTo(0, -10);
                ctx.quadraticCurveTo(5, 0, 0, 10);
                ctx.quadraticCurveTo(-5, 0, 0, -10);
                ctx.fill();
              } else {
                // Glowing spark/ember
                const r = 1.8 + (i % 4) * 1.05;
                ctx.fillStyle = i % 3 === 0 ? '#fff7ed' : i % 3 === 1 ? '#fbbf24' : '#ef4444';
                ctx.shadowColor = '#f97316';
                ctx.shadowBlur = 10;
                ctx.beginPath();
                ctx.arc(0, 0, r, 0, Math.PI * 2);
                ctx.fill();
              }
              ctx.restore();
            }
          }

          // ── STAGE 3C: Climax Supernova Flash & Dual Cura + Bravura Orbital Runes ──
          if (p >= 0.42) {
            const climaxP = Math.min(1, (p - 0.42) / 0.58);
            const flashA = Math.max(0, 1 - Math.abs(p - 0.52) / 0.14) * 0.42;
            if (flashA > 0.01) {
              const fg = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(vw, vh) * 0.52);
              fg.addColorStop(0, `rgba(255, 251, 235, ${flashA})`);
              fg.addColorStop(0.4, `rgba(251, 146, 60, ${flashA * 0.65})`);
              fg.addColorStop(1, 'transparent');
              ctx.fillStyle = fg;
              ctx.fillRect(0, 0, vw, vh);
            }

            // Dual orbital rings representing CURA (emerald-gold) and BRAVURA (crimson-gold)
            for (let ring = 0; ring < 2; ring++) {
              ctx.save();
              ctx.translate(cx, cy);
              ctx.rotate(sec * (ring === 0 ? 3.2 : -2.8) + ring * 1.1);
              ctx.strokeStyle = ring === 0 ? '#34d399' : '#f43f5e';
              ctx.lineWidth = 2.6;
              ctx.setLineDash([16, 10]);
              ctx.shadowColor = ring === 0 ? '#10b981' : '#e11d48';
              ctx.shadowBlur = 16;
              ctx.globalAlpha = masterAlpha * Math.sin(climaxP * Math.PI) * 0.92;
              ctx.beginPath();
              ctx.ellipse(0, 0, 74 + ring * 16, 42 + ring * 10, ring === 0 ? 0.32 : -0.32, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            }
          }

          ctx.restore();

          // ── STAGE 4: Exclusive Mesofênix Banner ──
          drawBadge(
            cx,
            cy - cardH * 0.72 - 30,
            vfx.label || '🔥🦅 O MESOFÊNIX RENASCEU! +50% ATRIBUTOS · REGENERAÇÃO & BRAVURA',
            '#f97316',
            '#fef3c7',
            masterAlpha
          );
          break;
        }

        // 7. HÉLIO: Labareda solar (1ª invocação)
        case 'helio_solar_flare': {
          const tx = primaryTarget.x;
          const ty = primaryTarget.y;
          ctx.save();
          ctx.globalAlpha = masterAlpha;
          const beam = ctx.createLinearGradient(src.x, src.y, tx, ty);
          beam.addColorStop(0, '#fef08a');
          beam.addColorStop(0.5, '#f97316');
          beam.addColorStop(1, '#ef4444');
          ctx.strokeStyle = beam;
          ctx.lineWidth = 12 * (1 - p * 0.45);
          ctx.shadowColor = '#f97316';
          ctx.shadowBlur = 24;
          ctx.beginPath();
          ctx.moveTo(src.x, src.y);
          ctx.lineTo(tx, ty);
          ctx.stroke();

          ctx.fillStyle = 'rgba(249, 115, 22, 0.55)';
          ctx.beginPath();
          ctx.arc(tx, ty, 30 + Math.sin(p * Math.PI) * 52, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          drawBadge(tx, ty - 78, vfx.label || '☀️🔥 LABAREDA DE HÉLIO · -8 + TORPOR', '#f97316', '#fef08a', masterAlpha);
          break;
        }

        // 8. O SOL CURANDO HÉLIO / WYR CURANDO / A LUA CURANDO LUNARIO
        case 'o_sol_heal_helio':
        case 'a_lua_heal_lunario':
        case 'wyr_dragon_heal': {
          const isMoon = vfx.type === 'a_lua_heal_lunario';
          const isWyr = vfx.type === 'wyr_dragon_heal';
          const mainColor = isMoon ? '#c084fc' : isWyr ? '#fbbf24' : '#facc15';
          const glow = isMoon ? '#818cf8' : isWyr ? '#34d399' : '#f97316';
          const tx = isWyr ? src.x : primaryTarget.x;
          const ty = isWyr ? src.y : primaryTarget.y;

          ctx.save();
          ctx.globalAlpha = masterAlpha;
          if (!isWyr) {
            ctx.strokeStyle = mainColor;
            ctx.lineWidth = 6;
            ctx.shadowColor = glow;
            ctx.shadowBlur = 20;
            ctx.beginPath();
            ctx.moveTo(src.x, src.y);
            ctx.lineTo(tx, ty);
            ctx.stroke();
          }
          for (let i = 0; i < 12; i++) {
            const ang = (i / 12) * Math.PI * 2 + sec * 2;
            const d = 18 + Math.sin(p * Math.PI) * 34;
            ctx.fillStyle = i % 2 === 0 ? '#ffffff' : mainColor;
            ctx.beginPath();
            ctx.arc(tx + Math.cos(ang) * d, ty + Math.sin(ang) * d - p * 26, 4.5, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
          drawBadge(
            tx,
            ty - 76,
            vfx.label || (isMoon ? '🌙💚 CURA LUNAR' : isWyr ? '🐉💚 VIDA TOTAL RESTAURADA!' : '☀️💚 BÊNÇÃO SOLAR ENVIADA A HÉLIO'),
            mainColor,
            '#ffffff',
            masterAlpha
          );
          break;
        }

        // 9. O SOL LVL 2: Desintegração única das cartas obliteradas
        case 'o_sol_lvl2_oblit_disintegrate': {
          ctx.save();
          ctx.globalAlpha = masterAlpha;
          targets.forEach((tg) => {
            // Núcleo buraco negro + anel solar
            const r = 46 + (1 - p) * 28;
            ctx.fillStyle = '#09090b';
            ctx.strokeStyle = '#facc15';
            ctx.lineWidth = 4;
            ctx.shadowColor = '#f97316';
            ctx.shadowBlur = 28;
            ctx.beginPath();
            ctx.arc(tg.x, tg.y, Math.max(10, r * (1 - p * 0.7)), 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Partículas desintegrando para o alto
            for (let k = 0; k < 24; k++) {
              const s = seeds[k];
              const px = tg.x + Math.cos(s.angle) * (14 + p * 85 * s.dist);
              const py = tg.y + Math.sin(s.angle) * 28 - p * (60 + k * 4);
              ctx.fillStyle = k % 3 === 0 ? '#ffffff' : k % 3 === 1 ? '#fde047' : '#ef4444';
              ctx.fillRect(px, py, s.size * (1 - p * 0.7), s.size * (1 - p * 0.7));
            }
          });
          ctx.restore();
          drawBadge(primaryTarget.x, primaryTarget.y - 95, vfx.label || '🕳️☀️ DESINTEGRAÇÃO SOLAR ABSOLUTA!', '#facc15', '#fef3c7', masterAlpha);
          break;
        }

        // 10. O SOL LVL 2 & A LUA LVL 2: Sugando vida do jogador inimigo
        case 'o_sol_lvl2_drain':
        case 'a_lua_lvl2_drain': {
          const isSol = vfx.type === 'o_sol_lvl2_drain';
          const isLua = vfx.type === 'a_lua_lvl2_drain';
          const fromPt = primaryTarget;
          const toPt = src;
          const orbX = fromPt.x + (toPt.x - fromPt.x) * Math.min(1, p / 0.85);
          const orbY = fromPt.y + (toPt.y - fromPt.y) * Math.min(1, p / 0.85) - Math.sin(Math.min(1, p / 0.85) * Math.PI) * 52;
          const c1 = isSol ? '#f97316' : '#e11d48';
          const c2 = isSol ? '#fef08a' : '#c084fc';

          ctx.save();
          ctx.globalAlpha = masterAlpha;
          ctx.strokeStyle = c1;
          ctx.lineWidth = isLua ? 4.5 : 3.5;
          ctx.setLineDash([8, 6]);
          ctx.beginPath();
          ctx.moveTo(fromPt.x, fromPt.y);
          ctx.lineTo(toPt.x, toPt.y);
          ctx.stroke();
          ctx.setLineDash([]);

          if (isLua) {
            ctx.strokeStyle = '#fda4af';
            ctx.lineWidth = 2.8;
            ctx.beginPath();
            ctx.arc(fromPt.x, fromPt.y, 18 + p * 42, 0, Math.PI * 2);
            ctx.stroke();
          }

          ctx.fillStyle = c2;
          ctx.shadowColor = c1;
          ctx.shadowBlur = 26;
          ctx.beginPath();
          ctx.arc(orbX, orbY, isLua ? 16 : 13, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          drawBadge(
            toPt.x,
            toPt.y - 84,
            vfx.label || (isSol ? '☀️🩸 DRENO SOLAR (-1 HP INIMIGO)' : '🌕🩸 DRENO EMINENTE (-1 HP INIMIGO)'),
            c1,
            '#ffffff',
            masterAlpha
          );
          break;
        }

        // 10B. SANIEL LVL 2 (T5 LENDÁRIO): ABSORÇÃO LENDÁRIA DE ATRIBUTOS E CONDIÇÕES DE UNIDADES ELIMINADAS (~2.45s)
        case 'saniel_lvl2_drain': {
          const victimPt = primaryTarget;
          const sanielPt = src;
          const stats = vfx.metadata?.sanielStats;

          // Cinematic twilight-gold vignette
          const vig = Math.sin(p * Math.PI) * 0.48;
          const vigGrad = ctx.createRadialGradient(
            sanielPt.x,
            sanielPt.y,
            Math.min(vw, vh) * 0.12,
            vw * 0.5,
            vh * 0.5,
            Math.max(vw, vh) * 0.78
          );
          vigGrad.addColorStop(0, `rgba(251, 191, 36, ${vig * 0.22})`);
          vigGrad.addColorStop(0.55, `rgba(15, 6, 28, ${vig * 0.52})`);
          vigGrad.addColorStop(1, `rgba(127, 29, 29, ${vig * 0.45})`);
          ctx.fillStyle = vigGrad;
          ctx.fillRect(0, 0, vw, vh);

          // Phase 1 (0..0.46): Dimensional Golden-Crimson Rift tears open on the eliminated victim
          if (p <= 0.56) {
            const riftFade = p > 0.36 ? Math.max(0, 1 - (p - 0.36) / 0.2) : Math.min(1, p / 0.14);
            const riftR = 32 + Math.min(1, p / 0.3) * 46;
            drawDivineMandala(victimPt.x, victimPt.y, riftR, -sec * 4.2, '#f59e0b', '#f43f5e', masterAlpha * riftFade);

            ctx.save();
            ctx.globalAlpha = masterAlpha * riftFade;
            const holeG = ctx.createRadialGradient(victimPt.x, victimPt.y, 4, victimPt.x, victimPt.y, riftR * 0.85);
            holeG.addColorStop(0, '#090412');
            holeG.addColorStop(0.55, 'rgba(225, 29, 72, 0.58)');
            holeG.addColorStop(0.85, 'rgba(253, 224, 71, 0.72)');
            holeG.addColorStop(1, 'transparent');
            ctx.fillStyle = holeG;
            ctx.beginPath();
            ctx.arc(victimPt.x, victimPt.y, riftR * 0.85, 0, Math.PI * 2);
            ctx.fill();

            // Fracturing soul-prism shards lifting from victim
            for (let s = 0; s < 14; s++) {
              const a = (s / 14) * Math.PI * 2 + sec * 3.1;
              const d = 14 + p * 82;
              const sx = victimPt.x + Math.cos(a) * d;
              const sy = victimPt.y + Math.sin(a) * d;
              ctx.fillStyle = s % 4 === 0 ? '#34d399' : s % 4 === 1 ? '#fb7185' : s % 4 === 2 ? '#38bdf8' : '#fde047';
              ctx.shadowColor = ctx.fillStyle;
              ctx.shadowBlur = 14;
              ctx.beginPath();
              ctx.moveTo(sx, sy - 6);
              ctx.lineTo(sx + 5, sy);
              ctx.lineTo(sx, sy + 6);
              ctx.lineTo(sx - 5, sy);
              ctx.closePath();
              ctx.fill();
            }
            ctx.restore();
          }

          // Phase 2 (0.14..0.78): 3 Braided Attribute Essence Streams (HP Emerald, ATK Crimson, PWR Gold) arcing into Saniel
          const streams = [
            { color: '#34d399', glow: '#10b981', curve: -85, delay: 0.10, tag: stats ? `+${stats.hp} VIDA` : 'VIDA' },
            { color: '#fb7185', glow: '#e11d48', curve: 0, delay: 0.18, tag: stats ? `+${stats.atk} ATK` : 'ATAQUE' },
            { color: '#fde047', glow: '#f59e0b', curve: 85, delay: 0.26, tag: stats ? `+${stats.power} PWR` : 'PODER' },
          ];

          const dx = sanielPt.x - victimPt.x;
          const dy = sanielPt.y - victimPt.y;
          const dist = Math.max(1, Math.hypot(dx, dy));
          const nx = -dy / dist;
          const ny = dx / dist;

          ctx.save();
          ctx.globalAlpha = masterAlpha;
          streams.forEach((st, sIdx) => {
            const localT = Math.max(0, Math.min(1, (p - st.delay) / 0.44));
            if (localT <= 0) return;
            const streamFade = p > 0.72 ? Math.max(0, 1 - (p - 0.72) / 0.22) : 1;
            const cpx = (victimPt.x + sanielPt.x) * 0.5 + nx * st.curve;
            const cpy = (victimPt.y + sanielPt.y) * 0.5 + ny * st.curve;

            // Luminous braided trail
            ctx.save();
            ctx.globalAlpha = masterAlpha * streamFade * 0.82;
            ctx.strokeStyle = st.color;
            ctx.lineWidth = 4.2;
            ctx.shadowColor = st.glow;
            ctx.shadowBlur = 20;
            ctx.beginPath();
            const segs = 24;
            for (let i = 0; i <= segs; i++) {
              const u = (i / segs) * localT;
              const mu = 1 - u;
              const helical = Math.sin(u * Math.PI * 5 + sec * 10 + sIdx * 1.4) * 10 * Math.sin(u * Math.PI);
              const px = mu * mu * victimPt.x + 2 * mu * u * cpx + u * u * sanielPt.x + nx * helical;
              const py = mu * mu * victimPt.y + 2 * mu * u * cpy + u * u * sanielPt.y + ny * helical;
              if (i === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();

            // Essence orb head
            const mu = 1 - localT;
            const ox = mu * mu * victimPt.x + 2 * mu * localT * cpx + localT * localT * sanielPt.x;
            const oy = mu * mu * victimPt.y + 2 * mu * localT * cpy + localT * localT * sanielPt.y;
            ctx.fillStyle = '#ffffff';
            ctx.shadowColor = st.color;
            ctx.shadowBlur = 28;
            ctx.beginPath();
            ctx.arc(ox, oy, 9.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = st.color;
            ctx.lineWidth = 3.5;
            ctx.stroke();
            ctx.restore();
          });
          ctx.restore();

          // Phase 3 (0.42..1.0): Articulated Seraphic Wings + Crown Supernova Climax on Saniel
          drawArticulatedFeatheredWings(
            sanielPt.x,
            sanielPt.y - 8,
            235,
            Math.max(0, Math.min(1, (p - 0.16) / 0.78)),
            'redeemed_divine',
            masterAlpha * (p > 0.18 ? 0.96 : p / 0.18),
            sec
          );
          drawDivineMandala(
            sanielPt.x,
            sanielPt.y,
            66 + Math.sin(p * Math.PI) * 44,
            sec * 3.4,
            '#fde047',
            '#fb7185',
            masterAlpha * 0.94
          );

          if (p >= 0.56) {
            const burstP = (p - 0.56) / 0.44;
            const burstEase = 1 - Math.pow(1 - burstP, 3);
            ctx.save();
            ctx.globalAlpha = masterAlpha * Math.max(0, 1 - burstP * 0.85);

            // Radiant supernova flash core
            const coreG = ctx.createRadialGradient(sanielPt.x, sanielPt.y, 4, sanielPt.x, sanielPt.y, 92 + burstEase * 120);
            coreG.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
            coreG.addColorStop(0.28, 'rgba(253, 224, 71, 0.85)');
            coreG.addColorStop(0.62, 'rgba(244, 63, 94, 0.38)');
            coreG.addColorStop(1, 'transparent');
            ctx.fillStyle = coreG;
            ctx.beginPath();
            ctx.arc(sanielPt.x, sanielPt.y, 92 + burstEase * 120, 0, Math.PI * 2);
            ctx.fill();

            // Twin concentric shockwave rings
            for (let rIdx = 0; rIdx < 2; rIdx++) {
              ctx.strokeStyle = rIdx === 0 ? '#fef08a' : '#fda4af';
              ctx.lineWidth = Math.max(1.5, 6 - rIdx * 2) * (1 - burstP * 0.7);
              ctx.shadowColor = '#f59e0b';
              ctx.shadowBlur = 24;
              ctx.beginPath();
              ctx.arc(sanielPt.x, sanielPt.y, 28 + burstEase * (145 + rIdx * 55), 0, Math.PI * 2);
              ctx.stroke();
            }

            // Rising celestial crown above Saniel
            const crownY = sanielPt.y - 72 - burstEase * 18;
            ctx.strokeStyle = '#fde047';
            ctx.fillStyle = 'rgba(253, 224, 71, 0.35)';
            ctx.lineWidth = 3;
            ctx.shadowColor = '#f59e0b';
            ctx.shadowBlur = 20;
            ctx.beginPath();
            ctx.moveTo(sanielPt.x - 24, crownY + 10);
            ctx.lineTo(sanielPt.x - 28, crownY - 8);
            ctx.lineTo(sanielPt.x - 10, crownY + 2);
            ctx.lineTo(sanielPt.x, crownY - 16);
            ctx.lineTo(sanielPt.x + 10, crownY + 2);
            ctx.lineTo(sanielPt.x + 28, crownY - 8);
            ctx.lineTo(sanielPt.x + 24, crownY + 10);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Floating absorbed stat badges around Saniel
            if (stats) {
              const statPills = [
                { txt: `+${stats.hp} HP`, c: '#34d399', dx: -82, dy: -22 },
                { txt: `+${stats.atk} ATK`, c: '#fb7185', dx: 82, dy: -22 },
                { txt: `+${stats.power} PWR`, c: '#fde047', dx: 0, dy: 28 },
              ];
              ctx.font = '900 13px "Cinzel", system-ui, sans-serif';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              statPills.forEach((sp) => {
                const px = sanielPt.x + sp.dx;
                const py = sanielPt.y + sp.dy - burstEase * 24;
                ctx.fillStyle = 'rgba(10, 6, 20, 0.88)';
                ctx.strokeStyle = sp.c;
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.roundRect(px - 42, py - 12, 84, 24, 6);
                ctx.fill();
                ctx.stroke();
                ctx.fillStyle = sp.c;
                ctx.fillText(sp.txt, px, py + 0.5);
              });
            }
            ctx.restore();
          }

          drawBadge(
            sanielPt.x,
            sanielPt.y - 118,
            vfx.label || '👑🪽 SANIEL LVL 2 · ABSORÇÃO LENDÁRIA DE ESSÊNCIA!',
            '#fde047',
            '#fffbeb',
            masterAlpha
          );
          break;
        }

        // 10B. PHILIO (MODERNIZADO): Vórtice de absorção cósmica drenando essência para Philio
        case 'philio_soul_orb': {
          const toPt = src;
          const sources = targets.length > 0 ? targets : [primaryTarget];
          const pullEase = 1 - Math.pow(1 - Math.min(1, p / 0.78), 2.6);
          const absorbPulse = Math.max(0, (p - 0.58) / 0.42);

          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // Vórtice gravitacional espiralado sobre Philio sugando energia
          const vortexGrad = ctx.createRadialGradient(toPt.x, toPt.y, 4, toPt.x, toPt.y, 68);
          vortexGrad.addColorStop(0, 'rgba(245, 208, 254, 0.95)');
          vortexGrad.addColorStop(0.35, 'rgba(139, 92, 246, 0.62)');
          vortexGrad.addColorStop(0.75, 'rgba(49, 46, 129, 0.34)');
          vortexGrad.addColorStop(1, 'transparent');
          ctx.fillStyle = vortexGrad;
          ctx.beginPath();
          ctx.arc(toPt.x, toPt.y, 68, 0, Math.PI * 2);
          ctx.fill();

          // 3 anéis de sucção contraindo em direção ao centro de Philio
          for (let r = 0; r < 3; r++) {
            const rp = (1 - ((p * 1.6 + r * 0.33) % 1));
            ctx.strokeStyle = r % 2 === 0 ? '#c084fc' : '#818cf8';
            ctx.lineWidth = 2.4;
            ctx.shadowColor = '#a855f7';
            ctx.shadowBlur = 16;
            ctx.beginPath();
            ctx.arc(toPt.x, toPt.y, 12 + rp * 54, sec * 4 + r * 2, sec * 4 + r * 2 + Math.PI * 1.45);
            ctx.stroke();
          }

          // Fios de essência cósmica fluindo das vítimas eliminadas até Philio
          sources.forEach((fromPt, sIdx) => {
            const hasDist = Math.hypot(fromPt.x - toPt.x, fromPt.y - toPt.y) > 22;
            const originX = hasDist ? fromPt.x : toPt.x + Math.cos(sIdx * 2.1) * 95;
            const originY = hasDist ? fromPt.y : toPt.y - 85;
            for (let strand = -1; strand <= 1; strand++) {
              const mx = (originX + toPt.x) / 2 + strand * 44;
              const my = (originY + toPt.y) / 2 - 28 + Math.sin(sec * 8 + strand) * 16;
              ctx.strokeStyle = strand === 0 ? '#e879f9' : '#818cf8';
              ctx.lineWidth = strand === 0 ? 3.2 : 1.8;
              ctx.globalAlpha = (1 - absorbPulse * 0.6) * 0.85 * masterAlpha;
              ctx.beginPath();
              ctx.moveTo(originX, originY);
              ctx.quadraticCurveTo(mx, my, toPt.x, toPt.y);
              ctx.stroke();

              // Partículas sendo sugadas ao longo de cada fio
              const t = pullEase;
              const mt = 1 - t;
              const px = mt * mt * originX + 2 * mt * t * mx + t * t * toPt.x;
              const py = mt * mt * originY + 2 * mt * t * my + t * t * toPt.y;
              ctx.fillStyle = '#ffffff';
              ctx.shadowColor = '#c084fc';
              ctx.shadowBlur = 18;
              ctx.beginPath();
              ctx.arc(px, py, strand === 0 ? 7.5 * (1 - absorbPulse * 0.4) : 4.5, 0, Math.PI * 2);
              ctx.fill();
            }
          });

          // Pulso de crescimento ao concluir a absorção
          if (absorbPulse > 0) {
            ctx.globalAlpha = (1 - absorbPulse) * masterAlpha;
            ctx.strokeStyle = '#f0abfc';
            ctx.lineWidth = 4 * (1 - absorbPulse * 0.5);
            ctx.beginPath();
            ctx.arc(toPt.x, toPt.y, 16 + absorbPulse * 64, 0, Math.PI * 2);
            ctx.stroke();
          }

          ctx.restore();
          drawBadge(
            toPt.x,
            toPt.y - 86,
            vfx.label || '🌌✨ ABSORÇÃO CÓSMICA DE PHILIO (+2 PODER)',
            '#c084fc',
            '#f5d0fe',
            masterAlpha
          );
          break;
        }

        // 11A. FANAEL, O ARCANJO (CINEMATOGRÁFICO): Bênção angelical com detalhes de água cristalina
        case 'fanx_aqua_blessing': {
          const tx = primaryTarget.x;
          const ty = primaryTarget.y;
          const cw = primaryTarget.w || 98;
          const ch = primaryTarget.h || 136;
          const wingOpen = 1 - Math.pow(1 - Math.min(1, p / 0.36), 2.4);
          const sealPulse = Math.max(0, Math.min(1, (p - 0.32) / 0.68));
          const bellGlow = Math.sin(Math.min(1, p) * Math.PI);

          // 1. Coluna de luz celestial dourado-turquesa com faixas cáusticas aquáticas suaves
          ctx.save();
          ctx.globalAlpha = masterAlpha * bellGlow;
          const beamG = ctx.createLinearGradient(tx, ty - 230, tx, ty + 96);
          beamG.addColorStop(0, 'transparent');
          beamG.addColorStop(0.22, 'rgba(254, 249, 195, 0.48)');
          beamG.addColorStop(0.55, 'rgba(56, 189, 248, 0.44)');
          beamG.addColorStop(0.82, 'rgba(14, 165, 233, 0.28)');
          beamG.addColorStop(1, 'transparent');
          ctx.fillStyle = beamG;
          ctx.fillRect(tx - 52, ty - 230, 104, 326);

          // Cáusticas aquáticas translúcidas descendo pelo feixe de bênção
          for (let c = 0; c < 4; c++) {
            const cy = ty - 140 + ((p * 220 + c * 62) % 230);
            ctx.strokeStyle = c % 2 === 0 ? 'rgba(186, 230, 253, 0.58)' : 'rgba(254, 240, 138, 0.45)';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(tx - 38, cy);
            ctx.bezierCurveTo(
              tx - 14,
              cy - 10 + Math.sin(sec * 5 + c) * 6,
              tx + 14,
              cy + 10 - Math.sin(sec * 5 + c) * 6,
              tx + 38,
              cy
            );
            ctx.stroke();
          }
          ctx.restore();

          // 2. Halo serafínico de luz dourada e água-marinha acima da unidade abençoada
          ctx.save();
          const haloY = ty - ch * 0.56 - 14;
          const haloScale = Math.min(1, p / 0.28);
          ctx.globalAlpha = masterAlpha * bellGlow;
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 3.2;
          ctx.shadowColor = '#facc15';
          ctx.shadowBlur = 18;
          ctx.beginPath();
          ctx.ellipse(tx, haloY, 34 * haloScale, 10.5 * haloScale, 0, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = '#7dd3fc';
          ctx.lineWidth = 1.6;
          ctx.shadowColor = '#38bdf8';
          ctx.shadowBlur = 14;
          ctx.beginPath();
          ctx.ellipse(tx, haloY + 3, 42 * haloScale, 13 * haloScale, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();

          // 3. Dupla camada de asas angelicais (ouro celestial externo + brilho aquático translúcido interno)
          drawWingPair(tx, ty - 14, 168, wingOpen, '#fef08a', '#38bdf8', masterAlpha * 0.92);
          drawWingPair(tx, ty - 8, 126, wingOpen * 0.95, '#e0f2fe', '#0284c7', masterAlpha * 0.65);
          drawDivineMandala(tx, ty, 48 + Math.sin(p * Math.PI) * 16, sec * 1.9, '#fde047', '#38bdf8', masterAlpha * 0.62);

          // 4. Duas fitas líquidas de água abençoada espiralando de baixo para cima em torno da carta
          ctx.save();
          ctx.globalAlpha = masterAlpha * (1 - Math.max(0, (p - 0.78) / 0.22));
          for (let strand = 0; strand < 2; strand++) {
            const phaseOffset = strand * Math.PI;
            const segs = 26;
            const ribbonHead = Math.min(1, p * 1.25);
            const ribbonTail = Math.max(0, ribbonHead - 0.56);
            ctx.beginPath();
            let started = false;
            for (let i = 0; i <= segs; i++) {
              const frac = ribbonTail + (ribbonHead - ribbonTail) * (i / segs);
              const ang = frac * Math.PI * 3.1 + phaseOffset + sec * 1.4;
              const rx = tx + Math.cos(ang) * (44 + Math.sin(frac * Math.PI) * 16);
              const ry = ty + 62 - frac * 128;
              if (!started) {
                ctx.moveTo(rx, ry);
                started = true;
              } else {
                ctx.lineTo(rx, ry);
              }
            }
            ctx.strokeStyle = strand === 0 ? '#7dd3fc' : '#fef08a';
            ctx.lineWidth = strand === 0 ? 5.2 : 3.4;
            ctx.lineCap = 'round';
            ctx.shadowColor = strand === 0 ? '#0ea5e9' : '#facc15';
            ctx.shadowBlur = 18;
            ctx.stroke();

            // Brilho especular branco no núcleo da corrente líquida
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
            ctx.lineWidth = strand === 0 ? 1.8 : 1.2;
            ctx.stroke();
          }
          ctx.restore();

          // 5. Brilho aquático-dourado integrando a bênção sobre a silhueta da carta (+10 Vida Máx)
          if (sealPulse > 0) {
            const sBell = Math.sin(sealPulse * Math.PI);
            ctx.save();
            ctx.beginPath();
            ctx.roundRect(tx - cw / 2 - 2, ty - ch / 2 - 2, cw + 4, ch + 4, 11);
            ctx.clip();
            const sheenX = tx - cw + sealPulse * cw * 2.2;
            const cardSheen = ctx.createLinearGradient(sheenX - 38, ty - ch / 2, sheenX + 38, ty + ch / 2);
            cardSheen.addColorStop(0, 'transparent');
            cardSheen.addColorStop(0.4, 'rgba(125, 211, 252, 0.65)');
            cardSheen.addColorStop(0.5, 'rgba(255, 255, 255, 0.92)');
            cardSheen.addColorStop(0.6, 'rgba(253, 224, 71, 0.62)');
            cardSheen.addColorStop(1, 'transparent');
            ctx.globalAlpha = sBell * 0.88 * masterAlpha;
            ctx.fillStyle = cardSheen;
            ctx.fillRect(tx - cw / 2 - 4, ty - ch / 2 - 4, cw + 8, ch + 8);
            ctx.restore();

            ctx.save();
            ctx.globalAlpha = sBell * 0.92 * masterAlpha;
            ctx.strokeStyle = '#7dd3fc';
            ctx.lineWidth = 3;
            ctx.shadowColor = '#38bdf8';
            ctx.shadowBlur = 20;
            ctx.beginPath();
            ctx.roundRect(tx - cw / 2 - 3, ty - ch / 2 - 3, cw + 6, ch + 6, 11);
            ctx.stroke();
            ctx.restore();
          }

          // 6. Ondas concêntricas cristalinas na base + gotículas peroladas ascendentes
          ctx.save();
          ctx.globalAlpha = masterAlpha;
          for (let r = 0; r < 3; r++) {
            const rp = Math.max(0, Math.min(1, p * 1.2 - r * 0.16));
            if (rp <= 0) continue;
            ctx.globalAlpha = (1 - rp) * 0.92 * masterAlpha;
            ctx.strokeStyle = r === 1 ? '#fef08a' : '#38bdf8';
            ctx.lineWidth = (r === 0 ? 4.2 : 2.8) * (1 - rp * 0.45);
            ctx.shadowColor = r === 1 ? '#facc15' : '#0ea5e9';
            ctx.shadowBlur = 18;
            ctx.beginPath();
            ctx.ellipse(tx, ty + 46 - r * 14 - rp * 20, 22 + rp * 76, 9 + rp * 25, 0, 0, Math.PI * 2);
            ctx.stroke();
          }

          for (let d = 0; d < 22; d++) {
            const ang = (d / 22) * Math.PI * 2 + sec * 2.1;
            const rad = 28 + Math.sin(d * 1.9 + p * 4.5) * 26;
            const gx = tx + Math.cos(ang) * rad;
            const gy = ty + 52 - p * 124 - (d % 6) * 9;
            ctx.globalAlpha = bellGlow * 0.95 * masterAlpha;
            ctx.fillStyle = d % 3 === 0 ? '#fef9c3' : d % 2 === 0 ? '#7dd3fc' : '#ffffff';
            ctx.shadowColor = d % 3 === 0 ? '#fde047' : '#38bdf8';
            ctx.shadowBlur = 12;
            ctx.beginPath();
            if (d % 2 === 0) {
              // Gota cristalina estilizada subindo com a bênção
              ctx.moveTo(gx, gy - 6.5);
              ctx.quadraticCurveTo(gx + 4.5, gy + 1.5, gx, gy + 5.2);
              ctx.quadraticCurveTo(gx - 4.5, gy + 1.5, gx, gy - 6.5);
            } else {
              ctx.arc(gx, gy, 3.2, 0, Math.PI * 2);
            }
            ctx.fill();
          }
          ctx.restore();

          drawBadge(
            tx,
            ty - 98,
            vfx.label || '🌊🪽 BÊNÇÃO ANGELICAL DE FANAEL (+10 VIDA MÁX)',
            '#38bdf8',
            '#fef9c3',
            masterAlpha
          );
          break;
        }

        // 11B. CRISTALYS (MODERNIZADA): Banho mágico de água cristalina entregando CURA (2R)
        case 'cristalys_aqua_heal': {
          const tx = primaryTarget.x;
          const ty = primaryTarget.y;

          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // Halo de nascente mágica acima da carta alvo
          const topY = ty - 74;
          const haloGrad = ctx.createRadialGradient(tx, topY, 4, tx, topY, 56);
          haloGrad.addColorStop(0, 'rgba(224, 242, 254, 0.95)');
          haloGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.65)');
          haloGrad.addColorStop(1, 'transparent');
          ctx.fillStyle = haloGrad;
          ctx.beginPath();
          ctx.ellipse(tx, topY, 54, 18, 0, 0, Math.PI * 2);
          ctx.fill();

          // Cascatas translúcidas de água mágica banhando a carta de cima para baixo
          for (let stream = -2; stream <= 2; stream++) {
            const xOff = stream * 15;
            const streamTop = topY + 4;
            const streamBot = ty + 62;
            const flowT = Math.min(1, p * 1.45 - Math.abs(stream) * 0.08);
            if (flowT <= 0) continue;
            const curBot = streamTop + (streamBot - streamTop) * flowT;
            const sGrad = ctx.createLinearGradient(tx + xOff, streamTop, tx + xOff, curBot);
            sGrad.addColorStop(0, 'rgba(224, 242, 254, 0.92)');
            sGrad.addColorStop(0.5, stream % 2 === 0 ? 'rgba(56, 189, 248, 0.78)' : 'rgba(52, 211, 153, 0.74)');
            sGrad.addColorStop(1, 'rgba(110, 231, 183, 0.12)');
            ctx.strokeStyle = sGrad;
            ctx.lineWidth = stream === 0 ? 11 : 7.5;
            ctx.lineCap = 'round';
            ctx.shadowColor = '#38bdf8';
            ctx.shadowBlur = 18;
            ctx.beginPath();
            ctx.moveTo(tx + xOff, streamTop);
            ctx.bezierCurveTo(
              tx + xOff + Math.sin(sec * 8 + stream) * 14,
              (streamTop + curBot) * 0.5,
              tx + xOff - Math.sin(sec * 8 + stream) * 12,
              curBot - 16,
              tx + xOff * 1.25,
              curBot
            );
            ctx.stroke();
          }

          // Ondas de respingo na base da unidade durante o banho mágico
          for (let r = 0; r < 3; r++) {
            const rp = (p * 1.5 + r * 0.3) % 1;
            ctx.globalAlpha = (1 - rp) * 0.9 * masterAlpha;
            ctx.strokeStyle = r % 2 === 0 ? '#7dd3fc' : '#6ee7b7';
            ctx.lineWidth = 3.2 * (1 - rp * 0.5);
            ctx.beginPath();
            ctx.ellipse(tx, ty + 54, 18 + rp * 64, 7 + rp * 20, 0, 0, Math.PI * 2);
            ctx.stroke();
          }

          // Gotas borrifando e cintilando em verde-água
          ctx.globalAlpha = masterAlpha;
          for (let g = 0; g < 16; g++) {
            const ang = (g / 16) * Math.PI * 2 + sec * 2.4;
            const gx = tx + Math.cos(ang) * (24 + (g % 4) * 10);
            const gy = ty + 48 - ((p * 130 + g * 11) % 118);
            ctx.fillStyle = g % 3 === 0 ? '#ffffff' : g % 2 === 0 ? '#7dd3fc' : '#6ee7b7';
            ctx.beginPath();
            ctx.arc(gx, gy, 3.2, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
          drawBadge(
            tx,
            ty - 94,
            vfx.label || '💧💚 BANHO MÁGICO DE CRISTALYS · REGENERAÇÃO (2R)!',
            '#34d399',
            '#e0f2fe',
            masterAlpha
          );
          break;
        }

        // 12. VANUSA: Portal místico aquático de Revelar (mantido como fallback legado)
        case 'vanusa_reveal': {
          ctx.save();
          ctx.globalAlpha = masterAlpha;
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 4;
          ctx.shadowColor = '#0ea5e9';
          ctx.shadowBlur = 24;
          ctx.beginPath();
          ctx.arc(src.x, src.y, 28 + Math.sin(p * Math.PI) * 58, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
          drawBadge(src.x, src.y - 82, vfx.label || '👁️ REVELAR ATIVADO!', '#38bdf8', '#e0f2fe', masterAlpha);
          break;
        }

        // 13. KRUST (MODERNIZADO): Reabrindo a cripta com portal abissal marinho + runas espectrais
        case 'krust_crypt_reopen': {
          const gy = primaryTarget;
          ctx.save();
          ctx.globalAlpha = masterAlpha;
          const gateG = ctx.createRadialGradient(gy.x, gy.y, 8, gy.x, gy.y, 128);
          gateG.addColorStop(0, 'rgba(125, 211, 252, 0.92)');
          gateG.addColorStop(0.45, 'rgba(14, 165, 233, 0.55)');
          gateG.addColorStop(0.8, 'rgba(30, 58, 138, 0.32)');
          gateG.addColorStop(1, 'transparent');
          ctx.fillStyle = gateG;
          ctx.beginPath();
          ctx.arc(gy.x, gy.y, 128, 0, Math.PI * 2);
          ctx.fill();

          // Anéis de maré abissal giratórios
          for (let r = 0; r < 2; r++) {
            ctx.strokeStyle = r === 0 ? '#38bdf8' : '#2dd4bf';
            ctx.lineWidth = Math.max(1.6, (4.5 - r * 1.4) * (1 - p * 0.4));
            ctx.shadowColor = '#0ea5e9';
            ctx.shadowBlur = 18;
            ctx.beginPath();
            ctx.ellipse(gy.x, gy.y, 34 + p * (52 + r * 22), 54 + p * (36 + r * 14), sec * (r === 0 ? 1.2 : -1.5), 0, Math.PI * 2);
            ctx.stroke();
          }

          // Portal fenda vertical abissal abrindo com névoa ascendente
          const openW = Math.sin(Math.min(1, p * 1.45) * Math.PI * 0.5) * 40;
          ctx.fillStyle = '#082f49';
          ctx.strokeStyle = '#bae6fd';
          ctx.lineWidth = 3.5;
          ctx.shadowColor = '#38bdf8';
          ctx.shadowBlur = 24;
          ctx.beginPath();
          ctx.ellipse(gy.x, gy.y, openW, 70, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Espíritos marinhos subindo do portal
          for (let s = 0; s < 14; s++) {
            const ang = (s / 14) * Math.PI * 2 + sec * 3.1;
            const dist = 16 + p * 68;
            const sx = gy.x + Math.cos(ang) * dist * 0.72;
            const sy = gy.y + Math.sin(ang) * dist * 0.55 - p * 38;
            ctx.fillStyle = s % 2 === 0 ? '#a5f3fc' : '#5eead4';
            ctx.beginPath();
            ctx.arc(sx, sy, 3.2 + (s % 3), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
          drawBadge(gy.x, gy.y - 88, vfx.label || '⚰️🌊 CRIPTA ABISSAL REABERTA POR KRUST', '#38bdf8', '#e0f2fe', masterAlpha);
          break;
        }

        // 14. GLAUCO (MODERNIZADO): Pequena orbe gélida se integrando à unidade escolhida
        case 'glauco_snowflake_def': {
          drawElementalIntegrationOrb({
            coreColor: '#e0f2fe',
            midColor: '#38bdf8',
            outerColor: '#0284c7',
            glowColor: '#22d3ee',
            elementKind: 'ice',
            badgeText: '❄️🛡️ +4 DEFESA (ORBE GÉLIDA DE GLAUCO)',
            badgeBorder: '#22d3ee',
            badgeTextCol: '#ecfeff',
          });
          break;
        }

        // 15A. KORE (TIER 2 GELO): Onda de Choque Gélida Cinematográfica (Eco Criogênico — Congela + 75% DEF)
        case 'kore_death_blast': {
          const maxShockR = Math.hypot(vw, vh) * 0.72;
          const corePhase = Math.min(1, p / 0.24);
          const waveP = Math.max(0, Math.min(1, (p - 0.14) / 0.72));
          const waveEase = 1 - Math.pow(1 - waveP, 2.4);
          const currentWaveR = 24 + waveEase * maxShockR;

          ctx.save();
          // Arctic frost vignette framing the detonation
          const vigA = Math.sin(p * Math.PI) * 0.34;
          const vigG = ctx.createRadialGradient(src.x, src.y, 40, src.x, src.y, maxShockR);
          vigG.addColorStop(0, `rgba(224, 242, 254, ${vigA * 0.45})`);
          vigG.addColorStop(0.55, `rgba(14, 165, 233, ${vigA * 0.25})`);
          vigG.addColorStop(1, `rgba(8, 47, 73, ${vigA * 0.6})`);
          ctx.fillStyle = vigG;
          ctx.fillRect(0, 0, vw, vh);

          ctx.globalAlpha = masterAlpha;

          // Fase 1: Mandala hexagonal criogênica e fissuras de gelo se formando em Kore
          if (p <= 0.45) {
            const coreFade = p > 0.26 ? 1 - (p - 0.26) / 0.19 : 1;
            ctx.save();
            ctx.globalAlpha = masterAlpha * coreFade;
            ctx.translate(src.x, src.y);
            ctx.rotate(sec * 2.2);
            const hexR = 24 + corePhase * 42;
            ctx.strokeStyle = '#e0f2fe';
            ctx.lineWidth = 3.2;
            ctx.shadowColor = '#22d3ee';
            ctx.shadowBlur = 24;
            ctx.beginPath();
            for (let h = 0; h < 6; h++) {
              const a = (h * Math.PI) / 3;
              const px = Math.cos(a) * hexR;
              const py = Math.sin(a) * hexR;
              if (h === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.stroke();

            // 6 fissuras cristalinas radiais
            for (let f = 0; f < 6; f++) {
              const a = (f * Math.PI) / 3 + Math.PI / 6;
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.lineTo(Math.cos(a) * hexR * 0.65, Math.sin(a) * hexR * 0.65);
              ctx.lineTo(Math.cos(a + 0.08) * hexR * 1.35, Math.sin(a + 0.08) * hexR * 1.35);
              ctx.stroke();
            }
            ctx.restore();
          }

          // Fase 2: Onda de Choque Gélida Serrilhada com cristais voadores
          if (waveP > 0) {
            const waveFade = 1 - Math.pow(waveP, 1.8);
            ctx.save();
            ctx.globalAlpha = masterAlpha * waveFade;

            // Anel interno de névoa glacial
            const mistG = ctx.createRadialGradient(
              src.x,
              src.y,
              Math.max(4, currentWaveR - 70),
              src.x,
              src.y,
              currentWaveR + 14
            );
            mistG.addColorStop(0, 'rgba(34, 211, 238, 0)');
            mistG.addColorStop(0.7, 'rgba(56, 189, 248, 0.34)');
            mistG.addColorStop(0.92, 'rgba(224, 242, 254, 0.72)');
            mistG.addColorStop(1, 'rgba(255, 255, 255, 0)');
            ctx.fillStyle = mistG;
            ctx.beginPath();
            ctx.arc(src.x, src.y, currentWaveR + 14, 0, Math.PI * 2);
            ctx.fill();

            // Crista serrilhada de espinhos de gelo na frente da onda
            const spikes = 36;
            ctx.strokeStyle = '#ecfeff';
            ctx.lineWidth = Math.max(2, 6.5 * (1 - waveP * 0.65));
            ctx.shadowColor = '#06b6d4';
            ctx.shadowBlur = 26;
            ctx.beginPath();
            for (let s = 0; s <= spikes * 2; s++) {
              const ang = (s / (spikes * 2)) * Math.PI * 2 + sec * 0.45;
              const jag = s % 2 === 0 ? 15 * (1 - waveP * 0.45) : -5;
              const rr = Math.max(8, currentWaveR + jag);
              const px = src.x + Math.cos(ang) * rr;
              const py = src.y + Math.sin(ang) * rr;
              if (s === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.stroke();

            // Segundo anel secundário azul-ártico
            const trailR = Math.max(10, currentWaveR * 0.78);
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.72)';
            ctx.lineWidth = Math.max(1.5, 4 * (1 - waveP * 0.6));
            ctx.beginPath();
            ctx.arc(src.x, src.y, trailR, 0, Math.PI * 2);
            ctx.stroke();

            // 22 estilhaços de gelo facetados acelerando para fora
            for (let k = 0; k < 22; k++) {
              const ang = (k / 22) * Math.PI * 2 + (k % 3) * 0.14;
              const shardDist = currentWaveR * (0.72 + (k % 4) * 0.09);
              const sx = src.x + Math.cos(ang) * shardDist;
              const sy = src.y + Math.sin(ang) * shardDist;
              const sz = 7 + (k % 3) * 4;
              ctx.save();
              ctx.translate(sx, sy);
              ctx.rotate(ang);
              ctx.fillStyle = k % 2 === 0 ? '#e0f2fe' : '#67e8f9';
              ctx.beginPath();
              ctx.moveTo(sz * 1.5, 0);
              ctx.lineTo(0, -sz * 0.45);
              ctx.lineTo(-sz * 0.9, 0);
              ctx.lineTo(0, sz * 0.45);
              ctx.closePath();
              ctx.fill();
              ctx.restore();
            }
            ctx.restore();
          }

          // Fase 3: Cristalização e congelamento sincronizados quando a onda atinge cada inimigo
          targets.forEach((tg, idx) => {
            const distToTg = Math.hypot(tg.x - src.x, tg.y - src.y);
            const hitRatio = Math.min(0.62, Math.max(0.18, (distToTg / maxShockR) * 0.62 + 0.14));
            if (p >= hitRatio) {
              const tp = Math.min(1, (p - hitRatio) / Math.max(0.24, 1 - hitRatio));
              const burstFade = 1 - Math.pow(tp, 2);
              ctx.save();
              ctx.globalAlpha = masterAlpha * burstFade;

              // Névoa de congelamento envolvendo a carta alvo
              const frostR = 26 + tp * 54;
              const fg = ctx.createRadialGradient(tg.x, tg.y, 4, tg.x, tg.y, frostR);
              fg.addColorStop(0, 'rgba(236, 254, 255, 0.92)');
              fg.addColorStop(0.55, 'rgba(34, 211, 238, 0.5)');
              fg.addColorStop(1, 'transparent');
              ctx.fillStyle = fg;
              ctx.beginPath();
              ctx.arc(tg.x, tg.y, frostR, 0, Math.PI * 2);
              ctx.fill();

              // 6 agulhas de gelo eclodindo ao redor do inimigo congelado
              ctx.fillStyle = '#cffafe';
              ctx.strokeStyle = '#0ea5e9';
              ctx.lineWidth = 1.6;
              ctx.shadowColor = '#22d3ee';
              ctx.shadowBlur = 16;
              for (let sp = 0; sp < 6; sp++) {
                const sa = (sp * Math.PI) / 3 + idx * 0.35;
                const sLen = 22 + tp * 34;
                ctx.save();
                ctx.translate(tg.x + Math.cos(sa) * 14, tg.y + Math.sin(sa) * 14);
                ctx.rotate(sa);
                ctx.beginPath();
                ctx.moveTo(0, -5);
                ctx.lineTo(sLen, 0);
                ctx.lineTo(0, 5);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                ctx.restore();
              }

              // Prisma hexagonal congelando o inimigo
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 2.6;
              const prisR = 34 + Math.sin(tp * Math.PI) * 10;
              ctx.beginPath();
              for (let h = 0; h < 6; h++) {
                const ha = (h * Math.PI) / 3 - Math.PI / 6;
                const hx = tg.x + Math.cos(ha) * prisR;
                const hy = tg.y + Math.sin(ha) * prisR;
                if (h === 0) ctx.moveTo(hx, hy);
                else ctx.lineTo(hx, hy);
              }
              ctx.closePath();
              ctx.stroke();
              ctx.restore();
            }
          });
          ctx.restore();
          drawBadge(
            src.x,
            src.y - 92,
            vfx.label || '❄️💥 ONDA DE CHOQUE GÉLIDA DE KORE!',
            '#22d3ee',
            '#ecfeff',
            masterAlpha
          );
          break;
        }

        // 15B. JUCI (MODERNIZADO) / BONETRUS FOG: Baforada Dracônica Glacial / Névoa Congelante
        case 'juci_dragon_breath':
        case 'bonetrus_frost_fog': {
          const isJuci = vfx.type === 'juci_dragon_breath';
          const isFog = vfx.type === 'bonetrus_frost_fog';
          ctx.save();
          ctx.globalAlpha = masterAlpha;

          if (isJuci) {
            // Vinheta ártica dramática durante o sopro dracônico de Juci
            const vigA = Math.sin(p * Math.PI) * 0.3;
            const vg = ctx.createRadialGradient(src.x, src.y, 24, src.x, src.y, Math.max(vw, vh) * 0.7);
            vg.addColorStop(0, `rgba(186, 230, 253, ${vigA})`);
            vg.addColorStop(0.55, `rgba(6, 182, 212, ${vigA * 0.5})`);
            vg.addColorStop(1, 'transparent');
            ctx.fillStyle = vg;
            ctx.fillRect(0, 0, vw, vh);

            // Halo dracônico em Juci ao inspirar e disparar o sopro
            drawDivineMandala(src.x, src.y, 64 + Math.sin(p * Math.PI) * 18, sec * 3.4, '#67e8f9', '#e0f2fe', masterAlpha * 0.85);
          }

          targets.forEach((tg, idx) => {
            if (isJuci) {
              const reach = Math.min(1, p / 0.42);
              const tipX = src.x + (tg.x - src.x) * reach;
              const tipY = src.y + (tg.y - src.y) * reach;
              const dx = tg.x - src.x;
              const dy = tg.y - src.y;
              const ang = Math.atan2(dy, dx);
              const perpX = -Math.sin(ang);
              const perpY = Math.cos(ang);

              // Cone amplo de névoa glacial dracônica
              const coneG = ctx.createLinearGradient(src.x, src.y, tipX, tipY);
              coneG.addColorStop(0, 'rgba(240, 249, 255, 0.92)');
              coneG.addColorStop(0.45, 'rgba(56, 189, 248, 0.72)');
              coneG.addColorStop(1, 'rgba(14, 116, 144, 0.16)');
              ctx.fillStyle = coneG;
              ctx.beginPath();
              ctx.moveTo(src.x + perpX * 10, src.y + perpY * 10);
              ctx.lineTo(tipX + perpX * (38 + p * 18), tipY + perpY * (38 + p * 18));
              ctx.lineTo(tipX - perpX * (38 + p * 18), tipY - perpY * (38 + p * 18));
              ctx.lineTo(src.x - perpX * 10, src.y - perpY * 10);
              ctx.closePath();
              ctx.fill();

              // Núcleo de plasma criogênico incandescente
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = Math.max(2, 11 * (1 - p * 0.55));
              ctx.lineCap = 'round';
              ctx.shadowColor = '#22d3ee';
              ctx.shadowBlur = 24;
              ctx.beginPath();
              ctx.moveTo(src.x, src.y);
              ctx.lineTo(tipX, tipY);
              ctx.stroke();

              // Estilhaços de gelo voando no fluxo do sopro
              for (let s = 0; s < 6; s++) {
                const st = ((p * 2.1 + s * 0.17 + idx * 0.11) % 1) * reach;
                const spread = Math.sin(sec * 12 + s * 2.3 + idx) * (10 + st * 26);
                const sx = src.x + dx * st + perpX * spread;
                const sy = src.y + dy * st + perpY * spread;
                ctx.save();
                ctx.translate(sx, sy);
                ctx.rotate(ang);
                ctx.fillStyle = s % 2 === 0 ? '#ffffff' : '#67e8f9';
                ctx.beginPath();
                ctx.moveTo(9, 0);
                ctx.lineTo(-4, 4.5);
                ctx.lineTo(-4, -4.5);
                ctx.closePath();
                ctx.fill();
                ctx.restore();
              }
            }

            // Explosão congelante + cristal hexagonal no alvo
            const imp = isJuci ? Math.max(0, Math.min(1, (p - 0.24) / 0.76)) : p;
            if (imp > 0) {
              const r = isFog ? 26 + imp * 72 : 24 + imp * 68;
              const rg = ctx.createRadialGradient(tg.x, tg.y, 4, tg.x, tg.y, r);
              rg.addColorStop(0, 'rgba(240, 249, 255, 0.92)');
              rg.addColorStop(0.55, 'rgba(34, 211, 238, 0.5)');
              rg.addColorStop(1, 'transparent');
              ctx.fillStyle = rg;
              ctx.beginPath();
              ctx.arc(tg.x, tg.y, r, 0, Math.PI * 2);
              ctx.fill();

              if (isJuci) {
                ctx.strokeStyle = '#bae6fd';
                ctx.lineWidth = Math.max(1.5, 4 * (1 - imp * 0.5));
                ctx.shadowColor = '#22d3ee';
                ctx.shadowBlur = 18;
                ctx.beginPath();
                for (let h = 0; h < 6; h++) {
                  const ha = (h * Math.PI) / 3 + sec * 1.4;
                  const hr = 24 + imp * 34;
                  const hx = tg.x + Math.cos(ha) * hr;
                  const hy = tg.y + Math.sin(ha) * hr;
                  if (h === 0) ctx.moveTo(hx, hy);
                  else ctx.lineTo(hx, hy);
                }
                ctx.closePath();
                ctx.stroke();
              }
            }
          });
          ctx.restore();
          drawBadge(
            primaryTarget.x,
            primaryTarget.y - 90,
            vfx.label || (isJuci ? '❄️🐉 BAFORADA GLACIAL DE JUCI (75% DANO + CONGELAR)' : '❄️🌫️ NÉVOA CONGELANTE DE BONETRUS'),
            '#22d3ee',
            '#ecfeff',
            masterAlpha
          );
          break;
        }

        // 16. BONETRUS LVL 2 SOLO SLASH: Epic Sovereign Blizzard + X-Slash + Giant Crescent Ice Blade AoE Sweep (~1.85s)
        case 'bonetrus_lvl2_solo_slash': {
          const defPt = primaryTarget;
          const cleavePts = targets.slice(1);
          const allTargets = cleavePts.length > 0 ? targets : [defPt];
          ctx.save();

          // Frost atmospheric aura & screen-border vignette pulse
          const vigAlpha = Math.sin(p * Math.PI) * 0.42;
          const vigGrad = ctx.createRadialGradient(vw * 0.5, vh * 0.5, Math.min(vw, vh) * 0.25, vw * 0.5, vh * 0.5, Math.max(vw, vh) * 0.72);
          vigGrad.addColorStop(0, 'rgba(34, 211, 238, 0)');
          vigGrad.addColorStop(0.75, `rgba(14, 165, 233, ${vigAlpha * 0.35})`);
          vigGrad.addColorStop(1, `rgba(165, 243, 252, ${vigAlpha})`);
          ctx.fillStyle = vigGrad;
          ctx.fillRect(0, 0, vw, vh);

          ctx.globalAlpha = masterAlpha;

          // FASE 1 (0 -> 0.34): Despertar Glacial em Bonetrus — círculo rúnico de gelo e vórtice da Lâmina do Inverno
          if (p <= 0.42) {
            const t1 = Math.min(1, p / 0.28);
            const fade1 = p > 0.28 ? 1 - (p - 0.28) / 0.14 : 1;
            ctx.save();
            ctx.globalAlpha = masterAlpha * fade1;
            ctx.translate(src.x, src.y);
            ctx.rotate(sec * 4.5);
            ctx.strokeStyle = '#67e8f9';
            ctx.lineWidth = 3.5;
            ctx.shadowColor = '#06b6d4';
            ctx.shadowBlur = 26;
            const ringR = 26 + t1 * 48;
            ctx.beginPath();
            ctx.arc(0, 0, ringR, 0, Math.PI * 2);
            ctx.stroke();

            // Estrela hexagonal rúnica de gelo
            for (let hex = 0; hex < 6; hex++) {
              const a = (hex * Math.PI) / 3;
              ctx.beginPath();
              ctx.moveTo(Math.cos(a) * (ringR * 0.45), Math.sin(a) * (ringR * 0.45));
              ctx.lineTo(Math.cos(a) * ringR, Math.sin(a) * ringR);
              ctx.stroke();
            }
            ctx.restore();
          }

          // FASE 2 (0.18 -> 0.58): Golpe Direto Soberano em X (100%) + Anel de Choque + Fragmentos de Cristal no Defensor Primário
          if (p >= 0.18 && p <= 0.72) {
            const p2 = Math.min(1, (p - 0.18) / 0.24);
            const fade2 = p > 0.46 ? Math.max(0, 1 - (p - 0.46) / 0.26) : 1;
            const ease2 = 1 - Math.pow(1 - p2, 3);
            ctx.save();
            ctx.globalAlpha = masterAlpha * fade2;
            ctx.shadowColor = '#22d3ee';
            ctx.shadowBlur = 32;

            // Feixe gélido de investida entre Bonetrus e o defensor
            if (p <= 0.42) {
              const beamGrad = ctx.createLinearGradient(src.x, src.y, defPt.x, defPt.y);
              beamGrad.addColorStop(0, 'rgba(56, 189, 248, 0.15)');
              beamGrad.addColorStop(0.6, 'rgba(165, 243, 252, 0.85)');
              beamGrad.addColorStop(1, 'rgba(255, 255, 255, 0.98)');
              ctx.strokeStyle = beamGrad;
              ctx.lineWidth = 12 * (1 - p2 * 0.35);
              ctx.beginPath();
              ctx.moveTo(src.x, src.y);
              ctx.lineTo(src.x + (defPt.x - src.x) * ease2, src.y + (defPt.y - src.y) * ease2);
              ctx.stroke();
            }

            // Corte em X luminoso gigante no defensor
            const drawTaperedSlash = (x0: number, y0: number, x1: number, y1: number, prog: number, color: string, width: number) => {
              const cx1 = x0 + (x1 - x0) * prog;
              const cy1 = y0 + (y1 - y0) * prog;
              ctx.strokeStyle = color;
              ctx.lineWidth = width;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(x0, y0);
              ctx.lineTo(cx1, cy1);
              ctx.stroke();
            };
            drawTaperedSlash(defPt.x - 68, defPt.y - 62, defPt.x + 68, defPt.y + 62, ease2, '#e0f2fe', 11);
            drawTaperedSlash(defPt.x - 68, defPt.y - 62, defPt.x + 68, defPt.y + 62, ease2, '#ffffff', 4.5);
            if (p2 > 0.25) {
              const p2b = Math.min(1, (p2 - 0.25) / 0.75);
              drawTaperedSlash(defPt.x + 68, defPt.y - 62, defPt.x - 68, defPt.y + 62, p2b, '#38bdf8', 11);
              drawTaperedSlash(defPt.x + 68, defPt.y - 62, defPt.x - 68, defPt.y + 62, p2b, '#ffffff', 4.5);
            }

            // Ondas de choque gélidas + estilhaços de cristal
            for (let r = 0; r < 2; r++) {
              const rp = Math.max(0, Math.min(1, (p - 0.22 - r * 0.08) / 0.38));
              ctx.strokeStyle = r === 0 ? '#ffffff' : '#22d3ee';
              ctx.lineWidth = 4 * (1 - rp);
              ctx.beginPath();
              ctx.arc(defPt.x, defPt.y, 18 + rp * 95, 0, Math.PI * 2);
              ctx.stroke();
            }
            for (let k = 0; k < 14; k++) {
              const s = seeds[k];
              const d = 14 + p2 * 82 * s.dist;
              const sx = defPt.x + Math.cos(s.angle) * d;
              const sy = defPt.y + Math.sin(s.angle) * d;
              ctx.fillStyle = k % 2 === 0 ? '#ffffff' : '#67e8f9';
              ctx.beginPath();
              ctx.moveTo(sx, sy - 6);
              ctx.lineTo(sx + 4, sy);
              ctx.lineTo(sx, sy + 6);
              ctx.lineTo(sx - 4, sy);
              ctx.closePath();
              ctx.fill();
            }
            ctx.restore();
          }

          // FASE 3 (0.42 -> 1.0): NEVASCA SOBERANA EM ÁREA — Grande Arco da Lâmina do Inverno + Estacas Glaciais + Cortes em TODAS as unidades inimigas
          if (p >= 0.42) {
            const p3 = Math.min(1, (p - 0.42) / 0.42);
            const ease3 = 1 - Math.pow(1 - p3, 2.5);
            const avgEnemyY = allTargets.reduce((acc, tg) => acc + tg.y, 0) / allTargets.length;
            const minEnemyX = Math.min(...allTargets.map((tg) => tg.x)) - 95;
            const maxEnemyX = Math.max(...allTargets.map((tg) => tg.x)) + 95;
            const frontCenterX = (minEnemyX + maxEnemyX) / 2;
            const sweepRadius = Math.max(vw * 0.32, (maxEnemyX - minEnemyX) * 0.62);

            ctx.save();
            ctx.shadowColor = '#38bdf8';
            ctx.shadowBlur = 34;

            // Rajadas de vento nevasca cruzando a linha frontal inimiga
            for (let w = 0; w < 14; w++) {
              const laneY = avgEnemyY - 68 + ((w * 23) % 136);
              const windProg = ((p - 0.42) * 1.9 + w * 0.09) % 1;
              const wx1 = minEnemyX - 80 + windProg * (maxEnemyX - minEnemyX + 160);
              const wx2 = wx1 + 95 + (w % 3) * 35;
              ctx.strokeStyle = w % 3 === 0 ? 'rgba(255,255,255,0.75)' : 'rgba(103,232,249,0.55)';
              ctx.lineWidth = w % 2 === 0 ? 3 : 1.8;
              ctx.beginPath();
              ctx.moveTo(wx1, laneY);
              ctx.lineTo(wx2, laneY - 10);
              ctx.stroke();
            }

            // Arco Crescente Gigante de "A Lâmina do Inverno" varrendo toda a mesa inimiga
            const startAng = Math.PI * 1.12;
            const endAng = startAng + Math.PI * 0.76 * ease3;
            ctx.strokeStyle = '#0ea5e9';
            ctx.lineWidth = 22 * (1 - p3 * 0.45);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.arc(frontCenterX, avgEnemyY + sweepRadius * 0.68, sweepRadius, startAng, endAng);
            ctx.stroke();

            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 8 * (1 - p3 * 0.35);
            ctx.beginPath();
            ctx.arc(frontCenterX, avgEnemyY + sweepRadius * 0.68, sweepRadius, startAng, endAng);
            ctx.stroke();

            // Ponta brilhante da lâmina percorrendo o arco
            if (p3 < 0.96) {
              const tipX = frontCenterX + Math.cos(endAng) * sweepRadius;
              const tipY = avgEnemyY + sweepRadius * 0.68 + Math.sin(endAng) * sweepRadius;
              ctx.fillStyle = '#ffffff';
              ctx.shadowColor = '#a5f3fc';
              ctx.shadowBlur = 38;
              ctx.beginPath();
              ctx.arc(tipX, tipY, 16, 0, Math.PI * 2);
              ctx.fill();
            }

            // Impacto sequencial em CADA unidade inimiga: pilares de gelo irrompendo + corte em X + estilhaços
            allTargets.forEach((tg, idx) => {
              const delay = idx * 0.05;
              const tp = Math.max(0, Math.min(1, (p - 0.46 - delay) / 0.32));
              if (tp <= 0) return;

              // Pilares/estacas de gelo subindo embaixo da carta inimiga
              const spikeH = Math.sin(Math.min(1, tp * 1.1) * Math.PI * 0.7) * 58;
              for (let sp = -1; sp <= 1; sp++) {
                const sx = tg.x + sp * 22;
                const sh = spikeH * (sp === 0 ? 1.15 : 0.78);
                ctx.fillStyle = sp === 0 ? 'rgba(224, 242, 254, 0.85)' : 'rgba(56, 189, 248, 0.7)';
                ctx.strokeStyle = '#a5f3fc';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(sx - 10, tg.y + 38);
                ctx.lineTo(sx, tg.y + 38 - sh);
                ctx.lineTo(sx + 10, tg.y + 38);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
              }

              // Anel de impacto gélido
              ctx.strokeStyle = '#67e8f9';
              ctx.lineWidth = 3.5 * (1 - tp * 0.5);
              ctx.beginPath();
              ctx.arc(tg.x, tg.y, 16 + tp * 54, 0, Math.PI * 2);
              ctx.stroke();

              // Corte em X gélido sobre cada inimigo atingido
              const slashScale = Math.min(1, tp * 1.8);
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 6.5;
              ctx.beginPath();
              ctx.moveTo(tg.x - 42, tg.y + 32);
              ctx.lineTo(tg.x - 42 + 84 * slashScale, tg.y + 32 - 64 * slashScale);
              ctx.stroke();

              ctx.strokeStyle = '#22d3ee';
              ctx.lineWidth = 5;
              ctx.beginPath();
              ctx.moveTo(tg.x - 38, tg.y - 32);
              ctx.lineTo(tg.x - 38 + 76 * slashScale, tg.y - 32 + 64 * slashScale);
              ctx.stroke();
            });
            ctx.restore();
          }

          ctx.restore();
          drawBadge(defPt.x, defPt.y - 96, vfx.label || '⚔️❄️ NEVASCA SOBERANA DE BONETRUS LVL 2!', '#38bdf8', '#ecfeff', masterAlpha);
          break;
        }

        // 17. BONETRUS + A LÂMINA DO INVERNO: Acoplamento no fim da rodada (~1.95s)
        case 'bonetrus_lamina_attach': {
          const bonPt = src;
          const bladePt = secSrc;
          const mergeT = Math.min(1, p / 0.68);
          const ease = 1 - Math.pow(1 - mergeT, 3);
          const bx = bladePt.x + (bonPt.x - bladePt.x) * ease;
          const by = bladePt.y + (bonPt.y - bladePt.y) * ease - Math.sin(mergeT * Math.PI) * 70;

          ctx.save();
          ctx.globalAlpha = masterAlpha;
          ctx.shadowColor = '#38bdf8';
          ctx.shadowBlur = 28;

          // Desenha a Lâmina do Inverno girando até Bonetrus
          if (p < 0.78) {
            ctx.save();
            ctx.translate(bx, by);
            ctx.rotate(ease * Math.PI * 3);
            ctx.fillStyle = '#e0f2fe';
            ctx.strokeStyle = '#0284c7';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(0, -54);
            ctx.lineTo(14, 16);
            ctx.lineTo(0, 48);
            ctx.lineTo(-14, 16);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }

          // Ascensão glacial ao acoplar
          if (p >= 0.65) {
            const burst = (p - 0.65) / 0.35;
            ctx.strokeStyle = '#a5f3fc';
            ctx.lineWidth = 6 * (1 - burst);
            ctx.beginPath();
            ctx.arc(bonPt.x, bonPt.y, 35 + burst * 140, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.restore();
          drawBadge(bonPt.x, bonPt.y - 96, vfx.label || '⚔️❄️ A LÂMINA DO INVERNO ACOPLOU! BONETRUS LVL 2!', '#38bdf8', '#e0f2fe', masterAlpha);
          break;
        }

        // 18. FINN & MIPO (MODERNIZADOS): Núcleo arcano / feérico voando até a barra de vida e expandindo novo segmento
        case 'finn_hp_boost':
        case 'mipo_purple_hp': {
          const isMipo = vfx.type === 'mipo_purple_hp';
          const mainCol = isMipo ? '#c084fc' : '#34d399';
          const secCol = isMipo ? '#e879f9' : '#f472b6';
          const hpPt = primaryTarget;
          const travel = Math.min(1, p / 0.62);
          const ease = 1 - Math.pow(1 - travel, 2.8);
          const ox = src.x + (hpPt.x - src.x) * ease;
          const oy = src.y + (hpPt.y - src.y) * ease - Math.sin(travel * Math.PI) * 74;
          const bloom = Math.max(0, (p - 0.56) / 0.44);

          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // Rastro etéreo curvo ligando a carta ao cristal de vida
          for (let s = 1; s <= 12; s++) {
            const st = Math.max(0, travel - s * 0.045);
            const se = 1 - Math.pow(1 - st, 2.8);
            const sx = src.x + (hpPt.x - src.x) * se;
            const sy = src.y + (hpPt.y - src.y) * se - Math.sin(st * Math.PI) * 74;
            ctx.fillStyle = s % 2 === 0 ? mainCol : secCol;
            ctx.globalAlpha = (1 - s / 13) * (1 - bloom * 0.7) * 0.85 * masterAlpha;
            ctx.beginPath();
            ctx.arc(sx, sy, Math.max(2, 8.5 * (1 - s / 13)), 0, Math.PI * 2);
            ctx.fill();
          }

          // Orbe cristalina em voo
          if (bloom < 0.55) {
            const sc = 1 - bloom / 0.55;
            ctx.globalAlpha = masterAlpha * sc;
            const oGrad = ctx.createRadialGradient(ox, oy, 2, ox, oy, 24 * sc);
            oGrad.addColorStop(0, '#ffffff');
            oGrad.addColorStop(0.35, mainCol);
            oGrad.addColorStop(0.75, secCol);
            oGrad.addColorStop(1, 'transparent');
            ctx.fillStyle = oGrad;
            ctx.shadowColor = mainCol;
            ctx.shadowBlur = 26;
            ctx.beginPath();
            ctx.arc(ox, oy, 24 * sc, 0, Math.PI * 2);
            ctx.fill();

            // Losango de cristal girando no núcleo
            ctx.save();
            ctx.translate(ox, oy);
            ctx.rotate(sec * 6);
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.moveTo(0, -9 * sc);
            ctx.lineTo(7 * sc, 0);
            ctx.lineTo(0, 9 * sc);
            ctx.lineTo(-7 * sc, 0);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }

          // Expansão cristalina na barra de vida ao receber o ponto extra
          if (bloom > 0) {
            const easeB = 1 - Math.pow(1 - bloom, 3);
            ctx.globalAlpha = (1 - bloom) * masterAlpha;
            const burstG = ctx.createRadialGradient(hpPt.x, hpPt.y, 4, hpPt.x, hpPt.y, 68 * easeB);
            burstG.addColorStop(0, '#ffffff');
            burstG.addColorStop(0.4, mainCol);
            burstG.addColorStop(0.8, secCol);
            burstG.addColorStop(1, 'transparent');
            ctx.fillStyle = burstG;
            ctx.beginPath();
            ctx.arc(hpPt.x, hpPt.y, 68 * easeB, 0, Math.PI * 2);
            ctx.fill();

            for (let r = 0; r < 2; r++) {
              ctx.strokeStyle = r === 0 ? mainCol : secCol;
              ctx.lineWidth = (r === 0 ? 4 : 2.5) * (1 - bloom * 0.6);
              ctx.beginPath();
              ctx.arc(hpPt.x, hpPt.y, 14 + easeB * (46 + r * 20), 0, Math.PI * 2);
              ctx.stroke();
            }

            for (let pt = 0; pt < 10; pt++) {
              const a = (pt / 10) * Math.PI * 2 + sec * 2.5;
              const d = 14 + easeB * 52;
              ctx.fillStyle = pt % 2 === 0 ? '#ffffff' : secCol;
              ctx.beginPath();
              ctx.arc(hpPt.x + Math.cos(a) * d, hpPt.y + Math.sin(a) * d, 3.2 * (1 - bloom * 0.4), 0, Math.PI * 2);
              ctx.fill();
            }
          }

          ctx.restore();
          drawBadge(
            hpPt.x,
            hpPt.y - 42,
            vfx.label || (isMipo ? '💜 +1 VIDA MÁX E ATUAL (MIPO)' : '🧚💚 +1 VIDA MÁX E ATUAL (FINN)'),
            mainCol,
            '#ffffff',
            masterAlpha
          );
          break;
        }

        // 19. KYN / BIMO: Impacto pesado BONK!
        case 'kyn_bonk': {
          const tx = primaryTarget.x;
          const ty = primaryTarget.y;
          const slam = Math.min(1, p / 0.35);
          const bounce = 1 + Math.sin(Math.min(1, (p - 0.35) * 2.5) * Math.PI) * 0.25;
          ctx.save();
          ctx.globalAlpha = masterAlpha;
          ctx.translate(tx, ty - (1 - slam) * 55);
          ctx.scale(bounce, bounce);

          // Estrela de impacto sísmico
          ctx.fillStyle = '#fbbf24';
          ctx.strokeStyle = '#78350f';
          ctx.lineWidth = 4;
          ctx.beginPath();
          for (let i = 0; i < 16; i++) {
            const ang = (i * Math.PI) / 8;
            const r = i % 2 === 0 ? 58 : 30;
            if (i === 0) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
            else ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.font = '900 24px "Cinzel", system-ui, sans-serif';
          ctx.fillStyle = '#1c1917';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('BONK!', 0, 1);
          ctx.restore();
          drawBadge(tx, ty + 78, vfx.label || '🔨 BONK! ATORDOADO 1R', '#fbbf24', '#fef3c7', masterAlpha);
          break;
        }

        // 20. MARA (MODERNIZADA): Pequena orbe elétrica se integrando à unidade escolhida
        case 'mara_potion_power': {
          drawElementalIntegrationOrb({
            coreColor: '#fef08a',
            midColor: '#22d3ee',
            outerColor: '#eab308',
            glowColor: '#38bdf8',
            elementKind: 'electric',
            badgeText: '⚡ +6 PODER (ORBE ELÉTRICA DE MARA)',
            badgeBorder: '#fde047',
            badgeTextCol: '#ecfeff',
          });
          break;
        }

        // 21. TYN (MODERNIZADO): Teleporte relâmpago com rastro de pós-imagem elétrica (Esquiva 40%)
        case 'tyn_lightning_dodge': {
          const cx = src.x;
          const cy = src.y;
          const cardW = (src.w || 110) * 0.86;
          const cardH = (src.h || 152) * 0.86;
          const dir = vfx.ownerSide === 'opponent' ? -1 : 1;

          // Trajetória de teleporte relâmpago: salto rápido para o lado + retorno instantâneo
          const peakShift = Math.sin(Math.min(1, p * 1.15) * Math.PI);
          const leadX = cx + dir * peakShift * 108;
          const leadY = cy - Math.sin(p * Math.PI * 2) * 18;

          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // Clarão de ionização no ponto original (desmaterialização / rematerialização)
          const origFlash = p < 0.25 ? Math.sin((p / 0.25) * Math.PI) : p > 0.72 ? Math.sin(((p - 0.72) / 0.28) * Math.PI) : 0.22;
          const og = ctx.createRadialGradient(cx, cy, 4, cx, cy, 88);
          og.addColorStop(0, `rgba(255, 255, 255, ${0.88 * origFlash})`);
          og.addColorStop(0.45, `rgba(34, 211, 238, ${0.65 * origFlash})`);
          og.addColorStop(0.85, `rgba(250, 204, 21, ${0.28 * origFlash})`);
          og.addColorStop(1, 'transparent');
          ctx.fillStyle = og;
          ctx.beginPath();
          ctx.arc(cx, cy, 88, 0, Math.PI * 2);
          ctx.fill();

          // 4 pós-imagens elétricas escalonadas conectadas por arcos de alta voltagem
          const ghosts = [0.22, 0.48, 0.74, 1.0];
          let prevGx = cx;
          let prevGy = cy;
          ghosts.forEach((frac, i) => {
            const gx = cx + (leadX - cx) * frac;
            const gy = cy + (leadY - cy) * frac + (i % 2 === 0 ? -6 : 6) * peakShift;
            const ghostAlpha = (0.22 + frac * 0.62) * masterAlpha;

            ctx.save();
            ctx.globalAlpha = ghostAlpha;
            const fillG = ctx.createLinearGradient(gx - cardW / 2, gy - cardH / 2, gx + cardW / 2, gy + cardH / 2);
            fillG.addColorStop(0, i === 3 ? 'rgba(254, 240, 138, 0.34)' : 'rgba(34, 211, 238, 0.22)');
            fillG.addColorStop(0.5, 'rgba(56, 189, 248, 0.14)');
            fillG.addColorStop(1, 'rgba(14, 116, 144, 0.28)');
            ctx.fillStyle = fillG;
            ctx.strokeStyle = i === 3 ? '#fef08a' : '#22d3ee';
            ctx.lineWidth = i === 3 ? 3.5 : 2.2;
            ctx.shadowColor = i === 3 ? '#fde047' : '#22d3ee';
            ctx.shadowBlur = i === 3 ? 24 : 16;
            ctx.beginPath();
            ctx.roundRect(gx - cardW / 2, gy - cardH / 2, cardW, cardH, 10);
            ctx.fill();
            ctx.stroke();

            // Linhas de velocidade estática dentro da pós-imagem
            ctx.strokeStyle = 'rgba(224, 242, 254, 0.55)';
            ctx.lineWidth = 1.4;
            for (let sl = -2; sl <= 2; sl++) {
              const sy = gy + sl * 18;
              ctx.beginPath();
              ctx.moveTo(gx - cardW * 0.36, sy);
              ctx.lineTo(gx + cardW * 0.36, sy);
              ctx.stroke();
            }
            ctx.restore();

            // Arco relâmpago conectando cada pós-imagem
            drawBolt(prevGx, prevGy, gx, gy, i % 2 === 0 ? '#22d3ee' : '#fef08a', i === 3 ? 4.2 : 2.8, masterAlpha * 0.9, sec + i * 1.7);
            prevGx = gx;
            prevGy = gy;
          });

          // Descargas elétricas extras + centelhas ao redor do teleporte
          drawBolt(cx - 28 * dir, cy - 36, leadX + 26 * dir, leadY + 24, '#ffffff', 3.2, masterAlpha * 0.92, sec + 4.1);
          drawBolt(cx - 18 * dir, cy + 32, leadX + 14 * dir, leadY - 28, '#fde047', 2.4, masterAlpha * 0.85, sec + 7.3);

          for (let sp = 0; sp < 14; sp++) {
            const ang = (sp / 14) * Math.PI * 2 + sec * 5;
            const dist = 20 + p * 74 + (sp % 3) * 14;
            const bx = (sp % 2 === 0 ? cx : leadX) + Math.cos(ang) * dist;
            const by = (sp % 2 === 0 ? cy : leadY) + Math.sin(ang) * dist * 0.7;
            ctx.fillStyle = sp % 2 === 0 ? '#fef08a' : '#67e8f9';
            ctx.beginPath();
            ctx.arc(bx, by, 2.8 * (1 - p * 0.4), 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
          drawBadge(cx, cy - 92, vfx.label || '⚡💨 TELEPORTE RELÂMPAGO DE TYN · ESQUIVA (40%)!', '#22d3ee', '#fef08a', masterAlpha);
          break;
        }

        // 22. O ATORMENTADOR (ÉPICO MODERNIZADO): Fusão Tripla de Tor + Men + Tador e Nascimento do Titã Tempestuoso (~2.65s)
        case 'atormentador_fusion': {
          const cx = src.x || vw * 0.5;
          const cy = vh * 0.5;
          const gatherP = Math.min(1, p / 0.54);
          const gatherEase = gatherP * gatherP * (3 - 2 * gatherP);
          const birthP = p < 0.52 ? 0 : Math.min(1, (p - 0.52) / 0.48);
          const birthEase = 1 - Math.pow(1 - birthP, 3);

          const origins: Point[] =
            targets.length >= 3
              ? targets.slice(0, 3)
              : [
                  { x: vw * 0.24, y: src.y },
                  { x: vw * 0.5, y: src.y - 24 },
                  { x: vw * 0.76, y: src.y },
                ];

          ctx.save();
          // Tempestade escurecendo a arena durante a fusão
          const stormA = Math.sin(p * Math.PI) * 0.54;
          const stormBg = ctx.createRadialGradient(cx, cy, 32, cx, cy, Math.max(vw, vh) * 0.75);
          stormBg.addColorStop(0, `rgba(14, 116, 144, ${stormA * 0.45})`);
          stormBg.addColorStop(0.5, `rgba(30, 27, 75, ${stormA * 0.85})`);
          stormBg.addColorStop(1, `rgba(2, 6, 23, ${stormA})`);
          ctx.fillStyle = stormBg;
          ctx.fillRect(0, 0, vw, vh);

          ctx.globalAlpha = masterAlpha;

          // FASE 1 (0..0.58): 3 Orbes Elementais (Tor, Men, Tador) girando em espiral convergente com arcos elétricos
          if (p < 0.62) {
            const orbFade = p < 0.52 ? 1 : Math.max(0, 1 - (p - 0.52) / 0.1);
            const swirlAngle = gatherEase * Math.PI * 2.4;
            const orbColors = ['#fde047', '#22d3ee', '#c084fc'];
            const orbPos: Point[] = [];

            origins.forEach((o, i) => {
              const bx = o.x + (cx - o.x) * gatherEase;
              const by = o.y + (cy - o.y) * gatherEase;
              const orbitR = (1 - gatherEase) * 64;
              const ang = swirlAngle + (i * Math.PI * 2) / 3;
              const x = bx + Math.cos(ang) * orbitR;
              const y = by + Math.sin(ang) * orbitR * 0.65;
              orbPos.push({ x, y });

              // Halo e núcleo da peça da fusão
              const og = ctx.createRadialGradient(x, y, 2, x, y, 36);
              og.addColorStop(0, '#ffffff');
              og.addColorStop(0.35, orbColors[i % 3]);
              og.addColorStop(1, 'transparent');
              ctx.globalAlpha = masterAlpha * orbFade;
              ctx.fillStyle = og;
              ctx.beginPath();
              ctx.arc(x, y, 36, 0, Math.PI * 2);
              ctx.fill();

              // Feixe elétrico unindo cada peça ao vórtice central
              drawBolt(x, y, cx, cy, orbColors[i % 3], 4.5, masterAlpha * orbFade, sec * 1.4 + i * 1.3);
            });

            // Triângulo elétrico conectando Tor - Men - Tador
            for (let i = 0; i < orbPos.length; i++) {
              const next = orbPos[(i + 1) % orbPos.length];
              drawBolt(orbPos[i].x, orbPos[i].y, next.x, next.y, '#67e8f9', 3, masterAlpha * orbFade * 0.85, sec + i);
            }

            // Singularidade elétrica se condensando no centro
            const singR = 14 + gatherEase * 52;
            const sg = ctx.createRadialGradient(cx, cy, 4, cx, cy, singR);
            sg.addColorStop(0, '#ffffff');
            sg.addColorStop(0.45, 'rgba(34, 211, 238, 0.85)');
            sg.addColorStop(0.8, 'rgba(250, 204, 21, 0.45)');
            sg.addColorStop(1, 'transparent');
            ctx.globalAlpha = masterAlpha * orbFade;
            ctx.fillStyle = sg;
            ctx.beginPath();
            ctx.arc(cx, cy, singR, 0, Math.PI * 2);
            ctx.fill();
          }

          // FASE 2 (0.52..1.0): Coluna de Raios dos Céus + Detonação Eletromagnética + Mandala do Atormentador
          if (birthP > 0) {
            // Clarão de nascimento
            const flashA = Math.max(0, 1 - birthP * 2.8) * 0.58;
            if (flashA > 0.01) {
              ctx.fillStyle = `rgba(224, 242, 254, ${flashA})`;
              ctx.fillRect(0, 0, vw, vh);
            }

            // Pilar de relâmpago titânico descendo do céu até o ponto de nascimento
            const boltAlpha = masterAlpha * Math.max(0.15, 1 - birthP * 0.72);
            drawBolt(cx, 0, cx, cy, '#ffffff', 16 * (1 - birthP * 0.45), boltAlpha, sec * 2.1);
            drawBolt(cx - 18, 0, cx, cy, '#fde047', 8 * (1 - birthP * 0.4), boltAlpha, sec * 2.1 + 0.9);
            drawBolt(cx + 18, 0, cx, cy, '#22d3ee', 8 * (1 - birthP * 0.4), boltAlpha, sec * 2.1 + 1.8);

            // Mandala elétrica giratória + asas de tempestade
            drawDivineMandala(cx, cy, 78 + birthEase * 48, sec * 4.5, '#fde047', '#22d3ee', masterAlpha * (1 - birthP * 0.35));
            drawWingPair(cx, cy, 210 * birthEase, Math.min(1, birthP * 1.6), '#22d3ee', '#fde047', masterAlpha * (1 - birthP * 0.25));

            // 3 ondas de choque eletromagnéticas concêntricas
            for (let r = 0; r < 3; r++) {
              const rp = Math.max(0, Math.min(1, birthP - r * 0.1));
              ctx.strokeStyle = r === 0 ? '#ffffff' : r === 1 ? '#fde047' : '#22d3ee';
              ctx.lineWidth = Math.max(1.5, (8 - r * 2) * (1 - rp));
              ctx.shadowColor = '#22d3ee';
              ctx.shadowBlur = 26;
              ctx.beginPath();
              ctx.arc(cx, cy, 32 + rp * (240 + r * 70), 0, Math.PI * 2);
              ctx.stroke();
            }

            // Raios radiais disparando da silhueta recém-nascida
            for (let b = 0; b < 8; b++) {
              const ba = (b / 8) * Math.PI * 2 + sec * 1.2;
              const blen = 75 + birthEase * 125;
              drawBolt(
                cx,
                cy,
                cx + Math.cos(ba) * blen,
                cy + Math.sin(ba) * blen,
                b % 2 === 0 ? '#fde047' : '#67e8f9',
                3.2,
                masterAlpha * (1 - birthP * 0.55),
                sec + b * 0.8
              );
            }
          }

          ctx.restore();
          drawBadge(cx, cy - 122, vfx.label || '⚡🌩️ FUSÃO SUPREMA: O ATORMENTADOR DESPERTOU!', '#fde047', '#ecfeff', masterAlpha);
          break;
        }

        // 23. ATORMENTADOR STUN (MODERNIZADO) / KARATY CHAIN (MODERNIZADO)
        case 'atormentador_stun_bolt':
        case 'karaty_chain_lightning': {
          const isKaraty = vfx.type === 'karaty_chain_lightning';
          const isAtorm = vfx.type === 'atormentador_stun_bolt';
          ctx.save();
          ctx.globalAlpha = masterAlpha;

          if (isKaraty || isAtorm) {
            drawDivineMandala(src.x, src.y, 58 + Math.sin(p * Math.PI) * 14, sec * 5.2, '#fde047', '#22d3ee', masterAlpha * 0.85);
          }

          targets.forEach((tg, idx) => {
            const chainDelay = isKaraty ? idx * 0.12 : 0;
            const localP = Math.max(0, Math.min(1, (p - chainDelay) / Math.max(0.35, 1 - chainDelay)));
            if (localP <= 0) return;

            const sx = idx === 0 || !isKaraty ? src.x : targets[idx - 1].x;
            const sy = idx === 0 || !isKaraty ? src.y : targets[idx - 1].y;
            const reach = Math.min(1, localP / 0.34);
            const ex = sx + (tg.x - sx) * reach;
            const ey = sy + (tg.y - sy) * reach;

            drawBolt(sx, sy, ex, ey, '#ffffff', 7.5 * (1 - localP * 0.45), masterAlpha, sec * 1.8 + idx * 0.7);
            drawBolt(sx, sy, ex, ey, '#fde047', 4.6, masterAlpha, sec * 1.5 + idx * 0.9);
            drawBolt(sx, sy, ex, ey, '#22d3ee', 2.8, masterAlpha, sec * 1.9 + idx * 1.3);

            if (localP >= 0.25) {
              const imp = (localP - 0.25) / 0.75;
              const ig = ctx.createRadialGradient(tg.x, tg.y, 4, tg.x, tg.y, 54 + imp * 26);
              ig.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
              ig.addColorStop(0.42, 'rgba(253, 224, 71, 0.65)');
              ig.addColorStop(0.75, 'rgba(34, 211, 238, 0.32)');
              ig.addColorStop(1, 'transparent');
              ctx.fillStyle = ig;
              ctx.beginPath();
              ctx.arc(tg.x, tg.y, 54 + imp * 26, 0, Math.PI * 2);
              ctx.fill();

              ctx.strokeStyle = isAtorm ? '#fde047' : '#38bdf8';
              ctx.lineWidth = Math.max(1.5, 5 * (1 - imp * 0.6));
              ctx.shadowColor = '#22d3ee';
              ctx.shadowBlur = 22;
              ctx.beginPath();
              ctx.arc(tg.x, tg.y, 24 + imp * 56, 0, Math.PI * 2);
              ctx.stroke();

              if (isAtorm) {
                for (let k = 0; k < 2; k++) {
                  ctx.save();
                  ctx.translate(tg.x, tg.y);
                  ctx.rotate(sec * (k === 0 ? 4.5 : -4.5));
                  ctx.strokeStyle = k === 0 ? '#fde047' : '#67e8f9';
                  ctx.lineWidth = 2.6;
                  ctx.beginPath();
                  ctx.ellipse(0, 0, 44, 16, k === 0 ? 0.45 : -0.45, 0, Math.PI * 2);
                  ctx.stroke();
                  ctx.restore();
                }
              }
            }
          });
          ctx.restore();
          drawBadge(
            primaryTarget.x,
            primaryTarget.y - 90,
            vfx.label || (isKaraty ? '⚡🌩️ RELÂMPAGO EM CADEIA DE KARATY!' : '⚡🌩️ DESCARGA DO ATORMENTADOR · ATORDOADO!'),
            '#fde047',
            '#ecfeff',
            masterAlpha
          );
          break;
        }

        // 23B. BARÃO WELL LVL 2 (T5 LENDÁRIO): TEMPESTADE DO BARÃO — NUVENS DE TROVÃO + PILARES DE RELÂMPAGOS CELESTIAIS (~2.05s)
        case 'barao_well_lvl2_bolts': {
          ctx.save();
          // Storm darkening sky canopy
          const stormAlpha = Math.sin(p * Math.PI) * 0.55;
          const skyGrad = ctx.createLinearGradient(0, 0, 0, vh * 0.48);
          skyGrad.addColorStop(0, `rgba(7, 11, 28, ${stormAlpha * 1.15})`);
          skyGrad.addColorStop(0.55, `rgba(15, 23, 42, ${stormAlpha * 0.62})`);
          skyGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
          ctx.fillStyle = skyGrad;
          ctx.fillRect(0, 0, vw, vh * 0.5);

          // Swirling thundercloud cells at top of screen
          for (let c = 0; c < 6; c++) {
            const cx = vw * (0.1 + c * 0.16) + Math.sin(sec * 1.8 + c) * 24;
            const cy = 28 + (c % 2) * 18;
            const cg = ctx.createRadialGradient(cx, cy, 8, cx, cy, 130);
            const flashBoost = Math.max(0, Math.sin(p * Math.PI * 6 + c * 1.7)) * 0.35;
            cg.addColorStop(0, `rgba(186, 230, 253, ${(0.22 + flashBoost) * masterAlpha})`);
            cg.addColorStop(0.5, `rgba(30, 41, 59, ${0.52 * masterAlpha})`);
            cg.addColorStop(1, 'transparent');
            ctx.fillStyle = cg;
            ctx.beginPath();
            ctx.arc(cx, cy, 130, 0, Math.PI * 2);
            ctx.fill();
          }

          // Electric Sovereign Halo on Barão Well himself
          drawDivineMandala(src.x, src.y, 72 + Math.sin(p * Math.PI) * 20, sec * 5.8, '#fde047', '#38bdf8', masterAlpha * 0.92);

          // Staggered cataclysmic sky-to-ground lightning pillars on every target
          targets.forEach((tg, idx) => {
            const delay = idx * 0.14;
            const lp = Math.max(0, Math.min(1, (p - delay) / Math.max(0.42, 1 - delay)));
            if (lp <= 0) return;

            const skyX = tg.x + Math.sin(idx * 2.3) * 44;
            const skyY = 0;
            const strikeP = Math.min(1, lp / 0.22);
            const ex = skyX + (tg.x - skyX) * strikeP;
            const ey = skyY + (tg.y - skyY) * strikeP;

            // Brief blinding lightning flash at impact frame
            if (lp >= 0.18 && lp <= 0.32) {
              const fAlpha = (1 - Math.abs(lp - 0.25) / 0.07) * 0.22;
              ctx.fillStyle = `rgba(224, 242, 254, ${Math.max(0, fAlpha)})`;
              ctx.fillRect(0, 0, vw, vh);
            }

            // Triple-layer plasma lightning bolt + branching side forks
            const boltAlpha = masterAlpha * (lp > 0.65 ? Math.max(0, 1 - (lp - 0.65) / 0.35) : 1);
            drawBolt(skyX, skyY, ex, ey, '#ffffff', 11 * (1 - lp * 0.4), boltAlpha, sec * 2.5 + idx);
            drawBolt(skyX, skyY, ex, ey, '#fde047', 6.5, boltAlpha, sec * 2.1 + idx * 1.4);
            drawBolt(skyX, skyY, ex, ey, '#38bdf8', 3.4, boltAlpha, sec * 2.8 + idx * 1.9);

            // Side forks mid-sky
            if (strikeP > 0.55) {
              const midX = (skyX + tg.x) * 0.5;
              const midY = (skyY + tg.y) * 0.5;
              drawBolt(midX, midY, midX - 75, midY + 90, '#7dd3fc', 2.4, boltAlpha * 0.72, sec * 3.1 + idx);
              drawBolt(midX, midY, midX + 78, midY + 82, '#fef08a', 2.4, boltAlpha * 0.72, sec * 3.5 + idx);
            }

            // Electromagnetic ground crater & rising thunder sparks
            if (lp >= 0.2) {
              const imp = (lp - 0.2) / 0.8;
              const easeImp = 1 - Math.pow(1 - imp, 3);
              const craterG = ctx.createRadialGradient(tg.x, tg.y, 4, tg.x, tg.y, 72 + easeImp * 44);
              craterG.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
              craterG.addColorStop(0.32, 'rgba(253, 224, 71, 0.75)');
              craterG.addColorStop(0.68, 'rgba(14, 165, 233, 0.42)');
              craterG.addColorStop(1, 'transparent');
              ctx.globalAlpha = masterAlpha * (1 - imp * 0.65);
              ctx.fillStyle = craterG;
              ctx.beginPath();
              ctx.arc(tg.x, tg.y, 72 + easeImp * 44, 0, Math.PI * 2);
              ctx.fill();

              // Concentric electric shock rings
              ctx.strokeStyle = '#fde047';
              ctx.lineWidth = Math.max(1.5, 5.5 * (1 - imp * 0.7));
              ctx.shadowColor = '#38bdf8';
              ctx.shadowBlur = 24;
              ctx.beginPath();
              ctx.ellipse(tg.x, tg.y + 12, 30 + easeImp * 78, 14 + easeImp * 34, 0, 0, Math.PI * 2);
              ctx.stroke();

              // Crackling sparks
              for (let k = 0; k < 10; k++) {
                const a = (k / 10) * Math.PI * 2 + sec * 4;
                const distS = 18 + easeImp * 74;
                ctx.fillStyle = k % 2 === 0 ? '#ffffff' : '#fde047';
                ctx.beginPath();
                ctx.arc(tg.x + Math.cos(a) * distS, tg.y + Math.sin(a) * distS * 0.65 - imp * 28, 3.2 * (1 - imp * 0.6), 0, Math.PI * 2);
                ctx.fill();
              }
            }
          });
          ctx.restore();
          drawBadge(
            primaryTarget.x,
            primaryTarget.y - 102,
            vfx.label || '⛈️⚡ TEMPESTADE SOBERANA DO BARÃO WELL LVL 2!',
            '#fde047',
            '#ecfeff',
            masterAlpha
          );
          break;
        }

        // 24. KARLO: Supernova Arcana com Escalonamento Contínuo por Poder + Animação Secreta no Pináculo (100+ Poder: 2s de Acúmulo -> Detonação Cósmica)
        case 'karlo_death_shockwave': {
          const pwr = Math.max(1, vfx.powerValue ?? 12);
          const isSecretApex = pwr >= 100;
          const powerFactor = Math.min(1, Math.max(0, (pwr - 10) / 90));
          const maxR = Math.hypot(vw, vh) * (isSecretApex ? 1.12 : 0.72 + powerFactor * 0.24);

          if (isSecretApex) {
            // =========================================================================
            // PINÁCULO SECRETO DE KARLO (>= 100 PODER):
            // 0ms -> 2000ms: Acúmulo extremo de energia singular em Karlo
            // 2000ms -> 3600ms: Detonação Supernova Cósmica Cataclísmica
            // =========================================================================
            const elapsedMs = p * durationMs;
            const chargeMs = 2000;
            const isCharging = elapsedMs < chargeMs;

            if (isCharging) {
              const cp = Math.min(1, elapsedMs / chargeMs);
              const cpEase = cp * cp;
              const pinchT = cp > 0.91 ? (cp - 0.91) / 0.09 : 0; // Contração final dramática nos últimos 180ms
              const coreJitter = Math.pow(cp, 2.2) * 8;
              const screenTremor = cp > 0.68 ? ((cp - 0.68) / 0.32) * 6 : 0;
              const sx = screenTremor > 0 ? Math.sin(sec * 82) * screenTremor : 0;
              const sy = screenTremor > 0 ? Math.cos(sec * 71) * screenTremor : 0;
              const cx = src.x + Math.sin(sec * 95) * coreJitter;
              const cy = src.y + Math.cos(sec * 87) * coreJitter;

              ctx.save();
              ctx.translate(sx, sy);

              // Eclipse cósmico fechando sobre toda a arena conforme a energia se acumula em Karlo
              const vigAlpha = Math.min(0.84, 0.2 + cp * 0.64);
              const vg = ctx.createRadialGradient(cx, cy, 24, cx, cy, maxR * 0.98);
              vg.addColorStop(0, `rgba(232, 121, 249, ${0.18 + cp * 0.32})`);
              vg.addColorStop(0.32, `rgba(88, 28, 135, ${vigAlpha * 0.68})`);
              vg.addColorStop(0.72, `rgba(18, 4, 38, ${vigAlpha * 0.92})`);
              vg.addColorStop(1, `rgba(4, 1, 14, ${vigAlpha})`);
              ctx.fillStyle = vg;
              ctx.fillRect(-24, -24, vw + 48, vh + 48);

              // 48 correntes espirais de energia arrancadas das bordas da arena e sugadas para Karlo
              ctx.globalAlpha = masterAlpha * (0.45 + cp * 0.55);
              for (let i = 0; i < 48; i++) {
                const seed = (i / 48) * Math.PI * 2;
                const cycle = (cp * (1.8 + (i % 4) * 0.35) + (i % 7) * 0.14) % 1;
                const distOuter = (1 - cycle) * (Math.max(vw, vh) * 0.62) + 26;
                const distInner = Math.max(8, distOuter - (55 + cp * 65));
                const swirl = seed + (1 - cycle) * (2.6 + cp * 3.4);
                const swirl2 = swirl + 0.22;

                ctx.strokeStyle =
                  i % 4 === 0
                    ? '#ffffff'
                    : i % 4 === 1
                    ? '#fde047'
                    : i % 4 === 2
                    ? '#f0abfc'
                    : '#a855f7';
                ctx.lineWidth = (1.6 + cp * 2.6) * (1 - cycle * 0.3);
                ctx.shadowColor = i % 3 === 0 ? '#fde047' : '#d946ef';
                ctx.shadowBlur = 16;
                ctx.beginPath();
                ctx.moveTo(cx + Math.cos(swirl) * distOuter, cy + Math.sin(swirl) * distOuter);
                ctx.lineTo(cx + Math.cos(swirl2) * distInner, cy + Math.sin(swirl2) * distInner);
                ctx.stroke();
              }

              // 3 mandalas / anéis de contenção contra-rotativos acelerando ao redor de Karlo
              const ringScale = 1 - pinchT * 0.72;
              drawDivineMandala(
                cx,
                cy,
                (148 - cpEase * 56) * ringScale,
                sec * (2.5 + cp * 8.5),
                '#e879f9',
                '#fde047',
                masterAlpha * (0.5 + cp * 0.5)
              );
              drawDivineMandala(
                cx,
                cy,
                (102 - cpEase * 36) * ringScale,
                -sec * (3.8 + cp * 11),
                '#38bdf8',
                '#ffffff',
                masterAlpha * (0.45 + cp * 0.55)
              );

              // Pulsos gravitacionais rítmicos convergindo a cada 400ms (5 batidas durante os 2s)
              const pulseLocal = (elapsedMs % 400) / 400;
              const pulseR = Math.max(14, (240 - cp * 45) * (1 - pulseLocal));
              ctx.strokeStyle = cp > 0.7 ? '#fef08a' : '#f0abfc';
              ctx.lineWidth = 3.5 + cp * 3;
              ctx.globalAlpha = masterAlpha * Math.sin(pulseLocal * Math.PI) * 0.9;
              ctx.shadowColor = '#e879f9';
              ctx.shadowBlur = 24;
              ctx.beginPath();
              ctx.arc(cx, cy, pulseR, 0, Math.PI * 2);
              ctx.stroke();

              // Raios arcanos de alta voltagem convergindo no núcleo
              const arcCount = Math.floor(4 + cp * 10);
              ctx.globalAlpha = masterAlpha * (0.6 + cp * 0.4);
              for (let a = 0; a < arcCount; a++) {
                const ang = (a / arcCount) * Math.PI * 2 + Math.floor(sec * 18 + a) * 0.73;
                const startR = 95 + (1 - cp * 0.35) * 145;
                let lx = cx + Math.cos(ang) * startR;
                let ly = cy + Math.sin(ang) * startR;
                ctx.strokeStyle = a % 2 === 0 ? '#ffffff' : cp > 0.65 ? '#fde047' : '#e879f9';
                ctx.lineWidth = 2 + cp * 2.2;
                ctx.shadowColor = '#d946ef';
                ctx.shadowBlur = 18;
                ctx.beginPath();
                ctx.moveTo(lx, ly);
                for (let seg = 1; seg <= 4; seg++) {
                  const st = seg / 4;
                  const jitter = (1 - st) * 22 * Math.sin(sec * 42 + a * 3 + seg * 5);
                  const tx = lx + (cx - lx) * st + Math.cos(ang + Math.PI / 2) * jitter;
                  const ty = ly + (cy - ly) * st + Math.sin(ang + Math.PI / 2) * jitter;
                  ctx.lineTo(tx, ty);
                }
                ctx.lineTo(cx, cy);
                ctx.stroke();
              }

              // Esfera de singularidade incandescentemente crescente em Karlo (comprime bruscamente antes dos 2.0s)
              const orbR = (18 + cp * 54) * (1 - pinchT * 0.62);
              const orbG = ctx.createRadialGradient(cx, cy, 2, cx, cy, orbR * 2.3);
              orbG.addColorStop(0, '#ffffff');
              orbG.addColorStop(0.28, cp > 0.65 ? '#fef08a' : '#f5d0fe');
              orbG.addColorStop(0.58, 'rgba(217, 70, 239, 0.85)');
              orbG.addColorStop(0.82, 'rgba(126, 34, 206, 0.35)');
              orbG.addColorStop(1, 'transparent');
              ctx.globalAlpha = masterAlpha;
              ctx.fillStyle = orbG;
              ctx.beginPath();
              ctx.arc(cx, cy, orbR * 2.3, 0, Math.PI * 2);
              ctx.fill();

              ctx.restore();

              const remainingSec = Math.max(0.1, (chargeMs - elapsedMs) / 1000).toFixed(1);
              drawBadge(
                src.x,
                src.y - 108,
                `🌌⚡ KARLO · ACUMULANDO SINGULARIDADE (${pwr} PODER · ${remainingSec}s)`,
                '#fde047',
                '#fae8ff',
                masterAlpha
              );
              break;
            }

            // DETONAÇÃO CÓSMICA (2000ms -> 3600ms)
            const detP = Math.min(1, (elapsedMs - chargeMs) / (durationMs - chargeMs));
            const detEase = 1 - Math.pow(1 - detP, 3.0);
            const detFade = 1 - Math.pow(detP, 1.85);
            const quake = detP < 0.62 ? Math.pow(1 - detP / 0.62, 1.4) * 20 : 0;
            const shakeX = quake > 0 ? Math.sin(sec * 94) * quake : 0;
            const shakeY = quake > 0 ? Math.cos(sec * 82) * quake : 0;

            ctx.save();
            ctx.translate(shakeX, shakeY);

            // Clarão cósmico branco-dourado-magenta na ignição (detP < 0.36)
            if (detP < 0.38) {
              const fp = detP / 0.38;
              const flashA = Math.sin(Math.min(1, fp * 1.1) * Math.PI);
              const bloom = ctx.createRadialGradient(src.x, src.y, 12, src.x, src.y, maxR * 1.15);
              bloom.addColorStop(0, `rgba(255, 255, 255, ${Math.min(0.95, flashA * 1.05)})`);
              bloom.addColorStop(0.24, `rgba(254, 240, 138, ${flashA * 0.72})`);
              bloom.addColorStop(0.55, `rgba(217, 70, 239, ${flashA * 0.44})`);
              bloom.addColorStop(0.85, `rgba(88, 28, 135, ${flashA * 0.24})`);
              bloom.addColorStop(1, 'transparent');
              ctx.fillStyle = bloom;
              ctx.fillRect(-24, -24, vw + 48, vh + 48);

              // Estrela Supernova Celestial-Arcana de 16 pontas rasgando toda a tela
              ctx.save();
              ctx.translate(src.x, src.y);
              ctx.rotate(detP * 0.7);
              ctx.globalAlpha = masterAlpha * flashA;
              ctx.shadowColor = '#fde047';
              ctx.shadowBlur = 42;
              for (let s = 0; s < 16; s++) {
                const ang = (s * Math.PI) / 8;
                const isMajor = s % 2 === 0;
                const len = (isMajor ? maxR * 0.62 : maxR * 0.34) * (0.35 + flashA * 0.75);
                ctx.fillStyle = isMajor ? '#ffffff' : '#fef08a';
                ctx.save();
                ctx.rotate(ang);
                ctx.beginPath();
                ctx.moveTo(0, isMajor ? -13 : -7);
                ctx.lineTo(len, 0);
                ctx.lineTo(0, isMajor ? 13 : 7);
                ctx.lineTo(-22, 0);
                ctx.closePath();
                ctx.fill();
                ctx.restore();
              }
              ctx.restore();
            }

            // Parede volumétrica de plasma cósmico + 6 anéis de onda de choque escalonados
            const shockR = 24 + detEase * maxR;
            ctx.save();
            ctx.globalAlpha = masterAlpha * detFade;
            const plasmaG = ctx.createRadialGradient(
              src.x,
              src.y,
              Math.max(6, shockR - 140),
              src.x,
              src.y,
              shockR + 24
            );
            plasmaG.addColorStop(0, 'rgba(76, 29, 149, 0)');
            plasmaG.addColorStop(0.45, 'rgba(147, 51, 234, 0.42)');
            plasmaG.addColorStop(0.75, 'rgba(232, 121, 249, 0.78)');
            plasmaG.addColorStop(0.9, 'rgba(254, 240, 138, 0.92)');
            plasmaG.addColorStop(0.97, 'rgba(255, 255, 255, 0.98)');
            plasmaG.addColorStop(1, 'transparent');
            ctx.fillStyle = plasmaG;
            ctx.beginPath();
            ctx.arc(src.x, src.y, shockR + 24, 0, Math.PI * 2);
            ctx.fill();

            const apexRings = [
              { offset: 0.0, color: '#ffffff', glow: '#fde047', width: 12 },
              { offset: 0.05, color: '#fef08a', glow: '#f59e0b', width: 9 },
              { offset: 0.11, color: '#f0abfc', glow: '#e879f9', width: 7.5 },
              { offset: 0.17, color: '#a855f7', glow: '#9333ea', width: 6 },
              { offset: 0.24, color: '#38bdf8', glow: '#0ea5e9', width: 4.5 },
              { offset: 0.31, color: '#c084fc', glow: '#7e22ce', width: 3.5 },
            ];
            apexRings.forEach((spec) => {
              const rp = Math.max(0, Math.min(1, detP - spec.offset));
              if (rp <= 0) return;
              const rr = 22 + (1 - Math.pow(1 - rp, 2.7)) * maxR;
              ctx.strokeStyle = spec.color;
              ctx.lineWidth = Math.max(1.5, spec.width * (1 - rp * 0.65));
              ctx.shadowColor = spec.glow;
              ctx.shadowBlur = 34;
              ctx.beginPath();
              ctx.arc(src.x, src.y, rr, 0, Math.PI * 2);
              ctx.stroke();
            });

            // 64 cometas cristalinos arcanos rasgando a tela inteira
            for (let k = 0; k < 64; k++) {
              const ang = (k / 64) * Math.PI * 2 + (k % 7) * 0.06;
              const speedMult = 0.52 + (k % 5) * 0.15;
              const d = shockR * speedMult;
              const px = src.x + Math.cos(ang) * d;
              const py = src.y + Math.sin(ang) * d;
              const tailLen = 58 * (1 - detP * 0.45);
              const tx = src.x + Math.cos(ang) * Math.max(0, d - tailLen);
              const ty = src.y + Math.sin(ang) * Math.max(0, d - tailLen);

              ctx.strokeStyle =
                k % 4 === 0
                  ? 'rgba(255, 255, 255, 0.95)'
                  : k % 4 === 1
                  ? 'rgba(254, 240, 138, 0.9)'
                  : k % 4 === 2
                  ? 'rgba(240, 171, 252, 0.88)'
                  : 'rgba(56, 189, 248, 0.8)';
              ctx.lineWidth = 2.6 + (k % 3) * 1.1;
              ctx.beginPath();
              ctx.moveTo(tx, ty);
              ctx.lineTo(px, py);
              ctx.stroke();

              ctx.fillStyle = k % 2 === 0 ? '#ffffff' : '#fef08a';
              ctx.beginPath();
              ctx.arc(px, py, 3.6 + (k % 3) * 1.6, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();

            // Pilares de aniquilação + múltiplas explosões sincronizadas em cada inimigo atingido
            targets.forEach((tg) => {
              const distToTg = Math.hypot(tg.x - src.x, tg.y - src.y);
              if (shockR >= distToTg * 0.85) {
                const hitP = Math.min(1, (shockR - distToTg * 0.85) / (maxR * 0.48));
                const hitFade = 1 - Math.pow(hitP, 1.7);
                ctx.save();
                ctx.globalAlpha = masterAlpha * hitFade;

                // Pilar vertical de plasma arcano sobre o inimigo
                const colW = 36 * (1 - hitP * 0.45);
                const colG = ctx.createLinearGradient(tg.x - colW, tg.y, tg.x + colW, tg.y);
                colG.addColorStop(0, 'transparent');
                colG.addColorStop(0.25, 'rgba(217, 70, 239, 0.72)');
                colG.addColorStop(0.5, 'rgba(255, 255, 255, 0.95)');
                colG.addColorStop(0.75, 'rgba(254, 240, 138, 0.78)');
                colG.addColorStop(1, 'transparent');
                ctx.fillStyle = colG;
                ctx.fillRect(tg.x - colW, tg.y - 160, colW * 2, 260);

                // Esfera de impacto + duplo anel expansivo
                const expR = 32 + hitP * 86;
                const eg = ctx.createRadialGradient(tg.x, tg.y, 4, tg.x, tg.y, expR);
                eg.addColorStop(0, '#ffffff');
                eg.addColorStop(0.35, 'rgba(254, 240, 138, 0.85)');
                eg.addColorStop(0.68, 'rgba(217, 70, 239, 0.68)');
                eg.addColorStop(1, 'transparent');
                ctx.fillStyle = eg;
                ctx.beginPath();
                ctx.arc(tg.x, tg.y, expR, 0, Math.PI * 2);
                ctx.fill();

                ctx.strokeStyle = '#fef08a';
                ctx.lineWidth = 4.5 * (1 - hitP * 0.6);
                ctx.beginPath();
                ctx.arc(tg.x, tg.y, 24 + hitP * 76, 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
              }
            });

            // Cratera de singularidade cósmica residual no epicentro
            drawDivineMandala(
              src.x,
              src.y,
              76 + detP * 52,
              sec * 2.2,
              '#fde047',
              '#d946ef',
              masterAlpha * detFade * 0.78
            );

            ctx.restore();
            drawBadge(
              src.x,
              src.y - 108,
              vfx.label || `🌌💥 PINÁCULO SECRETO DE KARLO · SINGULARIDADE (-${pwr} DANO)!`,
              '#fde047',
              '#ffffff',
              masterAlpha
            );
            break;
          }

          // =========================================================================
          // ESCALONAMENTO CONTÍNUO POR PODER (< 100 PODER):
          // Cada ponto de Poder amplia duração de carga, tremor, filamentos, anéis e impacto
          // =========================================================================
          const implodeEnd = 0.28 + powerFactor * 0.14; // 0.28 -> 0.42
          const flashEnd = Math.min(0.64, implodeEnd + 0.20 + powerFactor * 0.04);
          const maxTremor = 3.5 + powerFactor * 9.5;
          const tremor =
            p >= implodeEnd - 0.03 && p <= implodeEnd + 0.34
              ? (1 - Math.max(0, (p - implodeEnd) / 0.34)) * maxTremor
              : p < implodeEnd && powerFactor > 0.35
              ? (p / implodeEnd) * powerFactor * 3.2
              : 0;
          const shakeX = tremor > 0 ? Math.sin(sec * 78) * tremor : 0;
          const shakeY = tremor > 0 ? Math.cos(sec * 64) * tremor : 0;

          ctx.save();
          ctx.translate(shakeX, shakeY);

          // Vinheta gravitacional violeta escura escalonada pelo Poder
          const maxVig = 0.36 + powerFactor * 0.36;
          const vigStrength =
            p < implodeEnd
              ? (p / implodeEnd) * maxVig
              : Math.max(0, maxVig * (1 - (p - implodeEnd) / 0.56));
          if (vigStrength > 0.01) {
            const vg = ctx.createRadialGradient(src.x, src.y, 26, src.x, src.y, maxR * 1.05);
            vg.addColorStop(0, `rgba(168, 85, 247, ${0.12 + powerFactor * 0.16})`);
            vg.addColorStop(0.55, `rgba(59, 7, 100, ${vigStrength * 0.62})`);
            vg.addColorStop(1, `rgba(15, 5, 28, ${vigStrength})`);
            ctx.fillStyle = vg;
            ctx.fillRect(-18, -18, vw + 36, vh + 36);
          }

          ctx.globalAlpha = masterAlpha;

          // FASE 1 (0.00 -> implodeEnd): Implosão Gravitacional Violeta (cresce com Poder)
          if (p < implodeEnd + 0.02) {
            const imp = Math.min(1, p / implodeEnd);
            const impEase = imp * imp;
            const startRingR = 118 + powerFactor * 88;
            const ringR = startRingR * (1 - impEase * 0.86);

            // Anéis de contração gravitacional
            ctx.strokeStyle = powerFactor > 0.6 ? '#fde047' : '#c084fc';
            ctx.lineWidth = 3.2 + powerFactor * 2.2;
            ctx.shadowColor = '#a855f7';
            ctx.shadowBlur = 22 + powerFactor * 14;
            ctx.beginPath();
            ctx.arc(src.x, src.y, Math.max(12, ringR), 0, Math.PI * 2);
            ctx.stroke();

            ctx.strokeStyle = '#f0abfc';
            ctx.lineWidth = 2 + powerFactor * 1.4;
            ctx.beginPath();
            ctx.arc(src.x, src.y, Math.max(8, ringR * 0.64), 0, Math.PI * 2);
            ctx.stroke();

            // Mandala rúnica de contenção extra a partir de ~35+ Poder
            if (powerFactor > 0.28) {
              drawDivineMandala(
                src.x,
                src.y,
                Math.max(24, ringR * 0.85),
                sec * (2.5 + powerFactor * 4.5),
                powerFactor > 0.65 ? '#fde047' : '#e879f9',
                '#a855f7',
                masterAlpha * Math.min(1, (powerFactor - 0.28) * 1.8) * (0.4 + imp * 0.6)
              );
            }

            // Filamentos arcanos espirais sugados para o centro (12 -> 40)
            const filamentCount = Math.round(12 + powerFactor * 28);
            for (let i = 0; i < filamentCount; i++) {
              const baseAng = (i / filamentCount) * Math.PI * 2 + imp * (1.2 + powerFactor * 1.4);
              const outerD = (startRingR + 24 - impEase * (startRingR - 10)) * (0.85 + (i % 3) * 0.12);
              const innerD = Math.max(6, outerD - (40 + powerFactor * 26) * (1 - impEase * 0.45));
              ctx.strokeStyle =
                powerFactor > 0.65 && i % 3 === 0
                  ? '#fef08a'
                  : i % 2 === 0
                  ? '#e879f9'
                  : '#a855f7';
              ctx.lineWidth = 2.2 + powerFactor * 1.3;
              ctx.beginPath();
              ctx.moveTo(src.x + Math.cos(baseAng) * outerD, src.y + Math.sin(baseAng) * outerD);
              ctx.lineTo(src.x + Math.cos(baseAng + 0.18) * innerD, src.y + Math.sin(baseAng + 0.18) * innerD);
              ctx.stroke();
            }

            // Núcleo denso comprimindo (cresce com o Poder)
            const coreR = (11 + powerFactor * 14) + Math.sin(imp * Math.PI) * (15 + powerFactor * 16);
            const coreG = ctx.createRadialGradient(src.x, src.y, 2, src.x, src.y, coreR * 2.2);
            coreG.addColorStop(0, '#ffffff');
            coreG.addColorStop(0.4, powerFactor > 0.6 ? '#fef08a' : '#f0abfc');
            coreG.addColorStop(0.75, 'rgba(168, 85, 247, 0.55)');
            coreG.addColorStop(1, 'transparent');
            ctx.fillStyle = coreG;
            ctx.beginPath();
            ctx.arc(src.x, src.y, coreR * 2.2, 0, Math.PI * 2);
            ctx.fill();
          }

          // FASE 2 (implodeEnd -> flashEnd): Clarão de Singularidade & Estrela Supernova (6 -> 12 pontas)
          if (p >= implodeEnd - 0.03 && p <= flashEnd) {
            const fp = (p - (implodeEnd - 0.03)) / (flashEnd - (implodeEnd - 0.03));
            const flashAlpha = Math.sin(fp * Math.PI);
            const bloom = ctx.createRadialGradient(src.x, src.y, 10, src.x, src.y, maxR * (0.76 + powerFactor * 0.22));
            bloom.addColorStop(0, `rgba(255, 255, 255, ${flashAlpha * (0.62 + powerFactor * 0.28)})`);
            bloom.addColorStop(
              0.28,
              powerFactor > 0.6
                ? `rgba(254, 240, 138, ${flashAlpha * 0.54})`
                : `rgba(232, 121, 249, ${flashAlpha * (0.38 + powerFactor * 0.2)})`
            );
            bloom.addColorStop(0.7, `rgba(147, 51, 234, ${flashAlpha * (0.14 + powerFactor * 0.14)})`);
            bloom.addColorStop(1, 'transparent');
            ctx.fillStyle = bloom;
            ctx.fillRect(-18, -18, vw + 36, vh + 36);

            const spikeCount = pwr >= 60 ? 12 : pwr >= 25 ? 8 : 6;
            const spikeScale = 0.85 + powerFactor * 0.95;
            ctx.save();
            ctx.translate(src.x, src.y);
            ctx.rotate(fp * 0.48);
            ctx.globalAlpha = masterAlpha * flashAlpha;
            ctx.fillStyle = '#ffffff';
            ctx.shadowColor = powerFactor > 0.6 ? '#fde047' : '#f0abfc';
            ctx.shadowBlur = 28 + powerFactor * 16;
            for (let s = 0; s < spikeCount; s++) {
              const ang = (s * Math.PI * 2) / spikeCount;
              const len = (s % 2 === 0 ? 142 : 82) * spikeScale * (0.4 + flashAlpha * 0.8);
              ctx.save();
              ctx.rotate(ang);
              ctx.beginPath();
              ctx.moveTo(0, -(6 + powerFactor * 4));
              ctx.lineTo(len, 0);
              ctx.lineTo(0, 6 + powerFactor * 4);
              ctx.lineTo(-14, 0);
              ctx.closePath();
              ctx.fill();
              ctx.restore();
            }
            ctx.restore();
          }

          // FASE 3 (implodeEnd -> 0.96): Onda de Choque Multi-Anel + Fragmentos Cristalinos + Detonações nos Alvos
          if (p >= implodeEnd) {
            const wp = Math.min(1, (p - implodeEnd) / Math.max(0.25, 0.96 - implodeEnd));
            const wEase = 1 - Math.pow(1 - wp, 2.7);
            const shockR = 18 + wEase * maxR;
            const shockFade = 1 - Math.pow(wp, 1.9);

            ctx.save();
            ctx.globalAlpha = masterAlpha * shockFade;

            const plasmaThickness = 72 + powerFactor * 52;
            const plasmaG = ctx.createRadialGradient(
              src.x,
              src.y,
              Math.max(4, shockR - plasmaThickness),
              src.x,
              src.y,
              shockR + 18
            );
            plasmaG.addColorStop(0, 'rgba(126, 34, 206, 0)');
            plasmaG.addColorStop(0.52, `rgba(168, 85, 247, ${0.32 + powerFactor * 0.18})`);
            plasmaG.addColorStop(
              0.84,
              powerFactor > 0.65 ? 'rgba(254, 240, 138, 0.78)' : 'rgba(232, 121, 249, 0.72)'
            );
            plasmaG.addColorStop(0.96, 'rgba(255, 255, 255, 0.92)');
            plasmaG.addColorStop(1, 'rgba(255, 255, 255, 0)');
            ctx.fillStyle = plasmaG;
            ctx.beginPath();
            ctx.arc(src.x, src.y, shockR + 18, 0, Math.PI * 2);
            ctx.fill();

            const allRings = [
              { offset: 0, color: '#ffffff', glow: '#e879f9', width: 6.5 + powerFactor * 4 },
              { offset: 0.07, color: '#d946ef', glow: '#a855f7', width: 5 + powerFactor * 3 },
              { offset: 0.14, color: '#7c3aed', glow: '#6d28d9', width: 3.5 + powerFactor * 2.2 },
              { offset: 0.21, color: '#fde047', glow: '#f59e0b', width: 4.2 + powerFactor * 2 },
              { offset: 0.28, color: '#38bdf8', glow: '#0ea5e9', width: 3.2 + powerFactor * 1.5 },
            ];
            const ringCount = pwr >= 80 ? 5 : pwr >= 55 ? 4 : pwr >= 25 ? 3 : 2;
            allRings.slice(0, ringCount).forEach((spec) => {
              const rp = Math.max(0, Math.min(1, wp - spec.offset));
              if (rp <= 0) return;
              const rr = 18 + (1 - Math.pow(1 - rp, 2.6)) * maxR;
              ctx.strokeStyle = spec.color;
              ctx.lineWidth = Math.max(1.4, spec.width * (1 - rp * 0.68));
              ctx.shadowColor = spec.glow;
              ctx.shadowBlur = 24 + powerFactor * 12;
              ctx.beginPath();
              ctx.arc(src.x, src.y, rr, 0, Math.PI * 2);
              ctx.stroke();
            });

            // Fragmentos cristalinos arcanos (16 -> 52)
            const shardCount = Math.round(16 + powerFactor * 36);
            for (let k = 0; k < shardCount; k++) {
              const ang = (k / shardCount) * Math.PI * 2 + (k % 5) * 0.09;
              const speedMult = 0.62 + (k % 4) * 0.13;
              const d = shockR * speedMult;
              const px = src.x + Math.cos(ang) * d;
              const py = src.y + Math.sin(ang) * d;
              const tx = src.x + Math.cos(ang) * Math.max(0, d - (30 + powerFactor * 24) * (1 - wp * 0.5));
              const ty = src.y + Math.sin(ang) * Math.max(0, d - (30 + powerFactor * 24) * (1 - wp * 0.5));

              ctx.strokeStyle =
                powerFactor > 0.65 && k % 3 === 0
                  ? 'rgba(254, 240, 138, 0.9)'
                  : k % 2 === 0
                  ? 'rgba(240, 171, 252, 0.85)'
                  : 'rgba(168, 85, 247, 0.75)';
              ctx.lineWidth = 2.2 + powerFactor * 1.4;
              ctx.beginPath();
              ctx.moveTo(tx, ty);
              ctx.lineTo(px, py);
              ctx.stroke();

              ctx.fillStyle = k % 3 === 0 ? '#ffffff' : powerFactor > 0.65 && k % 3 === 1 ? '#fef08a' : '#f0abfc';
              ctx.beginPath();
              ctx.arc(px, py, 2.8 + powerFactor * 1.6 + (k % 2) * 1.4, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();

            // Detonações sincronizadas em cada unidade inimiga escalonadas pelo Poder
            const impactScale = 0.85 + powerFactor * 0.75;
            targets.forEach((tg) => {
              const distToTg = Math.hypot(tg.x - src.x, tg.y - src.y);
              if (shockR >= distToTg * 0.9) {
                const hitProgress = Math.min(1, (shockR - distToTg * 0.9) / (maxR * 0.42));
                const hitFade = 1 - Math.pow(hitProgress, 1.8);
                ctx.save();
                ctx.globalAlpha = masterAlpha * hitFade;

                const expR = (20 + hitProgress * 54) * impactScale;
                const eg = ctx.createRadialGradient(tg.x, tg.y, 4, tg.x, tg.y, expR);
                eg.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
                eg.addColorStop(
                  0.42,
                  powerFactor > 0.6 ? 'rgba(254, 240, 138, 0.78)' : 'rgba(217, 70, 239, 0.72)'
                );
                eg.addColorStop(1, 'transparent');
                ctx.fillStyle = eg;
                ctx.beginPath();
                ctx.arc(tg.x, tg.y, expR, 0, Math.PI * 2);
                ctx.fill();

                ctx.strokeStyle = powerFactor > 0.6 ? '#fef08a' : '#f5d0fe';
                ctx.lineWidth = (3 + powerFactor * 1.8) * (1 - hitProgress * 0.6);
                ctx.beginPath();
                ctx.arc(tg.x, tg.y, (18 + hitProgress * 46) * impactScale, 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
              }
            });
          }

          // FASE 4: Anel rúnico residual no epicentro de Karlo
          if (p >= implodeEnd + 0.12) {
            const scorchFade = 1 - (p - (implodeEnd + 0.12)) / Math.max(0.15, 1 - (implodeEnd + 0.12));
            drawDivineMandala(
              src.x,
              src.y,
              (52 + powerFactor * 24) + (p - implodeEnd) * 28,
              sec * 1.8,
              powerFactor > 0.6 ? '#fde047' : '#d946ef',
              '#7e22ce',
              masterAlpha * scorchFade * 0.68
            );
          }

          ctx.restore();
          drawBadge(
            src.x,
            src.y - 94,
            vfx.label || `💥🔮 SUPERNOVA ARCANA DE KARLO (-${pwr} DANO)!`,
            powerFactor > 0.6 ? '#fde047' : '#d946ef',
            '#fae8ff',
            masterAlpha
          );
          break;
        }

        // 25. MESMERINO (MODERNIZADO): Espelho arcano octogonal + convergência holográfica 2x Poder + estilhaços carmesins (60% Vida)
        case 'mesmerino_mirror': {
          const tx = primaryTarget.x;
          const ty = primaryTarget.y;
          const cardW = (primaryTarget.w || 110) * 0.88;
          const cardH = (primaryTarget.h || 152) * 0.88;

          // Feixe prismático conectando Mesmerino ao alvo (se não for si mesmo)
          if (Math.hypot(src.x - tx, src.y - ty) > 25) {
            ctx.save();
            ctx.globalAlpha = masterAlpha * 0.85;
            const beamG = ctx.createLinearGradient(src.x, src.y, tx, ty);
            beamG.addColorStop(0, '#c084fc');
            beamG.addColorStop(0.5, '#f0abfc');
            beamG.addColorStop(1, '#e879f9');
            ctx.strokeStyle = beamG;
            ctx.lineWidth = 7 * Math.sin(p * Math.PI);
            ctx.shadowColor = '#d946ef';
            ctx.shadowBlur = 24;
            ctx.beginPath();
            ctx.moveTo(src.x, src.y);
            ctx.lineTo(tx, ty);
            ctx.stroke();
            ctx.restore();
          }

          // Mandala espelhada octogonal por trás do alvo
          drawDivineMandala(tx, ty, 64 + Math.sin(p * Math.PI) * 26, sec * 2.6, '#e879f9', '#38bdf8', masterAlpha * 0.82);

          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // Moldura de espelho cristalino octogonal com brilho especular deslizante
          const mirrorR = 76 * Math.min(1, p / 0.25);
          ctx.save();
          ctx.translate(tx, ty);
          ctx.rotate(Math.sin(p * Math.PI) * 0.14);
          ctx.beginPath();
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
            const rx = Math.cos(a) * mirrorR * 0.85;
            const ry = Math.sin(a) * mirrorR * 1.12;
            if (i === 0) ctx.moveTo(rx, ry);
            else ctx.lineTo(rx, ry);
          }
          ctx.closePath();
          const mGrad = ctx.createLinearGradient(-mirrorR, -mirrorR, mirrorR, mirrorR);
          mGrad.addColorStop(0, 'rgba(192, 132, 252, 0.22)');
          mGrad.addColorStop(0.45, 'rgba(255, 255, 255, 0.32)');
          mGrad.addColorStop(0.55, 'rgba(232, 121, 249, 0.16)');
          mGrad.addColorStop(1, 'rgba(56, 189, 248, 0.25)');
          ctx.fillStyle = mGrad;
          ctx.fill();
          ctx.strokeStyle = '#f5d0fe';
          ctx.lineWidth = 3;
          ctx.shadowColor = '#d946ef';
          ctx.shadowBlur = 22;
          ctx.stroke();
          ctx.restore();

          // Fase 1 (p < 0.62): duplicação holográfica espelhada que abre e se funde violentamente gerando 2x Poder
          const splitPhase = p < 0.62 ? Math.sin((p / 0.62) * Math.PI) : 0;
          const splitDist = splitPhase * 54;
          [-1, 1].forEach((side) => {
            const gx = tx + side * splitDist;
            ctx.save();
            ctx.globalAlpha = masterAlpha * (0.4 + splitPhase * 0.55);
            ctx.strokeStyle = side < 0 ? '#a855f7' : '#f0abfc';
            ctx.fillStyle = side < 0 ? 'rgba(168, 85, 247, 0.18)' : 'rgba(232, 121, 249, 0.18)';
            ctx.lineWidth = 3.2;
            ctx.shadowColor = '#d946ef';
            ctx.shadowBlur = 20;
            ctx.beginPath();
            ctx.roundRect(gx - cardW / 2, ty - cardH / 2, cardW, cardH, 10);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          });

          // Fase 2 (p >= 0.52): convergência 2x PODER + estilhaços rubi de sacrifício (-40% Vida)
          if (p >= 0.52) {
            const convP = (p - 0.52) / 0.48;
            const ringR = 18 + convP * 110;
            ctx.strokeStyle = '#fef08a';
            ctx.lineWidth = Math.max(1.5, 6 * (1 - convP));
            ctx.shadowColor = '#d946ef';
            ctx.shadowBlur = 26;
            ctx.beginPath();
            ctx.arc(tx, ty, ringR, 0, Math.PI * 2);
            ctx.stroke();

            // Estilhaços carmesins de vitalidade drenada
            for (let s = 0; s < 10; s++) {
              const ang = (s / 10) * Math.PI * 2 + 0.4;
              const dist = 16 + convP * 86;
              const sx = tx + Math.cos(ang) * dist;
              const sy = ty + Math.sin(ang) * dist + convP * 22;
              ctx.save();
              ctx.translate(sx, sy);
              ctx.rotate(ang + convP * 3);
              ctx.fillStyle = s % 2 === 0 ? '#fb7185' : '#e879f9';
              ctx.beginPath();
              ctx.moveTo(0, -6);
              ctx.lineTo(4.5, 0);
              ctx.lineTo(0, 6);
              ctx.lineTo(-4.5, 0);
              ctx.closePath();
              ctx.fill();
              ctx.restore();
            }
          }

          ctx.restore();
          drawBadge(tx, ty - 92, vfx.label || '🪞🔮 ESPELHO ARCANO DE MESMERINO · 2x PODER / 60% VIDA', '#e879f9', '#fae8ff', masterAlpha);
          break;
        }

        // 26. RAINHA LIZ (MODERNIZADO) & REI MAURÍCIO: Decreto Real com Coroas Douradas Flutuantes
        case 'rainha_liz_power_decree':
        case 'rei_mauricio_decree': {
          const isLiz = vfx.type === 'rainha_liz_power_decree';
          const col = isLiz ? '#d946ef' : '#fbbf24';
          ctx.save();
          ctx.globalAlpha = masterAlpha;

          if (isLiz) {
            // Onda real majestosa irradiando da Rainha Liz
            drawDivineMandala(src.x, src.y, 70 + Math.sin(p * Math.PI) * 20, sec * 2.8, '#fde047', '#e879f9', masterAlpha * 0.9);
            ctx.strokeStyle = '#e879f9';
            ctx.lineWidth = Math.max(2, 7 * (1 - p * 0.6));
            ctx.shadowColor = '#d946ef';
            ctx.shadowBlur = 26;
            ctx.beginPath();
            ctx.arc(src.x, src.y, 24 + p * 360, 0, Math.PI * 2);
            ctx.stroke();
          }

          targets.forEach((tg, idx) => {
            if (isLiz && Math.hypot(tg.x - src.x, tg.y - src.y) > 16) {
              // Fio real de energia dourada-magenta ligando a Rainha ao súdito
              const beamP = Math.min(1, p / 0.42);
              const bx = src.x + (tg.x - src.x) * beamP;
              const by = src.y + (tg.y - src.y) * beamP;
              const bg = ctx.createLinearGradient(src.x, src.y, bx, by);
              bg.addColorStop(0, '#fde047');
              bg.addColorStop(1, '#e879f9');
              ctx.strokeStyle = bg;
              ctx.lineWidth = 4 * (1 - p * 0.35);
              ctx.shadowColor = '#d946ef';
              ctx.shadowBlur = 18;
              ctx.beginPath();
              ctx.moveTo(src.x, src.y);
              ctx.lineTo(bx, by);
              ctx.stroke();
            }

            // Halo real ao redor da unidade
            const rg = ctx.createRadialGradient(tg.x, tg.y, 8, tg.x, tg.y, 72);
            rg.addColorStop(0, isLiz ? 'rgba(253, 224, 71, 0.55)' : 'rgba(251, 191, 36, 0.55)');
            rg.addColorStop(0.55, isLiz ? 'rgba(217, 70, 239, 0.32)' : 'rgba(245, 158, 11, 0.28)');
            rg.addColorStop(1, 'transparent');
            ctx.fillStyle = rg;
            ctx.beginPath();
            ctx.arc(tg.x, tg.y, 72, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = col;
            ctx.lineWidth = Math.max(1.8, 4.5 * (1 - p * 0.4));
            ctx.shadowColor = col;
            ctx.shadowBlur = 22;
            ctx.beginPath();
            ctx.arc(tg.x, tg.y, 26 + Math.sin(p * Math.PI) * 38, 0, Math.PI * 2);
            ctx.stroke();

            // Coroa real dourada esculpida descendo e flutuando sobre cada unidade agraciada
            const crownDrop = Math.min(1, p / 0.46);
            const bob = Math.sin(sec * 6 + idx) * 4;
            const cyCrown = tg.y - 78 + (1 - crownDrop) * -32 + bob;
            ctx.save();
            ctx.translate(tg.x, cyCrown);
            ctx.fillStyle = '#fde047';
            ctx.strokeStyle = '#b45309';
            ctx.lineWidth = 2;
            ctx.shadowColor = '#fbbf24';
            ctx.shadowBlur = 20;
            ctx.beginPath();
            ctx.moveTo(-22, 10);
            ctx.lineTo(-26, -10);
            ctx.lineTo(-10, -2);
            ctx.lineTo(0, -18);
            ctx.lineTo(10, -2);
            ctx.lineTo(26, -10);
            ctx.lineTo(22, 10);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Gemas da coroa (magenta + esmeralda)
            ctx.fillStyle = '#f0abfc';
            ctx.beginPath();
            ctx.arc(0, 1, 3.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fef9c3';
            ctx.beginPath();
            ctx.arc(-13, 3, 2.2, 0, Math.PI * 2);
            ctx.arc(13, 3, 2.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          });
          ctx.restore();
          drawBadge(
            primaryTarget.x,
            primaryTarget.y - 106,
            vfx.label || (isLiz ? '👑🔮 DECRETO DA RAINHA LIZ (+15 PODER · COROA REAL)' : '🎺👑 DECRETO DO REI MAURÍCIO (CRÍTICO + BRAVURA)'),
            col,
            '#ffffff',
            masterAlpha
          );
          break;
        }

        // 27. LICIA LVL 2: Brilho púrpura atinge todos os aliados (~1.8s épico)
        case 'licia_lvl2_light_wave': {
          ctx.save();
          ctx.globalAlpha = masterAlpha;
          ctx.strokeStyle = '#d946ef';
          ctx.lineWidth = 8 * (1 - p * 0.5);
          ctx.shadowColor = '#a855f7';
          ctx.shadowBlur = 28;
          ctx.beginPath();
          ctx.arc(src.x, src.y, 24 + p * 460, 0, Math.PI * 2);
          ctx.stroke();

          targets.forEach((tg) => {
            ctx.strokeStyle = '#e879f9';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(src.x, src.y);
            ctx.lineTo(tg.x, tg.y);
            ctx.stroke();
            ctx.fillStyle = 'rgba(217, 70, 239, 0.36)';
            ctx.beginPath();
            ctx.arc(tg.x, tg.y, 44, 0, Math.PI * 2);
            ctx.fill();
          });
          ctx.restore();
          drawBadge(src.x, src.y - 96, vfx.label || '🦋✨ ASCENSÃO DE LICIA LVL 2 · LUZ PÚRPURA!', '#e879f9', '#fae8ff', masterAlpha);
          break;
        }

        // 28. TIRYU: Auto-flagelação sombria
        case 'tiryu_self_harm': {
          ctx.save();
          ctx.globalAlpha = masterAlpha;
          ctx.strokeStyle = '#f43f5e';
          ctx.lineWidth = 5;
          ctx.shadowColor = '#be123c';
          ctx.shadowBlur = 20;
          ctx.beginPath();
          ctx.moveTo(src.x - 38, src.y - 44);
          ctx.lineTo(src.x + 38, src.y + 44);
          ctx.moveTo(src.x + 38, src.y - 44);
          ctx.lineTo(src.x - 38, src.y + 44);
          ctx.stroke();
          ctx.restore();
          drawBadge(src.x, src.y - 78, vfx.label || '🩸 AUTO-FLAGELAR DE TIRYU (-5 SAPIÊNCIA)', '#f43f5e', '#ffe4e6', masterAlpha);
          break;
        }

        // 29. ZYK (MODERNIZADO): Feixe Crono-Cósmico + Moeda Púrpura + Ataque Extra na Defesa
        case 'zyk_purple_coin': {
          const coinPt = primaryTarget;
          const beamP = Math.min(1, p / 0.44);
          const bx = src.x + (coinPt.x - src.x) * beamP;
          const by = src.y + (coinPt.y - src.y) * beamP;

          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // Mandala temporal em Zyk
          drawDivineMandala(src.x, src.y, 62, sec * 4.4, '#c084fc', '#fde047', masterAlpha * 0.9);

          // Raio cósmico-temporal conectando Zyk até a Moeda de Papel/Turno
          const lg = ctx.createLinearGradient(src.x, src.y, bx, by);
          lg.addColorStop(0, '#fde047');
          lg.addColorStop(0.5, '#d946ef');
          lg.addColorStop(1, '#a855f7');
          ctx.strokeStyle = lg;
          ctx.lineWidth = Math.max(2.5, 9 * (1 - p * 0.45));
          ctx.lineCap = 'round';
          ctx.shadowColor = '#a855f7';
          ctx.shadowBlur = 24;
          ctx.beginPath();
          ctx.moveTo(src.x, src.y);
          ctx.lineTo(bx, by);
          ctx.stroke();

          // Filamentos elétricos cósmicos
          drawBolt(src.x, src.y, bx, by, '#f0abfc', 3, masterAlpha * 0.9, sec * 1.8);

          // Explosão cronométrica púrpura na moeda
          if (p >= 0.25) {
            const cp = (p - 0.25) / 0.75;
            const halo = ctx.createRadialGradient(coinPt.x, coinPt.y, 6, coinPt.x, coinPt.y, 92);
            halo.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
            halo.addColorStop(0.35, 'rgba(217, 70, 239, 0.65)');
            halo.addColorStop(0.75, 'rgba(147, 51, 234, 0.28)');
            halo.addColorStop(1, 'transparent');
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(coinPt.x, coinPt.y, 92, 0, Math.PI * 2);
            ctx.fill();

            for (let r = 0; r < 3; r++) {
              const rp = Math.max(0, Math.min(1, cp - r * 0.14));
              ctx.strokeStyle = r === 0 ? '#fde047' : r === 1 ? '#e879f9' : '#a855f7';
              ctx.lineWidth = Math.max(1.5, 4.8 * (1 - rp * 0.55));
              ctx.shadowColor = '#9333ea';
              ctx.shadowBlur = 26;
              ctx.beginPath();
              ctx.arc(coinPt.x, coinPt.y, 32 + rp * 88, 0, Math.PI * 2);
              ctx.stroke();
            }

            // 12 runas estelares orbitando a moeda púrpura
            for (let i = 0; i < 12; i++) {
              const a = (i / 12) * Math.PI * 2 + sec * 5.8;
              const rad = 46 + Math.sin(cp * Math.PI) * 20;
              const ox = coinPt.x + Math.cos(a) * rad;
              const oy = coinPt.y + Math.sin(a) * rad;
              ctx.fillStyle = i % 2 === 0 ? '#fef08a' : '#f0abfc';
              ctx.beginPath();
              ctx.arc(ox, oy, 3.8, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          ctx.restore();
          drawBadge(Math.min(vw - 200, Math.max(200, coinPt.x + 120)), coinPt.y, vfx.label || '🪙🟣 ATAQUE EXTRA CÓSMICO DE ZYK!', '#a855f7', '#fef08a', masterAlpha);
          break;
        }

        // 30. LUNARIO SLEEP BEAM / A LUA LVL 2 SLEEP
        case 'lunario_sleep_beam':
        case 'a_lua_lvl2_sleep': {
          const isLua = vfx.type === 'a_lua_lvl2_sleep';
          ctx.save();
          ctx.globalAlpha = masterAlpha;
          targets.forEach((tg) => {
            ctx.strokeStyle = '#818cf8';
            ctx.lineWidth = 5;
            ctx.shadowColor = '#6366f1';
            ctx.shadowBlur = 20;
            ctx.beginPath();
            ctx.moveTo(src.x, src.y);
            ctx.lineTo(tg.x, tg.y);
            ctx.stroke();

            ctx.font = '900 22px "Cinzel", sans-serif';
            ctx.fillStyle = '#c7d2fe';
            ctx.fillText('💤', tg.x + Math.sin(sec * 5) * 8, tg.y - p * 44);
          });
          ctx.restore();
          drawBadge(
            primaryTarget.x,
            primaryTarget.y - 84,
            vfx.label || (isLua ? '🌙💤 SONO PROFUNDO DE A LUA LVL 2!' : '🌙💤 LETARGIA DE LUNARIO (2ª CARTA)'),
            '#818cf8',
            '#e0e7ff',
            masterAlpha
          );
          break;
        }

        // 31. LUNARIO LVL 2 CONSUME (T5 LENDÁRIO MODERNIZADO) & A LUA LUNARIO OBLITERATE
        case 'lunario_lvl2_consume': {
          // Cosmic moonlit eclipse behind Lunario devouring Sleep across the entire battlefield (~2.15s)
          const vigA = Math.sin(p * Math.PI) * 0.45;
          const nightVig = ctx.createRadialGradient(src.x, src.y, 24, vw * 0.5, vh * 0.5, Math.max(vw, vh) * 0.78);
          nightVig.addColorStop(0, `rgba(129, 140, 248, ${vigA * 0.35})`);
          nightVig.addColorStop(0.55, `rgba(15, 10, 42, ${vigA * 0.7})`);
          nightVig.addColorStop(1, `rgba(49, 46, 129, ${vigA * 0.55})`);
          ctx.fillStyle = nightVig;
          ctx.fillRect(0, 0, vw, vh);

          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // Silver-indigo eclipse halo behind Lunario
          const moonR = 56 + Math.sin(p * Math.PI) * 18;
          ctx.fillStyle = '#0c0a24';
          ctx.strokeStyle = '#e0e7ff';
          ctx.lineWidth = 4;
          ctx.shadowColor = '#818cf8';
          ctx.shadowBlur = 36;
          ctx.beginPath();
          ctx.arc(src.x, src.y, moonR, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          drawDivineMandala(src.x, src.y, moonR + 24, -sec * 3.2, '#c7d2fe', '#818cf8', masterAlpha * 0.9);

          // Dream-siphon vortex streams from every sleeping unit into Lunario
          targets.forEach((tg, idx) => {
            const delay = idx * 0.06;
            const lp = Math.max(0, Math.min(1, (p - delay) / 0.62));
            const dx = src.x - tg.x;
            const dy = src.y - tg.y;
            const dist = Math.max(1, Math.hypot(dx, dy));
            const nx = -dy / dist;
            const ny = dx / dist;
            const cpx = (tg.x + src.x) * 0.5 + nx * (idx % 2 === 0 ? 75 : -75);
            const cpy = (tg.y + src.y) * 0.5 + ny * (idx % 2 === 0 ? 75 : -75);

            // Lunar shatter ring on the sleeping unit (-7 Resistance)
            if (p <= 0.65) {
              ctx.strokeStyle = '#c4b5fd';
              ctx.lineWidth = 3.2 * (1 - p);
              ctx.shadowColor = '#6366f1';
              ctx.shadowBlur = 18;
              ctx.beginPath();
              ctx.arc(tg.x, tg.y, 20 + p * 68, 0, Math.PI * 2);
              ctx.stroke();
            }

            // Curved dream-filament trail
            if (lp > 0) {
              ctx.strokeStyle = '#a5b4fc';
              ctx.lineWidth = 4.2 * (1 - lp * 0.35);
              ctx.shadowColor = '#818cf8';
              ctx.shadowBlur = 22;
              ctx.beginPath();
              const segs = 20;
              for (let s = 0; s <= segs; s++) {
                const u = (s / segs) * lp;
                const mu = 1 - u;
                const px = mu * mu * tg.x + 2 * mu * u * cpx + u * u * src.x;
                const py = mu * mu * tg.y + 2 * mu * u * cpy + u * u * src.y;
                if (s === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              }
              ctx.stroke();

              const mu = 1 - lp;
              const ox = mu * mu * tg.x + 2 * mu * lp * cpx + lp * lp * src.x;
              const oy = mu * mu * tg.y + 2 * mu * lp * cpy + lp * lp * src.y;
              ctx.fillStyle = '#ffffff';
              ctx.shadowColor = '#c7d2fe';
              ctx.shadowBlur = 26;
              ctx.beginPath();
              ctx.arc(ox, oy, 11, 0, Math.PI * 2);
              ctx.fill();
            }
          });

          // Empowerment lunar shockwave on Lunario at climax
          if (p >= 0.5) {
            const bp = (p - 0.5) / 0.5;
            ctx.strokeStyle = '#e0e7ff';
            ctx.lineWidth = Math.max(1.5, 5.5 * (1 - bp));
            ctx.beginPath();
            ctx.arc(src.x, src.y, 44 + bp * 125, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.restore();
          drawBadge(src.x, src.y - 104, vfx.label || '🌙✨ DEVORADOR DE SONHOS · +5/+5 & -7 RESISTÊNCIA!', '#a5b4fc', '#eef2ff', masterAlpha);
          break;
        }
        case 'a_lua_lunario_obliterate': {
          ctx.save();
          ctx.globalAlpha = masterAlpha;
          targets.forEach((tg) => {
            const sx = tg.x + (src.x - tg.x) * Math.min(1, p / 0.78);
            const sy = tg.y + (src.y - tg.y) * Math.min(1, p / 0.78);
            ctx.fillStyle = '#f43f5e';
            ctx.shadowColor = '#e11d48';
            ctx.shadowBlur = 22;
            ctx.beginPath();
            ctx.arc(sx, sy, 11, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#fda4af';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(tg.x, tg.y, 22 + p * 48, 0, Math.PI * 2);
            ctx.stroke();
          });
          ctx.restore();
          drawBadge(src.x, src.y - 84, vfx.label || '🌙🕳️ OBLITERAÇÃO LUNAR!', '#f43f5e', '#ffffff', masterAlpha);
          break;
        }

        // 32. PCIE: Domo Hexagonal de Energia Arcana refletindo o golpe (Escudo Mágico 30%)
        case 'pcie_shield_block': {
          const cx = src.x;
          const cy = src.y;
          const hasThreat = vfx.targetIds && vfx.targetIds.length > 0 && targets[0];
          const threatPt = hasThreat
            ? targets[0]
            : { x: cx, y: vfx.ownerSide === 'opponent' ? cy + 160 : cy - 160 };
          const incomingAng = Math.atan2(threatPt.y - cy, threatPt.x - cx);
          const domeR = 76;
          const deployT = Math.min(1, p / 0.22);
          const deployEase = 1 - Math.pow(1 - deployT, 3);
          const impactT = Math.max(0, Math.min(1, (p - 0.18) / 0.56));
          const impactX = cx + Math.cos(incomingAng) * (domeR * 0.82);
          const impactY = cy + Math.sin(incomingAng) * (domeR * 0.82);

          const drawHexPath = (hx: number, hy: number, r: number) => {
            ctx.beginPath();
            for (let i = 0; i < 6; i++) {
              const a = (i * Math.PI) / 3 - Math.PI / 6;
              const px = hx + Math.cos(a) * r;
              const py = hy + Math.sin(a) * r;
              if (i === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.closePath();
          };

          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // Clip do domo esférico energético
          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, cy, domeR * deployEase, 0, Math.PI * 2);
          ctx.clip();

          // Preenchimento translúcido prismático do domo
          const domeGrad = ctx.createRadialGradient(impactX, impactY, 4, cx, cy, domeR * 1.15);
          domeGrad.addColorStop(0, 'rgba(224, 242, 254, 0.52)');
          domeGrad.addColorStop(0.45, 'rgba(56, 189, 248, 0.24)');
          domeGrad.addColorStop(0.85, 'rgba(99, 102, 241, 0.16)');
          domeGrad.addColorStop(1, 'rgba(251, 191, 36, 0.28)');
          ctx.fillStyle = domeGrad;
          ctx.fillRect(cx - domeR - 10, cy - domeR - 10, domeR * 2 + 20, domeR * 2 + 20);

          // Malha hexagonal geodésica (19 células colmeia que se acendem em cascata a partir do impacto)
          const cellR = 19;
          const hexW = Math.sqrt(3) * cellR;
          const hexV = 1.5 * cellR;
          const waveDist = impactT * (domeR * 2.1);

          for (let row = -3; row <= 3; row++) {
            for (let col = -3; col <= 3; col++) {
              const hx = cx + col * hexW + (row % 2 !== 0 ? hexW * 0.5 : 0);
              const hy = cy + row * hexV;
              const distFromCenter = Math.hypot(hx - cx, hy - cy);
              if (distFromCenter > domeR + cellR * 0.4) continue;

              const distFromImpact = Math.hypot(hx - impactX, hy - impactY);
              const rippleIntensity =
                impactT > 0 ? Math.max(0, 1 - Math.abs(distFromImpact - waveDist) / 36) : 0;

              drawHexPath(hx, hy, cellR * 0.94 * deployEase);
              if (rippleIntensity > 0.08) {
                ctx.fillStyle = `rgba(186, 230, 253, ${0.14 + rippleIntensity * 0.56})`;
                ctx.fill();
              }
              ctx.strokeStyle =
                rippleIntensity > 0.35
                  ? `rgba(254, 240, 138, ${0.65 + rippleIntensity * 0.35})`
                  : `rgba(125, 211, 252, ${0.38 + rippleIntensity * 0.5})`;
              ctx.lineWidth = rippleIntensity > 0.35 ? 2.4 : 1.35;
              ctx.stroke();
            }
          }
          ctx.restore();

          // Borda externa luminosa do domo + arco reforçado voltado para o ataque
          ctx.strokeStyle = '#7dd3fc';
          ctx.lineWidth = 3.2;
          ctx.shadowColor = '#38bdf8';
          ctx.shadowBlur = 24;
          ctx.beginPath();
          ctx.arc(cx, cy, domeR * deployEase, 0, Math.PI * 2);
          ctx.stroke();

          // Arco rúnico dourado reforçado no quadrante frontal do bloqueio
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 5.5;
          ctx.shadowColor = '#fbbf24';
          ctx.shadowBlur = 26;
          ctx.beginPath();
          ctx.arc(cx, cy, (domeR + 2) * deployEase, incomingAng - 0.95, incomingAng + 0.95);
          ctx.stroke();

          // FASE 2: Clarão de impacto, onda refletida e faíscas de ricochete saindo do escudo
          if (impactT > 0) {
            const impFade = 1 - Math.pow(impactT, 1.7);
            ctx.save();
            ctx.globalAlpha = masterAlpha * impFade;

            // Clarão cinético no ponto de contato do golpe
            const starG = ctx.createRadialGradient(impactX, impactY, 2, impactX, impactY, 44 * (1 - impactT * 0.35));
            starG.addColorStop(0, '#ffffff');
            starG.addColorStop(0.4, 'rgba(254, 240, 138, 0.85)');
            starG.addColorStop(0.75, 'rgba(56, 189, 248, 0.45)');
            starG.addColorStop(1, 'transparent');
            ctx.fillStyle = starG;
            ctx.beginPath();
            ctx.arc(impactX, impactY, 44, 0, Math.PI * 2);
            ctx.fill();

            // Arco energético refletido ricocheteando de volta na direção do atacante
            const reflectR = 26 + impactT * 88;
            ctx.strokeStyle = '#fef08a';
            ctx.lineWidth = Math.max(1.8, 5.5 * (1 - impactT * 0.7));
            ctx.shadowColor = '#38bdf8';
            ctx.shadowBlur = 20;
            ctx.beginPath();
            ctx.arc(
              impactX + Math.cos(incomingAng) * (impactT * 24),
              impactY + Math.sin(incomingAng) * (impactT * 24),
              reflectR,
              incomingAng - 0.85,
              incomingAng + 0.85
            );
            ctx.stroke();

            // 14 faíscas de ricochete tangenciais repelindo o ataque
            for (let sp = 0; sp < 14; sp++) {
              const spread = ((sp / 13) - 0.5) * 2.15;
              const sAng = incomingAng + spread;
              const sDist = 14 + impactT * (78 + (sp % 3) * 26);
              const sx = impactX + Math.cos(sAng) * sDist;
              const sy = impactY + Math.sin(sAng) * sDist;
              const tx = impactX + Math.cos(sAng) * Math.max(4, sDist - 22);
              const ty = impactY + Math.sin(sAng) * Math.max(4, sDist - 22);

              ctx.strokeStyle = sp % 2 === 0 ? '#fef08a' : '#7dd3fc';
              ctx.lineWidth = 2.4;
              ctx.beginPath();
              ctx.moveTo(tx, ty);
              ctx.lineTo(sx, sy);
              ctx.stroke();
            }
            ctx.restore();
          }

          ctx.restore();
          drawBadge(cx, cy - 92, vfx.label || '🛡️✨ ESCUDO ARCANO DE PCIE · BLOQUEADO!', '#38bdf8', '#f8fafc', masterAlpha);
          break;
        }

        // =====================================================================
        // NOVAS ANIMAÇÕES EXCLUSIVAS — CLASSE DIVINO & ARCANJOS
        // =====================================================================

        // 33. AMBROZ (T1 Divino): Alvorada solar & clarão de Crítico
        case 'ambroz_alvorada_crit': {
          const cx = src.x;
          const cy = src.y;
          ctx.save();
          ctx.globalAlpha = masterAlpha;
          const sunG = ctx.createRadialGradient(cx, cy - 16, 6, cx, cy, 86);
          sunG.addColorStop(0, 'rgba(254, 249, 195, 0.92)');
          sunG.addColorStop(0.45, 'rgba(251, 191, 36, 0.48)');
          sunG.addColorStop(1, 'transparent');
          ctx.fillStyle = sunG;
          ctx.beginPath();
          ctx.arc(cx, cy, 86, 0, Math.PI * 2);
          ctx.fill();

          // Lâmina crítica diagonal dourada-rubra
          const slash = Math.min(1, p / 0.55);
          ctx.strokeStyle = '#f43f5e';
          ctx.lineWidth = 7;
          ctx.shadowColor = '#fbbf24';
          ctx.shadowBlur = 22;
          ctx.beginPath();
          ctx.moveTo(cx - 56, cy + 48);
          ctx.lineTo(cx - 56 + 112 * slash, cy + 48 - 104 * slash);
          ctx.stroke();

          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(cx, cy, 34 + p * 44, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
          drawBadge(cx, cy - 84, vfx.label || '🌅⚔️ ALVORADA DE AMBROZ · CRÍTICO (1R)!', '#fbbf24', '#fef3c7', masterAlpha);
          break;
        }

        // 34. BIA, A FADA (T1 Divino): Furto Feérico — trilha iridescente do grimório rival à mão
        case 'bia_furto_feerico': {
          const enemySideKey = vfx.ownerSide === 'opponent' ? 'player' : 'opponent';
          const allySideKey = vfx.ownerSide === 'opponent' ? 'opponent' : 'player';
          const enemyDeckPt = resolveZonePoint(`[data-deck-zone="${enemySideKey}"]`, { x: vw * 0.2, y: vh * 0.24 });
          const allyHandPt = resolveZonePoint(`[data-hand-zone="${allySideKey}"]`, { x: vw * 0.5, y: vh * 0.84 });
          const midPt = src;
          const tMove = Math.min(1, p / 0.85);
          const px =
            tMove < 0.45
              ? enemyDeckPt.x + (midPt.x - enemyDeckPt.x) * (tMove / 0.45)
              : midPt.x + (allyHandPt.x - midPt.x) * ((tMove - 0.45) / 0.55);
          const py =
            tMove < 0.45
              ? enemyDeckPt.y + (midPt.y - enemyDeckPt.y) * (tMove / 0.45) - Math.sin((tMove / 0.45) * Math.PI) * 35
              : midPt.y + (allyHandPt.y - midPt.y) * ((tMove - 0.45) / 0.55) - Math.sin(((tMove - 0.45) / 0.55) * Math.PI) * 35;

          ctx.save();
          ctx.globalAlpha = masterAlpha;
          ctx.strokeStyle = '#e879f9';
          ctx.lineWidth = 3;
          ctx.setLineDash([7, 6]);
          ctx.shadowColor = '#f472b6';
          ctx.shadowBlur = 18;
          ctx.beginPath();
          ctx.moveTo(enemyDeckPt.x, enemyDeckPt.y);
          ctx.quadraticCurveTo(midPt.x, midPt.y - 48, allyHandPt.x, allyHandPt.y);
          ctx.stroke();
          ctx.setLineDash([]);

          for (let i = 0; i < 16; i++) {
            const ang = (i / 16) * Math.PI * 2 + sec * 4;
            const d = 10 + (i % 4) * 9;
            ctx.fillStyle = i % 2 === 0 ? '#fef08a' : '#f472b6';
            ctx.beginPath();
            ctx.arc(px + Math.cos(ang) * d, py + Math.sin(ang) * d, 3.6, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.fillStyle = '#fdf4ff';
          ctx.beginPath();
          ctx.arc(px, py, 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          drawBadge(src.x, src.y - 84, vfx.label || '🧚✨ FURTO FEÉRICO DE BIA · CARTA CAPTURADA!', '#e879f9', '#fdf4ff', masterAlpha);
          break;
        }

        // 35. NULIO (MODERNIZADO): Pequena orbe divina se integrando à unidade escolhida (+4 Poder + Cura 2R)
        case 'nulio_luz_revigorante': {
          drawElementalIntegrationOrb({
            coreColor: '#fef9c3',
            midColor: '#fbbf24',
            outerColor: '#34d399',
            glowColor: '#f59e0b',
            elementKind: 'divine',
            badgeText: '✨ ORBE DIVINA DE NULIO · +4 PODER & REGENERAÇÃO (2R)',
            badgeBorder: '#fbbf24',
            badgeTextCol: '#fef9c3',
          });
          break;
        }

        // 36. LUCENT (T2 Divino): Purificação Ardente — consome Torpor e converte em Queimadura
        case 'lucent_purificacao_ardente': {
          const tx = primaryTarget.x;
          const ty = primaryTarget.y;
          ctx.save();
          ctx.globalAlpha = masterAlpha;
          // Feixe solar purificador
          const grad = ctx.createLinearGradient(src.x, src.y, tx, ty);
          grad.addColorStop(0, '#fef08a');
          grad.addColorStop(0.5, '#fbbf24');
          grad.addColorStop(1, '#f97316');
          ctx.strokeStyle = grad;
          ctx.lineWidth = 10 * (1 - p * 0.4);
          ctx.shadowColor = '#f59e0b';
          ctx.shadowBlur = 24;
          ctx.beginPath();
          ctx.moveTo(src.x, src.y);
          ctx.lineTo(tx, ty);
          ctx.stroke();

          // Anel de Torpor roxo estilhaçando em chamas douradas
          if (p < 0.55) {
            ctx.strokeStyle = '#c084fc';
            ctx.setLineDash([10, 8]);
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.arc(tx, ty, 34 + (p / 0.55) * 24, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
          }
          for (let i = 0; i < 14; i++) {
            const ang = (i / 14) * Math.PI * 2 + sec * 3;
            const dist = 16 + p * 56;
            ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#f97316';
            ctx.beginPath();
            ctx.arc(tx + Math.cos(ang) * dist, ty + Math.sin(ang) * dist, 5.2 * (1 - p * 0.45), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
          drawBadge(tx, ty - 84, vfx.label || '☀️🔥 LUCENT · 2x DANO & TORPOR ➔ QUEIMADURA!', '#f97316', '#fef08a', masterAlpha);
          break;
        }

        // 37. MAVIE (T2 Divino): Ceifa Luminosa — arco espectral + absorção de poder
        case 'mavie_ceifa_luminosa': {
          const deadPt = primaryTarget;
          const maviePt = src;
          const orbT = Math.max(0, (p - 0.25) / 0.75);
          const ox = deadPt.x + (maviePt.x - deadPt.x) * orbT;
          const oy = deadPt.y + (maviePt.y - deadPt.y) * orbT - Math.sin(orbT * Math.PI) * 44;

          ctx.save();
          ctx.globalAlpha = masterAlpha;
          // Arco de foice dourado-rubro sobre a vítima abatida
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 7;
          ctx.shadowColor = '#f43f5e';
          ctx.shadowBlur = 24;
          ctx.beginPath();
          ctx.arc(deadPt.x, deadPt.y, 58, -Math.PI * 0.85, Math.PI * 0.25);
          ctx.stroke();

          if (p > 0.22) {
            ctx.strokeStyle = '#fb7185';
            ctx.lineWidth = 3;
            ctx.setLineDash([6, 6]);
            ctx.beginPath();
            ctx.moveTo(deadPt.x, deadPt.y);
            ctx.lineTo(maviePt.x, maviePt.y);
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.fillStyle = '#fef08a';
            ctx.beginPath();
            ctx.arc(ox, oy, 12, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
          drawBadge(maviePt.x, maviePt.y - 84, vfx.label || '🪽🩸 CEIFA DE MAVIE · +3 PODER & ROUBO DE VIDA!', '#fbbf24', '#ffe4e6', masterAlpha);
          break;
        }

        // 38. FALANX (MODERNIZADO — T3 Divino): Explosão de Onda de Choque Divina (14 + 50% Poder + TORPOR 2R)
        case 'falanx_onda_luz': {
          const cx = src.x;
          const cy = src.y;
          const maxR = Math.hypot(vw, vh) * 0.72;

          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // Fase 1 (p < 0.24): implosão sagrada + mandala celestial giratória carregando energia divina
          if (p < 0.32) {
            const chargeP = Math.min(1, p / 0.24);
            const coreR = 92 * (1 - chargeP * 0.72);
            drawDivineMandala(cx, cy, coreR + 24, sec * 4.5, '#fef08a', '#ffffff', masterAlpha * (1 - chargeP * 0.3));
            const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, coreR + 30);
            cg.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
            cg.addColorStop(0.5, 'rgba(253, 224, 71, 0.65)');
            cg.addColorStop(1, 'transparent');
            ctx.fillStyle = cg;
            ctx.beginPath();
            ctx.arc(cx, cy, coreR + 30, 0, Math.PI * 2);
            ctx.fill();
          }

          // Fase 2 (p >= 0.18): Detonação de Onda de Choque Divina cinematográfica
          if (p >= 0.18) {
            const bp = Math.min(1, (p - 0.18) / 0.82);
            const ease = 1 - Math.pow(1 - bp, 2.5);
            const fade = bp > 0.72 ? 1 - (bp - 0.72) / 0.28 : 1;

            // Clarão radial sagrado em domo
            const domeR = 30 + ease * maxR * 0.82;
            const dg = ctx.createRadialGradient(cx, cy, domeR * 0.12, cx, cy, domeR);
            dg.addColorStop(0, `rgba(255, 255, 255, ${0.52 * (1 - bp * 0.75)})`);
            dg.addColorStop(0.42, `rgba(254, 240, 138, ${0.34 * fade})`);
            dg.addColorStop(0.76, `rgba(192, 132, 252, ${0.22 * fade})`);
            dg.addColorStop(1, 'transparent');
            ctx.fillStyle = dg;
            ctx.beginPath();
            ctx.arc(cx, cy, domeR, 0, Math.PI * 2);
            ctx.fill();

            // 16 feixes radiantes (god-rays) varrendo a arena a partir da detonação
            ctx.save();
            ctx.translate(cx, cy);
            ctx.globalAlpha = masterAlpha * fade * 0.55;
            for (let r = 0; r < 16; r++) {
              const ang = (r / 16) * Math.PI * 2 + sec * 0.55;
              const rayLen = 140 + ease * 460;
              const rg = ctx.createLinearGradient(0, 0, Math.cos(ang) * rayLen, Math.sin(ang) * rayLen);
              rg.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
              rg.addColorStop(0.45, r % 2 === 0 ? 'rgba(253, 224, 71, 0.52)' : 'rgba(216, 180, 254, 0.42)');
              rg.addColorStop(1, 'transparent');
              ctx.fillStyle = rg;
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.lineTo(Math.cos(ang - 0.055) * rayLen, Math.sin(ang - 0.055) * rayLen);
              ctx.lineTo(Math.cos(ang + 0.055) * rayLen, Math.sin(ang + 0.055) * rayLen);
              ctx.closePath();
              ctx.fill();
            }
            ctx.restore();

            // 4 anéis concêntricos da onda de choque divina
            const ringColors = ['#ffffff', '#fde047', '#f59e0b', '#c084fc'];
            for (let r = 0; r < 4; r++) {
              const rp = Math.max(0, Math.min(1, bp - r * 0.075));
              if (rp <= 0) continue;
              const rEase = 1 - Math.pow(1 - rp, 2.3);
              ctx.strokeStyle = ringColors[r];
              ctx.lineWidth = Math.max(2, (11 - r * 2) * (1 - rp * 0.65));
              ctx.shadowColor = r === 3 ? '#a855f7' : '#fbbf24';
              ctx.shadowBlur = 28;
              ctx.beginPath();
              ctx.arc(cx, cy, 26 + rEase * maxR * 0.85, 0, Math.PI * 2);
              ctx.stroke();
            }

            // Impacto divino + anéis de Torpor em cada inimigo atingido
            targets.forEach((tg, idx) => {
              const dist = Math.hypot(tg.x - cx, tg.y - cy);
              const arrive = Math.min(0.42, (dist / Math.max(1, maxR)) * 0.55);
              if (bp < arrive) return;
              const tp = Math.min(1, (bp - arrive) / Math.max(0.25, 1 - arrive));
              const tFade = 1 - Math.pow(tp, 2);

              ctx.save();
              ctx.globalAlpha = masterAlpha * tFade;
              // Clarão de dano divino no inimigo
              const ig = ctx.createRadialGradient(tg.x, tg.y, 2, tg.x, tg.y, 44 + tp * 36);
              ig.addColorStop(0, '#ffffff');
              ig.addColorStop(0.45, 'rgba(253, 224, 71, 0.78)');
              ig.addColorStop(0.8, 'rgba(192, 132, 252, 0.35)');
              ig.addColorStop(1, 'transparent');
              ctx.fillStyle = ig;
              ctx.beginPath();
              ctx.arc(tg.x, tg.y, 44 + tp * 36, 0, Math.PI * 2);
              ctx.fill();

              // Anel giratório de Torpor
              ctx.strokeStyle = '#d8b4fe';
              ctx.lineWidth = 3;
              ctx.setLineDash([11, 7]);
              ctx.beginPath();
              ctx.arc(tg.x, tg.y, 26 + tp * 32, sec * 4 + idx, sec * 4 + idx + Math.PI * 1.6);
              ctx.stroke();
              ctx.setLineDash([]);
              ctx.restore();
            });
          }

          ctx.restore();
          drawBadge(cx, cy - 94, vfx.label || '✨💥 ONDA DE CHOQUE DIVINA DE FALANX · TORPOR (2R)!', '#fde047', '#fef9c3', masterAlpha);
          break;
        }

        // 39. KAMUI (T3 Divino): Chamado Sagrado — portal de Retorno + bônus Divino
        case 'kamui_chamado_sagrado': {
          const cx = src.x;
          const cy = src.y;
          drawDivineMandala(cx, cy, 52 + Math.sin(p * Math.PI) * 20, sec * 2.8, '#fde047', '#38bdf8', masterAlpha);
          ctx.save();
          ctx.globalAlpha = masterAlpha * 0.72;
          const beamG = ctx.createLinearGradient(cx, cy - 150, cx, cy + 40);
          beamG.addColorStop(0, 'transparent');
          beamG.addColorStop(0.5, 'rgba(254, 240, 138, 0.72)');
          beamG.addColorStop(1, 'transparent');
          ctx.fillStyle = beamG;
          ctx.fillRect(cx - 34, cy - 150, 68, 190);
          ctx.restore();
          drawBadge(cx, cy - 88, vfx.label || '🕊️✨ CHAMADO SAGRADO DE KAMUI · RETORNAR (+10 SE DIVINO)', '#fde047', '#fef9c3', masterAlpha);
          break;
        }

        // 40. TORVYX, O ARCANJO (T2): Visão Celestial acionando Revelar
        case 'torvyx_visao_celestial': {
          const cx = src.x;
          const cy = src.y;
          drawWingPair(cx, cy, 118, Math.min(1, p / 0.5), '#fde047', '#38bdf8', masterAlpha * 0.8);
          ctx.save();
          ctx.globalAlpha = masterAlpha;
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 3.5;
          ctx.shadowColor = '#fbbf24';
          ctx.shadowBlur = 24;
          // Olho celestial brilhante
          ctx.beginPath();
          ctx.moveTo(cx - 50, cy - 10);
          ctx.quadraticCurveTo(cx, cy - 48, cx + 50, cy - 10);
          ctx.quadraticCurveTo(cx, cy + 28, cx - 50, cy - 10);
          ctx.stroke();

          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.arc(cx, cy - 10, 12 + Math.sin(p * Math.PI) * 5, 0, Math.PI * 2);
          ctx.fill();

          if (secSrc && Math.hypot(secSrc.x - cx, secSrc.y - cy) > 20) {
            ctx.strokeStyle = 'rgba(253, 224, 71, 0.8)';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(secSrc.x, secSrc.y);
            ctx.lineTo(cx, cy);
            ctx.stroke();
          }
          ctx.restore();
          drawBadge(cx, cy - 88, vfx.label || '🔮🪽 VISÃO CELESTIAL DE TORVYX · REVELAR!', '#fbbf24', '#e0f2fe', masterAlpha);
          break;
        }

        // 41. UMAEL, O ARCANJO (T3): Imposição do Duelo — correntes douradas de Enfrentar
        case 'umael_imposicao_duelo': {
          const tx = primaryTarget.x;
          const ty = primaryTarget.y;
          drawWingPair(src.x, src.y, 118, Math.min(1, p / 0.5), '#fde047', '#f59e0b', masterAlpha * 0.8);
          ctx.save();
          ctx.globalAlpha = masterAlpha;
          if (Math.hypot(src.x - tx, src.y - ty) > 20) {
            ctx.strokeStyle = '#fbbf24';
            ctx.lineWidth = 4.5;
            ctx.setLineDash([12, 6]);
            ctx.shadowColor = '#f59e0b';
            ctx.shadowBlur = 20;
            ctx.beginPath();
            ctx.moveTo(src.x, src.y);
            ctx.lineTo(tx, ty);
            ctx.stroke();
            ctx.setLineDash([]);
          }
          // Lanças cruzadas sobre o alvo
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(tx - 44, ty - 48);
          ctx.lineTo(tx + 44, ty + 48);
          ctx.moveTo(tx + 44, ty - 48);
          ctx.lineTo(tx - 44, ty + 48);
          ctx.stroke();
          ctx.restore();
          drawBadge(tx, ty - 84, vfx.label || '🗡️🪽 IMPOSIÇÃO DO DUELO · ENFRENTAR CONCEDIDO!', '#fbbf24', '#fef3c7', masterAlpha);
          break;
        }

        // 42. PÓLUS, O ARCANJO (T4 ESPECIAL): Golpe Penetrante & Halo Celestial
        case 'polus_golpe_penetrante': {
          const cx = src.x;
          const cy = src.y;
          drawWingPair(cx, cy, 145, Math.min(1, p / 0.45), '#fef9c3', '#38bdf8', masterAlpha * 0.9);
          drawDivineMandala(cx, cy, 62 + Math.sin(p * Math.PI) * 18, sec * 3.2, '#fde047', '#bae6fd', masterAlpha);
          ctx.save();
          ctx.globalAlpha = masterAlpha;
          const beamG = ctx.createLinearGradient(cx, cy - 220, cx, cy + 90);
          beamG.addColorStop(0, 'transparent');
          beamG.addColorStop(0.5, 'rgba(254, 249, 195, 0.85)');
          beamG.addColorStop(1, 'transparent');
          ctx.fillStyle = beamG;
          ctx.fillRect(cx - 18, cy - 220, 36, 310);

          // Mira crítica cristalina
          ctx.strokeStyle = '#f43f5e';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(cx, cy, 34, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
          drawBadge(cx, cy - 96, vfx.label || '🎯🪽 PÓLUS, O ARCANJO · GOLPE PENETRANTE (CRÍTICO)!', '#fde047', '#ffffff', masterAlpha);
          break;
        }

        // 43. VERGOR (MODERNIZADO - T4 DIVINO): Metamorfo Divino — Dupla Hélice Prismática & Casulo Espelhado
        case 'vergor_metamorfo_divino': {
          const enemyPt = primaryTarget;
          const vergorPt = src;
          const scanP = Math.min(1, p / 0.46);
          const morphP = p < 0.4 ? 0 : Math.min(1, (p - 0.4) / 0.6);
          const morphEase = 1 - Math.pow(1 - morphP, 3);

          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // Anel de escaneamento holográfico no alvo copiado
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 3;
          ctx.shadowColor = '#e879f9';
          ctx.shadowBlur = 20;
          ctx.beginPath();
          ctx.arc(enemyPt.x, enemyPt.y, 36 + Math.sin(p * Math.PI) * 18, 0, Math.PI * 2);
          ctx.stroke();

          // Dupla hélice prismática dourada-magenta fluindo do alvo copiado até Vergor
          const dx = vergorPt.x - enemyPt.x;
          const dy = vergorPt.y - enemyPt.y;
          const dist = Math.hypot(dx, dy) || 1;
          const nx = -dy / dist;
          const ny = dx / dist;

          for (let strand = 0; strand < 2; strand++) {
            ctx.strokeStyle = strand === 0 ? '#fde047' : '#e879f9';
            ctx.lineWidth = 4.2 * (1 - p * 0.35);
            ctx.shadowColor = strand === 0 ? '#f59e0b' : '#c084fc';
            ctx.shadowBlur = 22;
            ctx.beginPath();
            const steps = 26;
            for (let s = 0; s <= steps; s++) {
              const t = (s / steps) * scanP;
              const wave = Math.sin(t * Math.PI * 4 - sec * 10 + strand * Math.PI) * 20 * Math.sin(t * Math.PI);
              const px = enemyPt.x + dx * t + nx * wave;
              const py = enemyPt.y + dy * t + ny * wave;
              if (s === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();
          }

          // Casulo prismático caleidoscópico envolvendo e remodelando Vergor
          drawDivineMandala(vergorPt.x, vergorPt.y, 68 + morphEase * 34, sec * 4.2, '#fde047', '#e879f9', masterAlpha);
          if (morphP > 0) {
            // Clarão de metamorfose no impacto
            const flash = Math.max(0, 1 - Math.abs(p - 0.54) / 0.16);
            if (flash > 0.02) {
              const fg = ctx.createRadialGradient(vergorPt.x, vergorPt.y, 4, vergorPt.x, vergorPt.y, 130);
              fg.addColorStop(0, `rgba(255, 255, 255, ${flash * 0.95})`);
              fg.addColorStop(0.45, `rgba(253, 224, 71, ${flash * 0.65})`);
              fg.addColorStop(0.8, `rgba(232, 121, 249, ${flash * 0.35})`);
              fg.addColorStop(1, 'transparent');
              ctx.fillStyle = fg;
              ctx.beginPath();
              ctx.arc(vergorPt.x, vergorPt.y, 130, 0, Math.PI * 2);
              ctx.fill();
            }

            // 16 fragmentos de espelho prismático expandindo em explosão cristalina
            for (let i = 0; i < 16; i++) {
              const ang = (i / 16) * Math.PI * 2 + sec * 3.4;
              const d = 18 + morphEase * 96;
              ctx.save();
              ctx.translate(vergorPt.x + Math.cos(ang) * d, vergorPt.y + Math.sin(ang) * d);
              ctx.rotate(ang + sec * 5);
              ctx.fillStyle = i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? '#fef08a' : '#e879f9';
              ctx.shadowColor = '#f59e0b';
              ctx.shadowBlur = 14;
              ctx.beginPath();
              ctx.moveTo(0, -10);
              ctx.lineTo(7, 0);
              ctx.lineTo(0, 10);
              ctx.lineTo(-7, 0);
              ctx.closePath();
              ctx.fill();
              ctx.restore();
            }
          }
          ctx.restore();
          drawBadge(vergorPt.x, vergorPt.y - 102, vfx.label || '🪞🪽 VERGOR · METAMORFOSE DIVINA!', '#fde047', '#fae8ff', masterAlpha);
          break;
        }

        // 44. XENO (MODERNIZADO - T4 DIVINO): Laser Atordoante de Plasma Duplo + Geração de Centelha
        case 'xeno_julgamento_paralizante': {
          const allySideKey = vfx.ownerSide === 'opponent' ? 'opponent' : 'player';
          const handPt = resolveZonePoint(`[data-hand-zone="${allySideKey}"]`, { x: vw * 0.5, y: vh * 0.84 });
          const chargeP = Math.min(1, p / 0.24);
          const fireP = p < 0.18 ? 0 : Math.min(1, (p - 0.18) / 0.62);
          const beamIntensity = p < 0.18 ? 0 : p < 0.72 ? Math.min(1, (p - 0.18) / 0.14) : Math.max(0, 1 - (p - 0.72) / 0.28);

          drawDivineMandala(src.x, src.y, 64 + chargeP * 18, -sec * 4.2, '#38bdf8', '#fde047', masterAlpha * 0.92);
          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // Lente de foco de plasma carregando em Xeno
          const lensG = ctx.createRadialGradient(src.x, src.y, 2, src.x, src.y, 42 + chargeP * 18);
          lensG.addColorStop(0, '#ffffff');
          lensG.addColorStop(0.4, 'rgba(56, 189, 248, 0.85)');
          lensG.addColorStop(0.8, 'rgba(250, 204, 21, 0.35)');
          lensG.addColorStop(1, 'transparent');
          ctx.fillStyle = lensG;
          ctx.beginPath();
          ctx.arc(src.x, src.y, 42 + chargeP * 18, 0, Math.PI * 2);
          ctx.fill();

          if (beamIntensity > 0.01) {
            targets.forEach((tg, idx) => {
              const reach = Math.min(1, fireP / 0.28);
              const ex = src.x + (tg.x - src.x) * reach;
              const ey = src.y + (tg.y - src.y) * reach;
              const pulse = 1 + Math.sin(sec * 38 + idx) * 0.18;

              ctx.save();
              ctx.globalCompositeOperation = 'lighter';
              // Feixe laser externo ciano-dourado
              ctx.strokeStyle = 'rgba(56, 189, 248, 0.78)';
              ctx.lineWidth = 22 * beamIntensity * pulse;
              ctx.lineCap = 'round';
              ctx.shadowColor = '#0ea5e9';
              ctx.shadowBlur = 32;
              ctx.beginPath();
              ctx.moveTo(src.x, src.y);
              ctx.lineTo(ex, ey);
              ctx.stroke();

              // Camada intermediária dourada paralisante
              ctx.strokeStyle = '#fde047';
              ctx.lineWidth = 11 * beamIntensity * pulse;
              ctx.shadowColor = '#facc15';
              ctx.shadowBlur = 20;
              ctx.beginPath();
              ctx.moveTo(src.x, src.y);
              ctx.lineTo(ex, ey);
              ctx.stroke();

              // Núcleo laser branco puro
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 4.5 * beamIntensity;
              ctx.beginPath();
              ctx.moveTo(src.x, src.y);
              ctx.lineTo(ex, ey);
              ctx.stroke();
              ctx.restore();

              // Impacto de estase + anéis de atordoamento no alvo atingido pelo laser
              if (reach > 0.85) {
                const stunImp = Math.max(0, Math.min(1, (p - 0.34) / 0.66));
                const ig = ctx.createRadialGradient(tg.x, tg.y, 4, tg.x, tg.y, 58 + stunImp * 24);
                ig.addColorStop(0, '#ffffff');
                ig.addColorStop(0.35, 'rgba(253, 224, 71, 0.82)');
                ig.addColorStop(0.7, 'rgba(56, 189, 248, 0.42)');
                ig.addColorStop(1, 'transparent');
                ctx.fillStyle = ig;
                ctx.beginPath();
                ctx.arc(tg.x, tg.y, 58 + stunImp * 24, 0, Math.PI * 2);
                ctx.fill();

                for (let k = 0; k < 2; k++) {
                  ctx.save();
                  ctx.translate(tg.x, tg.y);
                  ctx.rotate(sec * (k === 0 ? 5.5 : -5.5));
                  ctx.strokeStyle = k === 0 ? '#fde047' : '#38bdf8';
                  ctx.lineWidth = 3;
                  ctx.shadowColor = '#38bdf8';
                  ctx.shadowBlur = 16;
                  ctx.beginPath();
                  ctx.ellipse(0, 0, 44 + stunImp * 12, 18 + stunImp * 6, k === 0 ? 0.5 : -0.5, 0, Math.PI * 2);
                  ctx.stroke();
                  ctx.restore();
                }
              }
            });
          }

          // Centelha Divina gerada voando até a mão do jogador
          if (p > 0.38) {
            const ct = Math.min(1, (p - 0.38) / 0.58);
            const cx = src.x + (handPt.x - src.x) * ct;
            const cy = src.y + (handPt.y - src.y) * ct - Math.sin(ct * Math.PI) * 52;
            ctx.fillStyle = '#fef9c3';
            ctx.shadowColor = '#fbbf24';
            ctx.shadowBlur = 26;
            ctx.beginPath();
            ctx.arc(cx, cy, 12, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
          drawBadge(src.x, src.y - 102, vfx.label || '⚡🔦 XENO · LASER ATORDOANTE & CENTELHA!', '#38bdf8', '#fef9c3', masterAlpha);
          break;
        }

        // 45. ZAEL, O ARCANJO (T4 ESPECIAL): Bênção de Ressurreição + Cura Líder
        case 'zael_bencao_ressurreicao': {
          const allySideKey = vfx.ownerSide === 'opponent' ? 'opponent' : 'player';
          const hpPt = resolveZonePoint(`[data-hp-bar="${allySideKey}"]`, { x: vw * 0.14, y: vh * 0.84 });
          drawWingPair(src.x, src.y, 165, Math.min(1, p / 0.45), '#fef9c3', '#fbbf24', masterAlpha);
          drawDivineMandala(src.x, src.y, 72, sec * 2.2, '#fde047', '#ffffff', masterAlpha * 0.85);
          ctx.save();
          ctx.globalAlpha = masterAlpha;
          // Raio de cura ao HP do líder
          ctx.strokeStyle = '#34d399';
          ctx.lineWidth = 4;
          ctx.shadowColor = '#10b981';
          ctx.shadowBlur = 18;
          ctx.beginPath();
          ctx.moveTo(src.x, src.y);
          ctx.lineTo(hpPt.x, hpPt.y);
          ctx.stroke();

          targets.forEach((tg) => {
            ctx.strokeStyle = '#fde047';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(tg.x, tg.y, 38 + Math.sin(p * Math.PI) * 20, 0, Math.PI * 2);
            ctx.stroke();
          });
          ctx.restore();
          drawBadge(src.x, src.y - 102, vfx.label || '🪽✨ ZAEL · +2 VIDA LÍDER & RESSURREIÇÃO ALIADA!', '#fde047', '#ecfdf5', masterAlpha);
          break;
        }

        // 46. ZAEL CREPÚSCULO (Exílio ao fim da rodada)
        case 'zael_exilio_crepusculo': {
          const cx = src.x;
          const cy = src.y;
          drawWingPair(cx, cy, 130 * (1 - p * 0.4), 1 - p * 0.35, '#fef08a', '#f59e0b', masterAlpha);
          ctx.save();
          ctx.globalAlpha = masterAlpha;
          const ascendY = cy - p * 110;
          const g = ctx.createRadialGradient(cx, ascendY, 4, cx, ascendY, 64);
          g.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
          g.addColorStop(0.5, 'rgba(251, 191, 36, 0.55)');
          g.addColorStop(1, 'transparent');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(cx, ascendY, 64, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          drawBadge(cx, cy - 88, vfx.label || '🪽🌅 ZAEL ASCENDEU AO EXÍLIO CELESTIAL', '#fbbf24', '#fef9c3', masterAlpha);
          break;
        }

        // 47. FALEZIEL, O ARCANJO (MODERNIZADO - T4 SECRETO): Transformação Cinematográfica do Cavaleiro sem Nome em Faleziel
        case 'faleziel_revelacao_angiris': {
          const cx = src.x;
          const cy = src.y;
          const crackP = Math.min(1, p / 0.38);
          const ascendP = p < 0.34 ? 0 : Math.min(1, (p - 0.34) / 0.66);
          const ascendEase = 1 - Math.pow(1 - ascendP, 3);

          ctx.save();
          // Aura celestial iluminando toda a arena
          const skyA = Math.sin(p * Math.PI) * 0.45;
          const skyG = ctx.createRadialGradient(cx, cy, 18, cx, cy, Math.max(vw, vh) * 0.72);
          skyG.addColorStop(0, `rgba(255, 251, 235, ${skyA * 1.15})`);
          skyG.addColorStop(0.42, `rgba(253, 224, 71, ${skyA * 0.6})`);
          skyG.addColorStop(1, 'transparent');
          ctx.fillStyle = skyG;
          ctx.fillRect(0, 0, vw, vh);

          ctx.globalAlpha = masterAlpha;

          // FASE 1 (0..0.42): Armadura sombria do Cavaleiro sem Nome rachando em estilhaços de aço enquanto luz dourada escapa
          if (p < 0.48) {
            const shatterFade = p < 0.36 ? 1 : Math.max(0, 1 - (p - 0.36) / 0.12);
            for (let f = 0; f < 10; f++) {
              const ang = (f / 10) * Math.PI * 2 + 0.3;
              const dist = 12 + crackP * 74;
              ctx.save();
              ctx.globalAlpha = masterAlpha * shatterFade;
              ctx.translate(cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist);
              ctx.rotate(ang + crackP * 3);
              ctx.fillStyle = '#334155';
              ctx.strokeStyle = '#fde047';
              ctx.lineWidth = 1.6;
              ctx.beginPath();
              ctx.moveTo(-8, -5);
              ctx.lineTo(7, -8);
              ctx.lineTo(9, 6);
              ctx.lineTo(-6, 8);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
              ctx.restore();
            }
          }

          // FASE 2 (0.34..1.0): Coluna divina dos céus, asas serafínicas duplas, mandalas Angiris e onda de Tenacidade Permanente
          if (ascendP > 0) {
            const flash = Math.max(0, 1 - Math.abs(p - 0.52) / 0.14) * 0.5;
            if (flash > 0.01) {
              ctx.fillStyle = `rgba(255, 251, 235, ${flash})`;
              ctx.fillRect(0, 0, vw, vh);
            }

            // Pilar de luz sagrada de cima a baixo
            const beamW = 54 + Math.sin(ascendP * Math.PI) * 58;
            const beam = ctx.createLinearGradient(cx - beamW, 0, cx + beamW, 0);
            beam.addColorStop(0, 'transparent');
            beam.addColorStop(0.28, 'rgba(253, 224, 71, 0.45)');
            beam.addColorStop(0.5, 'rgba(255, 255, 255, 0.92)');
            beam.addColorStop(0.72, 'rgba(253, 224, 71, 0.45)');
            beam.addColorStop(1, 'transparent');
            ctx.fillStyle = beam;
            ctx.fillRect(cx - beamW, 0, beamW * 2, vh);

            // Asas serafínicas duplas se abrindo com glória
            drawWingPair(cx, cy - 8, 225 * ascendEase, Math.min(1, ascendP * 1.45), '#ffffff', '#fde047', masterAlpha);
            drawWingPair(cx, cy + 12, 165 * ascendEase, Math.min(1, ascendP * 1.3), '#38bdf8', '#fef08a', masterAlpha * 0.72);
            drawDivineMandala(cx, cy, 86 + Math.sin(ascendP * Math.PI) * 28, sec * 3.8, '#fde047', '#ffffff', masterAlpha);
            drawDivineMandala(cx, cy, 58, -sec * 2.8, '#38bdf8', '#fef08a', masterAlpha * 0.88);

            // Onda dourada de Tenacidade Permanente irradiando para cada aliado na mesa
            targets.forEach((tg) => {
              if (Math.hypot(tg.x - cx, tg.y - cy) > 16) {
                ctx.strokeStyle = '#fde047';
                ctx.lineWidth = 3.5 * (1 - ascendP * 0.35);
                ctx.shadowColor = '#f59e0b';
                ctx.shadowBlur = 18;
                ctx.beginPath();
                ctx.moveTo(cx, cy);
                ctx.lineTo(tg.x, tg.y);
                ctx.stroke();
              }
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 2.8 * (1 - ascendP * 0.45);
              ctx.beginPath();
              ctx.arc(tg.x, tg.y, 26 + ascendEase * 44, 0, Math.PI * 2);
              ctx.stroke();
            });

            // Penas de luz e partículas douradas
            for (let i = 0; i < 28; i++) {
              const ang = (i / 28) * Math.PI * 2 + sec * 2.2;
              const d = 28 + ascendEase * 165;
              ctx.fillStyle = i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? '#fde047' : '#7dd3fc';
              ctx.beginPath();
              ctx.arc(cx + Math.cos(ang) * d, cy + Math.sin(ang) * d, 4.6 * (1 - ascendP * 0.45), 0, Math.PI * 2);
              ctx.fill();
            }
          }
          ctx.restore();
          drawBadge(cx, cy - 118, vfx.label || '🪽⚔️ REVELAÇÃO ANGIRIS: FALEZIEL · TENACIDADE PERMANENTE!', '#ffffff', '#fef08a', masterAlpha);
          break;
        }

        // 48. KALIEL, O ARCANJO (T5 LENDÁRIO MODERNIZADO): Bênção Global Angiris (+15 Todos os Atributos aos Arcanjos + Topo do Deck) (~2.45s)
        case 'kaliel_bencao_global': {
          const allySideKey = vfx.ownerSide === 'opponent' ? 'opponent' : 'player';
          const deckPt = resolveZonePoint(`[data-deck-zone="${allySideKey}"]`, { x: vw * 0.14, y: vh * 0.72 });
          const handPt = resolveZonePoint(`[data-hand-zone="${allySideKey}"]`, { x: vw * 0.5, y: vh * 0.85 });

          // Golden cathedral light wash across arena
          const wash = Math.sin(p * Math.PI) * 0.34;
          const gWash = ctx.createRadialGradient(src.x, src.y, 18, vw * 0.5, vh * 0.5, Math.max(vw, vh) * 0.85);
          gWash.addColorStop(0, `rgba(255, 251, 235, ${wash * 1.3})`);
          gWash.addColorStop(0.45, `rgba(251, 191, 36, ${wash * 0.65})`);
          gWash.addColorStop(1, 'rgba(251, 191, 36, 0)');
          ctx.fillStyle = gWash;
          ctx.fillRect(0, 0, vw, vh);

          // Full articulated seraphic feathered wings on Kaliel
          drawArticulatedFeatheredWings(src.x, src.y - 10, 260, p, 'redeemed_divine', masterAlpha, sec);
          drawDivineMandala(src.x, src.y, 104 + Math.sin(p * Math.PI) * 32, sec * 2.6, '#fde047', '#ffffff', masterAlpha);
          drawDivineMandala(src.x, src.y, 62 + Math.sin(p * Math.PI) * 16, -sec * 3.8, '#ffffff', '#f59e0b', masterAlpha * 0.85);

          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // Descending golden cathedral light pillar on Kaliel
          const pillarW = 110 * Math.sin(Math.min(1, p * 1.4) * Math.PI);
          if (pillarW > 2) {
            const pGrad = ctx.createLinearGradient(src.x - pillarW, 0, src.x + pillarW, 0);
            pGrad.addColorStop(0, 'rgba(253, 224, 71, 0)');
            pGrad.addColorStop(0.5, 'rgba(255, 251, 235, 0.42)');
            pGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
            ctx.fillStyle = pGrad;
            ctx.fillRect(src.x - pillarW, 0, pillarW * 2, vh);
          }

          // Radiant arched celestial rays to every Archangel + Hand + Deck with descending sky beams
          const destinations = [...targets, handPt, deckPt];
          destinations.forEach((tg, idx) => {
            const dDelay = Math.min(0.24, idx * 0.045);
            const lp = Math.max(0, Math.min(1, (p - dDelay) / 0.52));
            if (lp <= 0) return;

            const cpx = (src.x + tg.x) * 0.5;
            const cpy = Math.min(src.y, tg.y) - 90;

            // Golden ribbon ray
            ctx.strokeStyle = '#fde047';
            ctx.lineWidth = 5.5 * (1 - p * 0.35);
            ctx.shadowColor = '#f59e0b';
            ctx.shadowBlur = 26;
            ctx.beginPath();
            ctx.moveTo(src.x, src.y);
            ctx.quadraticCurveTo(cpx, cpy, src.x + (tg.x - src.x) * lp, src.y + (tg.y - src.y) * lp);
            ctx.stroke();

            // Descending halo beam onto each blessed Archangel / zone
            if (lp >= 0.45) {
              const bp = (lp - 0.45) / 0.55;
              const beamG = ctx.createLinearGradient(tg.x, 0, tg.x, tg.y + 40);
              beamG.addColorStop(0, 'rgba(255, 251, 235, 0)');
              beamG.addColorStop(0.7, 'rgba(253, 224, 71, 0.48)');
              beamG.addColorStop(1, 'rgba(255, 255, 255, 0)');
              ctx.fillStyle = beamG;
              ctx.fillRect(tg.x - 24, 0, 48, tg.y + 40);

              ctx.strokeStyle = '#fef9c3';
              ctx.lineWidth = 3.2 * (1 - bp * 0.5);
              ctx.beginPath();
              ctx.arc(tg.x, tg.y, 26 + bp * 58, 0, Math.PI * 2);
              ctx.stroke();

              // Floating "+15" golden crest above Archangel units on board
              if (idx < targets.length) {
                ctx.font = '900 15px "Cinzel", system-ui, sans-serif';
                ctx.fillStyle = '#fef08a';
                ctx.textAlign = 'center';
                ctx.shadowColor = '#f59e0b';
                ctx.shadowBlur = 14;
                ctx.fillText('+15 TODOS', tg.x, tg.y - 46 - bp * 26);
              }
            }
          });

          // Ascending luminous seraphic feathers
          for (let f = 0; f < 22; f++) {
            const s = seeds[f];
            const fx = src.x + Math.cos(s.angle + sec) * (35 + p * 220 * s.dist);
            const fy = src.y + Math.sin(s.angle) * 45 - p * (90 + f * 7);
            ctx.save();
            ctx.translate(fx, fy);
            ctx.rotate(s.angle + sec * 1.8);
            ctx.fillStyle = f % 2 === 0 ? '#ffffff' : '#fde047';
            ctx.beginPath();
            ctx.ellipse(0, 0, 7.5, 2.4, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          ctx.restore();
          drawBadge(src.x, src.y - 122, vfx.label || '🪽👑 BÊNÇÃO SUPREMA DE KALIEL · +15 TODOS OS ATRIBUTOS!', '#fde047', '#ffffff', masterAlpha);
          break;
        }

        // 49. KALIEL LVL 2 (T5 LENDÁRIO MODERNIZADO): Comunhão Angiris — Constelação Dourada de Todos os Arcanjos (~2.25s)
        case 'kaliel_comunhao_angiris': {
          drawArticulatedFeatheredWings(src.x, src.y - 8, 250, p, 'redeemed_divine', masterAlpha, sec);
          drawDivineMandala(src.x, src.y, 102, sec * 3.4, '#ffffff', '#fbbf24', masterAlpha);
          ctx.save();
          ctx.globalAlpha = masterAlpha;
          const allPts = [src, ...targets];
          for (let i = 0; i < allPts.length; i++) {
            for (let j = i + 1; j < allPts.length; j++) {
              const p1 = allPts[i];
              const p2 = allPts[j];
              ctx.strokeStyle = '#fde047';
              ctx.lineWidth = 4.5;
              ctx.shadowColor = '#fbbf24';
              ctx.shadowBlur = 26;
              ctx.beginPath();
              ctx.moveTo(p1.x, p1.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.stroke();

              // Traveling communion light orb along each sacred constellation link
              const u = (p * 1.8 + i * 0.2 + j * 0.15) % 1;
              ctx.fillStyle = '#ffffff';
              ctx.beginPath();
              ctx.arc(p1.x + (p2.x - p1.x) * u, p1.y + (p2.y - p1.y) * u, 6.5, 0, Math.PI * 2);
              ctx.fill();
            }
            drawDivineMandala(allPts[i].x, allPts[i].y, 44 + Math.sin(sec * 7 + i) * 10, -sec * 2.5, '#fef9c3', '#f59e0b', masterAlpha * 0.9);
          }
          ctx.restore();
          drawBadge(src.x, src.y - 120, vfx.label || '👑🪽 COMUNHÃO ANGIRIS LVL 2 · ARCANJOS SINCRONIZADOS!', '#ffffff', '#fef08a', masterAlpha);
          break;
        }

        // 50. SANIEL, O ARCANJO LVL 2 (T5 LENDÁRIO MODERNIZADO): Ascensão Lendária (~2.35s)
        case 'saniel_ascensao_lvl2': {
          const cx = src.x;
          const cy = src.y;
          const vigA = Math.sin(p * Math.PI) * 0.44;
          const ascBg = ctx.createRadialGradient(cx, cy, 16, vw * 0.5, vh * 0.5, Math.max(vw, vh) * 0.78);
          ascBg.addColorStop(0, `rgba(253, 224, 71, ${vigA * 0.55})`);
          ascBg.addColorStop(0.45, `rgba(225, 29, 72, ${vigA * 0.35})`);
          ascBg.addColorStop(1, 'rgba(10, 5, 18, 0)');
          ctx.fillStyle = ascBg;
          ctx.fillRect(0, 0, vw, vh);

          // Pillar of Divine Judgment descending from heaven
          ctx.save();
          ctx.globalAlpha = masterAlpha;
          const beamW = 86 * Math.sin(p * Math.PI);
          if (beamW > 2) {
            const bg = ctx.createLinearGradient(cx - beamW, 0, cx + beamW, 0);
            bg.addColorStop(0, 'rgba(253, 224, 71, 0)');
            bg.addColorStop(0.5, 'rgba(255, 251, 235, 0.65)');
            bg.addColorStop(1, 'rgba(253, 224, 71, 0)');
            ctx.fillStyle = bg;
            ctx.fillRect(cx - beamW, 0, beamW * 2, vh);
          }
          ctx.restore();

          drawArticulatedFeatheredWings(cx, cy - 10, 245, p, 'redeemed_divine', masterAlpha, sec);
          drawDivineMandala(cx, cy, 88 + p * 36, -sec * 3.4, '#fde047', '#fb7185', masterAlpha);
          drawDivineMandala(cx, cy, 52 + p * 18, sec * 4.2, '#ffffff', '#f59e0b', masterAlpha * 0.85);

          ctx.save();
          ctx.globalAlpha = masterAlpha;
          for (let i = 0; i < 24; i++) {
            const ang = (i / 24) * Math.PI * 2 + sec * 3.2;
            const d = 24 + p * 135;
            ctx.fillStyle = i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? '#fde047' : '#fb7185';
            ctx.shadowColor = '#f59e0b';
            ctx.shadowBlur = 16;
            ctx.beginPath();
            ctx.arc(cx + Math.cos(ang) * d, cy + Math.sin(ang) * d - p * 35, 4.8 * (1 - p * 0.4), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
          drawBadge(cx, cy - 118, vfx.label || '🌟🪽 SANIEL LVL 2 · ASCENSÃO ARCANJO LENDÁRIA!', '#fde047', '#ffe4e6', masterAlpha);
          break;
        }

        // 51. TARGOR, O DRAGÃO (MODERNIZADO): Baforada de Dragão Negra volumétrica
        case 'targor_praga_breath': {
          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // Brilho sombrio na boca do dragão Targor
          const mawGrad = ctx.createRadialGradient(src.x, src.y, 4, src.x, src.y, 58);
          mawGrad.addColorStop(0, 'rgba(192, 132, 252, 0.95)');
          mawGrad.addColorStop(0.4, 'rgba(15, 10, 24, 0.92)');
          mawGrad.addColorStop(0.8, 'rgba(88, 28, 135, 0.45)');
          mawGrad.addColorStop(1, 'transparent');
          ctx.fillStyle = mawGrad;
          ctx.beginPath();
          ctx.arc(src.x, src.y, 58, 0, Math.PI * 2);
          ctx.fill();

          targets.forEach((tg, tIdx) => {
            const dx = tg.x - src.x;
            const dy = tg.y - src.y;
            const dist = Math.max(20, Math.hypot(dx, dy));
            const angle = Math.atan2(dy, dx);
            const coneProg = Math.min(1, p / 0.56);
            const curLen = dist * coneProg;

            // Cone de baforada negra em camadas (fumaça abissal + núcleo negro-violeta)
            ctx.save();
            ctx.translate(src.x, src.y);
            ctx.rotate(angle);

            const outerSpread = 16 + coneProg * 54;
            const blackCone = ctx.createLinearGradient(0, 0, curLen, 0);
            blackCone.addColorStop(0, 'rgba(10, 6, 16, 0.96)');
            blackCone.addColorStop(0.55, 'rgba(24, 12, 38, 0.9)');
            blackCone.addColorStop(0.85, 'rgba(88, 28, 135, 0.72)');
            blackCone.addColorStop(1, 'rgba(132, 204, 22, 0.25)');
            ctx.fillStyle = blackCone;
            ctx.shadowColor = '#581c87';
            ctx.shadowBlur = 26;
            ctx.beginPath();
            ctx.moveTo(0, -10);
            ctx.quadraticCurveTo(curLen * 0.55, -outerSpread * 0.8, curLen, -outerSpread);
            ctx.arc(curLen, 0, outerSpread, -Math.PI / 2, Math.PI / 2);
            ctx.quadraticCurveTo(curLen * 0.55, outerSpread * 0.8, 0, 10);
            ctx.closePath();
            ctx.fill();

            // Nuvens turbulentas de fogo negro rolando dentro da baforada
            for (let puff = 0; puff < 14; puff++) {
              const frac = ((puff / 14) + p * 1.45) % 1;
              if (frac > coneProg) continue;
              const px = frac * dist;
              const spread = (8 + frac * 42) * Math.sin(puff * 2.3 + sec * 7 + tIdx);
              const pr = 10 + frac * 22;
              const pGrad = ctx.createRadialGradient(px, spread, 2, px, spread, pr);
              pGrad.addColorStop(0, puff % 3 === 0 ? 'rgba(168, 85, 247, 0.75)' : 'rgba(5, 4, 10, 0.95)');
              pGrad.addColorStop(0.6, 'rgba(28, 12, 46, 0.78)');
              pGrad.addColorStop(1, 'transparent');
              ctx.fillStyle = pGrad;
              ctx.beginPath();
              ctx.arc(px, spread, pr, 0, Math.PI * 2);
              ctx.fill();
            }

            // Brasas sombrias e toxinas voando na baforada
            for (let em = 0; em < 12; em++) {
              const frac = ((em / 12) + p * 1.8) % 1;
              if (frac > coneProg) continue;
              const ex = frac * dist;
              const ey = Math.sin(em * 3.1 + sec * 10) * (10 + frac * 40);
              ctx.fillStyle = em % 3 === 0 ? '#a3e635' : em % 2 === 0 ? '#d946ef' : '#09090b';
              ctx.beginPath();
              ctx.arc(ex, ey, 3.2, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();

            // Envolvimento sombrio no impacto sobre o inimigo
            if (p >= 0.34) {
              const imp = Math.min(1, (p - 0.34) / 0.66);
              const hitGrad = ctx.createRadialGradient(tg.x, tg.y, 4, tg.x, tg.y, 58 + imp * 24);
              hitGrad.addColorStop(0, `rgba(9, 7, 16, ${0.9 * (1 - imp * 0.4)})`);
              hitGrad.addColorStop(0.55, `rgba(107, 33, 168, ${0.65 * (1 - imp * 0.5)})`);
              hitGrad.addColorStop(0.88, `rgba(132, 204, 22, ${0.42 * (1 - imp)})`);
              hitGrad.addColorStop(1, 'transparent');
              ctx.fillStyle = hitGrad;
              ctx.beginPath();
              ctx.arc(tg.x, tg.y, 58 + imp * 24, 0, Math.PI * 2);
              ctx.fill();

              ctx.strokeStyle = '#a3e635';
              ctx.lineWidth = 3 * (1 - imp * 0.5);
              ctx.beginPath();
              ctx.arc(tg.x, tg.y, 20 + imp * 46, 0, Math.PI * 2);
              ctx.stroke();
            }
          });
          ctx.restore();
          drawBadge(src.x, src.y - 90, vfx.label || '🐉🖤 BAFORADA NEGRA DE TARGOR · PRAGA (2R)!', '#a855f7', '#ecfccb', masterAlpha);
          break;
        }

        // 52A. ATLAZIEL, O ARCANJO CAÍDO (T2 SOMBRIO): Bater de Asas Fluídas espalhando Poeira Negra (PRAGA 1R)
        case 'atlaziel_plague_wings': {
          const isOppOwner = vfx.ownerSide === 'opponent';
          const sweepDir = isOppOwner ? 1 : -1;
          const dustTargets =
            targets.length > 0
              ? targets
              : [
                  { x: vw * 0.34, y: isOppOwner ? vh * 0.62 : vh * 0.36 },
                  { x: vw * 0.5, y: isOppOwner ? vh * 0.62 : vh * 0.36 },
                  { x: vw * 0.66, y: isOppOwner ? vh * 0.62 : vh * 0.36 },
                ];

          ctx.save();
          // Penumbra necrótica sutil ao abrir das asas
          const darkVig = Math.sin(p * Math.PI) * 0.42;
          const dvg = ctx.createRadialGradient(src.x, src.y, 40, src.x, src.y, Math.hypot(vw, vh) * 0.72);
          dvg.addColorStop(0, `rgba(88, 28, 135, ${darkVig * 0.34})`);
          dvg.addColorStop(0.55, `rgba(15, 7, 28, ${darkVig * 0.52})`);
          dvg.addColorStop(1, `rgba(5, 3, 10, ${darkVig * 0.78})`);
          ctx.fillStyle = dvg;
          ctx.fillRect(0, 0, vw, vh);
          ctx.restore();

          // Asas articuladas emplumadas sombrias batendo com fluidez atrás de Atlaziel
          drawArticulatedFeatheredWings(src.x, src.y - 8, 215, p, 'fallen_plague', masterAlpha, sec);

          // Golpe descendente das asas (p >= 0.34): rajada sombria + poeira negra se espalhando nos inimigos
          if (p >= 0.34) {
            const gustP = Math.min(1, (p - 0.34) / 0.66);
            const gustEase = 1 - Math.pow(1 - gustP, 2.2);
            const gustFade = gustP > 0.75 ? 1 - (gustP - 0.75) / 0.25 : 1;

            ctx.save();
            ctx.globalAlpha = masterAlpha * gustFade;

            // 3 arcos de vento sombrio varrendo do bater das asas em direção à fileira inimiga
            for (let arc = 0; arc < 3; arc++) {
              const ap = Math.max(0, Math.min(1, gustP - arc * 0.08));
              if (ap <= 0) continue;
              const distY = ap * vh * 0.36 * sweepDir;
              const arcW = 140 + ap * 240;
              ctx.strokeStyle = arc === 0 ? 'rgba(192, 132, 252, 0.55)' : 'rgba(24, 12, 38, 0.82)';
              ctx.lineWidth = (10 - arc * 2.5) * (1 - ap * 0.5);
              ctx.lineCap = 'round';
              ctx.shadowColor = '#7e22ce';
              ctx.shadowBlur = 18;
              ctx.beginPath();
              ctx.moveTo(src.x - arcW, src.y + distY * 0.72);
              ctx.quadraticCurveTo(src.x, src.y + distY * 1.18, src.x + arcW, src.y + distY * 0.72);
              ctx.stroke();
            }

            // Nuvem volumétrica de poeira negra & esporos da Praga viajando das asas até cada inimigo
            dustTargets.forEach((tg, tIdx) => {
              const particlesPerTarget = 16;
              for (let k = 0; k < particlesPerTarget; k++) {
                const seed = tIdx * 31 + k * 13;
                const startSide = k % 2 === 0 ? -1 : 1;
                const wingOriginX = src.x + startSide * (55 + (k % 5) * 28);
                const wingOriginY = src.y - 18 + (k % 4) * 10;
                const localT = Math.max(0, Math.min(1, (gustP - (k % 5) * 0.045) / 0.72));
                if (localT <= 0) continue;
                const eT = 1 - Math.pow(1 - localT, 2);

                const swirlX = Math.sin(localT * Math.PI * 2.5 + seed) * (24 + (k % 3) * 14) * (1 - localT * 0.45);
                const swirlY = Math.cos(localT * Math.PI * 2 + seed * 0.7) * 14;
                const px = wingOriginX + (tg.x - wingOriginX) * eT + swirlX;
                const py = wingOriginY + (tg.y - wingOriginY) * eT + swirlY;
                const puffR = 7 + (k % 4) * 5.5 + localT * 12;

                // Poeira negra densa + halo necrótico roxo-esverdeado
                const pg = ctx.createRadialGradient(px, py, 1, px, py, puffR);
                pg.addColorStop(0, 'rgba(9, 6, 16, 0.92)');
                pg.addColorStop(0.58, k % 3 === 0 ? 'rgba(88, 28, 135, 0.58)' : 'rgba(24, 16, 36, 0.72)');
                pg.addColorStop(1, 'transparent');
                ctx.fillStyle = pg;
                ctx.beginPath();
                ctx.arc(px, py, puffR, 0, Math.PI * 2);
                ctx.fill();

                // Micro-grão de cinza / esporo escuro cintilante
                if (k % 3 === 0) {
                  ctx.fillStyle = k % 6 === 0 ? '#c084fc' : '#84cc16';
                  ctx.beginPath();
                  ctx.arc(px + swirlX * 0.25, py - 4, 2.2, 0, Math.PI * 2);
                  ctx.fill();
                }
              }

              // Véu de Praga envolvendo cada unidade inimiga atingida
              if (gustEase >= 0.42) {
                const shroudT = Math.min(1, (gustEase - 0.42) / 0.58);
                const sg = ctx.createRadialGradient(tg.x, tg.y, 6, tg.x, tg.y, 44 + shroudT * 28);
                sg.addColorStop(0, 'rgba(12, 7, 20, 0.76)');
                sg.addColorStop(0.6, 'rgba(107, 33, 168, 0.36)');
                sg.addColorStop(1, 'transparent');
                ctx.fillStyle = sg;
                ctx.beginPath();
                ctx.arc(tg.x, tg.y, 44 + shroudT * 28, 0, Math.PI * 2);
                ctx.fill();

                ctx.strokeStyle = 'rgba(192, 132, 252, 0.72)';
                ctx.lineWidth = 2.4;
                ctx.beginPath();
                ctx.arc(tg.x, tg.y, 26 + shroudT * 30, sec * 2.2, sec * 2.2 + Math.PI * 1.45);
                ctx.stroke();
              }
            });

            ctx.restore();
          }

          drawBadge(src.x, src.y - 102, vfx.label || '🪽☠️ ATLAZIEL · ASAS DA PRAGA (1R)!', '#a855f7', '#f3e8ff', masterAlpha);
          break;
        }

        // 52B. ATLAZIEL, O ARCANJO REDIMIDO (SOMBRIO + DIVINO): Bater de Asas Celestiais emitindo Brilho Divino Ofuscante (TORPOR 1R)
        case 'atlaziel_redeemed_radiance_wings': {
          const isOppOwner = vfx.ownerSide === 'opponent';
          const lightTargets =
            targets.length > 0
              ? targets
              : [
                  { x: vw * 0.34, y: isOppOwner ? vh * 0.62 : vh * 0.36 },
                  { x: vw * 0.5, y: isOppOwner ? vh * 0.62 : vh * 0.36 },
                  { x: vw * 0.66, y: isOppOwner ? vh * 0.62 : vh * 0.36 },
                ];

          // Halo celestial sagrado atrás de Atlaziel Redimido
          drawDivineMandala(src.x, src.y - 8, 72 + Math.sin(p * Math.PI) * 18, sec * 1.8, '#fde047', '#ffffff', masterAlpha * 0.8);

          // Asas emplumadas serafins dourado-marfim batendo com fluidez
          drawArticulatedFeatheredWings(src.x, src.y - 8, 225, p, 'redeemed_divine', masterAlpha, sec);

          // Golpe descendente das asas (p >= 0.34): Brilho Divino Ofuscante (causa cegueira de TORPOR)
          if (p >= 0.34) {
            const flashP = Math.min(1, (p - 0.34) / 0.66);
            const flashCurve = Math.sin(Math.min(1, flashP * 1.15) * Math.PI);
            const maxLightR = Math.hypot(vw, vh) * 0.78;
            const lightWaveR = 28 + (1 - Math.pow(1 - flashP, 2.3)) * maxLightR;

            ctx.save();

            // 12 raios de luz divina (god-rays) irradiando de Atlaziel sobre a arena
            ctx.save();
            ctx.translate(src.x, src.y - 6);
            ctx.globalAlpha = masterAlpha * flashCurve * 0.55;
            for (let r = 0; r < 12; r++) {
              const ang = (r / 12) * Math.PI * 2 + sec * 0.25;
              const rayLen = 220 + flashP * 440;
              const rg = ctx.createLinearGradient(0, 0, Math.cos(ang) * rayLen, Math.sin(ang) * rayLen);
              rg.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
              rg.addColorStop(0.45, 'rgba(253, 224, 71, 0.45)');
              rg.addColorStop(1, 'transparent');
              ctx.fillStyle = rg;
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.lineTo(Math.cos(ang - 0.08) * rayLen, Math.sin(ang - 0.08) * rayLen);
              ctx.lineTo(Math.cos(ang + 0.08) * rayLen, Math.sin(ang + 0.08) * rayLen);
              ctx.closePath();
              ctx.fill();
            }
            ctx.restore();

            // Clarão ofuscante radial branco-dourado controlado (cegueira de Torpor)
            const glareA = flashCurve * 0.34;
            const gg = ctx.createRadialGradient(src.x, src.y, 14, src.x, src.y, maxLightR * 0.95);
            gg.addColorStop(0, `rgba(255, 255, 255, ${glareA * 2.1})`);
            gg.addColorStop(0.35, `rgba(254, 240, 138, ${glareA * 1.15})`);
            gg.addColorStop(0.75, `rgba(251, 191, 36, ${glareA * 0.4})`);
            gg.addColorStop(1, 'transparent');
            ctx.fillStyle = gg;
            ctx.fillRect(0, 0, vw, vh);

            // Anel de luz divina em expansão
            ctx.globalAlpha = masterAlpha * (1 - Math.pow(flashP, 1.8));
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = Math.max(2, 8 * (1 - flashP * 0.65));
            ctx.shadowColor = '#fbbf24';
            ctx.shadowBlur = 32;
            ctx.beginPath();
            ctx.arc(src.x, src.y, lightWaveR, 0, Math.PI * 2);
            ctx.stroke();

            // Clarões ofuscantes & anéis de desorientação de TORPOR em cada inimigo atingido
            lightTargets.forEach((tg, idx) => {
              const tDelay = 0.14 + idx * 0.04;
              if (flashP < tDelay) return;
              const tp = Math.min(1, (flashP - tDelay) / Math.max(0.25, 1 - tDelay));
              const tFade = 1 - Math.pow(tp, 1.8);

              ctx.save();
              ctx.globalAlpha = masterAlpha * tFade;

              // Estrela de clarão ofuscante nos olhos do inimigo
              const flareR = 36 + Math.sin(tp * Math.PI) * 28;
              const fg = ctx.createRadialGradient(tg.x, tg.y, 2, tg.x, tg.y, flareR);
              fg.addColorStop(0, '#ffffff');
              fg.addColorStop(0.45, 'rgba(254, 240, 138, 0.82)');
              fg.addColorStop(1, 'transparent');
              ctx.fillStyle = fg;
              ctx.beginPath();
              ctx.arc(tg.x, tg.y, flareR, 0, Math.PI * 2);
              ctx.fill();

              // Cruz luminosa de cegueira divina
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 3.2;
              ctx.shadowColor = '#fbbf24';
              ctx.shadowBlur = 22;
              const crossLen = 32 + Math.sin(tp * Math.PI) * 24;
              ctx.beginPath();
              ctx.moveTo(tg.x - crossLen, tg.y);
              ctx.lineTo(tg.x + crossLen, tg.y);
              ctx.moveTo(tg.x, tg.y - crossLen);
              ctx.lineTo(tg.x, tg.y + crossLen);
              ctx.stroke();

              // Anéis orbitais de Torpor (dourado + fúcsia etéreo)
              ctx.strokeStyle = '#fde047';
              ctx.lineWidth = 2.4;
              ctx.beginPath();
              ctx.ellipse(tg.x, tg.y - 16, 32, 11, Math.sin(sec * 5 + idx) * 0.2, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            });

            ctx.restore();
          }

          drawBadge(
            src.x,
            src.y - 102,
            vfx.label || '🪽✨ ATLAZIEL REDIMIDO · RAJADA DE LUZ DIVINA (TORPOR 1R)!',
            '#fbbf24',
            '#fffbeb',
            masterAlpha
          );
          break;
        }

        // 52B2. ATLAZIEL REDIMIDO (FIM DA RODADA DE DEFESA): Explosão de Luz Divina nas unidades com TORPOR (-11 Resistência)
        case 'atlaziel_torpor_detonation': {
          const isOppOwner = vfx.ownerSide === 'opponent';
          const detTargets =
            targets.length > 0
              ? targets
              : [{ x: vw * 0.5, y: isOppOwner ? vh * 0.64 : vh * 0.34 }];

          drawArticulatedFeatheredWings(src.x, src.y - 6, 185, p, 'redeemed_divine', masterAlpha * 0.88, sec);
          drawDivineMandala(src.x, src.y, 68, sec * 2.6, '#fde047', '#e879f9', masterAlpha * 0.72);

          ctx.save();
          ctx.globalAlpha = masterAlpha;
          detTargets.forEach((tg, idx) => {
            if (p < 0.28) {
              // Selos de Torpor dourado-violeta contraindo sobre o alvo antes de explodir
              const cp = p / 0.28;
              const ringR = 54 * (1 - cp * 0.72);
              ctx.strokeStyle = '#fde047';
              ctx.lineWidth = 3.2;
              ctx.shadowColor = '#f59e0b';
              ctx.shadowBlur = 20;
              ctx.beginPath();
              ctx.arc(tg.x, tg.y, Math.max(10, ringR), 0, Math.PI * 2);
              ctx.stroke();

              ctx.strokeStyle = '#e879f9';
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              ctx.ellipse(tg.x, tg.y, Math.max(12, ringR * 1.15), Math.max(6, ringR * 0.42), sec * 4 + idx, 0, Math.PI * 2);
              ctx.stroke();
            } else {
              // Explosão solar-violeta ofuscante (-11 Resistência)
              const ep = Math.min(1, (p - 0.28) / 0.72);
              const eEase = 1 - Math.pow(1 - ep, 2.5);
              const eFade = 1 - Math.pow(ep, 1.85);
              ctx.save();
              ctx.globalAlpha = masterAlpha * eFade;

              const blastR = 26 + eEase * 84;
              const bg = ctx.createRadialGradient(tg.x, tg.y, 4, tg.x, tg.y, blastR);
              bg.addColorStop(0, '#ffffff');
              bg.addColorStop(0.35, 'rgba(254, 240, 138, 0.92)');
              bg.addColorStop(0.7, 'rgba(217, 70, 239, 0.58)');
              bg.addColorStop(1, 'transparent');
              ctx.fillStyle = bg;
              ctx.beginPath();
              ctx.arc(tg.x, tg.y, blastR, 0, Math.PI * 2);
              ctx.fill();

              // Estrela radiante de 8 pontas
              ctx.save();
              ctx.translate(tg.x, tg.y);
              ctx.rotate(ep * 0.6);
              ctx.fillStyle = '#ffffff';
              ctx.shadowColor = '#fbbf24';
              ctx.shadowBlur = 24;
              for (let s = 0; s < 8; s++) {
                const ang = (s * Math.PI) / 4;
                const len = (s % 2 === 0 ? 64 : 38) * (0.45 + (1 - ep * 0.4));
                ctx.save();
                ctx.rotate(ang);
                ctx.beginPath();
                ctx.moveTo(0, -4.5);
                ctx.lineTo(len, 0);
                ctx.lineTo(0, 4.5);
                ctx.lineTo(-8, 0);
                ctx.closePath();
                ctx.fill();
                ctx.restore();
              }
              ctx.restore();

              // Duplo anel expansivo (dourado + violeta)
              ctx.strokeStyle = '#fef08a';
              ctx.lineWidth = 4.5 * (1 - ep * 0.65);
              ctx.beginPath();
              ctx.arc(tg.x, tg.y, 20 + eEase * 74, 0, Math.PI * 2);
              ctx.stroke();

              ctx.strokeStyle = '#e879f9';
              ctx.lineWidth = 2.8 * (1 - ep * 0.65);
              ctx.beginPath();
              ctx.arc(tg.x, tg.y, 12 + eEase * 56, 0, Math.PI * 2);
              ctx.stroke();

              // Estilhaços de luz divina
              for (let k = 0; k < 12; k++) {
                const ang = (k / 12) * Math.PI * 2 + idx * 0.4;
                const d = 16 + eEase * 72;
                ctx.fillStyle = k % 2 === 0 ? '#ffffff' : '#fde047';
                ctx.beginPath();
                ctx.arc(tg.x + Math.cos(ang) * d, tg.y + Math.sin(ang) * d, 3.2 * (1 - ep * 0.5), 0, Math.PI * 2);
                ctx.fill();
              }

              ctx.restore();
            }
          });
          ctx.restore();

          drawBadge(
            src.x,
            src.y - 102,
            vfx.label || '🪽💥 ATLAZIEL REDIMIDO · EXPLOSÃO DE TORPOR (-11 RESISTÊNCIA)!',
            '#fbbf24',
            '#fffbeb',
            masterAlpha
          );
          break;
        }

        // 52C. ATLAZIEL (T2 SOMBRIO / REDIMIDO): Execução de inimigos com Praga (≤ 18 Vida) + Sifão de +1 Poder por abate
        case 'atlaziel_fallen_execute': {
          const isRedeemedExec = Boolean(vfx.label?.toLowerCase().includes('redimido'));
          drawArticulatedFeatheredWings(
            src.x,
            src.y - 6,
            195,
            p,
            isRedeemedExec ? 'redeemed_divine' : 'fallen_plague',
            masterAlpha,
            sec
          );
          drawDivineMandala(
            src.x,
            src.y,
            72,
            -sec * 3.0,
            isRedeemedExec ? '#fbbf24' : '#e879f9',
            isRedeemedExec ? '#ffffff' : '#84cc16',
            masterAlpha * 0.78
          );
          ctx.save();
          ctx.globalAlpha = masterAlpha;
          targets.forEach((tg, idx) => {
            // Guilhotina / Ceifa Abissal descendo sobre o alvo
            const drop = Math.min(1, p / 0.48);
            const dropEase = 1 - Math.pow(1 - drop, 3);
            const bladeY = tg.y - 104 * (1 - dropEase);
            ctx.strokeStyle = isRedeemedExec ? '#fde047' : '#e879f9';
            ctx.lineWidth = 5.5;
            ctx.shadowColor = isRedeemedExec ? '#f59e0b' : '#a855f7';
            ctx.shadowBlur = 26;
            ctx.beginPath();
            ctx.moveTo(tg.x - 44, bladeY - 38);
            ctx.lineTo(tg.x + 44, bladeY + 38);
            ctx.moveTo(tg.x + 44, bladeY - 38);
            ctx.lineTo(tg.x - 44, bladeY + 38);
            ctx.stroke();

            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.arc(tg.x, tg.y, 28 + p * 40, 0, Math.PI * 2);
            ctx.stroke();

            // Sifão de Poder (+1 PODER por inimigo executado voando do alvo de volta até Atlaziel)
            if (p >= 0.44) {
              const sp = Math.min(1, (p - 0.44) / 0.52);
              const sEase = 1 - Math.pow(1 - sp, 2.4);
              const ctrlX = (tg.x + src.x) * 0.5 + (idx % 2 === 0 ? -64 : 64);
              const ctrlY = (tg.y + src.y) * 0.5 - 32;
              const mt = 1 - sEase;
              const ox = mt * mt * tg.x + 2 * mt * sEase * ctrlX + sEase * sEase * src.x;
              const oy = mt * mt * tg.y + 2 * mt * sEase * ctrlY + sEase * sEase * src.y;

              ctx.fillStyle = isRedeemedExec ? '#fef08a' : '#f0abfc';
              ctx.shadowColor = isRedeemedExec ? '#fbbf24' : '#d946ef';
              ctx.shadowBlur = 22;
              ctx.beginPath();
              ctx.arc(ox, oy, 9.5 * (1 - sp * 0.25), 0, Math.PI * 2);
              ctx.fill();
            }
          });
          ctx.restore();
          drawBadge(
            src.x,
            src.y - 102,
            vfx.label || '🪽💀 ATLAZIEL · EXECUÇÃO DA PRAGA (≤18 VIDA)!',
            isRedeemedExec ? '#fbbf24' : '#d946ef',
            '#fee2e2',
            masterAlpha
          );
          break;
        }

        // 53. BARELIO, O CARCEREIRO (MODERNIZADO - T4 SOMBRIO): Fenda Abissal + Correntes Forjadas + Jaula de Ferro
        case 'barelio_chains_imprison': {
          const tg = targets[0] || { x: vw * 0.5, y: vh * 0.35 };
          const shootPhase = Math.min(1, p / 0.36);
          const pullPhase = p < 0.42 ? 0 : Math.min(1, (p - 0.42) / 0.58);
          const easePull = 1 - Math.pow(1 - pullPhase, 3);

          const destX = src.x;
          const destY = src.y - 48;

          const chainTipX =
            p < 0.42
              ? src.x + (tg.x - src.x) * shootPhase
              : tg.x + (destX - tg.x) * easePull;
          const chainTipY =
            p < 0.42
              ? src.y + (tg.y - src.y) * shootPhase
              : tg.y + (destY - tg.y) * easePull;

          // Vinheta sombria abissal
          ctx.save();
          const vA = Math.sin(p * Math.PI) * 0.42;
          const vG = ctx.createRadialGradient(src.x, src.y, 24, src.x, src.y, Math.max(vw, vh) * 0.72);
          vG.addColorStop(0, `rgba(147, 51, 234, ${vA * 0.55})`);
          vG.addColorStop(0.6, `rgba(24, 9, 38, ${vA * 0.85})`);
          vG.addColorStop(1, `rgba(9, 4, 18, ${vA})`);
          ctx.fillStyle = vG;
          ctx.fillRect(0, 0, vw, vh);
          ctx.restore();

          drawDivineMandala(src.x, src.y, 92 + Math.sin(p * Math.PI) * 16, -sec * 3.4, '#a855f7', '#f43f5e', masterAlpha);
          drawShackleCollar(ctx, src.x, src.y, 34, sec * 1.4, masterAlpha);

          if (p >= 0.3) {
            drawDivineMandala(tg.x, tg.y, 62 * (1 - pullPhase * 0.35), sec * 2.8, '#ef4444', '#a855f7', masterAlpha * 0.72);
          }

          // 3 Correntes forjadas abissais conectando Barelio ao inimigo capturado
          drawForgedAbyssalChain(ctx, src.x - 18, src.y, chainTipX - 14, chainTipY, -42, sec * 1.3, masterAlpha, {
            primaryColor: '#9333ea',
            highlightColor: '#e9d5ff',
            glowColor: '#a855f7',
            siphonParticles: 4,
          });
          drawForgedAbyssalChain(ctx, src.x + 18, src.y, chainTipX + 14, chainTipY, 42, sec * 1.3 + 0.5, masterAlpha, {
            primaryColor: '#9333ea',
            highlightColor: '#e9d5ff',
            glowColor: '#a855f7',
            siphonParticles: 4,
          });
          drawForgedAbyssalChain(ctx, src.x, src.y, chainTipX, chainTipY, 0, sec * 1.4 + 1.1, masterAlpha, {
            primaryColor: '#d946ef',
            highlightColor: '#fae8ff',
            glowColor: '#e879f9',
            linkLength: 17,
            linkWidth: 9,
            siphonParticles: 5,
          });

          // Jaula de ferro abissal com trava explosiva ao fechar no alvo
          if (p >= 0.26) {
            ctx.save();
            ctx.globalAlpha = masterAlpha;
            const scale = 1 - easePull * 0.36;
            const cageW = 96 * scale;
            const cageH = 126 * scale;

            // Pulso de tranca ao aprisionar
            const slamFlash = Math.max(0, 1 - Math.abs(p - 0.42) / 0.14);
            if (slamFlash > 0.02) {
              ctx.strokeStyle = '#f0abfc';
              ctx.lineWidth = 5 * slamFlash;
              ctx.shadowColor = '#e879f9';
              ctx.shadowBlur = 26;
              ctx.beginPath();
              ctx.arc(chainTipX, chainTipY, 42 + (1 - slamFlash) * 76, 0, Math.PI * 2);
              ctx.stroke();
            }

            ctx.fillStyle = 'rgba(24, 9, 38, 0.78)';
            ctx.strokeStyle = '#e879f9';
            ctx.lineWidth = 3.6;
            ctx.shadowColor = '#a855f7';
            ctx.shadowBlur = 24;
            ctx.beginPath();
            ctx.roundRect(chainTipX - cageW / 2, chainTipY - cageH / 2, cageW, cageH, 10);
            ctx.fill();
            ctx.stroke();

            ctx.strokeStyle = '#d8b4fe';
            ctx.lineWidth = 2.6;
            for (let b = -2; b <= 2; b++) {
              const bx = chainTipX + (b * cageW) / 5.2;
              ctx.beginPath();
              ctx.moveTo(bx, chainTipY - cageH / 2);
              ctx.lineTo(bx, chainTipY + cageH / 2);
              ctx.stroke();
            }

            drawForgedAbyssalChain(
              ctx,
              chainTipX - cageW / 2,
              chainTipY - cageH / 2,
              chainTipX + cageW / 2,
              chainTipY + cageH / 2,
              0,
              sec,
              masterAlpha,
              { linkSpacing: 11, linkLength: 12, linkWidth: 6, siphonParticles: 0 }
            );
            drawForgedAbyssalChain(
              ctx,
              chainTipX + cageW / 2,
              chainTipY - cageH / 2,
              chainTipX - cageW / 2,
              chainTipY + cageH / 2,
              0,
              sec,
              masterAlpha,
              { linkSpacing: 11, linkLength: 12, linkWidth: 6, siphonParticles: 0 }
            );

            drawShackleCollar(ctx, chainTipX, chainTipY, 24 * scale, -sec * 1.8, masterAlpha);
            ctx.restore();
          }

          drawBadge(
            src.x,
            src.y - 112,
            vfx.label || '⛓️🌑 BARELIO · PRISIONEIRO ACORRENTADO NO ABISMO!',
            '#a855f7',
            '#f3e8ff',
            masterAlpha
          );
          break;
        }

        // 54. BARELIO, O CARCEREIRO (MODERNIZADO): Usurpação Abissal (-10 HP ao prisioneiro / absorção letal)
        case 'barelio_usurp_tick': {
          const cx = src.x;
          const cy = src.y;
          const prisonerPt =
            (vfx.sourceId && getElementCenter(`[data-barelio-captor-id="${vfx.sourceId}"]`)) ||
            targets[0] || { x: cx, y: cy - 64 };

          drawDivineMandala(cx, cy, 80 + Math.sin(p * Math.PI) * 18, -sec * 4.2, '#a855f7', '#ef4444', masterAlpha);
          drawForgedAbyssalChain(ctx, cx - 12, cy, prisonerPt.x - 10, prisonerPt.y, -24, sec * 2.1, masterAlpha, {
            primaryColor: '#e11d48',
            highlightColor: '#fecdd3',
            glowColor: '#f43f5e',
            siphonParticles: 6,
          });
          drawForgedAbyssalChain(ctx, cx + 12, cy, prisonerPt.x + 10, prisonerPt.y, 24, sec * 2.1 + 0.5, masterAlpha, {
            primaryColor: '#a855f7',
            highlightColor: '#f5d0fe',
            glowColor: '#d946ef',
            siphonParticles: 6,
          });
          drawShackleCollar(ctx, prisonerPt.x, prisonerPt.y, 22, -sec * 2.5, masterAlpha);

          ctx.save();
          ctx.globalAlpha = masterAlpha;
          // Onda de drenagem vital convergindo do prisioneiro para Barelio
          const siphonG = ctx.createRadialGradient(cx, cy, 6, cx, cy, 78);
          siphonG.addColorStop(0, 'rgba(244, 63, 94, 0.58)');
          siphonG.addColorStop(0.55, 'rgba(168, 85, 247, 0.35)');
          siphonG.addColorStop(1, 'transparent');
          ctx.fillStyle = siphonG;
          ctx.beginPath();
          ctx.arc(cx, cy, 78, 0, Math.PI * 2);
          ctx.fill();

          for (let i = 0; i < 18; i++) {
            const ang = (i / 18) * Math.PI * 2 + sec * 4.6;
            const r = Math.max(6, 86 * (1 - p));
            ctx.fillStyle = i % 2 === 0 ? '#f0abfc' : '#fb7185';
            ctx.shadowColor = '#e11d48';
            ctx.shadowBlur = 12;
            ctx.beginPath();
            ctx.arc(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, 4.6, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
          drawBadge(cx, cy - 100, vfx.label || '⛓️🩸 USURPAÇÃO ABISSAL DE BARELIO (-10 VIDA)!', '#a855f7', '#ffe4e6', masterAlpha);
          break;
        }

        // 55. PASSIVA CORTE DAS FADAS: Milagre Feérico (+2 Vida Rosa ao líder e +75% Poder às Fadas)
        case 'corte_das_fadas_miracle': {
          const allySideKey = vfx.ownerSide === 'opponent' ? 'opponent' : 'player';
          const hpPt = resolveZonePoint(
            `[data-hp-bar="${allySideKey}"]`,
            { x: vw * 0.14, y: allySideKey === 'opponent' ? vh * 0.14 : vh * 0.86 }
          );
          drawWingPair(hpPt.x, hpPt.y, 165, Math.min(1, p / 0.45), '#f472b6', '#fbcfe8', masterAlpha);
          drawDivineMandala(hpPt.x, hpPt.y, 76, sec * 3, '#f472b6', '#fde047', masterAlpha);
          ctx.save();
          ctx.globalAlpha = masterAlpha;
          targets.forEach((tg) => {
            ctx.strokeStyle = '#f472b6';
            ctx.lineWidth = 4;
            ctx.shadowColor = '#ec4899';
            ctx.shadowBlur = 22;
            ctx.beginPath();
            ctx.moveTo(hpPt.x, hpPt.y);
            ctx.lineTo(tg.x, tg.y);
            ctx.stroke();

            ctx.strokeStyle = '#fbcfe8';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(tg.x, tg.y, 28 + p * 34, 0, Math.PI * 2);
            ctx.stroke();
          });
          ctx.restore();
          drawBadge(
            vw * 0.5,
            vh * 0.48,
            vfx.label || '🧚💖 CORTE DAS FADAS · +2 VIDA ROSA & +75% PODER ÀS FADAS!',
            '#f472b6',
            '#fdf2f8',
            masterAlpha
          );
          break;
        }

        // 56. GANGNYR (T3 SOMBRIO): Golpe Sangrento (aplica Sangramento por 2 rodadas)
        case 'gangnyr_bleed_slash': {
          const tg = targets[0] || { x: vw * 0.5, y: vh * 0.35 };
          drawDivineMandala(src.x, src.y, 72, -sec * 3, '#e11d48', '#a855f7', masterAlpha);
          ctx.save();
          ctx.globalAlpha = masterAlpha;
          const slashProg = Math.min(1, p / 0.45);
          ctx.strokeStyle = '#fb7185';
          ctx.lineWidth = 6 * (1 - p * 0.3);
          ctx.shadowColor = '#e11d48';
          ctx.shadowBlur = 22;
          ctx.beginPath();
          ctx.moveTo(tg.x - 48, tg.y - 44);
          ctx.lineTo(tg.x - 48 + 96 * slashProg, tg.y - 44 + 88 * slashProg);
          ctx.stroke();

          for (let i = 0; i < 12; i++) {
            const ang = (i / 12) * Math.PI * 2 + sec * 3.5;
            const r = 12 + p * 54;
            ctx.fillStyle = i % 2 === 0 ? '#f43f5e' : '#a855f7';
            ctx.beginPath();
            ctx.arc(tg.x + Math.cos(ang) * r, tg.y + Math.sin(ang) * r, 4, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
          drawBadge(src.x, src.y - 92, vfx.label || '🩸🗡️ GANGNYR · SANGRAMENTO APLICADO (2 RODADAS)!', '#f43f5e', '#ffe4e6', masterAlpha);
          break;
        }

        // 57. GANGNYR / HEMORRAGIA (MODERNIZADO): Despertar Frenético de ATAQUE-DUPLO até o fim da rodada seguinte
        case 'gangnyr_hemorrhage_burst': {
          drawDivineMandala(src.x, src.y, 78 + Math.sin(p * Math.PI) * 18, sec * 4.4, '#ef4444', '#f97316', masterAlpha * 0.85);
          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // Fluxos carmesins da vítima de Hemorragia convergindo em Gangnyr
          targets.forEach((tg) => {
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 4.5 * (1 - p * 0.4);
            ctx.shadowColor = '#dc2626';
            ctx.shadowBlur = 24;
            ctx.beginPath();
            ctx.arc(tg.x, tg.y, 24 + p * 58, 0, Math.PI * 2);
            ctx.stroke();

            if (Math.hypot(tg.x - src.x, tg.y - src.y) > 20) {
              ctx.strokeStyle = '#fb7185';
              ctx.lineWidth = 3.5;
              ctx.setLineDash([12, 6]);
              ctx.lineDashOffset = sec * 115;
              ctx.beginPath();
              ctx.moveTo(tg.x, tg.y);
              ctx.lineTo(src.x, src.y);
              ctx.stroke();
              ctx.setLineDash([]);
            }
          });

          // Cortes duplos cruzados (ATAQUE-DUPLO) + ondas de frenesi escarlate-dourado sobre Gangnyr
          if (p >= 0.22) {
            const sp = Math.min(1, (p - 0.22) / 0.78);
            const slash1 = Math.min(1, sp / 0.35);
            const slash2 = Math.max(0, Math.min(1, (sp - 0.2) / 0.35));

            // 1º corte em arco escarlate
            ctx.strokeStyle = '#f43f5e';
            ctx.lineWidth = 8.5 * (1 - sp * 0.45);
            ctx.lineCap = 'round';
            ctx.shadowColor = '#ef4444';
            ctx.shadowBlur = 26;
            ctx.beginPath();
            ctx.moveTo(src.x - 72, src.y - 62);
            ctx.quadraticCurveTo(src.x, src.y - 16, src.x - 72 + 144 * slash1, src.y - 62 + 124 * slash1);
            ctx.stroke();

            // 2º corte em arco dourado-carmesim (Ataque-Duplo!)
            if (slash2 > 0) {
              ctx.strokeStyle = '#fbbf24';
              ctx.lineWidth = 7.5 * (1 - sp * 0.45);
              ctx.shadowColor = '#f97316';
              ctx.shadowBlur = 28;
              ctx.beginPath();
              ctx.moveTo(src.x + 72, src.y - 62);
              ctx.quadraticCurveTo(src.x, src.y - 16, src.x + 72 - 144 * slash2, src.y - 62 + 124 * slash2);
              ctx.stroke();
            }

            // Onda de choque de velocidade frenética
            ctx.strokeStyle = '#fda4af';
            ctx.lineWidth = Math.max(1.5, 5 * (1 - sp));
            ctx.beginPath();
            ctx.arc(src.x, src.y, 28 + sp * 96, 0, Math.PI * 2);
            ctx.stroke();
          }

          ctx.restore();
          drawBadge(
            src.x,
            src.y - 102,
            vfx.label || '🩸⚔️ HEMORRAGIA · GANGNYR DESPERTOU ATAQUE-DUPLO!',
            '#ef4444',
            '#fef08a',
            masterAlpha
          );
          break;
        }

        // 58. HAMELIA, A FADA PÚTRIDA (MODERNIZADO - T4 SOMBRIO): Véu Furtivo + Jatos de Néctar Ácido + Poças de Corrosão
        case 'hamelia_putrid_corrosion': {
          const wingOpen = Math.min(1, p / 0.36);
          drawWingPair(src.x, src.y, 182 * (0.75 + wingOpen * 0.25), wingOpen, '#a3e635', '#9333ea', masterAlpha);
          drawDivineMandala(src.x, src.y, 78 + Math.sin(p * Math.PI) * 16, -sec * 3.4, '#a3e635', '#c084fc', masterAlpha);

          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // Véu sombrio de Furtividade envolvendo Hamelia
          const veilG = ctx.createRadialGradient(src.x, src.y, 12, src.x, src.y, 82);
          veilG.addColorStop(0, 'rgba(88, 28, 135, 0.45)');
          veilG.addColorStop(0.65, 'rgba(132, 204, 22, 0.28)');
          veilG.addColorStop(1, 'transparent');
          ctx.fillStyle = veilG;
          ctx.beginPath();
          ctx.arc(src.x, src.y, 82, 0, Math.PI * 2);
          ctx.fill();

          targets.forEach((tg, idx) => {
            const beamProg = Math.min(1, p / 0.44);
            const dx = tg.x - src.x;
            const dy = tg.y - src.y;
            const dist = Math.hypot(dx, dy) || 1;
            const nx = -dy / dist;
            const ny = dx / dist;

            // Fluxo sinuoso de néctar pútrido
            ctx.strokeStyle = '#a3e635';
            ctx.lineWidth = Math.max(3, 12 * (1 - p * 0.38));
            ctx.lineCap = 'round';
            ctx.shadowColor = '#84cc16';
            ctx.shadowBlur = 24;
            ctx.beginPath();
            const steps = 22;
            for (let s = 0; s <= steps; s++) {
              const t = (s / steps) * beamProg;
              const sway = Math.sin(t * Math.PI * 3.5 - sec * 9 + idx * 1.4) * 18 * Math.sin(t * Math.PI);
              const px = src.x + dx * t + nx * sway;
              const py = src.y + dy * t + ny * sway;
              if (s === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();

            // Núcleo ácido esmeralda-púrpura
            ctx.strokeStyle = '#e879f9';
            ctx.lineWidth = Math.max(1.5, 4.5 * (1 - p * 0.35));
            ctx.stroke();

            // Poça corrosiva borbulhante + estilhaços de armadura derretendo no alvo
            if (p >= 0.34) {
              const imp = Math.min(1, (p - 0.34) / 0.66);
              const acidG = ctx.createRadialGradient(tg.x, tg.y, 4, tg.x, tg.y, 62);
              acidG.addColorStop(0, 'rgba(190, 242, 100, 0.85)');
              acidG.addColorStop(0.5, 'rgba(132, 204, 22, 0.48)');
              acidG.addColorStop(0.85, 'rgba(147, 51, 234, 0.25)');
              acidG.addColorStop(1, 'transparent');
              ctx.fillStyle = acidG;
              ctx.beginPath();
              ctx.arc(tg.x, tg.y, 62, 0, Math.PI * 2);
              ctx.fill();

              ctx.strokeStyle = '#bef264';
              ctx.lineWidth = Math.max(1.6, 4.5 * (1 - imp * 0.5));
              ctx.beginPath();
              ctx.arc(tg.x, tg.y, 22 + imp * 48, 0, Math.PI * 2);
              ctx.stroke();

              for (let b = 0; b < 8; b++) {
                const ba = (b / 8) * Math.PI * 2 + sec * 2.2;
                const br = 14 + ((imp * 1.4 + b * 0.13) % 1) * 40;
                ctx.fillStyle = b % 2 === 0 ? '#d9f99d' : '#c084fc';
                ctx.beginPath();
                ctx.arc(tg.x + Math.cos(ba) * br, tg.y + Math.sin(ba) * br - imp * 26, 3.8 * (1 - imp * 0.4), 0, Math.PI * 2);
                ctx.fill();
              }
            }
          });
          ctx.restore();
          drawBadge(
            src.x,
            src.y - 100,
            vfx.label || '🧚🧪 HAMELIA · FURTIVO & CORROSÃO PÚTRIDA (2 RODADAS)!',
            '#84cc16',
            '#ecfccb',
            masterAlpha
          );
          break;
        }

        // 58. CELIA (BÔNUS DE COMPRA GELO): Gelo e flocos de neve giratórios na unidade beneficiada
        case 'celia_frost_bonus': {
          const tx = primaryTarget.x;
          const ty = primaryTarget.y;
          ctx.save();
          ctx.globalAlpha = masterAlpha;

          const haloG = ctx.createRadialGradient(tx, ty, 6, tx, ty, 88);
          haloG.addColorStop(0, 'rgba(240, 249, 255, 0.92)');
          haloG.addColorStop(0.45, 'rgba(56, 189, 248, 0.55)');
          haloG.addColorStop(1, 'transparent');
          ctx.fillStyle = haloG;
          ctx.beginPath();
          ctx.arc(tx, ty, 88, 0, Math.PI * 2);
          ctx.fill();

          // Anel de geada cristalina expandindo
          ctx.strokeStyle = '#bae6fd';
          ctx.lineWidth = 3.2 * (1 - p * 0.45);
          ctx.shadowColor = '#38bdf8';
          ctx.shadowBlur = 20;
          ctx.beginPath();
          ctx.arc(tx, ty, 20 + p * 68, 0, Math.PI * 2);
          ctx.stroke();

          // 8 flocos de neve detalhados de 6 pontas rodopiando ao redor da unidade
          for (let f = 0; f < 8; f++) {
            const ang = (f / 8) * Math.PI * 2 + sec * 2.4;
            const dist = 26 + Math.sin(p * Math.PI) * 44 + (f % 2) * 12;
            const fx = tx + Math.cos(ang) * dist;
            const fy = ty + Math.sin(ang) * dist - p * 22;
            const sz = f % 2 === 0 ? 13 : 9;
            ctx.save();
            ctx.translate(fx, fy);
            ctx.rotate(sec * (f % 2 === 0 ? 3.2 : -2.6) + f);
            ctx.strokeStyle = f % 2 === 0 ? '#ffffff' : '#7dd3fc';
            ctx.lineWidth = 2;
            for (let b = 0; b < 6; b++) {
              const ba = (b * Math.PI) / 3;
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.lineTo(Math.cos(ba) * sz, Math.sin(ba) * sz);
              ctx.stroke();
            }
            ctx.restore();
          }

          ctx.restore();
          drawBadge(
            tx,
            ty - 92,
            vfx.label || '❄️✨ BÔNUS DE CELIA · +5 PODER (CLASSE GELO)!',
            '#38bdf8',
            '#e0f2fe',
            masterAlpha
          );
          break;
        }

        // 59. CELIA (BARREIRA MÁGICA DE IMUNIDADE A GELO): Escudo hexagonal glacial bloqueando dano de Gelo
        case 'celia_ice_barrier': {
          const tx = primaryTarget.x;
          const ty = primaryTarget.y;
          const r = 64 + Math.sin(Math.min(1, p * 2.5) * Math.PI * 0.5) * 14;
          ctx.save();
          ctx.translate(tx, ty);
          ctx.globalAlpha = masterAlpha;

          // Cúpula hexagonal translúcida de gelo arcano
          const bGrad = ctx.createRadialGradient(-16, -16, 4, 0, 0, r * 1.15);
          bGrad.addColorStop(0, 'rgba(240, 249, 255, 0.65)');
          bGrad.addColorStop(0.55, 'rgba(56, 189, 248, 0.34)');
          bGrad.addColorStop(1, 'rgba(186, 230, 253, 0.92)');
          ctx.fillStyle = bGrad;
          ctx.strokeStyle = '#e0f2fe';
          ctx.lineWidth = 4;
          ctx.shadowColor = '#22d3ee';
          ctx.shadowBlur = 28;
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3 - Math.PI / 6;
            const px = Math.cos(a) * r;
            const py = Math.sin(a) * r;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Malha rúnica interna e reflexo diagonal prismático
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.68)';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3 - Math.PI / 6;
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(a) * r * 0.88, Math.sin(a) * r * 0.88);
          }
          ctx.stroke();

          // Estilhaços de gelo ricocheteando na barreira
          for (let s = 0; s < 10; s++) {
            const a = (s / 10) * Math.PI * 2 + sec * 1.6;
            const d = r + 6 + p * 34;
            ctx.fillStyle = s % 2 === 0 ? '#ffffff' : '#67e8f9';
            ctx.beginPath();
            ctx.arc(Math.cos(a) * d, Math.sin(a) * d, 3.2 * (1 - p * 0.5), 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
          drawBadge(
            tx,
            ty - r - 22,
            vfx.label || '❄️🛡️ BARREIRA MÁGICA · CELIA IMUNE A GELO!',
            '#38bdf8',
            '#f0f9ff',
            masterAlpha
          );
          break;
        }

        // 60. VILMA (BÔNUS DE COMPRA FOGO): Chamas e brasas envolventes na unidade beneficiada
        case 'vilma_fire_bonus': {
          const tx = primaryTarget.x;
          const ty = primaryTarget.y;
          ctx.save();
          ctx.globalAlpha = masterAlpha;

          const haloG = ctx.createRadialGradient(tx, ty, 6, tx, ty, 90);
          haloG.addColorStop(0, 'rgba(254, 240, 138, 0.94)');
          haloG.addColorStop(0.45, 'rgba(249, 115, 22, 0.62)');
          haloG.addColorStop(0.82, 'rgba(220, 38, 38, 0.25)');
          haloG.addColorStop(1, 'transparent');
          ctx.fillStyle = haloG;
          ctx.beginPath();
          ctx.arc(tx, ty, 90, 0, Math.PI * 2);
          ctx.fill();

          // Anel de fogo em espiral subindo
          ctx.strokeStyle = '#fb923c';
          ctx.lineWidth = 3.5 * (1 - p * 0.45);
          ctx.shadowColor = '#f97316';
          ctx.shadowBlur = 22;
          ctx.beginPath();
          ctx.arc(tx, ty, 20 + p * 68, 0, Math.PI * 2);
          ctx.stroke();

          // Línguas de chama e brasas ascendendo ao redor da unidade
          for (let f = 0; f < 12; f++) {
            const ang = (f / 12) * Math.PI * 2 + sec * 3.2;
            const dist = 24 + Math.sin(p * Math.PI) * 36;
            const fx = tx + Math.cos(ang) * dist;
            const fy = ty + Math.sin(ang) * dist * 0.65 - p * 44;
            ctx.fillStyle = f % 3 === 0 ? '#fef08a' : f % 2 === 0 ? '#fb923c' : '#ef4444';
            ctx.beginPath();
            ctx.moveTo(fx, fy - 12);
            ctx.quadraticCurveTo(fx + 7, fy, fx, fy + 7);
            ctx.quadraticCurveTo(fx - 7, fy, fx, fy - 12);
            ctx.fill();
          }

          ctx.restore();
          drawBadge(
            tx,
            ty - 92,
            vfx.label || '🔥✨ BÔNUS DE VILMA · +5 PODER (CLASSE FOGO)!',
            '#f97316',
            '#fef3c7',
            masterAlpha
          );
          break;
        }

        // 61. VILMA (BARREIRA MÁGICA DE IMUNIDADE A FOGO): Escudo hexagonal flamejante bloqueando dano de Fogo
        case 'vilma_fire_barrier': {
          const tx = primaryTarget.x;
          const ty = primaryTarget.y;
          const r = 64 + Math.sin(Math.min(1, p * 2.5) * Math.PI * 0.5) * 14;
          ctx.save();
          ctx.translate(tx, ty);
          ctx.globalAlpha = masterAlpha;

          const bGrad = ctx.createRadialGradient(-14, -14, 4, 0, 0, r * 1.15);
          bGrad.addColorStop(0, 'rgba(254, 240, 138, 0.68)');
          bGrad.addColorStop(0.55, 'rgba(249, 115, 22, 0.36)');
          bGrad.addColorStop(1, 'rgba(239, 68, 68, 0.92)');
          ctx.fillStyle = bGrad;
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 4;
          ctx.shadowColor = '#f97316';
          ctx.shadowBlur = 28;
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3 - Math.PI / 6;
            const px = Math.cos(a) * r;
            const py = Math.sin(a) * r;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.strokeStyle = 'rgba(254, 240, 138, 0.72)';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3 - Math.PI / 6;
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(a) * r * 0.88, Math.sin(a) * r * 0.88);
          }
          ctx.stroke();

          // Brasas ricocheteando na barreira flamejante
          for (let s = 0; s < 10; s++) {
            const a = (s / 10) * Math.PI * 2 + sec * 2.1;
            const d = r + 6 + p * 34;
            ctx.fillStyle = s % 2 === 0 ? '#fef08a' : '#fb923c';
            ctx.beginPath();
            ctx.arc(Math.cos(a) * d, Math.sin(a) * d, 3.4 * (1 - p * 0.5), 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
          drawBadge(
            tx,
            ty - r - 22,
            vfx.label || '🔥🛡️ BARREIRA MÁGICA · VILMA IMUNE A FOGO!',
            '#f97316',
            '#fef3c7',
            masterAlpha
          );
          break;
        }

        // 62. MAGO UHR: Animação mágica arcana nele mesmo ao comprar a carta extra
        case 'mago_uhr_draw_arcana': {
          const cx = src.x;
          const cy = src.y;
          const pulse = Math.sin(p * Math.PI);
          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // Brilho arcano violeta-dourado envolvendo o próprio Mago Uhr
          const auraG = ctx.createRadialGradient(cx, cy, 6, cx, cy, 86);
          auraG.addColorStop(0, 'rgba(255, 255, 255, 0.88)');
          auraG.addColorStop(0.35, 'rgba(167, 139, 250, 0.65)');
          auraG.addColorStop(0.75, 'rgba(251, 191, 36, 0.28)');
          auraG.addColorStop(1, 'transparent');
          ctx.fillStyle = auraG;
          ctx.beginPath();
          ctx.arc(cx, cy, 86, 0, Math.PI * 2);
          ctx.fill();

          // Círculo mágico arcano girando sobre Mago Uhr
          drawDivineMandala(cx, cy, 52 + pulse * 14, sec * 3.4, '#c084fc', '#fde047', masterAlpha * 0.92);

          // 6 páginas/cartas luminosas etéreas emergindo em espiral ao redor dele
          for (let pg = 0; pg < 6; pg++) {
            const ang = (pg / 6) * Math.PI * 2 + sec * 2.6;
            const dist = 28 + pulse * 26;
            const px = cx + Math.cos(ang) * dist;
            const py = cy + Math.sin(ang) * dist * 0.7 - p * 34;
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(ang + Math.PI / 2);
            ctx.fillStyle = pg % 2 === 0 ? 'rgba(254, 240, 138, 0.9)' : 'rgba(196, 181, 253, 0.9)';
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.2;
            ctx.shadowColor = '#a855f7';
            ctx.shadowBlur = 12;
            ctx.fillRect(-5, -7, 10, 14);
            ctx.strokeRect(-5, -7, 10, 14);
            ctx.restore();
          }

          ctx.restore();
          drawBadge(
            cx,
            cy - 88,
            vfx.label || '🧙‍♂️✨ MAGO UHR · COMPRA ARCANA EXTRA!',
            '#c084fc',
            '#fef3c7',
            masterAlpha
          );
          break;
        }

        // 63. GOUGH: Forja estática ao gerar a Flecha Elétrica
        case 'gough_arrow_forge': {
          const cx = src.x;
          const cy = src.y;
          ctx.save();
          ctx.globalAlpha = masterAlpha;
          const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, 74);
          g.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
          g.addColorStop(0.4, 'rgba(34, 211, 238, 0.6)');
          g.addColorStop(0.8, 'rgba(250, 204, 21, 0.25)');
          g.addColorStop(1, 'transparent');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(cx, cy, 74, 0, Math.PI * 2);
          ctx.fill();

          for (let b = 0; b < 6; b++) {
            const ang = (b / 6) * Math.PI * 2 + sec * 5;
            drawBolt(cx, cy, cx + Math.cos(ang) * 52, cy + Math.sin(ang) * 52, b % 2 === 0 ? '#22d3ee' : '#fde047', 2.4, masterAlpha, sec + b);
          }
          ctx.restore();
          drawBadge(cx, cy - 86, vfx.label || '🏹⚡ GOUGH · FLECHA ELÉTRICA FORJADA!', '#22d3ee', '#ecfeff', masterAlpha);
          break;
        }

        // 64. HEROX, O VIGILANTE (T3 CÓSMICO): Espada Cósmica golpeando e partindo a unidade executada ao meio!
        case 'herox_cosmic_execute': {
          const tx = primaryTarget.x;
          const ty = primaryTarget.y;
          const cardW = (primaryTarget.w || 114) * 0.92;
          const cardH = (primaryTarget.h || 156) * 0.92;

          ctx.save();
          // Penumbra estelar galáctica
          const vigA = Math.sin(p * Math.PI) * 0.44;
          const vg = ctx.createRadialGradient(tx, ty, 30, tx, ty, Math.hypot(vw, vh) * 0.65);
          vg.addColorStop(0, `rgba(99, 102, 241, ${vigA * 0.4})`);
          vg.addColorStop(0.55, `rgba(15, 10, 42, ${vigA * 0.6})`);
          vg.addColorStop(1, `rgba(4, 3, 14, ${vigA * 0.85})`);
          ctx.fillStyle = vg;
          ctx.fillRect(0, 0, vw, vh);
          ctx.restore();

          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // Fase 1 (p < 0.56): Materialização e golpe diagonal fulminante da Espada Cósmica
          const swingP = Math.min(1, Math.max(0, (p - 0.16) / 0.28));
          const swingEase = swingP < 0.5 ? 4 * swingP * swingP * swingP : 1 - Math.pow(-2 * swingP + 2, 3) / 2;
          const swordFade = p > 0.62 ? Math.max(0, 1 - (p - 0.62) / 0.22) : Math.min(1, p / 0.16);

          if (swordFade > 0.02) {
            ctx.save();
            ctx.globalAlpha = masterAlpha * swordFade;
            // Deslocamento da espada ao longo do plano de corte diagonal (-38 deg)
            const startX = tx - 140;
            const startY = ty - 145;
            const endX = tx + 110;
            const endY = ty + 115;
            const sx = startX + (endX - startX) * swingEase;
            const sy = startY + (endY - startY) * swingEase;

            ctx.translate(sx, sy);
            ctx.rotate(Math.PI * 0.26);

            // Aura nebulosa da Espada Cósmica
            ctx.shadowColor = '#38bdf8';
            ctx.shadowBlur = 32;

            // Lâmina forjada em estrelas (longa, facetada, ponta cristalina)
            const bladeG = ctx.createLinearGradient(0, -110, 0, 110);
            bladeG.addColorStop(0, '#ffffff');
            bladeG.addColorStop(0.25, '#67e8f9');
            bladeG.addColorStop(0.6, '#818cf8');
            bladeG.addColorStop(1, '#c084fc');
            ctx.fillStyle = bladeG;
            ctx.beginPath();
            ctx.moveTo(0, 125); // ponta da espada
            ctx.lineTo(13, 86);
            ctx.lineTo(10, -68);
            ctx.lineTo(-10, -68);
            ctx.lineTo(-13, 86);
            ctx.closePath();
            ctx.fill();

            // Núcleo branco-estelar central da lâmina
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(0, 118);
            ctx.lineTo(0, -62);
            ctx.stroke();

            // Estrelas internas ao longo da lâmina
            for (let st = 0; st < 4; st++) {
              ctx.fillStyle = '#ffffff';
              ctx.beginPath();
              ctx.arc(0, -35 + st * 38, 2.6, 0, Math.PI * 2);
              ctx.fill();
            }

            // Guarda cósmica em crescente dourado-violeta + punho
            ctx.fillStyle = '#fde047';
            ctx.strokeStyle = '#e0f2fe';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(-36, -68);
            ctx.quadraticCurveTo(0, -82, 36, -68);
            ctx.quadraticCurveTo(0, -56, -36, -68);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#312e81';
            ctx.fillRect(-5, -108, 10, 38);
            ctx.fillStyle = '#38bdf8';
            ctx.beginPath();
            ctx.arc(0, -112, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          // Fase 2 & 3 (p >= 0.34): Fenda galáctica diagonal + Carta visualmente partida em duas metades se separando!
          if (p >= 0.34) {
            const cutP = Math.min(1, (p - 0.34) / 0.66);
            const splitEase = 1 - Math.pow(1 - cutP, 2.4);
            const sep = splitEase * 32;
            const halfFade = cutP > 0.72 ? 1 - (cutP - 0.72) / 0.28 : 1;

            // Desenha as duas metades diagonais da carta executada deslizando e se separando
            [-1, 1].forEach((side) => {
              ctx.save();
              ctx.globalAlpha = masterAlpha * halfFade * 0.92;
              const dx = side * sep * 0.78;
              const dy = -side * sep * 0.62;
              ctx.translate(tx + dx, ty + dy);
              ctx.rotate(side * splitEase * 0.12);

              // Clip diagonal separando a metade superior-esquerda da metade inferior-direita
              ctx.beginPath();
              if (side < 0) {
                ctx.moveTo(-cardW, -cardH);
                ctx.lineTo(cardW, -cardH);
                ctx.lineTo(-cardW, cardH);
              } else {
                ctx.moveTo(cardW, -cardH);
                ctx.lineTo(cardW, cardH);
                ctx.lineTo(-cardW, cardH);
              }
              ctx.closePath();
              ctx.clip();

              const halfG = ctx.createLinearGradient(-cardW / 2, -cardH / 2, cardW / 2, cardH / 2);
              halfG.addColorStop(0, 'rgba(30, 27, 75, 0.85)');
              halfG.addColorStop(0.5, 'rgba(79, 70, 229, 0.48)');
              halfG.addColorStop(1, 'rgba(15, 23, 42, 0.88)');
              ctx.fillStyle = halfG;
              ctx.strokeStyle = '#67e8f9';
              ctx.lineWidth = 3;
              ctx.shadowColor = '#818cf8';
              ctx.shadowBlur = 18;
              ctx.beginPath();
              ctx.roundRect(-cardW / 2, -cardH / 2, cardW, cardH, 10);
              ctx.fill();
              ctx.stroke();
              ctx.restore();
            });

            // Fenda luminosa galáctica rasgando o centro do golpe
            ctx.save();
            ctx.globalAlpha = masterAlpha * (1 - cutP * 0.45);
            const riftLen = 155 + splitEase * 48;
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = Math.max(2, 13 * (1 - cutP * 0.65));
            ctx.lineCap = 'round';
            ctx.shadowColor = '#38bdf8';
            ctx.shadowBlur = 34;
            ctx.beginPath();
            ctx.moveTo(tx - riftLen * 0.68, ty + riftLen * 0.68);
            ctx.lineTo(tx + riftLen * 0.68, ty - riftLen * 0.68);
            ctx.stroke();

            ctx.strokeStyle = '#c084fc';
            ctx.lineWidth = Math.max(1.5, 22 * (1 - cutP * 0.75));
            ctx.globalAlpha = masterAlpha * 0.45 * (1 - cutP * 0.5);
            ctx.beginPath();
            ctx.moveTo(tx - riftLen * 0.72, ty + riftLen * 0.72);
            ctx.lineTo(tx + riftLen * 0.72, ty - riftLen * 0.72);
            ctx.stroke();

            // Onda de choque cósmica + poeira estelar explodindo do corte
            ctx.globalAlpha = masterAlpha * (1 - cutP);
            ctx.strokeStyle = '#67e8f9';
            ctx.lineWidth = 4 * (1 - cutP * 0.6);
            ctx.beginPath();
            ctx.arc(tx, ty, 24 + splitEase * 128, 0, Math.PI * 2);
            ctx.stroke();

            for (let k = 0; k < 22; k++) {
              const ang = (k / 22) * Math.PI * 2 + sec * 1.4;
              const dist = 16 + splitEase * (65 + (k % 4) * 26);
              ctx.fillStyle = k % 3 === 0 ? '#ffffff' : k % 2 === 0 ? '#38bdf8' : '#e879f9';
              ctx.beginPath();
              ctx.arc(tx + Math.cos(ang) * dist, ty + Math.sin(ang) * dist, 3.6 * (1 - cutP * 0.55), 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          }

          ctx.restore();
          drawBadge(tx, ty - 98, vfx.label || '🌌⚔️ ESPADA CÓSMICA DE HEROX · EXECUTADO!', '#818cf8', '#e0f2fe', masterAlpha);
          break;
        }

        // 65. INARIEL, O ARCANJO (T3 FOGO): Bater de Asas Flamejantes Articuladas lançando Rajada de Fogo (-5 Dano + Queimadura)
        case 'inariel_fire_wings': {
          const isOppOwner = vfx.ownerSide === 'opponent';
          const sweepDir = isOppOwner ? 1 : -1;
          const fireTargets =
            targets.length > 0
              ? targets
              : [
                  { x: vw * 0.34, y: isOppOwner ? vh * 0.62 : vh * 0.36 },
                  { x: vw * 0.5, y: isOppOwner ? vh * 0.62 : vh * 0.36 },
                  { x: vw * 0.66, y: isOppOwner ? vh * 0.62 : vh * 0.36 },
                ];

          // Calor incandescente radial atrás de Inariel
          ctx.save();
          const heatVig = Math.sin(p * Math.PI) * 0.34;
          const hg = ctx.createRadialGradient(src.x, src.y, 24, src.x, src.y, Math.hypot(vw, vh) * 0.65);
          hg.addColorStop(0, `rgba(254, 240, 138, ${heatVig * 0.85})`);
          hg.addColorStop(0.45, `rgba(234, 88, 12, ${heatVig * 0.55})`);
          hg.addColorStop(1, 'transparent');
          ctx.fillStyle = hg;
          ctx.fillRect(0, 0, vw, vh);
          ctx.restore();

          // Asas articuladas emplumadas flamejantes batendo com fluidez (mesma anatomia fluida de Atlaziel em paleta solar_fire)
          drawArticulatedFeatheredWings(src.x, src.y - 8, 224, p, 'solar_fire', masterAlpha, sec);

          // Golpe descendente das asas (p >= 0.34): rajada flamejante e brasas espiralando em todos os inimigos
          if (p >= 0.34) {
            const gustP = Math.min(1, (p - 0.34) / 0.66);
            const gustEase = 1 - Math.pow(1 - gustP, 2.2);
            const gustFade = gustP > 0.76 ? 1 - (gustP - 0.76) / 0.24 : 1;

            ctx.save();
            ctx.globalAlpha = masterAlpha * gustFade;

            // 3 arcos de rajada flamejante varrendo das asas rumo à mesa inimiga
            for (let arc = 0; arc < 3; arc++) {
              const ap = Math.max(0, Math.min(1, gustP - arc * 0.08));
              if (ap <= 0) continue;
              const distY = ap * vh * 0.38 * sweepDir;
              const arcW = 148 + ap * 255;
              ctx.strokeStyle = arc === 0 ? '#fef08a' : arc === 1 ? '#fb923c' : '#ef4444';
              ctx.lineWidth = (12 - arc * 2.8) * (1 - ap * 0.45);
              ctx.lineCap = 'round';
              ctx.shadowColor = '#f97316';
              ctx.shadowBlur = 24;
              ctx.beginPath();
              ctx.moveTo(src.x - arcW, src.y + distY * 0.7);
              ctx.quadraticCurveTo(src.x, src.y + distY * 1.22, src.x + arcW, src.y + distY * 0.7);
              ctx.stroke();
            }

            // Labaredas e brasas ardentes convergindo sobre cada unidade inimiga
            fireTargets.forEach((tg, tIdx) => {
              const embers = 16;
              for (let k = 0; k < embers; k++) {
                const seed = tIdx * 29 + k * 17;
                const startSide = k % 2 === 0 ? -1 : 1;
                const wingOriginX = src.x + startSide * (56 + (k % 5) * 30);
                const wingOriginY = src.y - 16 + (k % 4) * 10;
                const localT = Math.max(0, Math.min(1, (gustP - (k % 5) * 0.04) / 0.7));
                if (localT <= 0) continue;
                const eT = 1 - Math.pow(1 - localT, 2.1);

                const swirlX = Math.sin(localT * Math.PI * 3 + seed) * (22 + (k % 3) * 12) * (1 - localT * 0.4);
                const swirlY = Math.cos(localT * Math.PI * 2.2 + seed) * 12;
                const px = wingOriginX + (tg.x - wingOriginX) * eT + swirlX;
                const py = wingOriginY + (tg.y - wingOriginY) * eT + swirlY;
                const flameR = 6 + (k % 4) * 4.5 + localT * 8;

                const fg = ctx.createRadialGradient(px, py, 1, px, py, flameR);
                fg.addColorStop(0, '#ffffff');
                fg.addColorStop(0.38, '#fef08a');
                fg.addColorStop(0.72, 'rgba(249, 115, 22, 0.78)');
                fg.addColorStop(1, 'transparent');
                ctx.fillStyle = fg;
                ctx.beginPath();
                ctx.arc(px, py, flameR, 0, Math.PI * 2);
                ctx.fill();
              }

              // Anel de impacto em chamas + Queimadura em cada inimigo
              if (gustEase >= 0.4) {
                const impT = Math.min(1, (gustEase - 0.4) / 0.6);
                const ig = ctx.createRadialGradient(tg.x, tg.y, 4, tg.x, tg.y, 46 + impT * 28);
                ig.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
                ig.addColorStop(0.5, 'rgba(239, 68, 68, 0.52)');
                ig.addColorStop(1, 'transparent');
                ctx.fillStyle = ig;
                ctx.beginPath();
                ctx.arc(tg.x, tg.y, 46 + impT * 28, 0, Math.PI * 2);
                ctx.fill();

                ctx.strokeStyle = '#fb923c';
                ctx.lineWidth = 3;
                ctx.shadowColor = '#ef4444';
                ctx.shadowBlur = 18;
                ctx.beginPath();
                ctx.arc(tg.x, tg.y, 24 + impT * 34, 0, Math.PI * 2);
                ctx.stroke();
              }
            });

            ctx.restore();
          }

          drawBadge(src.x, src.y - 104, vfx.label || '🔥🪽 INARIEL · RAJADA FLAMEJANTE (-5 DANO + QUEIMADURA)!', '#f97316', '#fef08a', masterAlpha);
          break;
        }

        // 66. UMAEL, O ARCANJO (T3 ELÉTRICO): Rajada Elétrica pré-ataque ao desafiar com ENFRENTAR (-7 Dano + ELETRIFICADO 1R)
        case 'umael_enfrentar_bolt': {
          const tx = primaryTarget.x;
          const ty = primaryTarget.y;

          // Asas elétricas dourado-ciano abrindo atrás de Umael
          drawWingPair(src.x, src.y, 132, Math.min(1, p / 0.35), '#fde047', '#22d3ee', masterAlpha * 0.85);

          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // Núcleo carregado em Umael
          const coreG = ctx.createRadialGradient(src.x, src.y, 3, src.x, src.y, 52);
          coreG.addColorStop(0, '#ffffff');
          coreG.addColorStop(0.45, 'rgba(253, 224, 71, 0.85)');
          coreG.addColorStop(0.8, 'rgba(34, 211, 238, 0.45)');
          coreG.addColorStop(1, 'transparent');
          ctx.fillStyle = coreG;
          ctx.beginPath();
          ctx.arc(src.x, src.y, 52, 0, Math.PI * 2);
          ctx.fill();

          // 3 raios entrelaçados de alta voltagem disparados para o alvo desafiado
          const boltProg = Math.min(1, p / 0.34);
          const curX = src.x + (tx - src.x) * boltProg;
          const curY = src.y + (ty - src.y) * boltProg;
          drawBolt(src.x, src.y, curX, curY, '#ffffff', 7.5 * (1 - p * 0.35), masterAlpha, sec * 1.4);
          drawBolt(src.x - 10, src.y, curX + 8, curY, '#22d3ee', 4.5, masterAlpha * 0.95, sec * 1.9 + 2.1);
          drawBolt(src.x + 10, src.y, curX - 8, curY, '#fde047', 4.2, masterAlpha * 0.92, sec * 2.2 + 4.7);

          // Sobrecarga elétrica + gaiola de ELETRIFICADO no alvo desafiado
          if (p >= 0.25) {
            const impP = Math.min(1, (p - 0.25) / 0.75);
            const ig = ctx.createRadialGradient(tx, ty, 4, tx, ty, 58 + impP * 28);
            ig.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
            ig.addColorStop(0.4, 'rgba(34, 211, 238, 0.65)');
            ig.addColorStop(0.75, 'rgba(250, 204, 21, 0.32)');
            ig.addColorStop(1, 'transparent');
            ctx.fillStyle = ig;
            ctx.beginPath();
            ctx.arc(tx, ty, 58 + impP * 28, 0, Math.PI * 2);
            ctx.fill();

            // 2 anéis de choque elétricos + arcos estáticos orbitais
            for (let r = 0; r < 2; r++) {
              ctx.strokeStyle = r === 0 ? '#22d3ee' : '#fde047';
              ctx.lineWidth = Math.max(1.8, (5 - r * 1.5) * (1 - impP * 0.55));
              ctx.shadowColor = '#22d3ee';
              ctx.shadowBlur = 22;
              ctx.beginPath();
              ctx.arc(tx, ty, 24 + impP * (58 + r * 24), 0, Math.PI * 2);
              ctx.stroke();
            }

            for (let b = 0; b < 6; b++) {
              const a1 = (b / 6) * Math.PI * 2 + sec * 6;
              const a2 = a1 + 0.95;
              drawBolt(
                tx + Math.cos(a1) * 42,
                ty + Math.sin(a1) * 52,
                tx + Math.cos(a2) * 42,
                ty + Math.sin(a2) * 52,
                b % 2 === 0 ? '#67e8f9' : '#fef08a',
                2.4,
                masterAlpha * (1 - impP * 0.4),
                sec + b * 1.3
              );
            }
          }

          ctx.restore();
          drawBadge(tx, ty - 92, vfx.label || '⚡🪽 RAJADA ELÉTRICA DE UMAEL · -7 DANO + ELETRIFICADO!', '#22d3ee', '#fef08a', masterAlpha);
          break;
        }

        // 67. MILTON (T3 TELÚRICO): Bênção de Pedras Flutuantes (+10 Ataque permanente)
        case 'milton_stone_blessing': {
          const tx = primaryTarget.x;
          const ty = primaryTarget.y;
          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // Anel tectônico ascendente sob o aliado fortalecido
          const glowG = ctx.createRadialGradient(tx, ty, 6, tx, ty, 78);
          glowG.addColorStop(0, 'rgba(217, 249, 157, 0.58)');
          glowG.addColorStop(0.5, 'rgba(132, 204, 22, 0.34)');
          glowG.addColorStop(0.85, 'rgba(180, 83, 9, 0.25)');
          glowG.addColorStop(1, 'transparent');
          ctx.fillStyle = glowG;
          ctx.beginPath();
          ctx.arc(tx, ty, 78, 0, Math.PI * 2);
          ctx.fill();

          // Onda tectônica dupla
          for (let r = 0; r < 2; r++) {
            const rp = Math.max(0, Math.min(1, p - r * 0.14));
            ctx.strokeStyle = r === 0 ? '#a3e635' : '#f59e0b';
            ctx.lineWidth = Math.max(2, 5.5 * (1 - rp * 0.6));
            ctx.shadowColor = '#84cc16';
            ctx.shadowBlur = 18;
            ctx.beginPath();
            ctx.ellipse(tx, ty + 16, 26 + rp * 64, 14 + rp * 32, 0, 0, Math.PI * 2);
            ctx.stroke();
          }

          // 12 pedrinhas telúricas esculpidas orbitando e levitando ao redor do alvo
          for (let k = 0; k < 12; k++) {
            const ang = (k / 12) * Math.PI * 2 + sec * 3.4;
            const orbitR = 36 + Math.sin(p * Math.PI) * 28 + (k % 3) * 8;
            const px = tx + Math.cos(ang) * orbitR;
            const py = ty + 32 - p * 74 + Math.sin(ang) * 18;
            const rockSz = 4.5 + (k % 3) * 2.2;
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(ang * 1.4);
            ctx.fillStyle = k % 3 === 0 ? '#d97706' : k % 2 === 0 ? '#a8a29e' : '#78716c';
            ctx.strokeStyle = '#bef264';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(-rockSz, -rockSz * 0.4);
            ctx.lineTo(0, -rockSz);
            ctx.lineTo(rockSz, -rockSz * 0.2);
            ctx.lineTo(rockSz * 0.7, rockSz * 0.8);
            ctx.lineTo(-rockSz * 0.8, rockSz * 0.7);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }

          ctx.restore();
          drawBadge(tx, ty - 92, vfx.label || '🪨⚔️ FORÇA TELÚRICA DE MILTON · +10 ATAQUE!', '#a3e635', '#fef3c7', masterAlpha);
          break;
        }

        // 68. A LÂMINA DO INVERNO (T4 GELO): Crio-gênese Completa em Todos os Inimigos (-6 Vida + Congelar 2r)
        case 'lamina_criogenese': {
          const waveP = Math.max(0, Math.min(1, (p - 0.14) / 0.66));
          const waveEase = 1 - Math.pow(1 - waveP, 2.5);
          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // Vinheta glacial ártica
          const vigA = Math.sin(p * Math.PI) * 0.36;
          const vg = ctx.createRadialGradient(src.x, src.y, 20, src.x, src.y, Math.max(vw, vh) * 0.72);
          vg.addColorStop(0, `rgba(224, 242, 254, ${vigA})`);
          vg.addColorStop(0.5, `rgba(14, 165, 233, ${vigA * 0.55})`);
          vg.addColorStop(1, 'transparent');
          ctx.fillStyle = vg;
          ctx.fillRect(0, 0, vw, vh);

          // Mandala de gelo rúnica na Lâmina do Inverno
          drawDivineMandala(src.x, src.y, 74 + Math.sin(p * Math.PI) * 20, sec * 3.8, '#e0f2fe', '#06b6d4', masterAlpha);

          // Onda de choque criogênica dupla + anel hexagonal expandindo da lâmina
          if (waveP > 0) {
            for (let r = 0; r < 2; r++) {
              const rp = Math.max(0, Math.min(1, waveP - r * 0.11));
              const rad = 24 + rp * Math.hypot(vw, vh) * 0.56;
              ctx.strokeStyle = r === 0 ? '#f0f9ff' : '#22d3ee';
              ctx.lineWidth = Math.max(1.8, (6.5 - r * 2) * (1 - rp * 0.6));
              ctx.shadowColor = '#06b6d4';
              ctx.shadowBlur = 22;
              ctx.beginPath();
              ctx.arc(src.x, src.y, rad, 0, Math.PI * 2);
              ctx.stroke();
            }
          }

          // Prismas de gelo multifacetados + fraturas congelando cada inimigo
          targets.forEach((tg, idx) => {
            const imp = Math.max(0, Math.min(1, (p - 0.22 - idx * 0.04) / 0.62));
            if (imp <= 0) return;

            const cg = ctx.createRadialGradient(tg.x, tg.y, 4, tg.x, tg.y, 72);
            cg.addColorStop(0, 'rgba(240, 249, 255, 0.94)');
            cg.addColorStop(0.45, 'rgba(56, 189, 248, 0.6)');
            cg.addColorStop(1, 'transparent');
            ctx.fillStyle = cg;
            ctx.beginPath();
            ctx.arc(tg.x, tg.y, 72, 0, Math.PI * 2);
            ctx.fill();

            // Prismas glaciais facetados emergindo em volta do inimigo
            ctx.shadowColor = '#22d3ee';
            ctx.shadowBlur = 16;
            for (let sp = 0; sp < 6; sp++) {
              const sa = (sp / 6) * Math.PI * 2 + 0.25;
              const len = 30 + imp * 32;
              const tipX = tg.x + Math.cos(sa) * len;
              const tipY = tg.y + Math.sin(sa) * len;
              const baseX = tg.x + Math.cos(sa) * 14;
              const baseY = tg.y + Math.sin(sa) * 14;
              const leftX = tg.x + Math.cos(sa - 0.17) * 18;
              const leftY = tg.y + Math.sin(sa - 0.17) * 18;
              const rightX = tg.x + Math.cos(sa + 0.17) * 18;
              const rightY = tg.y + Math.sin(sa + 0.17) * 18;

              ctx.fillStyle = 'rgba(224, 242, 254, 0.85)';
              ctx.beginPath();
              ctx.moveTo(baseX, baseY);
              ctx.lineTo(leftX, leftY);
              ctx.lineTo(tipX, tipY);
              ctx.closePath();
              ctx.fill();

              ctx.fillStyle = 'rgba(14, 165, 233, 0.72)';
              ctx.beginPath();
              ctx.moveTo(baseX, baseY);
              ctx.lineTo(tipX, tipY);
              ctx.lineTo(rightX, rightY);
              ctx.closePath();
              ctx.fill();

              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 1.4;
              ctx.beginPath();
              ctx.moveTo(baseX, baseY);
              ctx.lineTo(tipX, tipY);
              ctx.stroke();
            }
          });

          // Nevasca de cristais atravessando a tela
          for (let fl = 0; fl < 24; fl++) {
            const fx = (src.x + Math.cos(fl * 2.4 + sec * 1.4) * (40 + waveEase * 340) + vw) % vw;
            const fy = (src.y + Math.sin(fl * 1.9 + sec * 1.1) * (30 + waveEase * 240) + vh) % vh;
            ctx.fillStyle = fl % 2 === 0 ? '#ffffff' : '#67e8f9';
            ctx.beginPath();
            ctx.arc(fx, fy, 2.6 + (fl % 3), 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
          drawBadge(src.x, src.y - 102, vfx.label || '❄️🗡️ CRIO-GÊNESE DA LÂMINA DO INVERNO (-6 VIDA + CONGELAR 2R)!', '#38bdf8', '#e0f2fe', masterAlpha);
          break;
        }

        // 69. CAVALEIRO SEM NOME (T4 DIVINO - NOVO): Égide de Tenacidade Coletiva para Todos os Aliados
        case 'cavaleiro_tenacidade_onda': {
          const waveP = Math.min(1, p / 0.58);
          ctx.save();
          ctx.globalAlpha = masterAlpha;

          drawDivineMandala(src.x, src.y, 76 + Math.sin(p * Math.PI) * 18, sec * 3.2, '#fde047', '#38bdf8', masterAlpha);

          // Onda dourada-aço irradiando do Cavaleiro sem Nome
          for (let r = 0; r < 2; r++) {
            const rp = Math.max(0, Math.min(1, p - r * 0.14));
            ctx.strokeStyle = r === 0 ? '#fde047' : '#94a3b8';
            ctx.lineWidth = Math.max(2, 6.5 * (1 - rp * 0.55));
            ctx.shadowColor = '#f59e0b';
            ctx.shadowBlur = 22;
            ctx.beginPath();
            ctx.arc(src.x, src.y, 26 + rp * 340, 0, Math.PI * 2);
            ctx.stroke();
          }

          // Vínculos de égide + escudos hexagonais de Tenacidade em cada aliado
          targets.forEach((tg) => {
            if (Math.hypot(tg.x - src.x, tg.y - src.y) > 16) {
              const ex = src.x + (tg.x - src.x) * waveP;
              const ey = src.y + (tg.y - src.y) * waveP;
              ctx.strokeStyle = '#fde047';
              ctx.lineWidth = 3.8 * (1 - p * 0.35);
              ctx.shadowColor = '#fbbf24';
              ctx.shadowBlur = 18;
              ctx.beginPath();
              ctx.moveTo(src.x, src.y);
              ctx.lineTo(ex, ey);
              ctx.stroke();
            }

            if (p >= 0.22) {
              const sp = (p - 0.22) / 0.78;
              const sr = 38 + Math.sin(sp * Math.PI) * 16;
              ctx.save();
              ctx.translate(tg.x, tg.y);
              ctx.strokeStyle = '#fef08a';
              ctx.fillStyle = 'rgba(251, 191, 36, 0.24)';
              ctx.lineWidth = 3.2;
              ctx.shadowColor = '#f59e0b';
              ctx.shadowBlur = 20;
              ctx.beginPath();
              ctx.moveTo(0, -sr);
              ctx.lineTo(sr * 0.85, -sr * 0.45);
              ctx.lineTo(sr * 0.72, sr * 0.48);
              ctx.lineTo(0, sr);
              ctx.lineTo(-sr * 0.72, sr * 0.48);
              ctx.lineTo(-sr * 0.85, -sr * 0.45);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
              ctx.restore();
            }
          });

          ctx.restore();
          drawBadge(src.x, src.y - 102, vfx.label || '🛡️⚔️ JURAMENTO DE TENACIDADE · ALIADOS PROTEGIDOS!', '#fbbf24', '#fef9c3', masterAlpha);
          break;
        }

        // 70. CAVALEIRO SEM NOME / FALEZIEL (NOVO): Partilha de Dano em Combate com Todos os Aliados na Mesa
        case 'cavaleiro_partilha_dano': {
          const beamP = Math.min(1, p / 0.42);
          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // Anel de absorção e redistribuição no Cavaleiro/Faleziel
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = Math.max(2, 6 * (1 - p * 0.5));
          ctx.shadowColor = '#0ea5e9';
          ctx.shadowBlur = 22;
          ctx.beginPath();
          ctx.arc(src.x, src.y, 24 + p * 54, 0, Math.PI * 2);
          ctx.stroke();

          // Elo energético dividindo o impacto igualmente entre os aliados
          targets.forEach((tg) => {
            if (Math.hypot(tg.x - src.x, tg.y - src.y) > 16) {
              const ex = src.x + (tg.x - src.x) * beamP;
              const ey = src.y + (tg.y - src.y) * beamP;
              const grad = ctx.createLinearGradient(src.x, src.y, ex, ey);
              grad.addColorStop(0, '#fde047');
              grad.addColorStop(1, '#38bdf8');
              ctx.strokeStyle = grad;
              ctx.lineWidth = 4.5 * (1 - p * 0.35);
              ctx.setLineDash([12, 6]);
              ctx.lineDashOffset = -sec * 95;
              ctx.shadowColor = '#38bdf8';
              ctx.shadowBlur = 18;
              ctx.beginPath();
              ctx.moveTo(src.x, src.y);
              ctx.lineTo(ex, ey);
              ctx.stroke();
              ctx.setLineDash([]);
            }

            if (p >= 0.24) {
              const imp = (p - 0.24) / 0.76;
              ctx.strokeStyle = '#fde047';
              ctx.lineWidth = Math.max(1.5, 4 * (1 - imp * 0.6));
              ctx.beginPath();
              ctx.arc(tg.x, tg.y, 20 + imp * 42, 0, Math.PI * 2);
              ctx.stroke();
            }
          });

          ctx.restore();
          drawBadge(src.x, src.y - 94, vfx.label || '🛡️🔗 PARTILHA DE DANO · IMPACTO DIVIDIDO ENTRE ALIADOS!', '#38bdf8', '#fef08a', masterAlpha);
          break;
        }

        // 71. GENERAL BOR (T4 FOGO - NOVO): Clamor das Chamas (+8 Poder a Todas Unidades Fogo Aliadas)
        case 'bor_fire_rally': {
          const waveP = Math.min(1, p / 0.56);
          ctx.save();
          ctx.globalAlpha = masterAlpha;

          drawDivineMandala(src.x, src.y, 74 + Math.sin(p * Math.PI) * 18, sec * 3.6, '#f97316', '#fde047', masterAlpha);

          // Onda de fogo militar irradiando de General Bor
          ctx.strokeStyle = '#fb923c';
          ctx.lineWidth = Math.max(2, 7.5 * (1 - p * 0.6));
          ctx.shadowColor = '#ea580c';
          ctx.shadowBlur = 26;
          ctx.beginPath();
          ctx.arc(src.x, src.y, 24 + p * 360, 0, Math.PI * 2);
          ctx.stroke();

          targets.forEach((tg, idx) => {
            if (Math.hypot(tg.x - src.x, tg.y - src.y) > 16) {
              const ex = src.x + (tg.x - src.x) * waveP;
              const ey = src.y + (tg.y - src.y) * waveP;
              const fg = ctx.createLinearGradient(src.x, src.y, ex, ey);
              fg.addColorStop(0, '#fde047');
              fg.addColorStop(0.5, '#f97316');
              fg.addColorStop(1, '#ef4444');
              ctx.strokeStyle = fg;
              ctx.lineWidth = 5 * (1 - p * 0.35);
              ctx.shadowColor = '#f97316';
              ctx.shadowBlur = 20;
              ctx.beginPath();
              ctx.moveTo(src.x, src.y);
              ctx.lineTo(ex, ey);
              ctx.stroke();
            }

            // Pilar ígneo + faíscas ascendentes em cada aliado de Fogo
            const halo = ctx.createRadialGradient(tg.x, tg.y, 6, tg.x, tg.y, 66);
            halo.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
            halo.addColorStop(0.5, 'rgba(249, 115, 22, 0.5)');
            halo.addColorStop(1, 'transparent');
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(tg.x, tg.y, 66, 0, Math.PI * 2);
            ctx.fill();

            for (let e = 0; e < 6; e++) {
              const ex = tg.x + Math.cos(e * 1.1 + sec * 4 + idx) * 28;
              const ey = tg.y + 30 - p * 82 - (e % 3) * 14;
              ctx.fillStyle = e % 2 === 0 ? '#fde047' : '#f97316';
              ctx.beginPath();
              ctx.arc(ex, ey, 3.4, 0, Math.PI * 2);
              ctx.fill();
            }
          });

          ctx.restore();
          drawBadge(src.x, src.y - 100, vfx.label || '🔥⚔️ COMANDO DE GENERAL BOR · +8 PODER ÀS UNIDADES FOGO!', '#f97316', '#fef3c7', masterAlpha);
          break;
        }

        // 72. ILIO (T4 CÓSMICO - NOVO): Crescimento Onírico no Sono (+5 Todos os Atributos por Rodada)
        case 'ilio_sleep_growth': {
          const cx = src.x;
          const cy = src.y;
          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // Halo onírico índigo-dourado pulsando
          const dreamG = ctx.createRadialGradient(cx, cy, 8, cx, cy, 102);
          dreamG.addColorStop(0, 'rgba(254, 249, 195, 0.85)');
          dreamG.addColorStop(0.45, 'rgba(129, 140, 248, 0.55)');
          dreamG.addColorStop(0.8, 'rgba(99, 102, 241, 0.25)');
          dreamG.addColorStop(1, 'transparent');
          ctx.fillStyle = dreamG;
          ctx.beginPath();
          ctx.arc(cx, cy, 102, 0, Math.PI * 2);
          ctx.fill();

          drawDivineMandala(cx, cy, 68 + Math.sin(p * Math.PI) * 18, sec * 2.6, '#818cf8', '#fde047', masterAlpha);

          // 3 anéis ascendentes de ganho de força envolvendo Ilio
          for (let r = 0; r < 3; r++) {
            const rp = (p * 1.4 + r * 0.28) % 1;
            const ry = cy + 48 - rp * 98;
            ctx.strokeStyle = r % 2 === 0 ? '#fde047' : '#a5b4fc';
            ctx.lineWidth = Math.max(1.5, 4 * (1 - rp * 0.5));
            ctx.shadowColor = '#818cf8';
            ctx.shadowBlur = 18;
            ctx.beginPath();
            ctx.ellipse(cx, ry, 46 + Math.sin(rp * Math.PI) * 18, 15, 0, 0, Math.PI * 2);
            ctx.stroke();
          }

          // Partículas oníricas + símbolos Zzz elevando-se enquanto a força cresce
          for (let i = 0; i < 14; i++) {
            const ang = (i / 14) * Math.PI * 2 + sec * 3;
            const dist = 24 + (1 - p) * 58;
            ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#c7d2fe';
            ctx.beginPath();
            ctx.arc(cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist, 3.6, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.font = '900 22px "Cinzel", sans-serif';
          ctx.fillStyle = '#e0e7ff';
          ctx.shadowColor = '#6366f1';
          ctx.shadowBlur = 14;
          ctx.fillText('💤', cx + 34 + Math.sin(sec * 5) * 6, cy - 18 - p * 44);
          ctx.fillText('✨', cx - 44 + Math.cos(sec * 4) * 6, cy - 10 - p * 52);

          ctx.restore();
          drawBadge(cx, cy - 100, vfx.label || '💤💪 SONO DE ILIO · +5 EM TODOS OS ATRIBUTOS!', '#818cf8', '#fef08a', masterAlpha);
          break;
        }

        // 73. KRUST (T4 ÁGUA - NOVO): Cura Vital Abissal para o Jogador (+1 Vida a cada 2 rodadas)
        case 'krust_player_heal': {
          const allySideKey = vfx.targetPlayerSide || (vfx.ownerSide === 'opponent' ? 'opponent' : 'player');
          const hpPt = resolveZonePoint(`[data-hp-bar="${allySideKey}"]`, {
            x: vw * 0.14,
            y: allySideKey === 'opponent' ? vh * 0.14 : vh * 0.86,
          });
          const travelP = Math.min(1, p / 0.56);
          const impactP = p < 0.48 ? 0 : Math.min(1, (p - 0.48) / 0.52);

          ctx.save();
          ctx.globalAlpha = masterAlpha;

          drawDivineMandala(src.x, src.y, 64, sec * 3, '#38bdf8', '#34d399', masterAlpha * 0.85);

          // 3 fitas de água luminescente serpenteando de Krust até a barra de vida do jogador
          const dx = hpPt.x - src.x;
          const dy = hpPt.y - src.y;
          const dist = Math.hypot(dx, dy) || 1;
          const nx = -dy / dist;
          const ny = dx / dist;

          for (let r = -1; r <= 1; r++) {
            ctx.strokeStyle = r === 0 ? '#34d399' : '#38bdf8';
            ctx.lineWidth = r === 0 ? 5.5 : 3.2;
            ctx.lineCap = 'round';
            ctx.shadowColor = '#10b981';
            ctx.shadowBlur = 20;
            ctx.beginPath();
            const steps = 26;
            for (let s = 0; s <= steps; s++) {
              const t = (s / steps) * travelP;
              const curve = (r * 34 + Math.sin(t * Math.PI * 3 - sec * 8 + r) * 16) * Math.sin(t * Math.PI);
              const px = src.x + dx * t + nx * curve;
              const py = src.y + dy * t + ny * curve;
              if (s === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();
          }

          // Orbe aquático-esmeralda viajando até o coração do jogador
          const orbX = src.x + dx * travelP;
          const orbY = src.y + dy * travelP;
          const og = ctx.createRadialGradient(orbX, orbY, 2, orbX, orbY, 26);
          og.addColorStop(0, '#ffffff');
          og.addColorStop(0.45, '#34d399');
          og.addColorStop(1, 'transparent');
          ctx.fillStyle = og;
          ctx.beginPath();
          ctx.arc(orbX, orbY, 26, 0, Math.PI * 2);
          ctx.fill();

          // Explosão de restauração vital na barra de Vida do jogador
          if (impactP > 0) {
            const hg = ctx.createRadialGradient(hpPt.x, hpPt.y, 4, hpPt.x, hpPt.y, 84);
            hg.addColorStop(0, 'rgba(236, 253, 245, 0.95)');
            hg.addColorStop(0.45, 'rgba(52, 211, 153, 0.65)');
            hg.addColorStop(0.8, 'rgba(56, 189, 248, 0.32)');
            hg.addColorStop(1, 'transparent');
            ctx.fillStyle = hg;
            ctx.beginPath();
            ctx.arc(hpPt.x, hpPt.y, 84, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = '#34d399';
            ctx.lineWidth = Math.max(1.8, 5 * (1 - impactP * 0.6));
            ctx.beginPath();
            ctx.arc(hpPt.x, hpPt.y, 24 + impactP * 64, 0, Math.PI * 2);
            ctx.stroke();
          }

          ctx.restore();
          drawBadge(
            Math.max(190, Math.min(vw - 190, hpPt.x + 80)),
            allySideKey === 'opponent' ? hpPt.y + 62 : hpPt.y - 62,
            vfx.label || '💧💚 MARÉ VITAL DE KRUST · +1 VIDA AO JOGADOR!',
            '#34d399',
            '#ecfdf5',
            masterAlpha
          );
          break;
        }

        // 74. PONTÍFICE DANIEL (T4 MÁGICO): Selo Sagrado de Bloqueio de Invocação (-1 Invocação Inimiga / +3 Mão)
        case 'daniel_summon_block': {
          const enemySideY = vfx.ownerSide === 'opponent' ? vh * 0.66 : vh * 0.34;
          const sealX = vw * 0.5;
          const sealY = enemySideY;
          const sealP = Math.min(1, p / 0.44);
          const lockEase = 1 - Math.pow(1 - sealP, 3);

          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // Halo sagrado em Pontífice Daniel
          drawDivineMandala(src.x, src.y, 68, sec * 3, '#fde047', '#38bdf8', masterAlpha * 0.9);

          // Feixe dourado-celeste projetado até o campo de invocação inimigo
          const beamG = ctx.createLinearGradient(src.x, src.y, sealX, sealY);
          beamG.addColorStop(0, 'rgba(253, 224, 71, 0.88)');
          beamG.addColorStop(1, 'rgba(56, 189, 248, 0.72)');
          ctx.strokeStyle = beamG;
          ctx.lineWidth = Math.max(2.5, 8 * (1 - p * 0.4));
          ctx.shadowColor = '#fbbf24';
          ctx.shadowBlur = 24;
          ctx.beginPath();
          ctx.moveTo(src.x, src.y);
          ctx.lineTo(sealX, sealY);
          ctx.stroke();

          // Barreira horizontal luminosa selando a zona inimiga
          const barW = Math.min(vw * 0.58, 420) * lockEase;
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 4.5;
          ctx.shadowColor = '#f59e0b';
          ctx.shadowBlur = 26;
          ctx.beginPath();
          ctx.moveTo(sealX - barW / 2, sealY);
          ctx.lineTo(sealX + barW / 2, sealY);
          ctx.stroke();

          // Selo circular sagrado + ícone de cadeado / cruz de bloqueio
          drawDivineMandala(sealX, sealY, 64 * lockEase, -sec * 2.8, '#fde047', '#38bdf8', masterAlpha);
          ctx.strokeStyle = '#fef9c3';
          ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.arc(sealX, sealY, 34 * lockEase, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Símbolo de bloqueio (círculo barrado dourado)
          ctx.strokeStyle = '#fb7185';
          ctx.lineWidth = 4.5;
          ctx.shadowColor = '#e11d48';
          ctx.shadowBlur = 16;
          ctx.beginPath();
          ctx.arc(sealX, sealY, 22 * lockEase, 0, Math.PI * 2);
          ctx.moveTo(sealX - 15 * lockEase, sealY - 15 * lockEase);
          ctx.lineTo(sealX + 15 * lockEase, sealY + 15 * lockEase);
          ctx.stroke();

          ctx.restore();
          drawBadge(
            sealX,
            sealY - 82,
            vfx.label || '✝️🚫 DECRETO DO PONTÍFICE DANIEL · -1 INVOCAÇÃO INIMIGA · +3 MÃO!',
            '#fde047',
            '#fef9c3',
            masterAlpha
          );
          break;
        }

        // 75. ZAEL, O ARCANJO (T4 DIVINO - NOVO): Égide Arcangélica de Imunidade a Dano Mágico & Cósmico
        case 'zael_magic_cosmic_ward': {
          const tx = primaryTarget.x || src.x;
          const ty = primaryTarget.y || src.y;
          const r = 68 + Math.sin(Math.min(1, p * 2.4) * Math.PI * 0.5) * 16;

          ctx.save();
          ctx.globalAlpha = masterAlpha;
          drawWingPair(tx, ty, 155, Math.min(1, p / 0.35), '#ffffff', '#fde047', masterAlpha * 0.9);

          // Cúpula prismática dourada-celeste
          const wg = ctx.createRadialGradient(tx, ty, 6, tx, ty, r * 1.15);
          wg.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
          wg.addColorStop(0.55, 'rgba(253, 224, 71, 0.36)');
          wg.addColorStop(1, 'rgba(192, 132, 252, 0.85)');
          ctx.fillStyle = wg;
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 4;
          ctx.shadowColor = '#fbbf24';
          ctx.shadowBlur = 28;
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3 - Math.PI / 6 + sec * 0.6;
            const px = tx + Math.cos(a) * r;
            const py = ty + Math.sin(a) * r;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Estilhaços mágicos/cósmicos ricocheteando na égide
          for (let s = 0; s < 12; s++) {
            const a = (s / 12) * Math.PI * 2 + sec * 2.4;
            const d = r + 8 + p * 42;
            ctx.fillStyle = s % 2 === 0 ? '#e879f9' : '#fef08a';
            ctx.beginPath();
            ctx.arc(tx + Math.cos(a) * d, ty + Math.sin(a) * d, 3.8 * (1 - p * 0.4), 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
          drawBadge(tx, ty - 96, vfx.label || '🪽🛡️ ZAEL · IMUNE A DANO MÁGICO & CÓSMICO!', '#fde047', '#ffffff', masterAlpha);
          break;
        }

        // =========================================================================
        // TIER 5 — ANIMAÇÕES LENDÁRIAS DE PINÁCULO
        // =========================================================================

        // 76. BARÃO WELL (T5 LENDÁRIO): Mudança de Postura da Tempestade (Bravura / Tenacidade)
        case 'barao_well_stance_shift': {
          const isAtk = vfx.metadata?.stance !== 'defense';
          const primary = isAtk ? '#fde047' : '#38bdf8';
          const accent = isAtk ? '#f97316' : '#818cf8';
          const cx = src.x;
          const cy = src.y;

          ctx.save();
          ctx.globalAlpha = masterAlpha;
          drawDivineMandala(cx, cy, 68 + Math.sin(p * Math.PI) * 22, sec * (isAtk ? 5.5 : -4.2), primary, accent, masterAlpha);

          // Twin orbiting storm lightning arcs around Barão Well
          for (let k = 0; k < 4; k++) {
            const a = (k / 4) * Math.PI * 2 + sec * 6;
            const r = 64 + Math.sin(p * Math.PI) * 18;
            drawBolt(cx, cy, cx + Math.cos(a) * r, cy + Math.sin(a) * r, primary, 3.6, masterAlpha * 0.9, sec * 2.6 + k);
          }

          if (isAtk) {
            // Blazing crossed storm sabers (Bravura)
            const sLen = 78 * Math.min(1, p / 0.35);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 6.5;
            ctx.shadowColor = '#f97316';
            ctx.shadowBlur = 28;
            ctx.beginPath();
            ctx.moveTo(cx - sLen, cy + sLen * 0.72);
            ctx.lineTo(cx + sLen, cy - sLen * 0.72);
            ctx.moveTo(cx + sLen, cy + sLen * 0.72);
            ctx.lineTo(cx - sLen, cy - sLen * 0.72);
            ctx.stroke();
          } else {
            // Interlocking octagonal storm-aegis bastion (Tenacidade)
            const r = 66 * Math.min(1, p / 0.35);
            ctx.strokeStyle = '#bae6fd';
            ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
            ctx.lineWidth = 4.2;
            ctx.shadowColor = '#38bdf8';
            ctx.shadowBlur = 28;
            ctx.beginPath();
            for (let i = 0; i < 8; i++) {
              const a = (i * Math.PI) / 4 + sec * 0.8;
              const px = cx + Math.cos(a) * r;
              const py = cy + Math.sin(a) * r;
              if (i === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
          ctx.restore();
          drawBadge(
            cx,
            cy - 102,
            vfx.label || (isAtk ? '⚡⚔️ BARÃO WELL · POSTURA DE ATAQUE (BRAVURA)!' : '⚡🛡️ BARÃO WELL · POSTURA DE DEFESA (TENACIDADE)!'),
            primary,
            '#ffffff',
            masterAlpha
          );
          break;
        }

        // 77. BARÃO WELL LVL 2 (T5 LENDÁRIO): Ascensão do Barão da Tempestade (Cura + Roubo de Vida + Raios)
        case 'barao_well_storm_ascension': {
          const cx = src.x;
          const cy = src.y;
          const vig = Math.sin(p * Math.PI) * 0.52;
          const bg = ctx.createRadialGradient(cx, cy, 18, vw * 0.5, vh * 0.5, Math.max(vw, vh) * 0.8);
          bg.addColorStop(0, `rgba(253, 224, 71, ${vig * 0.45})`);
          bg.addColorStop(0.5, `rgba(14, 165, 233, ${vig * 0.45})`);
          bg.addColorStop(1, `rgba(15, 23, 42, ${vig * 0.8})`);
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, vw, vh);

          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // Twin spiraling sky lightning columns descending into Barão Well
          const strikeP = Math.min(1, p / 0.36);
          drawBolt(cx - 60, 0, cx, cy * strikeP, '#ffffff', 9.5, masterAlpha, sec * 3.1);
          drawBolt(cx + 60, 0, cx, cy * strikeP, '#fde047', 6.5, masterAlpha, sec * 2.7 + 1);
          drawBolt(cx, 0, cx, cy * strikeP, '#38bdf8', 4.5, masterAlpha, sec * 3.5 + 2);

          // Orbiting Emerald (Cura) & Crimson (Roubo de Vida) ribbons around golden thunder mandala
          drawDivineMandala(cx, cy, 86 + Math.sin(p * Math.PI) * 28, sec * 4.5, '#fde047', '#38bdf8', masterAlpha);
          for (let orb = 0; orb < 12; orb++) {
            const a = (orb / 12) * Math.PI * 2 + sec * 4.6;
            const r = 54 + Math.sin(p * Math.PI) * 32;
            ctx.fillStyle = orb % 2 === 0 ? '#34d399' : '#fb7185';
            ctx.shadowColor = ctx.fillStyle;
            ctx.shadowBlur = 18;
            ctx.beginPath();
            ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.65, 6.2, 0, Math.PI * 2);
            ctx.fill();
          }

          if (p >= 0.42) {
            const sp = (p - 0.42) / 0.58;
            ctx.strokeStyle = '#fde047';
            ctx.lineWidth = Math.max(1.5, 6.5 * (1 - sp));
            ctx.shadowColor = '#38bdf8';
            ctx.shadowBlur = 28;
            ctx.beginPath();
            ctx.arc(cx, cy, 34 + sp * 175, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.restore();
          drawBadge(cx, cy - 116, vfx.label || '⛈️👑 BARÃO WELL LVL 2 · SENHOR DA TEMPESTADE!', '#fde047', '#ecfeff', masterAlpha);
          break;
        }

        // 78. BONETRUS (T5 LENDÁRIO): Decreto Glacial Global (+10 Poder Global — Mesa, Mão e Deck)
        case 'bonetrus_global_power_blessing': {
          const allySideKey = vfx.ownerSide === 'opponent' ? 'opponent' : 'player';
          const deckPt = resolveZonePoint(`[data-deck-zone="${allySideKey}"]`, { x: vw * 0.14, y: vh * 0.72 });
          const handPt = resolveZonePoint(`[data-hand-zone="${allySideKey}"]`, { x: vw * 0.5, y: vh * 0.86 });

          // Aurora borealis glacial sky tint
          const aur = Math.sin(p * Math.PI) * 0.36;
          const aurG = ctx.createLinearGradient(0, 0, vw, vh);
          aurG.addColorStop(0, `rgba(6, 182, 212, ${aur * 0.45})`);
          aurG.addColorStop(0.5, `rgba(129, 140, 248, ${aur * 0.32})`);
          aurG.addColorStop(1, `rgba(34, 211, 238, ${aur * 0.5})`);
          ctx.fillStyle = aurG;
          ctx.fillRect(0, 0, vw, vh);

          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // Giant hexagonal glacial crown mandala on Bonetrus
          drawDivineMandala(src.x, src.y, 94 + Math.sin(p * Math.PI) * 28, sec * 2.4, '#67e8f9', '#e0f2fe', masterAlpha);
          ctx.strokeStyle = '#a5f3fc';
          ctx.lineWidth = 4;
          ctx.shadowColor = '#06b6d4';
          ctx.shadowBlur = 30;
          const hexR = 64 + Math.sin(p * Math.PI) * 26;
          ctx.beginPath();
          for (let h = 0; h < 6; h++) {
            const a = (h * Math.PI) / 3 + sec * 0.7;
            const px = src.x + Math.cos(a) * hexR;
            const py = src.y + Math.sin(a) * hexR;
            if (h === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.stroke();

          // Aurora cryo-beams firing simultaneously to all allies + hand + deck
          const allZones = [...targets, handPt, deckPt];
          allZones.forEach((tg, idx) => {
            const lp = Math.max(0, Math.min(1, (p - idx * 0.04) / 0.46));
            if (lp <= 0) return;
            const gBeam = ctx.createLinearGradient(src.x, src.y, tg.x, tg.y);
            gBeam.addColorStop(0, '#ffffff');
            gBeam.addColorStop(0.5, '#67e8f9');
            gBeam.addColorStop(1, '#818cf8');
            ctx.strokeStyle = gBeam;
            ctx.lineWidth = 5 * (1 - p * 0.3);
            ctx.shadowColor = '#22d3ee';
            ctx.shadowBlur = 24;
            ctx.beginPath();
            ctx.moveTo(src.x, src.y);
            ctx.lineTo(src.x + (tg.x - src.x) * lp, src.y + (tg.y - src.y) * lp);
            ctx.stroke();

            if (lp >= 0.45) {
              const bp = (lp - 0.45) / 0.55;
              ctx.strokeStyle = '#cffafe';
              ctx.lineWidth = 3 * (1 - bp * 0.6);
              ctx.beginPath();
              ctx.arc(tg.x, tg.y, 24 + bp * 54, 0, Math.PI * 2);
              ctx.stroke();

              if (idx < targets.length) {
                ctx.font = '900 15px "Cinzel", system-ui, sans-serif';
                ctx.fillStyle = '#a5f3fc';
                ctx.textAlign = 'center';
                ctx.fillText('+10 PODER', tg.x, tg.y - 44 - bp * 24);
              }
            }
          });

          // Snowstorm crystalline particles across viewport
          for (let i = 0; i < 32; i++) {
            const s = seeds[i % seeds.length];
            const px = ((s.dist * vw + sec * 95 * s.speed) % vw);
            const py = ((i * 53 + p * 180) % vh);
            ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#67e8f9';
            ctx.beginPath();
            ctx.arc(px, py, 2.8 + (i % 3), 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
          drawBadge(src.x, src.y - 118, vfx.label || '❄️👑 BONETRUS · +10 PODER GLOBAL A TODOS OS ALIADOS!', '#67e8f9', '#ecfeff', masterAlpha);
          break;
        }

        // 79. BONETRUS LVL 2 (T5 LENDÁRIO): Onda de Gelo Soberana (Início de Rodada: 9 + 50% Def + CONGELAR 1R)
        case 'bonetrus_lvl2_ice_wave': {
          const enemyY = targets[0]?.y ?? (vfx.ownerSide === 'opponent' ? vh * 0.7 : vh * 0.3);
          const dir = enemyY < src.y ? -1 : 1;
          const waveFrontY = src.y + (enemyY - src.y) * Math.min(1, p / 0.52);

          ctx.save();
          // Sub-zero atmospheric frost border
          const vigA = Math.sin(p * Math.PI) * 0.52;
          const fg = ctx.createRadialGradient(vw * 0.5, vh * 0.5, Math.min(vw, vh) * 0.2, vw * 0.5, vh * 0.5, Math.max(vw, vh) * 0.78);
          fg.addColorStop(0, 'rgba(14, 165, 233, 0)');
          fg.addColorStop(0.75, `rgba(56, 189, 248, ${vigA * 0.45})`);
          fg.addColorStop(1, `rgba(224, 242, 254, ${vigA * 0.95})`);
          ctx.fillStyle = fg;
          ctx.fillRect(0, 0, vw, vh);

          ctx.globalAlpha = masterAlpha;

          // Giant sweeping glacial tsunami arc across full viewport width
          const waveAlpha = p > 0.72 ? Math.max(0, 1 - (p - 0.72) / 0.28) : 1;
          ctx.save();
          ctx.globalAlpha = masterAlpha * waveAlpha;
          const wg = ctx.createLinearGradient(0, waveFrontY - dir * 95, 0, waveFrontY + dir * 45);
          wg.addColorStop(0, 'rgba(6, 182, 212, 0)');
          wg.addColorStop(0.55, 'rgba(56, 189, 248, 0.58)');
          wg.addColorStop(0.88, 'rgba(224, 242, 254, 0.95)');
          wg.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = wg;
          ctx.beginPath();
          ctx.moveTo(0, waveFrontY - dir * 80);
          ctx.quadraticCurveTo(vw * 0.5, waveFrontY + dir * 55, vw, waveFrontY - dir * 80);
          ctx.lineTo(vw, waveFrontY - dir * 135);
          ctx.quadraticCurveTo(vw * 0.5, waveFrontY - dir * 18, 0, waveFrontY - dir * 135);
          ctx.closePath();
          ctx.fill();

          // Leading razor crystal crest
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 6;
          ctx.shadowColor = '#22d3ee';
          ctx.shadowBlur = 32;
          ctx.beginPath();
          ctx.moveTo(0, waveFrontY - dir * 75);
          ctx.quadraticCurveTo(vw * 0.5, waveFrontY + dir * 52, vw, waveFrontY - dir * 75);
          ctx.stroke();
          ctx.restore();

          // Erupting serrated glacier spikes + diamond freeze prism locking each enemy unit
          if (p >= 0.34) {
            const imp = (p - 0.34) / 0.66;
            const ease = 1 - Math.pow(1 - Math.min(1, imp / 0.45), 3);
            targets.forEach((tg, idx) => {
              // 5 erupting ice spikes beneath target
              for (let sp = -2; sp <= 2; sp++) {
                const h = (58 - Math.abs(sp) * 12) * ease;
                const bx = tg.x + sp * 18;
                const by = tg.y + 42;
                ctx.fillStyle = sp === 0 ? 'rgba(224, 242, 254, 0.92)' : 'rgba(56, 189, 248, 0.76)';
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 2;
                ctx.shadowColor = '#06b6d4';
                ctx.shadowBlur = 18;
                ctx.beginPath();
                ctx.moveTo(bx - 10, by);
                ctx.lineTo(bx + sp * 5, by - h);
                ctx.lineTo(bx + 10, by);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
              }

              // Hexagonal freeze seal
              ctx.strokeStyle = '#cffafe';
              ctx.lineWidth = 3.2;
              ctx.beginPath();
              for (let hex = 0; hex < 6; hex++) {
                const a = (hex * Math.PI) / 3 + idx * 0.4;
                const r = 46 * ease;
                const px = tg.x + Math.cos(a) * r;
                const py = tg.y + Math.sin(a) * r;
                if (hex === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              }
              ctx.closePath();
              ctx.stroke();
            });
          }

          ctx.restore();
          drawBadge(
            vw * 0.5,
            enemyY - 98,
            vfx.label || '❄️🌊 ONDA DE GELO DE BONETRUS LVL 2 · DANO & CONGELAR!',
            '#67e8f9',
            '#ffffff',
            masterAlpha
          );
          break;
        }

        // 80. CRAFF (T5 LENDÁRIO): Presença do Gigante Rúnico (+1 Invocação & +40% Vida Máx. em Dano)
        case 'craff_runic_presence': {
          const summonBarPt = resolveZonePoint('[data-summon-bar="true"]', { x: vw * 0.5, y: vh * 0.9 });
          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // Tectonic earth-gold shockwave from Craff
          const rEase = 1 - Math.pow(1 - Math.min(1, p / 0.52), 3);
          const ringG = ctx.createRadialGradient(src.x, src.y, 12, src.x, src.y, 65 + rEase * 180);
          ringG.addColorStop(0, 'rgba(251, 191, 36, 0.55)');
          ringG.addColorStop(0.55, 'rgba(16, 185, 129, 0.35)');
          ringG.addColorStop(1, 'transparent');
          ctx.fillStyle = ringG;
          ctx.beginPath();
          ctx.arc(src.x, src.y, 65 + rEase * 180, 0, Math.PI * 2);
          ctx.fill();

          // 6 Floating Runic Obelisks orbiting Craff
          for (let ob = 0; ob < 6; ob++) {
            const a = (ob / 6) * Math.PI * 2 + sec * 1.6;
            const ox = src.x + Math.cos(a) * (76 + Math.sin(p * Math.PI) * 18);
            const oy = src.y + Math.sin(a) * 44 - Math.sin(p * Math.PI) * 18;
            ctx.fillStyle = '#1c1917';
            ctx.strokeStyle = '#fbbf24';
            ctx.lineWidth = 2.5;
            ctx.shadowColor = '#10b981';
            ctx.shadowBlur = 18;
            ctx.beginPath();
            ctx.moveTo(ox, oy - 22);
            ctx.lineTo(ox + 10, oy - 8);
            ctx.lineTo(ox + 7, oy + 16);
            ctx.lineTo(ox - 7, oy + 16);
            ctx.lineTo(ox - 10, oy - 8);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Glowing emerald rune glyph inside obelisk
            ctx.strokeStyle = '#34d399';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(ox, oy - 12);
            ctx.lineTo(ox, oy + 10);
            ctx.moveTo(ox - 5, oy - 2);
            ctx.lineTo(ox + 5, oy - 2);
            ctx.stroke();
          }

          // Geomagnetic ley-lines connecting Craff to all allied units (+40% Max HP dmg) and Summon Bar (+1 Invocação)
          [...targets, summonBarPt].forEach((tg, idx) => {
            const lp = Math.max(0, Math.min(1, (p - idx * 0.05) / 0.45));
            if (lp <= 0) return;
            const isBar = idx === targets.length;
            ctx.strokeStyle = isBar ? '#fbbf24' : '#34d399';
            ctx.lineWidth = isBar ? 5 : 3.8;
            ctx.shadowColor = isBar ? '#f59e0b' : '#10b981';
            ctx.shadowBlur = 22;
            ctx.beginPath();
            ctx.moveTo(src.x, src.y);
            ctx.lineTo(src.x + (tg.x - src.x) * lp, src.y + (tg.y - src.y) * lp);
            ctx.stroke();

            if (lp > 0.5) {
              ctx.strokeStyle = isBar ? '#fef08a' : '#6ee7b7';
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.arc(tg.x, tg.y, 20 + (lp - 0.5) * 78, 0, Math.PI * 2);
              ctx.stroke();
            }
          });

          ctx.restore();
          drawBadge(src.x, src.y - 114, vfx.label || '🪨✨ CRAFF · +1 INVOCAÇÃO & +40% VIDA MÁX. EM DANO!', '#fbbf24', '#ecfdf5', masterAlpha);
          break;
        }

        // 81. CRAFF LVL 2 (T5 LENDÁRIO): Ressonância do Rochedo (+5 Poder)
        case 'craff_rochedo_power_surge': {
          const cx = src.x;
          const cy = src.y;
          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // Swirling monolithic stone shards slamming into Craff's runic core
          for (let i = 0; i < 10; i++) {
            const ang = (i / 10) * Math.PI * 2 + sec * 3.8;
            const distR = p < 0.48 ? 115 * (1 - p / 0.48) : (p - 0.48) * 145;
            const sx = cx + Math.cos(ang) * distR;
            const sy = cy + Math.sin(ang) * distR;
            ctx.fillStyle = i % 2 === 0 ? '#fbbf24' : '#34d399';
            ctx.shadowColor = '#f59e0b';
            ctx.shadowBlur = 18;
            ctx.beginPath();
            ctx.moveTo(sx, sy - 9);
            ctx.lineTo(sx + 7, sy);
            ctx.lineTo(sx, sy + 9);
            ctx.lineTo(sx - 7, sy);
            ctx.closePath();
            ctx.fill();
          }

          drawDivineMandala(cx, cy, 64 + Math.sin(p * Math.PI) * 32, sec * 3.2, '#fbbf24', '#10b981', masterAlpha);
          if (p >= 0.44) {
            const bp = (p - 0.44) / 0.56;
            ctx.strokeStyle = '#fde047';
            ctx.lineWidth = Math.max(1.5, 6 * (1 - bp));
            ctx.beginPath();
            ctx.arc(cx, cy, 28 + bp * 120, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.restore();
          drawBadge(cx, cy - 102, vfx.label || '🪨🔥 CRAFF LVL 2 · ROCHEDO CONCEDEU +5 PODER!', '#fbbf24', '#fef3c7', masterAlpha);
          break;
        }

        // 82. HÉLIO (T5 LENDÁRIO): Forja das 2 Labaredas Solares Fugazes na Mão
        case 'helio_dual_flare_conjure': {
          const allySideKey = vfx.ownerSide === 'opponent' ? 'opponent' : 'player';
          const handPt = resolveZonePoint(`[data-hand-zone="${allySideKey}"]`, {
            x: vw * 0.5,
            y: allySideKey === 'opponent' ? vh * 0.12 : vh * 0.88,
          });

          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // Blazing multi-layered Solar Corona behind Hélio
          const sunR = 76 + Math.sin(p * Math.PI) * 28;
          const sunG = ctx.createRadialGradient(src.x, src.y, 6, src.x, src.y, sunR * 1.55);
          sunG.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
          sunG.addColorStop(0.28, 'rgba(254, 240, 138, 0.92)');
          sunG.addColorStop(0.58, 'rgba(249, 115, 22, 0.56)');
          sunG.addColorStop(0.84, 'rgba(220, 38, 38, 0.24)');
          sunG.addColorStop(1, 'transparent');
          ctx.fillStyle = sunG;
          ctx.beginPath();
          ctx.arc(src.x, src.y, sunR * 1.55, 0, Math.PI * 2);
          ctx.fill();

          // Orbiting tilted plasma ring around Hélio's corona
          ctx.save();
          ctx.translate(src.x, src.y);
          ctx.rotate(sec * 2.4);
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 3.2;
          ctx.shadowColor = '#f97316';
          ctx.shadowBlur = 22;
          ctx.beginPath();
          ctx.ellipse(0, 0, sunR * 1.05, sunR * 0.38, 0.35, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();

          // 14 pulsing solar flare spikes radiating from the photosphere
          for (let r = 0; r < 14; r++) {
            const a = (r / 14) * Math.PI * 2 + sec * 1.9;
            const len = sunR + 18 + Math.sin(sec * 8 + r * 1.7) * 14;
            ctx.strokeStyle = r % 2 === 0 ? '#fef08a' : '#fb923c';
            ctx.lineWidth = r % 2 === 0 ? 3.5 : 2.2;
            ctx.shadowColor = '#f97316';
            ctx.shadowBlur = 14;
            ctx.beginPath();
            ctx.moveTo(src.x + Math.cos(a) * 26, src.y + Math.sin(a) * 26);
            ctx.lineTo(src.x + Math.cos(a) * len, src.y + Math.sin(a) * len);
            ctx.stroke();
          }

          // Twin blazing solar flare comets arcing from Hélio into the owner's hand
          [-1, 1].forEach((side, idx) => {
            const lp = Math.max(0, Math.min(1, (p - idx * 0.14) / 0.68));
            if (lp <= 0) return;
            const cpx = (src.x + handPt.x) * 0.5 + side * 140;
            const cpy = (src.y + handPt.y) * 0.5 - 65;

            ctx.strokeStyle = '#fb923c';
            ctx.lineWidth = 7.5 * (1 - lp * 0.4);
            ctx.shadowColor = '#f97316';
            ctx.shadowBlur = 26;
            ctx.beginPath();
            const segs = 20;
            for (let s = 0; s <= segs; s++) {
              const u = (s / segs) * lp;
              const mu = 1 - u;
              const px = mu * mu * src.x + 2 * mu * u * cpx + u * u * (handPt.x + side * 38);
              const py = mu * mu * src.y + 2 * mu * u * cpy + u * u * handPt.y;
              if (s === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();

            const mu = 1 - lp;
            const cx2 = mu * mu * src.x + 2 * mu * lp * cpx + lp * lp * (handPt.x + side * 38);
            const cy2 = mu * mu * src.y + 2 * mu * lp * cpy + lp * lp * handPt.y;
            ctx.fillStyle = '#ffffff';
            ctx.shadowColor = '#fde047';
            ctx.shadowBlur = 32;
            ctx.beginPath();
            ctx.arc(cx2, cy2, 13.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#f97316';
            ctx.lineWidth = 4;
            ctx.stroke();
          });

          ctx.restore();
          drawBadge(src.x, src.y - 112, vfx.label || '☀️🔥 HÉLIO · +2 LABAREDAS SOLARES FUGAZES NA MÃO!', '#fb923c', '#fef9c3', masterAlpha);
          break;
        }

        // 83. HÉLIO (T5 LENDÁRIO): Coroa Solar, Anéis de Plasma & Erupções Flamejantes — 1º Ataque (Bravura +10 ATK / +5 PODER Global!)
        case 'helio_first_attack_rally': {
          // Blazing golden-crimson sunrise wash across entire arena
          const dawn = Math.sin(p * Math.PI) * 0.46;
          const dg = ctx.createRadialGradient(src.x, src.y, 12, vw * 0.5, vh * 0.5, Math.max(vw, vh) * 0.88);
          dg.addColorStop(0, `rgba(255, 255, 255, ${dawn * 1.25})`);
          dg.addColorStop(0.28, `rgba(253, 224, 71, ${dawn * 0.92})`);
          dg.addColorStop(0.58, `rgba(249, 115, 22, ${dawn * 0.65})`);
          dg.addColorStop(0.84, `rgba(185, 28, 28, ${dawn * 0.3})`);
          dg.addColorStop(1, 'transparent');
          ctx.fillStyle = dg;
          ctx.fillRect(0, 0, vw, vh);

          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // 1. Multi-layered Incandescent Solar Corona & Photosphere around Hélio
          const coronaR = 96 + Math.sin(p * Math.PI) * 44;
          const coronaGrad = ctx.createRadialGradient(src.x, src.y, 10, src.x, src.y, coronaR * 1.65);
          coronaGrad.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
          coronaGrad.addColorStop(0.22, 'rgba(254, 249, 195, 0.94)');
          coronaGrad.addColorStop(0.46, 'rgba(251, 146, 60, 0.72)');
          coronaGrad.addColorStop(0.74, 'rgba(234, 88, 12, 0.32)');
          coronaGrad.addColorStop(1, 'transparent');
          ctx.fillStyle = coronaGrad;
          ctx.beginPath();
          ctx.arc(src.x, src.y, coronaR * 1.65, 0, Math.PI * 2);
          ctx.fill();

          // Coronal solar crown ring with 16 blazing flare spikes
          for (let i = 0; i < 16; i++) {
            const ang = (i / 16) * Math.PI * 2 + sec * 1.45;
            const pulse = 0.65 + 0.35 * Math.sin(sec * 9 + i * 1.3);
            const innerR = 46;
            const outerR = coronaR * (i % 2 === 0 ? 1.28 : 0.98) + pulse * 26;
            const spread = i % 2 === 0 ? 0.13 : 0.08;
            ctx.fillStyle = i % 2 === 0 ? 'rgba(254, 240, 138, 0.88)' : 'rgba(249, 115, 22, 0.78)';
            ctx.shadowColor = '#f97316';
            ctx.shadowBlur = 18;
            ctx.beginPath();
            ctx.moveTo(src.x + Math.cos(ang - spread) * innerR, src.y + Math.sin(ang - spread) * innerR);
            ctx.lineTo(src.x + Math.cos(ang) * outerR, src.y + Math.sin(ang) * outerR);
            ctx.lineTo(src.x + Math.cos(ang + spread) * innerR, src.y + Math.sin(ang + spread) * innerR);
            ctx.closePath();
            ctx.fill();
          }

          // 2. Magnetic Solar Prominence Arches erupting from the corona rim
          for (let loop = 0; loop < 6; loop++) {
            const baseAng = (loop / 6) * Math.PI * 2 + sec * 0.9;
            const span = 0.42;
            const a1 = baseAng - span;
            const a2 = baseAng + span;
            const rimR = 54 + Math.sin(p * Math.PI) * 16;
            const peakR = rimR + 58 + Math.sin(sec * 7 + loop * 2.1) * 20;
            const p1x = src.x + Math.cos(a1) * rimR;
            const p1y = src.y + Math.sin(a1) * rimR;
            const p2x = src.x + Math.cos(a2) * rimR;
            const p2y = src.y + Math.sin(a2) * rimR;
            const cpx = src.x + Math.cos(baseAng) * peakR;
            const cpy = src.y + Math.sin(baseAng) * peakR;

            ctx.strokeStyle = loop % 2 === 0 ? '#fde047' : '#fb923c';
            ctx.lineWidth = 4.5 - p * 1.4;
            ctx.shadowColor = '#ea580c';
            ctx.shadowBlur = 22;
            ctx.beginPath();
            ctx.moveTo(p1x, p1y);
            ctx.quadraticCurveTo(cpx, cpy, p2x, p2y);
            ctx.stroke();
          }

          // 3. Counter-rotating Tilted 3D Plasma Rings + Orbiting Plasma Flares
          [
            { rx: 122, ry: 44, tilt: 0.42, speed: 3.6, color: '#fef08a', glow: '#f59e0b', width: 4.5 },
            { rx: 108, ry: 38, tilt: -0.52, speed: -4.1, color: '#fb923c', glow: '#ef4444', width: 3.8 },
            { rx: 86, ry: 86, tilt: 0, speed: 2.2, color: 'rgba(255,251,235,0.8)', glow: '#fde047', width: 2.4 },
          ].forEach((ring, rIdx) => {
            ctx.save();
            ctx.translate(src.x, src.y);
            ctx.rotate(ring.tilt + sec * (rIdx === 2 ? 1.2 : 0.35 * (rIdx === 0 ? 1 : -1)));
            ctx.strokeStyle = ring.color;
            ctx.lineWidth = ring.width;
            ctx.shadowColor = ring.glow;
            ctx.shadowBlur = 26;
            ctx.beginPath();
            ctx.ellipse(0, 0, ring.rx * (0.78 + Math.sin(p * Math.PI) * 0.3), ring.ry * (0.78 + Math.sin(p * Math.PI) * 0.3), 0, 0, Math.PI * 2);
            ctx.stroke();

            // Two incandescent plasma nodes racing along each tilted ring
            for (let n = 0; n < 2; n++) {
              const theta = sec * ring.speed + n * Math.PI;
              const scale = 0.78 + Math.sin(p * Math.PI) * 0.3;
              const nx = Math.cos(theta) * ring.rx * scale;
              const ny = Math.sin(theta) * ring.ry * scale;
              ctx.fillStyle = '#ffffff';
              ctx.shadowColor = '#fde047';
              ctx.shadowBlur = 24;
              ctx.beginPath();
              ctx.arc(nx, ny, 6.5, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          });

          // 4. Blazing Solar Flare Eruption Sparks bursting radially outward
          for (let s = 0; s < 24; s++) {
            const ang = (s / 24) * Math.PI * 2 + Math.sin(s * 3.1) * 0.25;
            const dist = 42 + p * (140 + (s % 5) * 42);
            const ex = src.x + Math.cos(ang) * dist;
            const ey = src.y + Math.sin(ang) * dist;
            const tail = Math.max(8, 28 * (1 - p * 0.6));
            ctx.strokeStyle = s % 3 === 0 ? '#ffffff' : s % 2 === 0 ? '#fde047' : '#f97316';
            ctx.lineWidth = s % 3 === 0 ? 3.2 : 2.2;
            ctx.shadowColor = '#f97316';
            ctx.shadowBlur = 14;
            ctx.beginPath();
            ctx.moveTo(ex - Math.cos(ang) * tail, ey - Math.sin(ang) * tail);
            ctx.lineTo(ex, ey);
            ctx.stroke();
          }

          // 5. Twin Sweeping Solar Shockwaves expanding across the allied board
          const waveEase = 1 - Math.pow(1 - Math.min(1, p / 0.68), 3);
          [0, 0.14].forEach((delay, wIdx) => {
            const wp = Math.max(0, Math.min(1, (p - delay) / 0.68));
            if (wp <= 0) return;
            const we = 1 - Math.pow(1 - wp, 3);
            ctx.strokeStyle = wIdx === 0 ? '#fde047' : '#fb923c';
            ctx.lineWidth = Math.max(2, (wIdx === 0 ? 10 : 6) * (1 - wp * 0.72));
            ctx.shadowColor = '#f97316';
            ctx.shadowBlur = 34;
            ctx.beginPath();
            ctx.arc(src.x, src.y, 34 + we * Math.max(vw, vh) * (wIdx === 0 ? 0.68 : 0.52), 0, Math.PI * 2);
            ctx.stroke();
          });

          // 6. Blazing Bravura solar crests & plasma rings lighting up every allied unit
          targets.forEach((tg, idx) => {
            const lp = Math.max(0, Math.min(1, (p - 0.15 - idx * 0.04) / 0.62));
            if (lp <= 0) return;
            const flareG = ctx.createRadialGradient(tg.x, tg.y, 4, tg.x, tg.y, 70);
            flareG.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
            flareG.addColorStop(0.32, 'rgba(254, 240, 138, 0.82)');
            flareG.addColorStop(0.65, 'rgba(249, 115, 22, 0.42)');
            flareG.addColorStop(1, 'transparent');
            ctx.fillStyle = flareG;
            ctx.beginPath();
            ctx.arc(tg.x, tg.y, 70, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = '#fde047';
            ctx.lineWidth = 2.8 * (1 - lp * 0.45);
            ctx.shadowColor = '#f97316';
            ctx.shadowBlur = 18;
            ctx.beginPath();
            ctx.ellipse(tg.x, tg.y, 52 * (0.7 + lp * 0.4), 22 * (0.7 + lp * 0.4), 0, 0, Math.PI * 2);
            ctx.stroke();

            ctx.font = '900 14px "Cinzel", system-ui, sans-serif';
            ctx.fillStyle = '#fef08a';
            ctx.textAlign = 'center';
            ctx.shadowColor = '#ea580c';
            ctx.shadowBlur = 16;
            ctx.fillText('BRAVURA +10/+5', tg.x, tg.y - 46 - lp * 26);
          });

          // Suppress unused warning on waveEase if needed
          void waveEase;

          ctx.restore();
          drawBadge(src.x, src.y - 122, vfx.label || '☀️🔥 COROA SOLAR DE HÉLIO · BRAVURA & +10/+5 A TODOS!', '#fde047', '#fff7ed', masterAlpha);
          break;
        }

        // 84. HÉLIO LVL 2 (T5 LENDÁRIO): Supernova Solar — Coroa Incandescente, 3 Anéis de Plasma & Erupções Flamejantes (Zero Asas!)
        case 'helio_solar_overdrive': {
          const cx = src.x;
          const cy = src.y;
          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // Blazing supernova photosphere & fiery outer corona
          const coreR = 78 + Math.sin(p * Math.PI) * 38;
          const novaG = ctx.createRadialGradient(cx, cy, 8, cx, cy, coreR * 1.85);
          novaG.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
          novaG.addColorStop(0.24, 'rgba(254, 240, 138, 0.95)');
          novaG.addColorStop(0.52, 'rgba(249, 115, 22, 0.68)');
          novaG.addColorStop(0.78, 'rgba(220, 38, 38, 0.34)');
          novaG.addColorStop(1, 'transparent');
          ctx.fillStyle = novaG;
          ctx.beginPath();
          ctx.arc(cx, cy, coreR * 1.85, 0, Math.PI * 2);
          ctx.fill();

          // Erupting solar flare tongues spiraling outward from the corona
          for (let f = 0; f < 10; f++) {
            const baseA = (f / 10) * Math.PI * 2 + sec * 2.1;
            const reach = coreR * 0.9 + Math.sin(p * Math.PI) * 76 + (f % 3) * 18;
            const cA = baseA + 0.32;
            ctx.strokeStyle = f % 2 === 0 ? '#fef08a' : '#f97316';
            ctx.lineWidth = Math.max(2, 6.5 * (1 - p * 0.45));
            ctx.lineCap = 'round';
            ctx.shadowColor = '#ef4444';
            ctx.shadowBlur = 24;
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(baseA) * 28, cy + Math.sin(baseA) * 28);
            ctx.quadraticCurveTo(
              cx + Math.cos(cA) * (reach * 0.62),
              cy + Math.sin(cA) * (reach * 0.62),
              cx + Math.cos(baseA + 0.14) * reach,
              cy + Math.sin(baseA + 0.14) * reach
            );
            ctx.stroke();
          }

          // Three counter-rotating tilted plasma containment rings
          [
            { rx: 112, ry: 40, tilt: 0.55, speed: 4.8, color: '#fef08a', glow: '#f59e0b', lw: 4.5 },
            { rx: 112, ry: 40, tilt: -0.55, speed: -4.4, color: '#fb923c', glow: '#ef4444', lw: 4.2 },
            { rx: 92, ry: 32, tilt: 0, speed: 5.5, color: '#ffffff', glow: '#fde047', lw: 3.0 },
          ].forEach((ring) => {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(ring.tilt + sec * (ring.speed * 0.16));
            ctx.strokeStyle = ring.color;
            ctx.lineWidth = ring.lw;
            ctx.shadowColor = ring.glow;
            ctx.shadowBlur = 26;
            ctx.beginPath();
            ctx.ellipse(0, 0, ring.rx, ring.ry, 0, 0, Math.PI * 2);
            ctx.stroke();

            const orbA = sec * ring.speed;
            const ox = Math.cos(orbA) * ring.rx;
            const oy = Math.sin(orbA) * ring.ry;
            ctx.fillStyle = '#ffffff';
            ctx.shadowColor = '#fde047';
            ctx.shadowBlur = 26;
            ctx.beginPath();
            ctx.arc(ox, oy, 7, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          });

          // Supernova expanding plasma pulse ring
          const pulseR = 36 + (1 - Math.pow(1 - p, 3)) * 165;
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = Math.max(1.5, 7 * (1 - p));
          ctx.shadowColor = '#f97316';
          ctx.shadowBlur = 28;
          ctx.beginPath();
          ctx.arc(cx, cy, pulseR, 0, Math.PI * 2);
          ctx.stroke();

          ctx.restore();
          drawBadge(cx, cy - 116, vfx.label || '☀️💥 HÉLIO LVL 2 · SUPERNOVA SOLAR (2× ATAQUE)!', '#fb923c', '#fef9c3', masterAlpha);
          break;
        }

        // 85. LUNARIO (T5 LENDÁRIO): Conjuração da Letargia Lunar Fugaz na Mão
        case 'lunario_letargia_conjure': {
          const allySideKey = vfx.ownerSide === 'opponent' ? 'opponent' : 'player';
          const handPt = resolveZonePoint(`[data-hand-zone="${allySideKey}"]`, {
            x: vw * 0.5,
            y: allySideKey === 'opponent' ? vh * 0.12 : vh * 0.88,
          });

          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // Full silver moon halo behind Lunario
          const mGrad = ctx.createRadialGradient(src.x, src.y, 10, src.x, src.y, 92);
          mGrad.addColorStop(0, 'rgba(238, 242, 255, 0.92)');
          mGrad.addColorStop(0.45, 'rgba(129, 140, 248, 0.55)');
          mGrad.addColorStop(1, 'transparent');
          ctx.fillStyle = mGrad;
          ctx.beginPath();
          ctx.arc(src.x, src.y, 92, 0, Math.PI * 2);
          ctx.fill();

          drawDivineMandala(src.x, src.y, 76, sec * 2.2, '#e0e7ff', '#818cf8', masterAlpha * 0.9);

          // Crescent comet weaving smoothly into owner's hand
          const lp = Math.max(0, Math.min(1, p / 0.78));
          const cpx = (src.x + handPt.x) * 0.5 + 115;
          const cpy = (src.y + handPt.y) * 0.5 - 45;
          ctx.strokeStyle = '#c7d2fe';
          ctx.lineWidth = 5.5 * (1 - lp * 0.35);
          ctx.shadowColor = '#818cf8';
          ctx.shadowBlur = 24;
          ctx.beginPath();
          for (let s = 0; s <= 22; s++) {
            const u = (s / 22) * lp;
            const mu = 1 - u;
            const px = mu * mu * src.x + 2 * mu * u * cpx + u * u * handPt.x;
            const py = mu * mu * src.y + 2 * mu * u * cpy + u * u * handPt.y;
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();

          const mu = 1 - lp;
          const ox = mu * mu * src.x + 2 * mu * lp * cpx + lp * lp * handPt.x;
          const oy = mu * mu * src.y + 2 * mu * lp * cpy + lp * lp * handPt.y;
          ctx.fillStyle = '#ffffff';
          ctx.shadowColor = '#a5b4fc';
          ctx.shadowBlur = 26;
          ctx.beginPath();
          ctx.arc(ox, oy, 12, 0, Math.PI * 2);
          ctx.fill();

          ctx.restore();
          drawBadge(src.x, src.y - 106, vfx.label || '🌙✨ LUNARIO · +1 LETARGIA LUNAR FUGAZ NA MÃO!', '#a5b4fc', '#eef2ff', masterAlpha);
          break;
        }

        // 86. LUNARIO (T5 LENDÁRIO): Sifão Onírico (+10 Sapiência quando inimigo entra em SONO)
        case 'lunario_sleep_siphon': {
          ctx.save();
          ctx.globalAlpha = masterAlpha;
          targets.forEach((tg, idx) => {
            const lp = Math.max(0, Math.min(1, (p - idx * 0.05) / 0.68));
            if (lp <= 0) return;
            const cpx = (tg.x + src.x) * 0.5 + (idx % 2 === 0 ? -85 : 85);
            const cpy = (tg.y + src.y) * 0.5;
            ctx.strokeStyle = '#c4b5fd';
            ctx.lineWidth = 4.2;
            ctx.shadowColor = '#818cf8';
            ctx.shadowBlur = 20;
            ctx.beginPath();
            for (let s = 0; s <= 18; s++) {
              const u = (s / 18) * lp;
              const mu = 1 - u;
              const px = mu * mu * tg.x + 2 * mu * u * cpx + u * u * src.x;
              const py = mu * mu * tg.y + 2 * mu * u * cpy + u * u * src.y;
              if (s === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();

            const mu = 1 - lp;
            const ox = mu * mu * tg.x + 2 * mu * lp * cpx + lp * lp * src.x;
            const oy = mu * mu * tg.y + 2 * mu * lp * cpy + lp * lp * src.y;
            ctx.fillStyle = '#e0e7ff';
            ctx.beginPath();
            ctx.arc(ox, oy, 9, 0, Math.PI * 2);
            ctx.fill();
          });

          if (p >= 0.45) {
            const bp = (p - 0.45) / 0.55;
            drawDivineMandala(src.x, src.y, 58 + bp * 32, sec * 3.5, '#e0e7ff', '#818cf8', masterAlpha * (1 - bp * 0.5));
          }
          ctx.restore();
          drawBadge(src.x, src.y - 102, vfx.label || '🌙💤 SIFÃO ONÍRICO DE LUNARIO · +10 SAPIÊNCIA!', '#c4b5fd', '#ffffff', masterAlpha);
          break;
        }

        // 87. LUNARIO (T5 LENDÁRIO): Passiva Pele de Prata (-15% Redução de Dano)
        case 'lunario_silver_skin_ward': {
          const cx = src.x;
          const cy = src.y;
          const r = 68 + Math.sin(p * Math.PI) * 16;
          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // Liquid-silver crescent mirror dome
          const sg = ctx.createRadialGradient(cx, cy, 8, cx, cy, r * 1.15);
          sg.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
          sg.addColorStop(0.55, 'rgba(203, 213, 225, 0.42)');
          sg.addColorStop(1, 'rgba(129, 140, 248, 0.78)');
          ctx.fillStyle = sg;
          ctx.strokeStyle = '#f8fafc';
          ctx.lineWidth = 4;
          ctx.shadowColor = '#cbd5e1';
          ctx.shadowBlur = 26;
          ctx.beginPath();
          for (let i = 0; i < 8; i++) {
            const a = (i * Math.PI) / 4 + sec * 1.4;
            const px = cx + Math.cos(a) * r;
            const py = cy + Math.sin(a) * r;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Deflected silver shimmer ripples
          for (let k = 0; k < 12; k++) {
            const a = (k / 12) * Math.PI * 2 + sec * 3;
            const d = r + 6 + p * 38;
            ctx.fillStyle = k % 2 === 0 ? '#ffffff' : '#cbd5e1';
            ctx.beginPath();
            ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 3.6 * (1 - p * 0.4), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
          drawBadge(cx, cy - 96, vfx.label || '🌔🛡️ PELE DE PRATA · -15% DANO RECEBIDO!', '#e2e8f0', '#ffffff', masterAlpha);
          break;
        }

        // 88. TITANO (T5 LENDÁRIO): Pressão Abissal (Sangramento -> ENFRAQUECER -40% Dano por 2 Rodadas)
        case 'titano_abyssal_weaken': {
          ctx.save();
          ctx.globalAlpha = masterAlpha;
          targets.forEach((tg) => {
            // Abyssal crimson-sapphire hydrostatic vortex beneath target
            const vg = ctx.createRadialGradient(tg.x, tg.y, 6, tg.x, tg.y, 82);
            vg.addColorStop(0, 'rgba(15, 23, 42, 0.88)');
            vg.addColorStop(0.45, 'rgba(30, 64, 175, 0.65)');
            vg.addColorStop(0.8, 'rgba(225, 29, 72, 0.45)');
            vg.addColorStop(1, 'transparent');
            ctx.fillStyle = vg;
            ctx.beginPath();
            ctx.arc(tg.x, tg.y, 82, 0, Math.PI * 2);
            ctx.fill();

            // Coiling abyssal water-blood tendrils crushing inward
            const squeeze = 1 - Math.min(1, p / 0.55) * 0.55;
            for (let tIdx = 0; tIdx < 6; tIdx++) {
              const a0 = (tIdx / 6) * Math.PI * 2 + sec * 3.2;
              const rOuter = 88 * squeeze;
              ctx.strokeStyle = tIdx % 2 === 0 ? '#38bdf8' : '#fb7185';
              ctx.lineWidth = 4.5;
              ctx.shadowColor = tIdx % 2 === 0 ? '#0284c7' : '#e11d48';
              ctx.shadowBlur = 18;
              ctx.beginPath();
              ctx.arc(tg.x, tg.y, Math.max(14, rOuter), a0, a0 + 0.9);
              ctx.stroke();
            }

            // Downward crushing ENFRAQUECER chevrons (-40% DANO)
            for (let ch = 0; ch < 3; ch++) {
              const cyOff = -36 + ch * 18 + (p * 32);
              ctx.strokeStyle = ch === 1 ? '#fda4af' : '#f43f5e';
              ctx.lineWidth = 4.5;
              ctx.lineCap = 'round';
              ctx.shadowColor = '#e11d48';
              ctx.shadowBlur = 18;
              ctx.beginPath();
              ctx.moveTo(tg.x - 24, tg.y + cyOff - 10);
              ctx.lineTo(tg.x, tg.y + cyOff + 8);
              ctx.lineTo(tg.x + 24, tg.y + cyOff - 10);
              ctx.stroke();
            }
          });
          ctx.restore();
          drawBadge(
            primaryTarget.x,
            primaryTarget.y - 100,
            vfx.label || '🌊🔻 PRESSÃO ABISSAL DE TITANO · ENFRAQUECIDO (-40% DANO · 2R)!',
            '#fb7185',
            '#e0f2fe',
            masterAlpha
          );
          break;
        }

        // 89. PASSIVA DRAGÃO — FÚRIA DO DRAGÃO: Rugido elemental adaptativo + +5 Poder + BERSERKER
        case 'dragon_fury_roar': {
          const cx = src.x;
          const cy = src.y;
          const rawEl = (vfx.metadata?.dragonElement || 'Fogo').toLowerCase();

          // Elemental palette selector (Fogo, Gelo, Sombrio, Água, Cósmico, Neutro)
          const palette = rawEl.includes('gelo')
            ? { primary: '#22d3ee', secondary: '#0284c7', core: '#e0f2fe', glow: '#06b6d4', eye: '#ffffff', bg: 'rgba(8, 47, 73, 0.45)' }
            : rawEl.includes('sombrio')
            ? { primary: '#c084fc', secondary: '#10b981', core: '#f5d0fe', glow: '#9333ea', eye: '#34d399', bg: 'rgba(46, 16, 101, 0.48)' }
            : rawEl.includes('cósmico') || rawEl.includes('cosmico')
            ? { primary: '#a78bfa', secondary: '#38bdf8', core: '#ede9fe', glow: '#6366f1', eye: '#e0f2fe', bg: 'rgba(30, 27, 75, 0.48)' }
            : rawEl.includes('água') || rawEl.includes('agua')
            ? { primary: '#38bdf8', secondary: '#2563eb', core: '#bae6fd', glow: '#0ea5e9', eye: '#fef08a', bg: 'rgba(12, 74, 110, 0.45)' }
            : { primary: '#f97316', secondary: '#dc2626', core: '#fef08a', glow: '#ea580c', eye: '#fef08a', bg: 'rgba(69, 10, 10, 0.46)' };

          // 1. Focused elemental battlefield flash vignette
          const vig = Math.sin(p * Math.PI) * 0.55;
          const vigGrad = ctx.createRadialGradient(cx, cy, 24, cx, cy, Math.max(vw, vh) * 0.58);
          vigGrad.addColorStop(0, 'transparent');
          vigGrad.addColorStop(0.45, palette.bg);
          vigGrad.addColorStop(1, `rgba(4, 5, 12, ${vig * 0.72})`);
          ctx.save();
          ctx.globalAlpha = masterAlpha * vig;
          ctx.fillStyle = vigGrad;
          ctx.fillRect(0, 0, vw, vh);
          ctx.restore();

          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // 2. Molten Berserker + Elemental radiant core aura around the Dragon card
          const surge = Math.sin(Math.min(1, p / 0.85) * Math.PI);
          const auraR = 74 + surge * 58;
          const auraGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, auraR);
          auraGrad.addColorStop(0, palette.core);
          auraGrad.addColorStop(0.32, palette.primary);
          auraGrad.addColorStop(0.68, palette.secondary);
          auraGrad.addColorStop(1, 'transparent');
          ctx.fillStyle = auraGrad;
          ctx.globalAlpha = masterAlpha * (0.65 * surge + 0.15);
          ctx.beginPath();
          ctx.arc(cx, cy, auraR, 0, Math.PI * 2);
          ctx.fill();

          // 3. Three staggered elemental roar shockwave rings
          for (let rIdx = 0; rIdx < 3; rIdx++) {
            const rp = Math.max(0, Math.min(1, (p - rIdx * 0.11) / 0.68));
            if (rp <= 0) continue;
            const ringEase = 1 - Math.pow(1 - rp, 2.5);
            ctx.save();
            ctx.globalAlpha = masterAlpha * (1 - rp) * 0.9;
            ctx.strokeStyle = rIdx === 0 ? palette.core : rIdx === 1 ? palette.primary : '#f97316';
            ctx.lineWidth = Math.max(1.8, (7 - rIdx * 1.6) * (1 - rp * 0.65));
            ctx.shadowColor = palette.glow;
            ctx.shadowBlur = 24;
            ctx.beginPath();
            ctx.arc(cx, cy, 26 + ringEase * (140 + rIdx * 36), 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }

          // 4. Fierce stylized roaring Dragon Head crest emerging above the unit
          const crestScale = 0.65 + Math.sin(Math.min(1, p / 0.72) * Math.PI) * 0.52;
          const crestAlpha = p < 0.14 ? p / 0.14 : p > 0.78 ? Math.max(0, (1 - p) / 0.22) : 1;
          ctx.save();
          ctx.translate(cx, cy - 18 - p * 18);
          ctx.scale(crestScale, crestScale);
          ctx.globalAlpha = masterAlpha * crestAlpha * 0.95;
          ctx.shadowColor = palette.glow;
          ctx.shadowBlur = 28;

          // Swept twin dragon horns & cranial ridge
          ctx.fillStyle = 'rgba(10, 8, 16, 0.82)';
          ctx.strokeStyle = palette.primary;
          ctx.lineWidth = 3.2;
          ctx.lineJoin = 'round';
          ctx.beginPath();
          ctx.moveTo(0, -34);
          ctx.lineTo(-16, -24);
          ctx.lineTo(-46, -50); // Left outer horn tip
          ctx.lineTo(-28, -14);
          ctx.lineTo(-42, 4);   // Left cheek fin
          ctx.lineTo(-20, 14);
          ctx.lineTo(-12, 34);  // Left fang jaw
          ctx.lineTo(0, 22);
          ctx.lineTo(12, 34);   // Right fang jaw
          ctx.lineTo(20, 14);
          ctx.lineTo(42, 4);    // Right cheek fin
          ctx.lineTo(28, -14);
          ctx.lineTo(46, -50);  // Right outer horn tip
          ctx.lineTo(16, -24);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Glowing draconic roaring mouth energy
          const roarBreath = 10 + Math.sin(p * Math.PI * 3) * 5;
          const mouthGrad = ctx.createRadialGradient(0, 10, 2, 0, 10, 26 + roarBreath);
          mouthGrad.addColorStop(0, '#ffffff');
          mouthGrad.addColorStop(0.45, palette.core);
          mouthGrad.addColorStop(0.85, palette.primary);
          mouthGrad.addColorStop(1, 'transparent');
          ctx.fillStyle = mouthGrad;
          ctx.beginPath();
          ctx.arc(0, 10, 24 + roarBreath, 0, Math.PI * 2);
          ctx.fill();

          // Piercing glowing dragon eyes
          ctx.fillStyle = palette.eye;
          ctx.shadowColor = '#ffffff';
          ctx.shadowBlur = 16;
          ctx.beginPath();
          ctx.moveTo(-20, -10);
          ctx.lineTo(-7, -4);
          ctx.lineTo(-15, -1);
          ctx.closePath();
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(20, -10);
          ctx.lineTo(7, -4);
          ctx.lineTo(15, -1);
          ctx.closePath();
          ctx.fill();
          ctx.restore();

          // 5. Crossed Berserker draconic claw-slash arcs
          if (p >= 0.14 && p <= 0.82) {
            const slashP = (p - 0.14) / 0.68;
            const slashAlpha = Math.sin(slashP * Math.PI);
            ctx.save();
            ctx.globalAlpha = masterAlpha * slashAlpha * 0.92;
            ctx.lineCap = 'round';
            ctx.shadowColor = '#f97316';
            ctx.shadowBlur = 18;
            for (let claw = -1; claw <= 1; claw++) {
              const offset = claw * 13;
              ctx.strokeStyle = claw === 0 ? palette.core : palette.primary;
              ctx.lineWidth = claw === 0 ? 4.2 : 2.8;
              ctx.beginPath();
              ctx.moveTo(cx - 58 + offset, cy - 48 - offset * 0.4);
              ctx.quadraticCurveTo(cx + offset * 0.5, cy - 8, cx + 58 + offset, cy + 44 - offset * 0.4);
              ctx.stroke();
            }
            ctx.restore();
          }

          // 6. Outward-erupting elemental embers / shards
          for (let e = 0; e < 24; e++) {
            const angle = (e / 24) * Math.PI * 2 + sec * 1.1;
            const speed = 55 + (e % 5) * 28;
            const dist = 22 + p * speed * 1.6;
            const ex = cx + Math.cos(angle) * dist;
            const ey = cy + Math.sin(angle) * dist - p * 26;
            const sz = Math.max(1.5, (5.2 - (e % 3)) * (1 - p * 0.65));
            ctx.save();
            ctx.globalAlpha = masterAlpha * Math.max(0, 1 - p * 0.95);
            ctx.fillStyle = e % 3 === 0 ? palette.core : e % 3 === 1 ? palette.primary : '#fb923c';
            ctx.shadowColor = palette.glow;
            ctx.shadowBlur = 12;
            ctx.beginPath();
            ctx.moveTo(ex, ey - sz * 1.4);
            ctx.lineTo(ex + sz, ey);
            ctx.lineTo(ex, ey + sz * 1.4);
            ctx.lineTo(ex - sz, ey);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }

          ctx.restore();
          drawBadge(
            cx,
            cy - 106,
            vfx.label || '🐉💢 FÚRIA DO DRAGÃO · +5 PODER · BERSERKER!',
            palette.primary,
            '#fffbeb',
            masterAlpha
          );
          break;
        }

        // 90. ÁRBITRO DO CÓSMOS — DRENAR ÉTER: Sifão cósmico de 2 Fractais de Mana do inimigo
        case 'arbitro_ether_drain': {
          const fromPt = primaryTarget;
          const toPt = src;
          const dx = toPt.x - fromPt.x;
          const dy = toPt.y - fromPt.y;
          const dist = Math.max(1, Math.hypot(dx, dy));
          const nx = -dy / dist;
          const ny = dx / dist;

          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // Cosmic extraction vortex at enemy side
          const extFade = p < 0.65 ? Math.sin(Math.min(1, p / 0.65) * Math.PI) : 0;
          if (extFade > 0.01) {
            drawDivineMandala(fromPt.x, fromPt.y, 44 + p * 28, -sec * 4.5, '#38bdf8', '#a855f7', masterAlpha * extFade);
          }

          // Twin Mana Fractal Siphon Streams curving into caster
          [-46, 46].forEach((curve, idx) => {
            const lp = Math.max(0, Math.min(1, (p - idx * 0.1) / 0.7));
            if (lp <= 0) return;
            const cpx = (fromPt.x + toPt.x) * 0.5 + nx * curve;
            const cpy = (fromPt.y + toPt.y) * 0.5 + ny * curve;

            ctx.strokeStyle = idx === 0 ? '#38bdf8' : '#c084fc';
            ctx.lineWidth = 4;
            ctx.shadowColor = '#818cf8';
            ctx.shadowBlur = 20;
            ctx.beginPath();
            for (let s = 0; s <= 22; s++) {
              const u = (s / 22) * lp;
              const mu = 1 - u;
              const px = mu * mu * fromPt.x + 2 * mu * u * cpx + u * u * toPt.x;
              const py = mu * mu * fromPt.y + 2 * mu * u * cpy + u * u * toPt.y;
              if (s === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();

            // Luminous triangular Mana Fractal crystal gliding along the stream
            const mu = 1 - lp;
            const fx = mu * mu * fromPt.x + 2 * mu * lp * cpx + lp * lp * toPt.x;
            const fy = mu * mu * fromPt.y + 2 * mu * lp * cpy + lp * lp * toPt.y;
            ctx.fillStyle = '#e0f2fe';
            ctx.strokeStyle = idx === 0 ? '#38bdf8' : '#c084fc';
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.moveTo(fx, fy - 12);
            ctx.lineTo(fx + 11, fy + 9);
            ctx.lineTo(fx - 11, fy + 9);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          });

          // Astral absorption burst on caster
          if (p >= 0.45) {
            const bp = (p - 0.45) / 0.55;
            drawDivineMandala(toPt.x, toPt.y, 48 + bp * 42, sec * 3.8, '#67e8f9', '#a78bfa', masterAlpha * (1 - bp * 0.45));
          }

          ctx.restore();
          drawBadge(
            (fromPt.x + toPt.x) * 0.5,
            Math.min(fromPt.y, toPt.y) - 62,
            vfx.label || '🧬✨ DRENAR ÉTER · +2 FRACTAIS DE MANA!',
            '#67e8f9',
            '#f5f3ff',
            masterAlpha
          );
          break;
        }

        // 91. TORRE DE ÓDER — RAIO LASER ARCANO CORTANTE (corta unidade por unidade em violeta/magenta mágico)
        case 'oder_arcane_laser': {
          const orderedTargets = [...targets].sort((a, b) => a.x - b.x);
          const count = Math.max(1, orderedTargets.length);
          const chargeEnd = 0.18;
          const sweepEnd = 0.84;

          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // 1. Lente rúnica mágica giratória + núcleo incandescente sobre a Torre de Óder
          const lensScale =
            p < chargeEnd
              ? 0.45 + (p / chargeEnd) * 0.72
              : p < sweepEnd
              ? 1.15 + Math.sin(sec * 24) * 0.08
              : Math.max(0.25, 1.15 * (1 - (p - sweepEnd) / (1 - sweepEnd)));
          drawDivineMandala(
            src.x,
            src.y,
            54 * lensScale,
            sec * 6.4,
            '#a855f7',
            '#e879f9',
            masterAlpha * (p < sweepEnd ? 0.95 : Math.max(0, 1 - (p - sweepEnd) / (1 - sweepEnd)))
          );

          // Filamentos de carga convergindo na Torre de Óder durante a preparação (0..18%)
          if (p < chargeEnd + 0.06) {
            const cp = Math.min(1, p / chargeEnd);
            const cFade = p < chargeEnd ? 1 : Math.max(0, 1 - (p - chargeEnd) / 0.06);
            for (let k = 0; k < 10; k++) {
              const a = (k / 10) * Math.PI * 2 + sec * 5.2;
              const distR = 92 * (1 - cp * 0.82);
              const px = src.x + Math.cos(a) * distR;
              const py = src.y + Math.sin(a) * distR;
              ctx.save();
              ctx.globalAlpha = masterAlpha * cFade * 0.85;
              ctx.strokeStyle = k % 2 === 0 ? '#e879f9' : '#c084fc';
              ctx.lineWidth = 2.4;
              ctx.shadowColor = '#a855f7';
              ctx.shadowBlur = 14;
              ctx.beginPath();
              ctx.moveTo(px, py);
              ctx.lineTo(src.x + Math.cos(a) * Math.max(8, distR - 22), src.y + Math.sin(a) * Math.max(8, distR - 22));
              ctx.stroke();
              ctx.restore();
            }
          }

          // Núcleo prismático da Torre
          const coreR = (p < sweepEnd ? 20 + Math.sin(sec * 28) * 3.5 : 18 * Math.max(0, 1 - (p - sweepEnd) / (1 - sweepEnd)));
          if (coreR > 1) {
            const coreGrad = ctx.createRadialGradient(src.x, src.y, 2, src.x, src.y, coreR * 2.4);
            coreGrad.addColorStop(0, 'rgba(250, 245, 255, 0.98)');
            coreGrad.addColorStop(0.35, 'rgba(232, 121, 249, 0.82)');
            coreGrad.addColorStop(0.7, 'rgba(109, 40, 217, 0.45)');
            coreGrad.addColorStop(1, 'transparent');
            ctx.fillStyle = coreGrad;
            ctx.beginPath();
            ctx.arc(src.x, src.y, coreR * 2.4, 0, Math.PI * 2);
            ctx.fill();
          }

          // 2. Feixe Laser Mágico contínuo varrendo e fatiando cada unidade inimiga uma a uma (18%..84%)
          const hitTimes: number[] = orderedTargets.map((_, idx) => {
            if (count === 1) return chargeEnd + (sweepEnd - chargeEnd) * 0.35;
            return chargeEnd + (idx / Math.max(1, count - 1)) * (sweepEnd - chargeEnd - 0.1) + 0.05;
          });

          if (p >= chargeEnd && p <= sweepEnd + 0.1) {
            const beamProgress = Math.max(0, Math.min(1, (p - chargeEnd) / (sweepEnd - chargeEnd)));
            const beamFade = p <= sweepEnd ? 1 : Math.max(0, 1 - (p - sweepEnd) / 0.1);

            let tipX = orderedTargets[0].x;
            let tipY = orderedTargets[0].y;

            if (count === 1) {
              // Fatiamento diagonal limpo através da única unidade inimiga
              const tg = orderedTargets[0];
              const sliceOffset = (beamProgress - 0.5) * 116;
              tipX = tg.x + sliceOffset;
              tipY = tg.y + sliceOffset * 0.48;
            } else {
              // Varre suavemente de unidade em unidade da esquerda para a direita
              const scaled = beamProgress * (count - 1);
              const segIdx = Math.min(count - 2, Math.floor(scaled));
              const localT = scaled - segIdx;
              // Curva de velocidade que demora um instante cortando cada carta e salta velozmente para a próxima
              const easedT = localT < 0.5
                ? 2 * localT * localT
                : 1 - Math.pow(-2 * localT + 2, 2) / 2;
              const a = orderedTargets[segIdx];
              const b = orderedTargets[segIdx + 1];
              tipX = a.x + (b.x - a.x) * easedT;
              tipY = a.y + (b.y - a.y) * easedT + Math.sin(easedT * Math.PI) * -10;
            }

            // Rastro luminoso de corte conectando as unidades já atravessadas
            const cutTrailPoints: Point[] = [];
            orderedTargets.forEach((tg, idx) => {
              if (p >= hitTimes[idx]) cutTrailPoints.push(tg);
            });
            if (cutTrailPoints.length >= 2) {
              ctx.save();
              ctx.globalAlpha = masterAlpha * beamFade * 0.58;
              ctx.strokeStyle = '#e879f9';
              ctx.lineWidth = 4.5;
              ctx.shadowColor = '#a855f7';
              ctx.shadowBlur = 18;
              ctx.beginPath();
              cutTrailPoints.forEach((pt, idx) => {
                if (idx === 0) ctx.moveTo(pt.x, pt.y);
                else ctx.lineTo(pt.x, pt.y);
              });
              ctx.lineTo(tipX, tipY);
              ctx.stroke();
              ctx.restore();
            }

            // Camadas do Feixe Laser Arcano (violeta real -> ametista -> magenta -> núcleo lilás-branco)
            const drawLaserLayer = (color: string, width: number, blur: number, alphaMult: number) => {
              ctx.save();
              ctx.globalAlpha = masterAlpha * beamFade * alphaMult;
              ctx.strokeStyle = color;
              ctx.lineWidth = width;
              ctx.lineCap = 'round';
              ctx.shadowColor = color;
              ctx.shadowBlur = blur;
              ctx.beginPath();
              ctx.moveTo(src.x, src.y);
              ctx.lineTo(tipX, tipY);
              ctx.stroke();
              ctx.restore();
            };

            const pulseW = 1 + Math.sin(sec * 42) * 0.14;
            drawLaserLayer('#6d28d9', 26 * pulseW, 30, 0.42);
            drawLaserLayer('#a855f7', 14 * pulseW, 22, 0.78);
            drawLaserLayer('#e879f9', 7.2 * pulseW, 14, 0.94);
            drawLaserLayer('#faf5ff', 3.2 * pulseW, 8, 1);

            // Hélice rúnica senoidal percorrendo o feixe
            const bdx = tipX - src.x;
            const bdy = tipY - src.y;
            const bLen = Math.max(1, Math.hypot(bdx, bdy));
            const bnx = -bdy / bLen;
            const bny = bdx / bLen;
            ctx.save();
            ctx.globalAlpha = masterAlpha * beamFade * 0.72;
            ctx.strokeStyle = '#f0abfc';
            ctx.lineWidth = 2;
            ctx.shadowColor = '#d946ef';
            ctx.shadowBlur = 12;
            ctx.beginPath();
            const segs = 26;
            for (let s = 0; s <= segs; s++) {
              const u = s / segs;
              const wave = Math.sin(u * Math.PI * 5 - sec * 26) * 11 * Math.sin(u * Math.PI);
              const wx = src.x + bdx * u + bnx * wave;
              const wy = src.y + bdy * u + bny * wave;
              if (s === 0) ctx.moveTo(wx, wy);
              else ctx.lineTo(wx, wy);
            }
            ctx.stroke();
            ctx.restore();

            // Ponto focal incandescente na ponta cortante do laser
            const tipG = ctx.createRadialGradient(tipX, tipY, 2, tipX, tipY, 44);
            tipG.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
            tipG.addColorStop(0.32, 'rgba(232, 121, 249, 0.85)');
            tipG.addColorStop(0.7, 'rgba(124, 58, 237, 0.42)');
            tipG.addColorStop(1, 'transparent');
            ctx.save();
            ctx.globalAlpha = masterAlpha * beamFade;
            ctx.fillStyle = tipG;
            ctx.beginPath();
            ctx.arc(tipX, tipY, 44, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          // 3. Fissuras de corte plasma + ondas de choque + estilhaços prismáticos em cada alvo cortado
          orderedTargets.forEach((tg, idx) => {
            const hitT = hitTimes[idx];
            if (p < hitT) return;
            const lp = Math.min(1, (p - hitT) / Math.max(0.28, 1 - hitT));
            const easeOut = 1 - Math.pow(1 - lp, 3);
            const slashAlpha = masterAlpha * (lp < 0.72 ? 1 : Math.max(0, 1 - (lp - 0.72) / 0.28));

            // Halo residual violeta na carta fatiada
            const burnG = ctx.createRadialGradient(tg.x, tg.y, 4, tg.x, tg.y, 46 + easeOut * 28);
            burnG.addColorStop(0, 'rgba(250, 245, 255, 0.75)');
            burnG.addColorStop(0.38, 'rgba(217, 70, 239, 0.55)');
            burnG.addColorStop(0.75, 'rgba(109, 40, 217, 0.24)');
            burnG.addColorStop(1, 'transparent');
            ctx.save();
            ctx.globalAlpha = slashAlpha * 0.85;
            ctx.fillStyle = burnG;
            ctx.beginPath();
            ctx.arc(tg.x, tg.y, 46 + easeOut * 28, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            // Onda de choque mágica expandindo
            ctx.save();
            ctx.globalAlpha = masterAlpha * Math.max(0, 1 - easeOut * 0.92);
            ctx.strokeStyle = '#e879f9';
            ctx.lineWidth = Math.max(1.5, 4.8 * (1 - easeOut * 0.75));
            ctx.shadowColor = '#a855f7';
            ctx.shadowBlur = 18;
            ctx.beginPath();
            ctx.arc(tg.x, tg.y, 18 + easeOut * 62, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();

            // Corte diagonal afiado de plasma através da unidade
            const slashGrow = Math.min(1, lp / 0.18);
            const halfLen = 54 * slashGrow;
            const angle = idx % 2 === 0 ? -0.68 : -0.52;
            const sx1 = tg.x - Math.cos(angle) * halfLen;
            const sy1 = tg.y - Math.sin(angle) * halfLen;
            const sx2 = tg.x + Math.cos(angle) * halfLen;
            const sy2 = tg.y + Math.sin(angle) * halfLen;

            ctx.save();
            ctx.globalAlpha = slashAlpha;
            ctx.lineCap = 'round';
            ctx.strokeStyle = '#7c3aed';
            ctx.lineWidth = 14 * (1 - lp * 0.45);
            ctx.shadowColor = '#a855f7';
            ctx.shadowBlur = 22;
            ctx.beginPath();
            ctx.moveTo(sx1, sy1);
            ctx.lineTo(sx2, sy2);
            ctx.stroke();

            ctx.strokeStyle = '#e879f9';
            ctx.lineWidth = 6.5 * (1 - lp * 0.4);
            ctx.beginPath();
            ctx.moveTo(sx1, sy1);
            ctx.lineTo(sx2, sy2);
            ctx.stroke();

            ctx.strokeStyle = '#faf5ff';
            ctx.lineWidth = 2.6 * (1 - lp * 0.35);
            ctx.beginPath();
            ctx.moveTo(sx1, sy1);
            ctx.lineTo(sx2, sy2);
            ctx.stroke();
            ctx.restore();

            // Estilhaços prismáticos saltando do corte
            for (let sh = 0; sh < 8; sh++) {
              const sa = angle + (sh % 2 === 0 ? Math.PI / 2 : -Math.PI / 2) + ((sh - 3.5) * 0.26);
              const sd = 14 + easeOut * (46 + (sh % 3) * 18);
              const px = tg.x + Math.cos(sa) * sd;
              const py = tg.y + Math.sin(sa) * sd;
              const sz = Math.max(1.6, 5.2 * (1 - lp * 0.72));
              ctx.save();
              ctx.globalAlpha = masterAlpha * Math.max(0, 1 - lp * 0.95);
              ctx.fillStyle = sh % 3 === 0 ? '#faf5ff' : sh % 3 === 1 ? '#e879f9' : '#a855f7';
              ctx.shadowColor = '#c084fc';
              ctx.shadowBlur = 10;
              ctx.beginPath();
              ctx.moveTo(px, py - sz * 1.4);
              ctx.lineTo(px + sz, py);
              ctx.lineTo(px, py + sz * 1.4);
              ctx.lineTo(px - sz, py);
              ctx.closePath();
              ctx.fill();
              ctx.restore();
            }
          });

          ctx.restore();
          const midTarget = orderedTargets[Math.floor(orderedTargets.length / 2)] || primaryTarget;
          drawBadge(
            midTarget.x,
            Math.max(76, midTarget.y - 98),
            vfx.label || '🔮 RAIO LASER DA TORRE DE ÓDER!',
            '#c084fc',
            '#faf5ff',
            masterAlpha
          );
          break;
        }

        // 92. PASSIVA SECRETA: XADREZ — COROAÇÃO DE "O REI" (CHECK MATE)
        case 'xadrez_checkmate_mark': {
          const kingPt = primaryTarget;
          const courtPoints: Point[] = [];
          const courtIds = vfx.metadata?.courtPieceIds || [];
          for (const cid of courtIds) {
            const pt = getElementCenter(`[data-unit-instance-id="${cid}"]`);
            if (pt) courtPoints.push(pt);
          }
          if (courtPoints.length === 0) {
            courtPoints.push(src);
          }

          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // Vinheta imperial escarlate-dourada sutil
          const veilAlpha = Math.sin(p * Math.PI) * 0.28;
          const veil = ctx.createRadialGradient(kingPt.x, kingPt.y, 40, kingPt.x, kingPt.y, Math.max(vw, vh) * 0.65);
          veil.addColorStop(0, `rgba(251, 191, 36, ${veilAlpha * 0.45})`);
          veil.addColorStop(0.45, `rgba(153, 27, 27, ${veilAlpha * 0.65})`);
          veil.addColorStop(1, `rgba(9, 6, 12, ${veilAlpha * 0.9})`);
          ctx.fillStyle = veil;
          ctx.fillRect(0, 0, vw, vh);

          // 1. Feixes reais dourado-escarlate convergindo das 5 peças da Corte de Xadrez até O REI (0..58%)
          const convP = Math.min(1, p / 0.45);
          const beamAlpha = p < 0.52 ? 1 : Math.max(0, 1 - (p - 0.52) / 0.26);
          if (beamAlpha > 0.01) {
            courtPoints.forEach((cp, idx) => {
              const ex = cp.x + (kingPt.x - cp.x) * convP;
              const ey = cp.y + (kingPt.y - cp.y) * convP;
              const midX = (cp.x + kingPt.x) * 0.5 + (idx - (courtPoints.length - 1) / 2) * 28;
              const midY = (cp.y + kingPt.y) * 0.5 - 32;

              // Selo dourado sobre cada peça da corte
              ctx.save();
              ctx.globalAlpha = masterAlpha * beamAlpha * 0.85;
              ctx.strokeStyle = '#fbbf24';
              ctx.lineWidth = 2.4;
              ctx.shadowColor = '#f59e0b';
              ctx.shadowBlur = 14;
              ctx.beginPath();
              ctx.arc(cp.x, cp.y, 34 + Math.sin(sec * 8 + idx) * 4, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();

              // Arco de convergência real
              ctx.save();
              ctx.globalAlpha = masterAlpha * beamAlpha * 0.88;
              ctx.strokeStyle = idx % 2 === 0 ? '#fbbf24' : '#ef4444';
              ctx.lineWidth = 4.2;
              ctx.shadowColor = '#f59e0b';
              ctx.shadowBlur = 16;
              ctx.beginPath();
              for (let s = 0; s <= 20; s++) {
                const u = (s / 20) * convP;
                const mu = 1 - u;
                const px = mu * mu * cp.x + 2 * mu * u * midX + u * u * kingPt.x;
                const py = mu * mu * cp.y + 2 * mu * u * midY + u * u * kingPt.y;
                if (s === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              }
              ctx.stroke();

              // Núcleo claro
              ctx.strokeStyle = '#fef3c7';
              ctx.lineWidth = 1.6;
              ctx.beginPath();
              ctx.moveTo(cp.x, cp.y);
              ctx.lineTo(ex, ey);
              ctx.stroke();
              ctx.restore();
            });
          }

          // 2. Grade sutil de tabuleiro de xadrez sob O REI (28%..95%)
          if (p >= 0.25) {
            const gridP = Math.min(1, (p - 0.25) / 0.25);
            const gridFade = p < 0.78 ? gridP : Math.max(0, 1 - (p - 0.78) / 0.22);
            const tile = 22;
            ctx.save();
            ctx.translate(kingPt.x, kingPt.y);
            for (let gx = -3; gx <= 2; gx++) {
              for (let gy = -3; gy <= 2; gy++) {
                const distFromCenter = Math.hypot(gx + 0.5, gy + 0.5);
                if (distFromCenter > 3.1) continue;
                const falloff = Math.max(0, 1 - distFromCenter / 3.2);
                const isLight = (gx + gy) % 2 === 0;
                ctx.fillStyle = isLight
                  ? `rgba(251, 191, 36, ${0.22 * falloff * gridFade * masterAlpha})`
                  : `rgba(185, 28, 28, ${0.26 * falloff * gridFade * masterAlpha})`;
                ctx.fillRect(gx * tile, gy * tile, tile - 1, tile - 1);
              }
            }
            ctx.restore();
          }

          // 3. Mira giratória de Xeque-Mate + Impacto Escarlate-Dourado sobre O REI (36%..100%)
          if (p >= 0.36) {
            const lockP = Math.min(1, (p - 0.36) / 0.22);
            const easeLock = 1 - Math.pow(1 - lockP, 3);
            const impP = Math.max(0, (p - 0.44) / 0.56);

            // Explosão de marcação escarlate-dourada
            const haloG = ctx.createRadialGradient(kingPt.x, kingPt.y, 6, kingPt.x, kingPt.y, 78 + impP * 44);
            haloG.addColorStop(0, 'rgba(254, 243, 199, 0.92)');
            haloG.addColorStop(0.32, 'rgba(251, 191, 36, 0.65)');
            haloG.addColorStop(0.65, 'rgba(220, 38, 38, 0.38)');
            haloG.addColorStop(1, 'transparent');
            ctx.save();
            ctx.globalAlpha = masterAlpha * (1 - impP * 0.55);
            ctx.fillStyle = haloG;
            ctx.beginPath();
            ctx.arc(kingPt.x, kingPt.y, 78 + impP * 44, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            // Retículo de Xeque-Mate giratório travando no alvo
            const retR = 96 - easeLock * 34;
            ctx.save();
            ctx.translate(kingPt.x, kingPt.y);
            ctx.rotate(sec * 2.4);
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 3.4;
            ctx.shadowColor = '#f59e0b';
            ctx.shadowBlur = 18;
            ctx.beginPath();
            ctx.arc(0, 0, retR, 0, Math.PI * 2);
            ctx.stroke();

            ctx.strokeStyle = '#fbbf24';
            ctx.lineWidth = 2.2;
            ctx.setLineDash([12, 8]);
            ctx.beginPath();
            ctx.arc(0, 0, retR - 12, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);

            for (let t = 0; t < 4; t++) {
              const ta = (t / 4) * Math.PI * 2;
              ctx.strokeStyle = '#fef3c7';
              ctx.lineWidth = 3.2;
              ctx.beginPath();
              ctx.moveTo(Math.cos(ta) * (retR - 18), Math.sin(ta) * (retR - 18));
              ctx.lineTo(Math.cos(ta) * (retR + 14), Math.sin(ta) * (retR + 14));
              ctx.stroke();
            }
            ctx.restore();

            // Coroa Real Dourada descendo sobre a unidade marcada como O REI
            const crownDrop = (1 - easeLock) * 64;
            const crownY = kingPt.y - 78 - crownDrop + Math.sin(sec * 6) * 3;
            ctx.save();
            ctx.translate(kingPt.x, crownY);
            ctx.fillStyle = '#fbbf24';
            ctx.strokeStyle = '#991b1b';
            ctx.lineWidth = 2.8;
            ctx.shadowColor = '#f59e0b';
            ctx.shadowBlur = 22;
            ctx.beginPath();
            ctx.moveTo(-26, 14);
            ctx.lineTo(-30, -10);
            ctx.lineTo(-12, 2);
            ctx.lineTo(0, -18);
            ctx.lineTo(12, 2);
            ctx.lineTo(30, -10);
            ctx.lineTo(26, 14);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Cruz real no topo da coroa + joia escarlate central
            ctx.strokeStyle = '#fef3c7';
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.moveTo(0, -18);
            ctx.lineTo(0, -30);
            ctx.moveTo(-6, -24);
            ctx.lineTo(6, -24);
            ctx.stroke();

            ctx.fillStyle = '#dc2626';
            ctx.beginPath();
            ctx.arc(0, 5, 4.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          ctx.restore();
          drawBadge(
            kingPt.x,
            Math.max(82, kingPt.y - 128),
            vfx.label || '♟️👑 XEQUE-MATE · O REI FOI MARCADO!',
            '#fbbf24',
            '#fef2f2',
            masterAlpha
          );
          break;
        }

        // 93. NELAR (TIER 3 · NANEYA · SOMBRIO): ECLIPSE DO REFLEXO SOMBRIO
        // Magia sombria moderna em onda varrendo todos os inimigos (ENFRAQUECIDO 3R) + reflexo espectral de carta
        case 'nelar_shadow_eclipse': {
          const drawKind = vfx.metadata?.nelarDrawKind || 'normal';
          const hasRealTargets = (vfx.targetIds && vfx.targetIds.length > 0) || isPreview;
          const enemyBandY = vfx.ownerSide === 'opponent' ? vh * 0.66 : vh * 0.34;
          const activeTargets = hasRealTargets ? targets : [];

          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // 0. Véu atmosférico de eclipse obsidiana-violeta
          const veilPeak = Math.sin(Math.min(1, p / 0.94) * Math.PI);
          const veilGrad = ctx.createRadialGradient(src.x, src.y, 24, src.x, src.y, Math.max(vw, vh) * 0.85);
          veilGrad.addColorStop(0, `rgba(168, 85, 247, ${0.24 * veilPeak})`);
          veilGrad.addColorStop(0.32, `rgba(59, 7, 100, ${0.38 * veilPeak})`);
          veilGrad.addColorStop(0.75, `rgba(12, 4, 24, ${0.52 * veilPeak})`);
          veilGrad.addColorStop(1, `rgba(4, 2, 10, ${0.62 * veilPeak})`);
          ctx.fillStyle = veilGrad;
          ctx.fillRect(0, 0, vw, vh);

          // 1. FASE 1 (0%..52%): Singularidade de Eclipse & Prisma Octogonal Espelhado em Nelar
          const eclipseAppear = Math.min(1, p / 0.16);
          const eclipseFade = p < 0.62 ? 1 : Math.max(0, 1 - (p - 0.62) / 0.32);
          if (eclipseFade > 0.01) {
            const pulse = 1 + Math.sin(sec * 14) * 0.06;
            const coreR = (38 + eclipseAppear * 22) * pulse;

            ctx.save();
            ctx.translate(src.x, src.y);
            ctx.globalAlpha = masterAlpha * eclipseFade;

            // Corona externa iridescente (magenta-violeta)
            const coronaG = ctx.createRadialGradient(0, 0, coreR * 0.55, 0, 0, coreR * 2.4);
            coronaG.addColorStop(0, 'rgba(240, 171, 252, 0.95)');
            coronaG.addColorStop(0.28, 'rgba(168, 85, 247, 0.72)');
            coronaG.addColorStop(0.62, 'rgba(190, 24, 93, 0.34)');
            coronaG.addColorStop(1, 'transparent');
            ctx.fillStyle = coronaG;
            ctx.beginPath();
            ctx.arc(0, 0, coreR * 2.4, 0, Math.PI * 2);
            ctx.fill();

            // Dois anéis prismáticos octogonais contra-rotativos (Espelho Sombrio)
            for (let ring = 0; ring < 2; ring++) {
              ctx.save();
              ctx.rotate((ring === 0 ? 1 : -1.45) * sec * 2.1 + ring * 0.4);
              const rr = ring === 0 ? coreR * 1.48 : coreR * 1.12;
              ctx.strokeStyle = ring === 0 ? '#e879f9' : '#c084fc';
              ctx.lineWidth = ring === 0 ? 2.4 : 1.7;
              ctx.shadowColor = '#a855f7';
              ctx.shadowBlur = 18;
              ctx.beginPath();
              for (let k = 0; k <= 8; k++) {
                const ang = (k / 8) * Math.PI * 2;
                const px = Math.cos(ang) * rr;
                const py = Math.sin(ang) * rr;
                if (k === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              }
              ctx.closePath();
              ctx.stroke();

              // Vértices luminosos geométricos
              for (let k = 0; k < 8; k++) {
                const ang = (k / 8) * Math.PI * 2;
                ctx.fillStyle = k % 2 === 0 ? '#fdf4ff' : '#f472b6';
                ctx.beginPath();
                ctx.arc(Math.cos(ang) * rr, Math.sin(ang) * rr, ring === 0 ? 3.2 : 2.1, 0, Math.PI * 2);
                ctx.fill();
              }
              ctx.restore();
            }

            // Núcleo negro do Eclipse (Sol Negro) + anel de corte brilhante
            ctx.fillStyle = '#06020e';
            ctx.shadowColor = '#d946ef';
            ctx.shadowBlur = 24;
            ctx.beginPath();
            ctx.arc(0, 0, coreR * 0.62, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = '#fae8ff';
            ctx.lineWidth = 2.8;
            ctx.beginPath();
            ctx.arc(0, 0, coreR * 0.64, 0, Math.PI * 2);
            ctx.stroke();

            // Crescente interno giratório
            ctx.save();
            ctx.rotate(-sec * 3.4);
            ctx.strokeStyle = '#f0abfc';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.arc(0, 0, coreR * 0.44, -0.7, 2.2);
            ctx.stroke();
            ctx.restore();

            ctx.restore();
          }

          // 2. FASE 2 (20%..74%): Onda Crescente de Magia Sombria + Fitas Umbrais até cada inimigo
          if (p >= 0.2) {
            const waveP = Math.min(1, (p - 0.2) / 0.42);
            const easeWave = 1 - Math.pow(1 - waveP, 3);
            const waveFade = p < 0.56 ? 1 : Math.max(0, 1 - (p - 0.56) / 0.22);

            // Onda expansiva dupla em arco varrendo a mesa
            if (waveFade > 0.01) {
              const maxWaveR = Math.hypot(vw, vh) * 0.62;
              const curR = 46 + easeWave * maxWaveR;
              ctx.save();
              ctx.globalAlpha = masterAlpha * waveFade;

              // Halo difuso da onda sombria
              const ringG = ctx.createRadialGradient(src.x, src.y, Math.max(4, curR - 54), src.x, src.y, curR + 22);
              ringG.addColorStop(0, 'transparent');
              ringG.addColorStop(0.55, 'rgba(147, 51, 234, 0.34)');
              ringG.addColorStop(0.82, 'rgba(232, 121, 249, 0.72)');
              ringG.addColorStop(0.92, 'rgba(244, 63, 94, 0.52)');
              ringG.addColorStop(1, 'transparent');
              ctx.fillStyle = ringG;
              ctx.beginPath();
              ctx.arc(src.x, src.y, curR + 22, 0, Math.PI * 2);
              ctx.fill();

              // Crista afiada branca-violeta da onda
              ctx.strokeStyle = '#f5d0fe';
              ctx.lineWidth = 3.2 * (1 - waveP * 0.45);
              ctx.shadowColor = '#d946ef';
              ctx.shadowBlur = 22;
              ctx.beginPath();
              ctx.arc(src.x, src.y, curR, 0, Math.PI * 2);
              ctx.stroke();

              // Segunda onda harmônica atrasada
              if (waveP > 0.12) {
                const r2 = 30 + Math.max(0, easeWave - 0.14) * maxWaveR;
                ctx.strokeStyle = 'rgba(244, 63, 94, 0.78)';
                ctx.lineWidth = 2;
                ctx.setLineDash([18, 12]);
                ctx.beginPath();
                ctx.arc(src.x, src.y, r2, 0, Math.PI * 2);
                ctx.stroke();
                ctx.setLineDash([]);
              }
              ctx.restore();
            }

            // Fitas umbrais sinuosas guiadas diretamente de Nelar até cada inimigo
            const ribbonGrow = Math.min(1, (p - 0.22) / 0.26);
            const ribbonFade = p < 0.54 ? 1 : Math.max(0, 1 - (p - 0.54) / 0.24);
            if (ribbonFade > 0.01) {
              const ribbonTargets =
                activeTargets.length > 0
                  ? activeTargets
                  : [
                      { x: vw * 0.35, y: enemyBandY },
                      { x: vw * 0.5, y: enemyBandY },
                      { x: vw * 0.65, y: enemyBandY },
                    ];

              ribbonTargets.forEach((tg, idx) => {
                const spread = (idx - (ribbonTargets.length - 1) / 2) * 58;
                const cp1x = src.x + (tg.x - src.x) * 0.32 + spread;
                const cp1y = src.y + (tg.y - src.y) * 0.18 + Math.sin(sec * 10 + idx) * 26;
                const cp2x = src.x + (tg.x - src.x) * 0.72 - spread * 0.65;
                const cp2y = src.y + (tg.y - src.y) * 0.82 - Math.cos(sec * 9 + idx) * 24;

                const sampleBezier = (u: number) => {
                  const mu = 1 - u;
                  return {
                    x:
                      mu * mu * mu * src.x +
                      3 * mu * mu * u * cp1x +
                      3 * mu * u * u * cp2x +
                      u * u * u * tg.x,
                    y:
                      mu * mu * mu * src.y +
                      3 * mu * mu * u * cp1y +
                      3 * mu * u * u * cp2y +
                      u * u * u * tg.y,
                  };
                };

                ctx.save();
                ctx.globalAlpha = masterAlpha * ribbonFade;
                ctx.lineCap = 'round';

                // Camada externa obsidiana-violeta
                ctx.strokeStyle = 'rgba(126, 34, 206, 0.85)';
                ctx.lineWidth = 10;
                ctx.shadowColor = '#a855f7';
                ctx.shadowBlur = 20;
                ctx.beginPath();
                const steps = 24;
                for (let s = 0; s <= steps; s++) {
                  const u = (s / steps) * ribbonGrow;
                  const pt = sampleBezier(u);
                  if (s === 0) ctx.moveTo(pt.x, pt.y);
                  else ctx.lineTo(pt.x, pt.y);
                }
                ctx.stroke();

                // Filamento interno incandescente magenta-branco
                ctx.strokeStyle = idx % 2 === 0 ? '#f5d0fe' : '#fda4af';
                ctx.lineWidth = 2.8;
                ctx.shadowColor = '#e879f9';
                ctx.shadowBlur = 12;
                ctx.stroke();

                // Ponta de cometa umbral viajando ao longo da fita
                const head = sampleBezier(ribbonGrow);
                ctx.fillStyle = '#ffffff';
                ctx.shadowColor = '#e879f9';
                ctx.shadowBlur = 22;
                ctx.beginPath();
                ctx.arc(head.x, head.y, 5.8, 0, Math.PI * 2);
                ctx.fill();

                ctx.restore();
              });
            }
          }

          // 3. FASE 3 (44%..100%): Impacto de Fratura Sombria & Selo ENFRAQUECIDO (3R) em cada inimigo
          if (p >= 0.44 && activeTargets.length > 0) {
            const impP = Math.min(1, (p - 0.44) / 0.56);
            const snapEase = 1 - Math.pow(1 - Math.min(1, impP / 0.25), 3);

            activeTargets.forEach((tg, idx) => {
              ctx.save();
              ctx.translate(tg.x, tg.y);
              ctx.globalAlpha = masterAlpha * (1 - impP * 0.25);

              // Explosão sombria carmesim-violeta no alvo
              const burstR = 26 + snapEase * 68;
              const bg = ctx.createRadialGradient(0, 0, 4, 0, 0, burstR);
              bg.addColorStop(0, 'rgba(15, 5, 28, 0.92)');
              bg.addColorStop(0.42, 'rgba(147, 51, 234, 0.62)');
              bg.addColorStop(0.76, 'rgba(244, 63, 94, 0.42)');
              bg.addColorStop(1, 'transparent');
              ctx.fillStyle = bg;
              ctx.beginPath();
              ctx.arc(0, 0, burstR, 0, Math.PI * 2);
              ctx.fill();

              // Selo hexagonal de espelho partido se fechando sobre o inimigo
              const hexR = 76 - snapEase * 22;
              ctx.save();
              ctx.rotate(-sec * 1.8 + idx * 0.6);
              ctx.strokeStyle = '#e879f9';
              ctx.lineWidth = 2.6;
              ctx.shadowColor = '#c026d3';
              ctx.shadowBlur = 16;
              ctx.beginPath();
              for (let k = 0; k <= 6; k++) {
                const a = (k / 6) * Math.PI * 2;
                const px = Math.cos(a) * hexR;
                const py = Math.sin(a) * hexR;
                if (k === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              }
              ctx.closePath();
              ctx.stroke();
              ctx.restore();

              // Estilhaços de espelho negro irradiando do impacto
              for (let sh = 0; sh < 8; sh++) {
                const a = (sh / 8) * Math.PI * 2 + idx * 0.35;
                const dist = 22 + impP * 68;
                const sx = Math.cos(a) * dist;
                const sy = Math.sin(a) * dist;
                ctx.save();
                ctx.translate(sx, sy);
                ctx.rotate(a + impP * 2.5);
                ctx.fillStyle = sh % 2 === 0 ? '#f0abfc' : '#fb7185';
                ctx.globalAlpha = masterAlpha * Math.max(0, 1 - impP * 1.15);
                ctx.beginPath();
                ctx.moveTo(0, -6);
                ctx.lineTo(4, 0);
                ctx.lineTo(0, 6);
                ctx.lineTo(-4, 0);
                ctx.closePath();
                ctx.fill();
                ctx.restore();
              }

              // Tríade de setas descendentes neon ENFRAQUECIDO (-40% DANO · 3R)
              for (let ch = 0; ch < 3; ch++) {
                const chY = -28 + ch * 16 + impP * 24;
                ctx.strokeStyle = ch === 1 ? '#fdf4ff' : '#fb7185';
                ctx.lineWidth = 4;
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                ctx.shadowColor = '#e11d48';
                ctx.shadowBlur = 16;
                ctx.beginPath();
                ctx.moveTo(-22, chY - 9);
                ctx.lineTo(0, chY + 8);
                ctx.lineTo(22, chY - 9);
                ctx.stroke();
              }

              ctx.restore();
            });
          }

          // 4. FASE 4 (52%..98%): Reflexo Espectral da Carta Comprada (Buff +10 Poder / Cópia Fugaz) sobre Nelar
          if (p >= 0.52 && drawKind !== 'empty') {
            const cardP = Math.min(1, (p - 0.52) / 0.46);
            const cardRise = (1 - Math.pow(1 - Math.min(1, cardP / 0.4), 3)) * 54;
            const cardFade = cardP < 0.72 ? Math.min(1, cardP / 0.2) : Math.max(0, 1 - (cardP - 0.72) / 0.28);
            const isSplitCopy = drawKind === 'skill_copy' || drawKind === 'both';
            const isShadowBoost = drawKind === 'shadow_buff' || drawKind === 'both';

            const drawPhantomCard = (ox: number, oy: number, rot: number, accent: string, border: string, labelTxt?: string) => {
              ctx.save();
              ctx.translate(src.x + ox, src.y - 34 - cardRise + oy);
              ctx.rotate(rot);
              ctx.globalAlpha = masterAlpha * cardFade;

              ctx.shadowColor = accent;
              ctx.shadowBlur = 20;
              const cg = ctx.createLinearGradient(-22, -30, 22, 30);
              cg.addColorStop(0, '#1e1036');
              cg.addColorStop(0.55, '#090414');
              cg.addColorStop(1, '#3b0764');
              ctx.fillStyle = cg;
              ctx.strokeStyle = border;
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              ctx.roundRect(-21, -30, 42, 60, 4);
              ctx.fill();
              ctx.stroke();

              // Filete holográfico interno + diamante central
              ctx.strokeStyle = 'rgba(245, 208, 254, 0.6)';
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.roundRect(-16, -25, 32, 50, 2);
              ctx.stroke();

              ctx.fillStyle = border;
              ctx.beginPath();
              ctx.moveTo(0, -10);
              ctx.lineTo(8, 0);
              ctx.lineTo(0, 10);
              ctx.lineTo(-8, 0);
              ctx.closePath();
              ctx.fill();

              if (labelTxt) {
                ctx.font = '900 10px ui-monospace, SFMono-Regular, Menlo, monospace';
                ctx.textAlign = 'center';
                ctx.fillStyle = '#ffffff';
                ctx.shadowColor = accent;
                ctx.shadowBlur = 10;
                ctx.fillText(labelTxt, 0, -37);
              }
              ctx.restore();
            };

            if (isSplitCopy) {
              const splitOffset = Math.min(1, cardP / 0.45) * 28;
              drawPhantomCard(-splitOffset, 0, -0.14, '#c026d3', '#f0abfc', isShadowBoost ? '+10 PODER' : undefined);
              drawPhantomCard(splitOffset, -4, 0.14, '#38bdf8', '#7dd3fc', 'FUGAZ');
            } else if (isShadowBoost) {
              drawPhantomCard(0, 0, Math.sin(sec * 7) * 0.04, '#d946ef', '#f5d0fe', '+10 PODER');
            } else {
              drawPhantomCard(0, 0, Math.sin(sec * 6) * 0.04, '#a855f7', '#d8b4fe', '+1 CARTA');
            }
          }

          ctx.restore();

          const badgeAnchorX = activeTargets.length > 0 ? vw * 0.5 : src.x;
          const badgeAnchorY = activeTargets.length > 0 ? Math.max(82, enemyBandY - 108) : Math.max(82, src.y - 122);
          drawBadge(
            badgeAnchorX,
            badgeAnchorY,
            vfx.label || '🌑✨ ECLIPSE SOMBRIO DE NELAR · ENFRAQUECIDO (3R) + COMPRA!',
            '#e879f9',
            '#fdf4ff',
            masterAlpha
          );
          break;
        }

        // 94. HYLZ, O ÍDOLO DO SOL (ESTRUTURA TIER 2 · FOGO): DETONAÇÃO DO NÚCLEO SOLAR
        // Implosão incandescente do Ídolo Solar -> Supernova cataclísmica + Rajadas de fogo solar cortando cada inimigo
        case 'hylz_solar_core_detonation': {
          const hasRealTargets = (vfx.targetIds && vfx.targetIds.length > 0) || isPreview;
          const enemyBandY = vfx.ownerSide === 'opponent' ? vh * 0.66 : vh * 0.34;
          const activeTargets = hasRealTargets ? targets : [];
          // Caso Hylz já tenha saído do DOM ao detonar, ancora no pedestal de Estrutura do lado dono
          const originX = src.x;
          const originY = src.y;

          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // 0. Véu atmosférico solar abrasador + flash de supernova no ápice (p ~ 0.30..0.46)
          const heatVeil = Math.sin(Math.min(1, p / 0.96) * Math.PI);
          const bgGrad = ctx.createRadialGradient(
            originX,
            originY,
            20,
            originX,
            originY,
            Math.max(vw, vh) * 0.92
          );
          bgGrad.addColorStop(0, `rgba(254, 240, 138, ${0.34 * heatVeil})`);
          bgGrad.addColorStop(0.26, `rgba(249, 115, 22, ${0.34 * heatVeil})`);
          bgGrad.addColorStop(0.62, `rgba(153, 27, 27, ${0.28 * heatVeil})`);
          bgGrad.addColorStop(1, `rgba(28, 7, 4, ${0.44 * heatVeil})`);
          ctx.fillStyle = bgGrad;
          ctx.fillRect(0, 0, vw, vh);

          if (p >= 0.27 && p <= 0.48) {
            const flashPeak = Math.sin(((p - 0.27) / 0.21) * Math.PI);
            ctx.fillStyle = `rgba(255, 247, 205, ${0.38 * flashPeak})`;
            ctx.fillRect(0, 0, vw, vh);
          }

          // 1. FASE 1 (0%..36%): Sobrecarga & Implosão do Núcleo do Ídolo Solar
          if (p <= 0.42) {
            const chargeP = Math.min(1, p / 0.3);
            const implosionFade = p < 0.3 ? 1 : Math.max(0, 1 - (p - 0.3) / 0.12);
            const contract = p < 0.24 ? 1 - chargeP * 0.35 : 0.65 + ((p - 0.24) / 0.18) * 1.4;
            const coreR = (26 + chargeP * 26) * contract;

            ctx.save();
            ctx.translate(originX, originY);
            ctx.globalAlpha = masterAlpha * implosionFade;

            // Aura de calor concentrado
            const coreGlow = ctx.createRadialGradient(0, 0, 4, 0, 0, coreR * 2.9);
            coreGlow.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
            coreGlow.addColorStop(0.24, 'rgba(254, 240, 138, 0.92)');
            coreGlow.addColorStop(0.55, 'rgba(249, 115, 22, 0.62)');
            coreGlow.addColorStop(1, 'transparent');
            ctx.fillStyle = coreGlow;
            ctx.beginPath();
            ctx.arc(0, 0, coreR * 2.9, 0, Math.PI * 2);
            ctx.fill();

            // Dois anéis solares geométricos contra-rotativos (Selo do Ídolo do Sol)
            for (let ring = 0; ring < 2; ring++) {
              ctx.save();
              ctx.rotate((ring === 0 ? 1 : -1.55) * sec * (3.2 + chargeP * 4.5));
              const rr = ring === 0 ? coreR * 1.75 : coreR * 1.25;
              ctx.strokeStyle = ring === 0 ? '#fde047' : '#fb923c';
              ctx.lineWidth = ring === 0 ? 3.0 : 2.1;
              ctx.shadowColor = '#f97316';
              ctx.shadowBlur = 20;
              ctx.beginPath();
              ctx.arc(0, 0, rr, 0, Math.PI * 2);
              ctx.stroke();

              // 12 pontas solares triangulares no anel externo
              const spikes = ring === 0 ? 12 : 8;
              for (let k = 0; k < spikes; k++) {
                const ang = (k / spikes) * Math.PI * 2;
                const innerR = rr * 0.92;
                const tipR = rr * (ring === 0 ? 1.38 : 1.28);
                ctx.fillStyle = k % 2 === 0 ? '#fef9c3' : '#f97316';
                ctx.beginPath();
                ctx.moveTo(Math.cos(ang - 0.12) * innerR, Math.sin(ang - 0.12) * innerR);
                ctx.lineTo(Math.cos(ang) * tipR, Math.sin(ang) * tipR);
                ctx.lineTo(Math.cos(ang + 0.12) * innerR, Math.sin(ang + 0.12) * innerR);
                ctx.closePath();
                ctx.fill();
              }
              ctx.restore();
            }

            // Filamentos de plasma puxados para o centro (implosão)
            for (let i = 0; i < 16; i++) {
              const ang = (i / 16) * Math.PI * 2 + sec * 1.4;
              const dist = (1 - chargeP) * 120 + 22;
              const x0 = Math.cos(ang) * (dist + 34);
              const y0 = Math.sin(ang) * (dist + 34);
              const x1 = Math.cos(ang) * dist;
              const y1 = Math.sin(ang) * dist;
              ctx.strokeStyle = i % 2 === 0 ? '#fef08a' : '#fb923c';
              ctx.lineWidth = 2.6;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(x0, y0);
              ctx.lineTo(x1, y1);
              ctx.stroke();
            }

            // Núcleo branco-ouro incandescente
            ctx.fillStyle = '#ffffff';
            ctx.shadowColor = '#facc15';
            ctx.shadowBlur = 32;
            ctx.beginPath();
            ctx.arc(0, 0, Math.max(8, coreR * 0.62), 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          // 2. FASE 2 (28%..88%): Detonação Supernova — Ondas de Choque, Raios Corona & Jatos de Fogo Solar
          if (p >= 0.27) {
            const blastP = Math.min(1, (p - 0.27) / 0.68);
            const blastEase = 1 - Math.pow(1 - blastP, 3);
            const blastFade = blastP < 0.52 ? 1 : Math.max(0, 1 - (blastP - 0.52) / 0.48);

            // 2A. Três ondas de choque expansivas concêntricas a partir de Hylz
            for (let w = 0; w < 3; w++) {
              const wp = Math.max(0, Math.min(1, (blastP - w * 0.065) / 0.72));
              if (wp <= 0) continue;
              const wEase = 1 - Math.pow(1 - wp, 2.6);
              const wAlpha = (1 - wp) * masterAlpha * (w === 0 ? 0.96 : w === 1 ? 0.8 : 0.62);
              const radius = 26 + wEase * Math.max(vw, vh) * (0.58 + w * 0.14);

              ctx.save();
              ctx.globalAlpha = wAlpha;
              ctx.strokeStyle = w === 0 ? '#fef9c3' : w === 1 ? '#fb923c' : '#dc2626';
              ctx.lineWidth = (1 - wp) * (w === 0 ? 14 : w === 1 ? 10 : 7) + 1.5;
              ctx.shadowColor = w === 0 ? '#facc15' : '#ea580c';
              ctx.shadowBlur = 28;
              ctx.beginPath();
              ctx.arc(originX, originY, radius, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            }

            // 2B. 14 Raios de Corona Solar explodindo da estátua detonada
            if (blastFade > 0.02) {
              ctx.save();
              ctx.translate(originX, originY);
              ctx.rotate(sec * 0.7);
              ctx.globalAlpha = masterAlpha * blastFade * 0.88;
              for (let r = 0; r < 14; r++) {
                const ang = (r / 14) * Math.PI * 2;
                const len = (r % 2 === 0 ? 220 : 150) * (0.35 + blastEase * 0.95);
                const spread = r % 2 === 0 ? 0.095 : 0.065;
                const rayG = ctx.createLinearGradient(0, 0, Math.cos(ang) * len, Math.sin(ang) * len);
                rayG.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
                rayG.addColorStop(0.32, 'rgba(253, 224, 71, 0.85)');
                rayG.addColorStop(0.7, 'rgba(234, 88, 12, 0.42)');
                rayG.addColorStop(1, 'transparent');
                ctx.fillStyle = rayG;
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(Math.cos(ang - spread) * len * 0.72, Math.sin(ang - spread) * len * 0.72);
                ctx.lineTo(Math.cos(ang) * len, Math.sin(ang) * len);
                ctx.lineTo(Math.cos(ang + spread) * len * 0.72, Math.sin(ang + spread) * len * 0.72);
                ctx.closePath();
                ctx.fill();
              }

              // Núcleo de explosão remanescente
              const remG = ctx.createRadialGradient(0, 0, 4, 0, 0, 115 * (0.4 + blastEase * 0.85));
              remG.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
              remG.addColorStop(0.28, 'rgba(253, 224, 71, 0.82)');
              remG.addColorStop(0.6, 'rgba(234, 88, 12, 0.42)');
              remG.addColorStop(1, 'transparent');
              ctx.fillStyle = remG;
              ctx.beginPath();
              ctx.arc(0, 0, 115 * (0.4 + blastEase * 0.85), 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }

            // 2C. Rajadas de Fogo Solar em arcos de plasma atingindo cada unidade inimiga
            activeTargets.forEach((t, idx) => {
              const stagger = idx * 0.045;
              const jetP = Math.max(0, Math.min(1, (blastP - stagger) / 0.56));
              if (jetP <= 0) return;

              const dx = t.x - originX;
              const dy = t.y - originY;
              const dist = Math.hypot(dx, dy) || 1;
              const nx = -dy / dist;
              const ny = dx / dist;
              const curveSign = idx % 2 === 0 ? 1 : -1;
              const ctrlX = (originX + t.x) * 0.5 + nx * (48 + (idx % 3) * 18) * curveSign;
              const ctrlY = (originY + t.y) * 0.5 + ny * (48 + (idx % 3) * 18) * curveSign;

              const travel = Math.min(1, jetP / 0.42);
              const jetFade = jetP < 0.55 ? 1 : Math.max(0, 1 - (jetP - 0.55) / 0.45);

              // Desenha o feixe curvo de plasma solar (3 camadas: aura vermelha, chama laranja, núcleo branco-ouro)
              if (jetFade > 0.02) {
                const steps = 18;
                const drawArcPath = () => {
                  ctx.beginPath();
                  for (let s = 0; s <= steps; s++) {
                    const u = (s / steps) * travel;
                    const inv = 1 - u;
                    const px = inv * inv * originX + 2 * inv * u * ctrlX + u * u * t.x;
                    const py = inv * inv * originY + 2 * inv * u * ctrlY + u * u * t.y;
                    if (s === 0) ctx.moveTo(px, py);
                    else ctx.lineTo(px, py);
                  }
                };

                ctx.save();
                ctx.lineCap = 'round';
                ctx.globalAlpha = masterAlpha * jetFade;

                ctx.strokeStyle = 'rgba(220, 38, 38, 0.65)';
                ctx.lineWidth = 20 * jetFade;
                ctx.shadowColor = '#ef4444';
                ctx.shadowBlur = 24;
                drawArcPath();
                ctx.stroke();

                ctx.strokeStyle = 'rgba(251, 146, 60, 0.92)';
                ctx.lineWidth = 10.5 * jetFade;
                ctx.shadowColor = '#f97316';
                ctx.shadowBlur = 16;
                drawArcPath();
                ctx.stroke();

                ctx.strokeStyle = '#fef9c3';
                ctx.lineWidth = 4.2 * jetFade;
                ctx.shadowColor = '#fde047';
                ctx.shadowBlur = 10;
                drawArcPath();
                ctx.stroke();

                // Cabeça do meteoro de fogo na ponta do jato
                const tipU = travel;
                const tipInv = 1 - tipU;
                const tipX = tipInv * tipInv * originX + 2 * tipInv * tipU * ctrlX + tipU * tipU * t.x;
                const tipY = tipInv * tipInv * originY + 2 * tipInv * tipU * ctrlY + tipU * tipU * t.y;
                const tipG = ctx.createRadialGradient(tipX, tipY, 2, tipX, tipY, 24);
                tipG.addColorStop(0, '#ffffff');
                tipG.addColorStop(0.4, '#fde047');
                tipG.addColorStop(0.75, 'rgba(249, 115, 22, 0.7)');
                tipG.addColorStop(1, 'transparent');
                ctx.fillStyle = tipG;
                ctx.beginPath();
                ctx.arc(tipX, tipY, 24, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
              }

              // Impacto Incandescente + Selo de Queimadura Solar no inimigo atingido
              if (jetP >= 0.36) {
                const impP = Math.min(1, (jetP - 0.36) / 0.64);
                const impEase = 1 - Math.pow(1 - impP, 2.4);
                const impFade = impP < 0.45 ? 1 : Math.max(0, 1 - (impP - 0.45) / 0.55);

                ctx.save();
                ctx.translate(t.x, t.y);
                ctx.globalAlpha = masterAlpha * impFade;

                // Bola de fogo solar expandindo no alvo
                const hitR = 26 + impEase * 68;
                const hitG = ctx.createRadialGradient(0, 0, 4, 0, 0, hitR);
                hitG.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
                hitG.addColorStop(0.28, 'rgba(253, 224, 71, 0.88)');
                hitG.addColorStop(0.58, 'rgba(249, 115, 22, 0.68)');
                hitG.addColorStop(0.85, 'rgba(185, 28, 28, 0.34)');
                hitG.addColorStop(1, 'transparent');
                ctx.fillStyle = hitG;
                ctx.beginPath();
                ctx.arc(0, 0, hitR, 0, Math.PI * 2);
                ctx.fill();

                // Anel de impacto + 8 línguas de fogo em estrela giratória
                ctx.strokeStyle = '#fde047';
                ctx.lineWidth = (1 - impP) * 5 + 1.5;
                ctx.shadowColor = '#f97316';
                ctx.shadowBlur = 16;
                ctx.beginPath();
                ctx.arc(0, 0, 18 + impEase * 52, 0, Math.PI * 2);
                ctx.stroke();

                ctx.rotate(sec * 2.6 + idx);
                for (let f = 0; f < 8; f++) {
                  const fang = (f / 8) * Math.PI * 2;
                  const flen = 28 + impEase * 36;
                  ctx.fillStyle = f % 2 === 0 ? '#fef08a' : '#f97316';
                  ctx.beginPath();
                  ctx.moveTo(Math.cos(fang - 0.16) * 14, Math.sin(fang - 0.16) * 14);
                  ctx.lineTo(Math.cos(fang) * flen, Math.sin(fang) * flen);
                  ctx.lineTo(Math.cos(fang + 0.16) * 14, Math.sin(fang + 0.16) * 14);
                  ctx.closePath();
                  ctx.fill();
                }

                // Brasas e fagulhas subindo do inimigo incendiado
                for (let sp = 0; sp < 7; sp++) {
                  const seed = idx * 17 + sp * 31;
                  const sx = Math.sin(seed * 1.9) * (20 + impEase * 34);
                  const sy = 18 - impEase * (58 + (sp % 4) * 18);
                  const sr = Math.max(1.4, (1 - impP) * 4.2);
                  ctx.fillStyle = sp % 2 === 0 ? '#fef08a' : '#fb923c';
                  ctx.beginPath();
                  ctx.arc(sx, sy, sr, 0, Math.PI * 2);
                  ctx.fill();
                }

                ctx.restore();
              }
            });

            // 2D. Chuva radial de brasas douradas e cinzas incandescentes pela arena
            ctx.save();
            for (let e = 0; e < 34; e++) {
              const ang = (e / 34) * Math.PI * 2 + Math.sin(e * 3.7) * 0.25;
              const speed = 95 + (e % 7) * 42;
              const dist = blastEase * speed * 1.45;
              const ex = originX + Math.cos(ang) * dist;
              const ey = originY + Math.sin(ang) * dist - blastP * 44;
              const eAlpha = masterAlpha * blastFade * (0.45 + (e % 3) * 0.22);
              ctx.globalAlpha = eAlpha;
              ctx.fillStyle = e % 3 === 0 ? '#fef9c3' : e % 3 === 1 ? '#fbbf24' : '#f97316';
              ctx.shadowColor = '#f97316';
              ctx.shadowBlur = 10;
              ctx.beginPath();
              ctx.arc(ex, ey, 2.1 + (e % 4) * 1.0, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          }

          ctx.restore();

          const hylzBadgeX = activeTargets.length > 0 ? vw * 0.5 : originX;
          const hylzBadgeY = activeTargets.length > 0 ? Math.max(82, enemyBandY - 108) : Math.max(82, originY - 118);
          drawBadge(
            hylzBadgeX,
            hylzBadgeY,
            vfx.label || '☀️💥 DETONAÇÃO DO NÚCLEO SOLAR DE HYLZ!',
            '#f97316',
            '#fef3c7',
            masterAlpha
          );
          break;
        }

        // 95. FLORÉLIA, O CORAÇÃO DA FLORA (ESTRUTURA TIER 1 · TELÚRICO):
        // GERMINAÇÃO DO BULBO MÁGICO (ATAQUE -> PLANTA CARNÍVORA | DEFESA -> LÍRIO MÍSTICO | MESA CHEIA -> +2 PODER PLANTAS)
        case 'florelia_floral_bloom': {
          const variant = vfx.metadata?.floreliaPlantVariant || 'carnivora';
          const isCarnivora = variant === 'carnivora';
          const isOvergrow = variant === 'overgrow';
          const alliedY = vfx.ownerSide === 'opponent' ? vh * 0.34 : vh * 0.66;
          const originX = src.x;
          const originY = src.y;
          const activeTargets =
            targets.length > 0
              ? targets
              : [{ x: vw * 0.5, y: alliedY, w: 112, h: 156 }];

          // Paleta botânica específica para cada planta mágica ou florescimento dourado de mesa cheia
          const primaryHex = isOvergrow ? '#facc15' : isCarnivora ? '#84cc16' : '#2dd4bf';
          const secondaryHex = isOvergrow ? '#34d399' : isCarnivora ? '#22c55e' : '#34d399';
          const accentHex = isOvergrow ? '#fef08a' : isCarnivora ? '#f43f5e' : '#f0fdfa';
          const glowRgba = isOvergrow
            ? 'rgba(250, 204, 21,'
            : isCarnivora
            ? 'rgba(132, 204, 22,'
            : 'rgba(45, 212, 191,';
          const accentRgba = isOvergrow
            ? 'rgba(52, 211, 153,'
            : isCarnivora
            ? 'rgba(244, 63, 94,'
            : 'rgba(167, 243, 208,';

          ctx.save();
          ctx.globalAlpha = masterAlpha;

          // 0. Véu de floresta bioluminescente suave em volta do Coração da Flora
          const canopyEnv = Math.sin(Math.min(1, p / 0.96) * Math.PI);
          const canopyGrad = ctx.createRadialGradient(
            originX,
            originY,
            18,
            originX,
            originY,
            Math.max(vw, vh) * 0.72
          );
          canopyGrad.addColorStop(0, `${glowRgba} ${0.24 * canopyEnv})`);
          canopyGrad.addColorStop(0.35, `rgba(16, 185, 129, ${0.18 * canopyEnv})`);
          canopyGrad.addColorStop(0.7, `rgba(6, 78, 59, ${0.14 * canopyEnv})`);
          canopyGrad.addColorStop(1, 'transparent');
          ctx.fillStyle = canopyGrad;
          ctx.fillRect(0, 0, vw, vh);

          // 1. FASE 1 (0%..52%): Coração da Flora pulsa com mandala de 6 folhas ao redor de Florélia
          if (p <= 0.62) {
            const heartFade = p < 0.42 ? Math.min(1, p / 0.14) : Math.max(0, 1 - (p - 0.42) / 0.2);
            const heartPulse = 1 + Math.sin(p * Math.PI * 5) * 0.08;
            const heartR = (38 + p * 32) * heartPulse;

            ctx.save();
            ctx.translate(originX, originY);
            ctx.globalAlpha = masterAlpha * heartFade;

            const heartGlow = ctx.createRadialGradient(0, 0, 4, 0, 0, heartR * 2.1);
            heartGlow.addColorStop(0, 'rgba(254, 249, 195, 0.92)');
            heartGlow.addColorStop(0.32, `${glowRgba} 0.68)`);
            heartGlow.addColorStop(0.68, 'rgba(16, 185, 129, 0.28)');
            heartGlow.addColorStop(1, 'transparent');
            ctx.fillStyle = heartGlow;
            ctx.beginPath();
            ctx.arc(0, 0, heartR * 2.1, 0, Math.PI * 2);
            ctx.fill();

            // Mandala rotativa de 6 pétalas-folhas de Florélia
            ctx.rotate(sec * 1.45);
            for (let i = 0; i < 6; i++) {
              ctx.save();
              ctx.rotate((i / 6) * Math.PI * 2);
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.quadraticCurveTo(heartR * 0.42, -heartR * 0.34, heartR, 0);
              ctx.quadraticCurveTo(heartR * 0.42, heartR * 0.34, 0, 0);
              ctx.closePath();
              ctx.fillStyle = i % 2 === 0 ? `${glowRgba} 0.38)` : 'rgba(253, 230, 138, 0.28)';
              ctx.strokeStyle = i % 2 === 0 ? primaryHex : '#fde68a';
              ctx.lineWidth = 1.8;
              ctx.shadowColor = primaryHex;
              ctx.shadowBlur = 14;
              ctx.fill();
              ctx.stroke();
              ctx.restore();
            }
            ctx.restore();
          }

          // 2. Para cada planta mágica gerada: Vinhas Vivas + Voo do Bulbo Mágico -> Desabrochar Exclusivo
          activeTargets.forEach((tgt, idx) => {
            const delay = idx * 0.05;
            const localP = Math.max(0, Math.min(1, (p - delay) / Math.max(0.1, 1 - delay)));
            if (localP <= 0) return;

            const dx = tgt.x - originX;
            const dy = tgt.y - originY;
            const dist = Math.hypot(dx, dy);
            const arcLift = Math.max(76, Math.min(170, dist * 0.34 + 62));
            const ctrlX = (originX + tgt.x) * 0.5 + (dx >= 0 ? -18 : 18);
            const ctrlY = Math.min(originY, tgt.y) - arcLift;

            // 2A. Vinhas bioluminescentes entrelaçadas guiando o bulbo (0%..68%)
            if (localP <= 0.72) {
              const vineGrowth = Math.min(1, localP / 0.44);
              const vineAlpha = localP < 0.48 ? 1 : Math.max(0, 1 - (localP - 0.48) / 0.24);
              const steps = 28;
              const maxStep = Math.max(2, Math.floor(steps * vineGrowth));

              ctx.save();
              ctx.globalAlpha = masterAlpha * vineAlpha;
              for (let strand = 0; strand < 2; strand++) {
                ctx.beginPath();
                for (let s = 0; s <= maxStep; s++) {
                  const t = s / steps;
                  const inv = 1 - t;
                  const bx = inv * inv * originX + 2 * inv * t * ctrlX + t * t * tgt.x;
                  const by = inv * inv * originY + 2 * inv * t * ctrlY + t * t * tgt.y;
                  const wave = Math.sin(t * Math.PI * 5 + sec * 6 + strand * Math.PI) * (7 + strand * 3) * Math.sin(t * Math.PI);
                  const px = bx + wave * 0.55;
                  const py = by + wave;
                  if (s === 0) ctx.moveTo(px, py);
                  else ctx.lineTo(px, py);
                }
                ctx.strokeStyle = strand === 0 ? primaryHex : '#fde68a';
                ctx.lineWidth = strand === 0 ? 3.4 : 1.9;
                ctx.shadowColor = primaryHex;
                ctx.shadowBlur = 14;
                ctx.lineCap = 'round';
                ctx.stroke();

                // Pequenas folhas brotando ao longo da vinha principal
                if (strand === 0) {
                  for (let lf = 4; lf < maxStep; lf += 5) {
                    const t = lf / steps;
                    const inv = 1 - t;
                    const lx = inv * inv * originX + 2 * inv * t * ctrlX + t * t * tgt.x;
                    const ly = inv * inv * originY + 2 * inv * t * ctrlY + t * t * tgt.y;
                    const leafSide = lf % 10 === 4 ? 1 : -1;
                    ctx.save();
                    ctx.translate(lx, ly);
                    ctx.rotate(leafSide * 0.8 + Math.sin(sec * 5 + lf) * 0.16);
                    ctx.fillStyle = secondaryHex;
                    ctx.beginPath();
                    ctx.ellipse(leafSide * 7, 0, 7.5, 3.2, 0, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.restore();
                  }
                }
              }
              ctx.restore();
            }

            // 2B. Bulbo Mágico flutuando ao longo da vinha (0%..46%)
            if (localP <= 0.48) {
              const travelT = Math.min(1, localP / 0.44);
              const easedT = 1 - Math.pow(1 - travelT, 2.2);
              const inv = 1 - easedT;
              const bulbX = inv * inv * originX + 2 * inv * easedT * ctrlX + easedT * easedT * tgt.x;
              const bulbY = inv * inv * originY + 2 * inv * easedT * ctrlY + easedT * easedT * tgt.y;
              const swell = travelT > 0.78 ? 1 + ((travelT - 0.78) / 0.22) * 0.65 : 0.75 + travelT * 0.35;
              const bulbR = 16 * swell;

              ctx.save();
              ctx.translate(bulbX, bulbY);
              ctx.rotate(Math.sin(sec * 8) * 0.12);

              // Halo do bulbo
              const bulbGlow = ctx.createRadialGradient(0, 0, 2, 0, 0, bulbR * 2.5);
              bulbGlow.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
              bulbGlow.addColorStop(0.32, `${glowRgba} 0.85)`);
              bulbGlow.addColorStop(0.7, `${accentRgba} 0.35)`);
              bulbGlow.addColorStop(1, 'transparent');
              ctx.fillStyle = bulbGlow;
              ctx.beginPath();
              ctx.arc(0, 0, bulbR * 2.5, 0, Math.PI * 2);
              ctx.fill();

              // Corpo em gota do Bulbo Mágico com nervuras douradas
              ctx.beginPath();
              ctx.moveTo(0, -bulbR * 1.45);
              ctx.bezierCurveTo(bulbR * 1.15, -bulbR * 0.35, bulbR * 0.95, bulbR * 1.05, 0, bulbR * 1.15);
              ctx.bezierCurveTo(-bulbR * 0.95, bulbR * 1.05, -bulbR * 1.15, -bulbR * 0.35, 0, -bulbR * 1.45);
              ctx.closePath();
              const bulbFill = ctx.createLinearGradient(0, -bulbR * 1.4, 0, bulbR * 1.15);
              bulbFill.addColorStop(0, '#fef9c3');
              bulbFill.addColorStop(0.45, primaryHex);
              bulbFill.addColorStop(1, '#065f46');
              ctx.fillStyle = bulbFill;
              ctx.strokeStyle = '#fef08a';
              ctx.lineWidth = 2;
              ctx.shadowColor = primaryHex;
              ctx.shadowBlur = 18;
              ctx.fill();
              ctx.stroke();

              // Nervura luminosa central do bulbo
              ctx.beginPath();
              ctx.moveTo(0, -bulbR * 1.1);
              ctx.lineTo(0, bulbR * 0.9);
              ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
              ctx.lineWidth = 1.6;
              ctx.stroke();
              ctx.restore();
            }

            // 2C. FASE 2 & 3 (42%..100%): DESABROCHAR DO BULBO NO ALVO (CLÍMAX EXCLUSIVO)
            if (localP >= 0.42) {
              const bloomP = Math.min(1, (localP - 0.42) / 0.58);
              const unfurl = 1 - Math.pow(1 - Math.min(1, bloomP / 0.46), 3);
              const bloomFade = bloomP < 0.72 ? 1 : Math.max(0, 1 - (bloomP - 0.72) / 0.28);

              ctx.save();
              ctx.translate(tgt.x, tgt.y);
              ctx.globalAlpha = masterAlpha * bloomFade;

              // Onda de choque botânica em anel duplo
              for (let rIdx = 0; rIdx < 2; rIdx++) {
                const ringP = Math.max(0, Math.min(1, (bloomP - rIdx * 0.08) / 0.65));
                if (ringP <= 0 || ringP >= 1) continue;
                const rad = 22 + ringP * (rIdx === 0 ? 112 : 82);
                ctx.save();
                ctx.globalAlpha = masterAlpha * (1 - ringP) * 0.9;
                ctx.strokeStyle = rIdx === 0 ? primaryHex : accentHex;
                ctx.lineWidth = (1 - ringP) * (rIdx === 0 ? 5.2 : 3.0);
                ctx.shadowColor = rIdx === 0 ? primaryHex : accentHex;
                ctx.shadowBlur = 18;
                ctx.beginPath();
                ctx.arc(0, 0, rad, 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
              }

              // Flash de desabrochar no instante de abertura
              if (bloomP < 0.34) {
                const flashA = Math.sin((bloomP / 0.34) * Math.PI);
                const flashG = ctx.createRadialGradient(0, 0, 4, 0, 0, 96 * (0.6 + bloomP));
                flashG.addColorStop(0, `rgba(255, 255, 255, ${0.95 * flashA})`);
                flashG.addColorStop(0.35, `${glowRgba} ${0.72 * flashA})`);
                flashG.addColorStop(1, 'transparent');
                ctx.fillStyle = flashG;
                ctx.beginPath();
                ctx.arc(0, 0, 96 * (0.6 + bloomP), 0, Math.PI * 2);
                ctx.fill();
              }

              if (isCarnivora) {
                // === VARIANTE ATAQUE: PLANTA CARNÍVORA (Cálice Espinhoso + Pétalas Dentadas + Névoa Corrosiva) ===
                const petalCount = 8;
                const petalLen = 28 + unfurl * 62;
                ctx.save();
                ctx.rotate(sec * 0.95);
                for (let k = 0; k < petalCount; k++) {
                  ctx.save();
                  ctx.rotate((k / petalCount) * Math.PI * 2);
                  // Pétala predadora afiada com borda serrilhada/espinhosa
                  ctx.beginPath();
                  ctx.moveTo(0, 0);
                  ctx.quadraticCurveTo(petalLen * 0.36, -petalLen * 0.28, petalLen * 0.72, -petalLen * 0.14);
                  ctx.lineTo(petalLen, 0);
                  ctx.lineTo(petalLen * 0.72, petalLen * 0.14);
                  ctx.quadraticCurveTo(petalLen * 0.36, petalLen * 0.28, 0, 0);
                  ctx.closePath();

                  const pGrad = ctx.createLinearGradient(0, 0, petalLen, 0);
                  pGrad.addColorStop(0, 'rgba(6, 78, 59, 0.85)');
                  pGrad.addColorStop(0.55, 'rgba(132, 204, 22, 0.75)');
                  pGrad.addColorStop(1, 'rgba(244, 63, 94, 0.92)');
                  ctx.fillStyle = pGrad;
                  ctx.strokeStyle = k % 2 === 0 ? '#bef264' : '#fb7185';
                  ctx.lineWidth = 1.8;
                  ctx.shadowColor = '#84cc16';
                  ctx.shadowBlur = 14;
                  ctx.fill();
                  ctx.stroke();
                  ctx.restore();
                }
                ctx.restore();

                // Duas mandíbulas de vinha espinhosa estalando ao redor do núcleo
                const snapClose = Math.sin(Math.min(1, bloomP / 0.55) * Math.PI);
                for (let jaw = -1; jaw <= 1; jaw += 2) {
                  ctx.save();
                  ctx.scale(jaw, 1);
                  ctx.rotate(-0.42 + snapClose * 0.28);
                  ctx.strokeStyle = '#bef264';
                  ctx.lineWidth = 3.2;
                  ctx.shadowColor = '#84cc16';
                  ctx.shadowBlur = 14;
                  ctx.beginPath();
                  ctx.arc(0, 0, 44 + unfurl * 20, -Math.PI * 0.35, Math.PI * 0.35);
                  ctx.stroke();
                  // Espinhos da mandíbula
                  for (let sp = -2; sp <= 2; sp++) {
                    const ang = sp * 0.26;
                    const rBase = 44 + unfurl * 20;
                    const sx = Math.cos(ang) * rBase;
                    const sy = Math.sin(ang) * rBase;
                    ctx.fillStyle = '#fb7185';
                    ctx.beginPath();
                    ctx.moveTo(sx, sy);
                    ctx.lineTo(sx - Math.cos(ang) * 12, sy - Math.sin(ang) * 12 + 4);
                    ctx.lineTo(sx - Math.cos(ang) * 12, sy - Math.sin(ang) * 12 - 4);
                    ctx.closePath();
                    ctx.fill();
                  }
                  ctx.restore();
                }
              } else {
                // === VARIANTE DEFESA: LÍRIO MÍSTICO (Coroa Dupla de Lótus/Lírio Iridescente + Orvalho Regenerador) ===
                for (let crown = 0; crown < 2; crown++) {
                  const petalCount = crown === 0 ? 8 : 6;
                  const petalLen = (crown === 0 ? 30 : 20) + unfurl * (crown === 0 ? 64 : 44);
                  ctx.save();
                  ctx.rotate((crown === 0 ? 1 : -1.2) * sec * 0.75 + (crown === 1 ? Math.PI / 6 : 0));
                  for (let k = 0; k < petalCount; k++) {
                    ctx.save();
                    ctx.rotate((k / petalCount) * Math.PI * 2);
                    ctx.beginPath();
                    ctx.moveTo(0, 0);
                    ctx.bezierCurveTo(
                      petalLen * 0.32,
                      -petalLen * 0.36,
                      petalLen * 0.78,
                      -petalLen * 0.28,
                      petalLen,
                      0
                    );
                    ctx.bezierCurveTo(
                      petalLen * 0.78,
                      petalLen * 0.28,
                      petalLen * 0.32,
                      petalLen * 0.36,
                      0,
                      0
                    );
                    ctx.closePath();
                    const lilyGrad = ctx.createLinearGradient(0, 0, petalLen, 0);
                    if (crown === 0) {
                      lilyGrad.addColorStop(0, 'rgba(16, 185, 129, 0.75)');
                      lilyGrad.addColorStop(0.55, 'rgba(45, 212, 191, 0.65)');
                      lilyGrad.addColorStop(1, 'rgba(240, 253, 250, 0.92)');
                    } else {
                      lilyGrad.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
                      lilyGrad.addColorStop(0.5, 'rgba(167, 243, 208, 0.78)');
                      lilyGrad.addColorStop(1, 'rgba(255, 255, 255, 0.95)');
                    }
                    ctx.fillStyle = lilyGrad;
                    ctx.strokeStyle = crown === 0 ? '#5eead4' : '#fef9c3';
                    ctx.lineWidth = 1.7;
                    ctx.shadowColor = '#2dd4bf';
                    ctx.shadowBlur = 16;
                    ctx.fill();
                    ctx.stroke();
                    ctx.restore();
                  }
                  ctx.restore();
                }

                // Raios dourados do estame + anel sagrado de regeneração
                ctx.save();
                ctx.rotate(-sec * 1.1);
                ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
                ctx.lineWidth = 1.6;
                ctx.setLineDash([6, 6]);
                ctx.beginPath();
                ctx.arc(0, 0, 34 + unfurl * 32, 0, Math.PI * 2);
                ctx.stroke();
                ctx.setLineDash([]);
                ctx.restore();
              }

              // Núcleo luminoso central da flor
              const centerCore = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
              centerCore.addColorStop(0, '#ffffff');
              centerCore.addColorStop(0.45, '#fef08a');
              centerCore.addColorStop(1, 'transparent');
              ctx.fillStyle = centerCore;
              ctx.beginPath();
              ctx.arc(0, 0, 26, 0, Math.PI * 2);
              ctx.fill();

              // 3. Pólen bioluminescente e gotículas/esporos vivos subindo ao redor da carta gerada
              for (let sp = 0; sp < 24; sp++) {
                const ang = (sp / 24) * Math.PI * 2 + bloomP * 1.9 + sp * 0.4;
                const spreadR = (18 + (sp % 5) * 14) * (0.4 + bloomP * 1.1);
                const riseY = -bloomP * (42 + (sp % 4) * 18);
                const px = Math.cos(ang) * spreadR;
                const py = Math.sin(ang) * spreadR * 0.65 + riseY;
                const pSize = 2.0 + (sp % 3) * 1.3;
                ctx.fillStyle =
                  sp % 3 === 0 ? '#fef08a' : sp % 3 === 1 ? primaryHex : accentHex;
                ctx.shadowColor = primaryHex;
                ctx.shadowBlur = 10;
                ctx.beginPath();
                ctx.arc(px, py, pSize, 0, Math.PI * 2);
                ctx.fill();
              }

              ctx.restore();
            }
          });

          ctx.restore();

          const badgeTarget = activeTargets[0];
          const badgeX = badgeTarget ? (badgeTarget.x + vw * 0.5) * 0.5 : vw * 0.5;
          const badgeY = Math.max(82, (badgeTarget ? badgeTarget.y : alliedY) - 108);
          drawBadge(
            badgeX,
            badgeY,
            vfx.label ||
              (isOvergrow
                ? '🌺✨ FLORÉLIA · MESA CHEIA → +2 PODER PARA CADA PLANTA!'
                : isCarnivora
                ? '🌺🪴 FLORÉLIA · RODADA DE ATAQUE → PLANTA CARNÍVORA!'
                : '🌺🪷 FLORÉLIA · RODADA DE DEFESA → LÍRIO MÍSTICO!'),
            primaryHex,
            isOvergrow ? '#fef9c3' : isCarnivora ? '#ecfccb' : '#ccfbf1',
            masterAlpha
          );
          break;
        }

        case 'forja_temper_complete': {
          // FORJA PRIMORDIAL — CONCLUSÃO DA TÊMPERA (2600ms Cinematográfico)
          // Fase 1 (0.00..0.46): Fornalha incandescente + Bigorna Celestial + 3 Marteladas do Martelo Espectral com 56 faíscas incandescentes
          // Fase 2 (0.46..1.00): Choque de Têmpera + Raios Divinos da Classe + Ascensão da Arma Mítica estilizada + Feixe rumo à mão!
          const accentHex = vfx.metadata?.mythicWeaponAccent || '#f59e0b';
          const shape = vfx.metadata?.mythicWeaponShape || 'blade';
          const weaponName = vfx.metadata?.mythicWeaponName || 'Arma Mítica';
          const weaponEl = vfx.metadata?.mythicWeaponElement || 'Neutro';
          const cx = src ? (src.x * 0.35 + vw * 0.5 * 0.65) : vw * 0.5;
          const cy = vh * 0.50;
          const easeOutCubic = (x: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
          const easeInOutQuad = (x: number) => {
            const c = Math.max(0, Math.min(1, x));
            return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
          };
          const lerp = (a: number, b: number, tVal: number) => a + (b - a) * tVal;

          const drawWeaponGlyph = (s: number, glowAmt: number) => {
            ctx.save();
            ctx.scale(s, s);
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.shadowColor = accentHex;
            ctx.shadowBlur = glowAmt;

            // Metallic core gradient
            const metalGrad = ctx.createLinearGradient(0, -78, 0, 74);
            metalGrad.addColorStop(0, '#ffffff');
            metalGrad.addColorStop(0.32, '#fef08a');
            metalGrad.addColorStop(0.68, accentHex);
            metalGrad.addColorStop(1, '#451a03');

            ctx.fillStyle = metalGrad;
            ctx.strokeStyle = '#fffbeb';
            ctx.lineWidth = 2.4;

            if (shape === 'trident') {
              // Shaft
              ctx.beginPath();
              ctx.moveTo(0, 72);
              ctx.lineTo(0, -34);
              ctx.stroke();
              // Center & outer prongs
              ctx.beginPath();
              ctx.moveTo(0, -82);
              ctx.lineTo(7, -46);
              ctx.lineTo(0, -34);
              ctx.lineTo(-7, -46);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
              for (const side of [-1, 1]) {
                ctx.beginPath();
                ctx.moveTo(0, -30);
                ctx.quadraticCurveTo(side * 26, -34, side * 24, -66);
                ctx.lineTo(side * 16, -54);
                ctx.quadraticCurveTo(side * 15, -36, 0, -24);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
              }
            } else if (shape === 'hammer') {
              // Handle
              ctx.beginPath();
              ctx.moveTo(0, 74);
              ctx.lineTo(0, -34);
              ctx.lineWidth = 5;
              ctx.stroke();
              ctx.lineWidth = 2.4;
              // Massive runic hammer head
              ctx.beginPath();
              ctx.moveTo(-40, -60);
              ctx.lineTo(40, -60);
              ctx.lineTo(46, -42);
              ctx.lineTo(40, -24);
              ctx.lineTo(-40, -24);
              ctx.lineTo(-46, -42);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
            } else if (shape === 'halberd') {
              ctx.beginPath();
              ctx.moveTo(0, 76);
              ctx.lineTo(0, -76);
              ctx.lineWidth = 3.5;
              ctx.stroke();
              ctx.lineWidth = 2.2;
              // Crescent frost axe blade
              ctx.beginPath();
              ctx.moveTo(0, -56);
              ctx.quadraticCurveTo(40, -48, 36, -12);
              ctx.quadraticCurveTo(18, -22, 0, -18);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
              // Back spike
              ctx.beginPath();
              ctx.moveTo(0, -42);
              ctx.lineTo(-22, -48);
              ctx.lineTo(0, -32);
              ctx.closePath();
              ctx.fill();
            } else if (shape === 'spear') {
              ctx.beginPath();
              ctx.moveTo(0, 78);
              ctx.lineTo(0, -36);
              ctx.lineWidth = 3.6;
              ctx.stroke();
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              ctx.moveTo(0, -86);
              ctx.lineTo(13, -44);
              ctx.lineTo(0, -26);
              ctx.lineTo(-13, -44);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
            } else if (shape === 'staff') {
              ctx.beginPath();
              ctx.moveTo(0, 76);
              ctx.lineTo(0, -26);
              ctx.lineWidth = 4;
              ctx.stroke();
              // Arcane crescent & crystal core
              ctx.beginPath();
              ctx.arc(0, -48, 22, 0.25 * Math.PI, 1.75 * Math.PI);
              ctx.lineWidth = 4.2;
              ctx.stroke();
              ctx.beginPath();
              ctx.moveTo(0, -68);
              ctx.lineTo(11, -48);
              ctx.lineTo(0, -28);
              ctx.lineTo(-11, -48);
              ctx.closePath();
              ctx.fill();
            } else if (shape === 'orb') {
              // Cosmic astrolabe rings + radiant sphere
              ctx.lineWidth = 2.6;
              ctx.beginPath();
              ctx.ellipse(0, 0, 52, 20, -0.45, 0, Math.PI * 2);
              ctx.stroke();
              ctx.beginPath();
              ctx.ellipse(0, 0, 52, 20, 0.45, 0, Math.PI * 2);
              ctx.stroke();
              const orbGrad = ctx.createRadialGradient(-8, -8, 4, 0, 0, 30);
              orbGrad.addColorStop(0, '#ffffff');
              orbGrad.addColorStop(0.45, '#fde047');
              orbGrad.addColorStop(0.8, accentHex);
              orbGrad.addColorStop(1, '#1e1b4b');
              ctx.fillStyle = orbGrad;
              ctx.beginPath();
              ctx.arc(0, 0, 28, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
            } else if (shape === 'scythe') {
              ctx.beginPath();
              ctx.moveTo(-6, 76);
              ctx.quadraticCurveTo(4, 10, 0, -56);
              ctx.lineWidth = 4;
              ctx.stroke();
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              ctx.moveTo(0, -58);
              ctx.quadraticCurveTo(56, -54, 48, -4);
              ctx.quadraticCurveTo(30, -34, -2, -38);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
            } else {
              // blade / greatsword / claymore
              const bladeW = shape === 'greatsword' || shape === 'claymore' ? 14 : 10;
              ctx.beginPath();
              ctx.moveTo(0, -84);
              ctx.lineTo(bladeW, -58);
              ctx.lineTo(bladeW * 0.78, 22);
              ctx.lineTo(-bladeW * 0.78, 22);
              ctx.lineTo(-bladeW, -58);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
              // Crossguard
              ctx.beginPath();
              ctx.moveTo(-28, 22);
              ctx.lineTo(28, 22);
              ctx.lineTo(22, 31);
              ctx.lineTo(-22, 31);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
              // Hilt & Pommel
              ctx.beginPath();
              ctx.moveTo(0, 31);
              ctx.lineTo(0, 62);
              ctx.lineWidth = 5;
              ctx.stroke();
              ctx.beginPath();
              ctx.arc(0, 66, 6.5, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          };

          // 1. Cinematic obsidian-and-ember vignette backdrop
          const bgAlpha = Math.sin(Math.min(1, p * 1.15) * Math.PI) * 0.66;
          ctx.save();
          const vig = ctx.createRadialGradient(cx, cy, 40, cx, cy, Math.max(vw, vh) * 0.72);
          vig.addColorStop(0, `rgba(245, 158, 11, ${bgAlpha * 0.28})`);
          vig.addColorStop(0.45, `rgba(28, 14, 6, ${bgAlpha * 0.65})`);
          vig.addColorStop(1, `rgba(6, 4, 10, ${bgAlpha * 0.92})`);
          ctx.fillStyle = vig;
          ctx.fillRect(0, 0, vw, vh);

          // 2. Furnace volumetric heat glow behind anvil
          const heatR = 120 + p * 190;
          const heatGrad = ctx.createRadialGradient(cx, cy + 28, 10, cx, cy + 28, heatR);
          heatGrad.addColorStop(0, `rgba(254, 240, 138, ${0.75 * masterAlpha})`);
          heatGrad.addColorStop(0.38, `${accentHex}99`);
          heatGrad.addColorStop(0.72, `rgba(234, 88, 12, ${0.32 * masterAlpha})`);
          heatGrad.addColorStop(1, 'transparent');
          ctx.fillStyle = heatGrad;
          ctx.beginPath();
          ctx.arc(cx, cy + 28, heatR, 0, Math.PI * 2);
          ctx.fill();

          // 3. Celestial Anvil (visible 0..0.72, fading gracefully after ascension)
          const anvilAlpha = p < 0.62 ? Math.min(1, p / 0.1) : Math.max(0, 1 - (p - 0.62) / 0.25);
          if (anvilAlpha > 0.01) {
            ctx.save();
            ctx.translate(cx, cy + 62);
            ctx.globalAlpha = anvilAlpha * masterAlpha;
            const anvilGrad = ctx.createLinearGradient(0, -24, 0, 38);
            anvilGrad.addColorStop(0, '#57534e');
            anvilGrad.addColorStop(0.45, '#292524');
            anvilGrad.addColorStop(1, '#0c0a09');
            ctx.fillStyle = anvilGrad;
            ctx.strokeStyle = '#fbbf24';
            ctx.lineWidth = 2.4;
            ctx.shadowColor = '#f59e0b';
            ctx.shadowBlur = 18;
            ctx.beginPath();
            ctx.moveTo(-88, -16);
            ctx.lineTo(74, -16);
            ctx.lineTo(106, -4);
            ctx.lineTo(66, 8);
            ctx.lineTo(44, 14);
            ctx.lineTo(54, 34);
            ctx.lineTo(-56, 34);
            ctx.lineTo(-42, 14);
            ctx.lineTo(-68, 4);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Glowing molten forge rune across anvil face
            ctx.strokeStyle = accentHex;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(-40, 2);
            ctx.lineTo(-14, -6);
            ctx.lineTo(0, 6);
            ctx.lineTo(14, -6);
            ctx.lineTo(40, 2);
            ctx.stroke();
            ctx.restore();
          }

          // 4. Three escalating Spectral Hammer strikes (impacts at p = 0.14, 0.28, 0.42)
          const strikeTimes = [0.14, 0.28, 0.42];
          if (p < 0.48) {
            let activeStrikeIdx = 0;
            for (let i = 0; i < strikeTimes.length; i++) {
              if (p >= strikeTimes[i] - 0.12) activeStrikeIdx = i;
            }
            const tHit = strikeTimes[activeStrikeIdx];
            const rel = (p - (tHit - 0.12)) / 0.16; // 0..1 around strike
            const swingAngle =
              rel < 0.72
                ? -1.25 + Math.pow(Math.max(0, rel / 0.72), 2.4) * 1.25
                : Math.sin(((rel - 0.72) / 0.28) * Math.PI) * -0.22;

            ctx.save();
            ctx.translate(cx + 84, cy + 44);
            ctx.rotate(swingAngle);
            ctx.globalAlpha = Math.min(1, p / 0.08) * (1 - Math.max(0, (p - 0.43) / 0.05));
            ctx.shadowColor = '#fbbf24';
            ctx.shadowBlur = 24;
            // Handle
            ctx.strokeStyle = '#fde68a';
            ctx.lineWidth = 8;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(-82, -2);
            ctx.stroke();
            // Spectral Golden Hammer Head
            const hGrad = ctx.createLinearGradient(-110, -34, -62, 30);
            hGrad.addColorStop(0, '#ffffff');
            hGrad.addColorStop(0.4, '#fbbf24');
            hGrad.addColorStop(1, '#ea580c');
            ctx.fillStyle = hGrad;
            ctx.strokeStyle = '#fef9c3';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.roundRect(-108, -32, 44, 62, 6);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }

          // 5. Strike impact shockwaves + 56 incandescent arcing sparks across all 3 hits
          strikeTimes.forEach((tHit, sIdx) => {
            if (p >= tHit && p < tHit + 0.42) {
              const sp = (p - tHit) / 0.42;
              const ringR = 24 + easeOutCubic(sp) * (135 + sIdx * 55);
              ctx.save();
              ctx.globalAlpha = (1 - sp) * (0.75 + sIdx * 0.1);
              ctx.strokeStyle = sIdx === 2 ? accentHex : '#fde047';
              ctx.lineWidth = 4.5 - sp * 3;
              ctx.shadowColor = sIdx === 2 ? accentHex : '#f97316';
              ctx.shadowBlur = 18;
              ctx.beginPath();
              ctx.arc(cx, cy + 40, ringR, 0, Math.PI * 2);
              ctx.stroke();

              // White-hot flash at exact hit moment
              if (sp < 0.25) {
                const flA = (1 - sp / 0.25) * (0.45 + sIdx * 0.15);
                const flG = ctx.createRadialGradient(cx, cy + 40, 2, cx, cy + 40, 95 + sIdx * 35);
                flG.addColorStop(0, `rgba(255,255,255,${flA})`);
                flG.addColorStop(0.5, `rgba(251,191,36,${flA * 0.6})`);
                flG.addColorStop(1, 'transparent');
                ctx.fillStyle = flG;
                ctx.beginPath();
                ctx.arc(cx, cy + 40, 95 + sIdx * 35, 0, Math.PI * 2);
                ctx.fill();
              }

              // Flying molten sparks with gravity arc
              const sparkCount = sIdx === 2 ? 28 : 14;
              for (let k = 0; k < sparkCount; k++) {
                const ang = -Math.PI * 0.96 + (k / Math.max(1, sparkCount - 1)) * Math.PI * 0.92 + Math.sin(k * 7.3 + sIdx) * 0.16;
                const speed = 130 + ((k * 37 + sIdx * 53) % 180);
                const sx = cx + Math.cos(ang) * speed * sp;
                const sy = cy + 42 + Math.sin(ang) * speed * sp + 150 * sp * sp;
                const tailX = sx - Math.cos(ang) * 14 * (1 - sp * 0.5);
                const tailY = sy - (Math.sin(ang) * 14 + 18 * sp) * (1 - sp * 0.5);
                ctx.strokeStyle = k % 3 === 0 ? '#ffffff' : k % 3 === 1 ? '#fde047' : accentHex;
                ctx.lineWidth = 2.4 * (1 - sp * 0.5);
                ctx.beginPath();
                ctx.moveTo(tailX, tailY);
                ctx.lineTo(sx, sy);
                ctx.stroke();
              }
              ctx.restore();
            }
          });

          // 6. Phase 2 (0.44..1.00): Mythic Weapon Ascension + Volumetric God-Rays + Dual Sacred Forge Rings!
          if (p >= 0.43) {
            const ap = Math.min(1, (p - 0.43) / 0.57);
            const riseEase = easeOutCubic(Math.min(1, ap / 0.45));
            const weaponY = cy + 36 - riseEase * 62 + Math.sin(sec * 4.5) * 4;
            const weaponFade = ap > 0.82 ? Math.max(0, 1 - (ap - 0.82) / 0.18) : Math.min(1, ap / 0.14);

            // Volumetric rotating god-rays tinted in weapon class color
            ctx.save();
            ctx.translate(cx, weaponY);
            ctx.rotate(sec * 0.42);
            ctx.globalAlpha = weaponFade * 0.52;
            const rayCount = 14;
            for (let r = 0; r < rayCount; r++) {
              ctx.save();
              ctx.rotate((r / rayCount) * Math.PI * 2);
              const rayLen = 190 + (r % 2) * 85;
              const rayG = ctx.createLinearGradient(0, 0, rayLen, 0);
              rayG.addColorStop(0, '#ffffff');
              rayG.addColorStop(0.28, accentHex);
              rayG.addColorStop(1, 'transparent');
              ctx.fillStyle = rayG;
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.lineTo(rayLen, -14);
              ctx.lineTo(rayLen, 14);
              ctx.closePath();
              ctx.fill();
              ctx.restore();
            }
            ctx.restore();

            // Two counter-rotating sacred forge rune circles
            for (let ring = 0; ring < 2; ring++) {
              ctx.save();
              ctx.translate(cx, weaponY);
              ctx.rotate((ring === 0 ? 1 : -1.35) * sec * 0.9);
              ctx.globalAlpha = weaponFade * (ring === 0 ? 0.82 : 0.62);
              ctx.strokeStyle = ring === 0 ? '#fde047' : accentHex;
              ctx.lineWidth = ring === 0 ? 2.4 : 1.8;
              ctx.setLineDash(ring === 0 ? [10, 7] : [4, 8]);
              ctx.shadowColor = accentHex;
              ctx.shadowBlur = 14;
              ctx.beginPath();
              ctx.arc(0, 0, ring === 0 ? 96 * riseEase : 122 * riseEase, 0, Math.PI * 2);
              ctx.stroke();
              ctx.setLineDash([]);
              ctx.restore();
            }

            // Heroic Mythic Weapon silhouette rising & glowing
            ctx.save();
            ctx.translate(cx, weaponY);
            ctx.globalAlpha = weaponFade;
            const scalePop = 0.65 + riseEase * 0.55;
            drawWeaponGlyph(scalePop, 30);
            ctx.restore();

            // Delivery comet shooting to player's hand at end of animation
            if (ap > 0.72) {
              const hp = (ap - 0.72) / 0.28;
              const handX = vw * 0.5;
              const handY = vfx.ownerSide === 'opponent' ? vh * 0.08 : vh * 0.92;
              const cometX = lerp(cx, handX, easeInOutQuad(hp));
              const cometY = lerp(weaponY, handY, easeInOutQuad(hp));
              ctx.save();
              ctx.globalAlpha = (1 - hp * 0.35);
              ctx.strokeStyle = accentHex;
              ctx.lineWidth = 6 * (1 - hp * 0.5);
              ctx.shadowColor = '#fde047';
              ctx.shadowBlur = 22;
              ctx.beginPath();
              ctx.moveTo(cx, weaponY);
              ctx.lineTo(cometX, cometY);
              ctx.stroke();
              ctx.fillStyle = '#ffffff';
              ctx.beginPath();
              ctx.arc(cometX, cometY, 10, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
          }

          ctx.restore();

          drawBadge(
            cx,
            Math.max(82, cy - 148),
            vfx.label || `⚒️🔥 TÊMPERA CONCLUÍDA · ${weaponName.toUpperCase()} (${weaponEl})!`,
            accentHex,
            '#fef9c3',
            masterAlpha
          );
          break;
        }

        case 'mythic_weapon_bind': {
          // VÍNCULO DE ARMA MÍTICA (2200ms Cinematográfico)
          // Fase 1 (0.00..0.44): Pilar Celestial + Descida Meteórica da Arma Mítica rumo ao centro da unidade
          // Fase 2 (0.44..1.00): Explosão de Vínculo + Anéis Rúnicos Giratórios + Pilares Elementais + Coroa Dourada de Afinidade!
          const accentHex = vfx.metadata?.mythicWeaponAccent || '#f59e0b';
          const shape = vfx.metadata?.mythicWeaponShape || 'blade';
          const weaponName = vfx.metadata?.mythicWeaponName || 'Arma Mítica';
          const weaponEl = vfx.metadata?.mythicWeaponElement || 'Neutro';
          const isAffinity = Boolean(vfx.metadata?.mythicWeaponAffinity);
          const targetPt = (targets && targets[0]) || src || { x: vw * 0.5, y: vh * 0.55 };
          const tx = targetPt.x;
          const ty = targetPt.y;
          const easeOutCubic = (x: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
          const lerp = (a: number, b: number, tVal: number) => a + (b - a) * tVal;

          // 1. Spotlight vignette around bound unit
          ctx.save();
          const spotAlpha = Math.sin(Math.min(1, p * 1.05) * Math.PI) * 0.52;
          const spot = ctx.createRadialGradient(tx, ty, 35, tx, ty, Math.max(vw, vh) * 0.65);
          spot.addColorStop(0, 'transparent');
          spot.addColorStop(0.55, `rgba(10, 6, 18, ${spotAlpha * 0.55})`);
          spot.addColorStop(1, `rgba(4, 3, 10, ${spotAlpha * 0.9})`);
          ctx.fillStyle = spot;
          ctx.fillRect(0, 0, vw, vh);

          // 2. Celestial Vertical Pillar of Light framing the unit
          const pillarAlpha = p < 0.45 ? Math.min(1, p / 0.16) * 0.72 : Math.max(0, 1 - (p - 0.45) / 0.45) * 0.72;
          if (pillarAlpha > 0.01) {
            const pW = p < 0.45 ? 58 + p * 70 : 120 * (1 - (p - 0.45) * 0.6);
            const pilGrad = ctx.createLinearGradient(tx - pW, ty, tx + pW, ty);
            pilGrad.addColorStop(0, 'transparent');
            pilGrad.addColorStop(0.3, `${accentHex}55`);
            pilGrad.addColorStop(0.5, isAffinity ? 'rgba(254, 240, 138, 0.92)' : 'rgba(255, 255, 255, 0.85)');
            pilGrad.addColorStop(0.7, `${accentHex}55`);
            pilGrad.addColorStop(1, 'transparent');
            ctx.save();
            ctx.globalAlpha = pillarAlpha;
            ctx.fillStyle = pilGrad;
            ctx.fillRect(tx - pW, 0, pW * 2, ty + 90);
            ctx.restore();
          }

          // 3. Phase 1 (0..0.48): Descending Mythic Weapon plunging into the unit
          if (p < 0.54) {
            const dp = Math.min(1, p / 0.44);
            const dropY = lerp(Math.max(40, ty - 270), ty - 6, Math.pow(dp, 2.2));
            const fadeOut = p > 0.44 ? Math.max(0, 1 - (p - 0.44) / 0.1) : 1;

            ctx.save();
            ctx.translate(tx, dropY);
            ctx.globalAlpha = fadeOut;
            ctx.shadowColor = isAffinity ? '#fde047' : accentHex;
            ctx.shadowBlur = 28;
            ctx.strokeStyle = '#ffffff';
            ctx.fillStyle = accentHex;
            ctx.lineWidth = 2.6;

            // Speed lines trailing behind weapon
            for (let sl = -2; sl <= 2; sl++) {
              ctx.save();
              ctx.globalAlpha = fadeOut * 0.45;
              ctx.strokeStyle = sl === 0 ? '#fef08a' : accentHex;
              ctx.lineWidth = sl === 0 ? 3 : 1.6;
              ctx.beginPath();
              ctx.moveTo(sl * 14, -95);
              ctx.lineTo(sl * 14, -22);
              ctx.stroke();
              ctx.restore();
            }

            // Weapon core emblem descending point-down
            ctx.rotate(Math.PI);
            const wScale = 0.85 + dp * 0.25;
            ctx.scale(wScale, wScale);
            const mGrad = ctx.createLinearGradient(0, -76, 0, 68);
            mGrad.addColorStop(0, '#ffffff');
            mGrad.addColorStop(0.35, isAffinity ? '#fde047' : '#fef9c3');
            mGrad.addColorStop(0.78, accentHex);
            mGrad.addColorStop(1, '#1c1917');
            ctx.fillStyle = mGrad;

            if (shape === 'orb') {
              ctx.beginPath();
              ctx.arc(0, 0, 26, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
            } else if (shape === 'hammer') {
              ctx.fillRect(-34, -56, 68, 30);
              ctx.strokeRect(-34, -56, 68, 30);
              ctx.beginPath();
              ctx.moveTo(0, -26);
              ctx.lineTo(0, 64);
              ctx.lineWidth = 5;
              ctx.stroke();
            } else {
              ctx.beginPath();
              ctx.moveTo(0, -80);
              ctx.lineTo(13, -48);
              ctx.lineTo(9, 22);
              ctx.lineTo(26, 22);
              ctx.lineTo(22, 31);
              ctx.lineTo(5, 31);
              ctx.lineTo(5, 62);
              ctx.lineTo(-5, 62);
              ctx.lineTo(-5, 31);
              ctx.lineTo(-22, 31);
              ctx.lineTo(-26, 22);
              ctx.lineTo(-9, 22);
              ctx.lineTo(-13, -48);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
            }
            ctx.restore();
          }

          // 4. Phase 2 (0.43..1.00): Explosive Binding Shockwave + Rotating Rune Seal + Embers + Affinity Crown!
          if (p >= 0.43) {
            const bp = Math.min(1, (p - 0.43) / 0.57);
            const ringFade = bp > 0.72 ? Math.max(0, 1 - (bp - 0.72) / 0.28) : 1;

            // Dual impact shockwaves
            for (let sw = 0; sw < 2; sw++) {
              const swP = Math.max(0, Math.min(1, (bp - sw * 0.08) / 0.65));
              if (swP > 0 && swP < 1) {
                ctx.save();
                ctx.globalAlpha = (1 - swP) * 0.88;
                ctx.strokeStyle = sw === 0 ? '#ffffff' : isAffinity ? '#fde047' : accentHex;
                ctx.lineWidth = 5.5 - swP * 4;
                ctx.shadowColor = isAffinity ? '#fbbf24' : accentHex;
                ctx.shadowBlur = 22;
                ctx.beginPath();
                ctx.arc(tx, ty, 22 + easeOutCubic(swP) * (175 + sw * 55), 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
              }
            }

            // Counter-rotating Sacred Binding Rune Circles around the unit
            for (let rc = 0; rc < 2; rc++) {
              const rRadius = (rc === 0 ? 78 : 106) * easeOutCubic(Math.min(1, bp / 0.28));
              ctx.save();
              ctx.translate(tx, ty);
              ctx.rotate((rc === 0 ? 1 : -1.25) * sec * 1.45);
              ctx.globalAlpha = ringFade * (rc === 0 ? 0.92 : 0.68);
              ctx.strokeStyle = rc === 0 ? (isAffinity ? '#fde047' : accentHex) : '#ffffff';
              ctx.lineWidth = rc === 0 ? 2.6 : 1.7;
              ctx.setLineDash(rc === 0 ? [12, 6] : [5, 7]);
              ctx.shadowColor = accentHex;
              ctx.shadowBlur = 16;
              ctx.beginPath();
              ctx.arc(0, 0, rRadius, 0, Math.PI * 2);
              ctx.stroke();
              ctx.setLineDash([]);

              // 8 rune vertices along inner ring
              if (rc === 0) {
                for (let n = 0; n < 8; n++) {
                  const a = (n / 8) * Math.PI * 2;
                  ctx.fillStyle = n % 2 === 0 ? '#ffffff' : '#fde047';
                  ctx.beginPath();
                  ctx.arc(Math.cos(a) * rRadius, Math.sin(a) * rRadius, 3.2, 0, Math.PI * 2);
                  ctx.fill();
                }
              }
              ctx.restore();
            }

            // 36 orbiting elemental binding embers rising around the unit
            ctx.save();
            ctx.globalAlpha = ringFade;
            for (let e = 0; e < 36; e++) {
              const ang = (e / 36) * Math.PI * 2 + bp * 3.4;
              const rad = 42 + ((e * 19) % 72) * (0.45 + bp * 0.75);
              const ex = tx + Math.cos(ang) * rad;
              const ey = ty + Math.sin(ang) * rad * 0.55 - bp * (35 + (e % 5) * 16);
              ctx.fillStyle = e % 3 === 0 ? '#ffffff' : e % 3 === 1 ? '#fde047' : accentHex;
              ctx.shadowColor = accentHex;
              ctx.shadowBlur = 12;
              ctx.beginPath();
              ctx.arc(ex, ey, 2.2 + (e % 3) * 1.2, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();

            // Golden Royal Affinity Crown + 12 Star-Rays when unit shares the weapon's class!
            if (isAffinity) {
              const crownPop = easeOutCubic(Math.min(1, bp / 0.25));
              ctx.save();
              ctx.translate(tx, ty - 92 - bp * 12);
              ctx.globalAlpha = ringFade;
              // 12 golden star-rays behind crown
              ctx.save();
              ctx.rotate(sec * 0.8);
              for (let r = 0; r < 12; r++) {
                ctx.save();
                ctx.rotate((r / 12) * Math.PI * 2);
                const rg = ctx.createLinearGradient(0, 0, 62 * crownPop, 0);
                rg.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
                rg.addColorStop(1, 'transparent');
                ctx.fillStyle = rg;
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(62 * crownPop, -4);
                ctx.lineTo(62 * crownPop, 4);
                ctx.closePath();
                ctx.fill();
                ctx.restore();
              }
              ctx.restore();

              // Golden Crown silhouette
              ctx.scale(crownPop, crownPop);
              ctx.fillStyle = '#fde047';
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 2.2;
              ctx.shadowColor = '#f59e0b';
              ctx.shadowBlur = 22;
              ctx.beginPath();
              ctx.moveTo(-26, 14);
              ctx.lineTo(-30, -10);
              ctx.lineTo(-12, 2);
              ctx.lineTo(0, -18);
              ctx.lineTo(12, 2);
              ctx.lineTo(30, -10);
              ctx.lineTo(26, 14);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
              ctx.restore();
            }
          }

          ctx.restore();

          drawBadge(
            tx,
            Math.max(82, ty - (isAffinity ? 142 : 118)),
            vfx.label ||
              (isAffinity
                ? `✨ ${weaponName.toUpperCase()} VINCULADA · AFINIDADE ${weaponEl.toUpperCase()}!`
                : `⚔️ ${weaponName.toUpperCase()} VINCULADA!`),
            isAffinity ? '#fbbf24' : accentHex,
            isAffinity ? '#fef9c3' : '#f8fafc',
            masterAlpha
          );
          break;
        }

        case 'forja_temper_charge': {
          // FORJA PRIMORDIAL — NOVA CARGA DE TÊMPERA (1450ms)
          // Fole incandescente + Martelada única na bigorna sobre a Forja + Chuva de 34 faíscas + Orbes de Carga (1/3 ou 2/3)
          const accentHex = vfx.metadata?.mythicWeaponAccent || '#f59e0b';
          const weaponEl = vfx.metadata?.mythicWeaponElement || 'Neutro';
          const currCharge = Math.max(1, vfx.metadata?.forjaChargeCurrent ?? 1);
          const totalCharges = Math.max(1, vfx.metadata?.forjaChargeTarget ?? 3);
          const fx = src ? src.x : vw * 0.5;
          const fy = src ? src.y : (vfx.ownerSide === 'opponent' ? vh * 0.25 : vh * 0.72);
          const easeOutCubic = (x: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);

          // 1. Molten furnace aura pulsing behind the Forja card
          const auraR = 76 + 34 * Math.sin(p * Math.PI);
          const furnaceGrad = ctx.createRadialGradient(fx, fy, 6, fx, fy, auraR);
          furnaceGrad.addColorStop(0, '#fef08a');
          furnaceGrad.addColorStop(0.35, accentHex);
          furnaceGrad.addColorStop(0.72, 'rgba(234, 88, 12, 0.35)');
          furnaceGrad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.save();
          ctx.globalAlpha = masterAlpha * 0.88;
          ctx.fillStyle = furnaceGrad;
          ctx.beginPath();
          ctx.arc(fx, fy, auraR, 0, Math.PI * 2);
          ctx.fill();

          // Rotating forge rune halo
          ctx.translate(fx, fy);
          ctx.rotate(p * Math.PI * 1.4);
          ctx.strokeStyle = accentHex;
          ctx.lineWidth = 2.2;
          ctx.setLineDash([10, 7]);
          ctx.beginPath();
          ctx.arc(0, 0, 56 + p * 12, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();

          // 2. Single crisp spectral hammer swing & anvil strike at p = 0.38
          if (p < 0.68) {
            const swingNorm = p / 0.38;
            let angle = -1.35;
            if (swingNorm < 1) {
              // Wind-up then rapid slam
              angle = swingNorm < 0.55
                ? -0.95 - (swingNorm / 0.55) * 0.55
                : -1.50 + Math.pow((swingNorm - 0.55) / 0.45, 2.2) * 1.55;
            } else {
              // Recoil fade
              const rec = Math.min(1, (p - 0.38) / 0.30);
              angle = 0.05 - rec * 0.65;
            }
            const hAlpha = p < 0.42 ? Math.min(1, p / 0.12) : Math.max(0, 1 - (p - 0.42) / 0.26);
            ctx.save();
            ctx.globalAlpha = masterAlpha * hAlpha;
            ctx.translate(fx + 52, fy - 4);
            ctx.rotate(angle);
            ctx.shadowColor = '#fbbf24';
            ctx.shadowBlur = 18;
            // Handle
            ctx.strokeStyle = '#92400e';
            ctx.lineWidth = 7;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(-48, -32);
            ctx.stroke();
            // Molten hammer head
            const headGrad = ctx.createLinearGradient(-64, -52, -36, -18);
            headGrad.addColorStop(0, '#ffffff');
            headGrad.addColorStop(0.45, '#fde047');
            headGrad.addColorStop(1, accentHex);
            ctx.fillStyle = headGrad;
            ctx.strokeStyle = '#fef3c7';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(-64, -50, 28, 18, 4);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }

          // 3. Impact flash + expanding molten shockwave + 34 incandescent sparks (p >= 0.36)
          if (p >= 0.36) {
            const imp = Math.min(1, (p - 0.36) / 0.64);
            const impEase = easeOutCubic(imp);

            // Bright strike flash
            if (imp < 0.28) {
              const flAlpha = (1 - imp / 0.28) * 0.92;
              const flGrad = ctx.createRadialGradient(fx, fy, 2, fx, fy, 74 * (0.4 + imp * 2.2));
              flGrad.addColorStop(0, '#ffffff');
              flGrad.addColorStop(0.45, '#fde047');
              flGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
              ctx.save();
              ctx.globalAlpha = masterAlpha * flAlpha;
              ctx.fillStyle = flGrad;
              ctx.beginPath();
              ctx.arc(fx, fy, 74 * (0.4 + imp * 2.2), 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }

            // Concentric molten shockwaves
            ctx.save();
            ctx.globalAlpha = masterAlpha * (1 - imp) * 0.9;
            ctx.strokeStyle = '#fef08a';
            ctx.lineWidth = Math.max(1.2, 5.5 * (1 - imp));
            ctx.beginPath();
            ctx.arc(fx, fy, 16 + impEase * 108, 0, Math.PI * 2);
            ctx.stroke();
            ctx.strokeStyle = accentHex;
            ctx.lineWidth = Math.max(1, 3.2 * (1 - imp));
            ctx.beginPath();
            ctx.arc(fx, fy, 8 + impEase * 82, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();

            // 34 radial sparks with gravity arc
            ctx.save();
            for (let i = 0; i < 34; i++) {
              const a = (i / 34) * Math.PI * 2 + Math.sin(i * 4.3) * 0.18;
              const spd = 48 + ((i * 29) % 72);
              const sx = fx + Math.cos(a) * spd * impEase;
              const sy = fy + Math.sin(a) * spd * impEase + imp * imp * 34;
              const spAlpha = Math.max(0, 1 - imp * 1.15);
              ctx.globalAlpha = masterAlpha * spAlpha;
              ctx.fillStyle = i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? '#fde047' : accentHex;
              ctx.beginPath();
              ctx.arc(sx, sy, 2.2 + (i % 3) * 0.9, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          }

          // 4. Three glowing charge pips right below the Forja card showing live progress (1/3, 2/3)
          const pipSpacing = 22;
          const pipStartX = fx - ((totalCharges - 1) * pipSpacing) / 2;
          const pipY = fy + 64;
          ctx.save();
          ctx.globalAlpha = masterAlpha;
          for (let i = 0; i < totalCharges; i++) {
            const px = pipStartX + i * pipSpacing;
            const isLit = i < currCharge;
            const isNewlyLit = i === currCharge - 1 && p >= 0.36;
            const pulse = isNewlyLit ? 1 + 0.38 * Math.sin(Math.min(1, (p - 0.36) / 0.45) * Math.PI) : 1;

            ctx.beginPath();
            ctx.arc(px, pipY, 7.5 * pulse, 0, Math.PI * 2);
            if (isLit) {
              ctx.fillStyle = isNewlyLit ? '#fef08a' : accentHex;
              ctx.shadowColor = accentHex;
              ctx.shadowBlur = isNewlyLit ? 20 : 10;
              ctx.fill();
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 1.8;
              ctx.stroke();
            } else {
              ctx.fillStyle = 'rgba(28, 25, 23, 0.85)';
              ctx.shadowBlur = 0;
              ctx.fill();
              ctx.strokeStyle = 'rgba(245, 158, 11, 0.45)';
              ctx.lineWidth = 1.4;
              ctx.stroke();
            }
          }
          ctx.restore();

          drawBadge(
            fx,
            Math.max(76, fy - 86),
            vfx.label || `⚒️🔥 TÊMPERA +1 CARGA (${currCharge}/${totalCharges}) · ${weaponEl.toUpperCase()}!`,
            accentHex,
            '#fef9c3',
            masterAlpha
          );
          break;
        }

        case 'forja_blacksmith_blessing': {
          // BÊNÇÃO DO FERREIRO (2450ms Épico)
          // Ao forjar a 3ª Arma Mítica, a Forja emite uma onda dourada incandescente para todos os portadores de Armas Míticas (+50% nos valores!)
          const fx = src ? src.x : vw * 0.5;
          const fy = src ? src.y : (vfx.ownerSide === 'opponent' ? vh * 0.25 : vh * 0.72);
          const easeOutCubic = (x: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
          const easeInOutQuad = (x: number) => {
            const c = Math.max(0, Math.min(1, x));
            return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
          };

          // 1. Subtle golden-obsidian arena veil during peak blessing
          const veilAlpha = Math.sin(p * Math.PI) * 0.28;
          ctx.save();
          ctx.fillStyle = `rgba(28, 16, 4, ${veilAlpha * masterAlpha})`;
          ctx.fillRect(0, 0, vw, vh);
          ctx.restore();

          // 2. Massive molten-gold shockwave erupting from the Forja across the entire battlefield
          const waveP = easeOutCubic(Math.min(1, p / 0.75));
          const maxWaveR = Math.hypot(vw, vh) * 0.78;
          ctx.save();
          ctx.globalAlpha = masterAlpha * Math.max(0, 1 - p * 0.95);
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = Math.max(1.5, 9 * (1 - p));
          ctx.shadowColor = '#f59e0b';
          ctx.shadowBlur = 24;
          ctx.beginPath();
          ctx.arc(fx, fy, 24 + waveP * maxWaveR, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = '#fb923c';
          ctx.lineWidth = Math.max(1, 5 * (1 - p));
          ctx.beginPath();
          ctx.arc(fx, fy, 12 + easeOutCubic(Math.max(0, p - 0.08) / 0.8) * maxWaveR * 0.85, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();

          // 3. Rotating 8-point Grand Blacksmith Seal above the Forja
          const sealR = 54 + Math.sin(p * Math.PI) * 28;
          ctx.save();
          ctx.globalAlpha = masterAlpha * Math.sin(p * Math.PI) * 0.95;
          ctx.translate(fx, fy);
          ctx.rotate(p * Math.PI * 1.1);
          const coreGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, sealR * 1.4);
          coreGrad.addColorStop(0, '#ffffff');
          coreGrad.addColorStop(0.32, '#fde047');
          coreGrad.addColorStop(0.7, 'rgba(245, 158, 11, 0.38)');
          coreGrad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = coreGrad;
          ctx.beginPath();
          ctx.arc(0, 0, sealR * 1.4, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          for (let i = 0; i < 16; i++) {
            const ang = (i / 16) * Math.PI * 2;
            const rad = i % 2 === 0 ? sealR : sealR * 0.56;
            const rx = Math.cos(ang) * rad;
            const ry = Math.sin(ang) * rad;
            if (i === 0) ctx.moveTo(rx, ry);
            else ctx.lineTo(rx, ry);
          }
          ctx.closePath();
          ctx.stroke();
          ctx.restore();

          // 4. Golden forge-fire energy beams & +50% ascension seals over every blessed Mythic Weapon wielder
          const blessedPoints = targets.length > 0 ? targets : [{ x: fx, y: fy }];
          for (let ti = 0; ti < blessedPoints.length; ti++) {
            const tp = blessedPoints[ti];
            const isSelfOnly = Math.hypot(tp.x - fx, tp.y - fy) < 12;

            // Arcing golden forge beam from Forja -> Wielder (p = 0.14..0.68)
            if (!isSelfOnly && p >= 0.12 && p <= 0.78) {
              const beamP = easeInOutQuad((p - 0.12) / 0.36);
              const fadeOut = p > 0.52 ? Math.max(0, 1 - (p - 0.52) / 0.26) : 1;
              const midX = (fx + tp.x) * 0.5;
              const midY = Math.min(fy, tp.y) - 68;
              ctx.save();
              ctx.globalAlpha = masterAlpha * fadeOut * 0.92;
              ctx.strokeStyle = '#f59e0b';
              ctx.lineWidth = 6;
              ctx.shadowColor = '#fde047';
              ctx.shadowBlur = 18;
              ctx.beginPath();
              ctx.moveTo(fx, fy);
              const steps = 20;
              const maxStep = Math.max(1, Math.floor(steps * Math.min(1, beamP)));
              for (let s = 1; s <= maxStep; s++) {
                const tt = s / steps;
                const inv = 1 - tt;
                const bx = inv * inv * fx + 2 * inv * tt * midX + tt * tt * tp.x;
                const by = inv * inv * fy + 2 * inv * tt * midY + tt * tt * tp.y;
                ctx.lineTo(bx, by);
              }
              ctx.stroke();

              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 2.4;
              ctx.stroke();
              ctx.restore();
            }

            // Target blessing pillar + rising "+50%" golden filigree badge (p >= 0.38)
            if (p >= 0.36) {
              const bNorm = Math.min(1, (p - 0.36) / 0.64);
              const bAlpha = bNorm < 0.2 ? bNorm / 0.2 : Math.max(0, 1 - (bNorm - 0.45) / 0.55);

              // Vertical golden radiance column
              const pillarGrad = ctx.createLinearGradient(tp.x, tp.y - 120, tp.x, tp.y + 60);
              pillarGrad.addColorStop(0, 'rgba(254, 240, 138, 0)');
              pillarGrad.addColorStop(0.5, 'rgba(251, 191, 36, 0.55)');
              pillarGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
              ctx.save();
              ctx.globalAlpha = masterAlpha * bAlpha;
              ctx.fillStyle = pillarGrad;
              ctx.fillRect(tp.x - 32, tp.y - 115, 64, 175);

              // Rising embers around wielder
              for (let e = 0; e < 14; e++) {
                const ex = tp.x + Math.sin(e * 2.4 + bNorm * 6) * 34;
                const ey = tp.y + 38 - bNorm * 125 - (e % 4) * 14;
                ctx.fillStyle = e % 2 === 0 ? '#fef08a' : '#fb923c';
                ctx.beginPath();
                ctx.arc(ex, ey, 2.4 + (e % 2), 0, Math.PI * 2);
                ctx.fill();
              }

              // Floating "+50%" golden crest
              if (!isSelfOnly) {
                const riseY = tp.y - 26 - easeOutCubic(bNorm) * 44;
                ctx.font = '900 22px Georgia, serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.shadowColor = '#f59e0b';
                ctx.shadowBlur = 16;
                ctx.strokeStyle = '#451a03';
                ctx.lineWidth = 4;
                ctx.strokeText('⚒️ +50%', tp.x, riseY);
                ctx.fillStyle = '#fef08a';
                ctx.fillText('⚒️ +50%', tp.x, riseY);
              }
              ctx.restore();
            }
          }

          drawBadge(
            vw * 0.5,
            Math.max(82, vh * 0.16),
            vfx.label || '⚒️✨ BÊNÇÃO DO FERREIRO · +50% NOS VALORES DOS PORTADORES!',
            '#f59e0b',
            '#fef9c3',
            masterAlpha
          );
          break;
        }
      }
      } catch (err) {
        console.error('Erro na animação de unidade:', err);
      }

      if (p < 1) {
        rafRef.current = requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, vw, vh);
        finish();
      }
    };

    rafRef.current = requestAnimationFrame(render);

    return () => {
      completed = true;
      window.clearTimeout(impactTimer);
      window.clearTimeout(safetyTimer);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      try {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      } catch {
        // Ignore
      }
    };
  }, [vfx, isOff, isStatic]);

  if (!vfx || isOff) return null;

  if (isStatic) {
    const cleanTitle =
      vfx.label ||
      vfx.type
        .replace(/_/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());
    return (
      <div className="fixed inset-x-0 top-[14%] z-[195] pointer-events-none flex justify-center px-4 select-none">
        <div className="px-4 py-1.5 rounded-xl bg-stone-950/95 border-2 border-amber-400/80 shadow-xl text-[11px] sm:text-xs font-serif font-black text-amber-200 tracking-wider uppercase">
          {cleanTitle}
        </div>
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-[195] pointer-events-none"
    />
  );
};

export interface BarelioChainLinkPair {
  captorId: string;
  prisonerId: string;
}

export const BarelioBoardChainsOverlay: React.FC<{ links: BarelioChainLinkPair[] }> = ({ links }) => {
  const { animationMode, ambientAnimations } = useVisualPreferences();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isStaticOrOff = animationMode !== 'full' || !ambientAnimations;

  useEffect(() => {
    if (links.length === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId: number | null = null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const drawStaticChains = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (const pair of links) {
        const captorPt = getElementCenter(`[data-unit-instance-id="${pair.captorId}"]`);
        const prisonerPt =
          getElementCenter(`[data-barelio-prisoner-id="${pair.prisonerId}"]`) ||
          getElementCenter(`[data-barelio-captor-id="${pair.captorId}"]`);
        if (captorPt && prisonerPt) {
          ctx.save();
          ctx.strokeStyle = '#a855f7';
          ctx.lineWidth = 3;
          ctx.setLineDash([7, 5]);
          ctx.beginPath();
          ctx.moveTo(captorPt.x, captorPt.y);
          ctx.lineTo(prisonerPt.x, prisonerPt.y);
          ctx.stroke();
          ctx.restore();
        }
      }
    };

    const resize = () => {
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (isStaticOrOff) {
        drawStaticChains();
      }
    };
    resize();
    window.addEventListener('resize', resize);

    if (isStaticOrOff) {
      drawStaticChains();
      return () => {
        window.removeEventListener('resize', resize);
      };
    }

    const startMs = performance.now();
    const tick = (now: number) => {
      const sec = (now - startMs) / 1000;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (const pair of links) {
        const captorPt = getElementCenter(`[data-unit-instance-id="${pair.captorId}"]`);
        const prisonerPt =
          getElementCenter(`[data-barelio-prisoner-id="${pair.prisonerId}"]`) ||
          getElementCenter(`[data-barelio-captor-id="${pair.captorId}"]`);

        if (captorPt && prisonerPt) {
          drawForgedAbyssalChain(
            ctx,
            captorPt.x - 14,
            captorPt.y - 6,
            prisonerPt.x - 12,
            prisonerPt.y + 4,
            -18,
            sec,
            0.88,
            {
              linkSpacing: 10,
              linkLength: 11,
              linkWidth: 5.5,
              primaryColor: '#a855f7',
              highlightColor: '#f5d0fe',
              glowColor: '#d946ef',
              siphonParticles: 2,
            }
          );
          drawForgedAbyssalChain(
            ctx,
            captorPt.x + 14,
            captorPt.y - 6,
            prisonerPt.x + 12,
            prisonerPt.y + 4,
            18,
            sec + 0.6,
            0.88,
            {
              linkSpacing: 10,
              linkLength: 11,
              linkWidth: 5.5,
              primaryColor: '#9333ea',
              highlightColor: '#e9d5ff',
              glowColor: '#a855f7',
              siphonParticles: 2,
            }
          );
          drawShackleCollar(ctx, prisonerPt.x, prisonerPt.y, 13, -sec * 1.1, 0.85);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [links, isStaticOrOff]);

  if (links.length === 0) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-[35] pointer-events-none"
    />
  );
};

