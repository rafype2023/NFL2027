"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  Shield,
  Sparkles,
  Swords,
  Trophy,
  Zap,
} from "lucide-react";
import { DEFAULT_PLAYOFF_SEEDS, NFL_TEAMS, PlayoffSeeds } from "@/lib/nflTeams";
import { NFL_SCOUTING_2026 } from "@/lib/nflScouting";
import Helmet3D from "@/components/Helmet3D";
import TeamScoreCard3D from "@/components/TeamScoreCard3D";

interface PlayoffEntry {
  teamId: string;
  seed: number;
  conference: "AFC" | "NFC";
}

export default function GuiaEquiposPage() {
  const [seeds, setSeeds] = useState<PlayoffSeeds>(DEFAULT_PLAYOFF_SEEDS);
  const [confFilter, setConfFilter] = useState<"ALL" | "AFC" | "NFC">("ALL");
  const [sortBy, setSortBy] = useState<"SEED" | "ODDS" | "OFF" | "DEF">("SEED");
  const [showRookie101, setShowRookie101] = useState(true);

  // Head-to-Head VS Comparator State (defaults to AFC Wild Card #5 Chiefs vs #4 Bengals!)
  const [teamAId, setTeamAId] = useState<string>(DEFAULT_PLAYOFF_SEEDS.AFC[7]);
  const [teamBId, setTeamBId] = useState<string>(DEFAULT_PLAYOFF_SEEDS.AFC[2]);
  const vsRef = useRef<HTMLElement>(null);

  useEffect(() => {
    fetch("/api/config")
      .then((r) => r.json())
      .then((data) => {
        if (data?.success && data?.seeds) {
          setSeeds(data.seeds);
          setTeamAId(data.seeds.AFC[7]);
          setTeamBId(data.seeds.AFC[2]);
        }
      })
      .catch(() => {});
  }, []);

  // Build dynamic list of the 14 active playoff teams from current seeds
  const playoffEntries = useMemo<PlayoffEntry[]>(() => {
    const list: PlayoffEntry[] = [];
    for (const conf of ["AFC", "NFC"] as const) {
      for (let s = 1; s <= 7; s++) {
        const tId = seeds[conf][s as 1 | 2 | 3 | 4 | 5 | 6 | 7];
        if (tId && NFL_TEAMS[tId]) {
          list.push({ teamId: tId, seed: s, conference: conf });
        }
      }
    }
    return list;
  }, [seeds]);

  const displayedEntries = useMemo(() => {
    const filtered = playoffEntries.filter((e) =>
      confFilter === "ALL" ? true : e.conference === confFilter
    );

    return [...filtered].sort((a, b) => {
      const pa = NFL_SCOUTING_2026[a.teamId];
      const pb = NFL_SCOUTING_2026[b.teamId];
      if (!pa || !pb) return 0;

      if (sortBy === "ODDS") {
        return pb.superBowlWinPct - pa.superBowlWinPct;
      }
      if (sortBy === "OFF") {
        return pa.offense.overall - pb.offense.overall;
      }
      if (sortBy === "DEF") {
        return pa.defense.overall - pb.defense.overall;
      }
      // Default SEED order: AFC 1..7 then NFC 1..7 (or interleaved if ALL)
      if (a.conference !== b.conference) {
        return a.conference === "AFC" ? -1 : 1;
      }
      return a.seed - b.seed;
    });
  }, [playoffEntries, confFilter, sortBy]);

  // Quick preset matchups from the actual Wild Card + #1 vs #1 Super Bowl Preview!
  const quickMatchups = useMemo(
    () => [
      {
        label: `AFC: #7 ${NFL_TEAMS[seeds.AFC[7]]?.name} vs #2 ${NFL_TEAMS[seeds.AFC[2]]?.name}`,
        a: seeds.AFC[7],
        b: seeds.AFC[2],
      },
      {
        label: `AFC: #6 ${NFL_TEAMS[seeds.AFC[6]]?.name} vs #3 ${NFL_TEAMS[seeds.AFC[3]]?.name}`,
        a: seeds.AFC[6],
        b: seeds.AFC[3],
      },
      {
        label: `AFC: #5 ${NFL_TEAMS[seeds.AFC[5]]?.name} vs #4 ${NFL_TEAMS[seeds.AFC[4]]?.name}`,
        a: seeds.AFC[5],
        b: seeds.AFC[4],
      },
      {
        label: `NFC: #7 ${NFL_TEAMS[seeds.NFC[7]]?.name} vs #2 ${NFL_TEAMS[seeds.NFC[2]]?.name}`,
        a: seeds.NFC[7],
        b: seeds.NFC[2],
      },
      {
        label: `NFC: #6 ${NFL_TEAMS[seeds.NFC[6]]?.name} vs #3 ${NFL_TEAMS[seeds.NFC[3]]?.name}`,
        a: seeds.NFC[6],
        b: seeds.NFC[3],
      },
      {
        label: `NFC: #5 ${NFL_TEAMS[seeds.NFC[5]]?.name} vs #4 ${NFL_TEAMS[seeds.NFC[4]]?.name}`,
        a: seeds.NFC[5],
        b: seeds.NFC[4],
      },
      {
        label: `🏆 #1 ${NFL_TEAMS[seeds.AFC[1]]?.name} vs #1 ${NFL_TEAMS[seeds.NFC[1]]?.name}`,
        a: seeds.AFC[1],
        b: seeds.NFC[1],
      },
    ],
    [seeds]
  );

  const handleCardCompare = (clickedTeamId: string) => {
    if (clickedTeamId === teamAId || clickedTeamId === teamBId) {
      vsRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setTeamAId(teamBId);
    setTeamBId(clickedTeamId);
    vsRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const entryA = playoffEntries.find((e) => e.teamId === teamAId);
  const entryB = playoffEntries.find((e) => e.teamId === teamBId);
  const teamA = NFL_TEAMS[teamAId];
  const teamB = NFL_TEAMS[teamBId];
  const profA = NFL_SCOUTING_2026[teamAId];
  const profB = NFL_SCOUTING_2026[teamBId];

  const renderVsBar = (
    label: string,
    rankA: number,
    rankB: number
  ) => {
    // Lower rank number (#1) is BETTER than #32!
    const scoreA = 33 - rankA;
    const scoreB = 33 - rankB;
    const pctA = Math.round((scoreA / (scoreA + scoreB)) * 100);
    const aWins = rankA < rankB;
    const bWins = rankB < rankA;

    return (
      <div className="space-y-1">
        <div className="flex items-center justify-between text-xs font-bold">
          <span
            className={`flex items-center gap-1 ${
              aWins ? "text-emerald-300 font-black" : "text-slate-300"
            }`}
          >
            #{rankA}
            {aWins && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
          </span>
          <span className="text-[11px] font-black uppercase tracking-wider text-slate-300">
            {label}
          </span>
          <span
            className={`flex items-center gap-1 ${
              bWins ? "text-emerald-300 font-black" : "text-slate-300"
            }`}
          >
            {bWins && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
            #{rankB}
          </span>
        </div>

        <div className="h-2.5 rounded-full bg-slate-900 border border-white/10 overflow-hidden flex">
          <div
            className="h-full transition-all duration-500"
            style={{
              width: `${pctA}%`,
              backgroundColor: teamA?.primary || "#EF4444",
            }}
          />
          <div
            className="h-full transition-all duration-500"
            style={{
              width: `${100 - pctA}%`,
              backgroundColor: teamB?.primary || "#3B82F6",
            }}
          />
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen text-white pb-20">
      {/* ================= STICKY TOP NAVBAR ================= */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/90 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400 text-slate-950 hover:brightness-110 text-xs font-black uppercase tracking-wider transition shadow"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Ir a Jugar Bracket</span>
            </Link>
            <div>
              <h1 className="text-base sm:text-xl font-black uppercase tracking-wider text-amber-300">
                📖 Guía y ScoreCards NFL 2026-2027
              </h1>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                ¿No sabes mucho de NFL? Conoce a los 14 equipos, sus estrellas, rankings y probabilidades antes de elegir.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowRookie101((v) => !v)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold uppercase cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-amber-300" />
              <span>{showRookie101 ? "Ocultar NFL 101" : "NFL en 30 Seg"}</span>
            </button>
            <Link
              href="/standings"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-extrabold uppercase transition"
            >
              <Award className="w-3.5 h-3.5 text-amber-400" />
              <span>Posiciones</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-7">
        {/* ================= 1. NFL EN 30 SEGUNDOS (ROOKIE CHEAT SHEET) ================= */}
        {showRookie101 && (
          <motion.section
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl border border-amber-400/35 bg-gradient-to-r from-red-950/45 via-slate-900/90 to-blue-950/45 p-5 shadow-2xl"
          >
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-amber-300 mb-3">
              <Compass className="w-4 h-4" />
              NFL en 30 Segundos • Guía Rápida para Principiantes
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs">
              <div className="rounded-2xl bg-slate-950/75 border border-white/10 p-3.5">
                <div className="font-black text-white text-sm mb-1">
                  1️⃣ ¿Cómo leer los Rankings (#1 al #32)?
                </div>
                <p className="text-slate-300 leading-relaxed">
                  En la NFL hay <strong>32 equipos</strong>. Ser{" "}
                  <span className="text-emerald-300 font-bold">#1 es el MEJOR</span> de toda la liga y{" "}
                  <span className="text-rose-300 font-bold">#32 es el peor</span>. Mientras más larga y verde sea la barra en la tarjeta, más dominante es ese equipo.
                </p>
              </div>

              <div className="rounded-2xl bg-slate-950/75 border border-white/10 p-3.5">
                <div className="font-black text-white text-sm mb-1">
                  2️⃣ ¿Tierra vs. Aire? ¿Qué significa?
                </div>
                <p className="text-slate-300 leading-relaxed">
                  <strong>Por Aire</strong> son los pases lanzados por el <em>Quarterback (QB)</em> para anotar rápido.{" "}
                  <strong>Por Tierra</strong> es correr con el balón rompiendo tacleadas (vital en enero cuando nieva o hace mucho viento).
                </p>
              </div>

              <div className="rounded-2xl bg-slate-950/75 border border-white/10 p-3.5">
                <div className="font-black text-white text-sm mb-1">
                  3️⃣ Secreto para Ganar tu Pool 🏆
                </div>
                <p className="text-slate-300 leading-relaxed">
                  Los <strong>Seeds #1</strong> descansan la 1ª semana (<em>BYE</em>) y son favoritos, pero cada año algún equipo visitante (#5, #6 o #7) con una{" "}
                  <span className="text-sky-300 font-bold">Defensiva Top-5</span> da la sorpresa.
                </p>
              </div>
            </div>
          </motion.section>
        )}

        {/* ================= 2. HEAD-TO-HEAD VS MATCHUP COMPARATOR ================= */}
        {teamA && teamB && profA && profB && (
          <section
            ref={vsRef}
            className="rounded-3xl border border-amber-400/40 bg-slate-950/90 p-5 sm:p-6 shadow-[0_20px_60px_rgba(0,0,0,0.85)] space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <div className="text-xs font-black uppercase tracking-widest text-amber-300 flex items-center gap-1.5">
                  <Swords className="w-4 h-4" />
                  Simulador Cara a Cara (VS) • Compara Cualquier Duelo
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Toca un partido de Wild Card abajo o escoge dos equipos cualesquiera para ver quién tiene ventaja categoría por categoría.
                </p>
              </div>
            </div>

            {/* Quick Wild Card Matchup Pills */}
            <div className="flex flex-wrap gap-1.5">
              {quickMatchups.map((m) => {
                const active =
                  (teamAId === m.a && teamBId === m.b) ||
                  (teamAId === m.b && teamBId === m.a);
                return (
                  <button
                    key={m.label}
                    type="button"
                    onClick={() => {
                      setTeamAId(m.a);
                      setTeamBId(m.b);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-black uppercase tracking-wide border transition cursor-pointer ${
                      active
                        ? "bg-amber-400 text-slate-950 border-amber-200 shadow"
                        : "bg-white/5 hover:bg-white/15 text-slate-200 border-white/10"
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>

            {/* Side-by-Side VS Arena */}
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.25fr_1fr] gap-5 items-center">
              {/* Team A Selector & Summary */}
              <div
                className="rounded-2xl p-4 border border-white/15"
                style={{
                  background: `linear-gradient(145deg, ${teamA.primary}aa 0%, rgba(15,23,42,0.95) 80%)`,
                }}
              >
                <select
                  aria-label="Seleccionar Equipo A para comparar"
                  value={teamAId}
                  onChange={(e) => setTeamAId(e.target.value)}
                  className="w-full mb-3 rounded-xl bg-black/65 border border-white/20 px-3 py-2 text-xs font-black uppercase text-white"
                >
                  {playoffEntries.map((e) => (
                    <option key={`a-${e.teamId}`} value={e.teamId}>
                      {e.conference} #{e.seed} — {NFL_TEAMS[e.teamId]?.fullName}
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-3">
                  <Helmet3D teamId={teamAId} facing="right" size="lg" isSelected />
                  <div>
                    <div className="text-xs font-black text-amber-300">
                      {entryA ? `${entryA.conference} #${entryA.seed}` : ""} • Récord {profA.record}
                    </div>
                    <div className="text-lg font-black uppercase text-white">
                      {teamA.fullName}
                    </div>
                    <div className="text-xs text-slate-200">
                      🎯 QB: <strong>{profA.qb.name}</strong>
                    </div>
                    <div className="text-xs text-slate-200">
                      ⭐ Estrella: <strong>{profA.star.name}</strong>
                    </div>
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-white/15 flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-bold">Prob. Ganar Todo:</span>
                  <span className="text-base font-black text-amber-300">
                    {profA.superBowlWinPct}%
                  </span>
                </div>
              </div>

              {/* Center Tug-of-War Bars */}
              <div className="rounded-2xl bg-slate-900/85 border border-white/10 p-4 space-y-3">
                <div className="text-center text-[11px] font-black uppercase tracking-widest text-amber-300 pb-1 border-b border-white/10">
                  Comparación de Rankings (#1 es Mejor)
                </div>
                {renderVsBar("⚡ Ofensiva General", profA.offense.overall, profB.offense.overall)}
                {renderVsBar("🏃 Ataque por Tierra", profA.offense.rushing, profB.offense.rushing)}
                {renderVsBar("🎯 Ataque por Aire", profA.offense.passing, profB.offense.passing)}
                {renderVsBar("🛡️ Defensiva General", profA.defense.overall, profB.defense.overall)}
                {renderVsBar("🧱 Defensa vs Tierra", profA.defense.rushing, profB.defense.rushing)}
                {renderVsBar("🦅 Defensa vs Aire", profA.defense.passing, profB.defense.passing)}
              </div>

              {/* Team B Selector & Summary */}
              <div
                className="rounded-2xl p-4 border border-white/15"
                style={{
                  background: `linear-gradient(215deg, ${teamB.primary}aa 0%, rgba(15,23,42,0.95) 80%)`,
                }}
              >
                <select
                  aria-label="Seleccionar Equipo B para comparar"
                  value={teamBId}
                  onChange={(e) => setTeamBId(e.target.value)}
                  className="w-full mb-3 rounded-xl bg-black/65 border border-white/20 px-3 py-2 text-xs font-black uppercase text-white"
                >
                  {playoffEntries.map((e) => (
                    <option key={`b-${e.teamId}`} value={e.teamId}>
                      {e.conference} #{e.seed} — {NFL_TEAMS[e.teamId]?.fullName}
                    </option>
                  ))}
                </select>

                <div className="flex items-center justify-between gap-3 flex-row-reverse text-right">
                  <Helmet3D teamId={teamBId} facing="left" size="lg" isSelected />
                  <div>
                    <div className="text-xs font-black text-amber-300">
                      Récord {profB.record} • {entryB ? `${entryB.conference} #${entryB.seed}` : ""}
                    </div>
                    <div className="text-lg font-black uppercase text-white">
                      {teamB.fullName}
                    </div>
                    <div className="text-xs text-slate-200">
                      QB: <strong>{profB.qb.name}</strong> 🎯
                    </div>
                    <div className="text-xs text-slate-200">
                      Estrella: <strong>{profB.star.name}</strong> ⭐
                    </div>
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-white/15 flex items-center justify-between text-xs">
                  <span className="text-base font-black text-amber-300">
                    {profB.superBowlWinPct}%
                  </span>
                  <span className="text-slate-300 font-bold">Prob. Ganar Todo</span>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ================= 3. FILTER & SORT CONTROLS FOR THE 14 SCORECARDS ================= */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/80 border border-white/10 rounded-2xl p-3">
          {/* Conference Filter */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "ALL", label: "🏈 Los 14 Clasificados" },
                { id: "AFC", label: "🔴 Conferencia AFC (7)" },
                { id: "NFC", label: "🔵 Conferencia NFC (7)" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setConfFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-black uppercase tracking-wide transition cursor-pointer ${
                  confFilter === tab.id
                    ? "bg-amber-400 text-slate-950 shadow"
                    : "bg-white/5 hover:bg-white/15 text-slate-300"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Dynamic Sort Selector */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold uppercase text-slate-400 mr-1">
              Ordenar por:
            </span>
            {(
              [
                { id: "SEED", label: "Seed (#1-#7)", icon: Sparkles },
                { id: "ODDS", label: "% Ganar Todo", icon: Trophy },
                { id: "OFF", label: "Mejor Ofensiva", icon: Zap },
                { id: "DEF", label: "Mejor Defensiva", icon: Shield },
              ] as const
            ).map((s) => {
              const Icon = s.icon;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSortBy(s.id)}
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-black uppercase transition cursor-pointer ${
                    sortBy === s.id
                      ? "bg-white text-slate-950"
                      : "bg-white/5 hover:bg-white/15 text-slate-300"
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  <span>{s.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ================= 4. GRID OF 14 3D TEAM SCORECARDS ================= */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {displayedEntries.map((entry) => {
            const profile = NFL_SCOUTING_2026[entry.teamId];
            if (!profile) return null;
            return (
              <TeamScoreCard3D
                key={`${entry.conference}-${entry.seed}-${entry.teamId}`}
                teamId={entry.teamId}
                seed={entry.seed}
                conference={entry.conference}
                profile={profile}
                onCompareClick={handleCardCompare}
                isCompared={
                  entry.teamId === teamAId || entry.teamId === teamBId
                }
              />
            );
          })}
        </section>

        {/* Bottom CTA back to 3D Bracket */}
        <div className="text-center pt-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 text-slate-950 font-black text-sm uppercase tracking-wider shadow-[0_0_35px_rgba(251,191,36,0.5)] hover:scale-105 transition"
          >
            <Trophy className="w-5 h-5" />
            <span>¡Ya estoy listo! Ir al Parque 3D a Llenar mi Bracket →</span>
          </Link>
        </div>
      </main>
    </div>
  );
}
