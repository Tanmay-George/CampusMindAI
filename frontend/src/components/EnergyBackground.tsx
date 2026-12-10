
import { useEffect, useRef } from "react";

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
  { x: 24, y: 15, rotate: 1.2, scale: 0.012, direction: 1 },
  { x: 38, y: 23, rotate: -1.8, scale: 0.020, direction: -1 },
  { x: 52, y: 30, rotate: 2.5, scale: 0.027, direction: 1 },
  { x: 66, y: 38, rotate: -3.0, scale: 0.035, direction: -1 },
  { x: 60, y: 35, rotate: 2.8, scale: 0.030, direction: 1 },
];

export default function EnergyBackground() {
  const layers = useRef<WaveLayer[]>([]);
  const pointer = useRef({ x: 0, y: 0 });
  const animationFrame = useRef<number | null>(null);

  useEffect(() => {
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

        const stiffness = 0.065;
        const damping = 0.78;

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
  }, []);

  const setLayer = (index: number) => (element: SVGGElement | null) => {
    if (!layers.current[index]) {
      layers.current[index] = {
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
      };
    } else {
      layers.current[index].element = element;
    }
  };

  return (
    <svg
      className="energy-flow"
      viewBox="0 0 1440 900"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="waveBack" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#65001f" />
          <stop offset="50%" stopColor="#bd073b" />
          <stop offset="100%" stopColor="#430018" />
        </linearGradient>

        <linearGradient id="waveMiddle" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#8e002d" />
          <stop offset="48%" stopColor="#ff174d" />
          <stop offset="100%" stopColor="#92002e" />
        </linearGradient>

        <linearGradient id="waveFront" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ff5279" />
          <stop offset="45%" stopColor="#e50943" />
          <stop offset="100%" stopColor="#720021" />
        </linearGradient>

        <linearGradient id="waveHighlight" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#a50036" />
          <stop offset="50%" stopColor="#ff91aa" />
          <stop offset="100%" stopColor="#c6003d" />
        </linearGradient>

        <filter id="waveGlow" x="-20%" y="-30%" width="140%" height="170%">
          <feGaussianBlur stdDeviation="24" />
        </filter>
      </defs>

      <g ref={setLayer(0)} className="wave-layer wave-glow">
        <path
          d="M-250 650 C100 490 260 750 590 625 S1050 470 1690 650 L1690 1050 L-250 1050 Z"
          fill="#ff174d"
          filter="url(#waveGlow)"
          opacity=".48"
        />
      </g>

      <g ref={setLayer(1)} className="wave-layer wave-back">
        <path
          d="M-250 610 C100 480 290 690 600 590 S1100 440 1690 610 L1690 1050 L-250 1050 Z"
          fill="url(#waveBack)"
        />
      </g>

      <g ref={setLayer(2)} className="wave-layer wave-middle">
        <path
          d="M-250 700 C100 560 310 790 650 680 S1120 530 1690 700 L1690 1050 L-250 1050 Z"
          fill="url(#waveMiddle)"
        />
      </g>

      <g ref={setLayer(3)} className="wave-layer wave-front">
        <path
          d="M-250 765 C130 620 360 850 700 750 S1170 620 1690 755 L1690 1050 L-250 1050 Z"
          fill="url(#waveFront)"
        />
      </g>

      <g ref={setLayer(4)} className="wave-layer wave-highlight">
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
