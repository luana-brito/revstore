"use client";

import { useEffect, useRef, useState, useMemo, useCallback } from "react";
import { motion, useAnimationControls } from "framer-motion";

const LIGHTNING_COUNT_DESKTOP = 5;
const LIGHTNING_COUNT_MOBILE = 2;
const PARTICLE_COUNT_DESKTOP = 12;
const PARTICLE_COUNT_MOBILE = 4;
const LIGHTNING_MIN_MS = 2500;
const LIGHTNING_MAX_MS = 6000;
const PULSE_DURATION = 4;

const LIGHTNING_PATHS = [
  "M50 0 L30 80 L45 80 L20 160 L60 75 L40 75 L65 220 L80 100 L55 100 Z",
  "M50 0 L35 90 L48 90 L25 170 L70 85 L42 85 L72 240 L75 110 L58 110 Z",
  "M50 0 L40 70 L52 70 L28 150 L65 80 L45 80 L68 200 L78 95 L52 95 Z",
];

interface RevAnimatedBackgroundProps {
  /** URL da imagem base (nuvens, céu). Ex: /images/hero-bg.png */
  baseImageSrc?: string;
  /** Desativar todas as animações (override de prefers-reduced-motion) */
  disableAnimations?: boolean;
  /** Se true, preenche só o bloco pai (absolute). Se false, tela inteira fixa. */
  contained?: boolean;
}

