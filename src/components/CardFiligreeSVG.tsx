import React, { useId } from 'react';
import type { StructureBorderModel } from '../utils/cardForgeTheme';

interface CornerFiligreeProps {
  color: string;
  glowColor?: string;
  sizeClass?: string;
}

/**
 * Renders 4 intricate celestial forged filigree corner scrollwork ornaments inside a Unit card frame.
 */
export const CardFiligreeCorners: React.FC<CornerFiligreeProps> = ({
  color,
  glowColor,
  sizeClass = 'w-5 h-5',
}) => {
  const filterStyle = glowColor ? { filter: `drop-shadow(0 0 3px ${glowColor})` } : undefined;

  const cornerSvg = (transformClass: string) => (
    <svg
      viewBox="0 0 32 32"
      className={`pointer-events-none absolute z-20 ${sizeClass} ${transformClass}`}
      style={filterStyle}
      aria-hidden="true"
    >
      {/* Outer forged L-scrollwork */}
      <path
        d="M 2 18 L 2 4 L 4 2 L 18 2"
        fill="none"
        stroke={color}
        strokeWidth="2.1"
        strokeLinecap="square"
      />
      {/* Inner baroque curl */}
      <path
        d="M 5.5 14 Q 5.5 6.5 14 5.5"
        fill="none"
        stroke={color}
        strokeWidth="1.2"
        strokeOpacity="0.85"
        strokeLinecap="round"
      />
      <path
        d="M 2 22 C 6 20 8 15 6 12 C 4 9 9 7 12 6 C 15 8 20 6 22 2"
        fill="none"
        stroke={color}
        strokeWidth="0.9"
        strokeOpacity="0.55"
      />
      {/* Corner facet rivet gem */}
      <polygon
        points="5.5,3 8,5.5 5.5,8 3,5.5"
        fill={color}
        fillOpacity="0.92"
      />
    </svg>
  );

  return (
    <>
      {cornerSvg('top-[2px] left-[2px]')}
      {cornerSvg('top-[2px] right-[2px] -scale-x-100')}
      {cornerSvg('bottom-[2px] left-[2px] -scale-y-100')}
      {cornerSvg('bottom-[2px] right-[2px] -scale-x-100 -scale-y-100')}
    </>
  );
};

interface FiligreeDividerProps {
  lineColor: string;
  gemTop: string;
  gemMid: string;
  gemBottom: string;
  gemSize?: 'xs' | 'sm' | 'md';
  positionClass?: string;
  variant?: 'unit' | 'skill' | 'structure';
}

/**
 * Forged horizontal filigree hairline with central emblem customized by card type:
 * - unit: faceted diamond gemstone
 * - skill: 8-point arcane grimoire star seal
 * - structure: architectural stepped keystone bar
 */
