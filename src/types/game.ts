export type ElementType = 'Fogo' | 'Água' | 'Telúrico' | 'Terra' | 'Elétrico' | 'Mágico' | 'Cósmico' | 'Gelo' | 'Divino' | 'Sombrio' | 'Neutro' | 'Nenhum';
export type KingdomType = 'granty' | 'musmo' | 'naneya';
export type TierType = 1 | 2 | 3 | 4 | 5 | 6;
export type CardType = 'unit' | 'skill' | 'structure';
export type SkillSpeed = 'rapida' | 'lenta';
export type ConditionEffect =
  | 'furtividade'
  | 'bravura'
  | 'atordoado'
  | 'dormindo'
  | 'sono'
  | 'ressurreicao'
  | 'revelar'
  | 'cura'
  | 'enfrentar'
  | 'queimadura'
  | 'tenacidade'
  | 'ataque_duplo'
  | 'roubo_de_vida'
  | 'entorpecer'
  | 'torpor'
  | 'barreira'
  | 'imunidade'
  | 'congelado'
  | 'critico'
  | 'obliteracao'
  | 'etereo'
  | 'eletrificado'
  | 'silencio'
  | 'capturar'
  | 'retorno'
  | 'executar'
  | 'praga'
  | 'corrosao'
  | 'sangramento'
  | 'hemorragia'
  | 'imovel'
  | 'enfraquecido'
  | 'escudo'
  | 'berserker'
  | 'check_mate';

export type ConditionOriginKind =
  | 'habilidade'
  | 'unidade_compartilhada'
  | 'unidade_inimiga'
  | 'passiva_propria'
  | 'efeito_unico_proprio';

export interface ConditionSourceInfo {
  kind: ConditionOriginKind;
  sourceName: string;
}

export interface CardTemplate {
  id: string;
  name: string;
  kingdom: KingdomType;
  tier: TierType;
  type: CardType;
  element: ElementType;
  hp: number;
  atk: number;
  power: number;
  speed?: SkillSpeed;
  effectDescription?: string;
  lore?: string;
  exclusiveName?: string;
  conditionPill?: string;
  isSpecialSummon?: boolean;
  level?: 1 | 2;
  attackCount?: number;
  isArchangel?: boolean;
  isFairy?: boolean;
  isDragon?: boolean;
  isFugaz?: boolean;
  isPack?: boolean;
  packCardIds?: string[];
  levelUpRequirement?: string;
  sapience?: number;
  isToken?: boolean;
  isSecret?: boolean;
  isDisabled?: boolean;
  isTestingArenaOnly?: boolean;
  hasFirstAttacked?: boolean;
}

