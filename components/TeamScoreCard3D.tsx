"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Flame,
  Lightbulb,
  Shield,
  Sparkles,
  Swords,
  Target,
  Trophy,
  Zap,
} from "lucide-react";
import { NFL_TEAMS } from "@/lib/nflTeams";
import { getRankTier, TeamScoutingProfile } from "@/lib/nflScouting";
import Helmet3D from "./Helmet3D";

interface TeamScoreCard3DProps {
  teamId: string;
  seed: number;
  conference: "AFC" | "NFC";
  profile: TeamScoutingProfile;
  onCompareClick?: (teamId: string) => void;
  isCompared?: boolean;
}

export default function TeamScoreCard3D({
  teamId,
  seed,
  conference,
  profile,
  onCompareClick,
  isCompared = false,
}: TeamScoreCard3DProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });
  const team = NFL_TEAMS[teamId];
  if (!team) return null;

  const isAFC = conference === "AFC";

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    setTilt({
      rx: -(py - 0.5) * 8,
      ry: (px - 0.5) * 10,
      gx: px * 100,
      gy: py * 100,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
  };

  const renderStatRow = (label: string, emoji: string, rank: number) => {
    const tier = getRankTier(rank);
    return (
      <div className="space-y-1">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-bold text-slate-200 flex items-center gap-1">
            <span>{emoji}</span>
            <span>{label}</span>
          </span>
          <div className="flex items-center gap-1.5">
            <span
              className={`px-1.5 py-0.2 rounded border text-[9px] font-black tracking-wider ${tier.badgeClass}`}
            >
              {tier.label}
            </span>
            <span className="font-black text-white w-7 text-right">
              #{rank}
            </span>
          </div>
        </div>
        <div className="h-2 rounded-full bg-slate-950/90 border border-white/10 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            whileInView={{ width: `${tier.fillPct}%` }}
            viewport={{ once: true }}
            transition={{ duration: 0.75, ease: "easeOut" }}
            className={`h-full rounded-full bg-gradient-to-r ${tier.barClass}`}
          />
        </div>
      </div>
    );
  };

  // Visual ring circumference for Super Bowl win %
  const radius = 22;
  const circ = 2 * Math.PI * radius;
  const clampedPct = Math.min(Math.max(profile.superBowlWinPct, 1), 100);
  const strokeDashoffset = circ - (clampedPct / 45) * circ; // scaled to 45% max so 32% fills ~71% of gauge!

  return (
    <motion.article
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(1100px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transformStyle: "preserve-3d",
      }}
      className={`group relative rounded-3xl border bg-slate-950/90 overflow-hidden shadow-[0_18px_45px_rgba(0,0,0,0.75)] transition-colors flex flex-col ${
        isCompared
          ? "border-amber-300 ring-2 ring-amber-400/50"
          : isAFC
          ? "border-red-500/35 hover:border-amber-400/70"
          : "border-blue-500/35 hover:border-amber-400/70"
      }`}
    >
      {/* Dynamic Holographic Foil Glare */}
      <div
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20"
        style={{
          background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.12) 0%, transparent 55%)`,
        }}
      />

      {/* Team Color Banner Header */}
      <div
        className="relative p-4 sm:p-5 border-b border-white/10"
        style={{
          background: `linear-gradient(135deg, ${team.primary}dd 0%, ${team.secondary}66 52%, rgba(2,6,23,0.96) 100%)`,
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Helmet3D
              teamId={team.id}
              facing="right"
              size="lg"
              isSelected={seed === 1}
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${
                    isAFC
                      ? "bg-red-600 text-white"
                      : "bg-blue-600 text-white"
                  }`}
                >
                  {conference} #{seed}
                </span>
                {seed === 1 && (
                  <span className="px-2 py-0.5 rounded-md bg-amber-400 text-slate-950 text-[10px] font-black uppercase">
                    ★ BYE 1ª Ronda
                  </span>
                )}
                <span className="px-2 py-0.5 rounded-md bg-black/55 border border-white/20 text-[10px] font-black text-white">
                  Récord: {profile.record}
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-black uppercase tracking-wide text-white truncate drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)] mt-1">
                {team.fullName}
              </h2>
              <p className="text-xs font-bold text-amber-200/95 flex items-center gap-1.5">
                <span>{profile.vibeEmoji}</span>
                <span>{profile.divisionTitle}</span>
                <span>•</span>
                <span className="italic text-white/90">{profile.vibeTag}</span>
              </p>
            </div>
          </div>

          {/* Super Bowl Win % Radial Gauge */}
          <div
            className="flex flex-col items-center justify-center bg-slate-950/80 border border-amber-400/45 rounded-2xl px-2.5 py-2 flex-shrink-0 shadow-lg"
            title="Probabilidad estimada de ganar el Super Bowl LXI"
          >
            <div className="relative w-14 h-14 flex items-center justify-center">
              <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
                <circle
                  cx="28"
                  cy="28"
                  r={radius}
                  fill="none"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="5"
                />
                <circle
                  cx="28"
                  cy="28"
                  r={radius}
                  fill="none"
                  stroke="#FBBF24"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={circ}
                  strokeDashoffset={Math.max(0, strokeDashoffset)}
                />
              </svg>
              <span className="absolute text-xs font-black text-amber-300">
                {profile.superBowlWinPct}%
              </span>
            </div>
            <span className="text-[8px] font-black uppercase tracking-wider text-slate-300 flex items-center gap-0.5 mt-0.5">
              <Trophy className="w-2.5 h-2.5 text-amber-400" />
              Ganar Todo
            </span>
          </div>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4">
        {/* 1. Season Story Summary */}
        <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5">
          <div className="text-[10px] font-black uppercase tracking-widest text-amber-300 mb-1 flex items-center gap-1">
            <Flame className="w-3.5 h-3.5" />
            ¿Cómo les fue en la Temporada 2026?
          </div>
          <p className="text-xs sm:text-[13px] text-slate-200 leading-relaxed">
            {profile.seasonSummary}
          </p>
        </div>

        {/* 2. QB & Star Player Spotlight Duo */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="rounded-2xl bg-slate-900/90 border border-sky-400/25 p-3">
            <div className="text-[10px] font-black uppercase tracking-wider text-sky-300 flex items-center gap-1">
              <Target className="w-3.5 h-3.5" />
              Quarterback (QB)
            </div>
            <div className="text-sm font-black text-white mt-0.5">
              {profile.qb.name}
            </div>
            <p className="text-[11px] text-slate-400 leading-snug mt-0.5">
              {profile.qb.style}
            </p>
          </div>

          <div className="rounded-2xl bg-slate-900/90 border border-amber-400/25 p-3">
            <div className="text-[10px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              Estrella del Equipo
            </div>
            <div className="text-sm font-black text-white mt-0.5">
              {profile.star.name}{" "}
              <span className="text-[10px] font-bold text-amber-200/80">
                • {profile.star.position}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 leading-snug mt-0.5">
              {profile.star.impact}
            </p>
          </div>
        </div>

        {/* 3. Offense & Defense NFL Rankings (#1 to #32) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {/* Offense Box */}
          <div className="rounded-2xl bg-slate-900/75 border border-white/10 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
              <span className="text-[11px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1">
                <Zap className="w-3.5 h-3.5" />
                Ofensiva (Ataque)
              </span>
              <span className="text-[9px] text-slate-400 font-bold">
                De 32 equipos
              </span>
            </div>
            {renderStatRow("General", "⚡", profile.offense.overall)}
            {renderStatRow("Por Tierra", "🏃", profile.offense.rushing)}
            {renderStatRow("Por Aire", "🎯", profile.offense.passing)}
          </div>

          {/* Defense Box */}
          <div className="rounded-2xl bg-slate-900/75 border border-white/10 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
              <span className="text-[11px] font-black uppercase tracking-wider text-sky-300 flex items-center gap-1">
                <Shield className="w-3.5 h-3.5" />
                Defensiva (Muralla)
              </span>
              <span className="text-[9px] text-slate-400 font-bold">
                De 32 equipos
              </span>
            </div>
            {renderStatRow("General", "🛡️", profile.defense.overall)}
            {renderStatRow("Contra Tierra", "🧱", profile.defense.rushing)}
            {renderStatRow("Contra Aire", "🦅", profile.defense.passing)}
          </div>
        </div>

        {/* 4. Rookie Tip + Compare Button Footer */}
        <div className="pt-1 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex-1 min-w-[200px] flex items-start gap-2 rounded-xl bg-amber-400/10 border border-amber-400/25 px-3 py-2">
            <Lightbulb className="w-4 h-4 text-amber-300 flex-shrink-0 mt-0.5" />
            <p className="text-[11px] text-amber-100/95 font-medium leading-snug">
              <strong className="text-amber-300">Tip de Bracket:</strong>{" "}
              {profile.rookieTip}
            </p>
          </div>

          {onCompareClick && (
            <button
              type="button"
              onClick={() => onCompareClick(team.id)}
              className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer ${
                isCompared
                  ? "bg-amber-400 text-slate-950 shadow-[0_0_18px_rgba(251,191,36,0.6)]"
                  : "bg-white/10 hover:bg-white/20 border border-white/15 text-white"
              }`}
            >
              <Swords className="w-3.5 h-3.5" />
              <span>{isCompared ? "En Duelo VS" : "Comparar VS"}</span>
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
}
