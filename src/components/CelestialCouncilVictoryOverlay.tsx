import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CardInstance } from '../types/game';
import {
  getCardArtCandidates,
  advanceCardArtFallback,
  getThematicCardArt,
} from '../utils/cardVisuals';
import { useVisualPreferences } from '../utils/visualTheme';
import { isDivineDanielCard } from '../logic/combat';
import { X } from 'lucide-react';

export type CelestialCouncilStage =
  | 'summoning'
  | 'convergence'
  | 'ascension'
  | 'apotheosis';

export interface CelestialCouncilVictoryState {
  active: boolean;
  victor: 'player' | 'opponent';
  stage: CelestialCouncilStage;
  archangels: CardInstance[];
  isPreview?: boolean;
}

interface CelestialCouncilVictoryOverlayProps {
  state: CelestialCouncilVictoryState | null;
  playerName: string;
  opponentName: string;
  onSkipPreview?: () => void;
}

const ROMAN_TIERS: Record<number, string> = {
  1: 'I',
  2: 'II',
  3: 'III',
  4: 'IV',
  5: 'V',
};

const TIER_VIRTUES: Record<number, string> = {
  1: 'Alvorada',
  2: 'Firmeza',
  3: 'Justiça',
  4: 'Valor',
  5: 'Soberania',
};

const ARCH_OFFSETS_Y = [20, 6, 0, 6, 20];
const ARCH_ROTATIONS = [-5.5, -2.5, 0, 2.5, 5.5];
const ASTROLABE_TICKS = Array.from({ length: 72 }, (_, idx) => idx * 5);

interface StarPoint {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  color: string;
}

interface CelestialParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  kind: 'feather' | 'star' | 'mote' | 'spark';
  rot: number;
  vRot: number;
  swayPhase: number;
  hue: string;
}

interface ShockwaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  lineWidth: number;
  color: string;
  glow: string;
}

interface BeamTraveler {
  beamIndex: number;
  t: number;
  speed: number;
  size: number;
  color: string;
}

/**
 * Bespoke SVG Six-Winged Seraphic Crest (Ouro Forjado, Marfim e Azul Astral).
 * Replaces the old emoji core with multi-layered feathered wings and a forged solar-astral seal.
 */
