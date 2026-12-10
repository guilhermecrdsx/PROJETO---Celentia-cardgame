import React, { useEffect, useRef } from 'react';
import {
  Sparkles,
  Flame,
  Swords,
  Link2,
  Shield,
  VolumeX,
  EyeOff,
  Crown,
  Droplets,
  Zap,
  Moon,
  Feather,
  Star,
  Orbit,
  Gavel,
  Mountain,
  Sun,
  Snowflake,
} from 'lucide-react';
import { sound } from '../services/soundEffects';
import { useVisualPreferences } from '../utils/visualTheme';

export type SkillVfxType =
  | 'g_enganar'
  | 'm_moral'
  | 'n_labareda_solar'
  | 'g_desafio_real'
  | 'm_voto_caidos'
  | 'n_destreza'
  | 'n_voto_estrelas'
  | 'g_voto_silencio'
  | 'g_sabedoria_cosmica'
  | 'm_chamado_vitoria'
  | 'm_fome_insaciavel'
  | 'm_grao_mestre'
  | 'n_jurisdicao_de_saniel'
  | 'm_letargia_lunar'
  | 'g_soberania'
  | 'g_concessao_divina'
  | 'n_escolhido_estrelas'
  | 'n_voto_do_absoluto'
  | 'n_veto_do_indomito'
  | 'token_flecha_eletrica'
  | 'token_fagulha_estelar'
  | 'g_rochedo'
  | 'cond_etereo'
  | 'm_destino_fatal'
  | 'token_centelha'
  | 'token_filho_da_luz'
  | 'n_encantar'
  | 'g_oceanico'
  | 'n_apoteose'
  | 'g_toque_igneo'
  | 'n_forca_natureza'
  | 'm_estatico'
  | 'm_nevasca';

export interface SkillVfxState {
  id: string;
  skillType: SkillVfxType;
  targetSide: 'player' | 'opponent' | 'center';
  targetUnitId?: string;
  targetName?: string;
  isAuroraIce?: boolean;
}

interface SkillAnimationsOverlayProps {
  vfx: SkillVfxState | null;
  onComplete?: () => void;
}

/**
 * Efeito Visual Persistente de CONCESSÃO DIVINA (Ressurreição ativa):
 * "Um grande brilho divino e asas de arcanjo ficam em volta do alvo até que o efeito termine."
 */
export const DivineArchangelAura: React.FC = () => {
  const { animationMode, ambientAnimations } = useVisualPreferences();
  const isStaticOrOff = animationMode !== 'full' || !ambientAnimations;
  return (
    <div
      className="pointer-events-none absolute -inset-4 z-0 flex items-center justify-center select-none"
      aria-hidden="true"
    >
      {/* Grande Brilho Divino Radiante em volta da carta */}
      <div
        className={`absolute inset-1 rounded-2xl ${isStaticOrOff ? '' : 'animate-pulse'}`}
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(254, 240, 138, 0.52) 0%, rgba(251, 191, 36, 0.28) 55%, transparent 80%)',
          boxShadow: isStaticOrOff
            ? '0 0 12px 2px rgba(251, 191, 36, 0.45)'
            : '0 0 28px 6px rgba(251, 191, 36, 0.65), inset 0 0 18px rgba(254, 249, 195, 0.75)',
        }}
      />

      {/* Halo Celestial Superior */}
      <div
        className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-16 h-3.5 rounded-full border-2 border-amber-200/95"
        style={{
          boxShadow: '0 0 14px #fde047, inset 0 0 8px #fef08a',
          background: 'radial-gradient(ellipse at center, rgba(254,249,195,0.35), transparent 75%)',
        }}
      />

      {/* Asas de Arcanjo Douradas & Brancas (Esquerda e Direita) */}
      <svg
        viewBox="0 0 240 160"
        className="w-[155%] h-[125%] max-w-none drop-shadow-[0_0_12px_rgba(251,191,36,0.9)]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="archangelWingGradL" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="45%" stopColor="#fef08a" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
          <linearGradient id="archangelWingGradR" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="45%" stopColor="#fef08a" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
        </defs>

        {/* Asa de Arcanjo Esquerda (3 camadas de penas celestiais) */}
        <g className="origin-[85px_85px] animate-[pulse_2.4s_ease-in-out_infinite]">
          <path
            d="M82 78 C55 42, 22 22, 4 28 C14 46, 28 58, 48 66 C24 62, 10 68, 3 80 C20 86, 42 86, 62 84 C36 92, 20 104, 14 118 C34 116, 58 104, 82 92 Z"
            fill="url(#archangelWingGradL)"
            stroke="#fef9c3"
            strokeWidth="1.5"
            opacity="0.92"
          />
          <path
            d="M78 66 C56 36, 28 14, 12 16 C22 34, 42 48, 66 58 Z"
            fill="#ffffff"
            opacity="0.85"
          />
        </g>

        {/* Asa de Arcanjo Direita (Espelhada) */}
        <g className="origin-[155px_85px] animate-[pulse_2.4s_ease-in-out_infinite]">
          <path
            d="M158 78 C185 42, 218 22, 236 28 C226 46, 212 58, 192 66 C216 62, 230 68, 237 80 C220 86, 198 86, 178 84 C204 92, 220 104, 226 118 C206 116, 182 104, 158 92 Z"
            fill="url(#archangelWingGradR)"
            stroke="#fef9c3"
            strokeWidth="1.5"
            opacity="0.92"
          />
          <path
            d="M162 66 C184 36, 212 14, 228 16 C218 34, 198 48, 174 58 Z"
            fill="#ffffff"
            opacity="0.85"
          />
        </g>
      </svg>
    </div>
  );
};

const SKILL_META: Record<
  SkillVfxType,
  {
    title: string;
    subtitle: string;
    effectBadge: string;
    borderColor: string;
    glowColor: string;
    textColor: string;
    vignette: string;
    durationMs: number;
  }
> = {
  g_enganar: {
    title: 'Enganar',
    subtitle: 'Miragem Espelhada & Véu de Fumaça',
    effectBadge: '👤 FURTIVO · 1 RODADA',
    borderColor: 'border-purple-400',
    glowColor: 'rgba(168, 85, 247, 0.9)',
    textColor: 'text-purple-200',
    vignette:
      'radial-gradient(ellipse at center, transparent 50%, rgba(88, 28, 135, 0.30) 82%, rgba(59, 7, 100, 0.56) 100%)',
    durationMs: 2050,
  },
  m_moral: {
    title: 'Levantar Moral',
    subtitle: 'Clarim de Guerra & Égide Radiante',
    effectBadge: '🎺 🔥 BRAVURA · +5 ATAQUE',
    borderColor: 'border-amber-300',
    glowColor: 'rgba(251, 191, 36, 0.92)',
    textColor: 'text-amber-200',
    vignette:
      'radial-gradient(ellipse at center, transparent 52%, rgba(180, 83, 9, 0.24) 82%, rgba(245, 158, 11, 0.44) 100%)',
    durationMs: 2150,
  },
  n_labareda_solar: {
    title: 'Labareda Solar',
    subtitle: 'Erupção de Proeminência Solar',
    effectBadge: '☀️ -11 DANO · 🌀 TORPOR (2 RODADAS)',
    borderColor: 'border-orange-400',
    glowColor: 'rgba(249, 115, 22, 0.95)',
    textColor: 'text-orange-200',
    vignette:
      'radial-gradient(ellipse at center, transparent 48%, rgba(194, 65, 12, 0.28) 80%, rgba(251, 146, 60, 0.50) 100%)',
    durationMs: 2200,
  },
  g_desafio_real: {
    title: 'Desafio Real',
    subtitle: 'Cruzamento de Ferro Real & Brasão de Duelo',
    effectBadge: '⚔️ ENFRENTAR CONCEDIDO',
    borderColor: 'border-amber-400',
    glowColor: 'rgba(245, 158, 11, 0.92)',
    textColor: 'text-amber-100',
    vignette:
      'radial-gradient(ellipse at center, transparent 50%, rgba(120, 53, 15, 0.28) 82%, rgba(217, 119, 6, 0.48) 100%)',
    durationMs: 2200,
  },
  m_voto_caidos: {
    title: 'Voto dos Caídos',
    subtitle: 'Correntes Espectrais & Selo de Lápide Rúnica',
    effectBadge: '⛓️ ATORDOADO POR 1 RODADA',
    borderColor: 'border-cyan-200/80',
    glowColor: 'rgba(148, 163, 184, 0.95)',
    textColor: 'text-slate-100',
    vignette:
      'radial-gradient(ellipse at center, transparent 46%, rgba(15, 23, 42, 0.44) 78%, rgba(100, 116, 139, 0.56) 100%)',
    durationMs: 2300,
  },
  n_destreza: {
    title: 'Destreza',
    subtitle: 'Dança de Ecos Cinéticos & Rastro Astral Duplo',
    effectBadge: '⚡ ATAQUE-DUPLO (1 RODADA)',
    borderColor: 'border-teal-300',
    glowColor: 'rgba(45, 212, 191, 0.94)',
    textColor: 'text-teal-100',
    vignette:
      'radial-gradient(ellipse at center, transparent 50%, rgba(17, 94, 89, 0.28) 80%, rgba(45, 212, 191, 0.46) 100%)',
    durationMs: 2200,
  },
  n_voto_estrelas: {
    title: 'Voto das Estrelas',
    subtitle: 'Domo Celestial & Constelação Protetora',
    effectBadge: '🛡️✨ BARREIRA CELESTIAL',
    borderColor: 'border-cyan-300',
    glowColor: 'rgba(56, 189, 248, 0.95)',
    textColor: 'text-cyan-100',
    vignette:
      'radial-gradient(ellipse at center, transparent 48%, rgba(30, 58, 138, 0.32) 80%, rgba(56, 189, 248, 0.52) 100%)',
    durationMs: 2350,
  },
  g_voto_silencio: {
    title: 'Voto do Silêncio',
    subtitle: 'Selo do Eclipse Arcano & Onda de Supressão',
    effectBadge: '🔇 PODER ZERADO & CONDIÇÕES SUSPENSAS (2R)',
    borderColor: 'border-fuchsia-400',
    glowColor: 'rgba(217, 70, 239, 0.96)',
    textColor: 'text-fuchsia-100',
    vignette:
      'radial-gradient(ellipse at center, transparent 36%, rgba(59, 7, 100, 0.48) 76%, rgba(192, 38, 211, 0.64) 100%)',
    durationMs: 2650,
  },
  g_sabedoria_cosmica: {
    title: 'Sabedoria Cósmica',
    subtitle: 'Astrolábio Celestial & Égide Estelar',
    effectBadge: '🌟 IMUNIDADE CÓSMICA (2 RODADAS)',
    borderColor: 'border-indigo-300',
    glowColor: 'rgba(129, 140, 248, 0.96)',
    textColor: 'text-indigo-100',
    vignette:
      'radial-gradient(ellipse at center, transparent 44%, rgba(30, 27, 75, 0.42) 78%, rgba(165, 180, 252, 0.58) 100%)',
    durationMs: 2450,
  },
  m_chamado_vitoria: {
    title: 'Chamado da Vitória',
    subtitle: 'Trombeta Imperial & Tríade de Portais Solares',
    effectBadge: '📯✨ +3 UNIDADES DO BARALHO À MESA',
    borderColor: 'border-amber-300',
    glowColor: 'rgba(251, 191, 36, 0.98)',
    textColor: 'text-amber-100',
    vignette:
      'radial-gradient(ellipse at center, transparent 40%, rgba(180, 83, 9, 0.36) 76%, rgba(251, 191, 36, 0.62) 100%)',
    durationMs: 2650,
  },
  m_fome_insaciavel: {
    title: 'Fome Insaciável',
    subtitle: 'Vórtice Sanguíneo & Pacto Carmesim',
    effectBadge: '🩸 ROUBO DE VIDA · +10 PODER',
    borderColor: 'border-rose-500',
    glowColor: 'rgba(225, 29, 72, 0.98)',
    textColor: 'text-rose-100',
    vignette:
      'radial-gradient(ellipse at center, transparent 42%, rgba(136, 19, 55, 0.46) 78%, rgba(225, 29, 72, 0.68) 100%)',
    durationMs: 2450,
  },
  m_grao_mestre: {
    title: 'Grão-Mestre',
    subtitle: 'Estrela Tripla de Lâminas Soberanas',
    effectBadge: '⚔️⭐ CRÍTICO · +15 PODER',
    borderColor: 'border-amber-300',
    glowColor: 'rgba(245, 158, 11, 0.95)',
    textColor: 'text-amber-100',
    vignette:
      'radial-gradient(ellipse at center, transparent 48%, rgba(146, 64, 14, 0.30) 80%, rgba(251, 191, 36, 0.52) 100%)',
    durationMs: 2350,
  },
  n_jurisdicao_de_saniel: {
    title: 'Jurisdição de Saniel',
    subtitle: 'Raio do Julgamento Celestial',
    effectBadge: '⚡🔇 SILENCIADO POR 2 RODADAS',
    borderColor: 'border-yellow-200',
    glowColor: 'rgba(253, 224, 71, 0.98)',
    textColor: 'text-yellow-100',
    vignette:
      'radial-gradient(ellipse at center, transparent 44%, rgba(161, 98, 7, 0.34) 78%, rgba(254, 240, 138, 0.58) 100%)',
    durationMs: 2400,
  },
  m_letargia_lunar: {
    title: 'Letargia Lunar',
    subtitle: 'Feixes de Luar do Adormecimento',
    effectBadge: '🌙💤 SONO LUNAR APLICADO',
    borderColor: 'border-indigo-300',
    glowColor: 'rgba(129, 140, 248, 0.95)',
    textColor: 'text-indigo-100',
    vignette:
      'radial-gradient(ellipse at center, transparent 44%, rgba(30, 27, 75, 0.45) 78%, rgba(99, 102, 241, 0.62) 100%)',
    durationMs: 2500,
  },
  g_soberania: {
    title: 'Soberania',
    subtitle: 'Honraria & Investidura da Realeza',
    effectBadge: '👑 +15 ATAQUE · +15 DEFESA',
    borderColor: 'border-amber-400',
    glowColor: 'rgba(245, 158, 11, 0.95)',
    textColor: 'text-amber-100',
    vignette:
      'radial-gradient(ellipse at center, transparent 46%, rgba(120, 53, 15, 0.34) 78%, rgba(245, 158, 11, 0.56) 100%)',
    durationMs: 2450,
  },
  g_concessao_divina: {
    title: 'Concessão Divina',
    subtitle: 'Graça do Arcanjo & Brilho Imortal',
    effectBadge: '🪽✨ RESSURREIÇÃO CONCEDIDA',
    borderColor: 'border-amber-200',
    glowColor: 'rgba(254, 240, 138, 0.98)',
    textColor: 'text-amber-100',
    vignette:
      'radial-gradient(ellipse at center, transparent 42%, rgba(180, 83, 9, 0.28) 76%, rgba(254, 240, 138, 0.58) 100%)',
    durationMs: 2600,
  },
  n_escolhido_estrelas: {
    title: 'Escolhido das Estrelas',
    subtitle: 'Incorporação Astral de Ascensão',
    effectBadge: '🌟⬆️ ASCENSÃO IMEDIATA AO NÍVEL 2',
    borderColor: 'border-cyan-300',
    glowColor: 'rgba(56, 189, 248, 0.96)',
    textColor: 'text-cyan-100',
    vignette:
      'radial-gradient(ellipse at center, transparent 44%, rgba(30, 58, 138, 0.36) 78%, rgba(56, 189, 248, 0.56) 100%)',
    durationMs: 2550,
  },
  n_voto_do_absoluto: {
    title: 'Voto do Absoluto',
    subtitle: 'Horizonte de Eventos Devorador',
    effectBadge: '🕳️💀 UNIDADE OBLITERADA',
    borderColor: 'border-purple-400',
    glowColor: 'rgba(147, 51, 234, 0.96)',
    textColor: 'text-purple-200',
    vignette:
      'radial-gradient(ellipse at center, transparent 35%, rgba(15, 7, 28, 0.58) 75%, rgba(88, 28, 135, 0.78) 100%)',
    durationMs: 2650,
  },
  n_veto_do_indomito: {
    title: 'Veto do Indômito',
    subtitle: 'Sentença do Tribunal Divino',
    effectBadge: '⚖️🔨 HABILIDADE INIMIGA VETADA',
    borderColor: 'border-amber-300',
    glowColor: 'rgba(251, 191, 36, 0.96)',
    textColor: 'text-amber-100',
    vignette:
      'radial-gradient(ellipse at center, transparent 44%, rgba(120, 53, 15, 0.38) 78%, rgba(251, 191, 36, 0.58) 100%)',
    durationMs: 2450,
  },
  token_flecha_eletrica: {
    title: 'Flecha Elétrica',
    subtitle: 'Disparo Fulminante de Alta Voltagem',
    effectBadge: '🏹⚡ -9 DANO + ELETRIFICADO 1R',
    borderColor: 'border-cyan-300',
    glowColor: 'rgba(34, 211, 238, 0.96)',
    textColor: 'text-cyan-100',
    vignette:
      'radial-gradient(ellipse at center, transparent 45%, rgba(8, 51, 68, 0.38) 78%, rgba(34, 211, 238, 0.58) 100%)',
    durationMs: 2250,
  },
  token_fagulha_estelar: {
    title: 'Fagulha Estelar',
    subtitle: 'Duas Estrelas Cadentes em Sequência',
    effectBadge: '🌠✨ 2x ESTRELAS CADENTES (3 + 3 DANO)',
    borderColor: 'border-sky-300',
    glowColor: 'rgba(56, 189, 248, 0.96)',
    textColor: 'text-sky-100',
    vignette:
      'radial-gradient(ellipse at center, transparent 44%, rgba(30, 27, 75, 0.42) 78%, rgba(56, 189, 248, 0.58) 100%)',
    durationMs: 2450,
  },
  g_rochedo: {
    title: 'Rochedo',
    subtitle: 'Colossal Rocha Mágica Telúrica',
    effectBadge: '🪨✨ -5 DANO · -25% ATAQUE',
    borderColor: 'border-emerald-400',
    glowColor: 'rgba(16, 185, 129, 0.94)',
    textColor: 'text-emerald-100',
    vignette:
      'radial-gradient(ellipse at center, transparent 44%, rgba(68, 64, 60, 0.44) 78%, rgba(16, 185, 129, 0.52) 100%)',
    durationMs: 2400,
  },
  cond_etereo: {
    title: 'Etéreo',
    subtitle: 'Véu Astral Translúcido',
    effectBadge: '✨🌌 FORMA ETÉREA · SÓ BLOQUEÁVEL POR ETÉREOS',
    borderColor: 'border-cyan-300',
    glowColor: 'rgba(34, 211, 238, 0.92)',
    textColor: 'text-cyan-100',
    vignette:
      'radial-gradient(ellipse at center, transparent 48%, rgba(8, 51, 68, 0.34) 82%, rgba(30, 27, 75, 0.62) 100%)',
    durationMs: 2250,
  },
  m_destino_fatal: {
    title: 'Destino Fatal',
    subtitle: 'Veredito Carmesim & Lâmina do Ceifador',
    effectBadge: '💀⚔️ EXECUTAR (TIER 3 OU MENOR)',
    borderColor: 'border-red-500',
    glowColor: 'rgba(220, 38, 38, 0.98)',
    textColor: 'text-red-100',
    vignette:
      'radial-gradient(ellipse at center, transparent 34%, rgba(127, 29, 29, 0.54) 75%, rgba(45, 6, 10, 0.84) 100%)',
    durationMs: 2450,
  },
  token_centelha: {
    title: 'Centelha',
    subtitle: 'Clarão Sagrado Fulminante',
    effectBadge: '✨⚡ 15 DANO (30 SE ATORDOADO) · TORPOR 2R',
    borderColor: 'border-amber-300',
    glowColor: 'rgba(251, 191, 36, 0.96)',
    textColor: 'text-amber-100',
    vignette:
      'radial-gradient(ellipse at center, transparent 46%, rgba(180, 83, 9, 0.34) 78%, rgba(251, 191, 36, 0.56) 100%)',
    durationMs: 2150,
  },
  token_filho_da_luz: {
    title: 'Filho da Luz',
    subtitle: 'Restauração Plena do Arcanjo',
    effectBadge: '🪽✨ RESISTÊNCIA 100% RESTAURADA',
    borderColor: 'border-yellow-200',
    glowColor: 'rgba(254, 240, 138, 0.98)',
    textColor: 'text-yellow-100',
    vignette:
      'radial-gradient(ellipse at center, transparent 54%, rgba(202, 138, 4, 0.20) 82%, rgba(251, 191, 36, 0.34) 100%)',
    durationMs: 2250,
  },
  n_encantar: {
    title: 'Encantar',
    subtitle: 'Infusão Arcana de Classe',
    effectBadge: '✨🔮 CLASSE MÁGICO CONCEDIDA',
    borderColor: 'border-purple-400',
    glowColor: 'rgba(168, 85, 247, 0.94)',
    textColor: 'text-purple-200',
    vignette:
      'radial-gradient(ellipse at center, transparent 48%, rgba(88, 28, 135, 0.36) 80%, rgba(147, 51, 234, 0.58) 100%)',
    durationMs: 2150,
  },
  g_oceanico: {
    title: 'Oceânico',
    subtitle: 'Maelstrom Abissal & Maré Cristalina',
    effectBadge: '💧🌊 CLASSE ÁGUA CONCEDIDA',
    borderColor: 'border-sky-400',
    glowColor: 'rgba(56, 189, 248, 0.95)',
    textColor: 'text-sky-100',
    vignette:
      'radial-gradient(ellipse at center, transparent 46%, rgba(7, 89, 133, 0.36) 80%, rgba(14, 165, 233, 0.58) 100%)',
    durationMs: 2250,
  },
  n_apoteose: {
    title: 'Apoteose',
    subtitle: 'Ascensão Divina & Coroa de Glória',
    effectBadge: '☀️🪽 CLASSE DIVINO CONCEDIDA',
    borderColor: 'border-amber-200',
    glowColor: 'rgba(253, 224, 71, 0.98)',
    textColor: 'text-amber-100',
    vignette:
      'radial-gradient(ellipse at center, transparent 44%, rgba(180, 83, 9, 0.30) 78%, rgba(254, 240, 138, 0.58) 100%)',
    durationMs: 2350,
  },
  g_toque_igneo: {
    title: 'Toque Ígneo',
    subtitle: 'Forja Solar das Chamas Vivas',
    effectBadge: '🔥 CLASSE FOGO CONCEDIDA',
    borderColor: 'border-orange-400',
    glowColor: 'rgba(249, 115, 22, 0.95)',
    textColor: 'text-orange-200',
    vignette:
      'radial-gradient(ellipse at center, transparent 46%, rgba(154, 52, 18, 0.34) 80%, rgba(249, 115, 22, 0.58) 100%)',
    durationMs: 2150,
  },
  n_forca_natureza: {
    title: 'Força da Natureza',
    subtitle: 'Raízes Ancestrais & Florescimento Telúrico',
    effectBadge: '🌿🪨 CLASSE TELÚRICO CONCEDIDA',
    borderColor: 'border-emerald-400',
    glowColor: 'rgba(16, 185, 129, 0.95)',
    textColor: 'text-emerald-100',
    vignette:
      'radial-gradient(ellipse at center, transparent 46%, rgba(6, 78, 59, 0.36) 80%, rgba(16, 185, 129, 0.56) 100%)',
    durationMs: 2250,
  },
  m_estatico: {
    title: 'Voltáico',
    subtitle: 'Sobrecarga de Arco Voltáico',
    effectBadge: '⚡ VOLTÁICO · CLASSE ELÉTRICO',
    borderColor: 'border-yellow-300',
    glowColor: 'rgba(250, 204, 21, 0.96)',
    textColor: 'text-yellow-100',
    vignette:
      'radial-gradient(ellipse at center, transparent 48%, rgba(113, 63, 18, 0.30) 80%, rgba(250, 204, 21, 0.50) 100%)',
    durationMs: 2100,
  },
  m_nevasca: {
    title: 'Nevasca',
    subtitle: 'Tempestade Cristalina & Estrela Glacial',
    effectBadge: '❄️ CLASSE GELO CONCEDIDA',
    borderColor: 'border-cyan-300',
    glowColor: 'rgba(103, 232, 249, 0.96)',
    textColor: 'text-cyan-100',
    vignette:
      'radial-gradient(ellipse at center, transparent 46%, rgba(22, 78, 99, 0.38) 80%, rgba(103, 232, 249, 0.58) 100%)',
    durationMs: 2250,
  },
};

