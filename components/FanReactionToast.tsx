"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Minimize2 } from "lucide-react";

export interface FanReactionState {
  mood: "calm" | "hype";
  message: string;
  subtext?: string;
  key: number;
}

interface FanReactionToastProps {
  reaction: FanReactionState;
}

const SANDWICH_POSES = [
  {
    src: "/media/fan-sub-1.jpg",
    tag: "🥪 LISTO PAL SUB",
    quips: "¡Sándwich en una mano y el Lombardi en la otra!",
  },
  {
    src: "/media/fan-sub-2.jpg",
    tag: "🔥 ¡WEEEPAAA!",
    quips: "¡WEEEPAAA! ¡Ese pick huele a campeonato!",
  },
  {
    src: "/media/fan-sub-3.jpg",
    tag: "👀 APUNTANDO...",
    quips: "Mirando este sándwich como tú miras el Super Bowl...",
  },
  {
    src: "/media/fan-sub-4.jpg",
    tag: "🥪 ¡MORDIDA!",
    quips: "¡ÑAM! ¡Tremendo mordisco de playoffs!",
  },
  {
    src: "/media/fan-sub-5.jpg",
    tag: "😋 ¡MMMMM!",
    quips: "Mmmmm... ¡sabe a victoria en la yarda 50!",
  },
  {
    src: "/media/fan-sub-6.jpg",
    tag: "🏆 APROBADO",
    quips: "¡Sándwich y bracket aprobados por el jefe!",
  },
];

export default function FanReactionToast({ reaction }: FanReactionToastProps) {
  const [minimized, setMinimized] = useState(false);
  const [poseIdx, setPoseIdx] = useState(0);
  const [manualQuip, setManualQuip] = useState<string | null>(null);

  // Preload all 6 sandwich poses once so switching poses has zero flicker
  useEffect(() => {
    SANDWICH_POSES.forEach((p) => {
      const img = new Image();
      img.src = p.src;
    });
  }, []);

  // Automatically change sandwich-eating pose (and play a 3-pose bite combo on hype events!)
  useEffect(() => {
    setManualQuip(null);

    if (reaction.mood === "hype") {
      // Animated 3-frame sandwich celebration: WEEEPAAA (1) -> BIG BITE (3) -> MMMMM SAVORING (4)!
      setPoseIdx(1);
      const t1 = setTimeout(() => setPoseIdx(3), 650);
      const t2 = setTimeout(() => setPoseIdx(4), 1400);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }

    // Normal pick: advance sequentially through the sandwich-eating story!
    setPoseIdx((prev) => (prev + 1) % SANDWICH_POSES.length);
  }, [reaction.key, reaction.mood]);

  const handleCyclePose = () => {
    const next = (poseIdx + 1) % SANDWICH_POSES.length;
    setPoseIdx(next);
    setManualQuip(SANDWICH_POSES[next].quips);
  };

  if (minimized) {
    return (
      <button
        type="button"
        onClick={() => setMinimized(false)}
        className="fixed bottom-20 sm:bottom-4 right-3 sm:right-4 z-40 flex items-center gap-2 px-3.5 py-2 rounded-full bg-slate-900/95 border border-amber-400/50 text-amber-300 text-xs font-black shadow-2xl hover:scale-105 transition cursor-pointer backdrop-blur-md"
      >
        <span>🥪</span>
        <span>Fan Cam</span>
      </button>
    );
  }

  const isHype = reaction.mood === "hype";
  const activePose = SANDWICH_POSES[poseIdx];

  return (
    <div className="fixed bottom-20 sm:bottom-3 right-2.5 sm:right-3 z-40 flex items-end gap-2.5 pointer-events-none">
      {/* Speech Bubble */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${reaction.key}-${manualQuip || ""}`}
          initial={{ opacity: 0, y: 14, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.95 }}
          transition={{ type: "spring", stiffness: 360, damping: 24 }}
          className={`hidden md:block pointer-events-auto max-w-[235px] rounded-2xl px-3.5 py-2.5 border shadow-2xl backdrop-blur-md ${
            isHype && !manualQuip
              ? "bg-gradient-to-br from-amber-500/95 to-red-600/95 border-amber-200 text-white shadow-[0_0_25px_rgba(245,158,11,0.55)]"
              : "bg-slate-900/92 border-amber-400/30 text-slate-100"
          }`}
        >
          <p className="text-xs font-black leading-snug">
            {manualQuip || reaction.message}
          </p>
          {!manualQuip && reaction.subtext && (
            <p
              className={`text-[11px] mt-0.5 ${
                isHype ? "text-amber-100 font-semibold" : "text-slate-400"
              }`}
            >
              {reaction.subtext}
            </p>
          )}
          <p className="text-[9px] text-amber-300/80 font-bold mt-1">
            🥪 Toca la cámara para otra mordida
          </p>
        </motion.div>
      </AnimatePresence>

      {/* Landscape Broadcast TV Sandwich Fan Cam */}
      <motion.div
        key={`pose-${poseIdx}`}
        initial={{ scale: 0.94 }}
        animate={
          isHype
            ? { scale: [1, 1.08, 1], rotate: [0, -2, 2, 0] }
            : { scale: 1 }
        }
        transition={{ duration: 0.38 }}
        onClick={handleCyclePose}
        title="Toca para cambiar de pose comiendo el sándwich"
        className={`pointer-events-auto relative w-32 h-22 sm:w-44 sm:h-30 rounded-2xl overflow-hidden border-2 shadow-2xl bg-slate-950 cursor-pointer group ${
          isHype
            ? "border-amber-400 shadow-[0_0_28px_rgba(251,191,36,0.65)]"
            : "border-amber-400/45 hover:border-amber-300"
        }`}
      >
        <img
          src={activePose.src}
          alt={activePose.tag}
          className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
        />

        {/* Top-left LIVE indicator */}
        <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-black/70 border border-white/15 flex items-center gap-1 backdrop-blur-sm">
          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
          <span className="text-[8px] font-black uppercase tracking-wider text-white">
            FAN CAM
          </span>
        </div>

        {/* Minimize button top-right */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setMinimized(true);
          }}
          aria-label="Minimizar Fan Cam"
          className="absolute top-1.5 right-1.5 p-1 rounded-md bg-black/70 hover:bg-black text-white/80 hover:text-white border border-white/15 cursor-pointer"
        >
          <Minimize2 className="w-2.5 h-2.5" />
        </button>

        {/* Bottom Pose Caption Strip */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent px-2 py-1 flex items-center justify-between">
          <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider text-amber-300 drop-shadow">
            {activePose.tag}
          </span>
          <span className="text-[8px] font-bold text-white/75">
            {poseIdx + 1}/{SANDWICH_POSES.length}
          </span>
        </div>
      </motion.div>
    </div>
  );
}