export function RevAnimatedBackground({
  baseImageSrc = "/images/hero-bg.png",
  disableAnimations = false,
  contained = false,
}: RevAnimatedBackgroundProps) {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [mouse, setMouse] = useState({ x: 0.5, y: 0.5 });
  const containerRef = useRef<HTMLDivElement>(null);
  const pulseControls = useAnimationControls();
  const lightningKeys = useRef(0);
  const [activeLightnings, setActiveLightnings] = useState<
    { id: number; x: number; y: number; path: string }[]
  >([]);

  const noAnimations = disableAnimations || reducedMotion;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    if (noAnimations) return;
    pulseControls.start({
      opacity: [0.25, 0.55, 0.3, 0.25],
      scale: [1, 1.08, 1],
      transition: {
        duration: PULSE_DURATION,
        repeat: Infinity,
        ease: "easeInOut",
      },
    });
  }, [noAnimations, pulseControls]);

  const triggerOneLightning = useCallback(() => {
    const count = isMobile ? LIGHTNING_COUNT_MOBILE : LIGHTNING_COUNT_DESKTOP;
    const id = ++lightningKeys.current;
    const x = 0.1 + Math.random() * 0.8;
    const y = 0.05 + Math.random() * 0.5;
    const path = LIGHTNING_PATHS[Math.floor(Math.random() * LIGHTNING_PATHS.length)];
    setActiveLightnings((prev) => {
      const next = [...prev, { id, x, y, path }].slice(-count);
      return next;
    });
    setTimeout(() => {
      setActiveLightnings((prev) => prev.filter((l) => l.id !== id));
    }, 450);
  }, [isMobile]);

  useEffect(() => {
    if (noAnimations) return;
    let timeoutId: ReturnType<typeof setTimeout>;
    const schedule = () => {
      const delay = LIGHTNING_MIN_MS + Math.random() * (LIGHTNING_MAX_MS - LIGHTNING_MIN_MS);
      timeoutId = setTimeout(() => {
        triggerOneLightning();
        schedule();
      }, delay);
    };
    schedule();
    return () => clearTimeout(timeoutId);
  }, [noAnimations, triggerOneLightning]);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      setMouse({
        x: (e.clientX - rect.left) / rect.width,
        y: (e.clientY - rect.top) / rect.height,
      });
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  const particleCount = isMobile ? PARTICLE_COUNT_MOBILE : PARTICLE_COUNT_DESKTOP;
  const particles = useMemo(() => {
    return Array.from({ length: particleCount }, (_, i) => ({
      id: i,
      left: `${10 + (i * 83) % 80}%`,
      top: `${5 + (i * 47) % 85}%`,
      size: 3 + (i % 3),
      delay: i * 0.7,
      duration: 6 + (i % 4),
    }));
  }, [particleCount]);

  return (
    <div
      ref={containerRef}
      className={`z-0 overflow-hidden ${contained ? "absolute inset-0" : "fixed inset-0"}`}
      aria-hidden
    >
      {/* Layer 1: gradiente base (sempre) + imagem opcional por cima */}
      <div
        className="absolute inset-0"
        style={{
          background: "linear-gradient(135deg, #0D0D0D 0%, #2a1510 25%, #5c2418 50%, #b8381a 75%, #E85D04 100%)",
        }}
      />
      {baseImageSrc && (
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${baseImageSrc})` }}
        />
      )}

      {/* Layer 2: overlay escuro com gradiente */}
      <div
        className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/35 to-black/70"
        aria-hidden
      />

      {/* Layer 3: raios animados (SVG com glow, aparecem aleatoriamente) */}
      {!noAnimations && (
        <div className="pointer-events-none absolute inset-0">
          {activeLightnings.map(({ id, x, y, path }) => (
            <LightningBolt
              key={id}
              id={id}
              x={x}
              y={y}
              path={path}
            />
          ))}
        </div>
      )}

      {/* Layer 4: partículas de energia */}
      {!noAnimations && (
        <div className="pointer-events-none absolute inset-0">
          {particles.map((p) => (
            <motion.div
              key={p.id}
              className="absolute rounded-full bg-[#f5a742] shadow-[0_0_8px_rgba(245,167,66,0.8)]"
              style={{
                left: p.left,
                top: p.top,
                width: p.size,
                height: p.size,
              }}
              animate={{
                y: [0, -12, 5, 0],
                x: [0, 8, -4, 0],
                opacity: [0.25, 0.5, 0.3, 0.25],
              }}
              transition={{
                duration: p.duration,
                repeat: Infinity,
                delay: p.delay,
                ease: "easeInOut",
              }}
            />
          ))}
        </div>
      )}

      {/* Layer 5: glow central pulsante */}
      {!noAnimations && (
        <motion.div
          className="pointer-events-none absolute left-1/2 top-1/2 h-[80vmax] w-[80vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(232,93,4,0.35)_0%,rgba(232,93,4,0.12)_40%,transparent_70%)]"
          animate={pulseControls}
          style={{ willChange: "opacity, transform" }}
        />
      )}

      {/* Overlay de fumaça — movimento muito suave */}
      {!noAnimations && (
        <div
          className="pointer-events-none absolute inset-0 animate-smoke-drift bg-[radial-gradient(ellipse_80%_50%_at_50%_50%,rgba(0,0,0,0.15)_0%,transparent_60%)] opacity-50"
        />
      )}

      {/* Parallax sutil do glow com o mouse (desktop) */}
      {!noAnimations && !isMobile && (
        <motion.div
          className="pointer-events-none absolute left-1/2 top-1/2 h-[60vmax] w-[60vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(232,93,4,0.2)_0%,transparent_60%)]"
          style={{
            x: (mouse.x - 0.5) * 30,
            y: (mouse.y - 0.5) * 30,
          }}
          transition={{ type: "spring", stiffness: 50, damping: 20 }}
        />
      )}
    </div>
  );
}

function LightningBolt({
  id,
  x,
  y,
  path,
}: {
  id: number;
  x: number;
  y: number;
  path: string;
}) {
  const controls = useAnimationControls();
  const gradId = `lg-${id}`;
  const glowId = `glow-${id}`;
  useEffect(() => {
    controls.start({
      opacity: [0, 1, 0.9, 0],
      transition: {
        duration: 0.4,
        times: [0, 0.1, 0.25, 1],
      },
    });
  }, [id, controls]);

  return (
    <motion.div
      className="absolute h-48 w-24 md:h-64 md:w-32"
      style={{
        left: `${x * 100}%`,
        top: `${y * 100}%`,
        transform: "translate(-50%, -50%) rotate(-15deg)",
      }}
      initial={{ opacity: 0 }}
      animate={controls}
    >
      <svg
        className="h-full w-full"
        style={{ filter: "drop-shadow(0 0 16px rgba(245,167,66,0.9))" }}
        viewBox="0 0 100 220"
        fill="none"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f5a742" />
            <stop offset="50%" stopColor="#E85D04" />
            <stop offset="100%" stopColor="#fff" />
          </linearGradient>
          <filter id={glowId}>
            <feGaussianBlur stdDeviation="1" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path d={path} fill={`url(#${gradId})`} filter={`url(#${glowId})`} />
        <path d={path} fill="white" opacity={0.6} />
      </svg>
    </motion.div>
  );
}
