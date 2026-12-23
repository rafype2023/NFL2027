"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Eye,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Trophy,
  X,
  XCircle,
} from "lucide-react";
import {
  BracketPicks,
  MatchId,
  OfficialResults,
  ROUND_POINTS,
} from "@/lib/nflEngine";
import { DEFAULT_PLAYOFF_SEEDS, NFL_TEAMS, PlayoffSeeds } from "@/lib/nflTeams";
import Helmet3D from "@/components/Helmet3D";
import PointsSystemDialog from "@/components/PointsSystemDialog";

interface StandingRow {
  id: string;
  rank: number;
  name: string;
  champion: string;
  afcTeamId: string;
  nfcTeamId: string;
  afcScore: number;
  nfcScore: number;
  finalScore: string;
  sbMVP: string;
  picks: BracketPicks;
  paid: boolean;
  wcPoints: number;
  divPoints: number;
  confPoints: number;
  sbPoints: number;
  totalPoints: number;
  correctGames: number;
  tieBreakerDiff: number | null;
  mvpMatch: boolean;
  createdAt: string;
}

const MATCH_LABELS: { id: MatchId; label: string; round: "WC" | "DIV" | "CONF" | "SB" }[] = [
  { id: "AFC_WC_27", label: "AFC Wild Card (#7 vs #2)", round: "WC" },
  { id: "AFC_WC_36", label: "AFC Wild Card (#6 vs #3)", round: "WC" },
  { id: "AFC_WC_45", label: "AFC Wild Card (#5 vs #4)", round: "WC" },
  { id: "NFC_WC_27", label: "NFC Wild Card (#7 vs #2)", round: "WC" },
  { id: "NFC_WC_36", label: "NFC Wild Card (#6 vs #3)", round: "WC" },
  { id: "NFC_WC_45", label: "NFC Wild Card (#5 vs #4)", round: "WC" },
  { id: "AFC_DIV_1", label: "AFC Divisional (#1 vs Peor Seed)", round: "DIV" },
  { id: "AFC_DIV_2", label: "AFC Divisional (Otros 2 Ganadores)", round: "DIV" },
  { id: "NFC_DIV_1", label: "NFC Divisional (#1 vs Peor Seed)", round: "DIV" },
  { id: "NFC_DIV_2", label: "NFC Divisional (Otros 2 Ganadores)", round: "DIV" },
  { id: "AFC_CONF", label: "Final Conferencia AFC", round: "CONF" },
  { id: "NFC_CONF", label: "Final Conferencia NFC", round: "CONF" },
  { id: "SUPER_BOWL", label: "Super Bowl LXI", round: "SB" },
];

