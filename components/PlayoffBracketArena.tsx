"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import confetti from "canvas-confetti";
import { motion } from "framer-motion";
import {
  Award,
  BookOpen,
  Box,
  CheckCircle2,
  Film,
  HelpCircle,
  LayoutGrid,
  RotateCcw,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Trophy,
  Wand2,
} from "lucide-react";
import {
  applyPickWithReseed,
  BracketPicks,
  MatchId,
  resolveBracket,
  SeededTeamSlot,
} from "@/lib/nflEngine";
import { DEFAULT_PLAYOFF_SEEDS, NFL_TEAMS, PlayoffSeeds } from "@/lib/nflTeams";
import FanReactionToast, { FanReactionState } from "./FanReactionToast";
import Helmet3D from "./Helmet3D";
import LombardiTrophy3D from "./LombardiTrophy3D";
import MatchupCard3D from "./MatchupCard3D";
import PointsSystemDialog from "./PointsSystemDialog";
import PromoVideoDialog from "./PromoVideoDialog";
import SubmissionDialog from "./SubmissionDialog";
import type { CameraPresetKey } from "./Stadium3DView";

// Dynamically load WebGL Three.js Stadium on client
const Stadium3DView = dynamic(() => import("./Stadium3DView"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[660px] rounded-3xl border border-amber-400/30 bg-slate-950 flex flex-col items-center justify-center gap-3 text-amber-300 font-black uppercase tracking-wider">
      <div className="w-10 h-10 rounded-full border-4 border-amber-400 border-t-transparent animate-spin" />
      <span>Cargando Parque 3D NFL (Three.js)...</span>
    </div>
  ),
});

interface PlayoffBracketArenaProps {
  initialSeeds?: PlayoffSeeds;
}