const SeraphicCrestSVG: React.FC<{
  stage: CelestialCouncilStage;
  isStaticMode?: boolean;
}> = ({ stage, isStaticMode = false }) => {
  const showWings = isStaticMode || stage === 'ascension' || stage === 'apotheosis';
  const isPeak = isStaticMode || stage === 'apotheosis';
  const isConverging = !isStaticMode && stage === 'convergence';

  return (
    <div className="relative flex items-center justify-center w-[320px] h-[220px] sm:w-[560px] sm:h-[290px] md:w-[680px] md:h-[320px] select-none pointer-events-none">
      {/* Deep Astral-Gold Corona Glow behind the Crest */}
      <div
        className={`absolute w-52 h-52 sm:w-80 sm:h-80 rounded-full transition-all duration-1000 ${
          isPeak
            ? 'opacity-100 scale-125'
            : stage === 'ascension'
            ? 'opacity-90 scale-110'
            : isConverging
            ? 'opacity-70 scale-95'
            : 'opacity-30 scale-75'
        }`}
        style={{
          background:
            'radial-gradient(circle, rgba(255,251,235,0.58) 0%, rgba(251,191,36,0.34) 34%, rgba(96,165,250,0.18) 62%, rgba(5,8,22,0) 78%)',
        }}
      />

      {/* Ring 1: Outer Graduated Sacred Astrolabe */}
      <svg
        viewBox="0 0 440 440"
        className={`absolute w-[230px] h-[230px] sm:w-[320px] sm:h-[320px] md:w-[350px] md:h-[350px] transition-all duration-1000 ${
          isStaticMode
            ? ''
            : isConverging
            ? 'animate-angiris-mandala-fast'
            : 'animate-angiris-mandala'
        } ${
          isPeak
            ? 'opacity-95 scale-105 drop-shadow-[0_0_26px_rgba(253,224,71,0.75)]'
            : stage === 'ascension'
            ? 'opacity-90 scale-100 drop-shadow-[0_0_20px_rgba(251,191,36,0.65)]'
            : isConverging
            ? 'opacity-85 scale-95 drop-shadow-[0_0_16px_rgba(147,197,253,0.65)]'
            : 'opacity-40 scale-75'
        }`}
      >
        <defs>
          <linearGradient id="astrolabeGoldIvory" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fffbeb" />
            <stop offset="40%" stopColor="#fde68a" />
            <stop offset="72%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#93c5fd" />
          </linearGradient>
        </defs>
        <circle
          cx="220"
          cy="220"
          r="208"
          fill="none"
          stroke="url(#astrolabeGoldIvory)"
          strokeWidth="1.5"
          opacity="0.7"
        />
        <circle
          cx="220"
          cy="220"
          r="196"
          fill="none"
          stroke="url(#astrolabeGoldIvory)"
          strokeWidth="2.2"
          strokeDasharray="18 6 3 6"
          opacity="0.9"
        />
        <circle
          cx="220"
          cy="220"
          r="164"
          fill="none"
          stroke="#93c5fd"
          strokeWidth="1"
          strokeDasharray="4 10"
          opacity="0.55"
        />
        {/* 72 Graduated Astronomical Ticks */}
        {ASTROLABE_TICKS.map((deg) => {
          const isMajor = deg % 30 === 0;
          const rad = (deg * Math.PI) / 180;
          const r1 = isMajor ? 182 : 190;
          const r2 = 204;
          return (
            <line
              key={deg}
              x1={220 + Math.cos(rad) * r1}
              y1={220 + Math.sin(rad) * r1}
              x2={220 + Math.cos(rad) * r2}
              y2={220 + Math.sin(rad) * r2}
              stroke={isMajor ? '#fffbeb' : '#fde68a'}
              strokeWidth={isMajor ? '2' : '0.9'}
              opacity={isMajor ? '0.92' : '0.45'}
            />
          );
        })}
        {/* 12-Point Celestial Star Filigree */}
        <polygon
          points="220,24 242,148 354,86 292,198 416,220 292,242 354,354 242,292 220,416 198,292 86,354 148,242 24,220 148,198 86,86 198,148"
          fill="none"
          stroke="url(#astrolabeGoldIvory)"
          strokeWidth="1.35"
          opacity="0.62"
        />
      </svg>

      {/* Ring 2: Counter-Rotating Pentagram of the Five Tiers */}
      <svg
        viewBox="0 0 300 300"
        className={`absolute w-[166px] h-[166px] sm:w-[228px] sm:h-[228px] md:w-[248px] md:h-[248px] transition-all duration-1000 ${
          isStaticMode
            ? ''
            : isConverging
            ? 'animate-angiris-mandala-reverse-fast'
            : 'animate-angiris-mandala-reverse'
        } ${
          isPeak
            ? 'opacity-95 scale-105'
            : isConverging || stage === 'ascension'
            ? 'opacity-90 scale-100'
            : 'opacity-45 scale-80'
        }`}
      >
        <defs>
          <linearGradient id="pentagramAstral" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#e0f2fe" />
            <stop offset="50%" stopColor="#fef08a" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
        </defs>
        <circle
          cx="150"
          cy="150"
          r="134"
          fill="none"
          stroke="url(#pentagramAstral)"
          strokeWidth="1.8"
          strokeDasharray="12 5 2 5"
          opacity="0.82"
        />
        {/* Five-Pointed Angiris Star */}
        <polygon
          points="150,20 226,254 27,110 273,110 74,254"
          fill="none"
          stroke="url(#pentagramAstral)"
          strokeWidth="2"
          opacity="0.88"
        />
        {/* 5 Tier Nodes */}
        {[
          [150, 20],
          [273, 110],
          [226, 254],
          [74, 254],
          [27, 110],
        ].map(([nx, ny], i) => (
          <g key={i}>
            <circle cx={nx} cy={ny} r="6.5" fill="#0d1538" stroke="#fef08a" strokeWidth="1.8" />
            <circle cx={nx} cy={ny} r="2.8" fill="#fffbeb" />
          </g>
        ))}
      </svg>

      {/* Six-Winged Seraphic Wings (3 Layered Pairs: Upper Soaring, Grand Mid, Lower Guard) */}
      <div
        className={`absolute inset-0 flex items-center justify-center transition-opacity duration-700 ${
          showWings ? 'opacity-100' : 'opacity-0 scale-50'
        }`}
      >
        <svg
          viewBox="0 0 820 380"
          className={`w-[320px] sm:w-[560px] md:w-[680px] h-auto overflow-visible ${
            showWings && !isStaticMode ? 'animate-seraph-wings-unfurl' : ''
          } ${
            isPeak
              ? 'drop-shadow-[0_0_34px_rgba(253,224,71,0.85)]'
              : 'drop-shadow-[0_0_24px_rgba(251,191,36,0.7)]'
          }`}
        >
          <defs>
            <linearGradient id="wingIvoryGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="32%" stopColor="#fffbeb" />
              <stop offset="68%" stopColor="#fde047" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
            <linearGradient id="wingAstralTrim" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.85" />
              <stop offset="45%" stopColor="#e0f2fe" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#fef08a" stopOpacity="1" />
            </linearGradient>
            <linearGradient id="wingLowerGold" x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="#fef3c7" />
              <stop offset="55%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#78350f" />
            </linearGradient>
          </defs>

          <g className={isPeak && !isStaticMode ? 'animate-seraph-wing-float' : ''}>
            {/* PAIR 1 (UPPER SOARING SERAPHIC WINGS) */}
            <g fill="url(#wingAstralTrim)" stroke="#fffbeb" strokeWidth="1.1" opacity="0.9">
              {/* Left Upper */}
              <path d="M372,168 C318,98 228,32 108,16 C168,66 242,108 326,154 Z" />
              <path d="M366,174 C308,118 222,66 132,62 C188,104 256,136 334,168 Z" />
              <path d="M360,180 C306,138 230,104 164,106 C214,136 274,160 342,182 Z" />
              {/* Right Upper */}
              <path d="M448,168 C502,98 592,32 712,16 C652,66 578,108 494,154 Z" />
              <path d="M454,174 C512,118 598,66 688,62 C632,104 564,136 486,168 Z" />
              <path d="M460,180 C514,138 590,104 656,106 C606,136 546,160 478,182 Z" />
            </g>

            {/* PAIR 2 (GRAND CENTRAL GOLDEN-IVORY WINGS) */}
            <g fill="url(#wingIvoryGold)" stroke="#fffbeb" strokeWidth="1.3" opacity="0.98">
              {/* Left Grand */}
              <path d="M368,186 C288,148 172,110 24,102 C104,148 202,176 322,194 Z" />
              <path d="M364,193 C286,168 176,144 52,150 C128,184 218,202 328,206 Z" />
              <path d="M360,200 C290,188 190,178 92,194 C162,216 240,224 334,218 Z" />
              <path d="M358,208 C296,208 214,208 140,232 C202,244 268,242 340,228 Z" />
              <path d="M358,216 C306,224 242,236 188,262 C240,266 292,256 346,238 Z" />
              {/* Right Grand */}
              <path d="M452,186 C532,148 648,110 796,102 C716,148 618,176 498,194 Z" />
              <path d="M456,193 C534,168 644,144 768,150 C692,184 602,202 492,206 Z" />
              <path d="M460,200 C530,188 630,178 728,194 C658,216 580,224 486,218 Z" />
              <path d="M462,208 C524,208 606,208 680,232 C618,244 552,242 480,228 Z" />
              <path d="M462,216 C514,224 578,236 632,262 C580,266 528,256 474,238 Z" />
            </g>

            {/* PAIR 3 (LOWER SWEEPING GUARD WINGS) */}
            <g fill="url(#wingLowerGold)" stroke="#fef3c7" strokeWidth="1" opacity="0.88">
              {/* Left Lower */}
              <path d="M378,224 C340,266 286,314 218,348 C274,328 326,294 370,248 Z" />
              <path d="M388,230 C358,274 316,322 264,362 C312,338 352,302 384,254 Z" />
              {/* Right Lower */}
              <path d="M442,224 C480,266 534,314 602,348 C546,328 494,294 450,248 Z" />
              <path d="M432,230 C462,274 504,322 556,362 C508,338 468,302 436,254 Z" />
            </g>
          </g>
        </svg>
      </div>

      {/* Central Forged Angiris Solar-Astral Medallion (No Emoji!) */}
      <div
        className={`relative z-20 flex items-center justify-center transition-all duration-700 ${
          isPeak
            ? 'scale-110'
            : stage === 'ascension'
            ? 'scale-105'
            : isConverging
            ? 'scale-95'
            : 'scale-80'
        }`}
      >
        <svg
          viewBox="0 0 180 180"
          className={`w-[96px] h-[96px] sm:w-[132px] sm:h-[132px] md:w-[144px] md:h-[144px] overflow-visible transition-all duration-700 ${
            isPeak
              ? 'drop-shadow-[0_0_38px_rgba(255,251,235,0.95)]'
              : isConverging || stage === 'ascension'
              ? 'drop-shadow-[0_0_26px_rgba(251,191,36,0.9)]'
              : 'drop-shadow-[0_0_14px_rgba(147,197,253,0.6)]'
          }`}
        >
          <defs>
            <radialGradient id="coreIvorySun" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="35%" stopColor="#fef9c3" />
              <stop offset="70%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#1e1b4b" />
            </radialGradient>
            <radialGradient id="sapphireGem" cx="42%" cy="35%" r="60%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="28%" stopColor="#93c5fd" />
              <stop offset="68%" stopColor="#2563eb" />
              <stop offset="100%" stopColor="#0f172a" />
            </radialGradient>
            <linearGradient id="bezelGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fffbeb" />
              <stop offset="45%" stopColor="#fde047" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
          </defs>

          {/* Outer Forged Bezel & Cardinal Spires */}
          <polygon
            points="90,4 102,42 138,24 126,64 176,90 126,116 138,156 102,138 90,176 78,138 42,156 54,116 4,90 54,64 42,24 78,42"
            fill="url(#bezelGold)"
            stroke="#fffbeb"
            strokeWidth="1.5"
            opacity={isPeak ? 1 : 0.9}
          />
          <circle
            cx="90"
            cy="90"
            r="56"
            fill="url(#coreIvorySun)"
            stroke="#fffbeb"
            strokeWidth="3"
          />
          <circle
            cx="90"
            cy="90"
            r="46"
            fill="#090d24"
            fillOpacity={isPeak ? '0.45' : '0.78'}
            stroke="#fde68a"
            strokeWidth="1.5"
          />

          {/* Sculpted Sacred Crown Silhouette inside Seal */}
          <path
            d="M58,104 L52,72 L72,86 L90,54 L108,86 L128,72 L122,104 Z"
            fill="url(#bezelGold)"
            stroke="#fffbeb"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <rect
            x="58"
            y="107"
            width="64"
            height="7"
            rx="2"
            fill="url(#bezelGold)"
            stroke="#fffbeb"
            strokeWidth="1"
          />

          {/* Astral Sapphire Center Jewel */}
          <polygon
            points="90,74 100,90 90,104 80,90"
            fill="url(#sapphireGem)"
            stroke="#e0f2fe"
            strokeWidth="1.3"
          />
          {/* Radiant Core Spark */}
          <circle
            cx="90"
            cy="88"
            r={isPeak ? '5' : '3.2'}
            fill="#ffffff"
            opacity={isPeak ? '0.95' : '0.85'}
          />
        </svg>
      </div>
    </div>
  );
};

