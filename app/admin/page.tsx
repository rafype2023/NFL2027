"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Award,
  Check,
  Copy,
  Lock,
  Printer,
  RotateCcw,
  Save,
  Settings,
  ShieldCheck,
  Trash2,
  Trophy,
  Unlock,
  Users,
} from "lucide-react";
import {
  applyPickWithReseed,
  BracketPicks,
  MatchId,
  OfficialResults,
  resolveBracket,
  SeededTeamSlot,
} from "@/lib/nflEngine";
import {
  DEFAULT_PLAYOFF_SEEDS,
  getTeamsByConference,
  NFL_TEAMS,
  PlayoffSeeds,
} from "@/lib/nflTeams";
import Helmet3D from "@/components/Helmet3D";
import MatchupCard3D from "@/components/MatchupCard3D";

interface AdminPlayer {
  id: string;
  name: string;
  email: string;
  phone: string;
  champion: string;
  afcTeamId: string;
  nfcTeamId: string;
  afcScore: number;
  nfcScore: number;
  finalScore: string;
  sbMVP: string;
  paid: boolean;
  totalPoints: number;
  wcPoints: number;
  divPoints: number;
  confPoints: number;
  sbPoints: number;
  tieBreakerDiff: number | null;
  createdAt: string;
}

interface AdminDashboardData {
  totalPlayers: number;
  paidCount: number;
  championsCount: Record<string, number>;
  afcChampCount: Record<string, number>;
  nfcChampCount: Record<string, number>;
  mvpCount: Record<string, number>;
  players: AdminPlayer[];
  seeds: PlayoffSeeds;
  officialResults: OfficialResults;
}

