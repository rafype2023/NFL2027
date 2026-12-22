"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Lock, Sparkles } from "lucide-react";
import { MatchId, ResolvedMatchup, SeededTeamSlot } from "@/lib/nflEngine";
import { NFL_TEAMS } from "@/lib/nflTeams";
import Helmet3D from "./Helmet3D";

interface MatchupCard3DProps {
  match: ResolvedMatchup;
  side: "AFC" | "NFC" | "CENTER";
  onSelectWinner: (matchId: MatchId, teamId: string, slot: SeededTeamSlot) => void;
  disabled?: boolean;
}

export default function MatchupCard3D({
  match,
  side,
  onSelectWinner,
  disabled = false,
}: MatchupCard3DProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [burstTeam, setBurstTeam] = useState<string | null>(null);

  const isNFC = side === "NFC";
  const isCenter = side === "CENTER";

  const accentBorder =
    side === "AFC"
      ? "border-red-500/35 hover:border-amber-400/70"
      : side === "NFC"
      ? "border-blue-500/35 hover:border-amber-400/70"
      : "border-amber-400/60 hover:border-amber-300";

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 8, ry: px * 10 });
  };

  const handleMouseLeave = () => setTilt({ rx: 0, ry: 0 });

  const handleTeamClick = (slot: SeededTeamSlot | null) => {
    if (!slot || !match.isReady || disabled) return;
    setBurstTeam(slot.teamId);
    setTimeout(() => setBurstTeam(null), 650);
    onSelectWinner(match.id, slot.teamId, slot);
  };

  const renderSlot = (slot: SeededTeamSlot | null, position: "top" | "bottom") => {
    const team = slot ? NFL_TEAMS[slot.teamId] : null;
    const isWinner = Boolean(slot && match.winnerId === slot.teamId);
    const hasOtherWinner = Boolean(match.winnerId && slot && match.winnerId !== slot.teamId);
    const canPick = Boolean(slot && match.isReady && !disabled);

    // AFC helmets on left facing right; NFC helmets on right facing left!
    // In Super Bowl (CENTER), top=AFC faces right, bottom=NFC faces left!
    const helmetFacing: "left" | "right" =
      isCenter ? (position === "top" ? "right" : "left") : isNFC ? "left" : "right";

    const rowReverse = isNFC || (isCenter && position === "bottom");

    return (
      <motion.button
        type="button"
        disabled={!canPick}
        onClick={() => handleTeamClick(slot)}
        whileHover={canPick ? { scale: 1.022, y: -1 } : {}}
        whileTap={canPick ? { scale: 0.975 } : {}}
        className={`group relative w-full min-h-[64px] px-3 py-2 rounded-xl border text-left transition-all duration-200 flex items-center justify-between gap-2.5 overflow-hidden ${
          rowReverse ? "flex-row-reverse text-right" : "flex-row text-left"
        } ${
          isWinner
            ? "bg-gradient-to-r from-amber-500/25 via-yellow-500/15 to-amber-500/25 border-amber-300 shadow-[0_0_22px_rgba(251,191,36,0.42)]"
            : canPick
            ? "bg-slate-950/80 hover:bg-slate-900/95 border-white/15 hover:border-amber-400/60 cursor-pointer"
            : slot
            ? "bg-slate-950/75 border-white/15 cursor-default"
            : "bg-slate-950/45 border-white/10 border-dashed opacity-75 cursor-not-allowed"
        } ${hasOtherWinner ? "opacity-45 saturate-50 hover:opacity-85 hover:saturate-100" : ""}`}
        style={
          isWinner && team
            ? {
                boxShadow: `0 0 22px rgba(251,191,36,0.38), inset 0 0 22px ${team.primary}44`,
              }
            : undefined
        }
      >
        {/* Subtle team color aura background */}
        {team && (
          <div
            className="absolute inset-0 opacity-25 group-hover:opacity-40 transition-opacity pointer-events-none"
            style={{
              background: rowReverse
                ? `linear-gradient(270deg, ${team.primary} 0%, transparent 72%)`
                : `linear-gradient(90deg, ${team.primary} 0%, transparent 72%)`,
            }}
          />
        )}

        {/* Golden Ring Burst Animation on Click (inspired by NFLAPP.mov!) */}
        <AnimatePresence>
          {burstTeam === slot?.teamId && slot && (
            <motion.span
              initial={{ scale: 0.3, opacity: 0.95 }}
              animate={{ scale: 2.5, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="absolute inset-0 m-auto w-16 h-16 rounded-full border-2 border-amber-300 shadow-[0_0_25px_#FBBF24] pointer-events-none z-20"
            />
          )}
        </AnimatePresence>

        {/* Helmet + Team Identity */}
        <div
          className={`relative z-10 flex items-center gap-2.5 min-w-0 ${
            rowReverse ? "flex-row-reverse" : "flex-row"
          }`}
        >
          <Helmet3D
            teamId={slot?.teamId}
            facing={helmetFacing}
            size={isCenter ? "lg" : "md"}
            isSelected={isWinner}
          />

          <div className="min-w-0">
            {team && slot ? (
              <>
                <div
                  className={`flex items-center gap-1.5 ${
                    rowReverse ? "justify-end" : "justify-start"
                  }`}
                >
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-white/10 border border-white/15 text-[10px] font-black text-amber-300 leading-none">
                    #{slot.seed}
                  </span>
                  {slot.isBye && (
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-amber-400/20 border border-amber-300/40 text-[9px] font-black text-amber-200 tracking-wider uppercase leading-none">
                      BYE
                    </span>
                  )}
                  {isCenter && (
                    <span
                      className={`text-[10px] font-black uppercase ${
                        slot.conference === "AFC" ? "text-red-400" : "text-blue-400"
                      }`}
                    >
                      {slot.conference}
                    </span>
                  )}
                </div>
                <div className="text-sm xl:text-[15px] font-black uppercase tracking-wide text-white truncate drop-shadow-[0_2px_3px_rgba(0,0,0,0.9)] mt-0.5">
                  {team.name}
                </div>
                <div className="text-[10px] text-slate-300/80 font-semibold truncate leading-tight">
                  {team.city}
                </div>
              </>
            ) : (
              <div>
                <div className="text-xs font-black uppercase tracking-wider text-slate-400">
                  Por Definir
                </div>
                <div className="text-[10px] text-slate-500 leading-tight">
                  {match.round === "DIV"
                    ? "Re-seed tras Wild Card"
                    : match.round === "CONF"
                    ? "Ganador Divisional"
                    : "Campeón Conferencia"}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Selection Status Badge */}
        <div className="relative z-10 flex-shrink-0">
          {isWinner ? (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="w-7 h-7 rounded-full bg-gradient-to-br from-amber-300 to-amber-500 text-slate-950 flex items-center justify-center shadow-[0_0_14px_rgba(251,191,36,0.8)]"
              title="Ganador seleccionado"
            >
              <Check className="w-4 h-4 stroke-[3]" />
            </motion.span>
          ) : canPick ? (
            <span className="px-2 py-1 rounded-lg bg-white/5 group-hover:bg-amber-400 group-hover:text-slate-950 border border-white/10 group-hover:border-amber-300 text-[10px] font-black uppercase tracking-wider text-slate-300 transition">
              Elegir
            </span>
          ) : slot && !match.isReady ? (
            <span
              className="w-6 h-6 rounded-full bg-white/5 border border-white/10 text-slate-400 flex items-center justify-center"
              title="Esperando rival"
            >
              <Lock className="w-3 h-3" />
            </span>
          ) : null}
        </div>
      </motion.button>
    );
  };

  return (
    <motion.div
      layout
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(950px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transformStyle: "preserve-3d",
      }}
      className={`relative rounded-2xl p-2.5 bg-gradient-to-b from-slate-900/92 to-slate-950/95 border backdrop-blur-md shadow-[0_14px_30px_rgba(0,0,0,0.65)] transition-colors ${accentBorder}`}
    >
      {/* Top metallic edge highlight */}
      <div className="pointer-events-none absolute inset-x-3 top-0 h-px bg-gradient-to-r from-transparent via-amber-200/60 to-transparent" />

      {/* Match Header Strip */}
      <div className="flex items-center justify-between gap-2 px-1 pb-1.5 mb-1.5 border-b border-white/10">
        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-300 flex items-center gap-1 truncate">
          {match.round === "DIV" && match.isReady && (
            <Sparkles className="w-3 h-3 text-amber-400 flex-shrink-0" />
          )}
          <span className="truncate">{match.reseedNote || match.label}</span>
        </span>
        <span className="px-1.5 py-0.5 rounded bg-amber-400/15 border border-amber-400/30 text-[10px] font-black text-amber-300 whitespace-nowrap">
          +{match.points} PTS
        </span>
      </div>

      {/* Top vs Bottom Team Slots with extra space */}
      <div className="space-y-2">
        {renderSlot(match.topTeam, "top")}

        {/* VS Divider */}
        <div className="relative flex items-center justify-center -my-1 z-20 pointer-events-none">
          <span className="px-2 py-0.5 rounded-full bg-slate-900 border border-amber-400/40 text-[9px] font-black tracking-widest text-amber-300 shadow">
            VS
          </span>
        </div>

        {renderSlot(match.bottomTeam, "bottom")}
      </div>
    </motion.div>
  );
}
