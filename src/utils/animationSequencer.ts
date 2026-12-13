import type { UnitVfxType } from '../components/UnitAnimationsOverlay';

/**
 * Calibrated normalized impact progress (0..1) for each Unit VFX animation.
 * Damage, debuffs, buffs, and execution state changes are applied at this exact
 * visual climax frame via the Promise-based animation sequencer.
 */
export const UNIT_VFX_IMPACT_PROGRESS: Partial<Record<UnitVfxType, number>> = {
  // Tier 3 modernized & new animations
  falanx_onda_luz: 0.34,
  inariel_fire_wings: 0.56,
  herox_cosmic_execute: 0.38,
  umael_enfrentar_bolt: 0.34,
  umael_imposicao_duelo: 0.5,
  milton_stone_blessing: 0.48,
  mesmerino_mirror: 0.56,
  salazar_torpor: 0.42,
  tyn_lightning_dodge: 0.45,
  gangnyr_hemorrhage_burst: 0.46,
  nelar_shadow_eclipse: 0.48,

  // Tier 4 modernized & new animations
  lamina_criogenese: 0.44,
  cavaleiro_tenacidade_onda: 0.42,
  cavaleiro_partilha_dano: 0.36,
  faleziel_revelacao_angiris: 0.52,
  bor_fire_rally: 0.44,
  bor_phoenix_rebirth: 0.54,
  ilio_sleep_growth: 0.48,
  krust_player_heal: 0.56,
  krust_crypt_reopen: 0.5,
  daniel_summon_block: 0.46,
  atormentador_fusion: 0.62,
  atormentador_stun_bolt: 0.42,
  barelio_chains_imprison: 0.46,
  barelio_usurp_tick: 0.46,
  hamelia_putrid_corrosion: 0.45,
  juci_dragon_breath: 0.44,
  karaty_chain_lightning: 0.38,
  rainha_liz_power_decree: 0.46,
  vergor_metamorfo_divino: 0.54,
  xeno_julgamento_paralizante: 0.38,
  zael_bencao_ressurreicao: 0.48,
  zael_exilio_crepusculo: 0.55,
  zael_magic_cosmic_ward: 0.36,
  zyk_purple_coin: 0.48,

  // Tier 5 legendary modernized & new animations
  barao_well_stance_shift: 0.44,
  barao_well_storm_ascension: 0.52,
  barao_well_lvl2_bolts: 0.42,
  bonetrus_global_power_blessing: 0.46,
  bonetrus_lvl2_ice_wave: 0.48,
  bonetrus_lvl2_solo_slash: 0.44,
  bonetrus_lamina_attach: 0.55,
  craff_runic_presence: 0.46,
  craff_rochedo_power_surge: 0.48,
  helio_dual_flare_conjure: 0.50,
  helio_first_attack_rally: 0.46,
  helio_solar_overdrive: 0.45,
  kaliel_bencao_global: 0.48,
  kaliel_comunhao_angiris: 0.46,
  lunario_letargia_conjure: 0.50,
  lunario_sleep_siphon: 0.52,
  lunario_silver_skin_ward: 0.36,
  lunario_lvl2_consume: 0.48,
  saniel_ascensao_lvl2: 0.52,
  saniel_lvl2_drain: 0.64,
  titano_abyssal_weaken: 0.46,

  // Tier 2 & other key synchronized VFX
  atlaziel_plague_wings: 0.56,
  atlaziel_redeemed_radiance_wings: 0.54,
  atlaziel_torpor_detonation: 0.44,
  atlaziel_fallen_execute: 0.52,
  karlo_death_shockwave: 0.45,
  kore_death_blast: 0.42,
  pcie_shield_block: 0.38,
  oder_arcane_laser: 0.72,
  xadrez_checkmate_mark: 0.46,
  hylz_solar_core_detonation: 0.42,
  florelia_floral_bloom: 0.50,
  forja_temper_charge: 0.44,
  forja_temper_complete: 0.48,
  forja_blacksmith_blessing: 0.48,
  mythic_weapon_bind: 0.46,
};

export function getUnitVfxImpactProgress(type: UnitVfxType, override?: number): number {
  const raw = override ?? UNIT_VFX_IMPACT_PROGRESS[type] ?? 0.45;
  return Math.max(0.05, Math.min(0.95, raw));
}

export interface SequencerWaitHandle {
  timerId: number;
  resolve: () => void;
}

/**
 * Promise-based FIFO animation sequencer for GameBoard.
 * Guarantees that chained unit effects, pre-attack blasts, combat executions,
 * and post-combat triggers execute strictly one after another with zero overlap
 * and clean cancellation on reset/unmount.
 */
export class AnimationSequencer {
  private chain: Promise<void> = Promise.resolve();
  private activeCount = 0;
  private generation = 0;
  private activeWaits = new Set<SequencerWaitHandle>();
  private onBusyChange?: (busy: boolean) => void;

  constructor(onBusyChange?: (busy: boolean) => void) {
    this.onBusyChange = onBusyChange;
  }

  public get isBusy(): boolean {
    return this.activeCount > 0;
  }

  public get currentGeneration(): number {
    return this.generation;
  }

  public isStale(gen: number): boolean {
    return gen !== this.generation;
  }

  public enqueue<T>(task: (gen: number) => Promise<T>): Promise<T | undefined> {
    const capturedGen = this.generation;
    this.activeCount += 1;
    if (this.activeCount === 1) {
      this.onBusyChange?.(true);
    }

    const run = async (): Promise<T | undefined> => {
      if (this.isStale(capturedGen)) {
        return undefined;
      }
      try {
        return await task(capturedGen);
      } catch (err) {
        console.error('Erro na sequência de animação:', err);
        return undefined;
      } finally {
        this.activeCount = Math.max(0, this.activeCount - 1);
        if (this.activeCount === 0) {
          this.onBusyChange?.(false);
        }
      }
    };

    const nextPromise = this.chain.then(run, run);
    this.chain = nextPromise.then(
      () => undefined,
      () => undefined
    );
    return nextPromise;
  }

  public wait(ms: number): Promise<void> {
    if (ms <= 0) return Promise.resolve();
    return new Promise<void>((resolve) => {
      const handle: SequencerWaitHandle = {
        timerId: 0,
        resolve: () => {
          this.activeWaits.delete(handle);
          resolve();
        },
      };
      handle.timerId = window.setTimeout(handle.resolve, ms);
      this.activeWaits.add(handle);
    });
  }

  public reset(): void {
    this.generation += 1;
    this.activeWaits.forEach((handle) => {
      window.clearTimeout(handle.timerId);
      handle.resolve();
    });
    this.activeWaits.clear();
    this.activeCount = 0;
    this.chain = Promise.resolve();
    this.onBusyChange?.(false);
  }
}