export interface CardInstance {
  instanceId: string;
  templateId: string;
  name: string;
  kingdom: KingdomType;
  tier: TierType;
  type: CardType;
  element: ElementType;
  // Current stats (Vida Unificada: [VIDA | ATAQUE | PODER])
  hp: number;
  maxHp: number;
  atk: number;
  power: number;
  baseAtk: number;
  basePower: number;
  extraElements?: ElementType[]; // Patch 1.4: Classes adquiridas por habilidades de multiclasse durante o combate
  peakPower?: number; // Pico cumulativo de Poder atingido ao decorrer da existência da carta
  unifiedExtraHpGranted?: number; // Vida Extra dinâmica já somada pelo Poder (Gelo 20% / Água 50% / Telúrico 75% / Neutro 100%)
  neutroPowerAtkGranted?: number; // Total de Ataque já concedido pelo bônus da Classe Neutra (100% do Poder)
  shieldAmount?: number; // Efeito de Condição ESCUDO (permanente e acumulável até quebrar; NÃO é atributo base)
  shieldMaxAmount?: number; // Valor de sobrevida de referência (100%) do Escudo ativo (usado por Valtrax, o Dragão)
  sapience?: number;
  baseSapience?: number;
  // Conditions
  conditions: Set<ConditionEffect>;
  conditionSources?: Partial<Record<string, ConditionSourceInfo>>;
  statBuffSources?: {
    hp?: string[];
    atk?: string[];
    power?: string[];
    multiclass?: string[];
  };
  silencedRounds: number;
  powerAlwaysActive: boolean; // Mara effect
  doublePower: boolean; // Mesmerino effect
  asleepState?: boolean;
  sleepRoundsRemaining?: number; // For Ilio: sleeps 2 rounds after summon, then wakes with Bravura
  isDying?: boolean; // For death animation
  canActThisRound: boolean;
  speed?: SkillSpeed;
  effectDescription?: string;
  lore?: string;
  exclusiveName?: string;
  conditionPill?: string;
  level?: 1 | 2; // For Legendary cards like Saniel, Lunario
  attackCount?: number; // Tracking attacks for level up
  isArchangel?: boolean;
  isFairy?: boolean;
  isDragon?: boolean;
  burnTurnsRemaining?: number; // 2 rounds of burn (2 damage per round)
  curaTurnsRemaining?: number; // Rodadas restantes de Regeneração (25% da Vida Máxima por rodada)
  forcedDefenderId?: string; // For Enfrentar condition: forced defender chosen by attacker
  healingAmount?: number; // For Barão Well level 2 cura
  hasLifeSteal?: boolean; // Roubo de Vida
  hasDoubleAttack?: boolean; // Ataque Duplo
  lifeStealRoundsRemaining?: number; // For Farren (expires after 1 round)
  doubleAttackRoundsRemaining?: number; // For Destreza (expires after 1 round)
  blockChance?: number; // Pcie: 30% chance to block attack
  dodgeChance?: number; // Tyn: 40% chance to dodge attack
  skillsUsedWhileAlive?: number; // Tracking skill casts while on board (Barão Well level up: 2+)
  isFugaz?: boolean; // Fugaz card (vanishes at end of round)
  fugazRoundCreated?: number;
  levelUpProgress?: number; // Damage dealt tracker for Titano, etc.
  isPack?: boolean;
  packCardIds?: string[];
  entorpecerRoundsRemaining?: number; // For Torpor: lasts 2 rounds
  immunedRounds?: number; // For Herox: immune for 3 rounds
  defendCount?: number; // For Lunario: defends 2 times for level up
  barreiraRoundsRemaining?: number; // For Voto das Estrelas
  isToken?: boolean; // Token card linked to a unit (cannot be added to decks manually)
  isGeneratedCard?: boolean; // Card dynamically generated during combat/level-up (bypasses round-tier unlock lock)
  hasFirstAttacked?: boolean; // Tracking first attack for Elétrico class stun effect
  tenacidadeRoundsRemaining?: number; // For Cavaleiro Sem Nome: grants Tenacidade for 2 rounds to selected unit
  freezeRoundsRemaining?: number; // For Juci (3 rounds) and Bonetrus (1 round)
  stunRoundsRemaining?: number; // For Bimo, Kyn, Electric first attack (lasts until end of next round)
  finnBuffedPlayerHpOnce?: boolean; // For Finn, o Fada: first time attacking enemy player life grants +1 Max HP to allied player
  criticoRoundsRemaining?: number; // For Grão-mestre: grants CRÍTICO for 1 round
  tempPowerBuffAmount?: number; // For Fome insaciável (+10) and Grão-mestre (+15)
  tempPowerBuffRoundsRemaining?: number; // Duration in rounds for temporary Power buff
  tempPowerBuffSource?: string; // Origin unit/skill name for temporary Power buff
  permanentRessurreicao?: boolean; // For Concessão Divina: keeps RESSURREIÇÃO active across rounds until consumed
  eletrificadoRoundsRemaining?: number; // ELETRIFICADO duration (1 round: +25% electric damage taken)
  sanielJurisdicaoCounter?: number; // Saniel Nível 2: generates Fugaz Jurisdição de Saniel every 2 rounds
  krustHealCounter?: number; // Krust, o Feiticeiro: heals 1 player HP every 2 rounds
  ilioJustSummoned?: boolean; // Ilio: tracks summon round so +5 sleep buff applies at end of each slept round
  votoSilencioSavedPower?: number; // Voto do Silêncio: saves original power to restore after 2 rounds
  votoSilencioRoundsRemaining?: number; // Voto do Silêncio: remaining rounds of zeroed power (2 rounds)
  votoSilencioUnifiedBonusRemoved?: number;
  votoSilencioUnifiedHpRemoved?: number;
  votoSilencioNeutroAtkBonusRemoved?: number;
  votoSilencioNeutroAtkRemoved?: number;
  votoSilencioSuspendedShield?: number; // Voto do Silêncio: suspende e restaura camada ativa da condição ESCUDO
  votoSilencioSuspendedShieldMax?: number;
  votoSilencioSuspendedConditions?: ConditionEffect[];
  votoSilencioSuspendedConditionSources?: Partial<Record<string, ConditionSourceInfo>>;
  votoSilencioSuspendedHasLifeSteal?: boolean;
  votoSilencioSuspendedHasDoubleAttack?: boolean;
  votoSilencioSuspendedAsleepState?: boolean;
  votoSilencioSuspendedPragaSnapshot?: {
    reducedHp: number;
    reducedMaxHp: number;
    reducedAtk: number;
    reducedPower: number;
    reducedSapience: number;
  };
  isRevealedFaleziel?: boolean; // Passiva secreta de Filho da Luz: Cavaleiro sem Nome revelado como Faleziel, o Arcanjo
  isRedeemedAtlaziel?: boolean; // Passiva de Filho da Luz: Atlaziel redimido (Sombrio + Divino, arte m_atlaziel_redimido.jpg, aplica Torpor com brilho divino)
  atlazielTorporSourceSide?: 'player' | 'opponent'; // Marca que o Torpor ativo nesta unidade foi causado por Atlaziel Redimido daquele lado
  atlazielTorporEndOfRoundSide?: 'player' | 'opponent'; // Snapshot de fim de rodada antes do decaimento de Torpor para detonação de 11 de dano na Vida em rodadas de defesa
  // Praga (-25% all attributes while active)
  pragaRoundsRemaining?: number;
  pragaReducedHp?: number;
  pragaReducedMaxHp?: number;
  pragaReducedAtk?: number;
  pragaReducedPower?: number;
  pragaReducedSapience?: number;
  // Barelio, o Carcereiro: unidade inimiga aprisionada nas correntes
  imprisonedUnit?: CardInstance;
  imprisonedOriginalOwner?: 'player' | 'opponent';
  // Corrosão: 1 de dano direto na Vida a cada turno das rodadas ativo e corta toda cura recebida
  corrosaoRoundsRemaining?: number;
  // Sangramento: 10% da Vida Máxima (mín. 1) direto na Vida por rodada ativo (ignora Escudo); 1ª marca só ao receber dano/renovação; 4 marcas ativam Hemorragia (+30% da Vida Máxima direto na Vida) e resetam o contador
  sangramentoRoundsRemaining?: number;
  sangramentoMarks?: number;
  // A Lâmina do Inverno: contador de rodadas para disparo periódico da Crio-gênese (na invocação e a cada 2 rodadas)
  laminaCriogeneseCounter?: number;
  // Rainha Liz: marca unidades que receberam o aumento de Poder da Rainha Liz para exibir a coroa real flutuante
  rainhaLizBuffed?: boolean;
  // General Bor: marca que já renasceu via Mesofênix (Regeneração e Bravura permanentes até o fim do combate)
  borPhoenixRevived?: boolean;
  // Enfraquecer: reduz o dano causado pela unidade em 40% enquanto ativo
  enfraquecidoRoundsRemaining?: number;
  // Hélio: marca se o bônus global do primeiro ataque (Bravura e +10/+5) já foi disparado
  helioFirstAttackTriggered?: boolean;
  // Lunario Nível 2: contador de rodadas para gerar Letargia Lunar fugaz a cada 2 rodadas
  lunarioLetargiaCounter?: number;
  // Pontífice Daniel (com classe Divino): contador de rodadas para curar todos os aliados individualmente a cada 2 rodadas
  danielDivinoHealCounter?: number;
  // Berserker (Combate): unidade torna-se imortal (Vida limitada a 1, exceto OBLITERAR ou Silêncio) até o fim da rodada seguinte
  berserkerRoundsRemaining?: number;
  // Auras dinâmicas (Óder +50% Poder, Kadegron +5 Poder em Dragões, Hylz Regeneração em aliados Fogo, Lírio Místico Regeneração em aliados Telúricos)
  oderSharedPowerDelta?: number;
  kadegronDragonPowerDelta?: number;
  hylzRegenAuraApplied?: boolean;
  lirioRegenAuraApplied?: boolean;
  // Carmen: escudo temporário (20 por 3 rodadas) rastreado separadamente de escudos permanentes
  carmenShieldAmount?: number;
  carmenShieldRoundsRemaining?: number;
  // Forja Primordial: têmpera de 3 rodadas (apenas início de rodada), máx. 3 armas de classes aleatórias sem repetição por partida
  forjaTargetClass?: ElementType;
  forjaTemperProgress?: number;
  forjaTemperTarget?: number;
  forjaCompletedCount?: number;
  forjaPendingBlessing?: boolean;
  forjaExhausted?: boolean;
  // Arma Mítica vinculada a uma unidade (máx. 1 por unidade; qualquer classe pode equipar, mesma classe recebe Afinidade)
  mythicWeaponId?: string;
  mythicWeaponName?: string;
  mythicWeaponElement?: ElementType;
  mythicWeaponAffinityActive?: boolean;
  blacksmithBlessingApplied?: boolean;
  mythicWeaponRoundCounter?: number; // Contador periódico de rodadas (Orbe 2r, Espada Divina 3r, Montante Neutro 4r)
  mythicNeutroCombatRoundsRemaining?: number; // Duração (1 rodada) dos Efeitos de Combate concedidos pelo Montante Neutro
  mythicNeutroGrantedEffects?: ConditionEffect[]; // Lista exata dos efeitos temporários concedidos pelo Montante Neutro nesta ativação
}