export const SkillAnimationsOverlay: React.FC<SkillAnimationsOverlayProps> = ({
  vfx,
  onComplete,
}) => {
  const { animationMode, skillAndUnitVfx } = useVisualPreferences();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const isOff = animationMode === 'off' || !skillAndUnitVfx;
  const isStatic = !isOff && animationMode === 'static';

  useEffect(() => {
    if (!vfx?.id) return;

    const meta = SKILL_META[vfx.skillType];
    const totalDuration = isOff ? 50 : isStatic ? 780 : meta?.durationMs || 2200;
    let completed = false;
    const finish = () => {
      if (completed) return;
      completed = true;
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      onCompleteRef.current?.();
    };
    const safetyTimer = window.setTimeout(finish, isOff ? 50 : isStatic ? 780 : totalDuration + 250);

    // Dispara o efeito sonoro específico da carta de habilidade
    try {
      switch (vfx.skillType) {
        case 'g_enganar':
          sound.playSkillEnganar();
          break;
        case 'm_moral':
          sound.playSkillLevantarMoral();
          break;
        case 'n_labareda_solar':
          sound.playSkillLabaredaSolar();
          break;
        case 'g_desafio_real':
          sound.playSkillDesafioReal();
          break;
        case 'm_voto_caidos':
          sound.playSkillVotoCaidos();
          break;
        case 'n_destreza':
          sound.playSkillDestreza();
          break;
        case 'n_voto_estrelas':
          sound.playSkillVotoEstrelas();
          break;
        case 'g_voto_silencio':
          sound.playSkillVotoSilencio();
          break;
        case 'g_sabedoria_cosmica':
          sound.playSkillSabedoriaCosmica();
          break;
        case 'm_chamado_vitoria':
          sound.playSkillChamadoVitoria();
          break;
        case 'm_fome_insaciavel':
          sound.playSkillFomeInsaciavel();
          break;
        case 'm_grao_mestre':
          sound.playSkillGraoMestre();
          break;
        case 'n_jurisdicao_de_saniel':
          sound.playSkillJurisdicaoSaniel();
          break;
        case 'm_letargia_lunar':
          sound.playSkillLetargiaLunar();
          break;
        case 'g_soberania':
          sound.playSkillSoberania();
          break;
        case 'g_concessao_divina':
          sound.playSkillConcessaoDivina();
          break;
        case 'n_escolhido_estrelas':
          sound.playSkillEscolhidoEstrelas();
          break;
        case 'n_voto_do_absoluto':
          sound.playSkillVotoAbsoluto();
          break;
        case 'n_veto_do_indomito':
          sound.playSkillVetoIndomito();
          break;
        case 'token_flecha_eletrica':
          sound.playSkillFlechaEletrica();
          break;
        case 'token_fagulha_estelar':
          sound.playSkillFagulhaEstelar();
          break;
        case 'g_rochedo':
          sound.playSkillRochedo();
          break;
        case 'cond_etereo':
          sound.playSkillEnganar();
          break;
        case 'm_destino_fatal':
          sound.playSkillDestinoFatal();
          break;
        case 'token_centelha':
          sound.playSkillCentelha();
          break;
        case 'token_filho_da_luz':
          sound.playSkillFilhoDaLuz();
          break;
        case 'n_encantar':
          sound.playSkillEncantar();
          break;
        case 'g_oceanico':
          sound.playSkillOceanico();
          break;
        case 'n_apoteose':
          sound.playSkillApoteose();
          break;
        case 'g_toque_igneo':
          sound.playSkillToqueIgneo();
          break;
        case 'n_forca_natureza':
          sound.playSkillForcaNatureza();
          break;
        case 'm_estatico':
          sound.playSkillVoltaico();
          break;
        case 'm_nevasca':
          sound.playSkillNevasca();
          break;
      }
    } catch {
      // Ignora bloqueio de áudio antes de interação do usuário
    }

    if (isOff || isStatic) {
      return () => {
        completed = true;
        window.clearTimeout(safetyTimer);
      };
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      return () => {
        completed = true;
        window.clearTimeout(safetyTimer);
      };
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return () => {
        completed = true;
        window.clearTimeout(safetyTimer);
      };
    }

    const dpr = window.devicePixelRatio || 1;
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Localiza a posição exata da carta alvo na tela (se existir no DOM)
    let targetX = width / 2;
    let targetY =
      vfx.targetSide === 'opponent'
        ? height * 0.30
        : vfx.targetSide === 'player'
        ? height * 0.67
        : height * 0.50;
    let cardW = 132;
    let cardH = 186;

    if (vfx.targetUnitId && typeof document !== 'undefined') {
      const el = document.querySelector(`[data-unit-instance-id="${vfx.targetUnitId}"]`);
      if (el) {
        const rect = el.getBoundingClientRect();
        if (rect.width > 10 && rect.height > 10) {
          targetX = rect.left + rect.width / 2;
          targetY = rect.top + rect.height / 2;
          cardW = rect.width;
          cardH = rect.height;
        }
      }
    }

    const startTime = performance.now();

    // Sementes determinísticas/pré-alocadas para partículas fluidas
    const particles = Array.from({ length: 85 }, (_, i) => ({
      angle: (Math.PI * 2 * i) / 85 + Math.random() * 0.3,
      dist: 20 + Math.random() * 190,
      speed: 1.5 + Math.random() * 4.5,
      size: 3 + Math.random() * 7,
      phase: Math.random() * Math.PI * 2,
      yOffset: (Math.random() - 0.5) * 220,
      xOffset: (Math.random() - 0.5) * 180,
    }));

    const drawFourPointStar = (cx: number, cy: number, r: number, color: string, rot = 0) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        ctx.lineTo(Math.cos(a + Math.PI / 4) * (r * 0.28), Math.sin(a + Math.PI / 4) * (r * 0.28));
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const drawFloatingBadge = (cx: number, cy: number, text: string, strokeCol: string, textCol: string, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '900 12px Cinzel, serif';
      const metrics = ctx.measureText(text);
      const bw = Math.max(150, metrics.width + 28);
      const bh = 26;
      ctx.fillStyle = 'rgba(9, 8, 16, 0.92)';
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 1.8;
      ctx.shadowColor = strokeCol;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.roundRect(cx - bw / 2, cy - bh / 2, bw, bh, 8);
      ctx.fill();
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.fillStyle = textCol;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, cx, cy + 1);
      ctx.restore();
    };

    const drawCardHighlight = (cx: number, cy: number, strokeCol: string, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 4;
      ctx.shadowColor = strokeCol;
      ctx.shadowBlur = 26;
      ctx.beginPath();
      ctx.roundRect(cx - cardW / 2 - 4, cy - cardH / 2 - 4, cardW + 8, cardH + 8, 12);
      ctx.stroke();
      ctx.restore();
    };

    const animate = (now: number) => {
      if (completed) return;
      const elapsed = Math.max(0, now - startTime);
      const progress = Math.max(0, Math.min(1, elapsed / totalDuration));
      const timeSec = elapsed * 0.001;

      const masterAlpha = Math.max(
        0,
        Math.min(
          1,
          progress < 0.08
            ? progress / 0.08
            : progress > 0.84
            ? (1 - progress) / 0.16
            : 1
        )
      );

      ctx.clearRect(0, 0, width, height);

      try {

      // ============================================================================
      // 1. ENGANAR (Miragem Espelhada & Véu de Fumaça) & ETÉREO (Recolorido Ciano-Astral)
      // ============================================================================
      if (vfx.skillType === 'g_enganar' || vfx.skillType === 'cond_etereo') {
        const isEtereo = vfx.skillType === 'cond_etereo';
        ctx.save();

        // Fases: 0..0.38 desdobramento de miragem, 0.38..0.72 convergência + véu, 0.72..1.00 selagem furtiva
        const splitP = Math.min(1, progress / 0.36);
        const mergeP = Math.max(0, Math.min(1, (progress - 0.36) / 0.30));
        const sealP = Math.max(0, Math.min(1, (progress - 0.58) / 0.42));
        const mirrorSpread = Math.sin(splitP * Math.PI * 0.5) * (1 - mergeP * mergeP * (3 - 2 * mergeP));

        // 1A. Campo sombrio/astral sob a unidade
        const groundGrad = ctx.createRadialGradient(targetX, targetY, 6, targetX, targetY, cardW * 1.6);
        groundGrad.addColorStop(0, isEtereo ? `rgba(34, 211, 238, ${0.50 * masterAlpha})` : `rgba(139, 92, 246, ${0.52 * masterAlpha})`);
        groundGrad.addColorStop(0.55, isEtereo ? `rgba(67, 56, 202, ${0.28 * masterAlpha})` : `rgba(59, 7, 100, ${0.34 * masterAlpha})`);
        groundGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = groundGrad;
        ctx.beginPath();
        ctx.arc(targetX, targetY, cardW * 1.6, 0, Math.PI * 2);
        ctx.fill();

        // 1B. 3 Projeções de Miragem Espelhada deslizando para os lados e colapsando sobre a unidade
        const ghosts = [
          { offset: -cardW * 0.92, rot: -0.10, alpha: 0.45 },
          { offset: cardW * 0.92, rot: 0.10, alpha: 0.45 },
          { offset: -cardW * 0.46, rot: -0.05, alpha: 0.62 },
          { offset: cardW * 0.46, rot: 0.05, alpha: 0.62 },
        ];
        ghosts.forEach((g, idx) => {
          const gx = targetX + g.offset * mirrorSpread;
          const gy = targetY - Math.abs(g.offset) * 0.08 * mirrorSpread;
          const gAlpha = g.alpha * Math.max(0.08, mirrorSpread) * masterAlpha;
          if (gAlpha <= 0.02) return;

          ctx.save();
          ctx.translate(gx, gy);
          ctx.rotate(g.rot * mirrorSpread);
          ctx.globalAlpha = gAlpha;

          const gg = ctx.createLinearGradient(-cardW / 2, -cardH / 2, cardW / 2, cardH / 2);
          if (isEtereo) {
            gg.addColorStop(0, 'rgba(34, 211, 238, 0.42)');
            gg.addColorStop(0.5, 'rgba(129, 140, 248, 0.18)');
            gg.addColorStop(1, 'rgba(8, 145, 178, 0.48)');
          } else {
            gg.addColorStop(0, 'rgba(126, 34, 206, 0.52)');
            gg.addColorStop(0.5, 'rgba(192, 132, 252, 0.22)');
            gg.addColorStop(1, 'rgba(46, 16, 101, 0.56)');
          }
          ctx.fillStyle = gg;
          ctx.strokeStyle = isEtereo ? '#a5f3fc' : idx % 2 === 0 ? '#e9d5ff' : '#c084fc';
          ctx.lineWidth = 2.0;
          ctx.shadowColor = isEtereo ? '#22d3ee' : '#a855f7';
          ctx.shadowBlur = 16;
          ctx.beginPath();
          ctx.roundRect(-cardW / 2, -cardH / 2, cardW, cardH, 12);
          ctx.fill();
          ctx.stroke();

          // Linhas horizontais de desfoque ilusório (phase-shift)
          ctx.strokeStyle = isEtereo ? 'rgba(165, 243, 252, 0.5)' : 'rgba(233, 213, 255, 0.48)';
          ctx.lineWidth = 1.2;
          for (let ln = -2; ln <= 2; ln++) {
            const ly = ln * (cardH * 0.15) + Math.sin(timeSec * 12 + idx + ln) * 4;
            ctx.beginPath();
            ctx.moveTo(-cardW * 0.36, ly);
            ctx.lineTo(cardW * 0.36, ly);
            ctx.stroke();
          }
          ctx.restore();
        });

        // 1C. Espiral de Névoa Volumétrica & Filamentos Prateados envolvendo a carta
        for (let w = 0; w < 6; w++) {
          const baseAng = (Math.PI * 2 * w) / 6 + timeSec * 4.4;
          const rad = (1 - mergeP * 0.72) * (cardW * 1.15) + Math.sin(timeSec * 6 + w) * 8;

          ctx.save();
          ctx.beginPath();
          for (let step = 0; step <= 16; step++) {
            const sf = step / 16;
            const ang = baseAng - sf * 1.65;
            const r = rad + sf * 38 * (1 - mergeP * 0.65);
            const sx = targetX + Math.cos(ang) * r;
            const sy = targetY + Math.sin(ang) * (r * 0.74);
            if (step === 0) ctx.moveTo(sx, sy);
            else ctx.lineTo(sx, sy);
          }
          ctx.strokeStyle = isEtereo
            ? (w % 2 === 0 ? 'rgba(103, 232, 249, 0.85)' : 'rgba(129, 140, 248, 0.65)')
            : (w % 2 === 0 ? 'rgba(216, 180, 254, 0.82)' : 'rgba(126, 34, 206, 0.72)');
          ctx.lineWidth = (1 - mergeP * 0.45) * 9;
          ctx.lineCap = 'round';
          ctx.shadowColor = isEtereo ? '#22d3ee' : '#a855f7';
          ctx.shadowBlur = 18;
          ctx.globalAlpha = masterAlpha * 0.78;
          ctx.stroke();
          ctx.restore();
        }

        // 1D. Anéis de Distorção Óptica (Camuflagem Furtiva)
        for (let r = 0; r < 2; r++) {
          const rp = ((progress * 1.6 + r * 0.45) % 1);
          const ringR = cardW * (0.38 + rp * 0.95);
          ctx.save();
          ctx.globalAlpha = (1 - rp) * masterAlpha * 0.72;
          ctx.strokeStyle = isEtereo ? '#67e8f9' : r === 0 ? '#e9d5ff' : '#a855f7';
          ctx.lineWidth = 2.2 * (1 - rp * 0.5);
          ctx.setLineDash([14, 10]);
          ctx.beginPath();
          ctx.ellipse(targetX, targetY, ringR, ringR * 0.62, r === 0 ? timeSec * 1.2 : -timeSec * 1.2, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // 1E. Selagem da Carta: Manto Furtivo + Emblema Geométrico de Olho Velado
        if (progress > 0.34) {
          const cloakAlpha = Math.min(1, (progress - 0.34) / 0.24) * masterAlpha;
          ctx.save();
          ctx.globalAlpha = cloakAlpha;

          const pulse = 1 + Math.sin(timeSec * 12) * 0.025;
          const cw = cardW * pulse;
          const ch = cardH * pulse;

          const cardGlow = ctx.createLinearGradient(targetX - cw / 2, targetY - ch / 2, targetX + cw / 2, targetY + ch / 2);
          if (isEtereo) {
            cardGlow.addColorStop(0, 'rgba(8, 145, 178, 0.52)');
            cardGlow.addColorStop(0.5, 'rgba(34, 211, 238, 0.28)');
            cardGlow.addColorStop(1, 'rgba(67, 56, 202, 0.56)');
          } else {
            cardGlow.addColorStop(0, 'rgba(59, 7, 100, 0.70)');
            cardGlow.addColorStop(0.5, 'rgba(147, 51, 234, 0.34)');
            cardGlow.addColorStop(1, 'rgba(30, 27, 75, 0.74)');
          }
          ctx.fillStyle = cardGlow;
          ctx.strokeStyle = isEtereo ? '#a5f3fc' : '#e9d5ff';
          ctx.lineWidth = 2.8;
          ctx.shadowColor = isEtereo ? '#22d3ee' : '#c084fc';
          ctx.shadowBlur = 22;
          ctx.beginPath();
          ctx.roundRect(targetX - cw / 2, targetY - ch / 2, cw, ch, 12);
          ctx.fill();
          ctx.stroke();

          // Emblema geométrico do Olho Velado (se dissolve suavemente na fase final)
          const sigilAlpha = cloakAlpha * (1 - sealP * 0.45);
          ctx.save();
          ctx.translate(targetX, targetY - 6);
          ctx.globalAlpha = sigilAlpha;
          ctx.strokeStyle = isEtereo ? '#ecfeff' : '#f3e8ff';
          ctx.lineWidth = 2.6;
          ctx.shadowColor = isEtereo ? '#22d3ee' : '#c084fc';
          ctx.shadowBlur = 16;

          // Contorno de olho estilizado
          ctx.beginPath();
          ctx.moveTo(-34, 0);
          ctx.quadraticCurveTo(0, -22, 34, 0);
          ctx.quadraticCurveTo(0, 22, -34, 0);
          ctx.closePath();
          ctx.stroke();

          // Íris losangular luminosa
          ctx.fillStyle = isEtereo ? '#67e8f9' : '#d8b4fe';
          ctx.beginPath();
          ctx.moveTo(0, -10);
          ctx.lineTo(8, 0);
          ctx.lineTo(0, 10);
          ctx.lineTo(-8, 0);
          ctx.closePath();
          ctx.fill();

          // Corte diagonal de ocultação (Furtividade)
          if (!isEtereo) {
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(-26, 20);
            ctx.lineTo(26, -20);
            ctx.stroke();
          } else {
            for (let s = 0; s < 6; s++) {
              const sa = timeSec * 3.2 + (s * Math.PI) / 3;
              drawFourPointStar(Math.cos(sa) * 44, Math.sin(sa) * 44, 7.5, '#a5f3fc', timeSec * 5);
            }
          }
          ctx.restore();
          ctx.restore();
        }

        // 1F. Nuvens de fumaça volumétrica + faíscas ametista subindo
        for (let i = 0; i < 30; i++) {
          const p = particles[i];
          const py = targetY + cardH * 0.45 - ((timeSec * 82 + i * 21) % (cardH * 1.35));
          const px = targetX + Math.sin(timeSec * 3.4 + p.phase) * (cardW * 0.56);
          ctx.save();
          ctx.globalAlpha = masterAlpha * (i % 4 === 0 ? 0.8 : 0.42);
          if (i % 4 === 0) {
            drawFourPointStar(px, py, 5.5, isEtereo ? '#a5f3fc' : '#f3e8ff', timeSec * 4 + i);
          } else {
            const mGrad = ctx.createRadialGradient(px, py, 1, px, py, p.size * 2.8);
            mGrad.addColorStop(0, isEtereo ? 'rgba(165, 243, 252, 0.55)' : 'rgba(216, 180, 254, 0.52)');
            mGrad.addColorStop(0.55, isEtereo ? 'rgba(8, 145, 178, 0.28)' : 'rgba(88, 28, 135, 0.32)');
            mGrad.addColorStop(1, 'transparent');
            ctx.fillStyle = mGrad;
            ctx.beginPath();
            ctx.arc(px, py, p.size * 2.8, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        drawFloatingBadge(
          targetX,
          targetY - cardH / 2 - 26,
          isEtereo ? '✨🌌 FORMA ETÉREA' : '👤 FURTIVO · 1 RODADA',
          isEtereo ? '#22d3ee' : '#c084fc',
          isEtereo ? '#ecfeff' : '#f3e8ff',
          masterAlpha
        );
        ctx.restore();
      }

      // ============================================================================
      // 2. LEVANTAR MORAL: Clarim de Guerra & Égide Radiante (Bravura · +5 Ataque)
      // ============================================================================
      else if (vfx.skillType === 'm_moral') {
        ctx.save();

        const hornIntro = Math.min(1, progress / 0.22);
        const hornEase = 1 - Math.pow(1 - hornIntro, 3);
        const crestPulse = Math.max(0, Math.min(1, (progress - 0.28) / 0.32));

        // 2A. Feixe de Alvorada Heroica sob a unidade aliada
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const beamW = cardW * 1.15;
        const beamGrad = ctx.createLinearGradient(targetX - beamW, 0, targetX + beamW, 0);
        beamGrad.addColorStop(0, 'transparent');
        beamGrad.addColorStop(0.3, `rgba(225, 29, 72, ${0.22 * masterAlpha})`);
        beamGrad.addColorStop(0.5, `rgba(253, 224, 71, ${0.42 * masterAlpha})`);
        beamGrad.addColorStop(0.7, `rgba(225, 29, 72, ${0.22 * masterAlpha})`);
        beamGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = beamGrad;
        ctx.fillRect(targetX - beamW, targetY - cardH * 1.15, beamW * 2, cardH * 1.9);

        // Aura radial de Bravura no chão
        const auraGrad = ctx.createRadialGradient(targetX, targetY + cardH * 0.25, 8, targetX, targetY + cardH * 0.25, cardW * 1.35);
        auraGrad.addColorStop(0, `rgba(254, 240, 138, ${0.68 * masterAlpha})`);
        auraGrad.addColorStop(0.45, `rgba(245, 158, 11, ${0.42 * masterAlpha})`);
        auraGrad.addColorStop(0.78, `rgba(190, 18, 60, ${0.24 * masterAlpha})`);
        auraGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = auraGrad;
        ctx.beginPath();
        ctx.ellipse(targetX, targetY + cardH * 0.25, cardW * 1.35, cardW * 0.48, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // 2B. Faixas Rúnicas Ascendentes envolvendo a unidade
        for (let rib = 0; rib < 3; rib++) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.beginPath();
          for (let s = 0; s <= 28; s++) {
            const frac = s / 28;
            const ang = frac * Math.PI * 3.2 + timeSec * 5.5 + (rib * Math.PI * 2) / 3;
            const rx = cardW * (0.58 + (1 - frac) * 0.16);
            const px = targetX + Math.cos(ang) * rx;
            const py = targetY + cardH * 0.48 - frac * (cardH * 1.12);
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = rib === 0 ? '#fef08a' : rib === 1 ? '#fbbf24' : '#fb7185';
          ctx.lineWidth = rib === 0 ? 3.2 : 2.2;
          ctx.globalAlpha = masterAlpha * 0.72;
          ctx.shadowColor = '#f59e0b';
          ctx.shadowBlur = 16;
          ctx.stroke();
          ctx.restore();
        }

        // 2C. Corneta Real de Guerra Refinada + Ondas Harmônicas Concêntricas
        const hornX = targetX - 66 + hornEase * 12;
        const hornY = targetY - cardH * 0.36;
        const hornTilt = -0.34 + Math.sin(timeSec * 11) * 0.035;
        const mouthX = hornX + 74;
        const mouthY = hornY - 25;

        // Ondas acústicas douradas com duplo halo luminoso
        for (let w = 0; w < 5; w++) {
          const waveProg = ((timeSec * 1.7 + w * 0.2) % 1);
          const waveR = 18 + waveProg * 158;
          const waveAlpha = (1 - waveProg) * masterAlpha * 0.92;

          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.translate(mouthX, mouthY);
          ctx.rotate(-0.32);
          ctx.beginPath();
          ctx.arc(0, 0, waveR, -Math.PI * 0.40, Math.PI * 0.40);
          ctx.strokeStyle = w % 2 === 0 ? '#fef08a' : '#fb923c';
          ctx.lineWidth = Math.max(1.2, 4.4 * (1 - waveProg * 0.65));
          ctx.globalAlpha = waveAlpha;
          ctx.shadowColor = '#f59e0b';
          ctx.shadowBlur = 18;
          ctx.stroke();

          // Glifos de chevrons energéticos cavalgando a crista da onda
          if (w % 2 === 0) {
            const cx = Math.cos(0) * waveR;
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2.0;
            ctx.beginPath();
            ctx.moveTo(cx - 7, -8);
            ctx.lineTo(cx + 3, 0);
            ctx.lineTo(cx - 7, 8);
            ctx.stroke();
          }
          ctx.restore();
        }

        // Corneta Real com modelagem metálica e flâmula carmesim ondulante
        ctx.save();
        ctx.translate(hornX, hornY);
        ctx.rotate(hornTilt);
        ctx.scale(0.85 + hornEase * 0.15, 0.85 + hornEase * 0.15);
        ctx.globalAlpha = masterAlpha;

        // Flâmula Carmesim com bordado dourado e ondulação fluida
        const waveA = Math.sin(timeSec * 9.5) * 4.5;
        const waveB = Math.cos(timeSec * 9.5) * 3.5;
        const bannerGrad = ctx.createLinearGradient(10, 6, 56, 48);
        bannerGrad.addColorStop(0, '#9f1239');
        bannerGrad.addColorStop(0.5, '#e11d48');
        bannerGrad.addColorStop(1, '#881337');
        ctx.fillStyle = bannerGrad;
        ctx.strokeStyle = '#fcd34d';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(12, 6);
        ctx.lineTo(54, 6);
        ctx.quadraticCurveTo(58 + waveB * 0.5, 26, 56 + waveA, 48);
        ctx.lineTo(33 + waveB * 0.6, 36);
        ctx.lineTo(10 - waveA * 0.7, 48);
        ctx.quadraticCurveTo(10, 26, 12, 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Emblema de estrela dourada no estandarte
        drawFourPointStar(33 + waveB * 0.3, 22, 6.5, '#fef08a', 0);

        // Corpo Cônico de Ouro & Latão Polido com brilho especular
        const brassGrad = ctx.createLinearGradient(-28, -28, 76, 28);
        brassGrad.addColorStop(0, '#92400e');
        brassGrad.addColorStop(0.32, '#f59e0b');
        brassGrad.addColorStop(0.62, '#fef08a');
        brassGrad.addColorStop(0.85, '#fbbf24');
        brassGrad.addColorStop(1, '#b45309');

        ctx.fillStyle = brassGrad;
        ctx.strokeStyle = '#fef9c3';
        ctx.lineWidth = 2.0;
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 20;
        ctx.beginPath();
        ctx.moveTo(-28, -3.5);
        ctx.quadraticCurveTo(26, -5, 76, -31);
        ctx.ellipse(76, 0, 9.5, 31, 0, -Math.PI / 2, Math.PI / 2);
        ctx.quadraticCurveTo(26, 5, -28, 3.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Interior brilhante do bocal aberto
        const bellGrad = ctx.createRadialGradient(76, 0, 2, 76, 0, 26);
        bellGrad.addColorStop(0, '#ffffff');
        bellGrad.addColorStop(0.55, '#fbbf24');
        bellGrad.addColorStop(1, '#92400e');
        ctx.fillStyle = bellGrad;
        ctx.beginPath();
        ctx.ellipse(76, 0, 6.5, 25, 0, 0, Math.PI * 2);
        ctx.fill();

        // Anéis ornamentais e bocal traseiro
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(-30, 0, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(14, -7, 5, 14);
        ctx.fillRect(42, -13, 5, 26);
        ctx.restore();

        // 2D. Selo Radiante de Bravura (Gládio & Escudo Dourado) pulsando no centro da carta
        if (crestPulse > 0) {
          const crestFade = Math.sin(crestPulse * Math.PI);
          ctx.save();
          ctx.translate(targetX, targetY);
          ctx.scale(0.85 + crestPulse * 0.25, 0.85 + crestPulse * 0.25);
          ctx.globalAlpha = crestFade * masterAlpha * 0.92;
          ctx.shadowColor = '#fbbf24';
          ctx.shadowBlur = 24;

          // Escudo geométrico luminoso
          ctx.strokeStyle = '#fef08a';
          ctx.fillStyle = 'rgba(245, 158, 11, 0.28)';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(0, -34);
          ctx.lineTo(28, -22);
          ctx.lineTo(24, 10);
          ctx.lineTo(0, 34);
          ctx.lineTo(-24, 10);
          ctx.lineTo(-28, -22);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Gládio ascendente (+5 Ataque)
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.moveTo(0, 22);
          ctx.lineTo(0, -24);
          ctx.moveTo(-11, 6);
          ctx.lineTo(11, 6);
          ctx.stroke();
          ctx.restore();
        }

        // 2E. Brasas douradas subindo + moldura incandescente da unidade
        for (let i = 0; i < 28; i++) {
          const p = particles[i];
          const py = targetY + cardH * 0.45 - ((timeSec * 125 + i * 24) % (cardH * 1.4));
          const px = targetX + Math.sin(timeSec * 4.5 + p.phase) * (cardW * 0.56);
          ctx.save();
          ctx.globalAlpha = masterAlpha * 0.86;
          if (i % 3 === 0) {
            drawFourPointStar(px, py, 5.5, '#fef08a', timeSec * 5 + i);
          } else {
            ctx.fillStyle = i % 2 === 0 ? '#fbbf24' : '#fb7185';
            ctx.shadowColor = '#f59e0b';
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.arc(px, py, 2.2 + (i % 3), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        drawCardHighlight(targetX, targetY, '#fbbf24', masterAlpha * 0.92);

        drawFloatingBadge(
          targetX,
          targetY - cardH / 2 - 28,
          '🎺 🔥 BRAVURA · +5 ATAQUE',
          '#fbbf24',
          '#fef08a',
          masterAlpha
        );
        ctx.restore();
      }

      // ============================================================================
      // 3. LABAREDA SOLAR: Erupção de Proeminência Solar (-11 Dano · Torpor 2R)
      // ============================================================================
      else if (vfx.skillType === 'n_labareda_solar') {
        ctx.save();

        const lockP = Math.min(1, progress / 0.16);
        const dropP = Math.max(0, Math.min(1, (progress - 0.10) / 0.18));
        const impactP = Math.max(0, Math.min(1, (progress - 0.24) / 0.76));
        const pillarWidth = Math.max(96, cardW * 0.86);
        const pillarBottomY = dropP * (targetY + cardH * 0.36);

        // 3A. Lente / Sigilo de Convergência Solar travando o alvo antes da erupção
        ctx.save();
        ctx.translate(targetX, targetY);
        const lockScale = 1.4 - lockP * 0.4;
        ctx.scale(lockScale, lockScale);
        ctx.globalAlpha = masterAlpha * (1 - impactP * 0.45);
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.2;
        ctx.shadowColor = '#f97316';
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(0, 0, cardW * 0.62, 0, Math.PI * 2);
        ctx.stroke();

        ctx.rotate(timeSec * 2.4);
        for (let r = 0; r < 8; r++) {
          const a = (r * Math.PI) / 4;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * (cardW * 0.48), Math.sin(a) * (cardW * 0.48));
          ctx.lineTo(Math.cos(a) * (cardW * 0.72), Math.sin(a) * (cardW * 0.72));
          ctx.stroke();
        }
        ctx.restore();

        // 3B. Cratera Solar & Anéis de Choque Térmicos expandindo na base do impacto
        if (dropP >= 0.72) {
          const baseY = targetY + cardH * 0.26;
          const baseGrad = ctx.createRadialGradient(targetX, baseY, 6, targetX, baseY, pillarWidth * 1.55);
          baseGrad.addColorStop(0, `rgba(255, 255, 255, ${0.96 * masterAlpha})`);
          baseGrad.addColorStop(0.32, `rgba(253, 224, 71, ${0.88 * masterAlpha})`);
          baseGrad.addColorStop(0.62, `rgba(249, 115, 22, ${0.58 * masterAlpha})`);
          baseGrad.addColorStop(1, 'transparent');
          ctx.fillStyle = baseGrad;
          ctx.beginPath();
          ctx.ellipse(targetX, baseY, pillarWidth * 1.55, pillarWidth * 0.50, 0, 0, Math.PI * 2);
          ctx.fill();

          // 3 Anéis de choque térmico flamejantes em cascata
          for (let ring = 0; ring < 3; ring++) {
            const rp = ((impactP * 1.9 + ring * 0.33) % 1);
            const rRad = pillarWidth * (0.45 + rp * 1.45);
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = ring === 0 ? '#fef08a' : '#fb923c';
            ctx.lineWidth = Math.max(1.2, 4.2 * (1 - rp));
            ctx.globalAlpha = (1 - rp) * masterAlpha * 0.88;
            ctx.shadowColor = '#f97316';
            ctx.shadowBlur = 18;
            ctx.beginPath();
            ctx.ellipse(targetX, baseY, rRad, rRad * 0.34, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
        }

        // 3C. Coluna Esculpida de Plasma Solar + Proeminências Helicoidais
        if (dropP > 0) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';

          const pulseW = pillarWidth * (0.94 + Math.sin(timeSec * 22) * 0.08);
          const outerFireGrad = ctx.createLinearGradient(targetX - pulseW, 0, targetX + pulseW, 0);
          outerFireGrad.addColorStop(0, 'transparent');
          outerFireGrad.addColorStop(0.18, `rgba(220, 38, 38, ${0.55 * masterAlpha})`);
          outerFireGrad.addColorStop(0.36, `rgba(249, 115, 22, ${0.90 * masterAlpha})`);
          outerFireGrad.addColorStop(0.47, `rgba(254, 240, 138, ${0.98 * masterAlpha})`);
          outerFireGrad.addColorStop(0.50, `rgba(255, 255, 255, ${0.98 * masterAlpha})`);
          outerFireGrad.addColorStop(0.53, `rgba(254, 240, 138, ${0.98 * masterAlpha})`);
          outerFireGrad.addColorStop(0.64, `rgba(249, 115, 22, ${0.90 * masterAlpha})`);
          outerFireGrad.addColorStop(0.82, `rgba(220, 38, 38, ${0.55 * masterAlpha})`);
          outerFireGrad.addColorStop(1, 'transparent');

          ctx.fillStyle = outerFireGrad;
          ctx.fillRect(targetX - pulseW, 0, pulseW * 2, pillarBottomY);

          // 4 Proeminências solares helicoidais envolvendo a coluna
          for (let s = 0; s < 4; s++) {
            ctx.beginPath();
            const steps = 42;
            for (let i = 0; i <= steps; i++) {
              const frac = i / steps;
              const py = pillarBottomY * (1 - frac);
              const amp = pulseW * (0.48 + (1 - frac) * 0.24);
              const px = targetX + Math.sin(frac * 13 - timeSec * 19 + (s * Math.PI) / 2) * amp;
              if (i === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.strokeStyle = s % 2 === 0 ? '#fef9c3' : '#fb923c';
            ctx.lineWidth = s % 2 === 0 ? 4.5 : 3.2;
            ctx.globalAlpha = masterAlpha * 0.84;
            ctx.shadowColor = '#f97316';
            ctx.shadowBlur = 20;
            ctx.stroke();
          }

          // Clarão de impacto na ponta da labareda
          if (impactP > 0 && impactP < 0.35) {
            const flashA = Math.sin((impactP / 0.35) * Math.PI) * masterAlpha;
            const fg = ctx.createRadialGradient(targetX, targetY, 4, targetX, targetY, cardW * 1.45);
            fg.addColorStop(0, `rgba(255, 255, 255, ${flashA * 0.95})`);
            fg.addColorStop(0.45, `rgba(253, 224, 71, ${flashA * 0.65})`);
            fg.addColorStop(1, 'transparent');
            ctx.fillStyle = fg;
            ctx.beginPath();
            ctx.arc(targetX, targetY, cardW * 1.45, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // 3D. Coroa de Brasas Incandescentes irradiando da cratera
        for (let i = 0; i < 42; i++) {
          const p = particles[i];
          const py = targetY + cardH * 0.34 - ((timeSec * 235 + i * 25) % 330);
          const sway = Math.sin(timeSec * 7.5 + p.phase) * (pillarWidth * 0.72);
          const px = targetX + sway;

          ctx.save();
          ctx.globalAlpha = masterAlpha * 0.88;
          if (i % 5 === 0) {
            drawFourPointStar(px, py, 6, '#fef08a', timeSec * 6 + i);
          } else {
            ctx.fillStyle = i % 3 === 0 ? '#fef08a' : i % 2 === 0 ? '#f97316' : '#ef4444';
            ctx.shadowColor = '#f97316';
            ctx.shadowBlur = 12;
            ctx.beginPath();
            ctx.arc(px, py, 2.2 + (p.size * 0.45), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // 3E. Vórtice Prismático de TORPOR (Âmbar-Magenta) sobre a carta atingida
        if (progress > 0.34) {
          const torporAlpha = Math.min(1, (progress - 0.34) / 0.22) * masterAlpha;
          for (let r = 0; r < 2; r++) {
            ctx.save();
            ctx.translate(targetX, targetY - 12 + r * 24);
            ctx.rotate(timeSec * (r === 0 ? 5.5 : -5.5));
            ctx.strokeStyle = r === 0 ? '#e879f9' : '#fde047';
            ctx.lineWidth = 2.8;
            ctx.setLineDash([14, 7]);
            ctx.globalAlpha = torporAlpha * 0.92;
            ctx.shadowColor = r === 0 ? '#d946ef' : '#f59e0b';
            ctx.shadowBlur = 14;
            ctx.beginPath();
            ctx.ellipse(0, 0, cardW * (0.60 - r * 0.08), 18, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
        }

        drawFloatingBadge(
          targetX,
          targetY - cardH / 2 - 28,
          '☀️ -11 DANO · 🌀 TORPOR',
          '#fb923c',
          '#ffedd5',
          masterAlpha
        );
        ctx.restore();
      }

      // ============================================================================
      // 4. DESAFIO REAL (MODERNIZADO): Cruzamento de Ferro Real & Brasão de Duelo
      // ============================================================================
      else if (vfx.skillType === 'g_desafio_real') {
        ctx.save();

        const clashProg = Math.min(1, progress / 0.22);
        const easeClash = 1 - Math.pow(1 - clashProg, 3);
        const shakeDecay = progress >= 0.20 && progress <= 0.46 ? 1 - (progress - 0.20) / 0.26 : 0;
        const shakeX = shakeDecay > 0 ? Math.sin(timeSec * 96) * 6.5 * shakeDecay : 0;
        const shakeY = shakeDecay > 0 ? Math.cos(timeSec * 88) * 5.5 * shakeDecay : 0;

        const cx = targetX + shakeX;
        const cy = targetY + shakeY;

        // 1. Halo Dourado Real & Brasão Heráldico atrás das lâminas
        const crestScale = 0.65 + Math.min(1, progress / 0.30) * 0.40;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(crestScale, crestScale);
        ctx.globalAlpha = masterAlpha * 0.78;

        const royalGlow = ctx.createRadialGradient(0, 0, 12, 0, 0, 138);
        royalGlow.addColorStop(0, 'rgba(254, 240, 138, 0.42)');
        royalGlow.addColorStop(0.55, 'rgba(245, 158, 11, 0.22)');
        royalGlow.addColorStop(1, 'transparent');
        ctx.fillStyle = royalGlow;
        ctx.beginPath();
        ctx.arc(0, 0, 138, 0, Math.PI * 2);
        ctx.fill();

        // Anel heráldico rotativo com marcadores de duelo
        ctx.save();
        ctx.rotate(timeSec * 0.85);
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, 0, 88, 0, Math.PI * 2);
        ctx.stroke();
        for (let r = 0; r < 8; r++) {
          const ra = (r * Math.PI) / 4;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ra) * 76, Math.sin(ra) * 76);
          ctx.lineTo(Math.cos(ra) * 96, Math.sin(ra) * 96);
          ctx.stroke();
        }
        ctx.restore();

        // Escudo Heráldico Real Translúcido
        ctx.fillStyle = 'rgba(120, 53, 15, 0.38)';
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.78)';
        ctx.lineWidth = 2.4;
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.moveTo(0, -68);
        ctx.lineTo(52, -48);
        ctx.quadraticCurveTo(54, 18, 0, 68);
        ctx.quadraticCurveTo(-54, 18, -52, -48);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // 2. Rastros Luminosos da Investida das Espadas (antes do choque)
        if (progress < 0.42) {
          const trailFade = progress < 0.22 ? 0.85 : Math.max(0, 1 - (progress - 0.22) / 0.20);
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = trailFade * masterAlpha * 0.7;
          ctx.lineCap = 'round';
          ctx.strokeStyle = '#fde047';
          ctx.shadowColor = '#f59e0b';
          ctx.shadowBlur = 24;
          ctx.lineWidth = 14 * trailFade;
          ctx.beginPath();
          ctx.moveTo(cx - 175, cy - 115);
          ctx.quadraticCurveTo(cx - 50, cy - 55, cx + 15, cy + 12);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(cx + 175, cy - 115);
          ctx.quadraticCurveTo(cx + 50, cy - 55, cx - 15, cy + 12);
          ctx.stroke();
          ctx.restore();
        }

        // 3. Ondas de Choque Metálicas Duplas no Impacto (progress >= 0.20)
        if (progress >= 0.20) {
          for (let ring = 0; ring < 2; ring++) {
            const delay = ring * 0.06;
            const ringT = Math.max(0, Math.min(1, (progress - 0.20 - delay) / 0.46));
            if (ringT <= 0 || ringT >= 1) continue;
            const ringR = 16 + ringT * (ring === 0 ? 185 : 138);
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = (1 - ringT) * masterAlpha * (ring === 0 ? 0.92 : 0.65);
            ctx.strokeStyle = ring === 0 ? '#ffffff' : '#fbbf24';
            ctx.lineWidth = (ring === 0 ? 6.5 : 3.5) * (1 - ringT);
            ctx.shadowColor = '#f59e0b';
            ctx.shadowBlur = 24;
            ctx.beginPath();
            ctx.arc(cx, cy - 10, ringR, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
        }

        // 4. Espadas Longas Reais de Ferro Temperado com Reflexo Especular
        const glintPos = progress >= 0.26 ? ((progress - 0.26) / 0.42) : -1;
        const drawRoyalBroadsword = (x: number, y: number, angle: number) => {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(angle);
          ctx.globalAlpha = masterAlpha;

          // Lâmina chanfrada de aço nobre
          const bladeGrad = ctx.createLinearGradient(-11, 0, 11, 0);
          bladeGrad.addColorStop(0, '#64748b');
          bladeGrad.addColorStop(0.32, '#f8fafc');
          bladeGrad.addColorStop(0.5, '#334155');
          bladeGrad.addColorStop(0.68, '#f1f5f9');
          bladeGrad.addColorStop(1, '#475569');

          ctx.fillStyle = bladeGrad;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.shadowColor = '#fbbf24';
          ctx.shadowBlur = 20;

          ctx.beginPath();
          ctx.moveTo(-10, 40);
          ctx.lineTo(-8, -82);
          ctx.lineTo(0, -114);
          ctx.lineTo(8, -82);
          ctx.lineTo(10, 40);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Sulco central (fuller)
          ctx.strokeStyle = '#1e293b';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(0, 32);
          ctx.lineTo(0, -76);
          ctx.stroke();

          // Brilho especular correndo pela lâmina após o impacto
          if (glintPos >= 0 && glintPos <= 1) {
            const gy = 30 - glintPos * 138;
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.beginPath();
            ctx.ellipse(0, gy, 7, 14, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          // Guarda-mão Real Dourado Ornamentado
          const guardGrad = ctx.createLinearGradient(-36, 36, 36, 46);
          guardGrad.addColorStop(0, '#b45309');
          guardGrad.addColorStop(0.35, '#fde047');
          guardGrad.addColorStop(0.65, '#f59e0b');
          guardGrad.addColorStop(1, '#92400e');
          ctx.fillStyle = guardGrad;
          ctx.strokeStyle = '#fef3c7';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(-36, 34);
          ctx.quadraticCurveTo(0, 46, 36, 34);
          ctx.lineTo(31, 46);
          ctx.quadraticCurveTo(0, 52, -31, 46);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Rubi central na guarda
          ctx.fillStyle = '#e11d48';
          ctx.shadowColor = '#fb7185';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(0, 42, 4.8, 0, Math.PI * 2);
          ctx.fill();

          // Empunhadura envolta em couro e pomo dourado
          ctx.shadowBlur = 0;
          ctx.fillStyle = '#451a03';
          ctx.fillRect(-5, 47, 10, 26);
          ctx.strokeStyle = '#d97706';
          ctx.lineWidth = 1.2;
          for (let g = 52; g <= 68; g += 5) {
            ctx.beginPath();
            ctx.moveTo(-5, g);
            ctx.lineTo(5, g + 3);
            ctx.stroke();
          }
          ctx.fillStyle = '#fbbf24';
          ctx.strokeStyle = '#fef3c7';
          ctx.beginPath();
          ctx.arc(0, 79, 8.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.restore();
        };

        const s1Offset = (1 - easeClash) * -155;
        drawRoyalBroadsword(cx + s1Offset, cy + s1Offset * 0.58, 0.68);
        const s2Offset = (1 - easeClash) * 155;
        drawRoyalBroadsword(cx + s2Offset, cy - s2Offset * 0.58, -0.68);

        // 5. Chuva Realista de Centelhas Incandescentes no Ponto de Contato
        if (progress >= 0.19 && progress <= 0.88) {
          const sparkProg = (progress - 0.19) / 0.69;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          drawFourPointStar(cx, cy - 12, 38 * (1 - sparkProg * 0.55), '#ffffff', timeSec * 8);
          drawFourPointStar(cx, cy - 12, 58 * (1 - sparkProg * 0.55), '#fbbf24', -timeSec * 6);
          ctx.restore();

          for (let i = 0; i < 42; i++) {
            const p = particles[i];
            const dist = sparkProg * p.dist * 1.28;
            const grav = sparkProg * sparkProg * 68;
            const sx = cx + Math.cos(p.angle) * dist;
            const sy = cy - 12 + Math.sin(p.angle) * dist + grav;
            const tailX = cx + Math.cos(p.angle) * Math.max(0, dist - 16);
            const tailY = cy - 12 + Math.sin(p.angle) * Math.max(0, dist - 16) + grav * 0.82;
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = (1 - sparkProg) * masterAlpha;
            ctx.strokeStyle = i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? '#fef08a' : '#f97316';
            ctx.lineWidth = i % 3 === 0 ? 2.6 : 1.8;
            ctx.lineCap = 'round';
            ctx.shadowColor = '#f59e0b';
            ctx.shadowBlur = 12;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(tailX, tailY);
            ctx.stroke();
            ctx.restore();
          }
        }

        drawCardHighlight(cx, cy, '#fbbf24', masterAlpha * 0.92);
        drawFloatingBadge(
          targetX,
          targetY - cardH / 2 - 28,
          '⚔️ ENFRENTAR ATIVO',
          '#fbbf24',
          '#fef3c7',
          masterAlpha
        );
        ctx.restore();
      }

      // ============================================================================
      // 5. VOTO DOS CAÍDOS (REFEITO): Correntes Espectrais & Selo de Lápide Rúnica
      // ============================================================================
      else if (vfx.skillType === 'm_voto_caidos') {
        ctx.save();

        // Micro-tremor metálico no travamento das 4 correntes (progress ~0.46)
        const lockDecay = progress >= 0.44 && progress <= 0.64 ? 1 - (progress - 0.44) / 0.20 : 0;
        const lockShakeX = lockDecay > 0 ? Math.sin(timeSec * 105) * 6 * lockDecay : 0;
        const lockShakeY = lockDecay > 0 ? Math.cos(timeSec * 92) * 5 * lockDecay : 0;
        const cx = targetX + lockShakeX;
        const cy = targetY + lockShakeY;

        // Fase 1 (0 -> 0.34): Névoa fúnebre & Monólito de Lápide Rúnica emergindo atrás da carta
        const riseT = Math.min(1, progress / 0.34);
        const easeRise = 1 - Math.pow(1 - riseT, 3);
        const stoneH = Math.max(150, cardH * 1.18);
        const stoneW = Math.max(106, cardW * 0.96);
        const baseY = cy + cardH * 0.52;
        const stoneOffsetY = (1 - easeRise) * (stoneH * 0.85);

        // Aura sombria azul-prata ao redor do alvo
        const tombAura = ctx.createRadialGradient(cx, cy, 14, cx, cy, cardW * 1.65);
        tombAura.addColorStop(0, `rgba(148, 163, 184, ${0.34 * masterAlpha})`);
        tombAura.addColorStop(0.5, `rgba(56, 189, 248, ${0.18 * masterAlpha})`);
        tombAura.addColorStop(0.78, `rgba(15, 23, 42, ${0.35 * masterAlpha})`);
        tombAura.addColorStop(1, 'transparent');
        ctx.fillStyle = tombAura;
        ctx.beginPath();
        ctx.arc(cx, cy, cardW * 1.65, 0, Math.PI * 2);
        ctx.fill();

        // Monólito da Lápide Rúnica (recortado pela linha do solo baseY para emergir da terra)
        ctx.save();
        ctx.beginPath();
        ctx.rect(cx - stoneW * 1.2, cy - stoneH * 1.5, stoneW * 2.4, baseY - (cy - stoneH * 1.5));
        ctx.clip();

        ctx.translate(cx, cy - 8 + stoneOffsetY);
        ctx.globalAlpha = masterAlpha * (0.86 * easeRise);

        const monoGrad = ctx.createLinearGradient(-stoneW * 0.5, -stoneH * 0.5, stoneW * 0.5, stoneH * 0.5);
        monoGrad.addColorStop(0, '#334155');
        monoGrad.addColorStop(0.35, '#1e293b');
        monoGrad.addColorStop(0.7, '#0f172a');
        monoGrad.addColorStop(1, '#1e293b');

        ctx.fillStyle = monoGrad;
        ctx.strokeStyle = 'rgba(203, 213, 225, 0.72)';
        ctx.lineWidth = 2.4;
        ctx.shadowColor = '#94a3b8';
        ctx.shadowBlur = 22;

        // Silhueta Gótica/Rúnica da Lápide
        const hw = stoneW * 0.5;
        const hh = stoneH * 0.52;
        ctx.beginPath();
        ctx.moveTo(-hw, hh);
        ctx.lineTo(-hw * 0.94, -hh * 0.42);
        ctx.quadraticCurveTo(-hw * 0.85, -hh * 0.88, 0, -hh);
        ctx.quadraticCurveTo(hw * 0.85, -hh * 0.88, hw * 0.94, -hh * 0.42);
        ctx.lineTo(hw, hh);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Moldura interna biselada da lápide
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-hw * 0.76, hh * 0.85);
        ctx.lineTo(-hw * 0.72, -hh * 0.36);
        ctx.quadraticCurveTo(-hw * 0.62, -hh * 0.72, 0, -hh * 0.82);
        ctx.quadraticCurveTo(hw * 0.62, -hh * 0.72, hw * 0.72, -hh * 0.36);
        ctx.lineTo(hw * 0.76, hh * 0.85);
        ctx.stroke();

        // Runas Espectrais Gravadas que se acendem na lápide
        const runeGlow = 0.55 + Math.sin(timeSec * 7) * 0.25;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = `rgba(186, 230, 253, ${runeGlow})`;
        ctx.lineWidth = 2.0;
        ctx.lineCap = 'round';
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 14;
        // Glifo central vertical rúnico
        ctx.beginPath();
        ctx.moveTo(0, -hh * 0.64);
        ctx.lineTo(0, hh * 0.42);
        ctx.moveTo(-14, -hh * 0.42);
        ctx.lineTo(0, -hh * 0.56);
        ctx.lineTo(14, -hh * 0.42);
        ctx.moveTo(-18, -hh * 0.14);
        ctx.lineTo(18, -hh * 0.14);
        ctx.moveTo(-12, hh * 0.12);
        ctx.lineTo(0, hh * 0.26);
        ctx.lineTo(12, hh * 0.12);
        ctx.stroke();
        ctx.restore();

        ctx.restore();

        // Fissura de Névoa Prateada na base da lápide
        ctx.save();
        const mistGrad = ctx.createRadialGradient(cx, baseY, 6, cx, baseY, stoneW * 0.92);
        mistGrad.addColorStop(0, `rgba(226, 232, 240, ${0.52 * easeRise * masterAlpha})`);
        mistGrad.addColorStop(0.55, `rgba(125, 211, 252, ${0.22 * easeRise * masterAlpha})`);
        mistGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = mistGrad;
        ctx.beginPath();
        ctx.ellipse(cx, baseY, stoneW * 0.92, 18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Fase 2 (0.24 -> 0.50): 4 Correntes Espectrais Forjadas disparando dos 4 cantos em X
        const drawSpectralChain = (
          x1: number,
          y1: number,
          x2: number,
          y2: number,
          chainProg: number
        ) => {
          if (chainProg <= 0) return;
          const easeC = 1 - Math.pow(1 - Math.min(1, chainProg), 3);
          const curX = x1 + (x2 - x1) * easeC;
          const curY = y1 + (y2 - y1) * easeC;
          const dx = curX - x1;
          const dy = curY - y1;
          const len = Math.hypot(dx, dy);
          if (len < 6) return;
          const ang = Math.atan2(dy, dx);
          const linkStep = 14;
          const links = Math.max(2, Math.floor(len / linkStep));

          ctx.save();
          ctx.globalAlpha = masterAlpha * 0.95;

          // Brilho espectral atrás da corrente
          ctx.strokeStyle = 'rgba(186, 230, 253, 0.35)';
          ctx.lineWidth = 9;
          ctx.shadowColor = '#7dd3fc';
          ctx.shadowBlur = 16;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(curX, curY);
          ctx.stroke();

          // Elos metálicos entrelaçados
          ctx.shadowBlur = 8;
          for (let l = 0; l <= links; l++) {
            const f = l / links;
            const lx = x1 + dx * f;
            const ly = y1 + dy * f;
            const isFlat = l % 2 === 0;
            ctx.save();
            ctx.translate(lx, ly);
            ctx.rotate(ang);
            if (isFlat) {
              ctx.strokeStyle = '#e2e8f0';
              ctx.lineWidth = 2.6;
              ctx.beginPath();
              ctx.ellipse(0, 0, 8.5, 4.4, 0, 0, Math.PI * 2);
              ctx.stroke();
            } else {
              ctx.strokeStyle = '#94a3b8';
              ctx.lineWidth = 3.2;
              ctx.beginPath();
              ctx.moveTo(-7, 0);
              ctx.lineTo(7, 0);
              ctx.stroke();
              ctx.strokeStyle = '#f8fafc';
              ctx.lineWidth = 1.1;
              ctx.beginPath();
              ctx.moveTo(-5, -1);
              ctx.lineTo(5, -1);
              ctx.stroke();
            }
            ctx.restore();
          }
          ctx.restore();
        };

        const chainReachX = cardW * 1.18;
        const chainReachY = cardH * 0.88;
        const chainAnchors = [
          { sx: cx - chainReachX, sy: cy - chainReachY, delay: 0.22 },
          { sx: cx + chainReachX, sy: cy - chainReachY, delay: 0.27 },
          { sx: cx - chainReachX, sy: cy + chainReachY, delay: 0.32 },
          { sx: cx + chainReachX, sy: cy + chainReachY, delay: 0.36 },
        ];

        chainAnchors.forEach((ch) => {
          const cp = (progress - ch.delay) / 0.14;
          drawSpectralChain(ch.sx, ch.sy, cx, cy, cp);
        });

        // Fase 3 (0.45 -> 1.0): Travamento das Correntes + Selo Circular de Paralisia Rúnica
        if (progress >= 0.44) {
          const sealT = Math.min(1, (progress - 0.44) / 0.22);
          const waveT = Math.min(1, (progress - 0.44) / 0.45);

          // Onda espectral fria no momento do cadeado
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = (1 - waveT) * masterAlpha * 0.9;
          ctx.strokeStyle = '#e0f2fe';
          ctx.lineWidth = 5 * (1 - waveT);
          ctx.shadowColor = '#38bdf8';
          ctx.shadowBlur = 24;
          ctx.beginPath();
          ctx.arc(cx, cy, 18 + waveT * 135, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();

          // Selo Circular de Paralisia com anéis rúnicos contra-rotativos
          ctx.save();
          ctx.translate(cx, cy);
          ctx.globalAlpha = sealT * masterAlpha * 0.92;
          const sealR = 34 + Math.sin(timeSec * 6) * 2.5;

          ctx.save();
          ctx.rotate(timeSec * 1.6);
          ctx.strokeStyle = '#e2e8f0';
          ctx.lineWidth = 2.6;
          ctx.shadowColor = '#7dd3fc';
          ctx.shadowBlur = 18;
          ctx.beginPath();
          ctx.arc(0, 0, sealR, 0, Math.PI * 2);
          ctx.stroke();
          // Marcas rúnicas cardinais no selo
          for (let k = 0; k < 8; k++) {
            const ka = (k * Math.PI) / 4;
            ctx.beginPath();
            ctx.moveTo(Math.cos(ka) * (sealR - 6), Math.sin(ka) * (sealR - 6));
            ctx.lineTo(Math.cos(ka) * (sealR + 6), Math.sin(ka) * (sealR + 6));
            ctx.stroke();
          }
          ctx.restore();

          ctx.save();
          ctx.rotate(-timeSec * 2.4);
          ctx.strokeStyle = '#7dd3fc';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          for (let h = 0; h <= 6; h++) {
            const ha = (h * Math.PI) / 3;
            const hx = Math.cos(ha) * (sealR * 0.72);
            const hy = Math.sin(ha) * (sealR * 0.72);
            if (h === 0) ctx.moveTo(hx, hy);
            else ctx.lineTo(hx, hy);
          }
          ctx.stroke();
          ctx.restore();

          // Fecho Central Metálico (Núcleo das Correntes)
          ctx.fillStyle = '#0f172a';
          ctx.strokeStyle = '#f8fafc';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(0, 0, 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          drawFourPointStar(0, 0, 11, '#bae6fd', timeSec * 4);
          ctx.restore();

          // Fagulhas de ferro espectral saltando do travamento
          for (let sp = 0; sp < 22; sp++) {
            const p = particles[sp];
            const dist = waveT * p.dist * 0.95;
            const sx = cx + Math.cos(p.angle) * dist;
            const sy = cy + Math.sin(p.angle) * dist;
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = (1 - waveT) * masterAlpha;
            ctx.fillStyle = sp % 2 === 0 ? '#ffffff' : '#7dd3fc';
            ctx.beginPath();
            ctx.arc(sx, sy, 2.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }

        drawCardHighlight(cx, cy, '#cbd5e1', masterAlpha * 0.9);
        drawFloatingBadge(
          targetX,
          targetY - cardH / 2 - 28,
          '⛓️ ATORDOADO · 1 RODADA',
          '#94a3b8',
          '#f1f5f9',
          masterAlpha
        );
        ctx.restore();
      }

      // ============================================================================
      // 6. DESTREZA (REFEITO): Dança de Ecos Cinéticos & Rastro Astral Duplo
      // ============================================================================
      else if (vfx.skillType === 'n_destreza') {
        ctx.save();

        const cx = targetX;
        const cy = targetY;

        // Aura cinética limpa (turquesa-celeste + ouro astral)
        const auraGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, cardW * 1.55);
        auraGrad.addColorStop(0, `rgba(45, 212, 191, ${0.32 * masterAlpha})`);
        auraGrad.addColorStop(0.5, `rgba(253, 224, 71, ${0.14 * masterAlpha})`);
        auraGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = auraGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, cardW * 1.55, 0, Math.PI * 2);
        ctx.fill();

        // Curva lemniscata (∞ / Figura-8) para a dança dos 2 ecos astrais gêmeos
        const orbitSpanX = cardW * 0.98;
        const orbitSpanY = cardH * 0.56;
        const dancePhase = progress * Math.PI * 2.55;
        // Convergência elegante de volta ao centro na reta final (0.72 -> 0.95)
        const converge = progress > 0.72 ? Math.min(1, (progress - 0.72) / 0.22) : 0;
        const radiusScale = (progress < 0.14 ? progress / 0.14 : 1) * (1 - converge * 0.92);

        const sampleInfinityPoint = (theta: number, scale: number) => ({
          x: cx + Math.cos(theta) * orbitSpanX * scale,
          y: cy + Math.sin(theta * 2) * orbitSpanY * scale,
        });

        // 1. Rastros Astrais Afilados (Fitas duplas em Turquesa e Ouro Celeste)
        const drawAstralRibbon = (phaseOffset: number, strokeCol: string, glowCol: string) => {
          const steps = 26;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.lineCap = 'round';
          for (let s = 0; s < steps - 1; s++) {
            const frac = s / (steps - 1);
            const tA = dancePhase + phaseOffset - frac * 1.45;
            const tB = dancePhase + phaseOffset - ((s + 1) / (steps - 1)) * 1.45;
            const pA = sampleInfinityPoint(tA, radiusScale);
            const pB = sampleInfinityPoint(tB, radiusScale);
            const segAlpha = (1 - frac) * masterAlpha * 0.85;
            ctx.globalAlpha = segAlpha;
            ctx.strokeStyle = s < 5 ? '#ffffff' : strokeCol;
            ctx.shadowColor = glowCol;
            ctx.shadowBlur = 16;
            ctx.lineWidth = Math.max(1.2, (1 - frac) * 11);
            ctx.beginPath();
            ctx.moveTo(pA.x, pA.y);
            ctx.lineTo(pB.x, pB.y);
            ctx.stroke();
          }
          ctx.restore();
        };

        drawAstralRibbon(0, '#2dd4bf', '#14b8a6');
        drawAstralRibbon(Math.PI, '#fde047', '#f59e0b');

        // 2. Silhuetas Translúcidas Gêmeas (Ecos Cinéticos da Carta em Movimento)
        const drawAstralCardEcho = (
          ex: number,
          ey: number,
          tilt: number,
          fillCol: string,
          strokeCol: string,
          echoAlpha: number
        ) => {
          const ew = cardW * 0.62;
          const eh = cardH * 0.62;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.translate(ex, ey);
          ctx.rotate(tilt);
          ctx.globalAlpha = echoAlpha * masterAlpha;

          const cardGrad = ctx.createLinearGradient(-ew / 2, -eh / 2, ew / 2, eh / 2);
          cardGrad.addColorStop(0, fillCol);
          cardGrad.addColorStop(0.5, 'rgba(255,255,255,0.22)');
          cardGrad.addColorStop(1, 'transparent');

          ctx.fillStyle = cardGrad;
          ctx.strokeStyle = strokeCol;
          ctx.lineWidth = 2.0;
          ctx.shadowColor = strokeCol;
          ctx.shadowBlur = 18;
          ctx.beginPath();
          ctx.roundRect(-ew / 2, -eh / 2, ew, eh, 10);
          ctx.fill();
          ctx.stroke();

          // Losango astral interno no centro do eco
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.moveTo(0, -11);
          ctx.lineTo(8, 0);
          ctx.lineTo(0, 11);
          ctx.lineTo(-8, 0);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        };

        const echo1 = sampleInfinityPoint(dancePhase, radiusScale);
        const echo2 = sampleInfinityPoint(dancePhase + Math.PI, radiusScale);
        const echoFade = 1 - converge * 0.65;
        drawAstralCardEcho(echo1.x, echo1.y, Math.sin(dancePhase) * 0.24, 'rgba(45, 212, 191, 0.36)', '#5eead4', 0.88 * echoFade);
        drawAstralCardEcho(echo2.x, echo2.y, -Math.sin(dancePhase) * 0.24, 'rgba(253, 224, 71, 0.34)', '#fef08a', 0.88 * echoFade);

        // 3. Pulsos Cinéticos de Tempo Duplo (Batida 1 em 0.26, Batida 2 em 0.56)
        const drawDoubleTempoPulse = (startP: number, ringCol: string, accentCol: string, rotBias: number) => {
          if (progress < startP || progress > startP + 0.36) return;
          const pt = (progress - startP) / 0.36;
          const easeP = 1 - Math.pow(1 - pt, 3);
          const fadeP = 1 - pt;

          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.translate(cx, cy);
          ctx.rotate(rotBias + easeP * 0.45);
          ctx.globalAlpha = fadeP * masterAlpha;

          // Anel geométrico de ressonância
          ctx.strokeStyle = ringCol;
          ctx.lineWidth = 4.2 * fadeP;
          ctx.shadowColor = accentCol;
          ctx.shadowBlur = 22;
          ctx.beginPath();
          ctx.ellipse(0, 0, 26 + easeP * 118, 16 + easeP * 64, 0, 0, Math.PI * 2);
          ctx.stroke();

          // Arcos finos de velocidade supersônica opostos
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.2 * fadeP;
          ctx.beginPath();
          ctx.arc(0, 0, 38 + easeP * 92, -0.55, 0.55);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, 0, 38 + easeP * 92, Math.PI - 0.55, Math.PI + 0.55);
          ctx.stroke();
          ctx.restore();
        };

        drawDoubleTempoPulse(0.24, '#5eead4', '#14b8a6', -0.45);
        drawDoubleTempoPulse(0.52, '#fef08a', '#f59e0b', 0.45);

        // 4. Linhas Finas de Velocidade & Motes Astrais
        for (let i = 0; i < 18; i++) {
          const p = particles[i];
          const phase = (progress * 2.2 + i * 0.14) % 1;
          const ly = cy + (p.yOffset * 0.85);
          const dir = i % 2 === 0 ? 1 : -1;
          const lx = cx + dir * (-110 + phase * 220);
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = Math.sin(phase * Math.PI) * masterAlpha * 0.55;
          ctx.strokeStyle = i % 3 === 0 ? '#fef08a' : '#67e8f9';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(lx, ly);
          ctx.lineTo(lx - dir * 32, ly);
          ctx.stroke();
          ctx.restore();
        }

        // 5. Brasão Cristalino "×2" na Convergência dos Ecos (0.58 -> 0.98)
        if (progress >= 0.54) {
          const crestT = Math.min(1, (progress - 0.54) / 0.18);
          const crestFade = progress > 0.86 ? Math.max(0, 1 - (progress - 0.86) / 0.14) : 1;
          const scaleC = 0.72 + (1 - Math.pow(1 - crestT, 3)) * 0.34;

          ctx.save();
          ctx.translate(cx, cy);
          ctx.scale(scaleC, scaleC);
          ctx.globalAlpha = crestT * crestFade * masterAlpha;

          // Anéis gêmeos precisos ao redor do emblema ×2
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.rotate(timeSec * 3.2);
          ctx.strokeStyle = '#5eead4';
          ctx.lineWidth = 2.2;
          ctx.shadowColor = '#14b8a6';
          ctx.shadowBlur = 18;
          ctx.beginPath();
          ctx.arc(0, 0, 38, 0, Math.PI * 1.45);
          ctx.stroke();
          ctx.rotate(-timeSec * 6.4);
          ctx.strokeStyle = '#fde047';
          ctx.beginPath();
          ctx.arc(0, 0, 31, Math.PI * 0.2, Math.PI * 1.65);
          ctx.stroke();
          ctx.restore();

          // Medalhão central escuro translúcido + texto ×2 reluzente
          ctx.fillStyle = 'rgba(6, 78, 59, 0.74)';
          ctx.strokeStyle = '#99f6e4';
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.arc(0, 0, 26, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.font = '900 24px system-ui, -apple-system, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.shadowColor = '#fde047';
          ctx.shadowBlur = 14;
          ctx.fillText('×2', 0, 1);
          ctx.restore();
        }

        drawCardHighlight(cx, cy, '#2dd4bf', masterAlpha * 0.92);
        drawFloatingBadge(
          cx,
          cy - cardH / 2 - 30,
          '⚡ DESTREZA · ATAQUE-DUPLO (2º GOLPE 60%)',
          '#2dd4bf',
          '#ccfbf1',
          masterAlpha
        );
        ctx.restore();
      }

      // ============================================================================
      // 7. VOTO DAS ESTRELAS (MODERNIZADO): Domo Celestial & Constelação Protetora
      //    (Preserva e eleva a variante Glacial exclusiva da Aurora!)
      // ============================================================================
      else if (vfx.skillType === 'n_voto_estrelas') {
        ctx.save();

        const isIce = Boolean(vfx.isAuroraIce);
        const sphereR = Math.max(92, Math.hypot(cardW, cardH) * 0.58);
        const popT = Math.min(1, progress / 0.24);
        const easePop = 1 - Math.pow(1 - popT, 3);
        const expandScale =
          progress < 0.24
            ? 0.25 + easePop * 0.80
            : 1.05 + Math.sin(timeSec * 4.5) * 0.025;
        const r = sphereR * expandScale;

        ctx.translate(targetX, targetY);
        ctx.globalAlpha = masterAlpha;

        // 1. Preenchimento Fresnel Volumétrico do Domo
        const sphereGrad = ctx.createRadialGradient(-r * 0.24, -r * 0.28, r * 0.06, 0, 0, r);
        if (isIce) {
          sphereGrad.addColorStop(0, 'rgba(240, 249, 255, 0.34)');
          sphereGrad.addColorStop(0.55, 'rgba(103, 232, 249, 0.18)');
          sphereGrad.addColorStop(0.84, 'rgba(56, 189, 248, 0.44)');
          sphereGrad.addColorStop(1, 'rgba(224, 242, 254, 0.96)');
        } else {
          sphereGrad.addColorStop(0, 'rgba(224, 242, 254, 0.22)');
          sphereGrad.addColorStop(0.52, 'rgba(56, 189, 248, 0.16)');
          sphereGrad.addColorStop(0.82, 'rgba(99, 102, 241, 0.42)');
          sphereGrad.addColorStop(1, 'rgba(125, 211, 252, 0.94)');
        }

        ctx.fillStyle = sphereGrad;
        ctx.strokeStyle = isIce ? '#f0f9ff' : '#bae6fd';
        ctx.lineWidth = 3.2;
        ctx.shadowColor = isIce ? '#67e8f9' : '#38bdf8';
        ctx.shadowBlur = 32;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // 2. Malha Hexagonal de Energia Sutil Recortada ao Domo
        ctx.save();
        ctx.beginPath();
        ctx.arc(0, 0, r - 2, 0, Math.PI * 2);
        ctx.clip();
        ctx.strokeStyle = isIce ? 'rgba(224, 242, 254, 0.24)' : 'rgba(186, 230, 253, 0.20)';
        ctx.lineWidth = 1.0;
        const hexR = 24;
        const hexH = hexR * Math.sqrt(3);
        for (let row = -5; row <= 5; row++) {
          for (let col = -5; col <= 5; col++) {
            const hx = col * hexR * 1.5;
            const hy = row * hexH + (col % 2 !== 0 ? hexH / 2 : 0);
            if (Math.hypot(hx, hy) > r + hexR) continue;
            ctx.beginPath();
            for (let side = 0; side <= 6; side++) {
              const a = (side * Math.PI) / 3;
              const px = hx + Math.cos(a) * hexR;
              const py = hy + Math.sin(a) * hexR;
              if (side === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();
          }
        }
        // Arco especular de vidro cristalino no quadrante superior esquerdo
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
        ctx.lineWidth = 4.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.84, Math.PI * 1.08, Math.PI * 1.42);
        ctx.stroke();
        ctx.restore();

        // 3. Anéis Orbitais 3D Inclinados com Nódulos Cometa
        for (let m = 0; m < 3; m++) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.rotate(timeSec * (m === 1 ? -1.2 : 1.35) + (m * Math.PI) / 3);
          ctx.strokeStyle = isIce
            ? m === 0
              ? '#ffffff'
              : '#67e8f9'
            : m === 0
            ? '#fde68a'
            : '#7dd3fc';
          ctx.lineWidth = m === 0 ? 2.2 : 1.5;
          ctx.globalAlpha = masterAlpha * 0.78;
          ctx.beginPath();
          ctx.ellipse(0, 0, r * 1.02, r * 0.34, 0, 0, Math.PI * 2);
          ctx.stroke();

          // Nódulo luminoso orbitando o meridiano
          const na = timeSec * (3.6 + m) + m * 2.1;
          const nx = Math.cos(na) * r * 1.02;
          const ny = Math.sin(na) * r * 0.34;
          drawFourPointStar(nx, ny, 7.5, '#ffffff', timeSec * 5);
          ctx.restore();
        }

        // 4. Detalhes de GELO Cristalinos exclusivos quando Aurora (isIce)
        if (isIce) {
          for (let c = 0; c < 8; c++) {
            const ang = (c * Math.PI) / 4 + timeSec * 0.7;
            const px = Math.cos(ang) * r;
            const py = Math.sin(ang) * r;
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(ang + Math.PI / 2);
            ctx.fillStyle = c % 2 === 0 ? 'rgba(240, 249, 255, 0.94)' : 'rgba(103, 232, 249, 0.88)';
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.4;
            ctx.shadowColor = '#22d3ee';
            ctx.shadowBlur = 12;
            ctx.beginPath();
            ctx.moveTo(0, -22);
            ctx.lineTo(9.5, 0);
            ctx.lineTo(0, 12);
            ctx.lineTo(-9.5, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }
          ctx.strokeStyle = 'rgba(224, 242, 254, 0.68)';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          for (let h = 0; h <= 6; h++) {
            const ha = (h * Math.PI) / 3 + timeSec * 0.4;
            const hx = Math.cos(ha) * (r * 0.66);
            const hy = Math.sin(ha) * (r * 0.66);
            if (h === 0) ctx.moveTo(hx, hy);
            else ctx.lineTo(hx, hy);
          }
          ctx.stroke();
        }

        // 5. Constelação Viva & Estrelas Ligadas por Linhas Celestiais
        const starPoints: { x: number; y: number }[] = [];
        for (let s = 0; s < 14; s++) {
          const theta = timeSec * (1.6 + (s % 3) * 0.45) + (s * Math.PI * 2) / 14;
          const phi = Math.sin(timeSec * 1.9 + s) * 0.74;
          const sx = Math.cos(theta) * Math.cos(phi) * (r * 0.88);
          const sy = Math.sin(phi) * (r * 0.88);
          starPoints.push({ x: sx, y: sy });

          drawFourPointStar(
            sx,
            sy,
            7.5 + (s % 3) * 2.8,
            isIce
              ? s % 2 === 0
                ? '#ffffff'
                : '#67e8f9'
              : s % 3 === 0
              ? '#fef08a'
              : s % 2 === 0
              ? '#ffffff'
              : '#7dd3fc',
            timeSec * 3.2 + s
          );
        }

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = isIce ? 'rgba(224, 242, 254, 0.56)' : 'rgba(186, 230, 253, 0.50)';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        for (let i = 0; i < starPoints.length; i++) {
          const next = starPoints[(i + 1) % starPoints.length];
          ctx.moveTo(starPoints[i].x, starPoints[i].y);
          ctx.lineTo(next.x, next.y);
        }
        ctx.stroke();
        ctx.restore();

        ctx.restore();

        drawFloatingBadge(
          targetX,
          targetY - r - 22,
          isIce ? '❄️🛡️ BARREIRA GLACIAL (AURORA)' : '🛡️✨ BARREIRA CELESTIAL',
          isIce ? '#67e8f9' : '#38bdf8',
          '#e0f2fe',
          masterAlpha
        );
      }

      // ============================================================================
      // 8. VOTO DO SILÊNCIO (Tier 3 Modernizado): Selo do Eclipse Arcano & Onda de Supressão
      // ============================================================================
      else if (vfx.skillType === 'g_voto_silencio') {
        ctx.save();

        const reduceMotion =
          typeof window !== 'undefined' &&
          window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        const slamT = Math.min(1, progress / 0.24);
        const slamEase = 1 - Math.pow(1 - slamT, 3);
        const impactShake =
          !reduceMotion && progress >= 0.22 && progress <= 0.34
            ? Math.sin(timeSec * 82) * 5.5 * (1 - (progress - 0.22) / 0.12)
            : 0;
        const cx = width / 2 + impactShake;
        const cy = height * 0.50 + impactShake * 0.45;
        const maxSealR = Math.min(width, height) * 0.30;
        const sealScale =
          slamT < 1
            ? 1.95 - 0.95 * slamEase
            : 1.0 + Math.sin(timeSec * 5.2) * 0.016;
        const r = maxSealR * sealScale;

        // Véu atmosférico de Eclipse Arcano sobre o campo
        const veilGrad = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, Math.max(width, height) * 0.78);
        veilGrad.addColorStop(0, `rgba(24, 6, 48, ${0.62 * masterAlpha})`);
        veilGrad.addColorStop(0.5, `rgba(59, 7, 100, ${0.34 * masterAlpha})`);
        veilGrad.addColorStop(1, `rgba(9, 4, 20, ${0.22 * masterAlpha})`);
        ctx.fillStyle = veilGrad;
        ctx.fillRect(0, 0, width, height);

        // Ondas duplas de supressão varrendo as fileiras aliada e inimiga (progress >= 0.22)
        if (progress >= 0.22) {
          const wave1 = Math.min(1, (progress - 0.22) / 0.58);
          const wave2 = Math.max(0, Math.min(1, (progress - 0.31) / 0.54));

          // Faixas horizontais de supressão varrendo as duas fileiras da mesa
          const rowYs = [height * 0.30, height * 0.67];
          rowYs.forEach((ry) => {
            const sweepW = width * 0.48 * (1 - Math.pow(1 - wave1, 2));
            const rowGrad = ctx.createLinearGradient(cx - sweepW, ry, cx + sweepW, ry);
            rowGrad.addColorStop(0, 'transparent');
            rowGrad.addColorStop(0.25, `rgba(192, 38, 211, ${0.28 * (1 - wave1) * masterAlpha})`);
            rowGrad.addColorStop(0.5, `rgba(245, 208, 254, ${0.52 * (1 - wave1) * masterAlpha})`);
            rowGrad.addColorStop(0.75, `rgba(192, 38, 211, ${0.28 * (1 - wave1) * masterAlpha})`);
            rowGrad.addColorStop(1, 'transparent');
            ctx.fillStyle = rowGrad;
            ctx.fillRect(cx - sweepW, ry - 48, sweepW * 2, 96);
          });

          // Anel de choque primário (fúcsia-violeta) e secundário (prata-dourado)
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = (1 - wave1) * masterAlpha * 0.92;
          ctx.strokeStyle = '#e879f9';
          ctx.lineWidth = 10 * (1 - wave1 * 0.72);
          ctx.shadowColor = '#d946ef';
          ctx.shadowBlur = 32;
          ctx.beginPath();
          ctx.arc(cx, cy, r * 0.85 + wave1 * Math.max(width, height) * 0.42, 0, Math.PI * 2);
          ctx.stroke();

          if (wave2 > 0) {
            ctx.globalAlpha = (1 - wave2) * masterAlpha * 0.78;
            ctx.strokeStyle = '#fde68a';
            ctx.lineWidth = 4.5 * (1 - wave2 * 0.7);
            ctx.shadowColor = '#f0abfc';
            ctx.shadowBlur = 22;
            ctx.beginPath();
            ctx.arc(cx, cy, r * 0.72 + wave2 * Math.max(width, height) * 0.34, 0, Math.PI * 2);
            ctx.stroke();
          }

          // Estilhaços de glifos de condição suspensos se fragmentando radialmente
          for (let g = 0; g < 18; g++) {
            const p = particles[g];
            const dist = r * 0.65 + wave1 * (140 + p.dist * 1.45);
            const gx = cx + Math.cos(p.angle + wave1 * 0.35) * dist;
            const gy = cy + Math.sin(p.angle + wave1 * 0.35) * dist * 0.78;
            const gAlpha = (1 - wave1) * masterAlpha * 0.88;
            if (gAlpha <= 0.02) continue;
            ctx.save();
            ctx.translate(gx, gy);
            ctx.rotate(p.phase + timeSec * (g % 2 === 0 ? 4.5 : -4.5));
            ctx.globalAlpha = gAlpha;
            ctx.strokeStyle = g % 3 === 0 ? '#fde047' : g % 2 === 0 ? '#f0abfc' : '#c084fc';
            ctx.fillStyle = 'rgba(30, 10, 56, 0.72)';
            ctx.lineWidth = 1.6;
            const sz = 6 + (g % 4) * 2.2;
            ctx.beginPath();
            ctx.moveTo(0, -sz);
            ctx.lineTo(sz * 0.72, 0);
            ctx.lineTo(0, sz);
            ctx.lineTo(-sz * 0.72, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }
          ctx.restore();
        }

        // Corpo do Selo do Eclipse Arcano
        ctx.save();
        ctx.translate(cx, cy);
        ctx.globalAlpha = masterAlpha;

        // Núcleo obsidiana-violeta translúcido
        const bgGrad = ctx.createRadialGradient(0, 0, r * 0.08, 0, 0, r * 1.18);
        bgGrad.addColorStop(0, 'rgba(15, 5, 32, 0.90)');
        bgGrad.addColorStop(0.52, 'rgba(59, 7, 100, 0.72)');
        bgGrad.addColorStop(0.84, 'rgba(134, 25, 143, 0.34)');
        bgGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = bgGrad;
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.18, 0, Math.PI * 2);
        ctx.fill();

        // Anéis concêntricos de precisão e marcações de bússola arcana
        ctx.strokeStyle = '#f0abfc';
        ctx.lineWidth = 4.2;
        ctx.shadowColor = '#d946ef';
        ctx.shadowBlur = 28;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2.4;
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.83, 0, Math.PI * 2);
        ctx.stroke();

        ctx.save();
        ctx.rotate(timeSec * 0.4);
        ctx.strokeStyle = 'rgba(245, 208, 254, 0.65)';
        ctx.lineWidth = 1.6;
        for (let t = 0; t < 36; t++) {
          const ang = (t * Math.PI * 2) / 36;
          const innerR = t % 3 === 0 ? r * 0.96 : r * 1.01;
          const outerR = t % 3 === 0 ? r * 1.09 : r * 1.06;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * innerR, Math.sin(ang) * innerR);
          ctx.lineTo(Math.cos(ang) * outerR, Math.sin(ang) * outerR);
          ctx.stroke();
        }
        ctx.restore();

        // Octagrama contra-rotativo de selamento
        for (let sq = 0; sq < 2; sq++) {
          ctx.save();
          ctx.rotate((sq === 0 ? 1 : -1) * timeSec * 0.72 + (sq * Math.PI) / 4);
          ctx.strokeStyle = sq === 0 ? '#e879f9' : '#fde047';
          ctx.lineWidth = 2.6;
          ctx.shadowColor = sq === 0 ? '#d946ef' : '#fbbf24';
          ctx.shadowBlur = 18;
          const side = r * 1.12;
          ctx.strokeRect(-side / 2, -side / 2, side, side);
          ctx.restore();
        }

        // Runas Elder Futhark girando no anel perimetral
        const runes = ['ᚠ', 'ᚢ', 'ᚦ', 'ᚨ', 'ᚱ', 'ᚲ', 'ᚷ', 'ᚹ', 'ᚺ', 'ᚾ', 'ᛁ', 'ᛃ'];
        ctx.save();
        ctx.rotate(-timeSec * 0.62);
        ctx.font = '900 18px Cinzel, serif';
        ctx.fillStyle = '#fae8ff';
        ctx.shadowColor = '#e879f9';
        ctx.shadowBlur = 14;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (let i = 0; i < runes.length; i++) {
          const a = (i * Math.PI * 2) / runes.length;
          ctx.fillText(runes[i], Math.cos(a) * (r * 0.915), Math.sin(a) * (r * 0.915));
        }
        ctx.restore();

        // Olho do Eclipse Central + Emblema de Selamento Rúnico
        const eyeR = r * 0.34;
        const eyeGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, eyeR);
        eyeGrad.addColorStop(0, '#090416');
        eyeGrad.addColorStop(0.76, '#1e0b36');
        eyeGrad.addColorStop(1, '#e879f9');
        ctx.fillStyle = eyeGrad;
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 3;
        ctx.shadowColor = '#f0abfc';
        ctx.shadowBlur = 24;
        ctx.beginPath();
        ctx.arc(0, 0, eyeR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Lâmina diagonal luminosa de silenciamento + X rúnico travando o selo
        const slashReveal = Math.min(1, Math.max(0, (progress - 0.14) / 0.18));
        if (slashReveal > 0) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 7.5;
          ctx.lineCap = 'round';
          ctx.shadowColor = '#f0abfc';
          ctx.shadowBlur = 28;
          const xSpan = r * 0.45 * slashReveal;
          ctx.beginPath();
          ctx.moveTo(-xSpan, -xSpan);
          ctx.lineTo(xSpan, xSpan);
          ctx.moveTo(xSpan, -xSpan);
          ctx.lineTo(-xSpan, xSpan);
          ctx.stroke();

          drawFourPointStar(0, 0, r * 0.24 * slashReveal, '#fef08a', timeSec * 2.5);
          ctx.restore();
        }

        ctx.restore();

        drawFloatingBadge(
          cx,
          cy + maxSealR + 30,
          '🔇 SILÊNCIO · PODER ZERADO E CONDIÇÕES SUSPENSAS',
          '#e879f9',
          '#fae8ff',
          masterAlpha
        );
        ctx.restore();
      }

      // ============================================================================
      // 9. SABEDORIA CÓSMICA (Tier 3 Modernizado): Astrolábio Celestial & Égide Estelar
      // ============================================================================
      else if (vfx.skillType === 'g_sabedoria_cosmica') {
        ctx.save();

        const mandalaR = Math.max(106, cardW * 0.96);
        const lockT = Math.min(1, Math.max(0, (progress - 0.24) / 0.34));
        const lockEase = 1 - Math.pow(1 - lockT, 3);

        // Véu Nebuloso Índigo-Dourado atrás da carta alvo
        ctx.save();
        ctx.translate(targetX, targetY);
        ctx.globalAlpha = masterAlpha;

        const nebulaGrad = ctx.createRadialGradient(0, 0, 10, 0, 0, mandalaR * 1.65);
        nebulaGrad.addColorStop(0, 'rgba(254, 240, 138, 0.52)');
        nebulaGrad.addColorStop(0.38, 'rgba(99, 102, 241, 0.45)');
        nebulaGrad.addColorStop(0.72, 'rgba(30, 27, 75, 0.38)');
        nebulaGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = nebulaGrad;
        ctx.beginPath();
        ctx.arc(0, 0, mandalaR * 1.65, 0, Math.PI * 2);
        ctx.fill();

        // 3 Anéis Armilares de Astrolábio 3D inclinados com pérolas estelares orbitando
        const armillaryConfigs = [
          { tilt: -0.45, scaleY: 0.40, speed: 1.45, rad: mandalaR * 1.18, color: '#fde047' },
          { tilt: 0.58, scaleY: 0.36, speed: -1.75, rad: mandalaR * 1.05, color: '#a5b4fc' },
          { tilt: 1.52, scaleY: 0.32, speed: 1.25, rad: mandalaR * 0.94, color: '#7dd3fc' },
        ];
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        armillaryConfigs.forEach((cfg, idx) => {
          ctx.save();
          ctx.rotate(cfg.tilt + timeSec * 0.22 * (idx % 2 === 0 ? 1 : -1));
          ctx.scale(1, cfg.scaleY);
          ctx.strokeStyle = cfg.color;
          ctx.lineWidth = 2.4;
          ctx.shadowColor = cfg.color;
          ctx.shadowBlur = 18;
          ctx.beginPath();
          ctx.arc(0, 0, cfg.rad, 0, Math.PI * 2);
          ctx.stroke();

          // Marcações zodiacais ao redor do anel do astrolábio
          ctx.lineWidth = 1.4;
          for (let tk = 0; tk < 12; tk++) {
            const ta = (tk * Math.PI * 2) / 12 + timeSec * cfg.speed * 0.35;
            ctx.beginPath();
            ctx.moveTo(Math.cos(ta) * (cfg.rad - 6), Math.sin(ta) * (cfg.rad - 6));
            ctx.lineTo(Math.cos(ta) * (cfg.rad + 6), Math.sin(ta) * (cfg.rad + 6));
            ctx.stroke();
          }

          // Pérola estelar percorrendo a órbita do astrolábio
          const orbAng = timeSec * cfg.speed + idx * 2.1;
          const ox = Math.cos(orbAng) * cfg.rad;
          const oy = Math.sin(orbAng) * cfg.rad;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(ox, oy, 5.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });

        // Geometria Sagrada Estelar (Hexagrama duplo contra-rotativo)
        for (let ring = 0; ring < 2; ring++) {
          ctx.save();
          ctx.rotate(timeSec * (ring === 0 ? 0.95 : -1.15) + (ring * Math.PI) / 6);
          const rad = mandalaR * (ring === 0 ? 0.92 : 0.74);
          ctx.strokeStyle = ring === 0 ? '#fde047' : '#c7d2fe';
          ctx.lineWidth = 2.1;
          ctx.shadowColor = ring === 0 ? '#fbbf24' : '#818cf8';
          ctx.shadowBlur = 20;
          ctx.beginPath();
          for (let p = 0; p < 6; p++) {
            const a = (p * Math.PI) / 3;
            const px = Math.cos(a) * rad;
            const py = Math.sin(a) * rad;
            if (p === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.stroke();
          ctx.restore();
        }

        // Constelação de 6 nós estelares fechando na Égide Prismática Hexagonal
        const aegisRad = mandalaR * (1.16 - 0.34 * lockEase);
        const nodes: Array<[number, number]> = [];
        for (let n = 0; n < 6; n++) {
          const a = -Math.PI / 2 + (n * Math.PI) / 3;
          nodes.push([Math.cos(a) * aegisRad, Math.sin(a) * aegisRad]);
        }
        ctx.strokeStyle = `rgba(224, 231, 255, ${0.45 + lockEase * 0.5})`;
        ctx.lineWidth = 2.6;
        ctx.shadowColor = '#a5b4fc';
        ctx.shadowBlur = 24;
        ctx.beginPath();
        nodes.forEach(([nx, ny], i) => {
          if (i === 0) ctx.moveTo(nx, ny);
          else ctx.lineTo(nx, ny);
        });
        ctx.closePath();
        ctx.stroke();

        // Preenchimento cristalino translúcido da Égide ao travar
        if (lockEase > 0.1) {
          const aegisFill = ctx.createLinearGradient(-aegisRad, -aegisRad, aegisRad, aegisRad);
          aegisFill.addColorStop(0, `rgba(129, 140, 248, ${0.16 * lockEase})`);
          aegisFill.addColorStop(0.5, `rgba(254, 240, 138, ${0.22 * lockEase})`);
          aegisFill.addColorStop(1, `rgba(56, 189, 248, ${0.16 * lockEase})`);
          ctx.fillStyle = aegisFill;
          ctx.fill();
        }

        nodes.forEach(([nx, ny], idx) => {
          drawFourPointStar(nx, ny, 9 + Math.sin(timeSec * 8 + idx) * 2.5, '#fef9c3', timeSec * 2 + idx);
        });

        // Poeira estelar ascendente
        for (let sp = 0; sp < 16; sp++) {
          const p = particles[sp];
          const rise = ((timeSec * 0.75 + p.phase) % 1);
          const sx = Math.cos(p.angle) * (cardW * 0.72) * (0.4 + rise * 0.7);
          const sy = cardH * 0.65 - rise * (cardH * 1.45);
          ctx.globalAlpha = Math.sin(rise * Math.PI) * masterAlpha * 0.85;
          drawFourPointStar(sx, sy, 4 + (sp % 3) * 1.6, sp % 2 === 0 ? '#fde047' : '#e0e7ff', timeSec * 4 + sp);
        }
        ctx.restore();

        // Contorno Dourado-Prismático de Imunidade selando a carta com varredura especular
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 3.8;
        ctx.shadowColor = '#fbbf24';
        ctx.shadowBlur = 28;
        ctx.beginPath();
        ctx.roundRect(-cardW / 2 - 7, -cardH / 2 - 7, cardW + 14, cardH + 14, 14);
        ctx.stroke();

        // Brilho especular diagonal correndo pelo escudo da carta
        const sheenT = (progress * 1.65) % 1;
        const sheenX = -cardW + sheenT * (cardW * 2.2);
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(-cardW / 2 - 5, -cardH / 2 - 5, cardW + 10, cardH + 10, 12);
        ctx.clip();
        const sheenGrad = ctx.createLinearGradient(sheenX - 24, -cardH / 2, sheenX + 24, cardH / 2);
        sheenGrad.addColorStop(0, 'transparent');
        sheenGrad.addColorStop(0.5, `rgba(254, 249, 195, ${0.42 * masterAlpha})`);
        sheenGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = sheenGrad;
        ctx.fillRect(-cardW / 2 - 10, -cardH / 2 - 10, cardW + 20, cardH + 20);
        ctx.restore();

        ctx.restore();

        drawFloatingBadge(
          targetX,
          targetY - cardH / 2 - 34,
          '🌟 IMUNIDADE CÓSMICA · 2 RODADAS',
          '#fde047',
          '#fef9c3',
          masterAlpha
        );
        ctx.restore();
      }

      // ============================================================================
      // 10. CHAMADO DA VITÓRIA (Tier 3 Modernizado): Trombeta Imperial & Tríade de Portais Solares
      // ============================================================================
      else if (vfx.skillType === 'm_chamado_vitoria') {
        ctx.save();
        const rowY = vfx.targetSide === 'opponent' ? height * 0.30 : height * 0.65;
        const spacing = Math.min(220, Math.max(125, width * 0.22));
        const portalXOffsets = [-spacing, 0, spacing];

        // Onda de Fanfarra Imperial rasgando horizontalmente a fileira aliada
        const fanfareT = Math.min(1, progress / 0.42);
        const fanfareEase = 1 - Math.pow(1 - fanfareT, 3);
        const halfBanner = width * 0.46 * fanfareEase;
        const bannerGrad = ctx.createLinearGradient(width / 2 - halfBanner, rowY, width / 2 + halfBanner, rowY);
        bannerGrad.addColorStop(0, 'transparent');
        bannerGrad.addColorStop(0.25, `rgba(245, 158, 11, ${0.34 * masterAlpha})`);
        bannerGrad.addColorStop(0.5, `rgba(254, 249, 195, ${0.56 * masterAlpha})`);
        bannerGrad.addColorStop(0.75, `rgba(245, 158, 11, ${0.34 * masterAlpha})`);
        bannerGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = bannerGrad;
        ctx.fillRect(width / 2 - halfBanner, rowY - 92, halfBanner * 2, 184);

        // Raios solares imperiais irradiando do centro da convocação
        ctx.save();
        ctx.translate(width / 2, rowY - 12);
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = masterAlpha * 0.36;
        for (let ray = 0; ray < 10; ray++) {
          const ang = (ray * Math.PI * 2) / 10 + timeSec * 0.32;
          const rayGrad = ctx.createLinearGradient(0, 0, Math.cos(ang) * 310, Math.sin(ang) * 190);
          rayGrad.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
          rayGrad.addColorStop(1, 'transparent');
          ctx.fillStyle = rayGrad;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(ang - 0.08) * 310, Math.sin(ang - 0.08) * 190);
          ctx.lineTo(Math.cos(ang + 0.08) * 310, Math.sin(ang + 0.08) * 190);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        // Anel de eco da Trombeta Imperial no centro
        if (progress < 0.55) {
          const hornT = progress / 0.55;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = (1 - hornT) * masterAlpha * 0.85;
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 6 * (1 - hornT * 0.65);
          ctx.shadowColor = '#f59e0b';
          ctx.shadowBlur = 26;
          ctx.beginPath();
          ctx.ellipse(width / 2, rowY, 38 + hornT * (spacing * 1.65), 18 + hornT * 96, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Tríade escalonada de Portais Solares Triunfais
        portalXOffsets.forEach((offsetX, idx) => {
          const px = width / 2 + offsetX;
          const py = rowY;
          const portalDelay = idx === 1 ? 0.04 : 0.14;
          const localP = Math.max(0, Math.min(1, (progress - portalDelay) / (1 - portalDelay)));
          if (localP <= 0) return;

          const beamGrow = 1 - Math.pow(1 - Math.min(1, localP * 2.2), 3);
          const beamH = beamGrow * 340;
          const beamW = idx === 1 ? 116 : 98;

          // Pilar Solar ascendente com núcleo branco-dourado
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const beamGrad = ctx.createLinearGradient(px - beamW / 2, py, px + beamW / 2, py);
          beamGrad.addColorStop(0, 'transparent');
          beamGrad.addColorStop(0.24, `rgba(245, 158, 11, ${0.46 * masterAlpha})`);
          beamGrad.addColorStop(0.5, `rgba(255, 251, 235, ${0.95 * masterAlpha})`);
          beamGrad.addColorStop(0.76, `rgba(245, 158, 11, ${0.46 * masterAlpha})`);
          beamGrad.addColorStop(1, 'transparent');
          ctx.fillStyle = beamGrad;
          ctx.fillRect(px - beamW / 2, py - beamH + 46, beamW, beamH);

          // Fitas helicoidais duplas de luz subindo ao redor de cada pilar
          for (let strand = 0; strand < 2; strand++) {
            ctx.beginPath();
            for (let k = 0; k <= 20; k++) {
              const kf = k / 20;
              const yPos = py + 46 - kf * beamH * 0.92;
              const phase = kf * Math.PI * 3.4 - timeSec * 7.2 + strand * Math.PI + idx;
              const xPos = px + Math.cos(phase) * (beamW * 0.42 * (1 - kf * 0.25));
              if (k === 0) ctx.moveTo(xPos, yPos);
              else ctx.lineTo(xPos, yPos);
            }
            ctx.strokeStyle = strand === 0 ? '#fef08a' : '#fbbf24';
            ctx.lineWidth = 2.6;
            ctx.shadowColor = '#f59e0b';
            ctx.shadowBlur = 14;
            ctx.globalAlpha = masterAlpha * 0.85;
            ctx.stroke();
          }
          ctx.restore();

          // Selo Heráldico Contra-Rotativo na base do portal
          ctx.save();
          ctx.translate(px, py + 48);
          ctx.globalAlpha = masterAlpha;
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 3.2;
          ctx.shadowColor = '#f59e0b';
          ctx.shadowBlur = 24;
          ctx.beginPath();
          ctx.ellipse(0, 0, 74 * beamGrow, 24 * beamGrow, 0, 0, Math.PI * 2);
          ctx.stroke();

          ctx.setLineDash([8, 6]);
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(0, 0, 52 * beamGrow, 17 * beamGrow, 0, timeSec * 2.2, timeSec * 2.2 + Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();

          // Silhueta Dourada de Unidade emergindo do Portal Solar
          const riseEase = 1 - Math.pow(1 - Math.min(1, localP * 1.75), 3);
          const riseY = py + (1 - riseEase) * 68;
          ctx.save();
          ctx.globalAlpha = masterAlpha * Math.min(1, localP * 2.4);
          const cardGlowGrad = ctx.createLinearGradient(px - 48, riseY - 68, px + 48, riseY + 68);
          cardGlowGrad.addColorStop(0, 'rgba(254, 249, 195, 0.35)');
          cardGlowGrad.addColorStop(0.5, 'rgba(245, 158, 11, 0.22)');
          cardGlowGrad.addColorStop(1, 'rgba(254, 240, 138, 0.35)');
          ctx.fillStyle = cardGlowGrad;
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 3.2;
          ctx.shadowColor = '#fbbf24';
          ctx.shadowBlur = 26;
          ctx.beginPath();
          ctx.roundRect(px - 46, riseY - 64, 92, 128, 11);
          ctx.fill();
          ctx.stroke();
          drawFourPointStar(px, riseY, 26, '#ffffff', timeSec * 4.5 + idx);
          ctx.restore();

          // Brasas estelares douradas ascendendo do portal
          for (let em = 0; em < 6; em++) {
            const p = particles[(idx * 7 + em) % particles.length];
            const rise = (timeSec * 0.9 + p.phase) % 1;
            const ex = px + Math.sin(rise * 5 + p.angle) * 44;
            const ey = py + 44 - rise * 235;
            ctx.save();
            ctx.globalAlpha = Math.sin(rise * Math.PI) * masterAlpha * 0.9;
            drawFourPointStar(ex, ey, 4.5 + (em % 3) * 1.8, em % 2 === 0 ? '#fef9c3' : '#fbbf24', timeSec * 5 + em);
            ctx.restore();
          }
        });

        // Coroa / Brasão Imperial Triunfal acima do portal central
        if (progress >= 0.20) {
          const crownT = Math.min(1, (progress - 0.20) / 0.25);
          const crownY = rowY - 126 - (1 - crownT) * 18;
          ctx.save();
          ctx.translate(width / 2, crownY);
          ctx.scale(0.85 + 0.15 * crownT, 0.85 + 0.15 * crownT);
          ctx.globalAlpha = masterAlpha * crownT;
          ctx.fillStyle = '#fef08a';
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 2.4;
          ctx.shadowColor = '#fbbf24';
          ctx.shadowBlur = 24;
          ctx.beginPath();
          ctx.moveTo(-26, 12);
          ctx.lineTo(-30, -8);
          ctx.lineTo(-12, 2);
          ctx.lineTo(0, -18);
          ctx.lineTo(12, 2);
          ctx.lineTo(30, -8);
          ctx.lineTo(26, 12);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        drawFloatingBadge(
          width / 2,
          rowY - 166,
          '📯✨ CHAMADO DA VITÓRIA · 3 UNIDADES CONVOCADAS',
          '#fbbf24',
          '#fef08a',
          masterAlpha
        );
        ctx.restore();
      }

      // ============================================================================
      // 11. FOME INSACIÁVEL (Tier 3 Modernizado): Vórtice Sanguíneo & Pacto Carmesim
      // ============================================================================
      else if (vfx.skillType === 'm_fome_insaciavel') {
        ctx.save();

        // Poça de Eclipse Rubi-Obsidiana pulsante sob a unidade alvo
        const heartbeat1 = Math.max(0, 1 - Math.abs(progress - 0.34) / 0.11);
        const heartbeat2 = Math.max(0, 1 - Math.abs(progress - 0.56) / 0.12);
        const heartPulse = 1 + heartbeat1 * 0.12 + heartbeat2 * 0.16;

        const bloodAura = ctx.createRadialGradient(
          targetX,
          targetY,
          8,
          targetX,
          targetY,
          cardW * 1.72 * heartPulse
        );
        bloodAura.addColorStop(0, `rgba(225, 29, 72, ${0.78 * masterAlpha})`);
        bloodAura.addColorStop(0.45, `rgba(136, 19, 55, ${0.56 * masterAlpha})`);
        bloodAura.addColorStop(0.78, `rgba(38, 6, 18, ${0.38 * masterAlpha})`);
        bloodAura.addColorStop(1, 'transparent');
        ctx.fillStyle = bloodAura;
        ctx.beginPath();
        ctx.arc(targetX, targetY, cardW * 1.72 * heartPulse, 0, Math.PI * 2);
        ctx.fill();

        // Ondas de choque rítmicas de duplo batimento cardíaco ("lub-dub")
        [0.30, 0.52].forEach((beatStart, idx) => {
          if (progress >= beatStart && progress <= beatStart + 0.34) {
            const bt = (progress - beatStart) / 0.34;
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = (1 - bt) * masterAlpha * (idx === 1 ? 0.92 : 0.78);
            ctx.strokeStyle = idx === 1 ? '#fda4af' : '#f43f5e';
            ctx.lineWidth = (idx === 1 ? 6.5 : 4.5) * (1 - bt * 0.65);
            ctx.shadowColor = '#e11d48';
            ctx.shadowBlur = 26;
            ctx.beginPath();
            ctx.arc(targetX, targetY, 24 + bt * (cardW * (idx === 1 ? 1.55 : 1.28)), 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
        });

        // 10 Tentáculos Arteriais Sanguíneos em Espiral Logarítmica convergindo ao núcleo
        const streamCount = 10;
        for (let s = 0; s < streamCount; s++) {
          const baseAng = (Math.PI * 2 * s) / streamCount + timeSec * 2.15;
          const absorbT = (timeSec * 1.38 + s * 0.1) % 1;
          const headDist = (1 - absorbT) * 245;
          const bx = targetX + Math.cos(baseAng) * headDist;
          const by = targetY + Math.sin(baseAng) * headDist;

          // Rastro arterial afilado e fluido
          ctx.beginPath();
          for (let k = 0; k <= 16; k++) {
            const kf = k / 16;
            const kDist = headDist + kf * 78;
            const kAng = baseAng - kf * 0.56 + Math.sin(timeSec * 11 + k + s) * 0.045;
            const kx = targetX + Math.cos(kAng) * kDist;
            const ky = targetY + Math.sin(kAng) * kDist;
            if (k === 0) ctx.moveTo(kx, ky);
            else ctx.lineTo(kx, ky);
          }
          ctx.strokeStyle = s % 3 === 0 ? '#fb7185' : s % 2 === 0 ? '#e11d48' : '#9f1239';
          ctx.lineWidth = (1 - absorbT * 0.45) * 8.5;
          ctx.lineCap = 'round';
          ctx.shadowColor = '#e11d48';
          ctx.shadowBlur = 20;
          ctx.globalAlpha = masterAlpha * 0.9;
          ctx.stroke();

          // Glóbulo líquido carmesim com brilho especular branco-rosa
          ctx.save();
          ctx.translate(bx, by);
          ctx.rotate(baseAng + Math.PI / 2);
          ctx.fillStyle = '#e11d48';
          ctx.shadowColor = '#fb7185';
          ctx.shadowBlur = 18;
          ctx.beginPath();
          ctx.moveTo(0, -13);
          ctx.quadraticCurveTo(9.5, 2, 0, 11);
          ctx.quadraticCurveTo(-9.5, 2, 0, -13);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = '#ffe4e6';
          ctx.beginPath();
          ctx.ellipse(-2.5, -2.5, 2.2, 4.5, -0.25, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Brasão Presas do Pacto Carmesim brilhando no centro da carta durante o surto
        if (progress >= 0.22 && progress <= 0.88) {
          const crestFade = Math.sin(((progress - 0.22) / 0.66) * Math.PI);
          ctx.save();
          ctx.translate(targetX, targetY);
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = crestFade * masterAlpha * 0.88;

          // Anel rúnico carmesim girando
          ctx.save();
          ctx.rotate(-timeSec * 2.2);
          ctx.setLineDash([10, 7]);
          ctx.strokeStyle = '#fda4af';
          ctx.lineWidth = 2.4;
          ctx.shadowColor = '#e11d48';
          ctx.shadowBlur = 22;
          ctx.beginPath();
          ctx.arc(0, 0, cardW * 0.52, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();

          // Presas estilizadas de Fome Insaciável (superior e inferior)
          const jawOpen = 18 + (1 - crestFade) * 14;
          ctx.fillStyle = '#ffe4e6';
          ctx.strokeStyle = '#f43f5e';
          ctx.lineWidth = 2;
          ctx.shadowColor = '#e11d48';
          ctx.shadowBlur = 20;
          [-1, 1].forEach((dir) => {
            [-24, 24].forEach((fx) => {
              ctx.beginPath();
              ctx.moveTo(fx - 7, dir * (jawOpen + 16));
              ctx.lineTo(fx, dir * (jawOpen - 8));
              ctx.lineTo(fx + 7, dir * (jawOpen + 16));
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
            });
          });
          ctx.restore();
        }

        // Contorno Pulsante Carmesim energizando a carta alvo
        const framePulse = 1 + Math.sin(timeSec * 15) * 0.032 + (heartbeat1 + heartbeat2) * 0.04;
        ctx.strokeStyle = '#fda4af';
        ctx.lineWidth = 4;
        ctx.shadowColor = '#e11d48';
        ctx.shadowBlur = 30;
        ctx.globalAlpha = masterAlpha;
        ctx.beginPath();
        ctx.roundRect(
          targetX - (cardW * framePulse) / 2,
          targetY - (cardH * framePulse) / 2,
          cardW * framePulse,
          cardH * framePulse,
          14
        );
        ctx.stroke();

        drawFloatingBadge(
          targetX,
          targetY - cardH / 2 - 32,
          '🩸 ROUBO DE VIDA · +10 PODER',
          '#f43f5e',
          '#ffe4e6',
          masterAlpha
        );
        ctx.restore();
      }

      // ============================================================================
      // 12. GRÃO-MESTRE: Três espadas em forma de estrela girando e se cruzam
      // ============================================================================
      else if (vfx.skillType === 'm_grao_mestre') {
        ctx.save();

        // Fase 1 (0 -> 0.52): 3 Espadas dispostas a 120° em forma de estrela girando rápido
        // Fase 2 (0.52 -> 1.0): As 3 Espadas avançam para o centro e se cruzam formando uma Estrela de 6 pontas
        const spinPhase = Math.min(1, progress / 0.52);
        const crossPhase = progress > 0.52 ? Math.min(1, (progress - 0.52) / 0.22) : 0;
        const easeCross = 1 - Math.pow(1 - crossPhase, 3);

        const starRot =
          progress <= 0.52
            ? spinPhase * Math.PI * 3.5
            : Math.PI * 3.5;

        // Anel Dourado de Maestria Marcial sob as 3 espadas
        ctx.save();
        ctx.translate(targetX, targetY);
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2.5;
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 20;
        ctx.globalAlpha = masterAlpha * 0.75;
        ctx.beginPath();
        ctx.arc(0, 0, 96, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Função para desenhar cada uma das 3 Espadas de Grão-Mestre
        const drawMasterSword = (angle: number, radialOffset: number) => {
          ctx.save();
          ctx.translate(targetX, targetY);
          ctx.rotate(angle);
          ctx.translate(0, radialOffset);
          ctx.globalAlpha = masterAlpha;

          // Lâmina Reluzente Dourada/Prateada apontando para o centro (0,0)
          const bGrad = ctx.createLinearGradient(-9, 0, 9, 0);
          bGrad.addColorStop(0, '#cbd5e1');
          bGrad.addColorStop(0.5, '#ffffff');
          bGrad.addColorStop(1, '#94a3b8');
          ctx.fillStyle = bGrad;
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 1.6;
          ctx.shadowColor = '#f59e0b';
          ctx.shadowBlur = 20;

          ctx.beginPath();
          ctx.moveTo(-8, 45);
          ctx.lineTo(-6, -65);
          ctx.lineTo(0, -95);
          ctx.lineTo(6, -65);
          ctx.lineTo(8, 45);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Guarda-mão Imperial Dourada
          ctx.fillStyle = '#f59e0b';
          ctx.strokeStyle = '#fef08a';
          ctx.beginPath();
          ctx.moveTo(-28, 42);
          ctx.quadraticCurveTo(0, 52, 28, 42);
          ctx.lineTo(24, 50);
          ctx.quadraticCurveTo(0, 58, -24, 50);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Cabo e Pomo
          ctx.fillStyle = '#78350f';
          ctx.fillRect(-4.5, 50, 9, 24);
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.arc(0, 78, 7, 0, Math.PI * 2);
          ctx.fill();

          ctx.restore();
        };

        // 3 Espadas espaçadas em 120° (2*PI/3) formando uma Estrela Tripla
        const radialDist = progress <= 0.52 ? 55 : 55 * (1 - easeCross * 0.85);
        for (let s = 0; s < 3; s++) {
          const swordAngle = starRot + (s * Math.PI * 2) / 3;
          drawMasterSword(swordAngle, radialDist);
        }

        // Brilho Estelar Explosivo quando as 3 espadas se cruzam no centro!
        if (progress >= 0.52) {
          const flashT = (progress - 0.52) / 0.48;
          drawFourPointStar(targetX, targetY, 58 * (1 - flashT * 0.4), '#ffffff', timeSec * 6);
          drawFourPointStar(targetX, targetY, 82 * (1 - flashT * 0.4), '#fbbf24', -timeSec * 4);
        }

        drawFloatingBadge(
          targetX,
          targetY - cardH / 2 - 28,
          '⚔️⭐ CRÍTICO · +15 PODER',
          '#fbbf24',
          '#fef9c3',
          masterAlpha
        );
        ctx.restore();
      }

      // ============================================================================
      // 13. JURISDIÇÃO DE SANIEL: Um raio divino atinge o alvo
      // ============================================================================
      else if (vfx.skillType === 'n_jurisdicao_de_saniel') {
        ctx.save();

        // Raio Divino Dourado-Branco descendo dos céus diretamente sobre a carta alvo
        const boltProg = Math.min(1, progress / 0.16);
        const endY = boltProg * targetY;

        // Clarão Celestial no topo da tela
        const skyGlow = ctx.createRadialGradient(targetX, 0, 10, targetX, 0, 260);
        skyGlow.addColorStop(0, `rgba(255, 255, 255, ${0.95 * masterAlpha})`);
        skyGlow.addColorStop(0.45, `rgba(253, 224, 71, ${0.65 * masterAlpha})`);
        skyGlow.addColorStop(1, 'transparent');
        ctx.fillStyle = skyGlow;
        ctx.beginPath();
        ctx.arc(targetX, 0, 260, 0, Math.PI * 2);
        ctx.fill();

        // Tronco Principal Ziguezagueante do Raio Divino de Saniel
        ctx.save();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 11;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.shadowColor = '#facc15';
        ctx.shadowBlur = 35;
        ctx.globalAlpha = masterAlpha;

        const segments = 14;
        ctx.beginPath();
        ctx.moveTo(targetX, 0);
        for (let i = 1; i <= segments; i++) {
          const frac = i / segments;
          const py = endY * frac;
          const jitter =
            i === segments
              ? 0
              : Math.sin(i * 7.3 + Math.floor(timeSec * 28)) * 34;
          ctx.lineTo(targetX + jitter, py);
        }
        ctx.stroke();

        // Segundo traço dourado externo
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 22;
        ctx.globalAlpha = masterAlpha * 0.42;
        ctx.stroke();
        ctx.restore();

        // Impacto do Julgamento Celestial e Correntes de Silenciamento na Carta Alvo
        if (boltProg >= 0.95) {
          const impGrad = ctx.createRadialGradient(targetX, targetY, 6, targetX, targetY, cardW * 1.25);
          impGrad.addColorStop(0, `rgba(255, 255, 255, ${0.9 * masterAlpha})`);
          impGrad.addColorStop(0.45, `rgba(250, 204, 21, ${0.65 * masterAlpha})`);
          impGrad.addColorStop(1, 'transparent');
          ctx.fillStyle = impGrad;
          ctx.beginPath();
          ctx.arc(targetX, targetY, cardW * 1.25, 0, Math.PI * 2);
          ctx.fill();

          // Anel de Julgamento de Saniel trancando a carta por 2 rodadas
          ctx.save();
          ctx.translate(targetX, targetY);
          ctx.rotate(timeSec * 2.5);
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 3.5;
          ctx.setLineDash([14, 8]);
          ctx.shadowColor = '#eab308';
          ctx.shadowBlur = 20;
          ctx.globalAlpha = masterAlpha;
          ctx.beginPath();
          ctx.arc(0, 0, cardW * 0.68, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        drawFloatingBadge(
          targetX,
          targetY - cardH / 2 - 28,
          '⚡🔇 SILENCIADO POR 2 RODADAS',
          '#fde047',
          '#fef9c3',
          masterAlpha
        );
        ctx.restore();
      }

      // ============================================================================
      // 14. LETARGIA LUNAR: Feixes de luz da lua que causam sono
      // ============================================================================
      else if (vfx.skillType === 'm_letargia_lunar') {
        ctx.save();

        const moonX = targetX - 110;
        const moonY = Math.max(85, targetY - 220);

        // Feixe Cônico Diagonal de Luz da Lua descendo sobre a carta alvo
        const beamGrad = ctx.createLinearGradient(moonX, moonY, targetX, targetY + cardH * 0.5);
        beamGrad.addColorStop(0, `rgba(224, 231, 255, ${0.72 * masterAlpha})`);
        beamGrad.addColorStop(0.55, `rgba(129, 140, 248, ${0.42 * masterAlpha})`);
        beamGrad.addColorStop(1, 'transparent');

        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(moonX - 18, moonY + 10);
        ctx.lineTo(moonX + 24, moonY - 10);
        ctx.lineTo(targetX + cardW * 0.95, targetY + cardH * 0.55);
        ctx.lineTo(targetX - cardW * 0.95, targetY + cardH * 0.55);
        ctx.closePath();
        ctx.fill();

        // Lua Crescente Prateada/Índigo brilhando no alto
        ctx.save();
        ctx.translate(moonX, moonY);
        ctx.globalAlpha = masterAlpha;
        ctx.fillStyle = '#e0e7ff';
        ctx.shadowColor = '#818cf8';
        ctx.shadowBlur = 32;
        ctx.beginPath();
        ctx.arc(0, 0, 38, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.arc(14, -10, 32, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Poeira Lunar e Símbolos "Zzz 💤" subindo suavemente da unidade adormecida
        const sleepSymbols = ['Z', 'z', 'Z', '💤', '✧', 'z'];
        for (let i = 0; i < sleepSymbols.length; i++) {
          const sp = (timeSec * 0.65 + i * 0.16) % 1;
          const sx = targetX + Math.sin(sp * Math.PI * 2 + i) * 42;
          const sy = targetY + 20 - sp * 135;
          ctx.save();
          ctx.globalAlpha = (1 - sp) * masterAlpha;
          ctx.font = '900 22px Cinzel, serif';
          ctx.fillStyle = i % 2 === 0 ? '#e0e7ff' : '#a5b4fc';
          ctx.shadowColor = '#6366f1';
          ctx.shadowBlur = 14;
          ctx.fillText(sleepSymbols[i], sx, sy);
          ctx.restore();
        }

        drawFloatingBadge(
          targetX,
          targetY - cardH / 2 - 28,
          '🌙💤 SONO LUNAR',
          '#818cf8',
          '#e0e7ff',
          masterAlpha
        );
        ctx.restore();
      }

      // ============================================================================
      // 15. SOBERANIA: Honraria da Realeza (Coroa Imperial, Estandarte e Louros)
      // ============================================================================
      else if (vfx.skillType === 'g_soberania') {
        ctx.save();

        // Tapete/Estandarte Real Carmesim e Ouro atrás da Carta Alvo
        const bannerH = cardH * 1.22;
        const bannerW = cardW * 1.18;
        ctx.save();
        ctx.globalAlpha = masterAlpha * 0.88;
        const royalGrad = ctx.createLinearGradient(
          targetX,
          targetY - bannerH / 2,
          targetX,
          targetY + bannerH / 2
        );
        royalGrad.addColorStop(0, 'rgba(159, 18, 57, 0.82)');
        royalGrad.addColorStop(0.5, 'rgba(245, 158, 11, 0.38)');
        royalGrad.addColorStop(1, 'rgba(136, 19, 55, 0.85)');

        ctx.fillStyle = royalGrad;
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 3.5;
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 28;
        ctx.beginPath();
        ctx.roundRect(targetX - bannerW / 2, targetY - bannerH / 2, bannerW, bannerH, 16);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Coroa Imperial Dourada descendo solenemente sobre o topo da carta selecionada
        const crownDrop = Math.min(1, progress / 0.35);
        const crownY = targetY - cardH * 0.45 - (1 - crownDrop) * 65;

        ctx.save();
        ctx.translate(targetX, crownY);
        ctx.globalAlpha = masterAlpha;
        const crownGrad = ctx.createLinearGradient(-42, -25, 42, 15);
        crownGrad.addColorStop(0, '#d97706');
        crownGrad.addColorStop(0.5, '#fef08a');
        crownGrad.addColorStop(1, '#b45309');

        ctx.fillStyle = crownGrad;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.shadowColor = '#fbbf24';
        ctx.shadowBlur = 24;

        ctx.beginPath();
        ctx.moveTo(-36, 12);
        ctx.lineTo(-42, -16);
        ctx.lineTo(-20, -2);
        ctx.lineTo(0, -26);
        ctx.lineTo(20, -2);
        ctx.lineTo(42, -16);
        ctx.lineTo(36, 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Joias Reais na Coroa
        ctx.fillStyle = '#e11d48';
        ctx.beginPath();
        ctx.arc(0, 2, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(-20, 4, 3.5, 0, Math.PI * 2);
        ctx.arc(20, 4, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        drawFloatingBadge(
          targetX,
          targetY - cardH / 2 - 48,
          '👑 SOBERANIA REAL · +15 ATQ / +15 DEF',
          '#fbbf24',
          '#fef08a',
          masterAlpha
        );
        ctx.restore();
      }

      // ============================================================================
      // 16. CONCESSÃO DIVINA: Grande brilho divino e asas de arcanjo em volta do alvo
      // ============================================================================
      else if (vfx.skillType === 'g_concessao_divina') {
        ctx.save();

        const wingSpread = Math.min(1, progress / 0.32);
        const easeWings = 1 - Math.pow(1 - wingSpread, 3);

        // Grande Brilho Divino Radiante envolvendo o alvo
        const divGrad = ctx.createRadialGradient(targetX, targetY, 10, targetX, targetY, cardW * 1.75);
        divGrad.addColorStop(0, `rgba(255, 255, 255, ${0.95 * masterAlpha})`);
        divGrad.addColorStop(0.4, `rgba(254, 240, 138, ${0.75 * masterAlpha})`);
        divGrad.addColorStop(0.75, `rgba(245, 158, 11, ${0.35 * masterAlpha})`);
        divGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = divGrad;
        ctx.beginPath();
        ctx.arc(targetX, targetY, cardW * 1.75, 0, Math.PI * 2);
        ctx.fill();

        // Desenho das Majestosas Asas de Arcanjo (Esquerda e Direita) abrindo-se ao redor do alvo
        const drawArchangelWing = (dir: -1 | 1) => {
          ctx.save();
          ctx.translate(targetX + dir * (cardW * 0.28), targetY);
          ctx.scale(dir * easeWings, easeWings);
          ctx.rotate(Math.sin(timeSec * 5) * 0.06);
          ctx.globalAlpha = masterAlpha;

          for (let layer = 0; layer < 3; layer++) {
            const span = 145 - layer * 26;
            const lift = -75 + layer * 28;
            const wGrad = ctx.createLinearGradient(0, 0, span, lift);
            wGrad.addColorStop(0, '#ffffff');
            wGrad.addColorStop(0.6, '#fef08a');
            wGrad.addColorStop(1, '#f59e0b');

            ctx.fillStyle = wGrad;
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.shadowColor = '#fde047';
            ctx.shadowBlur = 24;

            ctx.beginPath();
            ctx.moveTo(0, -10 + layer * 12);
            ctx.quadraticCurveTo(span * 0.55, lift - 35, span, lift);
            ctx.quadraticCurveTo(span * 0.65, lift + 42, 0, 22 + layer * 12);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
          ctx.restore();
        };

        drawArchangelWing(-1);
        drawArchangelWing(1);

        // Auréola Sagrada sobre o Alvo
        ctx.save();
        ctx.translate(targetX, targetY - cardH * 0.56);
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 4;
        ctx.shadowColor = '#fbbf24';
        ctx.shadowBlur = 22;
        ctx.globalAlpha = masterAlpha;
        ctx.beginPath();
        ctx.ellipse(0, 0, 48, 12, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        drawFloatingBadge(
          targetX,
          targetY - cardH / 2 - 42,
          '🪽✨ CONCESSÃO DIVINA · RESSURREIÇÃO ATIVA',
          '#fde047',
          '#ffffff',
          masterAlpha
        );
        ctx.restore();
      }

      // ============================================================================
      // 17. ESCOLHIDO DAS ESTRELAS: Estrelas mágicas incorporam a carta e fazem o efeito
      // ============================================================================
      else if (vfx.skillType === 'n_escolhido_estrelas') {
        ctx.save();

        // Fase 1 (0 -> 0.62): 9 Estrelas Mágicas espiralam do cosmos e se incorporam ao núcleo da carta
        // Fase 2 (0.60 -> 1.0): Explosão Astral de Ascensão Nível 2
        const incorpT = Math.min(1, progress / 0.62);
        const easeIncorp = incorpT * incorpT * (3 - 2 * incorpT);

        const starCount = 9;
        for (let s = 0; s < starCount; s++) {
          const angle = (Math.PI * 2 * s) / starCount + timeSec * 5.2;
          const radius = (1 - easeIncorp) * 230;
          const sx = targetX + Math.cos(angle) * radius;
          const sy = targetY + Math.sin(angle) * radius;

          // Cauda Cósmica da Estrela Mágica
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(
            targetX + Math.cos(angle - 0.35) * (radius + 45),
            targetY + Math.sin(angle - 0.35) * (radius + 45)
          );
          ctx.strokeStyle = s % 2 === 0 ? '#38bdf8' : '#fde047';
          ctx.lineWidth = 4;
          ctx.globalAlpha = masterAlpha * 0.85;
          ctx.stroke();

          drawFourPointStar(
            sx,
            sy,
            16 * (1 - easeIncorp * 0.3),
            s % 2 === 0 ? '#fef08a' : '#7dd3fc',
            timeSec * 8 + s
          );
        }

        // Quando as estrelas se incorporam na carta (progress >= 0.55): Pilar Astral Nível 2
        if (progress >= 0.55) {
          const burstT = (progress - 0.55) / 0.45;
          ctx.save();
          ctx.globalAlpha = (1 - burstT * 0.5) * masterAlpha;
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 4;
          ctx.shadowColor = '#38bdf8';
          ctx.shadowBlur = 32;
          ctx.beginPath();
          ctx.roundRect(targetX - cardW / 2 - 8, targetY - cardH / 2 - 8, cardW + 16, cardH + 16, 16);
          ctx.stroke();

          drawFourPointStar(targetX, targetY, 64 * (1 - burstT * 0.4), '#ffffff', timeSec * 6);
          ctx.restore();
        }

        drawFloatingBadge(
          targetX,
          targetY - cardH / 2 - 30,
          '🌟⬆️ INCORPORAÇÃO ESTELAR · NÍVEL 2',
          '#38bdf8',
          '#fef08a',
          masterAlpha
        );
        ctx.restore();
      }

      // ============================================================================
      // 18. VOTO DO ABSOLUTO: Um buraco negro consome a carta alvo
      // ============================================================================
      else if (vfx.skillType === 'n_voto_do_absoluto') {
        ctx.save();

        const bhRadius = Math.max(82, cardW * 0.72);
        const pullProgress = Math.min(1, progress / 0.78);

        ctx.translate(targetX, targetY);
        ctx.globalAlpha = masterAlpha;

        // 1. Disco de Acreção Relativístico (Violeta, Carmesim e Ouro Cósmico girando em alta velocidade)
        for (let ring = 0; ring < 4; ring++) {
          ctx.save();
          ctx.rotate(timeSec * (4.5 + ring * 1.4));
          const r = bhRadius * (0.85 + ring * 0.22);
          ctx.strokeStyle =
            ring === 0 ? '#fef08a' : ring === 1 ? '#c084fc' : ring === 2 ? '#9333ea' : '#4c1d95';
          ctx.lineWidth = 10 - ring * 2;
          ctx.shadowColor = '#a855f7';
          ctx.shadowBlur = 28;
          ctx.beginPath();
          ctx.ellipse(0, 0, r * 1.25, r * 0.55, 0.25, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // 2. Silhueta da Carta Sendo Distorcida e Sugada para Dentro do Buraco Negro
        if (pullProgress < 0.96) {
          const shrink = Math.max(0.02, 1 - pullProgress);
          ctx.save();
          ctx.rotate(pullProgress * Math.PI * 4);
          ctx.scale(shrink, shrink);
          ctx.strokeStyle = '#e9d5ff';
          ctx.fillStyle = 'rgba(88, 28, 135, 0.55)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.roundRect(-cardW / 2, -cardH / 2, cardW, cardH, 12);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        // 3. Horizonte de Eventos (Núcleo Negro Absoluto com Anel de Fótons Branco-Violeta)
        const coreR = bhRadius * (progress > 0.8 ? Math.max(0.1, 1 - (progress - 0.8) * 4) : 0.68);
        ctx.fillStyle = '#020106';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3.5;
        ctx.shadowColor = '#c084fc';
        ctx.shadowBlur = 35;
        ctx.beginPath();
        ctx.arc(0, 0, coreR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.restore();

        drawFloatingBadge(
          targetX,
          targetY - bhRadius * 1.5 - 18,
          '🕳️💀 OBLITERADO PELO BURACO NEGRO',
          '#c084fc',
          '#f3e8ff',
          masterAlpha
        );
      }

      // ============================================================================
      // 19. VETO DO INDÔMITO: Um martelo de tribunal divino sentenciando
      // ============================================================================
      else if (vfx.skillType === 'n_veto_do_indomito') {
        ctx.save();

        const cx = width / 2;
        const cy = height * 0.50;

        // Fase 1 (0 -> 0.26): O Martelo de Tribunal Divino desce em arco fulminante
        // Fase 2 (0.26 -> 1.0): Impacto na Base de Sentença + Estilhaçamento da Habilidade Inimiga
        const strikeT = Math.min(1, progress / 0.26);
        const easeHammer = strikeT * strikeT * strikeT;

        // Base Dourada do Tribunal Divino (Sounding Block)
        ctx.save();
        ctx.translate(cx, cy + 52);
        ctx.globalAlpha = masterAlpha;
        const blockGrad = ctx.createLinearGradient(-95, -18, 95, 18);
        blockGrad.addColorStop(0, '#78350f');
        blockGrad.addColorStop(0.5, '#fbbf24');
        blockGrad.addColorStop(1, '#78350f');
        ctx.fillStyle = blockGrad;
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 3;
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 24;
        ctx.beginPath();
        ctx.roundRect(-95, -16, 190, 32, 10);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Onda de Choque de Sentença e Estilhaços da Habilidade Vetada (progress >= 0.25)
        if (progress >= 0.25) {
          const shockT = (progress - 0.25) / 0.75;
          ctx.save();
          ctx.globalAlpha = (1 - shockT) * masterAlpha;
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 8 * (1 - shockT);
          ctx.shadowColor = '#f59e0b';
          ctx.shadowBlur = 32;
          ctx.beginPath();
          ctx.arc(cx, cy + 34, 30 + shockT * 260, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();

          // Estilhaços da Habilidade Inimiga Vetada voando para os lados
          for (let s = 0; s < 22; s++) {
            const p = particles[s];
            const dist = 25 + shockT * p.dist * 1.4;
            const sx = cx + Math.cos(p.angle) * dist;
            const sy = cy + 25 + Math.sin(p.angle) * dist;
            ctx.save();
            ctx.translate(sx, sy);
            ctx.rotate(timeSec * 8 + s);
            ctx.globalAlpha = (1 - shockT) * masterAlpha;
            ctx.fillStyle = s % 2 === 0 ? '#f43f5e' : '#fde047';
            ctx.beginPath();
            ctx.moveTo(0, -8);
            ctx.lineTo(7, 6);
            ctx.lineTo(-7, 6);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
        }

        // Desenho do Colossal Martelo de Tribunal Divino (Divine Gavel)
        ctx.save();
        const pivotX = cx + 125;
        const pivotY = cy + 28;
        const hammerAngle = -1.15 * (1 - easeHammer);
        ctx.translate(pivotX, pivotY);
        ctx.rotate(hammerAngle);
        ctx.globalAlpha = masterAlpha;

        // Cabo Longo Ornamentado do Martelo
        ctx.fillStyle = '#92400e';
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(-130, -9, 130, 18, 6);
        ctx.fill();
        ctx.stroke();

        // Cabeça Cilíndrica Dupla do Martelo de Tribunal Divino (Ouro & Mármore Celestial)
        const headGrad = ctx.createLinearGradient(-165, -48, -85, 48);
        headGrad.addColorStop(0, '#b45309');
        headGrad.addColorStop(0.5, '#fef08a');
        headGrad.addColorStop(1, '#d97706');
        ctx.fillStyle = headGrad;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.8;
        ctx.shadowColor = '#fbbf24';
        ctx.shadowBlur = 28;
        ctx.beginPath();
        ctx.roundRect(-162, -46, 74, 92, 12);
        ctx.fill();
        ctx.stroke();

        // Frisos de Julgamento nas extremidades do Martelo
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-166, -42, 8, 84);
        ctx.fillRect(-92, -42, 8, 84);
        ctx.restore();

        drawFloatingBadge(
          cx,
          cy + 108,
          '⚖️🔨 SENTENÇA EXECUTADA · HABILIDADE INIMIGA VETADA!',
          '#fbbf24',
          '#fef08a',
          masterAlpha
        );
        ctx.restore();
      }

      // ========================================================================
      // 20. FLECHA ELÉTRICA DE GOUGH (MODERNIZADA) — Arco Tempestuoso, Bobinas de Carga e Impacto Voltaico
      // ========================================================================
      else if (vfx.skillType === 'token_flecha_eletrica') {
        const startX = Math.max(width * 0.16, targetX - 330);
        const startY =
          vfx.targetSide === 'opponent'
            ? Math.min(height * 0.8, targetY + 300)
            : Math.max(height * 0.2, targetY - 300);
        const bowAngle = Math.atan2(targetY - startY, targetX - startX);

        // Fase 1: Tensão e sobrecarga do Arco Tempestuoso (0 -> 0.24)
        // Fase 2: Disparo hipersônico com anéis de plasma (0.18 -> 0.42)
        // Fase 3: Descarga voltaica em rede e onda de choque no alvo (0.39 -> 1.0)
        const bowAlpha =
          progress < 0.48
            ? Math.min(1, progress / 0.1) * (1 - Math.max(0, (progress - 0.3) / 0.18))
            : 0;
        const chargeT = Math.min(1, progress / 0.2);
        const pullAmount = progress < 0.2 ? chargeT * 42 : Math.max(0, 42 * (1 - (progress - 0.2) / 0.08));

        if (bowAlpha > 0.01) {
          ctx.save();
          ctx.translate(startX, startY);
          ctx.rotate(bowAngle);
          ctx.globalAlpha = bowAlpha * masterAlpha;

          // Halo eletromagnético atrás do arco
          const bowGlow = ctx.createRadialGradient(0, 0, 8, 0, 0, 92);
          bowGlow.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
          bowGlow.addColorStop(0.35, 'rgba(56, 189, 248, 0.55)');
          bowGlow.addColorStop(0.7, 'rgba(250, 204, 21, 0.22)');
          bowGlow.addColorStop(1, 'transparent');
          ctx.fillStyle = bowGlow;
          ctx.beginPath();
          ctx.arc(0, 0, 92, 0, Math.PI * 2);
          ctx.fill();

          // Anel rúnico de mira giratório à frente do arco
          ctx.save();
          ctx.translate(32, 0);
          ctx.scale(0.38, 1);
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 2.5;
          ctx.shadowColor = '#facc15';
          ctx.shadowBlur = 16;
          ctx.beginPath();
          ctx.arc(0, 0, 38 + (1 - chargeT) * 18, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();

          // Limbo duplo recurvo do Arco de Gough
          ctx.strokeStyle = '#bae6fd';
          ctx.lineWidth = 6.5;
          ctx.shadowColor = '#06b6d4';
          ctx.shadowBlur = 26;
          ctx.beginPath();
          ctx.moveTo(-16, -64);
          ctx.bezierCurveTo(22, -46, 32, -18, 22, 0);
          ctx.bezierCurveTo(32, 18, 22, 46, -16, 64);
          ctx.stroke();

          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(-16, -64);
          ctx.bezierCurveTo(22, -46, 32, -18, 22, 0);
          ctx.bezierCurveTo(32, 18, 22, 46, -16, 64);
          ctx.stroke();

          // Corda de plasma tensionada com vibração elétrica
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 2.8;
          ctx.shadowColor = '#fde047';
          ctx.shadowBlur = 16;
          ctx.beginPath();
          ctx.moveTo(-16, -64);
          ctx.lineTo(-16 - pullAmount, 0);
          ctx.lineTo(-16, 64);
          ctx.stroke();

          // Faíscas convergindo na ponta da flecha durante o carregamento
          for (let sp = 0; sp < 8; sp++) {
            const a = (sp / 8) * Math.PI * 2 + timeSec * 7;
            const d = (1 - chargeT) * 44 + 8;
            ctx.fillStyle = sp % 2 === 0 ? '#ffffff' : '#fde047';
            ctx.beginPath();
            ctx.arc(20 + Math.cos(a) * d, Math.sin(a) * d, 2.5, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
        }

        // Voo supersônico da Flecha Elétrica (0.17 -> 0.41)
        const flightT = Math.min(1, Math.max(0, (progress - 0.17) / 0.24));
        const easeFlight = 1 - Math.pow(1 - flightT, 3);
        const arrowX = startX + (targetX - startX) * easeFlight;
        const arrowY = startY + (targetY - startY) * easeFlight;

        // Anéis sônicos de propulsão ao longo do trajeto
        if (progress >= 0.17 && progress <= 0.62) {
          const ringFade = progress < 0.42 ? 1 : Math.max(0, 1 - (progress - 0.42) / 0.2);
          for (let r = 0; r < 3; r++) {
            const frac = 0.24 + r * 0.26;
            if (easeFlight < frac) continue;
            const rx = startX + (targetX - startX) * frac;
            const ry = startY + (targetY - startY) * frac;
            const grow = Math.min(1, (easeFlight - frac) * 3.2);
            ctx.save();
            ctx.translate(rx, ry);
            ctx.rotate(bowAngle);
            ctx.scale(0.32, 1);
            ctx.globalAlpha = (1 - grow * 0.75) * ringFade * masterAlpha;
            ctx.strokeStyle = r === 1 ? '#fde047' : '#67e8f9';
            ctx.lineWidth = 3;
            ctx.shadowColor = '#22d3ee';
            ctx.shadowBlur = 16;
            ctx.beginPath();
            ctx.arc(0, 0, 14 + grow * 36, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
        }

        // Rastro de plasma + 3 relâmpagos entrelaçados ligando o arco ao projétil
        if (progress >= 0.17 && progress <= 0.8) {
          const trailFade = progress < 0.42 ? 1 : Math.max(0, 1 - (progress - 0.42) / 0.38);
          ctx.save();
          ctx.globalAlpha = trailFade * masterAlpha;

          // Feixe central de ionização
          const beamGrad = ctx.createLinearGradient(startX, startY, arrowX, arrowY);
          beamGrad.addColorStop(0, 'rgba(34, 211, 238, 0)');
          beamGrad.addColorStop(0.55, 'rgba(56, 189, 248, 0.55)');
          beamGrad.addColorStop(1, 'rgba(255, 255, 255, 0.95)');
          ctx.strokeStyle = beamGrad;
          ctx.lineWidth = 10 * trailFade;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(startX, startY);
          ctx.lineTo(arrowX, arrowY);
          ctx.stroke();

          // 3 filamentos de raio sinuosos/quebrados
          for (let b = 0; b < 3; b++) {
            ctx.strokeStyle = b === 0 ? '#ffffff' : b === 1 ? '#22d3ee' : '#fde047';
            ctx.lineWidth = b === 0 ? 4 : 2.1;
            ctx.shadowColor = b === 2 ? '#facc15' : '#22d3ee';
            ctx.shadowBlur = 20;
            ctx.beginPath();
            const segs = 16;
            for (let s = 0; s <= segs; s++) {
              const st = s / segs;
              const bx = startX + (arrowX - startX) * st;
              const by = startY + (arrowY - startY) * st;
              const envelope = Math.sin(st * Math.PI);
              const jitter =
                s === 0 || s === segs
                  ? 0
                  : Math.sin(timeSec * 52 + s * 2.9 + b * 2.1) * (15 + b * 7) * envelope;
              const perpX = -Math.sin(bowAngle) * jitter;
              const perpY = Math.cos(bowAngle) * jitter;
              if (s === 0) ctx.moveTo(bx, by);
              else ctx.lineTo(bx + perpX, by + perpY);
            }
            ctx.stroke();
          }
          ctx.restore();
        }

        // Projétil Flecha de Plasma Tempestuoso (durante carregamento, voo e cravada no alvo)
        if (progress >= 0.05 && progress <= 0.78) {
          const arrowAlpha = progress < 0.54 ? 1 : Math.max(0, 1 - (progress - 0.54) / 0.24);
          const posX = progress < 0.17 ? startX - Math.cos(bowAngle) * pullAmount * 0.55 : arrowX;
          const posY = progress < 0.17 ? startY - Math.sin(bowAngle) * pullAmount * 0.55 : arrowY;
          ctx.save();
          ctx.translate(posX, posY);
          ctx.rotate(bowAngle);
          ctx.globalAlpha = arrowAlpha * masterAlpha;

          // Brilho envolvente da haste
          const shaftGrad = ctx.createLinearGradient(-74, 0, 44, 0);
          shaftGrad.addColorStop(0, '#38bdf8');
          shaftGrad.addColorStop(0.65, '#ffffff');
          shaftGrad.addColorStop(1, '#fef08a');
          ctx.strokeStyle = shaftGrad;
          ctx.lineWidth = 6;
          ctx.lineCap = 'round';
          ctx.shadowColor = '#22d3ee';
          ctx.shadowBlur = 28;
          ctx.beginPath();
          ctx.moveTo(-74, 0);
          ctx.lineTo(28, 0);
          ctx.stroke();

          // Ponta de flecha em cristal elétrico multifacetado
          ctx.fillStyle = '#fef08a';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(48, 0);
          ctx.lineTo(14, -15);
          ctx.lineTo(22, -4);
          ctx.lineTo(6, 0);
          ctx.lineTo(22, 4);
          ctx.lineTo(14, 15);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Aletas de energia elétrica em camadas
          ctx.strokeStyle = '#67e8f9';
          ctx.lineWidth = 3.2;
          for (const offset of [-58, -44]) {
            ctx.beginPath();
            ctx.moveTo(offset + 12, 0);
            ctx.lineTo(offset - 12, -15);
            ctx.moveTo(offset + 12, 0);
            ctx.lineTo(offset - 12, 15);
            ctx.stroke();
          }
          ctx.restore();
        }

        // Explosão Elétrica de Alta Voltagem no Alvo (progress >= 0.39)
        if (progress >= 0.39) {
          const impT = (progress - 0.39) / 0.61;
          const shakeX = impT < 0.36 ? Math.sin(timeSec * 96) * 9 * (1 - impT) : 0;
          const shakeY = impT < 0.36 ? Math.cos(timeSec * 88) * 6.5 * (1 - impT) : 0;

          ctx.save();
          ctx.translate(shakeX, shakeY);

          drawCardHighlight(targetX, targetY, '#22d3ee', Math.sin(impT * Math.PI) * 0.98 * masterAlpha);

          // Clarão central de plasma branco-ciano-dourado
          const flashGrad = ctx.createRadialGradient(targetX, targetY, 6, targetX, targetY, 190);
          flashGrad.addColorStop(0, `rgba(255, 255, 255, ${(1 - impT * 0.55) * masterAlpha})`);
          flashGrad.addColorStop(0.32, `rgba(56, 189, 248, ${0.82 * (1 - impT * 0.45) * masterAlpha})`);
          flashGrad.addColorStop(0.68, `rgba(250, 204, 21, ${0.38 * (1 - impT) * masterAlpha})`);
          flashGrad.addColorStop(1, 'transparent');
          ctx.fillStyle = flashGrad;
          ctx.beginPath();
          ctx.arc(targetX, targetY, 190, 0, Math.PI * 2);
          ctx.fill();

          // Dupla onda de choque concêntrica
          for (let r = 0; r < 2; r++) {
            const rt = Math.max(0, impT - r * 0.12) / (1 - r * 0.12);
            if (rt <= 0) continue;
            ctx.save();
            ctx.globalAlpha = (1 - rt) * masterAlpha;
            ctx.strokeStyle = r === 0 ? '#ffffff' : '#fde047';
            ctx.lineWidth = (r === 0 ? 5.5 : 3.2) * (1 - rt * 0.65);
            ctx.shadowColor = r === 0 ? '#22d3ee' : '#facc15';
            ctx.shadowBlur = 24;
            ctx.beginPath();
            ctx.arc(targetX, targetY, 20 + rt * (165 + r * 28), 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }

          // 10 arcos voltaicos ramificados eletrocutando o alvo
          for (let a = 0; a < 10; a++) {
            const baseAng = (a / 10) * Math.PI * 2 + timeSec * 2.8;
            ctx.save();
            ctx.globalAlpha = (1 - impT * 0.6) * masterAlpha;
            ctx.strokeStyle = a % 3 === 0 ? '#ffffff' : a % 3 === 1 ? '#38bdf8' : '#fde047';
            ctx.lineWidth = a % 3 === 0 ? 3.2 : 2;
            ctx.shadowColor = '#22d3ee';
            ctx.shadowBlur = 18;
            ctx.beginPath();
            ctx.moveTo(targetX, targetY);
            for (let step = 1; step <= 5; step++) {
              const dist = step * (19 + impT * 14);
              const jitterAng = baseAng + Math.sin(timeSec * 44 + a * 3.1 + step * 2.3) * 0.32;
              ctx.lineTo(targetX + Math.cos(jitterAng) * dist, targetY + Math.sin(jitterAng) * dist);
            }
            ctx.stroke();
            ctx.restore();
          }

          // Faíscas projetadas para fora
          for (let sp = 0; sp < 16; sp++) {
            const ang = (sp / 16) * Math.PI * 2 + 0.25;
            const d = 26 + impT * (95 + (sp % 4) * 28);
            ctx.fillStyle = sp % 2 === 0 ? '#fef08a' : '#e0f2fe';
            ctx.globalAlpha = (1 - impT) * masterAlpha;
            ctx.beginPath();
            ctx.arc(targetX + Math.cos(ang) * d, targetY + Math.sin(ang) * d, 2.8 * (1 - impT * 0.5), 0, Math.PI * 2);
            ctx.fill();
          }

          drawFloatingBadge(
            targetX,
            targetY + cardH * 0.62,
            '🏹⚡ FLECHA ELÉTRICA · -9 DANO + ELETRIFICADO 1R!',
            '#22d3ee',
            '#ecfeff',
            masterAlpha
          );
          ctx.restore();
        }
      }

      // ========================================================================
      // 21. FAGULHA ESTELAR — Duas Estrelas Cadentes Atingindo o Alvo
      // ========================================================================
      else if (vfx.skillType === 'token_fagulha_estelar') {
        // Céu noturno estelar ao redor do alvo
        const cosmosGrad = ctx.createRadialGradient(targetX, targetY - 40, 20, targetX, targetY, 260);
        cosmosGrad.addColorStop(0, `rgba(56, 189, 248, ${0.28 * masterAlpha})`);
        cosmosGrad.addColorStop(0.55, `rgba(99, 102, 241, ${0.18 * masterAlpha})`);
        cosmosGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = cosmosGrad;
        ctx.beginPath();
        ctx.arc(targetX, targetY, 260, 0, Math.PI * 2);
        ctx.fill();

        // Função auxiliar para desenhar cada uma das 2 Estrelas Cadentes (Shooting Stars)
        const drawShootingStar = (
          starIndex: number,
          startWindow: number,
          impactTime: number,
          originOffsetX: number,
          originOffsetY: number,
          impactOffsetX: number,
          impactOffsetY: number,
          primaryColor: string,
          secondaryColor: string
        ) => {
          if (progress < startWindow) return;

          const sX = targetX + originOffsetX;
          const sY = targetY + originOffsetY;
          const eX = targetX + impactOffsetX;
          const eY = targetY + impactOffsetY;

          const flightDur = impactTime - startWindow;
          const fT = Math.min(1, Math.max(0, (progress - startWindow) / flightDur));
          const easeStar = Math.pow(fT, 1.45);

          const curX = sX + (eX - sX) * easeStar;
          const curY = sY + (eY - sY) * easeStar;
          const angle = Math.atan2(eY - sY, eX - sX);

          // Desenha a Estrela Cadente e sua Cauda Cometa durante a queda
          if (progress <= impactTime + 0.12) {
            const starVis = progress <= impactTime ? 1 : Math.max(0, 1 - (progress - impactTime) / 0.12);
            ctx.save();
            ctx.globalAlpha = starVis * masterAlpha;

            // Cauda longa luminosa da Estrela Cadente
            const tailLen = 185;
            const tailX = curX - Math.cos(angle) * tailLen;
            const tailY = curY - Math.sin(angle) * tailLen;
            const tailGrad = ctx.createLinearGradient(curX, curY, tailX, tailY);
            tailGrad.addColorStop(0, '#ffffff');
            tailGrad.addColorStop(0.25, primaryColor);
            tailGrad.addColorStop(0.65, secondaryColor);
            tailGrad.addColorStop(1, 'transparent');

            ctx.strokeStyle = tailGrad;
            ctx.lineWidth = 12;
            ctx.lineCap = 'round';
            ctx.shadowColor = primaryColor;
            ctx.shadowBlur = 26;
            ctx.beginPath();
            ctx.moveTo(curX, curY);
            ctx.lineTo(tailX, tailY);
            ctx.stroke();

            // Poeira cósmica cintilante ao longo da cauda
            for (let p = 0; p < 10; p++) {
              const pt = p / 10;
              const px = curX - Math.cos(angle) * (tailLen * pt) + Math.sin(timeSec * 14 + p * 2 + starIndex) * 10;
              const py = curY - Math.sin(angle) * (tailLen * pt) + Math.cos(timeSec * 12 + p * 2 + starIndex) * 10;
              ctx.fillStyle = p % 2 === 0 ? '#ffffff' : '#fef08a';
              ctx.beginPath();
              ctx.arc(px, py, (1 - pt) * 3.8, 0, Math.PI * 2);
              ctx.fill();
            }

            // Núcleo de 8 pontas da Estrela Cadente
            ctx.translate(curX, curY);
            ctx.rotate(timeSec * 7 + starIndex * 1.5);
            ctx.fillStyle = '#ffffff';
            ctx.shadowColor = primaryColor;
            ctx.shadowBlur = 30;
            ctx.beginPath();
            const spikes = 8;
            for (let i = 0; i < spikes * 2; i++) {
              const r = i % 2 === 0 ? 24 : 7;
              const a = (i * Math.PI) / spikes;
              if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
              else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
            }
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }

          // Explosão Estelar da Estrela Cadente ao atingir o alvo
          if (progress >= impactTime) {
            const impT = Math.min(1, (progress - impactTime) / 0.42);
            ctx.save();
            ctx.globalAlpha = (1 - impT) * masterAlpha;

            // Anel de choque cósmico
            ctx.strokeStyle = primaryColor;
            ctx.lineWidth = 5 * (1 - impT);
            ctx.shadowColor = primaryColor;
            ctx.shadowBlur = 24;
            ctx.beginPath();
            ctx.arc(eX, eY, 18 + impT * 125, 0, Math.PI * 2);
            ctx.stroke();

            // Estilhaços de pequenas estrelas voando no impacto
            for (let s = 0; s < 8; s++) {
              const sAng = (s / 8) * Math.PI * 2 + starIndex * 0.5;
              const sDist = 16 + impT * 92;
              const sx = eX + Math.cos(sAng) * sDist;
              const sy = eY + Math.sin(sAng) * sDist;
              ctx.save();
              ctx.translate(sx, sy);
              ctx.rotate(timeSec * 6 + s);
              ctx.fillStyle = s % 2 === 0 ? '#fef08a' : primaryColor;
              ctx.beginPath();
              for (let k = 0; k < 8; k++) {
                const kr = k % 2 === 0 ? 8 * (1 - impT * 0.5) : 3 * (1 - impT * 0.5);
                const ka = (k * Math.PI) / 4;
                if (k === 0) ctx.moveTo(Math.cos(ka) * kr, Math.sin(ka) * kr);
                else ctx.lineTo(Math.cos(ka) * kr, Math.sin(ka) * kr);
              }
              ctx.closePath();
              ctx.fill();
              ctx.restore();
            }

            // Selo de impacto individual (-3 Dano)
            ctx.font = '900 16px "Cinzel", serif';
            ctx.fillStyle = '#fef08a';
            ctx.textAlign = 'center';
            ctx.shadowColor = '#0284c7';
            ctx.shadowBlur = 12;
            ctx.fillText(`⭐ -3 DANO`, eX, eY - 28 - impT * 36);
            ctx.restore();
          }
        };

        // 1ª Estrela Cadente (Ciano/Ouro — vem da esquerda superior e atinge em progress = 0.34)
        drawShootingStar(
          1,
          0.02,
          0.34,
          -260,
          -310,
          -16,
          -8,
          '#38bdf8',
          'rgba(168, 85, 247, 0.45)'
        );

        // 2ª Estrela Cadente (Dourado/Magenta — vem da direita superior e atinge em progress = 0.60)
        drawShootingStar(
          2,
          0.28,
          0.60,
          250,
          -320,
          16,
          10,
          '#fbbf24',
          'rgba(236, 72, 153, 0.45)'
        );

        if (progress >= 0.32) {
          drawCardHighlight(targetX, targetY, '#38bdf8', masterAlpha * 0.9);
          drawFloatingBadge(
            targetX,
            targetY + cardH * 0.62,
            '🌠✨ 2x ESTRELAS CADENTES · -6 DANO TOTAL!',
            '#38bdf8',
            '#e0f2fe',
            masterAlpha
          );
        }
      }

      // ========================================================================
      // 22. ROCHEDO — Colossal Rocha Mágica Telúrica Esmagando o Alvo
      // ========================================================================
      else if (vfx.skillType === 'g_rochedo') {
        // Fase 1: Levitação e convocação da Grande Rocha Mágica (0 -> 0.32)
        // Fase 2: Queda Titânica sobre o alvo (0.32 -> 0.50)
        // Fase 3: Impacto Sísmico, Rachaduras Rúnicas e Redução de Ataque (0.50 -> 1.0)
        const impactAt = 0.48;
        const preImpactT = Math.min(1, progress / impactAt);
        const postImpactT = progress > impactAt ? (progress - impactAt) / (1 - impactAt) : 0;

        // Tremor de tela sísmico no impacto
        const quakeX = progress >= impactAt && postImpactT < 0.45 ? Math.sin(timeSec * 85) * 11 * (1 - postImpactT * 2) : 0;
        const quakeY = progress >= impactAt && postImpactT < 0.45 ? Math.cos(timeSec * 78) * 9 * (1 - postImpactT * 2) : 0;

        ctx.save();
        ctx.translate(quakeX, quakeY);

        // Sombra telúrica e círculo rúnico esmeralda se expandindo no chão sob a carta alvo
        const shadowScale = progress < impactAt ? 0.35 + preImpactT * 0.65 : 1 + postImpactT * 0.25;
        ctx.save();
        ctx.translate(targetX, targetY + 18);
        ctx.scale(1.35 * shadowScale, 0.55 * shadowScale);
        ctx.globalAlpha = masterAlpha * 0.85;
        const groundGrad = ctx.createRadialGradient(0, 0, 10, 0, 0, 110);
        groundGrad.addColorStop(0, 'rgba(6, 78, 59, 0.9)');
        groundGrad.addColorStop(0.6, 'rgba(16, 185, 129, 0.45)');
        groundGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = groundGrad;
        ctx.beginPath();
        ctx.arc(0, 0, 110, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 3;
        ctx.setLineDash([12, 8]);
        ctx.beginPath();
        ctx.arc(0, 0, 82, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Posição vertical da Grande Rocha Mágica
        const startRockY = targetY - 290;
        const dropCurve = preImpactT < 0.55
          ? (preImpactT / 0.55) * 0.18 // flutuação pesada concentrando magia
          : 0.18 + Math.pow((preImpactT - 0.55) / 0.45, 2.6) * 0.82; // queda esmagadora
        const rockY = startRockY + (targetY - startRockY) * dropCurve;
        const rockScale = progress < impactAt
          ? 0.55 + preImpactT * 0.55
          : Math.max(0.85, 1.10 - postImpactT * 0.2);
        const rockAlpha = progress < 0.78 ? masterAlpha : Math.max(0, (1 - (progress - 0.78) / 0.22) * masterAlpha);

        // Pedregulhos orbitais levitando em torno da Rocha Mágica
        if (progress < 0.62) {
          for (let m = 0; m < 6; m++) {
            const orbitAng = timeSec * 3.2 + (m * Math.PI) / 3;
            const ox = targetX + Math.cos(orbitAng) * 95 * rockScale;
            const oy = rockY + Math.sin(orbitAng) * 36 * rockScale;
            ctx.save();
            ctx.translate(ox, oy);
            ctx.rotate(timeSec * 4 + m);
            ctx.globalAlpha = rockAlpha * 0.9;
            ctx.fillStyle = '#57534e';
            ctx.strokeStyle = '#34d399';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(0, -10);
            ctx.lineTo(11, -3);
            ctx.lineTo(8, 9);
            ctx.lineTo(-9, 8);
            ctx.lineTo(-11, -4);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }
        }

        // Desenha a GRANDE ROCHA MÁGICA (Colossal Monólito Facetado com Cristais e Runas Brilhantes)
        if (rockAlpha > 0.02) {
          ctx.save();
          ctx.translate(targetX, rockY);
          ctx.scale(rockScale, rockScale);
          ctx.rotate(progress < impactAt ? Math.sin(timeSec * 5) * 0.08 : 0.06);
          ctx.globalAlpha = rockAlpha;

          // Aura Mágica Esmeralda/Âmbar ao redor do Rochedo
          ctx.shadowColor = '#10b981';
          ctx.shadowBlur = 34;

          // Corpo principal da Grande Rocha Mágica (polígono facetado irregular de pedra ancestral)
          const rockGrad = ctx.createRadialGradient(-22, -26, 12, 0, 0, 96);
          rockGrad.addColorStop(0, '#78716c');
          rockGrad.addColorStop(0.55, '#44403c');
          rockGrad.addColorStop(1, '#1c1917');
          ctx.fillStyle = rockGrad;
          ctx.strokeStyle = '#6ee7b7';
          ctx.lineWidth = 3;

          ctx.beginPath();
          ctx.moveTo(0, -82);
          ctx.lineTo(52, -64);
          ctx.lineTo(84, -18);
          ctx.lineTo(74, 42);
          ctx.lineTo(28, 76);
          ctx.lineTo(-34, 74);
          ctx.lineTo(-78, 36);
          ctx.lineTo(-82, -24);
          ctx.lineTo(-46, -68);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Facetas internas de sombreamento da rocha
          ctx.fillStyle = 'rgba(28, 25, 23, 0.55)';
          ctx.beginPath();
          ctx.moveTo(0, -82);
          ctx.lineTo(14, -10);
          ctx.lineTo(74, 42);
          ctx.lineTo(28, 76);
          ctx.lineTo(-34, 74);
          ctx.lineTo(-18, 8);
          ctx.closePath();
          ctx.fill();

          // Veios de Magia Telúrica e Runas Cravadas na Rocha (brilho esmeralda e dourado)
          ctx.strokeStyle = '#34d399';
          ctx.lineWidth = 3.5;
          ctx.shadowColor = '#10b981';
          ctx.shadowBlur = 20;
          ctx.beginPath();
          // Fissura mágica central
          ctx.moveTo(-38, -42);
          ctx.lineTo(-8, -12);
          ctx.lineTo(12, -24);
          ctx.lineTo(38, 14);
          ctx.moveTo(-8, -12);
          ctx.lineTo(-22, 32);
          ctx.lineTo(14, 48);
          ctx.stroke();

          // Runa Ancestral da Terra brilhando no centro da rocha
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.moveTo(0, -34);
          ctx.lineTo(24, 0);
          ctx.lineTo(0, 34);
          ctx.lineTo(-24, 0);
          ctx.closePath();
          ctx.moveTo(-14, 0);
          ctx.lineTo(14, 0);
          ctx.stroke();

          // Cristais Mágicos incrustados nas bordas do Rochedo
          const crystalCoords = [
            { x: -48, y: -38, rot: -0.6 },
            { x: 52, y: -28, rot: 0.55 },
            { x: -42, y: 28, rot: -2.2 },
            { x: 44, y: 32, rot: 2.1 },
          ];
          crystalCoords.forEach((c) => {
            ctx.save();
            ctx.translate(c.x, c.y);
            ctx.rotate(c.rot);
            ctx.fillStyle = '#34d399';
            ctx.strokeStyle = '#ecfdf5';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(0, -18);
            ctx.lineTo(9, 0);
            ctx.lineTo(5, 14);
            ctx.lineTo(-5, 14);
            ctx.lineTo(-9, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          });

          ctx.restore();
        }

        // Onda de Choque Sísmica, Fissuras Tectônicas e Estilhaços de Rocha Mágica após o impacto (progress >= impactAt)
        if (progress >= impactAt) {
          drawCardHighlight(targetX, targetY, '#10b981', (1 - postImpactT * 0.4) * masterAlpha);

          // Fissuras tectônicas esmeralda-magma irradiando da cratera
          for (let cr = 0; cr < 7; cr++) {
            const ang = (cr / 7) * Math.PI * 2 + 0.35;
            const len = 35 + Math.min(1, postImpactT * 2.2) * (105 + (cr % 3) * 28);
            ctx.save();
            ctx.globalAlpha = (1 - postImpactT * 0.75) * masterAlpha;
            ctx.strokeStyle = cr % 2 === 0 ? '#34d399' : '#fbbf24';
            ctx.lineWidth = 4 * (1 - postImpactT * 0.5);
            ctx.shadowColor = '#10b981';
            ctx.shadowBlur = 16;
            ctx.beginPath();
            ctx.moveTo(targetX, targetY + 12);
            const midX = targetX + Math.cos(ang + 0.14) * len * 0.52;
            const midY = targetY + 12 + Math.sin(ang + 0.14) * len * 0.38;
            const endX = targetX + Math.cos(ang) * len;
            const endY = targetY + 12 + Math.sin(ang) * len * 0.68;
            ctx.lineTo(midX, midY);
            ctx.lineTo(endX, endY);
            ctx.stroke();
            ctx.restore();
          }

          // Anéis de choque telúrico
          for (let r = 0; r < 3; r++) {
            const ringT = Math.min(1, Math.max(0, postImpactT - r * 0.11));
            ctx.save();
            ctx.globalAlpha = (1 - ringT) * masterAlpha;
            ctx.strokeStyle = r === 0 ? '#34d399' : r === 1 ? '#fbbf24' : '#a7f3d0';
            ctx.lineWidth = (7 - r * 2) * (1 - ringT);
            ctx.shadowColor = '#10b981';
            ctx.shadowBlur = 24;
            ctx.beginPath();
            ctx.arc(targetX, targetY, 32 + ringT * 195, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }

          // Fragmentos de rocha e cristais mágicos explodindo radialmente
          for (let f = 0; f < 20; f++) {
            const p = particles[f % particles.length];
            const dist = 28 + postImpactT * (110 + p.dist * 0.95);
            const fx = targetX + Math.cos(p.angle + f * 0.2) * dist;
            const fy = targetY + Math.sin(p.angle + f * 0.2) * dist + postImpactT * postImpactT * 52;
            ctx.save();
            ctx.translate(fx, fy);
            ctx.rotate(timeSec * 7 + f);
            ctx.globalAlpha = (1 - postImpactT) * masterAlpha;
            ctx.fillStyle = f % 3 === 0 ? '#34d399' : f % 3 === 1 ? '#78716c' : '#fbbf24';
            ctx.strokeStyle = '#1c1917';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(0, -10);
            ctx.lineTo(11, -2);
            ctx.lineTo(7, 10);
            ctx.lineTo(-9, 8);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }

          drawFloatingBadge(
            targetX,
            targetY + cardH * 0.62,
            '🪨✨ ROCHEDO MÁGICO · -5 DANO & -25% ATAQUE!',
            '#10b981',
            '#d1fae5',
            masterAlpha
          );
        }

        ctx.restore();
      } else if (vfx.skillType === 'm_destino_fatal') {
        // DESTINO FATAL (Tier 3 Modernizado): Veredito Carmesim & Lâmina do Ceifador
        const reduceMotion =
          typeof window !== 'undefined' &&
          window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        const shake1 =
          !reduceMotion && progress >= 0.30 && progress <= 0.44
            ? Math.sin(timeSec * 88) * 6.5 * (1 - (progress - 0.30) / 0.14)
            : 0;
        const shake2 =
          !reduceMotion && progress >= 0.48 && progress <= 0.64
            ? Math.cos(timeSec * 94) * 7.5 * (1 - (progress - 0.48) / 0.16)
            : 0;
        const tx = targetX + shake1 + shake2;
        const ty = targetY + (shake1 - shake2) * 0.45;

        const lockT = Math.min(1, progress / 0.28);
        const lockEase = 1 - Math.pow(1 - lockT, 3);
        const shatterT = Math.max(0, Math.min(1, (progress - 0.56) / 0.44));
        const sealRadius = Math.max(cardW, cardH) * (0.76 - 0.14 * lockEase);

        drawCardHighlight(tx, ty, '#ef4444', masterAlpha * (1 - shatterT * 0.7));

        // Véu de eclipse carmesim-obsidiana colapsando sobre a unidade condenada
        const eclipseGrad = ctx.createRadialGradient(tx, ty, 6, tx, ty, cardW * 1.68);
        eclipseGrad.addColorStop(0, `rgba(220, 38, 38, ${0.58 * masterAlpha})`);
        eclipseGrad.addColorStop(0.42, `rgba(127, 29, 29, ${0.46 * masterAlpha})`);
        eclipseGrad.addColorStop(0.76, `rgba(20, 4, 8, ${0.42 * masterAlpha})`);
        eclipseGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = eclipseGrad;
        ctx.beginPath();
        ctx.arc(tx, ty, cardW * 1.68, 0, Math.PI * 2);
        ctx.fill();

        // FASE 1: Halo de Veredito Carmesim + Mira Guilhotina + Runas da Sentença (desaparece ao estilhaçar)
        if (shatterT < 0.85) {
          const haloAlpha = (1 - shatterT / 0.85) * masterAlpha;
          ctx.save();
          ctx.translate(tx, ty);
          ctx.globalAlpha = haloAlpha;

          // Anel externo serrilhado de sentença
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 3.2;
          ctx.shadowColor = '#dc2626';
          ctx.shadowBlur = 24;
          ctx.beginPath();
          ctx.arc(0, 0, sealRadius, 0, Math.PI * 2);
          ctx.stroke();

          ctx.setLineDash([12, 8]);
          ctx.strokeStyle = '#fca5a5';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, sealRadius * 0.82, -timeSec * 2.2, -timeSec * 2.2 + Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);

          // 4 colchetes de mira guilhotina fechando sobre a carta
          const bracketR = sealRadius * (1.28 - 0.34 * lockEase);
          ctx.strokeStyle = '#fecaca';
          ctx.lineWidth = 3;
          for (let q = 0; q < 4; q++) {
            ctx.save();
            ctx.rotate((q * Math.PI) / 2 + Math.PI / 4);
            ctx.beginPath();
            ctx.moveTo(bracketR - 18, -10);
            ctx.lineTo(bracketR, 0);
            ctx.lineTo(bracketR - 18, 10);
            ctx.stroke();
            ctx.restore();
          }

          // Runas da Sentença girando no perímetro
          const doomRunes = ['ᛟ', 'ᚦ', 'ᛉ', 'ᛞ', 'ᚺ', 'ᛇ', 'ᛊ', 'ᛏ'];
          ctx.save();
          ctx.rotate(timeSec * 1.15);
          ctx.font = '900 15px Cinzel, serif';
          ctx.fillStyle = '#fecaca';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          for (let i = 0; i < doomRunes.length; i++) {
            const a = (i * Math.PI * 2) / doomRunes.length;
            ctx.fillText(doomRunes[i], Math.cos(a) * (sealRadius * 0.91), Math.sin(a) * (sealRadius * 0.91));
          }
          ctx.restore();
          ctx.restore();
        }

        // FASE 2: Primeiro Corte Curvo de Foice do Ceifador (0.26 -> 0.56)
        if (progress >= 0.26) {
          const s1 = Math.min(1, (progress - 0.26) / 0.22);
          const s1Fade = progress > 0.72 ? Math.max(0, 1 - (progress - 0.72) / 0.28) : 1;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = masterAlpha * s1Fade;

          // Rastro crescente carmesim da foice
          const span = Math.max(cardW, cardH) * 0.96;
          const x0 = tx - span;
          const y0 = ty - span * 0.85;
          const x1 = tx - span + span * 2 * s1;
          const y1 = ty - span * 0.85 + span * 1.7 * s1;
          const ctrlX = tx + 34;
          const ctrlY = ty - 38;

          ctx.strokeStyle = '#dc2626';
          ctx.lineWidth = 22 * (1 - s1 * 0.35);
          ctx.lineCap = 'round';
          ctx.shadowColor = '#ef4444';
          ctx.shadowBlur = 36;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.quadraticCurveTo(
            x0 + (ctrlX - x0) * s1,
            y0 + (ctrlY - y0) * s1,
            x1,
            y1
          );
          ctx.stroke();

          // Fio branco-incandescente da lâmina
          ctx.strokeStyle = '#fff1f2';
          ctx.lineWidth = 6.5 * (1 - s1 * 0.3);
          ctx.shadowColor = '#fca5a5';
          ctx.shadowBlur = 20;
          ctx.stroke();
          ctx.restore();
        }

        // FASE 3: Segundo Corte Cruzado da Guilhotina formando a Marca X Incandescente (0.44 -> 0.74)
        if (progress >= 0.44) {
          const s2 = Math.min(1, (progress - 0.44) / 0.20);
          const s2Fade = progress > 0.76 ? Math.max(0, 1 - (progress - 0.76) / 0.24) : 1;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = masterAlpha * s2Fade;

          const span = Math.max(cardW, cardH) * 0.96;
          const x0 = tx + span;
          const y0 = ty - span * 0.85;
          const x1 = tx + span - span * 2 * s2;
          const y1 = ty - span * 0.85 + span * 1.7 * s2;
          const ctrlX = tx - 34;
          const ctrlY = ty - 34;

          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 20 * (1 - s2 * 0.3);
          ctx.lineCap = 'round';
          ctx.shadowColor = '#dc2626';
          ctx.shadowBlur = 38;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.quadraticCurveTo(
            x0 + (ctrlX - x0) * s2,
            y0 + (ctrlY - y0) * s2,
            x1,
            y1
          );
          ctx.stroke();

          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 6 * (1 - s2 * 0.25);
          ctx.shadowColor = '#fecaca';
          ctx.shadowBlur = 22;
          ctx.stroke();

          // Clarão branco-ouro no cruzamento da sentença
          if (s2 > 0.45) {
            const flashK = 1 - Math.abs(s2 - 0.75) / 0.4;
            drawFourPointStar(
              tx,
              ty,
              46 * Math.max(0.25, flashK),
              '#fff7ed',
              timeSec * 6
            );
          }
          ctx.restore();
        }

        // FASE 4: Estilhaçamento do Selo em fragmentos obsidiana & rubi + ondas gêmeas (0.56 -> 1.0)
        if (shatterT > 0) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = (1 - shatterT) * masterAlpha;
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 6.5 * (1 - shatterT * 0.7);
          ctx.shadowColor = '#dc2626';
          ctx.shadowBlur = 28;
          ctx.beginPath();
          ctx.arc(tx, ty, 24 + shatterT * (cardW * 1.55), 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = '#fde68a';
          ctx.lineWidth = 3 * (1 - shatterT * 0.7);
          ctx.beginPath();
          ctx.arc(tx, ty, 12 + shatterT * (cardW * 1.12), 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();

          // Fragmentos cristalinos obsidiana e sangue-rubi voando do centro
          for (let sh = 0; sh < 22; sh++) {
            const p = particles[sh];
            const dist = 16 + shatterT * (85 + p.dist * 1.05);
            const sx = tx + Math.cos(p.angle) * dist;
            const sy = ty + Math.sin(p.angle) * dist + shatterT * shatterT * 38;
            const shAlpha = (1 - shatterT) * masterAlpha;
            if (shAlpha <= 0.02) continue;
            ctx.save();
            ctx.translate(sx, sy);
            ctx.rotate(p.phase + shatterT * (sh % 2 === 0 ? 7.5 : -7.5));
            ctx.globalAlpha = shAlpha;
            ctx.fillStyle = sh % 3 === 0 ? '#18050a' : sh % 2 === 0 ? '#dc2626' : '#fca5a5';
            ctx.strokeStyle = '#fecaca';
            ctx.lineWidth = 1.2;
            const sz = (5 + (sh % 5) * 2.2) * (1 - shatterT * 0.35);
            ctx.beginPath();
            ctx.moveTo(0, -sz);
            ctx.lineTo(sz * 0.7, sz * 0.25);
            ctx.lineTo(-sz * 0.5, sz * 0.85);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }
        }

        drawFloatingBadge(
          targetX,
          targetY - cardH * 0.64,
          '💀 SENTENÇA: EXECUTAR (TIER ≤ 3)',
          '#ef4444',
          '#fee2e2',
          masterAlpha
        );
      } else if (vfx.skillType === 'token_centelha') {
        // Tier 4 Elevado: Clarão Sagrado Fulminante com pilar celestial, arcos elétricos dourados e halo octogonal
        drawCardHighlight(targetX, targetY, '#fde047', masterAlpha);
        const strikeT = Math.min(1, progress / 0.38);
        const burstT = Math.max(0, Math.min(1, (progress - 0.3) / 0.7));

        // Halo celeste Tier 4 atrás do alvo
        ctx.save();
        ctx.translate(targetX, targetY);
        ctx.rotate(timeSec * 1.4);
        ctx.globalAlpha = (0.72 - burstT * 0.25) * masterAlpha;
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2.5;
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 24;
        ctx.beginPath();
        ctx.arc(0, 0, cardW * 0.76, 0, Math.PI * 2);
        ctx.stroke();
        for (let r = 0; r < 8; r++) {
          const ra = (r * Math.PI) / 4;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ra) * (cardW * 0.62), Math.sin(ra) * (cardW * 0.62));
          ctx.lineTo(Math.cos(ra) * (cardW * 0.96), Math.sin(ra) * (cardW * 0.96));
          ctx.stroke();
        }
        ctx.restore();

        // Raio sagrado descendo dos céus
        ctx.save();
        ctx.globalAlpha = (1 - Math.max(0, progress - 0.55) / 0.45) * masterAlpha;
        const beamH = targetY + 20;
        ctx.strokeStyle = '#ffffff';
        ctx.shadowColor = '#fde047';
        ctx.shadowBlur = 32;
        ctx.lineWidth = 10 * (1 - progress * 0.45);
        ctx.beginPath();
        let prevX = targetX;
        let prevY = 0;
        ctx.moveTo(prevX, prevY);
        const steps = 10;
        for (let s = 1; s <= steps; s++) {
          const frac = Math.min(strikeT, s / steps);
          const curY = beamH * frac;
          const jitter = s === steps ? 0 : Math.sin(s * 3.7 + timeSec * 28) * 18 * (1 - s / steps);
          const curX = targetX + jitter;
          ctx.lineTo(curX, curY);
          if (frac >= strikeT) break;
        }
        ctx.stroke();
        ctx.restore();

        // Ondas de choque douradas + faíscas angulares
        if (progress > 0.25) {
          for (let ring = 0; ring < 2; ring++) {
            const rt = Math.max(0, Math.min(1, (burstT - ring * 0.14) / 0.86));
            ctx.save();
            ctx.globalAlpha = (1 - rt) * masterAlpha;
            ctx.strokeStyle = ring === 0 ? '#fef08a' : '#f59e0b';
            ctx.lineWidth = 4 * (1 - rt);
            ctx.shadowColor = '#fbbf24';
            ctx.shadowBlur = 22;
            ctx.beginPath();
            ctx.arc(targetX, targetY, 24 + rt * 155, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
          for (let s = 0; s < 14; s++) {
            const sa = (s * Math.PI * 2) / 14 + timeSec * 2.2;
            const sd = 24 + burstT * 135;
            drawFourPointStar(
              targetX + Math.cos(sa) * sd,
              targetY + Math.sin(sa) * sd,
              11 * (1 - burstT * 0.65),
              s % 2 === 0 ? '#ffffff' : '#fbbf24',
              sa
            );
          }
        }
        drawFloatingBadge(targetX, targetY - cardH * 0.64, '✨⚡ CENTELHA DIVINA!', '#fbbf24', '#fef3c7', masterAlpha);
      } else if (vfx.skillType === 'token_filho_da_luz') {
        // Tier 5 Elevado: Asas Douradas de Arcanjo + Coluna de Luz Restauradora + Mandala Celestial
        drawCardHighlight(targetX, targetY, '#fef08a', masterAlpha);
        const wingOpen = Math.max(0, Math.min(1, progress / 0.45));
        const wingEase = Math.max(0, 1 - Math.pow(1 - wingOpen, 3));

        // Coluna de luz ascendente (isolada em ctx.save/restore e com opacidade suave)
        ctx.save();
        const colHalfW = Math.max(48, cardW * 0.72);
        const colGrad = ctx.createLinearGradient(targetX - colHalfW, 0, targetX + colHalfW, 0);
        colGrad.addColorStop(0, 'transparent');
        colGrad.addColorStop(0.5, `rgba(254, 240, 138, ${0.30 * masterAlpha})`);
        colGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = colGrad;
        ctx.fillRect(targetX - colHalfW, 0, colHalfW * 2, height);
        ctx.restore();

        // Asas Celestiais Douradas no Canvas ao redor da carta
        if (wingEase > 0.02) {
          ctx.save();
          ctx.translate(targetX, targetY);
          ctx.globalAlpha = 0.92 * masterAlpha;
          ctx.shadowColor = '#fde047';
          ctx.shadowBlur = 24;
          for (const dir of [-1, 1]) {
            ctx.save();
            ctx.scale(dir * (0.4 + wingEase * 0.72), 0.75 + wingEase * 0.35);
            for (let f = 0; f < 4; f++) {
              const featherLen = Math.max(2, (115 - f * 18) * wingEase);
              const featherAngle = -0.58 + f * 0.28 + Math.sin(timeSec * 4 + f) * 0.04;
              ctx.save();
              ctx.translate(cardW * 0.35, -18 + f * 18);
              ctx.rotate(featherAngle);
              const fGrad = ctx.createLinearGradient(0, 0, featherLen, 0);
              fGrad.addColorStop(0, '#ffffff');
              fGrad.addColorStop(0.55, '#fef08a');
              fGrad.addColorStop(1, '#f59e0b');
              ctx.fillStyle = fGrad;
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.quadraticCurveTo(featherLen * 0.55, -18, featherLen, -6);
              ctx.quadraticCurveTo(featherLen * 0.55, 14, 0, 8);
              ctx.closePath();
              ctx.fill();
              ctx.restore();
            }
            ctx.restore();
          }
          ctx.restore();

          // Halo rotativo acima
          ctx.save();
          ctx.globalAlpha = masterAlpha;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 3;
          ctx.shadowColor = '#fde047';
          ctx.shadowBlur = 20;
          ctx.beginPath();
          ctx.ellipse(
            targetX,
            targetY - cardH * 0.56,
            Math.max(1, 44 * wingEase),
            Math.max(1, 10 * wingEase),
            0,
            0,
            Math.PI * 2
          );
          ctx.stroke();
          ctx.restore();
        }

        for (let i = 0; i < 16; i++) {
          const rise = (progress * 1.4 + i / 16) % 1;
          const px = targetX + Math.sin(timeSec * 3 + i) * (cardW * 0.55);
          const py = targetY + cardH * 0.5 - rise * (cardH * 1.15);
          drawFourPointStar(px, py, 9 * (1 - rise * 0.5), i % 3 === 0 ? '#6ee7b7' : '#fef08a', timeSec * 4 + i);
        }

        drawFloatingBadge(targetX, targetY - cardH * 0.72, '🪽✨ FILHO DA LUZ · 100% RESTAURADO!', '#fde047', '#fef9c3', masterAlpha);
      } else if (vfx.skillType === 'n_apoteose') {
        // APOTEOSE (MODERNIZADO): Ascensão Divina & Coroa de Glória
        const beamFade = Math.min(1, progress / 0.22) * masterAlpha;
        const crownDrop = 1 - Math.pow(1 - Math.min(1, progress / 0.58), 3);

        // 1. Feixe de Luz Celestial Crepuscular descendo do topo da tela
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const beamW = cardW * 1.15;
        const beamGrad = ctx.createLinearGradient(targetX - beamW, 0, targetX + beamW, 0);
        beamGrad.addColorStop(0, 'transparent');
        beamGrad.addColorStop(0.28, `rgba(253, 224, 71, ${0.14 * beamFade})`);
        beamGrad.addColorStop(0.5, `rgba(255, 251, 235, ${0.36 * beamFade})`);
        beamGrad.addColorStop(0.72, `rgba(253, 224, 71, ${0.14 * beamFade})`);
        beamGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = beamGrad;
        ctx.fillRect(targetX - beamW, 0, beamW * 2, targetY + cardH * 0.72);
        ctx.restore();

        // 2. Duas Mandalas Sagradas Douradas Contra-Rotativas atrás da carta
        ctx.save();
        ctx.translate(targetX, targetY);
        ctx.globalCompositeOperation = 'lighter';

        // Mandala externa (raios solares + círculo sagrado)
        ctx.save();
        ctx.rotate(timeSec * 0.9);
        ctx.globalAlpha = 0.82 * masterAlpha;
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.2;
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 22;
        const outerR = cardW * 0.92;
        ctx.beginPath();
        ctx.arc(0, 0, outerR, 0, Math.PI * 2);
        ctx.stroke();
        for (let ray = 0; ray < 12; ray++) {
          const ra = (ray * Math.PI * 2) / 12;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ra) * (outerR * 0.78), Math.sin(ra) * (outerR * 0.78));
          ctx.lineTo(Math.cos(ra) * (outerR * 1.12), Math.sin(ra) * (outerR * 1.12));
          ctx.stroke();
        }
        ctx.restore();

        // Mandala interna (estrela octogonal sagrada)
        ctx.save();
        ctx.rotate(-timeSec * 1.6);
        ctx.globalAlpha = 0.90 * masterAlpha;
        ctx.strokeStyle = '#fef9c3';
        ctx.lineWidth = 2.0;
        ctx.shadowColor = '#fbbf24';
        ctx.shadowBlur = 18;
        const innerR = cardW * 0.68;
        for (let sq = 0; sq < 2; sq++) {
          ctx.rotate(Math.PI / 4);
          ctx.strokeRect(-innerR * 0.7, -innerR * 0.7, innerR * 1.4, innerR * 1.4);
        }
        ctx.restore();
        ctx.restore();

        // 3. Coroa Divina Adornada com Joias Descendo sobre a Carta
        const crownY = targetY - cardH * 0.96 + crownDrop * (cardH * 0.40);
        ctx.save();
        ctx.translate(targetX, crownY);
        ctx.globalAlpha = masterAlpha;
        // Halo suave sob a coroa
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
        ctx.lineWidth = 2.5;
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 22;
        ctx.beginPath();
        ctx.ellipse(0, 12, 42, 9, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Corpo dourado da coroa de 3 pontas
        const crownGrad = ctx.createLinearGradient(-34, -22, 34, 10);
        crownGrad.addColorStop(0, '#f59e0b');
        crownGrad.addColorStop(0.5, '#fef08a');
        crownGrad.addColorStop(1, '#d97706');
        ctx.fillStyle = crownGrad;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-30, 8);
        ctx.lineTo(-34, -14);
        ctx.lineTo(-14, -2);
        ctx.lineTo(0, -24);
        ctx.lineTo(14, -2);
        ctx.lineTo(34, -14);
        ctx.lineTo(30, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Joias luminosas nas 3 pontas
        [
          { x: -34, y: -16 },
          { x: 0, y: -27 },
          { x: 34, y: -16 },
        ].forEach((gem) => {
          drawFourPointStar(gem.x, gem.y, 7.5, '#ffffff', timeSec * 4);
        });
        ctx.restore();

        // 4. Poeira Dourada Ascendente & Brilhos Celestiais
        for (let m = 0; m < 22; m++) {
          const rise = (progress * 1.5 + m / 22) % 1;
          const mx = targetX + Math.sin(timeSec * 2.5 + m * 1.4) * (cardW * 0.72);
          const my = targetY + cardH * 0.55 - rise * (cardH * 1.45);
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = Math.sin(rise * Math.PI) * masterAlpha;
          drawFourPointStar(mx, my, m % 3 === 0 ? 10 : 6.5, m % 2 === 0 ? '#ffffff' : '#fde047', timeSec * 4 + m);
          ctx.restore();
        }

        drawCardHighlight(targetX, targetY, '#fde047', masterAlpha);
        drawFloatingBadge(targetX, targetY - cardH * 0.64, '☀️🪽 APOTEOSE · CLASSE DIVINO!', '#fbbf24', '#fef3c7', masterAlpha);
      } else if (vfx.skillType === 'n_encantar') {
        // Infusão Arcana de Classe Mágico: Círculo rúnico violeta duplo + cristais mágicos convergindo
        drawCardHighlight(targetX, targetY, '#c084fc', masterAlpha);
        ctx.save();
        ctx.translate(targetX, targetY);
        ctx.rotate(timeSec * 2.2);
        ctx.globalAlpha = 0.85 * masterAlpha;
        ctx.strokeStyle = '#d8b4fe';
        ctx.lineWidth = 2.4;
        ctx.shadowColor = '#a855f7';
        ctx.shadowBlur = 22;
        const rHex = cardW * 0.72;
        ctx.beginPath();
        ctx.arc(0, 0, rHex, 0, Math.PI * 2);
        ctx.stroke();
        for (let tri = 0; tri < 2; tri++) {
          ctx.beginPath();
          for (let v = 0; v < 3; v++) {
            const va = tri * (Math.PI / 3) + (v * Math.PI * 2) / 3;
            const vx = Math.cos(va) * rHex;
            const vy = Math.sin(va) * rHex;
            if (v === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.closePath();
          ctx.stroke();
        }
        ctx.restore();
        for (let s = 0; s < 10; s++) {
          const sa = -timeSec * 3.8 + (s * Math.PI * 2) / 10;
          const dist = cardW * 0.85 * (1 - progress * 0.45);
          drawFourPointStar(targetX + Math.cos(sa) * dist, targetY + Math.sin(sa) * dist, 10, s % 2 === 0 ? '#e9d5ff' : '#a855f7', sa);
        }
        drawFloatingBadge(targetX, targetY - cardH * 0.64, '🔮 CLASSE MÁGICO CONCEDIDA!', '#c084fc', '#f3e8ff', masterAlpha);
      } else if (vfx.skillType === 'g_oceanico') {
        // OCEÂNICO (MODERNIZADO): Maelstrom Abissal & Maré Cristalina
        drawCardHighlight(targetX, targetY, '#38bdf8', masterAlpha);

        // 1. Profundidade Abissal + Correntes Espirais Hidrodinâmicas
        const seaGlow = ctx.createRadialGradient(targetX, targetY, 10, targetX, targetY, cardW * 1.48);
        seaGlow.addColorStop(0, `rgba(186, 230, 253, ${0.38 * masterAlpha})`);
        seaGlow.addColorStop(0.5, `rgba(14, 165, 233, ${0.28 * masterAlpha})`);
        seaGlow.addColorStop(1, 'transparent');
        ctx.fillStyle = seaGlow;
        ctx.beginPath();
        ctx.arc(targetX, targetY, cardW * 1.48, 0, Math.PI * 2);
        ctx.fill();

        // 4 braços espirais de maré envolvendo a unidade
        ctx.save();
        ctx.translate(targetX, targetY);
        ctx.globalCompositeOperation = 'lighter';
        for (let arm = 0; arm < 4; arm++) {
          const baseAng = timeSec * 3.8 + (arm * Math.PI) / 2;
          ctx.beginPath();
          for (let step = 0; step <= 28; step++) {
            const frac = step / 28;
            const ang = baseAng + frac * 3.1;
            const rad = 18 + frac * (cardW * 0.96);
            const sx = Math.cos(ang) * rad;
            const sy = Math.sin(ang) * rad * 0.82;
            if (step === 0) ctx.moveTo(sx, sy);
            else ctx.lineTo(sx, sy);
          }
          ctx.strokeStyle = arm % 2 === 0 ? '#7dd3fc' : '#0284c7';
          ctx.globalAlpha = masterAlpha * 0.72;
          ctx.lineWidth = arm % 2 === 0 ? 4.2 : 6.0;
          ctx.lineCap = 'round';
          ctx.shadowColor = '#38bdf8';
          ctx.shadowBlur = 18;
          ctx.stroke();
        }
        ctx.restore();

        // 2. Anéis Cáusticos de Refração Cristalina
        for (let w = 0; w < 3; w++) {
          const waveT = (progress * 1.25 + w * 0.33) % 1;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = (1 - waveT) * 0.78 * masterAlpha;
          ctx.strokeStyle = w % 2 === 0 ? '#e0f2fe' : '#38bdf8';
          ctx.lineWidth = 3.2 * (1 - waveT * 0.5);
          ctx.shadowColor = '#0ea5e9';
          ctx.shadowBlur = 18;
          ctx.beginPath();
          ctx.ellipse(
            targetX,
            targetY,
            26 + waveT * 124,
            (26 + waveT * 124) * 0.64,
            Math.sin(timeSec * 2 + w) * 0.18,
            0,
            Math.PI * 2
          );
          ctx.stroke();
          ctx.restore();
        }

        // 3. Gotas Alongadas em Órbita & Spray Marinho
        for (let d = 0; d < 20; d++) {
          const da = timeSec * 4.6 + (d * Math.PI * 2) / 20;
          const dr = cardW * 0.50 + Math.sin(timeSec * 5 + d) * 24;
          const dx = targetX + Math.cos(da) * dr;
          const dy = targetY + Math.sin(da) * (dr * 0.82);
          ctx.save();
          ctx.translate(dx, dy);
          ctx.rotate(da + Math.PI / 2);
          ctx.globalAlpha = 0.9 * masterAlpha;
          ctx.fillStyle = d % 3 === 0 ? '#ffffff' : d % 2 === 0 ? '#bae6fd' : '#38bdf8';
          ctx.shadowColor = '#0ea5e9';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.moveTo(0, -8);
          ctx.quadraticCurveTo(4.5, 2, 0, 7);
          ctx.quadraticCurveTo(-4.5, 2, 0, -8);
          ctx.fill();
          ctx.restore();
        }

        // 4. Emblema Translúcido de Tridente Oceânico coroando o surto
        if (progress >= 0.22 && progress <= 0.88) {
          const triAlpha = Math.sin(((progress - 0.22) / 0.66) * Math.PI) * masterAlpha * 0.78;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.translate(targetX, targetY);
          ctx.globalAlpha = triAlpha;
          ctx.strokeStyle = '#e0f2fe';
          ctx.lineWidth = 2.8;
          ctx.lineCap = 'round';
          ctx.shadowColor = '#38bdf8';
          ctx.shadowBlur = 18;
          ctx.beginPath();
          ctx.moveTo(0, 32);
          ctx.lineTo(0, -34);
          ctx.moveTo(-20, -24);
          ctx.quadraticCurveTo(-20, -4, 0, -4);
          ctx.quadraticCurveTo(20, -4, 20, -24);
          ctx.stroke();
          ctx.restore();
        }

        drawFloatingBadge(targetX, targetY - cardH * 0.64, '💧🌊 CLASSE ÁGUA CONCEDIDA!', '#38bdf8', '#e0f2fe', masterAlpha);
      } else if (vfx.skillType === 'g_toque_igneo') {
        // Forja Solar das Chamas Vivas: Vórtice de brasas e selo incandescente de Fogo
        drawCardHighlight(targetX, targetY, '#fb923c', masterAlpha);
        const fireGrad = ctx.createRadialGradient(targetX, targetY, 10, targetX, targetY, cardW * 1.1);
        fireGrad.addColorStop(0, `rgba(253, 186, 116, ${0.48 * masterAlpha})`);
        fireGrad.addColorStop(0.55, `rgba(234, 88, 12, ${0.35 * masterAlpha})`);
        fireGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = fireGrad;
        ctx.beginPath();
        ctx.arc(targetX, targetY, cardW * 1.1, 0, Math.PI * 2);
        ctx.fill();

        for (let f = 0; f < 16; f++) {
          const rise = ((progress * 1.6 + f / 16) % 1);
          const angle = f * 0.8 + timeSec * 5;
          const fx = targetX + Math.cos(angle) * (cardW * 0.48 * (1 - rise * 0.3));
          const fy = targetY + cardH * 0.45 - rise * (cardH * 1.1);
          ctx.save();
          ctx.globalAlpha = (1 - rise) * masterAlpha;
          ctx.fillStyle = f % 2 === 0 ? '#fed7aa' : '#f97316';
          ctx.shadowColor = '#ea580c';
          ctx.shadowBlur = 16;
          ctx.beginPath();
          ctx.arc(fx, fy, 6 * (1 - rise * 0.5), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        drawFloatingBadge(targetX, targetY - cardH * 0.64, '🔥 CLASSE FOGO CONCEDIDA!', '#f97316', '#ffedd5', masterAlpha);
      } else if (vfx.skillType === 'n_forca_natureza') {
        // FORÇA DA NATUREZA (MODERNIZADO): Raízes Ancestrais & Florescimento Telúrico
        const growT = 1 - Math.pow(1 - Math.min(1, progress / 0.45), 3);
        const baseY = targetY + cardH * 0.52;

        // 1. Fissuras Telúricas Esmeralda & Anel de Terra Pulsante sob a Carta
        ctx.save();
        const earthGlow = ctx.createRadialGradient(targetX, baseY, 8, targetX, baseY, cardW * 1.35);
        earthGlow.addColorStop(0, `rgba(110, 231, 183, ${0.46 * masterAlpha})`);
        earthGlow.addColorStop(0.55, `rgba(16, 185, 129, ${0.26 * masterAlpha})`);
        earthGlow.addColorStop(1, 'transparent');
        ctx.fillStyle = earthGlow;
        ctx.beginPath();
        ctx.ellipse(targetX, baseY, cardW * 1.35, 36, 0, 0, Math.PI * 2);
        ctx.fill();

        for (let r = 0; r < 2; r++) {
          const rt = (progress * 1.3 + r * 0.45) % 1;
          ctx.globalAlpha = (1 - rt) * 0.8 * masterAlpha;
          ctx.strokeStyle = r === 0 ? '#6ee7b7' : '#a3e635';
          ctx.lineWidth = 3.2 * (1 - rt);
          ctx.shadowColor = '#10b981';
          ctx.shadowBlur = 16;
          ctx.beginPath();
          ctx.ellipse(targetX, baseY, 24 + rt * (cardW * 1.15), 10 + rt * 28, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();

        // 2. Raízes e Cipós Orgânicos Envolvendo a Moldura da Carta
        ctx.save();
        ctx.globalAlpha = masterAlpha * 0.92;
        ctx.lineCap = 'round';
        for (let v = 0; v < 4; v++) {
          const side = v % 2 === 0 ? -1 : 1;
          const tier = v < 2 ? 0 : 1;
          const vineSteps = 22;
          const maxSteps = Math.max(2, Math.floor(vineSteps * growT));
          ctx.beginPath();
          for (let s = 0; s <= maxSteps; s++) {
            const frac = s / vineSteps;
            const vx =
              targetX +
              side * (cardW * (0.48 + tier * 0.14) + Math.sin(frac * Math.PI * 2.5 + v) * 14);
            const vy = baseY - frac * (cardH * 1.06);
            if (s === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.strokeStyle = tier === 0 ? '#065f46' : '#10b981';
          ctx.lineWidth = tier === 0 ? 6.5 : 3.4;
          ctx.shadowColor = '#34d399';
          ctx.shadowBlur = 14;
          ctx.stroke();

          // Veia luminosa esmeralda correndo pela raiz
          ctx.strokeStyle = '#a7f3d0';
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
        ctx.restore();

        // 3. Fragmentos de Rocha/Jade Levitando ao Redor
        for (let st = 0; st < 8; st++) {
          const sa = timeSec * 1.7 + (st * Math.PI * 2) / 8;
          const sr = cardW * 0.72 + (st % 2) * 18;
          const rx = targetX + Math.cos(sa) * sr;
          const ry = targetY + Math.sin(sa) * (cardH * 0.36) - growT * 18;
          ctx.save();
          ctx.translate(rx, ry);
          ctx.rotate(timeSec * 2 + st);
          ctx.globalAlpha = masterAlpha * 0.88;
          ctx.fillStyle = st % 2 === 0 ? '#047857' : '#34d399';
          ctx.strokeStyle = '#d1fae5';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(0, -8);
          ctx.lineTo(6, -2);
          ctx.lineTo(4, 7);
          ctx.lineTo(-5, 6);
          ctx.lineTo(-7, -3);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        // 4. Folhas Detalhadas com Nervura Central Espiralando para Cima
        for (let l = 0; l < 16; l++) {
          const rise = (progress * 1.35 + l / 16) % 1;
          const la = timeSec * 3.4 + (l * Math.PI * 2) / 16;
          const lr = cardW * (0.48 + (1 - rise) * 0.34);
          const lx = targetX + Math.cos(la) * lr;
          const ly = targetY + cardH * 0.45 - rise * (cardH * 1.15);
          ctx.save();
          ctx.translate(lx, ly);
          ctx.rotate(la + Math.PI / 3);
          ctx.globalAlpha = Math.sin(rise * Math.PI) * masterAlpha;
          ctx.fillStyle = l % 2 === 0 ? '#6ee7b7' : '#a3e635';
          ctx.shadowColor = '#10b981';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.moveTo(0, -10);
          ctx.quadraticCurveTo(7, 0, 0, 10);
          ctx.quadraticCurveTo(-7, 0, 0, -10);
          ctx.fill();
          ctx.strokeStyle = '#ecfdf5';
          ctx.lineWidth = 1.0;
          ctx.beginPath();
          ctx.moveTo(0, -8);
          ctx.lineTo(0, 8);
          ctx.stroke();
          ctx.restore();
        }

        drawCardHighlight(targetX, targetY, '#34d399', masterAlpha);
        drawFloatingBadge(targetX, targetY - cardH * 0.64, '🌿🪨 CLASSE TELÚRICO CONCEDIDA!', '#10b981', '#d1fae5', masterAlpha);
      } else if (vfx.skillType === 'm_estatico') {
        // VOLTÁICO: Sobrecarga de Arco Voltáico (Polos + Raios Fractais Multi-Segmentados + Giroscópio de Corrente)
        const chargeP = Math.min(1, progress / 0.25);
        const surgeP = Math.max(0, Math.min(1, (progress - 0.20) / 0.55));
        const jitterTick = Math.floor(timeSec * 22);

        // Helper local determinístico para raios fractais multi-segmentados com ramificações
        const drawFractalBolt = (
          x1: number,
          y1: number,
          x2: number,
          y2: number,
          segments: number,
          jitter: number,
          seedOffset: number,
          color: string,
          widthCore: number
        ) => {
          const pts: { x: number; y: number }[] = [{ x: x1, y: y1 }];
          const dx = x2 - x1;
          const dy = y2 - y1;
          const dist = Math.hypot(dx, dy) || 1;
          const nx = -dy / dist;
          const ny = dx / dist;

          for (let s = 1; s < segments; s++) {
            const f = s / segments;
            const env = Math.sin(f * Math.PI);
            const wave = Math.sin(jitterTick * 13.7 + s * 4.9 + seedOffset) * jitter * env;
            pts.push({
              x: x1 + dx * f + nx * wave,
              y: y1 + dy * f + ny * wave,
            });
          }
          pts.push({ x: x2, y: y2 });

          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';

          // Aura externa
          ctx.strokeStyle = color;
          ctx.lineWidth = widthCore * 2.8;
          ctx.globalAlpha = masterAlpha * 0.42;
          ctx.shadowColor = color;
          ctx.shadowBlur = 18;
          ctx.beginPath();
          pts.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
          ctx.stroke();

          // Núcleo branco incandescente
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = widthCore;
          ctx.globalAlpha = masterAlpha * 0.95;
          ctx.shadowBlur = 8;
          ctx.stroke();

          // Ramificação secundária no meio do raio
          if (pts.length > 3) {
            const mid = pts[Math.floor(pts.length / 2)];
            const branchAng = Math.atan2(dy, dx) + (seedOffset % 2 === 0 ? 0.65 : -0.65);
            const bLen = dist * 0.28;
            ctx.strokeStyle = color;
            ctx.lineWidth = widthCore * 0.75;
            ctx.globalAlpha = masterAlpha * 0.68;
            ctx.beginPath();
            ctx.moveTo(mid.x, mid.y);
            ctx.lineTo(
              mid.x + Math.cos(branchAng) * (bLen * 0.55) + nx * 8,
              mid.y + Math.sin(branchAng) * (bLen * 0.55) + ny * 8
            );
            ctx.lineTo(mid.x + Math.cos(branchAng) * bLen, mid.y + Math.sin(branchAng) * bLen);
            ctx.stroke();
          }
          ctx.restore();
        };

        // A) Campo eletromagnético pulsante sob a unidade
        ctx.save();
        const emGrad = ctx.createRadialGradient(targetX, targetY, 8, targetX, targetY, cardW * 1.48);
        emGrad.addColorStop(0, `rgba(254, 240, 138, ${0.46 * masterAlpha})`);
        emGrad.addColorStop(0.45, `rgba(34, 211, 238, ${0.32 * masterAlpha})`);
        emGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = emGrad;
        ctx.beginPath();
        ctx.arc(targetX, targetY, cardW * 1.48, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // B) Giroscópio de Corrente: 2 anéis elípticos inclinados de plasma orbitando a carta
        for (let g = 0; g < 2; g++) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.translate(targetX, targetY);
          ctx.rotate((g === 0 ? 0.52 : -0.52) + Math.sin(timeSec * 3.5 + g) * 0.08);
          ctx.strokeStyle = g === 0 ? '#facc15' : '#38bdf8';
          ctx.lineWidth = 2.6;
          ctx.globalAlpha = masterAlpha * (0.65 + chargeP * 0.3);
          ctx.shadowColor = g === 0 ? '#eab308' : '#22d3ee';
          ctx.shadowBlur = 18;
          ctx.beginPath();
          ctx.ellipse(0, 0, cardW * (0.78 + g * 0.08), cardW * 0.28, 0, 0, Math.PI * 2);
          ctx.stroke();

          // Nódulos de carga percorrendo o anel
          const nodeA = timeSec * (g === 0 ? 7.2 : -6.6) + g * Math.PI;
          const nx = Math.cos(nodeA) * cardW * (0.78 + g * 0.08);
          const ny = Math.sin(nodeA) * cardW * 0.28;
          const ng = ctx.createRadialGradient(nx, ny, 1, nx, ny, 16);
          ng.addColorStop(0, '#ffffff');
          ng.addColorStop(0.5, g === 0 ? '#fde047' : '#67e8f9');
          ng.addColorStop(1, 'transparent');
          ctx.fillStyle = ng;
          ctx.beginPath();
          ctx.arc(nx, ny, 16, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // C) Polos de Ionização (Esquerda e Direita da carta) disparando arcos fractais
        const poleLeftX = targetX - cardW * 0.74;
        const poleRightX = targetX + cardW * 0.74;
        const poleTopY = targetY - cardH * 0.44;
        const poleBotY = targetY + cardH * 0.44;

        [
          { x: poleLeftX, y: targetY - 12, col: '#facc15' },
          { x: poleRightX, y: targetY + 12, col: '#22d3ee' },
        ].forEach((pole) => {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const pg = ctx.createRadialGradient(pole.x, pole.y, 1, pole.x, pole.y, 26 * chargeP);
          pg.addColorStop(0, '#ffffff');
          pg.addColorStop(0.45, pole.col);
          pg.addColorStop(1, 'transparent');
          ctx.fillStyle = pg;
          ctx.beginPath();
          ctx.arc(pole.x, pole.y, 26 * chargeP, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });

        // 5 Arcos fractais de alta voltagem cruzando e abraçando a carta
        drawFractalBolt(poleLeftX, targetY - 12, poleRightX, targetY + 12, 7, 22, 1, '#facc15', 2.4);
        drawFractalBolt(poleLeftX, targetY - 12, targetX, poleTopY, 6, 16, 2, '#38bdf8', 2.0);
        drawFractalBolt(poleRightX, targetY + 12, targetX, poleBotY, 6, 16, 3, '#fde047', 2.0);
        drawFractalBolt(targetX - cardW * 0.42, poleTopY, targetX + cardW * 0.42, poleBotY, 7, 20, 4, '#22d3ee', 2.1);
        drawFractalBolt(targetX + cardW * 0.42, poleTopY, targetX - cardW * 0.42, poleBotY, 7, 18, 5, '#facc15', 1.9);

        // D) Clarão e Emblema Central do Raio Voltáico selando a classe ELÉTRICO
        if (surgeP > 0) {
          const boltAlpha = Math.sin(surgeP * Math.PI) * masterAlpha;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.translate(targetX, targetY);
          ctx.scale(0.88 + surgeP * 0.24, 0.88 + surgeP * 0.24);
          ctx.globalAlpha = boltAlpha;
          ctx.fillStyle = '#fef08a';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.0;
          ctx.shadowColor = '#facc15';
          ctx.shadowBlur = 24;
          ctx.beginPath();
          ctx.moveTo(6, -36);
          ctx.lineTo(-16, 4);
          ctx.lineTo(-2, 4);
          ctx.lineTo(-10, 36);
          ctx.lineTo(18, -6);
          ctx.lineTo(3, -6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        // E) Centelhas ionizadas saltando ao redor da unidade
        for (let sp = 0; sp < 26; sp++) {
          const p = particles[sp];
          const a = p.angle + timeSec * 2.2;
          const dist = cardW * 0.45 + ((timeSec * 120 + sp * 17) % (cardW * 0.95));
          const sx = targetX + Math.cos(a) * dist;
          const sy = targetY + Math.sin(a) * (dist * 0.85);
          ctx.save();
          ctx.globalAlpha = masterAlpha * 0.85;
          ctx.fillStyle = sp % 2 === 0 ? '#fef08a' : '#67e8f9';
          ctx.shadowColor = '#facc15';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(sx, sy, 2.0 + (sp % 3) * 0.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        drawCardHighlight(targetX, targetY, '#facc15', masterAlpha * 0.95);
        drawFloatingBadge(targetX, targetY - cardH * 0.64, '⚡ VOLTÁICO · CLASSE ELÉTRICO', '#facc15', '#fef9c3', masterAlpha);
      } else if (vfx.skillType === 'm_nevasca') {
        // NEVASCA (MODERNIZADO): Tempestade Cristalina & Estrela Glacial
        const bloomT = 1 - Math.pow(1 - Math.min(1, progress / 0.34), 3);

        // 1. Névoa Ártica Volumétrica
        const frostGlow = ctx.createRadialGradient(targetX, targetY, 8, targetX, targetY, cardW * 1.5);
        frostGlow.addColorStop(0, `rgba(236, 254, 255, ${0.42 * masterAlpha})`);
        frostGlow.addColorStop(0.5, `rgba(34, 211, 238, ${0.24 * masterAlpha})`);
        frostGlow.addColorStop(1, 'transparent');
        ctx.fillStyle = frostGlow;
        ctx.beginPath();
        ctx.arc(targetX, targetY, cardW * 1.5, 0, Math.PI * 2);
        ctx.fill();

        // 2. Rajadas Diagonais de Vento Ártico em Alta Velocidade
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let g = 0; g < 10; g++) {
          const gt = (progress * 2.4 + g * 0.13) % 1;
          const gx = targetX - 150 + gt * 300;
          const gy = targetY - 95 + g * 20 + gt * 75;
          ctx.globalAlpha = Math.sin(gt * Math.PI) * masterAlpha * 0.58;
          ctx.strokeStyle = g % 2 === 0 ? '#ffffff' : '#67e8f9';
          ctx.lineWidth = g % 3 === 0 ? 2.6 : 1.5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(gx - 42, gy - 12);
          ctx.quadraticCurveTo(gx, gy - 4, gx + 42, gy + 12);
          ctx.stroke();
        }
        ctx.restore();

        // 3. Estrela Glacial Fractal Multi-Camadas (6 braços com 2 níveis de ramificações + hexágono prismático)
        ctx.save();
        ctx.translate(targetX, targetY);
        ctx.rotate(timeSec * 1.45);
        ctx.globalAlpha = 0.92 * masterAlpha;
        ctx.strokeStyle = '#ecfeff';
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.shadowColor = '#22d3ee';
        ctx.shadowBlur = 24;

        const armLen = cardW * 0.78 * bloomT;
        for (let arm = 0; arm < 6; arm++) {
          const aa = (arm * Math.PI) / 3;
          const ax = Math.cos(aa) * armLen;
          const ay = Math.sin(aa) * armLen;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(ax, ay);
          ctx.stroke();

          // Dois níveis de ramos cristalinos em cada braço
          [0.42, 0.70].forEach((ratio, idx) => {
            const bx = Math.cos(aa) * (armLen * ratio);
            const by = Math.sin(aa) * (armLen * ratio);
            const bLen = (idx === 0 ? 22 : 14) * bloomT;
            ctx.beginPath();
            ctx.moveTo(bx, by);
            ctx.lineTo(bx + Math.cos(aa + 0.72) * bLen, by + Math.sin(aa + 0.72) * bLen);
            ctx.moveTo(bx, by);
            ctx.lineTo(bx + Math.cos(aa - 0.72) * bLen, by + Math.sin(aa - 0.72) * bLen);
            ctx.stroke();
          });
        }

        // Hexágono prismático interno
        ctx.strokeStyle = '#67e8f9';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        for (let h = 0; h <= 6; h++) {
          const ha = (h * Math.PI) / 3;
          const hx = Math.cos(ha) * (armLen * 0.36);
          const hy = Math.sin(ha) * (armLen * 0.36);
          if (h === 0) ctx.moveTo(hx, hy);
          else ctx.lineTo(hx, hy);
        }
        ctx.stroke();
        drawFourPointStar(0, 0, 16 * bloomT, '#ffffff', -timeSec * 3);
        ctx.restore();

        // 4. Fragmentos Prismáticos de Gelo Orbitando a Tempestade
        for (let c = 0; c < 18; c++) {
          const ca = -timeSec * 4.2 + (c * Math.PI * 2) / 18;
          const cr = cardW * 0.58 + Math.sin(timeSec * 4.5 + c) * 24;
          const cxIce = targetX + Math.cos(ca) * cr;
          const cyIce = targetY + Math.sin(ca) * (cr * 0.88);
          ctx.save();
          ctx.translate(cxIce, cyIce);
          ctx.rotate(ca + timeSec * 2.5);
          ctx.globalAlpha = 0.9 * masterAlpha;
          ctx.fillStyle = c % 2 === 0 ? '#ffffff' : '#67e8f9';
          ctx.strokeStyle = '#cffafe';
          ctx.lineWidth = 1.0;
          ctx.shadowColor = '#22d3ee';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.moveTo(0, -8);
          ctx.lineTo(4.5, 0);
          ctx.lineTo(0, 8);
          ctx.lineTo(-4.5, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        drawCardHighlight(targetX, targetY, '#67e8f9', masterAlpha);
        drawFloatingBadge(targetX, targetY - cardH * 0.64, '❄️ CLASSE GELO CONCEDIDA!', '#67e8f9', '#ecfeff', masterAlpha);
      }

      } catch (err) {
        console.error('Erro na animação de habilidade:', err);
      }

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        finish();
      }
    };

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      completed = true;
      window.clearTimeout(safetyTimer);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [vfx?.id]);

  if (!vfx) return null;

  const meta = SKILL_META[vfx.skillType];

  const renderIcon = () => {
    switch (vfx.skillType) {
      case 'g_enganar':
        return <EyeOff size={20} className="text-purple-200" />;
      case 'm_moral':
        return <Crown size={20} className="text-amber-200" />;
      case 'n_labareda_solar':
        return <Flame size={20} className="text-orange-200" />;
      case 'g_desafio_real':
        return <Swords size={20} className="text-amber-200" />;
      case 'm_voto_caidos':
        return <Link2 size={20} className="text-slate-100" />;
      case 'n_destreza':
        return <Orbit size={20} className="text-teal-200" />;
      case 'n_voto_estrelas':
        return <Shield size={20} className="text-cyan-200" />;
      case 'g_voto_silencio':
        return <VolumeX size={20} className="text-fuchsia-200" />;
      case 'g_sabedoria_cosmica':
        return <Sparkles size={20} className="text-indigo-200" />;
      case 'm_chamado_vitoria':
        return <Crown size={20} className="text-amber-200" />;
      case 'm_fome_insaciavel':
        return <Droplets size={20} className="text-rose-300" />;
      case 'm_grao_mestre':
        return <Swords size={20} className="text-amber-200" />;
      case 'n_jurisdicao_de_saniel':
        return <Zap size={20} className="text-yellow-200" />;
      case 'm_letargia_lunar':
        return <Moon size={20} className="text-indigo-200" />;
      case 'g_soberania':
        return <Crown size={20} className="text-amber-200" />;
      case 'g_concessao_divina':
        return <Feather size={20} className="text-amber-100" />;
      case 'n_escolhido_estrelas':
        return <Star size={20} className="text-cyan-200" />;
      case 'n_voto_do_absoluto':
        return <Orbit size={20} className="text-purple-200" />;
      case 'n_veto_do_indomito':
        return <Gavel size={20} className="text-amber-200" />;
      case 'token_flecha_eletrica':
        return <Zap size={20} className="text-cyan-200" />;
      case 'token_fagulha_estelar':
        return <Sparkles size={20} className="text-sky-200" />;
      case 'g_rochedo':
        return <Mountain size={20} className="text-emerald-200" />;
      case 'cond_etereo':
        return <Sparkles size={20} className="text-cyan-200" />;
      case 'm_destino_fatal':
        return <Swords size={20} className="text-red-300" />;
      case 'token_centelha':
        return <Zap size={20} className="text-amber-200" />;
      case 'token_filho_da_luz':
        return <Feather size={20} className="text-yellow-100" />;
      case 'n_encantar':
        return <Sparkles size={20} className="text-purple-200" />;
      case 'g_oceanico':
        return <Droplets size={20} className="text-sky-200" />;
      case 'n_apoteose':
        return <Sun size={20} className="text-amber-200" />;
      case 'g_toque_igneo':
        return <Flame size={20} className="text-orange-200" />;
      case 'n_forca_natureza':
        return <Mountain size={20} className="text-emerald-200" />;
      case 'm_estatico':
        return <Zap size={20} className="text-yellow-200" />;
      case 'm_nevasca':
        return <Snowflake size={20} className="text-cyan-200" />;
    }
  };

  if (!vfx || isOff) return null;

  return (
    <div
      className="fixed inset-0 z-[95] pointer-events-none overflow-hidden select-none"
      style={{ zIndex: 95 }}
    >
      {/* Vinheta Temática da Habilidade (suavizada no modo estático) */}
      {!isStatic && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: meta.vignette,
          }}
        />
      )}

      {/* Canvas 60fps de Alta Precisão apenas no modo completo */}
      {!isStatic && <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />}

      {/* Banner Superior da Habilidade Ativada (Plaque estática nítida no modo leve) */}
      <div
        className={`absolute left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none ${
          isStatic ? 'top-[10%]' : 'top-[7%]'
        }`}
      >
        <div
          className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-2xl bg-slate-950/95 border-2 ${meta.borderColor} flex items-center gap-3 ${
            isStatic ? 'shadow-2xl' : 'backdrop-blur-md'
          }`}
          style={{
            boxShadow: isStatic ? `0 8px 26px rgba(0,0,0,0.85)` : `0 0 42px ${meta.glowColor}`,
          }}
        >
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white/10 border border-white/25 flex items-center justify-center shrink-0">
            {renderIcon()}
          </div>
          <div className="flex flex-col items-start">
            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-base font-serif font-black tracking-[0.14em] text-white uppercase">
                {meta.title}
              </span>
              <span className="text-stone-400">·</span>
              <span className={`text-[10px] sm:text-xs font-bold uppercase tracking-wider ${meta.textColor}`}>
                {meta.subtitle}
              </span>
            </div>
            <span className="text-[10px] sm:text-xs font-mono text-stone-200">
              {vfx.targetName ? `Alvo: ${vfx.targetName} · ` : ''}
              {meta.effectBadge}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