export default function AdminPage() {
  const [code, setCode] = useState("");
  const [authedCode, setAuthedCode] = useState("");
  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);
  const [activeTab, setActiveTab] = useState<
    "STATS" | "RESULTS" | "SEEDS" | "REPORT"
  >("STATS");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [toastMsg, setToastMsg] = useState("");
  const [copiedEmails, setCopiedEmails] = useState(false);

  // Editable states for Seeds & Official Results
  const [draftSeeds, setDraftSeeds] = useState<PlayoffSeeds>(DEFAULT_PLAYOFF_SEEDS);
  const [draftOfficialPicks, setDraftOfficialPicks] = useState<BracketPicks>({});
  const [draftOfficialAfcScore, setDraftOfficialAfcScore] = useState("");
  const [draftOfficialNfcScore, setDraftOfficialNfcScore] = useState("");
  const [draftOfficialMVP, setDraftOfficialMVP] = useState("");

  const syncFromPayload = (data: AdminDashboardData) => {
    setDashboard(data);
    setDraftSeeds(data.seeds || DEFAULT_PLAYOFF_SEEDS);
    setDraftOfficialPicks(data.officialResults?.picks || {});
    setDraftOfficialAfcScore(
      typeof data.officialResults?.afcScore === "number"
        ? String(data.officialResults.afcScore)
        : ""
    );
    setDraftOfficialNfcScore(
      typeof data.officialResults?.nfcScore === "number"
        ? String(data.officialResults.nfcScore)
        : ""
    );
    setDraftOfficialMVP(data.officialResults?.sbMVP || "");
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3500);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, action: "dashboard" }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Acceso denegado.");
      }
      setAuthedCode(code);
      syncFromPayload(data.dashboard);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Error de autenticación.");
    } finally {
      setLoading(false);
    }
  };

  const callAdminAction = async (payload: Record<string, unknown>, okMessage?: string) => {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: authedCode, ...payload }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "No se pudo completar la acción.");
      }
      syncFromPayload(data.dashboard);
      if (okMessage) showToast(okMessage);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Error en acción Admin.");
    } finally {
      setLoading(false);
    }
  };

  const resolvedOfficial = useMemo(
    () => resolveBracket(draftOfficialPicks, draftSeeds),
    [draftOfficialPicks, draftSeeds]
  );

  const handleOfficialWinnerPick = (
    matchId: MatchId,
    teamId: string,
    _slot: SeededTeamSlot
  ) => {
    void _slot;
    // Toggle off if clicking already selected official winner, else apply with NFL re-seeding
    if (draftOfficialPicks[matchId] === teamId) {
      const copy = { ...draftOfficialPicks };
      delete copy[matchId];
      const cleaned = resolveBracket(copy, draftSeeds);
      const next: BracketPicks = {};
      [
        ...cleaned.AFC.wildCard,
        ...cleaned.NFC.wildCard,
        ...cleaned.AFC.divisional,
        ...cleaned.NFC.divisional,
        cleaned.AFC.conferenceFinal,
        cleaned.NFC.conferenceFinal,
        cleaned.superBowl,
      ].forEach((m) => {
        if (m.winnerId) next[m.id] = m.winnerId;
      });
      setDraftOfficialPicks(next);
      return;
    }
    setDraftOfficialPicks(
      applyPickWithReseed(draftOfficialPicks, matchId, teamId, draftSeeds)
    );
  };

  const saveOfficialResults = () => {
    const afcNum =
      draftOfficialAfcScore.trim() === ""
        ? null
        : parseInt(draftOfficialAfcScore, 10);
    const nfcNum =
      draftOfficialNfcScore.trim() === ""
        ? null
        : parseInt(draftOfficialNfcScore, 10);

    callAdminAction(
      {
        action: "updateResults",
        officialResults: {
          picks: draftOfficialPicks,
          afcScore: Number.isNaN(afcNum as number) ? null : afcNum,
          nfcScore: Number.isNaN(nfcNum as number) ? null : nfcNum,
          sbMVP: draftOfficialMVP.trim(),
        },
      },
      "✅ Resultados oficiales actualizados. La Tabla de Posiciones ya se recalculó."
    );
  };

  const saveSeedsConfig = () => {
    callAdminAction(
      {
        action: "updateSeeds",
        seeds: draftSeeds,
      },
      "✅ Seeds y configuración de los 14 clasificados guardados en MongoDB Atlas."
    );
  };

  // ================= LOGIN GATE =================
  if (!dashboard) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-3xl bg-slate-950/95 border border-amber-400/40 p-8 shadow-[0_0_60px_rgba(245,158,11,0.2)]">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-400/15 border border-amber-400/40 flex items-center justify-center text-amber-300 mb-4">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-black uppercase text-center text-white">
            Panel Admin • Perez Playoff NFL
          </h1>
          <p className="text-xs text-slate-400 text-center mt-1 mb-6">
            Ingresa tu código de administrador (el mismo de tus pools o <code className="text-amber-300">NFL2027</code>).
          </p>

          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-red-500/20 border border-red-400/50 text-red-200 text-xs font-bold text-center">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-code"
                className="block text-xs font-black uppercase tracking-wider text-slate-300 mb-1.5"
              >
                Código Secreto
              </label>
              <input
                id="admin-code"
                type="password"
                required
                autoComplete="current-password"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl bg-black/80 border border-white/20 px-4 py-3.5 text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-black uppercase tracking-wider hover:brightness-110 transition cursor-pointer"
            >
              {loading ? "Verificando..." : "Entrar al Panel Admin"}
            </button>

            <Link
              href="/"
              className="block text-center text-xs text-slate-400 hover:text-white pt-2"
            >
              ← Volver al Bracket
            </Link>
          </form>
        </div>
      </div>
    );
  }

  const afcAllTeams = getTeamsByConference("AFC");
  const nfcAllTeams = getTeamsByConference("NFC");
  const sortedChampions = Object.entries(dashboard.championsCount || {}).sort(
    (a, b) => b[1] - a[1]
  );
  const maxChampVotes = sortedChampions[0]?.[1] || 1;
  const allEmails = Array.from(
    new Set(dashboard.players.map((p) => p.email).filter(Boolean))
  ).join(", ");

  return (
    <div className="min-h-screen text-white pb-20">
      {/* Top Bar */}
      <header className="no-print sticky top-0 z-30 border-b border-white/10 bg-slate-950/90 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-extrabold uppercase transition"
            >
              <ArrowLeft className="w-4 h-4 text-amber-300" />
              <span>Bracket</span>
            </Link>
            <h1 className="text-base sm:text-xl font-black uppercase tracking-wider text-amber-300">
              ⚙️ Centro de Control Admin • NFL 2026-2027
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/standings"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold uppercase transition"
            >
              <Award className="w-3.5 h-3.5 text-amber-400" />
              <span>Ver Tabla Pública</span>
            </Link>
            <button
              type="button"
              onClick={() => window.print()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 text-xs font-black uppercase cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Imprimir / PDF</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Status & Toast banners */}
        {toastMsg && (
          <div className="no-print p-3.5 rounded-2xl bg-emerald-500/20 border border-emerald-400/60 text-emerald-200 text-sm font-bold">
            {toastMsg}
          </div>
        )}
        {errorMsg && (
          <div className="no-print p-3.5 rounded-2xl bg-red-500/20 border border-red-400/60 text-red-200 text-sm font-bold">
            {errorMsg}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="no-print flex flex-wrap gap-2 bg-slate-900/80 p-2 rounded-2xl border border-white/10">
          {(
            [
              { id: "STATS", label: "📊 Estadísticas y Jugadores", icon: Users },
              {
                id: "RESULTS",
                label: "🏈 Resultados Oficiales (Clave)",
                icon: Trophy,
              },
              {
                id: "SEEDS",
                label: "⚙️ Editar 14 Clasificados (Seeds)",
                icon: Settings,
              },
              { id: "REPORT", label: "🖨️ Reporte Oficial", icon: Printer },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer ${
                  activeTab === tab.id
                    ? "bg-amber-400 text-slate-950 shadow-lg"
                    : "text-slate-300 hover:bg-white/10"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ==================== TAB 1: STATS & PLAYERS ==================== */}
        {activeTab === "STATS" && (
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl bg-slate-900/90 border border-white/10 p-5">
                <div className="text-xs font-bold uppercase text-slate-400">
                  Total Brackets
                </div>
                <div className="text-3xl font-black text-white mt-1">
                  {dashboard.totalPlayers}
                </div>
              </div>
              <div className="rounded-2xl bg-slate-900/90 border border-white/10 p-5">
                <div className="text-xs font-bold uppercase text-slate-400">
                  Pagos Confirmados
                </div>
                <div className="text-3xl font-black text-emerald-400 mt-1">
                  {dashboard.paidCount}{" "}
                  <span className="text-sm text-slate-500">
                    / {dashboard.totalPlayers}
                  </span>
                </div>
              </div>
              <div className="rounded-2xl bg-slate-900/90 border border-white/10 p-5">
                <div className="text-xs font-bold uppercase text-slate-400">
                  Favorito al Título
                </div>
                <div className="text-lg font-black text-amber-300 mt-1 truncate">
                  {sortedChampions[0]
                    ? `${NFL_TEAMS[sortedChampions[0][0]]?.fullName} (${sortedChampions[0][1]})`
                    : "—"}
                </div>
              </div>
              <div className="rounded-2xl bg-slate-900/90 border border-white/10 p-5">
                <div className="text-xs font-bold uppercase text-slate-400">
                  Estado Inscripciones
                </div>
                <div className="mt-1.5 flex items-center justify-between">
                  <span
                    className={`text-sm font-black uppercase ${
                      draftSeeds.isLocked ? "text-red-400" : "text-emerald-400"
                    }`}
                  >
                    {draftSeeds.isLocked ? "🔒 Cerradas" : "🟢 Abiertas"}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const toggled = {
                        ...draftSeeds,
                        isLocked: !draftSeeds.isLocked,
                      };
                      setDraftSeeds(toggled);
                      callAdminAction(
                        { action: "updateSeeds", seeds: toggled },
                        toggled.isLocked
                          ? "🔒 Inscripciones bloqueadas."
                          : "🟢 Inscripciones abiertas."
                      );
                    }}
                    className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
                  >
                    Cambiar
                  </button>
                </div>
              </div>
            </div>

            {/* 3D Champions Bar Distribution */}
            <div className="rounded-3xl bg-slate-950/90 border border-white/15 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <h2 className="text-lg font-black uppercase text-amber-300">
                  🏆 Distribución 3D de Campeones Elegidos
                </h2>
                {allEmails && (
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(allEmails);
                      setCopiedEmails(true);
                      setTimeout(() => setCopiedEmails(false), 2500);
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-500/20 hover:bg-blue-500/30 border border-blue-400/40 text-blue-200 text-xs font-black uppercase cursor-pointer"
                  >
                    {copiedEmails ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Emails Copiados</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copiar Todos los Emails</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {sortedChampions.length === 0 ? (
                <p className="text-sm text-slate-400">
                  Todavía no hay predicciones registradas.
                </p>
              ) : (
                <div className="space-y-3.5">
                  {sortedChampions.map(([teamId, count], i) => {
                    const team = NFL_TEAMS[teamId];
                    const pct = Math.max((count / maxChampVotes) * 100, 8);
                    return (
                      <div key={teamId} className="flex items-center gap-3">
                        <Helmet3D teamId={teamId} facing="right" size="sm" />
                        <div className="flex-1 h-10 rounded-xl bg-slate-900 border border-white/10 relative overflow-hidden flex items-center">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{ duration: 0.8, delay: i * 0.06 }}
                            className="h-full rounded-r-xl flex items-center justify-end pr-3"
                            style={{
                              background: `linear-gradient(180deg, ${
                                team?.secondary || "#F59E0B"
                              }aa 0%, ${team?.primary || "#B45309"} 100%)`,
                              boxShadow:
                                "inset 0 2px 4px rgba(255,255,255,0.35), 4px 0 14px rgba(0,0,0,0.6)",
                            }}
                          >
                            <span className="font-black text-white text-sm drop-shadow">
                              {count}
                            </span>
                          </motion.div>
                          <span className="absolute left-3 text-xs font-black uppercase tracking-wider text-white drop-shadow-[0_2px_3px_rgba(0,0,0,0.95)]">
                            {team?.fullName || teamId}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Players Management Table */}
            <div className="rounded-3xl bg-slate-950/90 border border-white/15 overflow-hidden">
              <div className="p-5 border-b border-white/10 flex items-center justify-between">
                <h2 className="text-lg font-black uppercase text-white">
                  👥 Jugadores Registrados ({dashboard.players.length})
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-900/90 border-b border-white/10 text-[11px] font-black uppercase text-slate-300">
                      <th className="py-3 px-4">Jugador</th>
                      <th className="py-3 px-4">Contacto</th>
                      <th className="py-3 px-4">Campeón & Tie-Breakers</th>
                      <th className="py-3 px-3 text-center">Pts</th>
                      <th className="py-3 px-3 text-center">Pago</th>
                      <th className="py-3 px-4 text-right">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {dashboard.players.map((p) => (
                      <tr key={p.id} className="hover:bg-white/5">
                        <td className="py-3 px-4 font-bold text-white">
                          {p.name}
                          <div className="text-[10px] text-slate-500">
                            {new Date(p.createdAt).toLocaleString("es-PR")}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-300">
                          <div>{p.email}</div>
                          <div className="text-slate-400">{p.phone}</div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <Helmet3D teamId={p.champion} facing="right" size="sm" />
                            <div>
                              <div className="font-black text-xs uppercase">
                                {NFL_TEAMS[p.champion]?.fullName || p.champion}
                              </div>
                              <div className="text-[11px] text-slate-400">
                                {p.finalScore} • MVP: {p.sbMVP}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-center font-black text-amber-300 text-base">
                          {p.totalPoints}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <button
                            type="button"
                            onClick={() =>
                              callAdminAction({
                                action: "togglePaid",
                                playerId: p.id,
                                paid: !p.paid,
                              })
                            }
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-black uppercase cursor-pointer transition ${
                              p.paid
                                ? "bg-emerald-500/20 border border-emerald-400/50 text-emerald-300"
                                : "bg-amber-500/15 border border-amber-400/35 text-amber-200"
                            }`}
                          >
                            {p.paid ? "✓ Pagado" : "Pendiente"}
                          </button>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              if (
                                window.confirm(
                                  `¿Eliminar el bracket de "${p.name}"? Esta acción no se puede deshacer.`
                                )
                              ) {
                                callAdminAction(
                                  { action: "deletePlayer", playerId: p.id },
                                  `Bracket de ${p.name} eliminado.`
                                );
                              }
                            }}
                            className="p-2 rounded-xl bg-red-500/15 hover:bg-red-500/30 text-red-300 cursor-pointer"
                            aria-label={`Eliminar bracket de ${p.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 2: OFFICIAL RESULTS (LIVE MASTER KEY) ==================== */}
        {activeTab === "RESULTS" && (
          <div className="space-y-6">
            <div className="rounded-3xl bg-slate-950/90 border border-amber-400/40 p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-black uppercase text-amber-300">
                  🏈 Clave Oficial de Resultados • Ronda por Ronda
                </h2>
                <p className="text-xs text-slate-300 mt-0.5">
                  Toca los ganadores reales a medida que terminen los partidos. El Re-seeding divisional y los puntos (2-3-5-8) se calculan solos.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDraftOfficialPicks({});
                    setDraftOfficialAfcScore("");
                    setDraftOfficialNfcScore("");
                    setDraftOfficialMVP("");
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Limpiar Clave</span>
                </button>
                <button
                  type="button"
                  onClick={saveOfficialResults}
                  disabled={loading}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Guardar Resultados Oficiales</span>
                </button>
              </div>
            </div>

            {/* Visual Official Bracket Picker */}
            <div className="overflow-x-auto pb-2">
              <div className="grid grid-cols-1 lg:grid-cols-7 gap-4 min-w-[1380px]">
                <div className="space-y-3">
                  <div className="text-xs font-black uppercase text-red-400 text-center">
                    AFC Wild Card (2 pts)
                  </div>
                  {resolvedOfficial.AFC.wildCard.map((m) => (
                    <MatchupCard3D
                      key={m.id}
                      match={m}
                      side="AFC"
                      onSelectWinner={handleOfficialWinnerPick}
                    />
                  ))}
                </div>

                <div className="space-y-4 flex flex-col justify-around">
                  <div className="text-xs font-black uppercase text-red-400 text-center">
                    AFC Divisional (3 pts)
                  </div>
                  {resolvedOfficial.AFC.divisional.map((m) => (
                    <MatchupCard3D
                      key={m.id}
                      match={m}
                      side="AFC"
                      onSelectWinner={handleOfficialWinnerPick}
                    />
                  ))}
                </div>

                <div className="flex flex-col justify-center space-y-3">
                  <div className="text-xs font-black uppercase text-red-400 text-center">
                    Final AFC (5 pts)
                  </div>
                  <MatchupCard3D
                    match={resolvedOfficial.AFC.conferenceFinal}
                    side="AFC"
                    onSelectWinner={handleOfficialWinnerPick}
                  />
                </div>

                <div className="flex flex-col justify-center space-y-4">
                  <div className="text-xs font-black uppercase text-amber-300 text-center">
                    Super Bowl LXI (8 pts)
                  </div>
                  <MatchupCard3D
                    match={resolvedOfficial.superBowl}
                    side="CENTER"
                    onSelectWinner={handleOfficialWinnerPick}
                  />

                  {/* Official Tie-Breakers */}
                  <div className="rounded-2xl bg-slate-900/90 border border-amber-400/40 p-3.5 space-y-3">
                    <div className="text-[11px] font-black uppercase text-amber-300 text-center">
                      Tie-Breakers Oficiales Super Bowl
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label
                          htmlFor="off-afc-score"
                          className="block text-[10px] font-bold uppercase text-red-300 mb-1"
                        >
                          Pts AFC
                        </label>
                        <input
                          id="off-afc-score"
                          type="text"
                          inputMode="numeric"
                          value={draftOfficialAfcScore}
                          onChange={(e) =>
                            setDraftOfficialAfcScore(
                              e.target.value.replace(/[^0-9]/g, "").slice(0, 2)
                            )
                          }
                          placeholder="Ej. 28"
                          className="w-full rounded-xl bg-black/70 border border-white/20 px-3 py-2 text-center font-black text-amber-300"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="off-nfc-score"
                          className="block text-[10px] font-bold uppercase text-blue-300 mb-1"
                        >
                          Pts NFC
                        </label>
                        <input
                          id="off-nfc-score"
                          type="text"
                          inputMode="numeric"
                          value={draftOfficialNfcScore}
                          onChange={(e) =>
                            setDraftOfficialNfcScore(
                              e.target.value.replace(/[^0-9]/g, "").slice(0, 2)
                            )
                          }
                          placeholder="Ej. 24"
                          className="w-full rounded-xl bg-black/70 border border-white/20 px-3 py-2 text-center font-black text-amber-300"
                        />
                      </div>
                    </div>
                    <div>
                      <label
                        htmlFor="off-mvp"
                        className="block text-[10px] font-bold uppercase text-slate-300 mb-1"
                      >
                        MVP Oficial Super Bowl
                      </label>
                      <input
                        id="off-mvp"
                        type="text"
                        value={draftOfficialMVP}
                        onChange={(e) => setDraftOfficialMVP(e.target.value)}
                        placeholder="Nombre del MVP..."
                        className="w-full rounded-xl bg-black/70 border border-white/20 px-3 py-2 text-xs text-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-col justify-center space-y-3">
                  <div className="text-xs font-black uppercase text-blue-400 text-center">
                    Final NFC (5 pts)
                  </div>
                  <MatchupCard3D
                    match={resolvedOfficial.NFC.conferenceFinal}
                    side="NFC"
                    onSelectWinner={handleOfficialWinnerPick}
                  />
                </div>

                <div className="space-y-4 flex flex-col justify-around">
                  <div className="text-xs font-black uppercase text-blue-400 text-center">
                    NFC Divisional (3 pts)
                  </div>
                  {resolvedOfficial.NFC.divisional.map((m) => (
                    <MatchupCard3D
                      key={m.id}
                      match={m}
                      side="NFC"
                      onSelectWinner={handleOfficialWinnerPick}
                    />
                  ))}
                </div>

                <div className="space-y-3">
                  <div className="text-xs font-black uppercase text-blue-400 text-center">
                    NFC Wild Card (2 pts)
                  </div>
                  {resolvedOfficial.NFC.wildCard.map((m) => (
                    <MatchupCard3D
                      key={m.id}
                      match={m}
                      side="NFC"
                      onSelectWinner={handleOfficialWinnerPick}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 3: EDIT 14 PLAYOFF SEEDS ==================== */}
        {activeTab === "SEEDS" && (
          <div className="space-y-6">
            <div className="rounded-3xl bg-slate-950/90 border border-white/15 p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                  <h2 className="text-lg font-black uppercase text-amber-300">
                    ⚙️ Configurar los 14 Equipos Clasificados (Enero 2027)
                  </h2>
                  <p className="text-xs text-slate-400">
                    Arranca con la proyección del 21 de diciembre y actualiza los seeds definitivos (#1 al #7) al cerrar la Semana 18.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDraftSeeds(DEFAULT_PLAYOFF_SEEDS)}
                    className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold cursor-pointer"
                  >
                    Restaurar Proyección 21 Dic
                  </button>
                  <button
                    type="button"
                    onClick={saveSeedsConfig}
                    disabled={loading}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Guardar 14 Clasificados</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="seeds-subtitle"
                    className="block text-xs font-black uppercase text-slate-300 mb-1.5"
                  >
                    Subtítulo bajo el Encabezado Principal
                  </label>
                  <input
                    id="seeds-subtitle"
                    type="text"
                    value={draftSeeds.subtitle}
                    onChange={(e) =>
                      setDraftSeeds({ ...draftSeeds, subtitle: e.target.value })
                    }
                    className="w-full rounded-xl bg-black/70 border border-white/20 px-4 py-2.5 text-sm text-white"
                  />
                </div>

                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={() =>
                      setDraftSeeds({
                        ...draftSeeds,
                        isLocked: !draftSeeds.isLocked,
                      })
                    }
                    className={`w-full py-2.5 px-4 rounded-xl border font-black text-xs uppercase flex items-center justify-center gap-2 cursor-pointer ${
                      draftSeeds.isLocked
                        ? "bg-red-500/20 border-red-400 text-red-200"
                        : "bg-emerald-500/20 border-emerald-400 text-emerald-200"
                    }`}
                  >
                    {draftSeeds.isLocked ? (
                      <>
                        <Lock className="w-4 h-4" />
                        <span>Inscripciones Bloqueadas (Click para Abrir)</span>
                      </>
                    ) : (
                      <>
                        <Unlock className="w-4 h-4" />
                        <span>Inscripciones Abiertas (Click para Bloquear)</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* AFC & NFC 1-7 Selectors */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                {/* AFC */}
                <div className="rounded-2xl border border-red-500/35 bg-red-950/20 p-4 space-y-3">
                  <h3 className="text-base font-black uppercase text-red-400">
                    🔴 Clasificados AFC (#1 tiene BYE)
                  </h3>
                  {([1, 2, 3, 4, 5, 6, 7] as const).map((seedNum) => {
                    const selectedId = draftSeeds.AFC[seedNum];
                    return (
                      <div
                        key={`afc-${seedNum}`}
                        className="flex items-center gap-3 bg-slate-950/80 p-2.5 rounded-xl border border-white/10"
                      >
                        <span className="w-14 text-xs font-black text-amber-300">
                          #{seedNum} {seedNum === 1 ? "BYE" : ""}
                        </span>
                        <Helmet3D teamId={selectedId} facing="right" size="sm" />
                        <select
                          aria-label={`AFC Seed ${seedNum}`}
                          value={selectedId}
                          onChange={(e) =>
                            setDraftSeeds({
                              ...draftSeeds,
                              AFC: {
                                ...draftSeeds.AFC,
                                [seedNum]: e.target.value,
                              },
                            })
                          }
                          className="flex-1 rounded-lg bg-slate-900 border border-white/15 px-3 py-2 text-sm font-bold text-white"
                        >
                          {afcAllTeams.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.fullName} ({t.abbr})
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  })}
                </div>

                {/* NFC */}
                <div className="rounded-2xl border border-blue-500/35 bg-blue-950/20 p-4 space-y-3">
                  <h3 className="text-base font-black uppercase text-blue-400">
                    🔵 Clasificados NFC (#1 tiene BYE)
                  </h3>
                  {([1, 2, 3, 4, 5, 6, 7] as const).map((seedNum) => {
                    const selectedId = draftSeeds.NFC[seedNum];
                    return (
                      <div
                        key={`nfc-${seedNum}`}
                        className="flex items-center gap-3 bg-slate-950/80 p-2.5 rounded-xl border border-white/10"
                      >
                        <span className="w-14 text-xs font-black text-amber-300">
                          #{seedNum} {seedNum === 1 ? "BYE" : ""}
                        </span>
                        <Helmet3D teamId={selectedId} facing="left" size="sm" />
                        <select
                          aria-label={`NFC Seed ${seedNum}`}
                          value={selectedId}
                          onChange={(e) =>
                            setDraftSeeds({
                              ...draftSeeds,
                              NFC: {
                                ...draftSeeds.NFC,
                                [seedNum]: e.target.value,
                              },
                            })
                          }
                          className="flex-1 rounded-lg bg-slate-900 border border-white/15 px-3 py-2 text-sm font-bold text-white"
                        >
                          {nfcAllTeams.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.fullName} ({t.abbr})
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 4: PRINTABLE OFFICIAL REPORT ==================== */}
        {activeTab === "REPORT" && (
          <div className="rounded-3xl bg-white text-slate-950 p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between border-b-2 border-slate-900 pb-4 mb-5">
              <div>
                <h2 className="text-2xl font-black uppercase">
                  Reporte Oficial • Perez Playoff NFL App (Super Bowl LXI)
                </h2>
                <p className="text-xs text-slate-600 font-semibold">
                  Generado el {new Date().toLocaleString("es-PR")} • Total Participantes:{" "}
                  {dashboard.players.length}
                </p>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="no-print px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-black uppercase cursor-pointer"
              >
                🖨️ Imprimir / Guardar PDF
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b-2 border-slate-800 uppercase font-black">
                    <th className="py-2 px-2">#</th>
                    <th className="py-2 px-2">Jugador</th>
                    <th className="py-2 px-2">Teléfono</th>
                    <th className="py-2 px-2">Campeón AFC</th>
                    <th className="py-2 px-2">Campeón NFC</th>
                    <th className="py-2 px-2">Campeón SB LXI</th>
                    <th className="py-2 px-2">Marcador SB</th>
                    <th className="py-2 px-2">MVP</th>
                    <th className="py-2 px-2 text-center">Pago</th>
                    <th className="py-2 px-2 text-right">Puntos</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-300">
                  {[...dashboard.players]
                    .sort((a, b) => b.totalPoints - a.totalPoints)
                    .map((p, i) => (
                      <tr key={p.id}>
                        <td className="py-2 px-2 font-black">{i + 1}</td>
                        <td className="py-2 px-2 font-bold">{p.name}</td>
                        <td className="py-2 px-2">{p.phone}</td>
                        <td className="py-2 px-2">
                          {NFL_TEAMS[p.afcTeamId]?.name || p.afcTeamId}
                        </td>
                        <td className="py-2 px-2">
                          {NFL_TEAMS[p.nfcTeamId]?.name || p.nfcTeamId}
                        </td>
                        <td className="py-2 px-2 font-black">
                          {NFL_TEAMS[p.champion]?.fullName || p.champion}
                        </td>
                        <td className="py-2 px-2 font-semibold">{p.finalScore}</td>
                        <td className="py-2 px-2">{p.sbMVP}</td>
                        <td className="py-2 px-2 text-center">
                          {p.paid ? "Sí" : "No"}
                        </td>
                        <td className="py-2 px-2 text-right font-black">
                          {p.totalPoints}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