export interface PlayerState {
  id: 'player' | 'opponent';
  name: string;
  isAi: boolean;
  hp: number;
  maxHp: number;
  deck: CardInstance[];
  hand: CardInstance[];
  board: CardInstance[];
  graveyard: CardInstance[];
  hasDrawnThisRound: boolean;
  drawsCountThisRound: number; // Support multiple draws (Mago Uhr)
  extraDrawAvailableThisRound: boolean; // True if player has 2nd draw ready this round
  extraDrawNextRound: boolean; // Mago Uhr effect: +1 draw next round
  summonsThisRound: number;
  structuresSummonedThisRound?: number; // Limit: 1 Structure summon per round (independent of unit summon limit)
  totalMatchSummons?: number; // Total summons in entire match for Craff level up
  totalCardsDrawnMatch?: number; // Total cards drawn in entire match for Karcelios (+1 power each)
  totalElectricUnitsSummonedMatch?: number; // Total electric units summoned on allied board in entire match for Xury (+1 power each)
  borRevivedOnce: boolean;
  zaelUsed: boolean;
  tenacidadeActive?: boolean; // Cavaleiro Sem Nome: 50% damage reduction to player HP
  maxBoardSlots?: number; // Gohr: expands board from 5 to 6 units
  atormentadorPieceSummonedThisRound?: boolean; // Limit: only 1 piece per round
  extraAttackRound?: boolean; // Zyk: allow attacking twice in attack round
  canAttackOnDefense?: boolean; // Zyk: allow attacking during defense round
  secondAttackDone?: boolean; // Track if 2nd attack already executed
  scheduledLetargia?: { targetIds: string[]; roundsRemaining: number }[]; // Letargia Lunar reincidence
  purpleExtraHpSlots?: number; // Extra permanent Max HP segments granted by Mipo (rendered in purple)
  finnFairyHpSlots?: number; // Extra permanent Max HP segments granted by Finn (rendered in fairy green-pink)
  pinkExtraHpSlots?: number; // Extra HP points granted by Corte das Fadas (rendered in pink)
  corteDasFadasUsed?: boolean; // Tracks if Corte das Fadas already saved the player once
  mana?: number; // Skill Mana Fractals: current available main fractals (R1-2: 1, R3-4: 2, R5+: 3, + bonusMaxMana)
  maxMana?: number; // Skill Mana Fractals: current effective max main fractals (baseRoundMain + bonusMaxMana)
  skillMana?: number; // Skill Mana Fractals: stored Reserve fractals (max 0 in R1-2, 1 in R3-4, 2 in R5+, + bonusMaxReserve)
  bonusMaxMana?: number; // Permanent bonus to Main Mana Fractal cap granted by card effects (always increases Main limit)
  bonusMaxReserve?: number; // Permanent bonus to Reserve/Recharge Mana Fractal cap (e.g., Árbitro do Cósmos +2)
  // Forja Primordial — estado por partida (máx. 3 armas de 3 classes aleatórias distintas + Bênção do Ferreiro +50%)
  forjaPlannedClasses?: ElementType[];
  forjaForgedClasses?: ElementType[];
  forjaBlacksmithBlessingActive?: boolean;
}