export const CardFiligreeDivider: React.FC<FiligreeDividerProps> = ({
  lineColor,
  gemTop,
  gemMid,
  gemBottom,
  gemSize = 'sm',
  positionClass = '-bottom-[5px]',
  variant = 'unit',
}) => {
  const uid = useId().replace(/:/g, '');
  const dim = gemSize === 'xs' ? 10 : gemSize === 'md' ? 16 : 12;

  return (
    <div
      className={`pointer-events-none absolute inset-x-0 ${positionClass} z-25 flex items-center justify-center px-2`}
      aria-hidden="true"
    >
      <div
        className="h-[1px] flex-1"
        style={{
          background: `linear-gradient(90deg, transparent 0%, ${lineColor} 85%, ${gemTop} 100%)`,
        }}
      />

      {variant === 'skill' ? (
        <svg
          width={dim + 4}
          height={dim + 4}
          viewBox="0 0 20 20"
          className="mx-0.5 shrink-0 drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]"
        >
          <defs>
            <linearGradient id={`fg-skill-star-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={gemTop} />
              <stop offset="50%" stopColor={gemMid} />
              <stop offset="100%" stopColor={gemBottom} />
            </linearGradient>
          </defs>
          <circle cx="10" cy="10" r="6.8" fill="rgba(8,11,24,0.92)" stroke={gemTop} strokeWidth="0.9" strokeOpacity="0.85" />
          <polygon
            points="10,1.5 11.8,8.2 18.5,10 11.8,11.8 10,18.5 8.2,11.8 1.5,10 8.2,8.2"
            fill={`url(#fg-skill-star-${uid})`}
            stroke={gemTop}
            strokeWidth="0.7"
          />
          <circle cx="10" cy="10" r="1.6" fill="#ffffff" fillOpacity="0.9" />
        </svg>
      ) : variant === 'structure' ? (
        <svg
          width={dim + 10}
          height={dim}
          viewBox="0 0 28 14"
          className="mx-0.5 shrink-0 drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]"
        >
          <defs>
            <linearGradient id={`fg-struct-key-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={gemTop} />
              <stop offset="55%" stopColor={gemMid} />
              <stop offset="100%" stopColor={gemBottom} />
            </linearGradient>
          </defs>
          <polygon
            points="1,7 6,2 22,2 27,7 22,12 6,12"
            fill="#14131a"
            stroke={gemTop}
            strokeWidth="1"
          />
          <polygon
            points="7,7 10,4 18,4 21,7 18,10 10,10"
            fill={`url(#fg-struct-key-${uid})`}
          />
        </svg>
      ) : (
        <svg
          width={dim}
          height={dim}
          viewBox="0 0 16 16"
          className="mx-0.5 shrink-0 drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]"
        >
          <defs>
            <linearGradient id={`fg-gem-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={gemTop} />
              <stop offset="50%" stopColor={gemMid} />
              <stop offset="100%" stopColor={gemBottom} />
            </linearGradient>
          </defs>
          <polygon
            points="8,1 15,8 8,15 1,8"
            fill={`url(#fg-gem-${uid})`}
            stroke={gemTop}
            strokeWidth="1"
          />
          <polygon points="8,3.2 12.2,8 8,12.8 3.8,8" fill="rgba(255,255,255,0.28)" />
        </svg>
      )}

      <div
        className="h-[1px] flex-1"
        style={{
          background: `linear-gradient(270deg, transparent 0%, ${lineColor} 85%, ${gemTop} 100%)`,
        }}
      />
    </div>
  );
};

interface FacetedGemBadgeProps {
  topColor: string;
  midColor: string;
  bottomColor: string;
  borderColor?: string;
  sizePx?: number;
  children: React.ReactNode;
  title?: string;
  glowShadow?: string;
}

/**
 * Octagonal beveled metal & faceted gemstone medallion for card Tier and Element seals.
 */
export const FacetedGemMedallion: React.FC<FacetedGemBadgeProps> = ({
  topColor,
  midColor,
  bottomColor,
  borderColor,
  sizePx = 32,
  children,
  title,
  glowShadow,
}) => {
  return (
    <div
      title={title}
      className="relative flex flex-col items-center justify-center shrink-0 select-none"
      style={{
        width: `${sizePx}px`,
        height: `${sizePx}px`,
        clipPath: 'polygon(28% 2%, 72% 2%, 98% 28%, 98% 72%, 72% 98%, 28% 98%, 2% 72%, 2% 28%)',
        background: `linear-gradient(145deg, ${topColor} 0%, ${midColor} 45%, ${bottomColor} 100%)`,
        boxShadow: glowShadow || '0 2px 6px rgba(0,0,0,0.85)',
        padding: '1.5px',
      }}
    >
      <div
        className="w-full h-full flex flex-col items-center justify-center relative overflow-hidden"
        style={{
          clipPath: 'polygon(28% 2%, 72% 2%, 98% 28%, 98% 72%, 72% 98%, 28% 98%, 2% 72%, 2% 28%)',
          background: 'radial-gradient(circle at 32% 25%, #2e293d 0%, #15121d 68%, #0a090f 100%)',
          boxShadow: borderColor ? `inset 0 0 6px ${borderColor}` : 'inset 0 1px 4px rgba(0,0,0,0.9)',
        }}
      >
        <div
          className="pointer-events-none absolute top-0 inset-x-1 h-[38%] opacity-30"
          style={{
            background: 'linear-gradient(180deg, rgba(255,255,255,0.55) 0%, transparent 100%)',
          }}
        />
        <div className="relative z-10 flex flex-col items-center justify-center leading-none">
          {children}
        </div>
      </div>
    </div>
  );
};

interface SkillGrimoireFrameProps {
  color: string;
  glowColor?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

/**
 * Exclusive Arcane Grimoire border overlay for Skill cards:
 * Fine double-ruled ethereal hairline, 4 corner runic astrolabe seals, and delicate side rune pips,
 * dynamically tinted by the card's Tier color.
 */
export const SkillGrimoireFrame: React.FC<SkillGrimoireFrameProps> = ({
  color,
  glowColor,
  size = 'md',
}) => {
  const cornerDim =
    size === 'xs'
      ? 'w-3.5 h-3.5'
      : size === 'sm'
      ? 'w-4 h-4'
      : size === 'lg'
      ? 'w-7 h-7'
      : 'w-5 h-5';

  const filterStyle = glowColor ? { filter: `drop-shadow(0 0 3px ${glowColor})` } : undefined;

  const renderRuneCorner = (posClass: string) => (
    <svg
      viewBox="0 0 36 36"
      className={`pointer-events-none absolute z-22 ${cornerDim} ${posClass}`}
      style={filterStyle}
      aria-hidden="true"
    >
      {/* Fine outer grimoire corner rule */}
      <path
        d="M 2 24 L 2 2 L 24 2"
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeOpacity="0.92"
      />
      {/* Parallel inner ethereal hairline */}
      <path
        d="M 5.5 19 L 5.5 5.5 L 19 5.5"
        fill="none"
        stroke={color}
        strokeWidth="0.85"
        strokeOpacity="0.6"
      />
      {/* Broken astrolabe runic arc */}
      <path
        d="M 2 14 A 12 12 0 0 0 14 2"
        fill="none"
        stroke={color}
        strokeWidth="1.15"
        strokeDasharray="2.5 2"
        strokeOpacity="0.85"
      />
      {/* Four-point astral star seal at corner */}
      <polygon
        points="6.5,2.2 7.6,5.4 10.8,6.5 7.6,7.6 6.5,10.8 5.4,7.6 2.2,6.5 5.4,5.4"
        fill={color}
        fillOpacity="0.96"
      />
    </svg>
  );

  return (
    <>
      {/* Continuous fine inner double-ruled grimoire hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[3px] z-20 rounded-[1px]"
        style={{
          border: `1px solid ${color}`,
          opacity: 0.34,
          boxShadow: glowColor ? `inset 0 0 8px ${glowColor}` : undefined,
        }}
      />

      {/* 4 Runic Astrolabe Corner Seals */}
      {renderRuneCorner('top-[2px] left-[2px]')}
      {renderRuneCorner('top-[2px] right-[2px] -scale-x-100')}
      {renderRuneCorner('bottom-[2px] left-[2px] -scale-y-100')}
      {renderRuneCorner('bottom-[2px] right-[2px] -scale-x-100 -scale-y-100')}

      {/* Delicate Left & Right Side Arcane Rune Markers */}
      {size !== 'xs' && (
        <>
          <svg
            viewBox="0 0 10 36"
            aria-hidden="true"
            className={`pointer-events-none absolute left-[1.5px] top-1/2 -translate-y-1/2 z-22 ${
              size === 'lg' ? 'w-2.5 h-9' : 'w-2 h-7'
            }`}
            style={filterStyle}
          >
            <line x1="3" y1="2" x2="3" y2="12" stroke={color} strokeWidth="0.9" strokeOpacity="0.65" />
            <polygon points="3.5,14 6.5,18 3.5,22 0.5,18" fill={color} fillOpacity="0.92" />
            <line x1="3" y1="24" x2="3" y2="34" stroke={color} strokeWidth="0.9" strokeOpacity="0.65" />
          </svg>
          <svg
            viewBox="0 0 10 36"
            aria-hidden="true"
            className={`pointer-events-none absolute right-[1.5px] top-1/2 -translate-y-1/2 z-22 -scale-x-100 ${
              size === 'lg' ? 'w-2.5 h-9' : 'w-2 h-7'
            }`}
            style={filterStyle}
          >
            <line x1="3" y1="2" x2="3" y2="12" stroke={color} strokeWidth="0.9" strokeOpacity="0.65" />
            <polygon points="3.5,14 6.5,18 3.5,22 0.5,18" fill={color} fillOpacity="0.92" />
            <line x1="3" y1="24" x2="3" y2="34" stroke={color} strokeWidth="0.9" strokeOpacity="0.65" />
          </svg>
        </>
      )}
    </>
  );
};

interface StructureFrameProps {
  model: StructureBorderModel;
  accentColor: string;
  glowColor?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

/**
 * 4 Selectable Architectural Border Models exclusively framing Structure cards,
 * each with unique geometry while tinting luminous inlays and accents by the card's Tier.
 */
export const StructureCardFrame: React.FC<StructureFrameProps> = ({
  model,
  accentColor,
  glowColor,
  size = 'md',
}) => {
  const cornerDim =
    size === 'xs'
      ? 'w-3.5 h-3.5'
      : size === 'sm'
      ? 'w-4.5 h-4.5'
      : size === 'lg'
      ? 'w-8 h-8'
      : 'w-5.5 h-5.5';

  const filterStyle = glowColor ? { filter: `drop-shadow(0 0 3px ${glowColor})` } : undefined;

  // Model 1: Monólito de Obsidiana — Stepped chamfered obsidian corner brackets & angular Tier inlay
  if (model === 'obsidian_monolith') {
    const renderCorner = (posClass: string) => (
      <svg
        viewBox="0 0 36 36"
        aria-hidden="true"
        className={`pointer-events-none absolute z-22 ${cornerDim} ${posClass}`}
        style={filterStyle}
      >
        {/* Solid stepped dark obsidian corner block */}
        <polygon
          points="0,0 24,0 18,6 6,6 6,18 0,24"
          fill="#12101a"
          fillOpacity="0.92"
          stroke={accentColor}
          strokeWidth="1.2"
        />
        {/* Inner sharp chamfer diagonal */}
        <polyline
          points="2,28 2,10 10,2 28,2"
          fill="none"
          stroke={accentColor}
          strokeWidth="1.6"
        />
        <polygon points="3,3 9,3 3,9" fill={accentColor} fillOpacity="0.92" />
      </svg>
    );

    return (
      <>
        {/* Angular inner inset rule */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[2.5px] z-20 rounded-[1px]"
          style={{
            border: `1px solid ${accentColor}`,
            opacity: 0.35,
          }}
        />
        {renderCorner('top-0 left-0')}
        {renderCorner('top-0 right-0 -scale-x-100')}
        {renderCorner('bottom-0 left-0 -scale-y-100')}
        {renderCorner('bottom-0 right-0 -scale-x-100 -scale-y-100')}
        {size !== 'xs' && (
          <>
            {/* Top & bottom monolithic keystone notches */}
            <svg
              viewBox="0 0 44 8"
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 z-23 w-9 h-2"
              style={filterStyle}
            >
              <polygon points="2,0 42,0 36,6 8,6" fill="#14121d" stroke={accentColor} strokeWidth="1.1" />
              <line x1="14" y1="3" x2="30" y2="3" stroke={accentColor} strokeWidth="1.2" />
            </svg>
            <svg
              viewBox="0 0 44 8"
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 z-23 w-9 h-2 rotate-180"
              style={filterStyle}
            >
              <polygon points="2,0 42,0 36,6 8,6" fill="#14121d" stroke={accentColor} strokeWidth="1.1" />
              <line x1="14" y1="3" x2="30" y2="3" stroke={accentColor} strokeWidth="1.2" />
            </svg>
          </>
        )}
      </>
    );
  }

  // Model 2: Fortaleza de Aço — Double armored steel rail with metallic corner rivets & mid-edge studs
  if (model === 'forged_fortress') {
    const renderCorner = (posClass: string) => (
      <svg
        viewBox="0 0 36 36"
        aria-hidden="true"
        className={`pointer-events-none absolute z-22 ${cornerDim} ${posClass}`}
        style={filterStyle}
      >
        {/* Reinforced L-plate */}
        <path
          d="M 1 28 L 1 1 L 28 1 L 28 7 L 7 7 L 7 28 Z"
          fill="#26303f"
          fillOpacity="0.92"
          stroke="#94a3b8"
          strokeWidth="1"
        />
        {/* Inner Tier edge weld */}
        <polyline
          points="7.5,27 7.5,7.5 27,7.5"
          fill="none"
          stroke={accentColor}
          strokeWidth="1.35"
        />
        {/* Primary corner steel rivet + glowing Tier core */}
        <circle cx="4.5" cy="4.5" r="2.2" fill="#cbd5e1" stroke="#0f172a" strokeWidth="0.7" />
        <circle cx="4.5" cy="4.5" r="1.0" fill={accentColor} />
        {/* Secondary arm rivets */}
        <circle cx="17.5" cy="4" r="1.3" fill="#94a3b8" />
        <circle cx="4" cy="17.5" r="1.3" fill="#94a3b8" />
      </svg>
    );

    return (
      <>
        {/* Double armored rail */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[2px] z-20 rounded-[1px]"
          style={{
            border: '1.5px solid rgba(148, 163, 184, 0.45)',
            boxShadow: `inset 0 0 0 1px ${accentColor}55`,
          }}
        />
        {renderCorner('top-0 left-0')}
        {renderCorner('top-0 right-0 -scale-x-100')}
        {renderCorner('bottom-0 left-0 -scale-y-100')}
        {renderCorner('bottom-0 right-0 -scale-x-100 -scale-y-100')}
        {size !== 'xs' && (
          <>
            {/* Mid-side steel reinforcement clasps */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 z-22 w-[4px] h-7 bg-slate-400/80 border-y border-r border-slate-900 flex flex-col items-center justify-around py-1"
            >
              <span className="w-[2px] h-[2px] rounded-full" style={{ backgroundColor: accentColor }} />
              <span className="w-[2px] h-[2px] rounded-full" style={{ backgroundColor: accentColor }} />
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 z-22 w-[4px] h-7 bg-slate-400/80 border-y border-l border-slate-900 flex flex-col items-center justify-around py-1"
            >
              <span className="w-[2px] h-[2px] rounded-full" style={{ backgroundColor: accentColor }} />
              <span className="w-[2px] h-[2px] rounded-full" style={{ backgroundColor: accentColor }} />
            </div>
          </>
        )}
      </>
    );
  }

  // Model 3: Mármore Imperial — Classical carved stone geometric meander & double temple hairlines
  if (model === 'imperial_marble') {
    const renderCorner = (posClass: string) => (
      <svg
        viewBox="0 0 38 38"
        aria-hidden="true"
        className={`pointer-events-none absolute z-22 ${cornerDim} ${posClass}`}
        style={filterStyle}
      >
        {/* Outer pale marble carved corner */}
        <polyline
          points="2,30 2,2 30,2"
          fill="none"
          stroke="#e7e0d2"
          strokeWidth="2.2"
          strokeLinecap="square"
        />
        {/* Classical Greek-key / geometric meander step */}
        <polyline
          points="2,18 11,18 11,11 6.5,11 6.5,6.5 18,6.5 18,2"
          fill="none"
          stroke={accentColor}
          strokeWidth="1.4"
          strokeLinecap="square"
        />
        {/* Inner shadow relief */}
        <polyline
          points="14,14 26,14 26,6 33,6"
          fill="none"
          stroke="#d6cdc0"
          strokeWidth="0.9"
          strokeOpacity="0.65"
        />
        <rect x="3.5" y="3.5" width="3.2" height="3.2" fill={accentColor} />
      </svg>
    );

    return (
      <>
        {/* Classical twin temple rules */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[2px] z-20 rounded-[1px]"
          style={{
            border: '1px solid rgba(231, 224, 210, 0.55)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[4.5px] z-20 rounded-[1px]"
          style={{
            border: `1px solid ${accentColor}`,
            opacity: 0.42,
          }}
        />
        {renderCorner('top-0 left-0')}
        {renderCorner('top-0 right-0 -scale-x-100')}
        {renderCorner('bottom-0 left-0 -scale-y-100')}
        {renderCorner('bottom-0 right-0 -scale-x-100 -scale-y-100')}
      </>
    );
  }

  // Model 4: Cristal Arcano — Faceted platinum rim with sharp geometric Tier-lit crystal veins
  const renderCrystalCorner = (posClass: string) => (
    <svg
      viewBox="0 0 40 40"
      aria-hidden="true"
      className={`pointer-events-none absolute z-22 ${cornerDim} ${posClass}`}
      style={filterStyle}
    >
      {/* Platinum geometric facet frame */}
      <polygon
        points="1,1 26,1 18,6 6,6 6,18 1,26"
        fill="rgba(226, 232, 240, 0.16)"
        stroke="#e2e8f0"
        strokeWidth="1.15"
      />
      {/* Luminous Tier-colored crystal energy shards */}
      <polygon
        points="2,2 14,2 7,7 2,14"
        fill={accentColor}
        fillOpacity="0.82"
      />
      <polyline
        points="7,7 16,12 24,5"
        fill="none"
        stroke={accentColor}
        strokeWidth="1.25"
        strokeOpacity="0.95"
      />
      <polyline
        points="7,7 12,16 5,24"
        fill="none"
        stroke={accentColor}
        strokeWidth="1.25"
        strokeOpacity="0.95"
      />
      <polygon points="15.5,11.5 17.5,12.5 15.5,14.5 13.5,12.5" fill="#ffffff" fillOpacity="0.9" />
    </svg>
  );

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[2px] z-20 rounded-[1px]"
        style={{
          border: '1px solid rgba(226, 232, 240, 0.48)',
          boxShadow: glowColor ? `inset 0 0 12px ${glowColor}` : undefined,
        }}
      />
      {renderCrystalCorner('top-0 left-0')}
      {renderCrystalCorner('top-0 right-0 -scale-x-100')}
      {renderCrystalCorner('bottom-0 left-0 -scale-y-100')}
      {renderCrystalCorner('bottom-0 right-0 -scale-x-100 -scale-y-100')}
      {size !== 'xs' && (
        <>
          <svg
            viewBox="0 0 10 40"
            aria-hidden="true"
            className="pointer-events-none absolute left-[1px] top-1/2 -translate-y-1/2 z-22 w-2 h-8"
            style={filterStyle}
          >
            <polygon points="1,4 5,14 1,20 5,26 1,36" fill="none" stroke={accentColor} strokeWidth="1.2" />
            <polygon points="1,16 6,20 1,24" fill={accentColor} fillOpacity="0.92" />
          </svg>
          <svg
            viewBox="0 0 10 40"
            aria-hidden="true"
            className="pointer-events-none absolute right-[1px] top-1/2 -translate-y-1/2 z-22 -scale-x-100 w-2 h-8"
            style={filterStyle}
          >
            <polygon points="1,4 5,14 1,20 5,26 1,36" fill="none" stroke={accentColor} strokeWidth="1.2" />
            <polygon points="1,16 6,20 1,24" fill={accentColor} fillOpacity="0.92" />
          </svg>
        </>
      )}
    </>
  );
};
