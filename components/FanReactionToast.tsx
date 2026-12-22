"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Minimize2, Sparkles } from "lucide-react";

export interface FanReactionState {
  mood: "calm" | "hype";
  message: string;
  subtext?: string;
  key: number;
}

interface FanReactionToastProps {
  reaction: FanReactionState;
}

export default function FanReactionToast({ reaction }: FanReactionToastProps) {
  const [minimized, setMinimized] = useState(false);

  if (minimized) {
    return (
      <button
        type="button"
        onClick={() => setMinimized(false)}
        className="fixed bottom-4 right-4 z-40 flex items-center gap-2 px-3.5 py-2 rounded-full bg-slate-900/90 border border-amber-400/40 text-amber-300 text-xs font-black shadow-2xl hover:scale-105 transition cursor-pointer backdrop-blur-md"
      >
        <Sparkles className="w-4 h-4" />
        Fan Cam
      </button>
    );
  }

  const isHype = reaction.mood === "hype";

  return (
    <div className="fixed bottom-3 right-3 z-40 hidden sm:flex items-end gap-2.5 pointer-events-none">
      <AnimatePresence mode="wait">
        <motion.div
          key={reaction.key}
          initial={{ opacity: 0, y: 16, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.95 }}
          transition={{ type: "spring", stiffness: 360, damping: 24 }}
          className={`pointer-events-auto max-w-[230px] rounded-2xl px-3.5 py-2.5 border shadow-2xl backdrop-blur-md ${
            isHype
              ? "bg-gradient-to-br from-amber-500/95 to-red-600/95 border-amber-200 text-white shadow-[0_0_25px_rgba(245,158,11,0.55)]"
              : "bg-slate-900/90 border-white/15 text-slate-100"
          }`}
        >
          <p className="text-xs font-black leading-snug">{reaction.message}</p>
          {reaction.subtext && (
            <p
              className={`text-[11px] mt-0.5 ${
                isHype ? "text-amber-100 font-semibold" : "text-slate-400"
              }`}
            >
              {reaction.subtext}
            </p>
          )}
        </motion.div>
      </AnimatePresence>

      <motion.div
        animate={isHype ? { scale: [1, 1.12, 1], rotate: [0, -3, 3, 0] } : { scale: 1 }}
        transition={{ duration: 0.5 }}
        className={`pointer-events-auto relative w-20 h-24 rounded-2xl overflow-hidden border-2 shadow-2xl bg-slate-900 ${
          isHype
            ? "border-amber-400 shadow-[0_0_25px_rgba(251,191,36,0.6)]"
            : "border-white/20"
        }`}
      >
        <img
          src={isHype ? "/media/fan-hype.png" : "/media/fan-calm.png"}
          alt={isHype ? "Fan celebrando pick" : "Fan analizando el bracket"}
          className="w-full h-full object-cover object-top"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent px-1.5 py-0.5 flex items-center justify-between">
          <span className="text-[9px] font-black uppercase tracking-wider text-amber-300">
            {isHype ? "¡WEEEPAA!" : "FAN CAM"}
          </span>
          <button
            type="button"
            onClick={() => setMinimized(true)}
            aria-label="Minimizar Fan Cam"
            className="text-white/75 hover:text-white p-0.5 cursor-pointer"
          >
            <Minimize2 className="w-2.5 h-2.5" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
