import React, { useEffect, useRef } from 'react';
import { Snowflake } from 'lucide-react';
import { sound } from '../services/soundEffects';
import { useVisualPreferences } from '../utils/visualTheme';

export interface CrioGeneseVfxState {
  id: string;
  targetSide: 'opponent' | 'player' | 'center';
  enemyUnitCount?: number;
  targetLabel?: string;
}

interface CrioGeneseVfxOverlayProps {
  vfx: CrioGeneseVfxState | null;
  onComplete?: () => void;
}

interface VortexParticle {
  angle: number;
  angularSpeed: number;
  heightRatio: number; // 0 (base) to 1 (top of funnel)
  verticalSpeed: number;
  radiusOffset: number;
  size: number;
  type: 'prism' | 'snowflake' | 'mist' | 'glint';
  color: string;
  rotation: number;
  rotationSpeed: number;
  alpha: number;
  shell: 'inner' | 'outer';
}

interface ShatterParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vRot: number;
  alpha: number;
  color: string;
  isSnowflake: boolean;
}

interface FrostCrackBranch {
  angle: number;
  len: number;
  midAngleOffset: number;
  subBranches: { frac: number; angleOffset: number; len: number }[];
}

interface IceSpireCluster {
  x: number;
  y: number;
  triggerProgress: number;
  activated: boolean;
  scale: number;
  flashAlpha: number;
  spikes: { angle: number; height: number; width: number; colorLight: string; colorDark: string }[];
  cracks: FrostCrackBranch[];
}