export type SummonRuleMode = 'classic' | 'mana';

export type GamePhase =
  | 'action'
  | 'declaring_attack'
  | 'declaring_defense'
  | 'combat_resolving'
  | 'game_over';

export interface CombatBlock {
  attackerId: string;
  defenderId?: string; // If undefined, direct attack on player!
}

export interface CombatResultDetail {
  attackerName: string;
  defenderName?: string;
  attackerCard?: CardInstance;
  defenderCard?: CardInstance;
  attackerDamageDealt: number;
  reboundDamageDealt: number;
  directPlayerDamage: number;
  defenderDied: boolean;
  attackerDied: boolean;
  attackerResurrected?: boolean;
  defenderResurrected?: boolean;
  attackerBorPhoenix?: boolean;
  defenderBorPhoenix?: boolean;
  bravuraPierce: boolean;
  description: string;
  torporTriggeredAttacker?: boolean;
  torporTriggeredDefender?: boolean;
  torporFriendlyTargetId?: string;
  criticoTriggered?: boolean;
  criticoTrueDamageDealt?: number;
  sombrioCritDamageDealt?: number;
  lifeStealHealed?: number;
  doubleAttackTriggered?: boolean;
  defenderBarreiraBroken?: boolean;
  attackerBarreiraBroken?: boolean;
  obliteratedTarget?: boolean;
  pcieBlocked?: boolean;
  pcieCardSide?: 'attacker' | 'defender';
  tynDodged?: boolean;
  tynCardSide?: 'attacker' | 'defender';
  inarielFireHit?: boolean;
  kynBimoBonk?: boolean;
  tiryuAttackerSelfHarm?: boolean;
  tiryuDefenderSelfHarm?: boolean;
  oSolDefenderObliterated?: boolean;
  oSolAttackerObliterated?: boolean;
  bonetrusLvl2CleaveTargetIds?: string[];
  bonetrusLvl2SoloAttack?: boolean;
  bonetrusLvl2SoloUndefended?: boolean;
  sanielLvl2Absorbed?: boolean;
  sanielAbsorbedStats?: {
    hp: number;
    atk: number;
    power: number;
    victimName: string;
    victimId: string;
    conditions: string[];
  };
  lucentTorporConvert?: boolean;
  mavieAtkKill?: boolean;
  mavieDefKill?: boolean;
  bleedAppliedToDefender?: boolean;
  bleedMarksAfterAttack?: number;
  hemorrhageTriggeredDefender?: boolean;
  hemorrhageDamageDealt?: number;
  titanoBleedHealTriggered?: 'attacker' | 'defender' | 'both';
  titanoWeakenTargetIds?: string[];
  lunarioSilverSkinTriggered?: 'attacker' | 'defender' | 'both';
  helioLvl2SoloOverdrive?: boolean;
  helioLvl2KillHeal?: boolean;
  heroxCosmicExecuted?: boolean;
  umaelEnfrentarBoltTriggered?: boolean;
  umaelEnfrentarBoltDamage?: number;
  umaelEnfrentarBoltKilledDefender?: boolean;
  cavaleiroDamageShared?: Array<{
    unitId: string;
    unitName: string;
    damage: number;
    died?: boolean;
  }>;
  cavaleiroShareSourceId?: string;
  cavaleiroShareSide?: 'attacker' | 'defender';
  zaelMagicCosmicBlocked?: 'attacker' | 'defender';
  elementalImmunityTriggers?: Array<{
    targetId: string;
    element: 'Gelo' | 'Fogo';
    side: 'attacker' | 'defender';
  }>;
  dragonFuryTriggers?: Array<{
    dragonId: string;
    dragonName: string;
    element: ElementType;
    side: 'attacker' | 'defender';
    victimName: string;
  }>;
  berserkerSavedAttacker?: boolean;
  berserkerSavedDefender?: boolean;
  berserkerTriggeredPreRebound?: boolean;
  lifeStealStrikeHeals?: number[];
  valtraxShieldBonusPercent?: number;
  olgaIgneousBlastDamage?: number;
  wolemWeakenedBonusTriggered?: boolean;
  kadegronMagicBlocked?: 'attacker' | 'defender';
  calimarKillTriggers?: Array<{
    side: 'attacker' | 'defender';
    unitId: string;
    unitName: string;
  }>;
  plantaCorrosaoAppliedToDefender?: boolean;
  mythicFireSplashTargetIds?: string[];
  mythicFireSplashDamage?: number;
  mythicWeaponEffectsApplied?: Array<{
    weaponId: string;
    effect: 'queimadura' | 'congelado' | 'eletrificado' | 'corrosao' | 'sangramento';
  }>;
}

export interface GameLogEntry {
  id: string;
  text: string;
  type: 'info' | 'attack' | 'spell' | 'defense' | 'round' | 'kill';
  timestamp: number;
}