export const CelestialCouncilVictoryOverlay: React.FC<CelestialCouncilVictoryOverlayProps> = ({
  state,
  playerName,
  opponentName,
  onSkipPreview,
}) => {
  const { animationMode, combatAnimations } = useVisualPreferences();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const coreAnchorRef = useRef<HTMLDivElement | null>(null);
  const cardAnchorRefs = useRef<Array<HTMLDivElement | null>>([null, null, null, null, null]);
  const stageRef = useRef<CelestialCouncilStage>('summoning');
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);

  const isOff = animationMode === 'off' || !combatAnimations;
  const isStatic = !isOff && (animationMode === 'static' || prefersReducedMotion);

  useEffect(() => {
    if (state?.stage) {
      stageRef.current = state.stage;
    }
  }, [state?.stage]);

  // 60fps Hybrid Astral Canvas: Starfield, Sky Pillars, 5 Dynamic Converging Energy Beams, Shockwaves & Feathers
  useEffect(() => {
    if (!state?.active || isOff || isStatic) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    // Astral starfield dome
    const stars: StarPoint[] = Array.from({ length: 115 }, () => {
      const rCol = Math.random();
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.6 + Math.random() * 1.9,
        phase: Math.random() * Math.PI * 2,
        speed: 0.018 + Math.random() * 0.045,
        color: rCol < 0.45 ? '#fffbeb' : rCol < 0.8 ? '#93c5fd' : '#fde047',
      };
    });

    const particles: CelestialParticle[] = [];
    const rings: ShockwaveRing[] = [];
    const travelers: BeamTraveler[] = [];

    for (let b = 0; b < 5; b++) {
      for (let k = 0; k < 5; k++) {
        travelers.push({
          beamIndex: b,
          t: k / 5 + Math.random() * 0.1,
          speed: 0.017 + Math.random() * 0.012,
          size: 2.2 + Math.random() * 2.4,
          color: k % 2 === 0 ? '#ffffff' : k % 3 === 0 ? '#93c5fd' : '#fde047',
        });
      }
    }

    let frame = 0;
    let stageFrames = 0;
    let prevStage: CelestialCouncilStage = stageRef.current;

    const getAnchors = () => {
      const coreEl = coreAnchorRef.current;
      const coreRect = coreEl?.getBoundingClientRect();
      const coreX = coreRect && coreRect.width > 0 ? coreRect.left + coreRect.width / 2 : width * 0.5;
      const coreY = coreRect && coreRect.height > 0 ? coreRect.top + coreRect.height / 2 : height * 0.36;

      const cardPoints = [0, 1, 2, 3, 4].map((idx) => {
        const el = cardAnchorRefs.current[idx];
        const rect = el?.getBoundingClientRect();
        if (rect && rect.width > 0 && rect.height > 0) {
          return { x: rect.left + rect.width / 2, y: rect.top + rect.height * 0.45 };
        }
        const spread = Math.min(width * 0.72, 620);
        const norm = (idx - 2) / 2;
        return {
          x: width * 0.5 + norm * (spread * 0.5),
          y: height * 0.68 + ARCH_OFFSETS_Y[idx],
        };
      });

      return { coreX, coreY, cardPoints };
    };

    const spawnBurst = (cx: number, cy: number, count: number, speedScale: number, featherRatio = 0.28) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (1.4 + Math.random() * 5.6) * speedScale;
        const r = Math.random();
        const kind: CelestialParticle['kind'] =
          r < featherRatio ? 'feather' : r < featherRatio + 0.3 ? 'star' : r < 0.8 ? 'spark' : 'mote';
        const cRand = Math.random();
        particles.push({
          x: cx + (Math.random() - 0.5) * 32,
          y: cy + (Math.random() - 0.5) * 32,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.4,
          size: kind === 'feather' ? 7 + Math.random() * 8 : kind === 'star' ? 3 + Math.random() * 3.5 : 1.8 + Math.random() * 2.8,
          alpha: 0.96,
          decay: kind === 'feather' ? 0.0055 + Math.random() * 0.004 : 0.009 + Math.random() * 0.011,
          kind,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.065,
          swayPhase: Math.random() * Math.PI * 2,
          hue: cRand < 0.35 ? '#fffbeb' : cRand < 0.72 ? '#fde047' : cRand < 0.9 ? '#fbbf24' : '#93c5fd',
        });
      }
    };

    const triggerRing = (
      x: number,
      y: number,
      maxRadius: number,
      lineWidth: number,
      color: string,
      glow: string
    ) => {
      rings.push({ x, y, radius: 14, maxRadius, alpha: 0.95, lineWidth, color, glow });
    };

    // Initial summoning aura
    {
      const { coreX, coreY } = getAnchors();
      triggerRing(coreX, coreY, Math.max(width, height) * 0.45, 3, '#93c5fd', '#60a5fa');
      spawnBurst(coreX, coreY, 36, 0.65, 0.22);
    }

    const drawFeather = (p: CelestialParticle) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.hue;
      ctx.shadowColor = '#fbbf24';
      ctx.shadowBlur = 12;

      // Tapered curved seraphic feather silhouette
      ctx.beginPath();
      ctx.moveTo(0, -p.size * 1.6);
      ctx.bezierCurveTo(p.size * 0.72, -p.size * 0.5, p.size * 0.62, p.size * 0.65, 0, p.size * 1.55);
      ctx.bezierCurveTo(-p.size * 0.52, p.size * 0.6, -p.size * 0.48, -p.size * 0.55, 0, -p.size * 1.6);
      ctx.fill();

      // Luminous quill spine
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(0, -p.size * 1.45);
      ctx.quadraticCurveTo(p.size * 0.08, 0, 0, p.size * 1.5);
      ctx.stroke();
      ctx.restore();
    };

    const drawStar = (p: CelestialParticle) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.hue;
      ctx.shadowColor = '#fef08a';
      ctx.shadowBlur = 14;
      const s = p.size * 1.45;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.quadraticCurveTo(0, 0, s, 0);
      ctx.quadraticCurveTo(0, 0, 0, s);
      ctx.quadraticCurveTo(0, 0, -s, 0);
      ctx.quadraticCurveTo(0, 0, 0, -s);
      ctx.fill();
      ctx.restore();
    };

    const render = () => {
      frame++;
      stageFrames++;
      const currentStage = stageRef.current;
      const { coreX, coreY, cardPoints } = getAnchors();

      // Detect stage transitions for synchronized bursts & shockwaves
      if (currentStage !== prevStage) {
        prevStage = currentStage;
        stageFrames = 0;

        if (currentStage === 'convergence') {
          triggerRing(coreX, coreY, Math.max(width, height) * 0.55, 4.5, '#93c5fd', '#60a5fa');
          triggerRing(coreX, coreY, Math.max(width, height) * 0.42, 3, '#fde047', '#f59e0b');
          cardPoints.forEach((pt) => {
            triggerRing(pt.x, pt.y, 110, 2.5, '#fde047', '#fbbf24');
          });
          spawnBurst(coreX, coreY, 55, 0.9, 0.18);
        } else if (currentStage === 'ascension') {
          // Seal detonation + 6-wing unfurl shockwave
          triggerRing(coreX, coreY, Math.max(width, height) * 0.85, 9, '#fffbeb', '#fde047');
          triggerRing(coreX, coreY, Math.max(width, height) * 0.68, 5, '#fbbf24', '#f59e0b');
          triggerRing(coreX, coreY, Math.max(width, height) * 0.52, 3.5, '#93c5fd', '#60a5fa');
          spawnBurst(coreX, coreY, 115, 1.45, 0.36);
        } else if (currentStage === 'apotheosis') {
          // Final triple divine supernova waves
          triggerRing(coreX, coreY, Math.max(width, height) * 1.05, 11, '#ffffff', '#fef08a');
          triggerRing(coreX, coreY, Math.max(width, height) * 0.85, 6, '#fde047', '#f59e0b');
          triggerRing(coreX, coreY, Math.max(width, height) * 0.65, 3.5, '#93c5fd', '#3b82f6');
          spawnBurst(coreX, coreY, 150, 1.75, 0.42);
        }
      }

      ctx.clearRect(0, 0, width, height);

      // 1. Twinkling Astral Starfield Dome
      for (let i = 0; i < stars.length; i++) {
        const st = stars[i];
        const twinkle = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(frame * st.speed + st.phase));
        ctx.save();
        ctx.globalAlpha = twinkle * (currentStage === 'apotheosis' ? 0.9 : 0.7);
        ctx.fillStyle = st.color;
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 2. Five Descending Volumetric Sky Pillars aligned with the 5 Archangel cards
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < cardPoints.length; i++) {
        const pt = cardPoints[i];
        const summonGate = currentStage === 'summoning' ? Math.min(1, Math.max(0, (stageFrames - i * 16) / 22)) : 1;
        if (summonGate <= 0.01) continue;

        const pillarW = currentStage === 'convergence' ? 76 : currentStage === 'apotheosis' ? 92 : 62;
        const pulse = 0.85 + 0.15 * Math.sin(frame * 0.06 + i * 1.1);
        const baseAlpha =
          (currentStage === 'summoning'
            ? 0.18
            : currentStage === 'convergence'
            ? 0.24
            : currentStage === 'ascension'
            ? 0.16
            : 0.14) *
          summonGate *
          pulse;

        const vGrad = ctx.createLinearGradient(pt.x, 0, pt.x, pt.y + 90);
        vGrad.addColorStop(0, `rgba(147, 197, 253, ${baseAlpha * 0.65})`);
        vGrad.addColorStop(0.45, `rgba(255, 251, 235, ${baseAlpha})`);
        vGrad.addColorStop(0.82, `rgba(251, 191, 36, ${baseAlpha * 0.8})`);
        vGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');

        const hGrad = ctx.createLinearGradient(pt.x - pillarW * 0.5, 0, pt.x + pillarW * 0.5, 0);
        hGrad.addColorStop(0, 'rgba(255,255,255,0)');
        hGrad.addColorStop(0.5, `rgba(255,251,235,${baseAlpha * 1.1})`);
        hGrad.addColorStop(1, 'rgba(255,255,255,0)');

        ctx.fillStyle = vGrad;
        ctx.fillRect(pt.x - pillarW * 0.5, 0, pillarW, pt.y + 90);
        ctx.fillStyle = hGrad;
        ctx.fillRect(pt.x - pillarW * 0.25, 0, pillarW * 0.5, pt.y + 60);
      }

      // 3. Central Pillar of Divine Glory (Ascension & Apotheosis)
      if (currentStage === 'ascension' || currentStage === 'apotheosis') {
        const ramp = Math.min(1, stageFrames / 24);
        const outerW = currentStage === 'apotheosis' ? 380 : 250;
        const innerW = currentStage === 'apotheosis' ? 120 : 80;
        const alphaScale = (currentStage === 'apotheosis' ? 0.36 : 0.25) * ramp;

        const outerGrad = ctx.createLinearGradient(coreX - outerW * 0.5, 0, coreX + outerW * 0.5, 0);
        outerGrad.addColorStop(0, 'rgba(96, 165, 250, 0)');
        outerGrad.addColorStop(0.25, `rgba(96, 165, 250, ${alphaScale * 0.42})`);
        outerGrad.addColorStop(0.5, `rgba(253, 224, 71, ${alphaScale})`);
        outerGrad.addColorStop(0.75, `rgba(96, 165, 250, ${alphaScale * 0.42})`);
        outerGrad.addColorStop(1, 'rgba(96, 165, 250, 0)');
        ctx.fillStyle = outerGrad;
        ctx.fillRect(coreX - outerW * 0.5, 0, outerW, height);

        const coreGrad = ctx.createLinearGradient(coreX - innerW * 0.5, 0, coreX + innerW * 0.5, 0);
        coreGrad.addColorStop(0, 'rgba(255, 251, 235, 0)');
        coreGrad.addColorStop(0.5, `rgba(255, 253, 245, ${alphaScale * 1.15})`);
        coreGrad.addColorStop(1, 'rgba(255, 251, 235, 0)');
        ctx.fillStyle = coreGrad;
        ctx.fillRect(coreX - innerW * 0.5, 0, innerW, height);
      }

      // 4. Five Dynamic Converging Energy Beams from the 5 Real Archangel Cards into the Astrolabe Core
      const beamStrength =
        currentStage === 'convergence'
          ? Math.min(1, stageFrames / 26)
          : currentStage === 'ascension'
          ? Math.max(0, 1 - stageFrames / 42)
          : 0;

      if (beamStrength > 0.01) {
        const chargePulse = 0.82 + 0.18 * Math.sin(frame * 0.22);

        for (let i = 0; i < cardPoints.length; i++) {
          const from = cardPoints[i];
          const midX = (from.x + coreX) * 0.5 + (from.x - coreX) * 0.22;
          const midY = (from.y + coreY) * 0.5 - 38;

          // Pass A: Wide Astral-Sapphire & Gold Outer Ribbon
          ctx.beginPath();
          ctx.moveTo(from.x, from.y);
          ctx.quadraticCurveTo(midX, midY, coreX, coreY);
          const beamGrad = ctx.createLinearGradient(from.x, from.y, coreX, coreY);
          beamGrad.addColorStop(0, `rgba(147, 197, 253, ${0.42 * beamStrength})`);
          beamGrad.addColorStop(0.5, `rgba(251, 191, 36, ${0.55 * beamStrength * chargePulse})`);
          beamGrad.addColorStop(1, `rgba(255, 251, 235, ${0.85 * beamStrength})`);
          ctx.strokeStyle = beamGrad;
          ctx.lineWidth = 18 * beamStrength * chargePulse;
          ctx.lineCap = 'round';
          ctx.stroke();

          // Pass B: Molten Gold Beam Body
          ctx.beginPath();
          ctx.moveTo(from.x, from.y);
          ctx.quadraticCurveTo(midX, midY, coreX, coreY);
          ctx.strokeStyle = `rgba(253, 224, 71, ${0.85 * beamStrength})`;
          ctx.lineWidth = 6 * beamStrength;
          ctx.stroke();

          // Pass C: Incandescent White-Ivory Filament Core
          ctx.beginPath();
          ctx.moveTo(from.x, from.y);
          ctx.quadraticCurveTo(midX, midY, coreX, coreY);
          ctx.strokeStyle = `rgba(255, 255, 255, ${0.95 * beamStrength})`;
          ctx.lineWidth = 2.2 * beamStrength;
          ctx.stroke();

          // Source Flare on each Archangel Card
          const srcRad = ctx.createRadialGradient(from.x, from.y, 1, from.x, from.y, 34 * beamStrength);
          srcRad.addColorStop(0, `rgba(255, 255, 255, ${0.9 * beamStrength})`);
          srcRad.addColorStop(0.45, `rgba(253, 224, 71, ${0.5 * beamStrength})`);
          srcRad.addColorStop(1, 'rgba(96, 165, 250, 0)');
          ctx.fillStyle = srcRad;
          ctx.beginPath();
          ctx.arc(from.x, from.y, 34 * beamStrength, 0, Math.PI * 2);
          ctx.fill();
        }

        // Traveling plasma sparks gliding from each card along its Bezier curve to the central seal
        for (let k = 0; k < travelers.length; k++) {
          const tr = travelers[k];
          tr.t += tr.speed * (1 + (currentStage === 'convergence' ? stageFrames * 0.008 : 0.8));
          if (tr.t >= 1) tr.t -= 1;

          const from = cardPoints[tr.beamIndex];
          const midX = (from.x + coreX) * 0.5 + (from.x - coreX) * 0.22;
          const midY = (from.y + coreY) * 0.5 - 38;
          const inv = 1 - tr.t;
          const px = inv * inv * from.x + 2 * inv * tr.t * midX + tr.t * tr.t * coreX;
          const py = inv * inv * from.y + 2 * inv * tr.t * midY + tr.t * tr.t * coreY;

          ctx.fillStyle = tr.color;
          ctx.globalAlpha = 0.95 * beamStrength;
          ctx.shadowColor = '#fde047';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(px, py, tr.size, 0, Math.PI * 2);
          ctx.fill();
        }

        // Convergent Energy Singularity Core Flare
        const flareR = (48 + Math.min(46, stageFrames * 0.45)) * beamStrength * chargePulse;
        const cFlare = ctx.createRadialGradient(coreX, coreY, 2, coreX, coreY, flareR);
        cFlare.addColorStop(0, `rgba(255, 255, 255, ${0.95 * beamStrength})`);
        cFlare.addColorStop(0.35, `rgba(254, 240, 138, ${0.75 * beamStrength})`);
        cFlare.addColorStop(0.7, `rgba(96, 165, 250, ${0.35 * beamStrength})`);
        cFlare.addColorStop(1, 'rgba(96, 165, 250, 0)');
        ctx.fillStyle = cFlare;
        ctx.beginPath();
        ctx.arc(coreX, coreY, flareR, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 5. Continuous Ascending Seraphic Feathers & Astral Stardust
      const spawnCount = currentStage === 'apotheosis' ? 4 : currentStage === 'ascension' ? 3 : 2;
      for (let s = 0; s < spawnCount; s++) {
        const isFeather = Math.random() < (currentStage === 'ascension' || currentStage === 'apotheosis' ? 0.44 : 0.22);
        const cPick = Math.random();
        particles.push({
          x: width * 0.5 + (Math.random() - 0.5) * Math.min(width * 0.9, 980),
          y: height * (0.68 + Math.random() * 0.35),
          vx: (Math.random() - 0.5) * 0.7,
          vy: -(1.1 + Math.random() * 2.3),
          size: isFeather ? 6 + Math.random() * 6.5 : 1.6 + Math.random() * 2.6,
          alpha: 0.88,
          decay: isFeather ? 0.0045 + Math.random() * 0.004 : 0.006 + Math.random() * 0.006,
          kind: isFeather ? 'feather' : Math.random() < 0.35 ? 'star' : 'mote',
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.04,
          swayPhase: Math.random() * Math.PI * 2,
          hue: cPick < 0.38 ? '#fffbeb' : cPick < 0.75 ? '#fde047' : '#93c5fd',
        });
      }

      // 6. Expanding Sacred Shockwave Rings
      for (let i = rings.length - 1; i >= 0; i--) {
        const rw = rings[i];
        rw.radius += (rw.maxRadius - rw.radius) * 0.068 + 4.2;
        rw.alpha *= 0.958;
        if (rw.alpha <= 0.02 || rw.radius >= rw.maxRadius) {
          rings.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.beginPath();
        ctx.arc(rw.x, rw.y, rw.radius, 0, Math.PI * 2);
        ctx.strokeStyle = rw.color;
        ctx.globalAlpha = rw.alpha;
        ctx.lineWidth = rw.lineWidth;
        ctx.shadowColor = rw.glow;
        ctx.shadowBlur = 24;
        ctx.stroke();
        ctx.restore();
      }

      // 7. Update & Render Particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.swayPhase += 0.04;
        p.x += p.vx + (p.kind === 'feather' ? Math.sin(p.swayPhase) * 0.55 : 0);
        p.y += p.vy;
        p.rot += p.vRot;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        if (p.kind === 'feather') {
          drawFeather(p);
        } else if (p.kind === 'star') {
          drawStar(p);
        } else {
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.fillStyle = p.hue;
          ctx.shadowColor = p.hue === '#93c5fd' ? '#60a5fa' : '#fbbf24';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [state?.active, isOff, isStatic]);

  const tierSlots = useMemo(() => {
    const list = state?.archangels || [];
    return [1, 2, 3, 4, 5].map((tierNum) => ({
      tier: tierNum,
      card: list.find((c) => c.tier === tierNum),
    }));
  }, [state?.archangels]);

  if (!state?.active || isOff) return null;

  const isPlayerVictor = state.victor === 'player';
  const victorName = isPlayerVictor ? playerName : opponentName;
  const stage = state.stage;
  const isPreview = Boolean(state.isPreview);

  // Static / Reduced-Motion Ceremonial View (accessible, zero-flash, uses new Seraphic Crest & 5 Real Cards)
  if (isStatic) {
    return (
      <div
        className="fixed inset-0 z-50 select-none flex items-center justify-center p-4"
        style={{
          background:
            'radial-gradient(ellipse at 50% 35%, rgba(23, 37, 84, 0.94) 0%, rgba(9, 13, 32, 0.97) 55%, rgba(4, 6, 16, 0.99) 100%)',
        }}
      >
        {isPreview && onSkipPreview && (
          <button
            type="button"
            onClick={onSkipPreview}
            className="fixed top-4 right-4 z-50 min-h-[40px] px-4 py-2 rounded-lg border border-amber-300/45 bg-slate-950/85 hover:bg-slate-900 text-amber-100 text-xs font-serif font-bold tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <X size={14} /> Fechar prévia
          </button>
        )}

        <div className="w-full max-w-3xl flex flex-col items-center text-center gap-4">
          <div className="flex items-center gap-3 text-[11px] font-serif font-bold uppercase tracking-[0.26em] text-amber-200/90">
            <span className="w-10 h-px bg-gradient-to-r from-transparent to-amber-300/80" />
            <span>Aliança Angiris · Conselho dos Cinco Tiers</span>
            <span className="w-10 h-px bg-gradient-to-l from-transparent to-amber-300/80" />
          </div>

          <SeraphicCrestSVG stage="apotheosis" isStaticMode />

          <div className="grid grid-cols-5 gap-2 sm:gap-3 w-full max-w-2xl">
            {tierSlots.map(({ tier, card }) => {
              const candidates = card
                ? getCardArtCandidates(card.templateId, {
                    isLvl2: card.level === 2,
                    isRevealedFaleziel: card.isRevealedFaleziel,
                    isRedeemedAtlaziel: card.isRedeemedAtlaziel,
                    isDivineDaniel: isDivineDanielCard(card),
                    name: card.name,
                  })
                : [];
              const artSrc = candidates[0] || null;
              return (
                <div
                  key={tier}
                  className="relative aspect-[3/4] rounded-xl overflow-hidden border border-amber-300/70 bg-slate-950 shadow-xl"
                >
                  {artSrc ? (
                    <img
                      src={artSrc}
                      alt={card?.name || `Arcanjo Tier ${tier}`}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        if (!advanceCardArtFallback(e.currentTarget, candidates)) {
                          e.currentTarget.style.display = 'none';
                        }
                      }}
                      className="w-full h-full object-cover"
                    />
                  ) : null}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/70 to-transparent px-1.5 pb-1.5 pt-5 text-center">
                    <div className="text-[9px] font-mono font-bold text-amber-300 tabular-nums">
                      TIER {ROMAN_TIERS[tier]}
                    </div>
                    <div className="text-[10px] font-serif font-bold text-white truncate">
                      {card ? card.name.split(',')[0] : `Arcanjo`}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="space-y-1.5 max-w-xl">
            <h2
              className="text-2xl sm:text-4xl font-serif font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-b from-white via-amber-100 to-amber-400"
              style={{ textWrap: 'balance' }}
            >
              {isPlayerVictor
                ? 'Vitória do Conselho Celestial'
                : 'Julgamento do Conselho Celestial'}
            </h2>
            <p className="text-xs sm:text-sm font-serif text-amber-100/90 leading-relaxed">
              <strong className="text-white">{victorName}</strong> reuniu os 5 Tiers Angélicos (I a V), restaurou toda a sua Vida e selou a Glória Divina.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 pointer-events-none select-none overflow-hidden flex flex-col items-center justify-center"
      role="dialog"
      aria-label="Vitória do Conselho Celestial"
    >
      {/* Layer 1: Deep Astral Midnight-Indigo & Golden Dawn Backdrop */}
      <div
        className="absolute inset-0 transition-all duration-1000"
        style={{
          background:
            stage === 'apotheosis'
              ? 'radial-gradient(ellipse at 50% 34%, rgba(251,191,36,0.28) 0%, rgba(23,37,84,0.88) 42%, rgba(5,8,22,0.96) 100%)'
              : stage === 'ascension'
              ? 'radial-gradient(ellipse at 50% 36%, rgba(245,158,11,0.22) 0%, rgba(15,23,62,0.9) 46%, rgba(5,8,22,0.96) 100%)'
              : stage === 'convergence'
              ? 'radial-gradient(ellipse at 50% 40%, rgba(59,130,246,0.22) 0%, rgba(13,21,56,0.92) 48%, rgba(4,6,18,0.96) 100%)'
              : 'radial-gradient(ellipse at 50% 42%, rgba(30,41,89,0.82) 0%, rgba(8,12,30,0.92) 55%, rgba(3,5,14,0.95) 100%)',
        }}
      />

      {/* Cinematic Vignette Frame for High Contrast */}
      <div
        className="absolute inset-0 pointer-events-none z-10"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, transparent 45%, rgba(2,4,12,0.72) 100%)',
        }}
      />

      {/* Measured Radiant Supernova Flash on Ascension & Apotheosis */}
      {stage === 'ascension' && (
        <div
          key="flash-ascension"
          className="absolute inset-0 animate-celestial-flash pointer-events-none z-40"
          style={{
            background:
              'radial-gradient(circle at 50% 38%, rgba(255,251,235,0.75) 0%, rgba(253,224,71,0.34) 38%, rgba(96,165,250,0.12) 68%, transparent 100%)',
          }}
        />
      )}
      {stage === 'apotheosis' && (
        <div
          key="flash-apotheosis"
          className="absolute inset-0 animate-celestial-flash pointer-events-none z-40"
          style={{
            background:
              'radial-gradient(circle at 50% 40%, rgba(255,255,255,0.92) 0%, rgba(254,240,138,0.48) 36%, rgba(245,158,11,0.18) 68%, transparent 100%)',
          }}
        />
      )}

      {/* Layer 2: 60fps Canvas (Astral Starfield, Volumetric Pillars, 5 Dynamic Converging Beams, Shockwaves & Feathers) */}
      <canvas ref={canvasRef} className="absolute inset-0 z-15 pointer-events-none" />

      {/* Preview Mode Exit Control (Only shown when triggered from Testing Arena) */}
      {isPreview && onSkipPreview && (
        <div className="fixed top-4 right-4 z-50 pointer-events-auto flex items-center gap-2">
          <span className="hidden sm:inline text-[11px] font-mono text-sky-200/80 tracking-wide">
            Prévia · Arena de Testes
          </span>
          <button
            type="button"
            onClick={onSkipPreview}
            className="min-h-[40px] px-4 py-2 rounded-lg border border-amber-300/50 bg-[#080d22]/85 hover:bg-[#101a42] text-amber-100 text-xs font-serif font-bold tracking-wider flex items-center gap-1.5 shadow-lg backdrop-blur-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <X size={14} className="shrink-0" />
            <span>Pular prévia</span>
          </button>
        </div>
      )}

      {/* Layer 3: Shaking Camera Stage Wrapper (Triggers Impact Shake on Act III & Act IV) */}
      <div
        key={stage === 'ascension' || stage === 'apotheosis' ? `shake-${stage}` : 'stage-steady'}
        className={`relative z-30 w-full max-w-5xl px-3 sm:px-6 flex flex-col items-center justify-center ${
          stage === 'ascension' || stage === 'apotheosis' ? 'animate-celestial-shake' : ''
        }`}
      >
        {/* Clean Unboxed Typographic Kicker (Zero-Pill Discipline) */}
        <div
          className={`mb-1 sm:mb-2 flex items-center justify-center gap-3 text-[10px] sm:text-xs font-serif font-bold uppercase tracking-[0.26em] transition-all duration-700 ${
            stage === 'apotheosis'
              ? 'text-amber-100 opacity-100'
              : stage === 'ascension'
              ? 'text-amber-200 opacity-95'
              : 'text-sky-200/90 opacity-90'
          }`}
        >
          <span className="w-8 sm:w-16 h-px bg-gradient-to-r from-transparent via-amber-300/75 to-amber-100" />
          <span className="whitespace-nowrap">Aliança Angiris · Conselho dos Cinco Tiers</span>
          <span className="w-8 sm:w-16 h-px bg-gradient-to-l from-transparent via-amber-300/75 to-amber-100" />
        </div>

        {/* Center Anchor for Astrolabe + Six-Winged Seraphic Crest */}
        <div ref={coreAnchorRef} className="relative flex items-center justify-center">
          <SeraphicCrestSVG stage={stage} />
        </div>

        {/* 5 Real Archangel Cards (Tiers I to V) in Arched Sanctuary Formation */}
        <div
          className={`relative z-30 mt-1 sm:mt-2 flex items-end justify-center gap-2 sm:gap-4 md:gap-5 transition-all duration-700 ${
            stage === 'convergence' ? 'scale-[1.02]' : stage === 'apotheosis' ? 'scale-100' : 'scale-100'
          }`}
        >
          {tierSlots.map(({ tier, card }, idx) => {
            const artCandidates = card
              ? getCardArtCandidates(card.templateId, {
                  isLvl2: card.level === 2,
                  isRevealedFaleziel: card.isRevealedFaleziel,
                  isRedeemedAtlaziel: card.isRedeemedAtlaziel,
                  isDivineDaniel: isDivineDanielCard(card),
                  isPack: card.templateId === 'pack_atormentador' || card.isPack,
                  name: card.name,
                })
              : [];
            const artUrl = artCandidates[0] || null;
            const thematicFallback = getThematicCardArt(
              card?.templateId || `archangel_t${tier}`,
              card?.element || 'Divino',
              false
            );

            const yOffset =
              stage === 'apotheosis' ? Math.round(ARCH_OFFSETS_Y[idx] * 0.55) : ARCH_OFFSETS_Y[idx];
            const rotDeg =
              stage === 'convergence'
                ? ARCH_ROTATIONS[idx] * 1.15
                : stage === 'apotheosis'
                ? ARCH_ROTATIONS[idx] * 0.45
                : ARCH_ROTATIONS[idx];
            const shortName = card ? card.name.split(',')[0] : `Arcanjo`;

            return (
              <div
                key={tier}
                ref={(el) => {
                  cardAnchorRefs.current[idx] = el;
                }}
                style={{
                  animationDelay: `${idx * 240}ms`,
                }}
                className="animate-celestial-card-ascend flex flex-col items-center"
              >
                <div
                  style={{
                    transform: `translateY(${yOffset}px) rotate(${rotDeg}deg)`,
                  }}
                  className={`relative w-[62px] h-[94px] sm:w-[98px] sm:h-[144px] md:w-[114px] md:h-[168px] rounded-xl p-[2px] transition-all duration-700 ${
                    stage === 'apotheosis'
                      ? 'shadow-[0_0_32px_rgba(253,224,71,0.75),0_12px_28px_rgba(0,0,0,0.85)]'
                      : stage === 'ascension'
                      ? 'shadow-[0_0_26px_rgba(251,191,36,0.7),0_10px_24px_rgba(0,0,0,0.8)]'
                      : stage === 'convergence'
                      ? 'shadow-[0_0_26px_rgba(147,197,253,0.75),0_0_18px_rgba(251,191,36,0.65)]'
                      : 'shadow-[0_0_18px_rgba(147,197,253,0.45),0_8px_20px_rgba(0,0,0,0.85)]'
                  }`}
                >
                  {/* Forged Metallic Gold-Ivory Card Frame */}
                  <div
                    className="w-full h-full rounded-[10px] overflow-hidden relative bg-[#090d24] flex flex-col"
                    style={{
                      border:
                        stage === 'apotheosis' || stage === 'ascension'
                          ? '1.5px solid rgba(254, 240, 138, 0.92)'
                          : stage === 'convergence'
                          ? '1.5px solid rgba(147, 197, 253, 0.9)'
                          : '1.5px solid rgba(251, 191, 36, 0.65)',
                    }}
                  >
                    {/* Real Archangel Card Art with Zero-Broken-Image Fallback */}
                    <div className="relative flex-1 w-full overflow-hidden">
                      {artUrl ? (
                        <img
                          key={artUrl}
                          src={artUrl}
                          alt={card?.name || `Arcanjo Tier ${tier}`}
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            if (!advanceCardArtFallback(e.currentTarget, artCandidates)) {
                              e.currentTarget.style.display = 'none';
                            }
                          }}
                          className="w-full h-full object-cover object-top"
                        />
                      ) : (
                        <div
                          className={`w-full h-full bg-gradient-to-br ${thematicFallback.backdropClass} flex items-center justify-center`}
                        >
                          <span className="text-2xl sm:text-3xl opacity-80">
                            {thematicFallback.icon}
                          </span>
                        </div>
                      )}

                      {/* Top Luminous Sheen & Tier Roman Seal */}
                      <div className="absolute inset-0 bg-gradient-to-b from-amber-100/20 via-transparent to-black/90 pointer-events-none" />
                      <div className="absolute top-1 left-1 right-1 flex items-center justify-between px-1 pointer-events-none">
                        <span className="text-[8px] sm:text-[10px] font-mono font-black text-amber-100 drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)] tabular-nums">
                          {ROMAN_TIERS[tier]}
                        </span>
                        <span className="hidden sm:inline text-[8px] font-serif uppercase tracking-wider text-sky-200/90 drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]">
                          {TIER_VIRTUES[tier]}
                        </span>
                      </div>

                      {/* Bottom Name Scrim */}
                      <div className="absolute inset-x-0 bottom-0 px-1.5 pb-1.5 pt-4 bg-gradient-to-t from-black/95 via-black/75 to-transparent text-center">
                        <div className="text-[9px] sm:text-[11px] font-serif font-bold text-amber-50 leading-tight truncate drop-shadow-[0_1px_2px_#000]">
                          {shortName}
                        </div>
                        <div className="hidden sm:block text-[8px] font-mono text-amber-300/90 tracking-wider uppercase tabular-nums">
                          Tier {ROMAN_TIERS[tier]}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Layer 4: Editorial Act Proclamation (Clean Typography, Balanced Headlines, High Contrast) */}
        <div className="mt-5 sm:mt-7 min-h-[76px] sm:min-h-[92px] flex flex-col items-center justify-start text-center max-w-2xl px-2">
          {stage === 'summoning' && (
            <div key="title-summoning" className="animate-celestial-title-reveal space-y-1.5">
              <h2
                className="text-xl sm:text-3xl font-serif font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-b from-white via-sky-100 to-amber-200 drop-shadow-[0_4px_20px_rgba(147,197,253,0.45)]"
                style={{ textWrap: 'balance' }}
              >
                Convocação do Conselho Celestial
              </h2>
              <p className="text-xs sm:text-sm font-serif text-sky-100/90 tracking-wide">
                Os Cinco Arcanjos dos Tiers I a V erguem-se sob o chamado de{' '}
                <strong className="text-amber-100">{victorName}</strong>.
              </p>
            </div>
          )}

          {stage === 'convergence' && (
            <div key="title-convergence" className="animate-celestial-title-reveal space-y-1.5">
              <h2
                className="text-xl sm:text-3xl font-serif font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-b from-white via-amber-100 to-amber-400 drop-shadow-[0_4px_24px_rgba(251,191,36,0.65)]"
                style={{ textWrap: 'balance' }}
              >
                Convergência dos Cinco Selos
              </h2>
              <p className="text-xs sm:text-sm font-serif text-amber-100/90 tracking-wide">
                As virtudes dos cinco Tiers fundem sua luz no Astrolábio de Angiris.
              </p>
            </div>
          )}

          {stage === 'ascension' && (
            <div key="title-ascension" className="animate-celestial-title-reveal space-y-1.5">
              <h2
                className="text-2xl sm:text-4xl font-serif font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-b from-white via-amber-100 to-amber-400 drop-shadow-[0_4px_30px_rgba(253,224,71,0.85)]"
                style={{ textWrap: 'balance' }}
              >
                Despertar das Seis Asas
              </h2>
              <p className="text-xs sm:text-base font-serif font-semibold text-amber-100/95 tracking-wide">
                O Pilar da Glória Divina restaura toda a Vida e consagra o campo de batalha.
              </p>
            </div>
          )}

          {stage === 'apotheosis' && (
            <div key="title-apotheosis" className="animate-celestial-title-reveal space-y-2">
              <h2
                className="text-2xl sm:text-5xl font-serif font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-b from-white via-amber-100 to-amber-400 drop-shadow-[0_6px_36px_rgba(251,191,36,0.95)]"
                style={{ textWrap: 'balance' }}
              >
                {isPlayerVictor
                  ? 'Vitória do Conselho Celestial'
                  : 'Julgamento do Conselho Celestial'}
              </h2>
              <p className="text-xs sm:text-base font-serif text-amber-100/95 leading-relaxed drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
                <strong className="text-white">{victorName}</strong> manteve os 5 Tiers Angélicos (I–V), curou totalmente sua Vida e alcançou a Glória Divina.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