export const CrioGeneseVfxOverlay: React.FC<CrioGeneseVfxOverlayProps> = ({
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

    const totalDurationMs = isOff ? 45 : isStatic ? 750 : 2300;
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
    const safetyTimer = window.setTimeout(finish, isOff ? 45 : isStatic ? 750 : totalDurationMs + 250);

    try {
      sound.playCrioGenese();
    } catch {
      // Ignore audio block before user gesture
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

    const targetY =
      vfx.targetSide === 'opponent'
        ? height * 0.30
        : vfx.targetSide === 'player'
        ? height * 0.68
        : height * 0.50;

    const funnelHeight = Math.min(height * 0.48, 390);
    const baseRadius = 26;
    const topRadius = 152;

    const palette = ['#ffffff', '#f0f9ff', '#bae6fd', '#67e8f9', '#38bdf8', '#0284c7'];

    // 1. Partículas orbitando em duplo invólucro contrarrotativo (núcleo interno + camada externa)
    const vortexParticles: VortexParticle[] = [];
    for (let i = 0; i < 200; i++) {
      const shell: VortexParticle['shell'] = i % 3 === 0 ? 'inner' : 'outer';
      const type: VortexParticle['type'] =
        i % 5 === 0 ? 'snowflake' : i % 4 === 0 ? 'mist' : i % 2 === 0 ? 'prism' : 'glint';
      const dir = shell === 'inner' ? 1 : -1;
      vortexParticles.push({
        angle: Math.random() * Math.PI * 2,
        angularSpeed: dir * (shell === 'inner' ? 0.19 + Math.random() * 0.14 : 0.09 + Math.random() * 0.11),
        heightRatio: Math.random(),
        verticalSpeed: 0.015 + Math.random() * 0.022,
        radiusOffset: (Math.random() - 0.5) * (shell === 'inner' ? 16 : 34),
        size:
          type === 'mist'
            ? 24 + Math.random() * 26
            : type === 'snowflake'
            ? 6.5 + Math.random() * 7
            : 4.5 + Math.random() * 6.5,
        type,
        color: palette[Math.floor(Math.random() * palette.length)],
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.24,
        alpha: type === 'mist' ? 0.18 + Math.random() * 0.14 : 0.84 + Math.random() * 0.16,
        shell,
      });
    }

    // 2. Pontos de impacto com prismas multifacetados e rede de rachaduras glaciais
    const slotCount = Math.max(3, Math.min(6, vfx.enemyUnitCount || 5));
    const rowSpan = Math.min(width * 0.66, 780);
    const startX = width / 2 - rowSpan / 2;
    const endX = width / 2 + rowSpan / 2;

    const spireClusters: IceSpireCluster[] = [];
    for (let i = 0; i < slotCount; i++) {
      const frac = slotCount === 1 ? 0.5 : i / (slotCount - 1);
      const sx = startX + frac * rowSpan;
      const spikes = [
        { angle: -0.44, height: 58 + Math.random() * 14, width: 17, colorLight: '#7dd3fc', colorDark: '#0369a1' },
        { angle: -0.20, height: 88 + Math.random() * 18, width: 23, colorLight: '#bae6fd', colorDark: '#0284c7' },
        { angle: 0.0, height: 114 + Math.random() * 20, width: 27, colorLight: '#f0f9ff', colorDark: '#0ea5e9' },
        { angle: 0.21, height: 84 + Math.random() * 18, width: 22, colorLight: '#7dd3fc', colorDark: '#0284c7' },
        { angle: 0.44, height: 54 + Math.random() * 14, width: 16, colorLight: '#67e8f9', colorDark: '#075985' },
      ];
      const cracks: FrostCrackBranch[] = Array.from({ length: 6 }, (_, cIdx) => {
        const baseA = (cIdx * Math.PI * 2) / 6 + (Math.random() - 0.5) * 0.3;
        return {
          angle: baseA,
          len: 46 + Math.random() * 34,
          midAngleOffset: (Math.random() - 0.5) * 0.35,
          subBranches: [
            { frac: 0.48, angleOffset: 0.48, len: 16 + Math.random() * 14 },
            { frac: 0.68, angleOffset: -0.52, len: 12 + Math.random() * 12 },
          ],
        };
      });
      spireClusters.push({
        x: sx,
        y: targetY + 38,
        triggerProgress: 0.09 + frac * 0.50,
        activated: false,
        scale: 0,
        flashAlpha: 0,
        spikes,
        cracks,
      });
    }

    const shatterParticles: ShatterParticle[] = [];
    const spawnShatterBurst = (bx: number, by: number, count: number, speedMult = 1) => {
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
        const spd = (3.2 + Math.random() * 7.8) * speedMult;
        shatterParticles.push({
          x: bx,
          y: by,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 2.0,
          size: 4.5 + Math.random() * 7.5,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.26,
          alpha: 1,
          color: palette[Math.floor(Math.random() * palette.length)],
          isSnowflake: i % 3 === 0,
        });
      }
    };

    const drawSnowflake = (radius: number, color: string) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.65;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3;
        const cos = Math.cos(a);
        const sin = Math.sin(a);
        ctx.moveTo(0, 0);
        ctx.lineTo(cos * radius, sin * radius);
        const bLen = radius * 0.42;
        const bx = cos * (radius * 0.58);
        const by = sin * (radius * 0.58);
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a + 0.56) * bLen, by + Math.sin(a + 0.56) * bLen);
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a - 0.56) * bLen, by + Math.sin(a - 0.56) * bLen);
      }
      ctx.stroke();
    };

    const drawIcePrism = (size: number, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, -size * 1.75);
      ctx.lineTo(size * 0.72, -size * 0.1);
      ctx.lineTo(0, size * 1.45);
      ctx.lineTo(-size * 0.72, -size * 0.1);
      ctx.closePath();
      ctx.fill();
      // Faceta especular esquerda
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.beginPath();
      ctx.moveTo(0, -size * 1.75);
      ctx.lineTo(0, size * 1.45);
      ctx.lineTo(-size * 0.72, -size * 0.1);
      ctx.closePath();
      ctx.fill();
    };

    const drawHexRuneRing = (cx: number, cy: number, rx: number, ry: number, rot: number, alpha: number) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / Math.max(1, rx));
      ctx.rotate(rot);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2.4;
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      for (let i = 0; i <= 6; i++) {
        const a = (i * Math.PI) / 3;
        const px = Math.cos(a) * rx;
        const py = Math.sin(a) * rx;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.strokeStyle = '#67e8f9';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, rx * 0.78, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    };

    const startTime = performance.now();
    let novaTriggered = false;
    let novaProgress = 0;

    const animate = (now: number) => {
      if (completed) return;
      const elapsed = Math.max(0, now - startTime);
      const progress = Math.max(0, Math.min(1, elapsed / totalDurationMs));
      const timeSec = elapsed * 0.001;

      ctx.clearRect(0, 0, width, height);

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

      try {
        // 0.00 -> 0.64: Varredura precisa sobre todas as unidades inimigas
        // 0.64 -> 1.00: Retorno ao centro e Nova Hexagonal Criogênica
        let tornadoBaseX = width / 2;
        if (progress < 0.64) {
          const sweepT = progress / 0.64;
          const eased = sweepT < 0.5 ? 2 * sweepT * sweepT : 1 - Math.pow(-2 * sweepT + 2, 2) / 2;
          tornadoBaseX = startX - 30 + eased * (rowSpan + 60);
        } else {
          const returnT = Math.min(1, (progress - 0.64) / 0.13);
          const easeOut = 1 - Math.pow(1 - returnT, 3);
          tornadoBaseX = (endX + 30) * (1 - easeOut) + (width / 2) * easeOut;
        }

        const tornadoBaseY = targetY + 46;

        if (progress >= 0.69 && !novaTriggered) {
          novaTriggered = true;
          spawnShatterBurst(width / 2, targetY, 58, 1.45);
        }
        if (novaTriggered) {
          novaProgress = Math.min(1, (progress - 0.69) / 0.31);
        }

        // ==============================================================
        // CAMADA A: CÂMARA DE CONDENSAÇÃO SUBZERO & CORRENTES ÁRTICAS
        // ==============================================================
        ctx.save();
        const rowGlow = ctx.createLinearGradient(0, targetY - 135, 0, targetY + 115);
        rowGlow.addColorStop(0, 'transparent');
        rowGlow.addColorStop(0.5, `rgba(14, 165, 233, ${0.28 * masterAlpha})`);
        rowGlow.addColorStop(1, 'transparent');
        ctx.fillStyle = rowGlow;
        ctx.fillRect(0, targetY - 135, width, 250);

        // Rajadas cortantes de vento subzero com gradiente de cauda
        ctx.globalCompositeOperation = 'lighter';
        for (let wLine = 0; wLine < 20; wLine++) {
          const speed = 1350 + (wLine % 4) * 240;
          const wx = ((wLine * 149 + timeSec * speed) % (width + 360)) - 180;
          const wy = targetY - 165 + ((wLine * 57) % 290);
          const len = 85 + (wLine % 3) * 35;
          const wg = ctx.createLinearGradient(wx, wy, wx + len, wy + 14);
          wg.addColorStop(0, 'transparent');
          wg.addColorStop(0.6, `rgba(186, 230, 253, ${0.42 * masterAlpha})`);
          wg.addColorStop(1, 'transparent');
          ctx.strokeStyle = wg;
          ctx.lineWidth = 1.6 + (wLine % 2) * 0.8;
          ctx.beginPath();
          ctx.moveTo(wx, wy);
          ctx.lineTo(wx + len, wy + 14);
          ctx.stroke();
        }
        ctx.restore();

        // ==============================================================
        // CAMADA B: RACHADURAS NO SOLO & ESTALAGMITES MULTIFACETADAS
        // ==============================================================
        for (const cluster of spireClusters) {
          if (!cluster.activated && progress >= cluster.triggerProgress) {
            cluster.activated = true;
            cluster.flashAlpha = 1;
            spawnShatterBurst(cluster.x, cluster.y - 36, 22, 1.0);
          }
          if (cluster.activated) {
            cluster.scale = Math.min(1, cluster.scale + 0.16);
            cluster.flashAlpha *= 0.84;
            const fadeOut = progress > 0.84 ? Math.max(0, (1 - progress) / 0.16) : 1;
            const popScale = cluster.scale < 0.85
              ? cluster.scale * 1.12
              : 0.952 + (cluster.scale - 0.85) * 0.32;

            ctx.save();
            ctx.translate(cluster.x, cluster.y);
            ctx.globalAlpha = fadeOut;

            // Rede de rachaduras glaciais se propagando no solo da unidade
            ctx.save();
            ctx.scale(1, 0.34);
            ctx.strokeStyle = '#bae6fd';
            ctx.lineWidth = 2.0;
            ctx.shadowColor = '#38bdf8';
            ctx.shadowBlur = 12;
            const crackGrow = Math.min(1, cluster.scale * 1.15);
            for (const br of cluster.cracks) {
              const ex = Math.cos(br.angle) * br.len * crackGrow;
              const ey = Math.sin(br.angle) * br.len * crackGrow;
              const mx = Math.cos(br.angle + br.midAngleOffset) * br.len * 0.52 * crackGrow;
              const my = Math.sin(br.angle + br.midAngleOffset) * br.len * 0.52 * crackGrow;
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.lineTo(mx, my);
              ctx.lineTo(ex, ey);
              ctx.stroke();
              for (const sb of br.subBranches) {
                if (crackGrow > sb.frac) {
                  const sx = mx + (ex - mx) * ((sb.frac - 0.5) * 1.2);
                  const sy = my + (ey - my) * ((sb.frac - 0.5) * 1.2);
                  const sLen = sb.len * ((crackGrow - sb.frac) / (1 - sb.frac));
                  ctx.beginPath();
                  ctx.moveTo(sx, sy);
                  ctx.lineTo(
                    sx + Math.cos(br.angle + sb.angleOffset) * sLen,
                    sy + Math.sin(br.angle + sb.angleOffset) * sLen
                  );
                  ctx.stroke();
                }
              }
            }
            ctx.restore();

            // Halo glacial & selo hexagonal no chão
            const floorGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, 74);
            floorGrad.addColorStop(0, 'rgba(224, 242, 254, 0.9)');
            floorGrad.addColorStop(0.45, 'rgba(56, 189, 248, 0.58)');
            floorGrad.addColorStop(1, 'transparent');
            ctx.fillStyle = floorGrad;
            ctx.beginPath();
            ctx.ellipse(0, 0, 74 * popScale, 24 * popScale, 0, 0, Math.PI * 2);
            ctx.fill();

            drawHexRuneRing(0, 0, 48 * popScale, 15 * popScale, timeSec * 1.8, fadeOut * 0.85);

            // Flash criogênico no momento do impacto
            if (cluster.flashAlpha > 0.03) {
              ctx.save();
              ctx.globalCompositeOperation = 'lighter';
              const fg = ctx.createRadialGradient(0, -40, 2, 0, -40, 95);
              fg.addColorStop(0, `rgba(255, 255, 255, ${cluster.flashAlpha * 0.92})`);
              fg.addColorStop(0.5, `rgba(103, 232, 249, ${cluster.flashAlpha * 0.55})`);
              fg.addColorStop(1, 'transparent');
              ctx.fillStyle = fg;
              ctx.beginPath();
              ctx.arc(0, -40, 95, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }

            // Estalagmites de Cristal Multifacetado (lado iluminado + lado sombreado + aresta especular)
            ctx.save();
            ctx.scale(popScale, popScale);
            for (const sp of cluster.spikes) {
              ctx.save();
              ctx.rotate(sp.angle);
              ctx.shadowColor = '#38bdf8';
              ctx.shadowBlur = 14;

              // Face direita (mais profunda)
              const rightGrad = ctx.createLinearGradient(0, 0, 0, -sp.height);
              rightGrad.addColorStop(0, sp.colorDark);
              rightGrad.addColorStop(0.65, '#0ea5e9');
              rightGrad.addColorStop(1, '#e0f2fe');
              ctx.fillStyle = rightGrad;
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.lineTo(0, -sp.height);
              ctx.lineTo(sp.width * 0.54, -sp.height * 0.16);
              ctx.lineTo(sp.width * 0.42, 0);
              ctx.closePath();
              ctx.fill();

              // Face esquerda (especular clara)
              const leftGrad = ctx.createLinearGradient(0, 0, 0, -sp.height);
              leftGrad.addColorStop(0, '#0284c7');
              leftGrad.addColorStop(0.45, sp.colorLight);
              leftGrad.addColorStop(1, '#ffffff');
              ctx.fillStyle = leftGrad;
              ctx.beginPath();
              ctx.moveTo(-sp.width * 0.44, 0);
              ctx.lineTo(-sp.width * 0.52, -sp.height * 0.22);
              ctx.lineTo(0, -sp.height);
              ctx.lineTo(0, 0);
              ctx.closePath();
              ctx.fill();

              // Aresta central cristalina brilhante
              ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
              ctx.lineWidth = 1.3;
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.lineTo(0, -sp.height);
              ctx.stroke();
              ctx.restore();
            }
            ctx.restore();

            // Indicador flutuante atualizado: "-6 · CONGELADO"
            const floatOffset = Math.min(28, cluster.scale * 24);
            const tagY = -124 - floatOffset * 0.4;
            ctx.fillStyle = 'rgba(2, 6, 23, 0.90)';
            ctx.strokeStyle = '#67e8f9';
            ctx.lineWidth = 1.6;
            ctx.shadowColor = '#06b6d4';
            ctx.shadowBlur = 12;
            ctx.beginPath();
            ctx.roundRect(-72, tagY - 14, 144, 24, 8);
            ctx.fill();
            ctx.stroke();

            ctx.shadowBlur = 0;
            ctx.font = '900 12px Cinzel, serif';
            ctx.textAlign = 'center';
            ctx.fillStyle = '#ecfeff';
            ctx.fillText('❄️ -6 · CONGELADO', 0, tagY + 2);

            ctx.restore();
          }
        }

        // ==============================================================
        // CAMADA C: FUNIL DUPLO CONTRARROTATIVO DO VÓRTICE CRIOGÊNICO
        // ==============================================================
        ctx.save();
        const bodySteps = 30;
        for (let i = 0; i < bodySteps; i++) {
          const hRatio = i / (bodySteps - 1);
          const swayX =
            Math.sin(timeSec * 9.8 - hRatio * 5.4) * (12 + hRatio * 24) +
            Math.cos(timeSec * 5.8 + hRatio * 3.0) * 8;
          const cx = tornadoBaseX + swayX;
          const cy = tornadoBaseY - hRatio * funnelHeight;
          const r = baseRadius + Math.pow(hRatio, 1.24) * (topRadius - baseRadius);

          const darkGrad = ctx.createRadialGradient(cx, cy, r * 0.08, cx, cy, r * 1.18);
          darkGrad.addColorStop(0, `rgba(7, 89, 133, ${0.30 * masterAlpha})`);
          darkGrad.addColorStop(0.62, `rgba(12, 74, 110, ${0.18 * masterAlpha})`);
          darkGrad.addColorStop(1, 'transparent');
          ctx.fillStyle = darkGrad;
          ctx.beginPath();
          ctx.ellipse(cx, cy, r * 1.18, r * 0.34, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // Anéis elípticos luminosos (invólucro externo + núcleo interno contrarrotativo)
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        const ringCount = 48;
        for (let i = 0; i < ringCount; i++) {
          const hRatio = i / (ringCount - 1);
          const swayX =
            Math.sin(timeSec * 9.8 - hRatio * 5.4) * (12 + hRatio * 24) +
            Math.cos(timeSec * 5.8 + hRatio * 3.0) * 8;
          const ringCenterX = tornadoBaseX + swayX;
          const ringCenterY = tornadoBaseY - hRatio * funnelHeight;
          const outerR = baseRadius + Math.pow(hRatio, 1.24) * (topRadius - baseRadius);
          const innerR = outerR * 0.56;
          const outerRy = outerR * 0.28;
          const innerRy = innerR * 0.28;

          const outerAng = -timeSec * (11.5 - hRatio * 3) + i * 0.42;
          const innerAng = timeSec * (18.5 - hRatio * 4) + i * 0.58;

          ctx.save();
          ctx.translate(ringCenterX, ringCenterY);

          // Brilho central ciano-branco
          const coreGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, outerR * 1.05);
          coreGrad.addColorStop(0, `rgba(240, 249, 255, ${0.22 * masterAlpha})`);
          coreGrad.addColorStop(0.45, `rgba(56, 189, 248, ${0.12 * masterAlpha})`);
          coreGrad.addColorStop(1, 'transparent');
          ctx.fillStyle = coreGrad;
          ctx.beginPath();
          ctx.ellipse(0, 0, outerR * 1.05, outerRy * 1.2, 0, 0, Math.PI * 2);
          ctx.fill();

          // Camada externa (sentido horário)
          ctx.beginPath();
          ctx.ellipse(0, 0, outerR, outerRy, 0, outerAng, outerAng + Math.PI * 0.78);
          ctx.strokeStyle = i % 2 === 0 ? '#7dd3fc' : '#38bdf8';
          ctx.globalAlpha = masterAlpha * (0.28 + (1 - Math.abs(hRatio - 0.5)) * 0.42);
          ctx.lineWidth = 1.9 + (1 - hRatio) * 2.0;
          ctx.shadowColor = '#0ea5e9';
          ctx.shadowBlur = 12;
          ctx.stroke();

          // Núcleo interno (contrarrotativo veloz)
          ctx.beginPath();
          ctx.ellipse(0, 0, innerR, innerRy, 0, innerAng, innerAng + Math.PI * 0.9);
          ctx.strokeStyle = i % 2 === 0 ? '#ffffff' : '#a5f3fc';
          ctx.globalAlpha = masterAlpha * (0.42 + (1 - Math.abs(hRatio - 0.45)) * 0.44);
          ctx.lineWidth = 2.0 + (1 - hRatio) * 1.8;
          ctx.shadowColor = '#67e8f9';
          ctx.shadowBlur = 14;
          ctx.stroke();

          ctx.restore();
        }

        // 3 Fitas helicoidais prismáticas subindo pelo vórtice
        for (let strand = 0; strand < 3; strand++) {
          ctx.beginPath();
          const steps = 60;
          for (let s = 0; s <= steps; s++) {
            const hr = s / steps;
            const swayX =
              Math.sin(timeSec * 9.8 - hr * 5.4) * (12 + hr * 24) +
              Math.cos(timeSec * 5.8 + hr * 3.0) * 8;
            const r = baseRadius + Math.pow(hr, 1.24) * (topRadius - baseRadius);
            const theta = hr * Math.PI * 8.4 - timeSec * 17 + (strand * Math.PI * 2) / 3;
            const px = tornadoBaseX + swayX + Math.cos(theta) * r;
            const py = tornadoBaseY - hr * funnelHeight + Math.sin(theta) * (r * 0.27);
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = strand === 0 ? '#ffffff' : strand === 1 ? '#a5f3fc' : '#38bdf8';
          ctx.globalAlpha = masterAlpha * 0.78;
          ctx.lineWidth = strand === 0 ? 3.2 : 2.4;
          ctx.shadowColor = '#38bdf8';
          ctx.shadowBlur = 18;
          ctx.stroke();
        }
        ctx.restore();

        // ==============================================================
        // CAMADA D: PARTÍCULAS 3D ORBITANDO NO FUNIL (PRISMAS & FLOCOS)
        // ==============================================================
        for (const vp of vortexParticles) {
          vp.angle += vp.angularSpeed;
          vp.heightRatio += vp.verticalSpeed;
          if (vp.heightRatio > 1) vp.heightRatio -= 1;
          vp.rotation += vp.rotationSpeed;

          const hr = vp.heightRatio;
          const swayX =
            Math.sin(timeSec * 9.8 - hr * 5.4) * (12 + hr * 24) +
            Math.cos(timeSec * 5.8 + hr * 3.0) * 8;
          const baseFunnelR = baseRadius + Math.pow(hr, 1.24) * (topRadius - baseRadius);
          const funnelR = (vp.shell === 'inner' ? baseFunnelR * 0.62 : baseFunnelR) + vp.radiusOffset;

          const px = tornadoBaseX + swayX + Math.cos(vp.angle) * funnelR;
          const py = tornadoBaseY - hr * funnelHeight + Math.sin(vp.angle) * (funnelR * 0.28);
          const depthScale = 0.72 + (Math.sin(vp.angle) + 1) * 0.30;

          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(vp.rotation);
          ctx.scale(depthScale, depthScale);
          ctx.globalAlpha = vp.alpha * masterAlpha;

          if (vp.type === 'snowflake') {
            ctx.shadowColor = '#7dd3fc';
            ctx.shadowBlur = 10;
            drawSnowflake(vp.size, vp.color);
          } else if (vp.type === 'prism') {
            ctx.shadowColor = '#38bdf8';
            ctx.shadowBlur = 10;
            drawIcePrism(vp.size, vp.color);
          } else if (vp.type === 'mist') {
            const mistGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, vp.size);
            mistGrad.addColorStop(0, 'rgba(186, 230, 253, 0.52)');
            mistGrad.addColorStop(1, 'transparent');
            ctx.fillStyle = mistGrad;
            ctx.beginPath();
            ctx.arc(0, 0, vp.size, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.moveTo(0, -vp.size * 1.5);
            ctx.lineTo(vp.size * 0.42, 0);
            ctx.lineTo(0, vp.size * 1.5);
            ctx.lineTo(-vp.size * 0.42, 0);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();
        }

        // ==============================================================
        // CAMADA E: CLÍMAX — NOVA HEXAGONAL CRIOGÊNICA CONTROLADA (T1)
        // ==============================================================
        if (novaTriggered && novaProgress < 1) {
          const easeNova = 1 - Math.pow(1 - novaProgress, 2.4);
          const novaAlpha = (1 - novaProgress) * masterAlpha;
          const rx = 40 + easeNova * Math.min(width * 0.42, 420);
          const ry = rx * 0.34;

          drawHexRuneRing(width / 2, targetY, rx, ry, timeSec * 2.5, novaAlpha * 0.92);

          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = '#ffffff';
          ctx.globalAlpha = novaAlpha * 0.85;
          ctx.lineWidth = Math.max(1.5, 5.5 * (1 - novaProgress));
          ctx.shadowColor = '#38bdf8';
          ctx.shadowBlur = 24;
          ctx.beginPath();
          ctx.ellipse(width / 2, targetY, rx * 1.15, ry * 1.15, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Estilhaços de impacto
        for (const sp of shatterParticles) {
          if (sp.alpha <= 0.02) continue;
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.vy += 0.13;
          sp.rotation += sp.vRot;
          sp.alpha -= 0.024;

          ctx.save();
          ctx.translate(sp.x, sp.y);
          ctx.rotate(sp.rotation);
          ctx.globalAlpha = Math.max(0, sp.alpha);
          if (sp.isSnowflake) {
            drawSnowflake(sp.size, sp.color);
          } else {
            drawIcePrism(sp.size, sp.color);
          }
          ctx.restore();
        }
      } catch (err) {
        console.error('Erro na animação Crio-Gênese:', err);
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
  }, [vfx?.id, isOff, isStatic]);

  if (!vfx || isOff) return null;

  return (
    <div
      className="fixed inset-0 z-[95] pointer-events-none overflow-hidden select-none"
      style={{ zIndex: 95 }}
    >
      {/* Vinheta de Congelamento apenas no modo completo */}
      {!isStatic && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse at center, transparent 50%, rgba(2, 132, 199, 0.25) 82%, rgba(186, 230, 253, 0.46) 100%)',
            boxShadow: 'inset 0 0 96px rgba(56, 189, 248, 0.48)',
          }}
        />
      )}

      {/* Canvas 60fps apenas no modo completo */}
      {!isStatic && <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />}

      {/* Banner de Anúncio da Habilidade Crio-Gênese */}
      <div
        className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none"
        style={{
          top: vfx.targetSide === 'opponent' ? '10%' : vfx.targetSide === 'player' ? '46%' : '12%',
        }}
      >
        <div
          className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-2xl bg-slate-950/95 border-2 border-cyan-300 flex items-center gap-3 ${
            isStatic ? 'shadow-2xl' : 'shadow-[0_0_40px_rgba(56,189,248,0.85)] backdrop-blur-md'
          }`}
        >
          <div
            className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-cyan-500/25 border border-cyan-300/80 flex items-center justify-center ${
              isStatic ? '' : 'animate-spin-slow'
            }`}
          >
            <Snowflake size={18} className="text-cyan-100" />
          </div>
          <div className="flex flex-col items-start">
            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-base font-serif font-black tracking-[0.16em] text-white uppercase">
                Crio-Gênese
              </span>
              <span className="text-cyan-400">·</span>
              <span className="text-[10px] sm:text-xs font-bold text-cyan-300 uppercase tracking-wider">
                Vórtice Criogênico
              </span>
            </div>
            <span className="text-[10px] sm:text-xs font-mono text-cyan-100">
              {vfx.targetLabel || 'Unidades Inimigas'} · -6 Dano & Congelar por 2 Rodadas
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