export default function StandingsPage() {
  const [standings, setStandings] = useState<StandingRow[]>([]);
  const [official, setOfficial] = useState<OfficialResults | null>(null);
  const [seeds, setSeeds] = useState<PlayoffSeeds>(DEFAULT_PLAYOFF_SEEDS);
  const [gamesPlayed, setGamesPlayed] = useState(0);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [pointsOpen, setPointsOpen] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState<StandingRow | null>(null);

  const inspectorRef = useRef<HTMLDialogElement>(null);

  const loadStandings = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/standings", { cache: "no-store" });
      const data = await res.json();
      if (data.success) {
        setStandings(data.standings || []);
        setOfficial(data.officialResults || null);
        setSeeds(data.seeds || DEFAULT_PLAYOFF_SEEDS);
        setGamesPlayed(data.officialGamesPlayed || 0);
      }
    } catch (err) {
      console.error("Failed loading standings:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStandings();
  }, []);

  useEffect(() => {
    const dlg = inspectorRef.current;
    if (!dlg) return;
    if (selectedPlayer && !dlg.open) {
      dlg.showModal();
    } else if (!selectedPlayer && dlg.open) {
      dlg.close();
    }
  }, [selectedPlayer]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return standings;
    return standings.filter((p) => {
      const teamName = NFL_TEAMS[p.champion]?.fullName.toLowerCase() || "";
      return (
        p.name.toLowerCase().includes(q) ||
        teamName.includes(q) ||
        p.sbMVP.toLowerCase().includes(q)
      );
    });
  }, [standings, query]);

  const checkPickHit = (
    round: "WC" | "DIV" | "CONF" | "SB",
    matchId: MatchId,
    pickedTeam?: string
  ): "hit" | "miss" | "pending" => {
    if (!pickedTeam || !official?.picks) return "pending";
    const o = official.picks;

    if (round === "DIV") {
      const conf = matchId.startsWith("AFC") ? "AFC" : "NFC";
      const d1 = o[`${conf}_DIV_1` as MatchId];
      const d2 = o[`${conf}_DIV_2` as MatchId];
      if (!d1 && !d2) return "pending";
      if (pickedTeam === d1 || pickedTeam === d2) return "hit";
      if (d1 && d2) return "miss";
      return "pending";
    }

    const officialWinner = o[matchId];
    if (!officialWinner) return "pending";
    return officialWinner === pickedTeam ? "hit" : "miss";
  };

  return (
    <div className="min-h-screen text-white pb-20">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/85 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-extrabold uppercase tracking-wider transition"
            >
              <ArrowLeft className="w-4 h-4 text-amber-300" />
              <span>Bracket</span>
            </Link>
            <div>
              <h1 className="text-base sm:text-xl font-black uppercase tracking-wider text-amber-300">
                🏆 Tabla de Posiciones • Perez Playoff NFL App
              </h1>
              <p className="text-[11px] text-slate-400">
                {seeds.subtitle} • {gamesPlayed} de 13 juegos oficiales completados
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/guia"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/45 text-sky-200 text-xs font-black uppercase transition"
            >
              <BookOpen className="w-3.5 h-3.5 text-sky-400" />
              <span>Guía Equipos</span>
            </Link>
            <button
              type="button"
              onClick={loadStandings}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-200 text-xs font-black uppercase cursor-pointer transition"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>Actualizar</span>
            </button>
            <Link
              href="/admin"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-slate-300 text-xs font-bold uppercase transition"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Scoring System Legend Card */}
        <section className="rounded-3xl border border-amber-400/30 bg-gradient-to-r from-red-950/50 via-slate-900/90 to-blue-950/50 p-4 sm:p-6 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs font-black uppercase tracking-widest text-amber-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                Sistema Oficial de Puntuación y Tie-Breakers
              </div>
              <p className="text-xs text-slate-300 mt-1">
                Desempate: 1° Menor diferencia contra el marcador oficial del Super Bowl LXI • 2° Acierto del MVP del Super Bowl.
              </p>
              <button
                type="button"
                onClick={() => setPointsOpen(true)}
                className="mt-2.5 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/50 text-amber-200 text-xs font-black uppercase tracking-wide transition cursor-pointer"
              >
                🔍 Ver Gráfica 3D de Puntuación
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 w-full lg:w-auto">
              {[
                { label: "Wild Card", pts: `${ROUND_POINTS.WC} PTS`, sub: "6 juegos (12)" },
                { label: "Divisional", pts: `${ROUND_POINTS.DIV} PTS`, sub: "4 juegos (12)" },
                { label: "Conferencia", pts: `${ROUND_POINTS.CONF} PTS`, sub: "2 juegos (10)" },
                { label: "Super Bowl LXI", pts: `${ROUND_POINTS.SB} PTS`, sub: "Campeón (8)" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl bg-slate-950/80 border border-white/10 px-3.5 py-2 text-center"
                >
                  <div className="text-[10px] font-bold uppercase text-slate-400">
                    {item.label}
                  </div>
                  <div className="text-base font-black text-amber-300">
                    {item.pts}
                  </div>
                  <div className="text-[10px] text-slate-500">{item.sub}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Top 3 3D Podium */}
        {standings.length > 0 && (
          <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {standings.slice(0, 3).map((player, idx) => {
              const team = NFL_TEAMS[player.champion];
              const medalStyles = [
                "from-amber-500/25 to-slate-900/90 border-amber-300 shadow-[0_0_30px_rgba(251,191,36,0.3)]",
                "from-slate-400/20 to-slate-900/90 border-slate-300/60",
                "from-orange-700/25 to-slate-900/90 border-orange-400/50",
              ];
              const medalIcons = ["🥇 #1 LÍDER", "🥈 #2 LUGAR", "🥉 #3 LUGAR"];

              return (
                <motion.div
                  key={player.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.08 }}
                  onClick={() => setSelectedPlayer(player)}
                  className={`rounded-3xl border bg-gradient-to-br p-5 flex items-center justify-between gap-4 cursor-pointer hover:scale-[1.02] transition ${medalStyles[idx]}`}
                >
                  <div className="min-w-0">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-black/50 border border-white/15 text-[10px] font-black uppercase tracking-wider text-amber-300">
                      {medalIcons[idx]}
                    </span>
                    <h2 className="text-lg font-black text-white truncate mt-1.5">
                      {player.name}
                    </h2>
                    <p className="text-xs text-slate-300 truncate">
                      Campeón: <strong>{team?.fullName || player.champion}</strong>
                    </p>
                    <p className="text-[11px] text-slate-400 truncate mt-0.5">
                      SB: {player.finalScore} • MVP: {player.sbMVP}
                    </p>
                  </div>

                  <div className="flex flex-col items-center flex-shrink-0">
                    <Helmet3D
                      teamId={player.champion}
                      facing="left"
                      size="lg"
                      isSelected={idx === 0}
                    />
                    <div className="mt-1 px-3 py-0.5 rounded-xl bg-amber-400 text-slate-950 font-black text-sm">
                      {player.totalPoints} PTS
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </section>
        )}

        {/* Search Filter */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <search className="relative flex-1 min-w-[240px] max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar jugador, equipo campeón o MVP..."
              aria-label="Buscar jugador en la tabla"
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-900/90 border border-white/15 text-sm text-white focus:outline-none focus:border-amber-400"
            />
          </search>
          <div className="text-xs text-slate-400 font-bold">
            Total Participantes:{" "}
            <span className="text-white font-black">{standings.length}</span> •
            Toca cualquier jugador para ver sus 13 picks
          </div>
        </div>

        {/* Full Standings Table */}
        <div className="rounded-3xl border border-white/15 bg-slate-950/85 overflow-hidden shadow-2xl">
          {loading ? (
            <div className="p-14 text-center text-slate-400 font-bold">
              Cargando posiciones desde MongoDB Atlas...
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-14 text-center space-y-3">
              <Trophy className="w-12 h-12 text-amber-400 mx-auto opacity-75" />
              <h2 className="text-lg font-black text-white">
                Aún no hay predicciones registradas
              </h2>
              <p className="text-sm text-slate-400">
                ¡Sé el primero en llenar tu bracket de los Playoffs NFL 2026-2027!
              </p>
              <Link
                href="/"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider"
              >
                Armar mi Bracket Ahora →
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 bg-slate-900/90 text-[11px] font-black uppercase tracking-wider text-slate-300">
                    <th className="py-3.5 px-4">#</th>
                    <th className="py-3.5 px-4">Jugador</th>
                    <th className="py-3.5 px-4">Campeón Super Bowl</th>
                    <th className="py-3.5 px-3 text-center">WC</th>
                    <th className="py-3.5 px-3 text-center">DIV</th>
                    <th className="py-3.5 px-3 text-center">CONF</th>
                    <th className="py-3.5 px-3 text-center">SB</th>
                    <th className="py-3.5 px-4 text-center text-amber-300">TOTAL</th>
                    <th className="py-3.5 px-4">Tie-Breakers (Marcador / MVP)</th>
                    <th className="py-3.5 px-4 text-right">Bracket</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 text-sm">
                  {filtered.map((row) => {
                    const champTeam = NFL_TEAMS[row.champion];
                    return (
                      <tr
                        key={row.id}
                        onClick={() => setSelectedPlayer(row)}
                        className="hover:bg-white/5 transition cursor-pointer"
                      >
                        <td className="py-3 px-4 font-black text-amber-300">
                          #{row.rank}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-extrabold text-white flex items-center gap-2">
                            <span>{row.name}</span>
                            {row.paid && (
                              <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-[9px] font-black uppercase text-emerald-300">
                                Pagado
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {row.correctGames} aciertos
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5">
                            <Helmet3D
                              teamId={row.champion}
                              facing="right"
                              size="sm"
                            />
                            <span className="font-black uppercase text-xs sm:text-sm">
                              {champTeam?.fullName || row.champion}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-center font-bold text-slate-300">
                          {row.wcPoints}
                        </td>
                        <td className="py-3 px-3 text-center font-bold text-slate-300">
                          {row.divPoints}
                        </td>
                        <td className="py-3 px-3 text-center font-bold text-slate-300">
                          {row.confPoints}
                        </td>
                        <td className="py-3 px-3 text-center font-bold text-slate-300">
                          {row.sbPoints}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className="inline-block px-3 py-1 rounded-xl bg-amber-400/20 border border-amber-400/50 font-black text-amber-300 text-base">
                            {row.totalPoints}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-xs font-bold text-slate-200">
                            {row.finalScore}
                            {row.tieBreakerDiff !== null && (
                              <span className="ml-1.5 px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 text-[10px]">
                                Δ {row.tieBreakerDiff}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400 flex items-center gap-1">
                            <span>MVP: {row.sbMVP}</span>
                            {row.mvpMatch && (
                              <span className="text-emerald-400 font-black">✓</span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedPlayer(row);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-amber-400 hover:text-slate-950 text-xs font-extrabold transition cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Ver</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Player Bracket Inspector Modal (<dialog>) */}
      <dialog
        ref={inspectorRef}
        aria-labelledby="player-modal-title"
        onClose={() => setSelectedPlayer(null)}
        className="m-auto w-[95vw] max-w-2xl rounded-3xl bg-slate-950 border border-amber-400/40 text-white p-0 shadow-2xl backdrop:bg-black/80 backdrop:backdrop-blur-md"
      >
        {selectedPlayer && (
          <div className="p-5 sm:p-6 max-h-[88vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <Helmet3D
                  teamId={selectedPlayer.champion}
                  facing="right"
                  size="md"
                  isSelected
                />
                <div>
                  <h1
                    id="player-modal-title"
                    className="text-xl font-black uppercase text-amber-300"
                  >
                    {selectedPlayer.name} • #{selectedPlayer.rank} ({selectedPlayer.totalPoints} PTS)
                  </h1>
                  <p className="text-xs text-slate-300">
                    Campeón: <strong>{NFL_TEAMS[selectedPlayer.champion]?.fullName}</strong> •
                    Marcador: <strong>{selectedPlayer.finalScore}</strong> • MVP:{" "}
                    <strong>{selectedPlayer.sbMVP}</strong>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPlayer(null)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                aria-label="Cerrar detalle del jugador"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {MATCH_LABELS.map((item) => {
                const pickedId = selectedPlayer.picks?.[item.id];
                const team = pickedId ? NFL_TEAMS[pickedId] : null;
                const status = checkPickHit(item.round, item.id, pickedId);

                return (
                  <div
                    key={item.id}
                    className={`p-3 rounded-2xl border flex items-center justify-between gap-2 ${
                      status === "hit"
                        ? "bg-emerald-950/60 border-emerald-400/50"
                        : status === "miss"
                        ? "bg-red-950/45 border-red-400/40 opacity-80"
                        : "bg-slate-900/75 border-white/10"
                    } ${item.id === "SUPER_BOWL" ? "sm:col-span-2 border-amber-400/60" : ""}`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Helmet3D teamId={pickedId} facing="right" size="sm" />
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold uppercase text-slate-400 truncate">
                          {item.label}
                        </div>
                        <div className="text-sm font-black text-white truncate">
                          {team?.fullName || pickedId || "—"}
                        </div>
                      </div>
                    </div>

                    <div className="flex-shrink-0">
                      {status === "hit" ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-400/20 text-emerald-300 text-xs font-black">
                          <CheckCircle2 className="w-3.5 h-3.5" />+{ROUND_POINTS[item.round]}
                        </span>
                      ) : status === "miss" ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-red-400/20 text-red-300 text-xs font-black">
                          <XCircle className="w-3.5 h-3.5" />0
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/5 text-slate-400 text-[11px] font-bold">
                          <Award className="w-3 h-3" />
                          {ROUND_POINTS[item.round]} pts
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </dialog>
      <PointsSystemDialog
        isOpen={pointsOpen}
        onClose={() => setPointsOpen(false)}
      />
    </div>
  );
}
