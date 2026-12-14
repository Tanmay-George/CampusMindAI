
import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

type WaveLayer = {
  element: SVGGElement | null;
  x: number;
  y: number;
  rotation: number;
  scaleX: number;
  scaleY: number;
  vx: number;
  vy: number;
  vr: number;
  vsx: number;
  vsy: number;
};

const waveSettings = [
  { x: 12, y: 8, rotate: 0.6, scale: 0.006, direction: 1 },
  { x: 18, y: 12, rotate: -0.9, scale: 0.01, direction: -1 },
  { x: 24, y: 16, rotate: 1.2, scale: 0.014, direction: 1 },
  { x: 30, y: 19, rotate: -1.5, scale: 0.018, direction: -1 },
  { x: 26, y: 17, rotate: 1.3, scale: 0.016, direction: 1 },
];

export default function EnergyBackground() {
  const prefersReducedMotion = useReducedMotion();
  const svgElement = useRef<SVGSVGElement | null>(null);
  const layers = useRef<WaveLayer[]>([]);
  const pointer = useRef({ x: 0, y: 0 });
  const animationFrame = useRef<number | null>(null);

  useEffect(() => {
    const waveElements =
      svgElement.current?.querySelectorAll<SVGGElement>(".wave-layer");
    if (!waveElements) return;

    layers.current = Array.from(waveElements, (element) => ({
      element,
      x: 0,
      y: 0,
      rotation: 0,
      scaleX: 1,
      scaleY: 1,
      vx: 0,
      vy: 0,
      vr: 0,
      vsx: 0,
      vsy: 0,
    }));

    if (prefersReducedMotion) {
      layers.current.forEach((layer) => {
        if (layer.element) layer.element.style.removeProperty("transform");
        layer.x = 0;
        layer.y = 0;
        layer.rotation = 0;
        layer.scaleX = 1;
        layer.scaleY = 1;
        layer.vx = 0;
        layer.vy = 0;
        layer.vr = 0;
        layer.vsx = 0;
        layer.vsy = 0;
      });
      return;
    }

    const handleMouseMove = (event: MouseEvent) => {
      pointer.current = {
        x: (event.clientX / window.innerWidth - 0.5) * 2,
        y: (event.clientY / window.innerHeight - 0.5) * 2,
      };
    };

    window.addEventListener("mousemove", handleMouseMove);

    const animate = () => {
      layers.current.forEach((layer, index) => {
        if (!layer.element) return;

        const setting = waveSettings[index];
        if (!setting) return;

        const targetX = pointer.current.x * setting.x;
        const targetY = pointer.current.y * setting.y;

        const targetRotation =
          pointer.current.x * setting.rotate * setting.direction;

        const targetScaleX =
          1 + pointer.current.x * setting.scale * setting.direction;

        const targetScaleY =
          1 + pointer.current.y * setting.scale;

        const stiffness = 0.045;
        const damping = 0.82;

        layer.vx = (layer.vx + (targetX - layer.x) * stiffness) * damping;
        layer.vy = (layer.vy + (targetY - layer.y) * stiffness) * damping;

        layer.vr =
          (layer.vr + (targetRotation - layer.rotation) * stiffness) * damping;

        layer.vsx =
          (layer.vsx + (targetScaleX - layer.scaleX) * stiffness) * damping;

        layer.vsy =
          (layer.vsy + (targetScaleY - layer.scaleY) * stiffness) * damping;

        layer.x += layer.vx;
        layer.y += layer.vy;
        layer.rotation += layer.vr;
        layer.scaleX += layer.vsx;
        layer.scaleY += layer.vsy;

        layer.element.style.transform = `
          translate(${layer.x}px, ${layer.y}px)
          rotate(${layer.rotation}deg)
          scale(${layer.scaleX}, ${layer.scaleY})
        `;
      });

      animationFrame.current = requestAnimationFrame(animate);
    };

    animationFrame.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);

      if (animationFrame.current !== null) {
        cancelAnimationFrame(animationFrame.current);
      }
    };
  }, [prefersReducedMotion]);

  return (
    <svg
      ref={svgElement}
      className="energy-flow"
      viewBox="0 0 1440 900"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="waveBack" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4A3609" />
          <stop offset="50%" stopColor="#A87913" />
          <stop offset="100%" stopColor="#2E2508" />
        </linearGradient>

        <linearGradient id="waveMiddle" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#70510C" />
          <stop offset="48%" stopColor="#C58B00" />
          <stop offset="100%" stopColor="#7A5A10" />
        </linearGradient>

        <linearGradient id="waveFront" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#D5AD51" />
          <stop offset="45%" stopColor="#A87913" />
          <stop offset="100%" stopColor="#493708" />
        </linearGradient>

        <linearGradient id="waveHighlight" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#8B6410" />
          <stop offset="50%" stopColor="#FFF1C7" />
          <stop offset="100%" stopColor="#C58B00" />
        </linearGradient>

        <filter id="waveGlow" x="-20%" y="-30%" width="140%" height="170%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
      </defs>

      <g className="wave-layer wave-glow">
        <path
          d="M-250 650 C100 490 260 750 590 625 S1050 470 1690 650 L1690 1050 L-250 1050 Z"
          fill="#C58B00"
          filter="url(#waveGlow)"
          opacity=".22"
        />
      </g>

      <g className="wave-layer wave-back">
        <path
          d="M-250 610 C100 480 290 690 600 590 S1100 440 1690 610 L1690 1050 L-250 1050 Z"
          fill="url(#waveBack)"
        />
      </g>

      <g className="wave-layer wave-middle">
        <path
          d="M-250 700 C100 560 310 790 650 680 S1120 530 1690 700 L1690 1050 L-250 1050 Z"
          fill="url(#waveMiddle)"
        />
      </g>

      <g className="wave-layer wave-front">
        <path
          d="M-250 765 C130 620 360 850 700 750 S1170 620 1690 755 L1690 1050 L-250 1050 Z"
          fill="url(#waveFront)"
        />
      </g>

      <g className="wave-layer wave-highlight">
        <path
          d="M-250 765 C130 620 360 850 700 750 S1170 620 1690 755"
          fill="none"
          stroke="url(#waveHighlight)"
          strokeWidth="5"
          opacity=".85"
        />
      </g>
    </svg>
  );
}
