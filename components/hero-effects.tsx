"use client";

import { useEffect, useRef, useCallback } from "react";
import { motion, useAnimationControls } from "framer-motion";

const FLASH_MIN_INTERVAL_MS = 4000;
const FLASH_MAX_INTERVAL_MS = 9000;

export function HeroEffects() {
  const flashControls = useAnimationControls();
  const raysRef = useRef<HTMLDivElement>(null);

  const triggerFlash = useCallback(() => {
    flashControls.start({
      opacity: [0, 0.85, 0.4, 0],
      transition: {
        duration: 0.5,
        times: [0, 0.15, 0.35, 1],
      },
    });
  }, [flashControls]);

  useEffect(() => {
    const scheduleNext = () => {
      const delay =
        FLASH_MIN_INTERVAL_MS +
        Math.random() * (FLASH_MAX_INTERVAL_MS - FLASH_MIN_INTERVAL_MS);
      const id = setTimeout(() => {
        triggerFlash();
        scheduleNext();
      }, delay);
      return () => clearTimeout(id);
    };
    const cancel = scheduleNext();
    return cancel;
  }, [triggerFlash]);

  return (
    <>
      {/* Raios de luz — gradiente cônico girando suavemente */}
      <div
        ref={raysRef}
        className="pointer-events-none absolute inset-0 overflow-hidden opacity-40"
        aria-hidden
      >
        <motion.div
          className="absolute inset-0"
          style={{
            background: `conic-gradient(from 0deg at 50% 50%, transparent 0deg, rgba(255,251,235,0.15) 30deg, transparent 60deg, rgba(254,243,199,0.2) 90deg, transparent 120deg, rgba(253,230,138,0.12) 150deg, transparent 180deg, rgba(252,211,77,0.18) 210deg, transparent 240deg, rgba(245,158,11,0.1) 270deg, transparent 300deg, rgba(232,93,4,0.08) 330deg, transparent 360deg)`,
          }}
          animate={{ rotate: 360 }}
          transition={{
            duration: 35,
            repeat: Infinity,
            ease: "linear",
          }}
        />
        {/* Segundo conjunto de raios, velocidade diferente */}
        <motion.div
          className="absolute inset-0"
          style={{
            background: `conic-gradient(from 180deg at 50% 50%, transparent 0deg, rgba(255,255,255,0.12) 45deg, transparent 90deg, rgba(254,243,199,0.08) 135deg, transparent 180deg, rgba(253,230,138,0.15) 225deg, transparent 270deg, rgba(232,93,4,0.06) 315deg, transparent 360deg)`,
          }}
          animate={{ rotate: -360 }}
          transition={{
            duration: 45,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      </div>

      {/* Flash de raio — overlay branco piscando (controlado por JS) */}
      <motion.div
        className="pointer-events-none absolute inset-0 z-[5] bg-white mix-blend-screen"
        initial={{ opacity: 0 }}
        animate={flashControls}
        aria-hidden
      />

      {/* Raio em SVG — aparece no flash (canto superior direito) */}
      <motion.div
        className="pointer-events-none absolute right-[5%] top-[10%] z-[6] h-64 w-32 opacity-0 md:right-[15%] md:h-80 md:w-40"
        initial={false}
        animate={flashControls}
        aria-hidden
      >
        <svg
          className="h-full w-full rotate-12 text-amber-100 drop-shadow-[0_0_12px_rgba(255,255,255,0.9)]"
          viewBox="0 0 120 280"
          fill="none"
        >
          <path
            d="M60 0 L35 100 L52 100 L25 180 L70 95 L48 95 L75 280 L95 120 L72 120 Z"
            fill="currentColor"
            opacity={0.95}
          />
          <path
            d="M60 8 L40 98 L50 98 L28 172 L66 98 L46 98 L72 268 L88 118 L68 118 Z"
            fill="white"
            opacity={0.6}
          />
        </svg>
      </motion.div>
    </>
  );
}