export default function PlayoffBracketArena({
  initialSeeds = DEFAULT_PLAYOFF_SEEDS,
}: PlayoffBracketArenaProps) {
  const [seeds, setSeeds] = useState<PlayoffSeeds>(initialSeeds);
  const [picks, setPicks] = useState<BracketPicks>({});
  const [viewMode, setViewMode] = useState<"3D" | "2D">("3D");
  const [cameraPreset, setCameraPreset] = useState<CameraPresetKey | null>(null);
  const [promoOpen, setPromoOpen] = useState(false);
  const [pointsOpen, setPointsOpen] = useState(false);
  const [submitOpen, setSubmitOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<"ALL" | "AFC" | "SB" | "NFC">("ALL");
  const [submittedReceipt, setSubmittedReceipt] = useState<{
    id: string;
    name: string;
    champion: string;
    finalScore: string;
    sbMVP: string;
  } | null>(null);

  const [fanReaction, setFanReaction] = useState<FanReactionState>({
    mood: "calm",
    message: "¡Bienvenido al Parque 3D de Perez Playoff NFL!",
    subtext: "Rota el campo con el mouse o dedo y toca los cascos 3D para elegir ganadores.",
    key: 1,
  });

  // Load latest seeds from DB config on mount + restore local draft picks
  useEffect(() => {
    try {
      const savedDraft = localStorage.getItem("nfl2027_draft_picks");
      if (savedDraft) {
        setPicks(JSON.parse(savedDraft));
      }
    } catch {
      // Ignore storage parse error
    }

    fetch("/api/config")
      .then((r) => r.json())
      .then((data) => {
        if (data?.success && data?.seeds) {
          setSeeds(data.seeds);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("nfl2027_draft_picks", JSON.stringify(picks));
    } catch {
      // Ignore storage error
    }
  }, [picks]);

  const resolved = useMemo(() => resolveBracket(picks, seeds), [picks, seeds]);

  const triggerSuperBowlConfetti = (teamId: string) => {
    const team = NFL_TEAMS[teamId];
    const colors = team
      ? [team.primary, team.secondary, "#FBBF24", "#FFFFFF"]
      : ["#FBBF24", "#EF4444", "#3B82F6"];

    confetti({
      particleCount: 110,
      spread: 80,
      origin: { y: 0.55 },
      colors,
    });
    setTimeout(() => {
      confetti({
        particleCount: 70,
        angle: 60,
        spread: 60,
        origin: { x: 0.1, y: 0.65 },
        colors,
      });
      confetti({
        particleCount: 70,
        angle: 120,
        spread: 60,
        origin: { x: 0.9, y: 0.65 },
        colors,
      });
    }, 220);
  };

  const handleSelectWinner = (
    matchId: MatchId,
    teamId: string,
    slot: SeededTeamSlot
  ) => {
    const nextPicks = applyPickWithReseed(picks, matchId, teamId, seeds);
    setPicks(nextPicks);

    const team = NFL_TEAMS[teamId];
    const nextResolved = resolveBracket(nextPicks, seeds);

    if (matchId === "SUPER_BOWL") {
      triggerSuperBowlConfetti(teamId);
      setFanReaction({
        mood: "hype",
        message: `¡WEEEPAAA! 🏆 ¡${team?.fullName.toUpperCase()} CAMPEÓN!`,
        subtext: "Ahora registra tu Marcador Final y el MVP del Super Bowl LXI.",
        key: Date.now(),
      });
      return;
    }

    if (matchId === "AFC_CONF" || matchId === "NFC_CONF") {
      setFanReaction({
        mood: "hype",
        message: `¡${team?.name.toUpperCase()} AL SUPER BOWL LXI! 🔥`,
        subtext: `Campeón de la ${slot.conference} (+5 pts si aciertas).`,
        key: Date.now(),
      });
      return;
    }

    // Check if this pick just completed a conference's Wild Card & triggered NFL Re-seeding!
    if (matchId.includes("_WC_")) {
      const conf = slot.conference;
      const confBefore = resolved[conf].reseedActive;
      const confAfter = nextResolved[conf].reseedActive;
      if (!confBefore && confAfter) {
        const div1Opp = nextResolved[conf].divisional[0].bottomTeam;
        const oppTeam = div1Opp ? NFL_TEAMS[div1Opp.teamId] : null;
        const topTeam = NFL_TEAMS[seeds[conf][1]];
        setFanReaction({
          mood: "hype",
          message: `¡RE-SEEDING ${conf} ACTIVADO EN EL CAMPO! ⚡`,
          subtext: `#1 ${topTeam?.name} enfrentará al peor seed vivo: #${div1Opp?.seed} ${oppTeam?.name}.`,
          key: Date.now(),
        });
        return;
      }

      if (slot.seed >= 6) {
        setFanReaction({
          mood: "hype",
          message: `¡WEEEPAAA! ¡UPSET DE #${slot.seed} ${team?.name.toUpperCase()}! 🚨`,
          subtext: "Eso cambia los cruces divisionales por ranking.",
          key: Date.now(),
        });
        return;
      }
    }

    setFanReaction({
      mood: "calm",
      message: `Elegiste a #${slot.seed} ${team?.fullName}`,
      subtext: `${nextResolved.completedCount} de 13 juegos completados.`,
      key: Date.now(),
    });
  };

  const handleReset = () => {
    setPicks({});
    setSubmittedReceipt(null);
    localStorage.removeItem("nfl2027_draft_picks");
    setFanReaction({
      mood: "calm",
      message: "Campo 3D reiniciado en limpio.",
      subtext: "¡Arma tu nuevo camino hacia el Super Bowl LXI!",
      key: Date.now(),
    });
  };

  const handleQuickSimulate = () => {
    let sim: BracketPicks = {};
    for (const conf of ["AFC", "NFC"] as const) {
      const r0 = resolveBracket(sim, seeds);
      for (const m of r0[conf].wildCard) {
        const pick =
          Math.random() > 0.38 ? m.bottomTeam!.teamId : m.topTeam!.teamId;
        sim = applyPickWithReseed(sim, m.id, pick, seeds);
      }
      const r1 = resolveBracket(sim, seeds);
      for (const m of r1[conf].divisional) {
        const pick =
          Math.random() > 0.4 ? m.topTeam!.teamId : m.bottomTeam!.teamId;
        sim = applyPickWithReseed(sim, m.id, pick, seeds);
      }
      const r2 = resolveBracket(sim, seeds);
      const cf = r2[conf].conferenceFinal;
      const cfPick =
        Math.random() > 0.45 ? cf.bottomTeam!.teamId : cf.topTeam!.teamId;
      sim = applyPickWithReseed(sim, cf.id, cfPick, seeds);
    }
    const r3 = resolveBracket(sim, seeds);
    const sb = r3.superBowl;
    const sbPick =
      Math.random() > 0.5 ? sb.topTeam!.teamId : sb.bottomTeam!.teamId;
    sim = applyPickWithReseed(sim, "SUPER_BOWL", sbPick, seeds);
    setPicks(sim);
    triggerSuperBowlConfetti(sbPick);
    setFanReaction({
      mood: "hype",
      message: `¡Simulación lista! Campeón: ${NFL_TEAMS[sbPick]?.fullName} 🏆`,
      subtext: "Rota el estadio 3D para explorar todos los cruces.",
      key: Date.now(),
    });
  };

  const championTeam = resolved.superBowl.winnerId
    ? NFL_TEAMS[resolved.superBowl.winnerId]
    : null;

  const renderRoundHeader = (
    title: string,
    date: string,
    ptsLabel: string,
    theme: "AFC" | "NFC" | "SB"
  ) => {
    const styleMap = {
      AFC: "from-red-700 via-red-600 to-red-900 border-red-400/70 shadow-[0_0_20px_rgba(239,68,68,0.4)]",
      NFC: "from-blue-700 via-blue-600 to-blue-900 border-blue-400/70 shadow-[0_0_20px_rgba(59,130,246,0.4)]",
      SB: "from-amber-500 via-yellow-500 to-amber-700 border-yellow-200 text-slate-950 shadow-[0_0_30px_rgba(251,191,36,0.55)]",
    };

    return (
      <div className="mb-3 select-none">
        <div
          className={`relative rounded-xl border bg-gradient-to-b px-3 py-1.5 text-center transform -skew-x-6 ${styleMap[theme]}`}
        >
          <div className="transform skew-x-6">
            <div
              className={`text-xs xl:text-sm font-black uppercase tracking-wider leading-tight ${
                theme === "SB" ? "text-slate-950" : "text-white"
              }`}
            >
              {title}
            </div>
          </div>
        </div>
        <div className="mx-2 rounded-b-lg bg-slate-900/90 border-x border-b border-white/20 px-2 py-1 flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-slate-200">
          <span>{date}</span>
          <span className="text-amber-300">{ptsLabel}</span>
        </div>
      </div>
    );
  };

  return (
    <div className="relative min-h-screen flex flex-col text-white overflow-x-hidden">
      {/* ================= TOP NAVIGATION BAR ================= */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/85 backdrop-blur-xl">
        <div className="max-w-[1840px] mx-auto px-3 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-600 via-slate-900 to-blue-600 border border-amber-400/50 flex items-center justify-center font-black text-xs tracking-tighter shadow-lg">
              NFL
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm sm:text-base font-black uppercase tracking-wider bg-gradient-to-r from-white via-amber-200 to-amber-400 bg-clip-text text-transparent">
                  Perez Playoff NFL App
                </span>
                <span className="hidden md:inline-flex px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-amber-400/15 text-amber-300 border border-amber-400/30">
                  Parque 3D • Super Bowl LXI
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Puntos por Ronda: Wild Card 2 • Divisional 3 • Conferencia 5 • Super Bowl 8 (Máx 42 pts)
              </p>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-2">
            {/* 3D Stadium Park vs 2D Cards Switcher */}
            <div className="flex items-center rounded-xl bg-slate-900 border border-white/15 p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("3D")}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-black uppercase transition cursor-pointer ${
                  viewMode === "3D"
                    ? "bg-amber-400 text-slate-950 shadow"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <Box className="w-3.5 h-3.5" />
                <span>Parque 3D</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("2D")}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-black uppercase transition cursor-pointer ${
                  viewMode === "2D"
                    ? "bg-amber-400 text-slate-950 shadow"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Tarjetas 2D</span>
              </button>
            </div>

            <Link
              href="/guia"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/45 text-sky-200 text-xs font-black uppercase tracking-wide transition"
            >
              <BookOpen className="w-3.5 h-3.5 text-sky-400" />
              <span>Guía Equipos</span>
            </Link>

            <button
              type="button"
              onClick={() => setPointsOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-200 text-xs font-black uppercase tracking-wide transition cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span>Puntos</span>
            </button>

            <button
              type="button"
              onClick={() => setPromoOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-200 text-xs font-black uppercase tracking-wide transition cursor-pointer"
            >
              <Film className="w-3.5 h-3.5 text-amber-400" />
              <span>Promo Video</span>
            </button>

            <Link
              href="/standings"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-extrabold uppercase tracking-wide transition"
            >
              <Award className="w-3.5 h-3.5 text-amber-400" />
              <span>Posiciones</span>
            </Link>

            <Link
              href="/admin"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-slate-300 text-xs font-bold uppercase tracking-wide transition"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
              <span>Admin</span>
            </Link>
          </nav>
        </div>
      </header>

      {/* ================= STADIUM HERO HEADER (Matches Isometric 3d.png!) ================= */}
      <section className="relative pt-4 pb-2 px-3 sm:px-6 overflow-hidden">
        <div className="pointer-events-none absolute -top-12 -left-16 w-96 h-60 rounded-full bg-red-600/35 blur-3xl" />
        <div className="pointer-events-none absolute -top-12 -right-16 w-96 h-60 rounded-full bg-blue-600/35 blur-3xl" />
        <div className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 w-[520px] h-32 rounded-full bg-amber-500/15 blur-3xl" />

        <div className="max-w-[1800px] mx-auto grid grid-cols-[auto_1fr_auto] items-center gap-3 md:gap-8">
          {/* AFC Emblem Wing (clicking zooms 3D camera to AFC!) */}
          <button
            type="button"
            onClick={() =>
              viewMode === "3D" ? setCameraPreset("AFC") : setMobileTab("AFC")
            }
            className="relative px-4 sm:px-8 py-1.5 sm:py-2.5 rounded-tr-3xl rounded-bl-2xl bg-gradient-to-r from-red-950/90 via-red-800/40 to-transparent border-t-2 border-r-2 border-red-500/70 shadow-[0_0_30px_rgba(239,68,68,0.35)] hover:scale-105 transition cursor-pointer"
            title="Enfocar Conferencia AFC"
          >
            <span className="text-2xl sm:text-4xl lg:text-5xl font-black italic tracking-wider text-white drop-shadow-[0_4px_10px_rgba(239,68,68,0.8)]">
              AFC
            </span>
          </button>

          {/* Center Chrome Title */}
          <div className="text-center">
            <h1 className="text-xl sm:text-4xl lg:text-5xl font-black italic uppercase tracking-wider chrome-title drop-shadow-[0_6px_16px_rgba(0,0,0,0.9)]">
              PLAYOFFS NFL 2026-2027
            </h1>
            <div className="mt-1 flex items-center justify-center gap-3">
              <span className="hidden sm:block h-[2px] w-20 md:w-36 bg-gradient-to-r from-transparent via-red-500 to-red-400 shadow-[0_0_10px_#ef4444]" />
              <span className="text-xs sm:text-sm md:text-base italic font-bold text-slate-200 tracking-wide">
                {seeds.subtitle || "Proyección al 21 de diciembre de 2026"}
              </span>
              <span className="hidden sm:block h-[2px] w-20 md:w-36 bg-gradient-to-l from-transparent via-blue-500 to-blue-400 shadow-[0_0_10px_#3b82f6]" />
            </div>
          </div>

          {/* NFC Emblem Wing (clicking zooms 3D camera to NFC!) */}
          <button
            type="button"
            onClick={() =>
              viewMode === "3D" ? setCameraPreset("NFC") : setMobileTab("NFC")
            }
            className="relative px-4 sm:px-8 py-1.5 sm:py-2.5 rounded-tl-3xl rounded-br-2xl bg-gradient-to-l from-blue-950/90 via-blue-800/40 to-transparent border-t-2 border-l-2 border-blue-500/70 shadow-[0_0_30px_rgba(59,130,246,0.35)] hover:scale-105 transition cursor-pointer"
            title="Enfocar Conferencia NFC"
          >
            <span className="text-2xl sm:text-4xl lg:text-5xl font-black italic tracking-wider text-white drop-shadow-[0_4px_10px_rgba(59,130,246,0.8)]">
              NFC
            </span>
          </button>
        </div>

        {/* Submission Success Banner if already saved */}
        {submittedReceipt && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl mx-auto mt-3 p-3.5 rounded-2xl bg-emerald-950/90 border border-emerald-400/60 shadow-[0_0_35px_rgba(16,185,129,0.3)] flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-7 h-7 text-emerald-400 flex-shrink-0" />
              <div>
                <p className="text-sm font-black text-emerald-200 uppercase">
                  ¡Predicción Guardada en la Nube! ({submittedReceipt.name})
                </p>
                <p className="text-xs text-emerald-100/80">
                  Campeón: <strong>{NFL_TEAMS[submittedReceipt.champion]?.fullName}</strong> •
                  Marcador: <strong>{submittedReceipt.finalScore}</strong> • MVP:{" "}
                  <strong>{submittedReceipt.sbMVP}</strong>
                </p>
              </div>
            </div>
            <Link
              href="/standings"
              className="px-4 py-2 rounded-xl bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 transition"
            >
              Ver Tabla en Vivo →
            </Link>
          </motion.div>
        )}

        {/* Quick Status + Simulate / Reset Action Strip */}
        <div className="max-w-[1840px] mx-auto mt-3 flex flex-wrap items-center justify-between gap-2.5 bg-slate-900/75 border border-white/10 rounded-2xl px-3.5 py-2 backdrop-blur-md">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border font-bold ${
                resolved.AFC.reseedActive
                  ? "bg-red-500/15 border-red-400/50 text-red-200"
                  : "bg-white/5 border-white/10 text-slate-400"
              }`}
            >
              <Shuffle className="w-3.5 h-3.5 text-red-400" />
              AFC:{" "}
              {resolved.AFC.reseedActive
                ? `#1 ${NFL_TEAMS[seeds.AFC[1]]?.name} vs #${
                    resolved.AFC.divisional[0].bottomTeam?.seed
                  } ${
                    NFL_TEAMS[
                      resolved.AFC.divisional[0].bottomTeam?.teamId || ""
                    ]?.name
                  }`
                : "Completa 3 WC para Re-seed"}
            </span>

            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border font-bold ${
                resolved.NFC.reseedActive
                  ? "bg-blue-500/15 border-blue-400/50 text-blue-200"
                  : "bg-white/5 border-white/10 text-slate-400"
              }`}
            >
              <Shuffle className="w-3.5 h-3.5 text-blue-400" />
              NFC:{" "}
              {resolved.NFC.reseedActive
                ? `#1 ${NFL_TEAMS[seeds.NFC[1]]?.name} vs #${
                    resolved.NFC.divisional[0].bottomTeam?.seed
                  } ${
                    NFL_TEAMS[
                      resolved.NFC.divisional[0].bottomTeam?.teamId || ""
                    ]?.name
                  }`
                : "Completa 3 WC para Re-seed"}
            </span>

            {championTeam && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-400/20 border border-amber-300/60 text-amber-200 font-black uppercase">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                Campeón SB LXI: {championTeam.fullName}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {viewMode === "2D" && (
              <div className="flex items-center gap-1 mr-2">
                {(["ALL", "AFC", "SB", "NFC"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setMobileTab(t)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-black uppercase cursor-pointer ${
                      mobileTab === t
                        ? "bg-amber-400 text-slate-950"
                        : "bg-white/5 text-slate-300"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={handleQuickSimulate}
              disabled={seeds.isLocked}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 border border-purple-400/35 text-purple-200 text-xs font-extrabold transition cursor-pointer disabled:opacity-40"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>Simular Picks</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              disabled={seeds.isLocked || resolved.completedCount === 0}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-red-500/20 border border-white/10 hover:border-red-400/40 text-slate-300 hover:text-red-200 text-xs font-bold transition cursor-pointer disabled:opacity-40"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Limpiar</span>
            </button>
          </div>
        </div>
      </section>

      {/* ================= MAIN PLAYING AREA: THREE.JS 3D STADIUM PARK (DEFAULT) OR 2D CARDS ================= */}
      <main className="relative flex-1 px-2 sm:px-5 pb-28 pt-1">
        <div className="max-w-[1860px] mx-auto">
          {viewMode === "3D" ? (
            <Stadium3DView
              resolved={resolved}
              onSelectWinner={handleSelectWinner}
              disabled={seeds.isLocked}
              externalPreset={cameraPreset}
            />
          ) : (
            /* Classic 2D Cards View Fallback */
            <div className="relative rounded-3xl border border-white/15 overflow-hidden shadow-[0_25px_70px_rgba(0,0,0,0.85)] stadium-arena-shell">
              <div className="pointer-events-none absolute inset-0 turf-3d-surface opacity-90" />
              <div className="relative z-10 overflow-x-auto py-6 px-3 sm:px-6">
                <div
                  className={
                    mobileTab === "ALL"
                      ? "grid grid-cols-1 lg:grid-cols-[1fr_1fr_1fr_1.18fr_1fr_1fr_1fr] gap-4 xl:gap-5 items-stretch lg:min-w-[1440px]"
                      : mobileTab === "SB"
                      ? "max-w-lg mx-auto"
                      : "grid grid-cols-1 md:grid-cols-3 gap-5 max-w-5xl mx-auto"
                  }
                >
                  {(mobileTab === "ALL" || mobileTab === "AFC") && (
                    <div className="flex flex-col">
                      {renderRoundHeader("WILD CARD", "16-18 ENE", "2 PTS", "AFC")}
                      <div className="flex-1 flex flex-col justify-around gap-4">
                        {resolved.AFC.wildCard.map((m) => (
                          <MatchupCard3D
                            key={m.id}
                            match={m}
                            side="AFC"
                            onSelectWinner={handleSelectWinner}
                            disabled={seeds.isLocked}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {(mobileTab === "ALL" || mobileTab === "AFC") && (
                    <div className="flex flex-col">
                      {renderRoundHeader("DIVISIONAL", "23-24 ENE", "3 PTS", "AFC")}
                      <div className="flex-1 flex flex-col justify-around gap-5">
                        {resolved.AFC.divisional.map((m) => (
                          <MatchupCard3D
                            key={m.id}
                            match={m}
                            side="AFC"
                            onSelectWinner={handleSelectWinner}
                            disabled={seeds.isLocked}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {(mobileTab === "ALL" || mobileTab === "AFC") && (
                    <div className="flex flex-col">
                      {renderRoundHeader("FINAL AFC", "31 ENE", "5 PTS", "AFC")}
                      <div className="flex-1 flex flex-col justify-center">
                        <MatchupCard3D
                          match={resolved.AFC.conferenceFinal}
                          side="AFC"
                          onSelectWinner={handleSelectWinner}
                          disabled={seeds.isLocked}
                        />
                      </div>
                    </div>
                  )}

                  {(mobileTab === "ALL" || mobileTab === "SB") && (
                    <div className="flex flex-col justify-between">
                      {renderRoundHeader("SUPER BOWL LXI", "14 FEB 2027", "8 PTS", "SB")}
                      <div className="flex-1 flex flex-col items-center justify-center gap-3 py-1">
                        <LombardiTrophy3D championId={resolved.superBowl.winnerId} />
                        <div className="w-full">
                          <MatchupCard3D
                            match={resolved.superBowl}
                            side="CENTER"
                            onSelectWinner={handleSelectWinner}
                            disabled={seeds.isLocked}
                          />
                        </div>
                        {championTeam && (
                          <div className="w-full rounded-2xl p-3 border-2 border-amber-300 bg-amber-500/20 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <Helmet3D teamId={championTeam.id} size="sm" isSelected />
                              <span className="font-black uppercase text-sm">
                                {championTeam.fullName}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {(mobileTab === "ALL" || mobileTab === "NFC") && (
                    <div className="flex flex-col">
                      {renderRoundHeader("FINAL NFC", "31 ENE", "5 PTS", "NFC")}
                      <div className="flex-1 flex flex-col justify-center">
                        <MatchupCard3D
                          match={resolved.NFC.conferenceFinal}
                          side="NFC"
                          onSelectWinner={handleSelectWinner}
                          disabled={seeds.isLocked}
                        />
                      </div>
                    </div>
                  )}

                  {(mobileTab === "ALL" || mobileTab === "NFC") && (
                    <div className="flex flex-col">
                      {renderRoundHeader("DIVISIONAL", "23-24 ENE", "3 PTS", "NFC")}
                      <div className="flex-1 flex flex-col justify-around gap-5">
                        {resolved.NFC.divisional.map((m) => (
                          <MatchupCard3D
                            key={m.id}
                            match={m}
                            side="NFC"
                            onSelectWinner={handleSelectWinner}
                            disabled={seeds.isLocked}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {(mobileTab === "ALL" || mobileTab === "NFC") && (
                    <div className="flex flex-col">
                      {renderRoundHeader("WILD CARD", "16-18 ENE", "2 PTS", "NFC")}
                      <div className="flex-1 flex flex-col justify-around gap-4">
                        {resolved.NFC.wildCard.map((m) => (
                          <MatchupCard3D
                            key={m.id}
                            match={m}
                            side="NFC"
                            onSelectWinner={handleSelectWinner}
                            disabled={seeds.isLocked}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* ================= FLOATING BOTTOM PROGRESS & SUBMIT DOCK ================= */}
      <div className="fixed bottom-3 left-3 right-3 sm:left-6 sm:right-auto md:left-1/2 md:-translate-x-1/2 z-30 max-w-2xl w-auto md:w-full">
        <div className="rounded-2xl bg-slate-950/92 border border-amber-400/40 px-4 py-3 shadow-[0_12px_40px_rgba(0,0,0,0.85)] backdrop-blur-xl flex flex-wrap items-center justify-between gap-3">
          <div className="flex-1 min-w-[180px]">
            <div className="flex items-center justify-between text-xs font-black uppercase mb-1">
              <span className="text-slate-200">
                Progreso del Bracket:{" "}
                <span className="text-amber-300">
                  {resolved.completedCount} / {resolved.totalGames} Juegos
                </span>
              </span>
              <span className="text-[11px] text-slate-400">
                {Math.round((resolved.completedCount / resolved.totalGames) * 100)}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-red-500 via-amber-400 to-blue-500"
                initial={{ width: 0 }}
                animate={{
                  width: `${(resolved.completedCount / resolved.totalGames) * 100}%`,
                }}
                transition={{ duration: 0.35 }}
              />
            </div>
          </div>

          {seeds.isLocked ? (
            <span className="px-4 py-2.5 rounded-xl bg-red-500/20 border border-red-400/40 text-red-200 text-xs font-black uppercase">
              🔒 Inscripciones Cerradas
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setSubmitOpen(true)}
              disabled={!resolved.isComplete}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-black text-xs sm:text-sm uppercase tracking-wider transition ${
                resolved.isComplete
                  ? "bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 text-slate-950 shadow-[0_0_25px_rgba(251,191,36,0.6)] hover:scale-105 cursor-pointer"
                  : "bg-slate-800 text-slate-400 border border-white/10 cursor-not-allowed"
              }`}
            >
              <Trophy className="w-4 h-4" />
              <span>
                {resolved.isComplete
                  ? "Guardar y Tie-Breakers"
                  : `Faltan ${resolved.totalGames - resolved.completedCount} Picks`}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Fan Cam Reaction Widget */}
      <FanReactionToast reaction={fanReaction} />

      {/* Native <dialog> Modals */}
      <PointsSystemDialog
        isOpen={pointsOpen}
        onClose={() => setPointsOpen(false)}
      />
      <PromoVideoDialog isOpen={promoOpen} onClose={() => setPromoOpen(false)} />
      <SubmissionDialog
        isOpen={submitOpen}
        onClose={() => setSubmitOpen(false)}
        resolved={resolved}
        picks={picks}
        onSubmitSuccess={(saved) => {
          setSubmitOpen(false);
          setSubmittedReceipt(saved);
          triggerSuperBowlConfetti(saved.champion);
          setFanReaction({
            mood: "hype",
            message: `¡WEEEPAAA ${saved.name.toUpperCase()}! 🥪🏆`,
            subtext: "¡Tu bracket ya está guardado en la base de datos en la nube!",
            key: Date.now(),
          });
        }}
      />
    </div>
  );
}
