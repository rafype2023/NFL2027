"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, Loader2, ShieldAlert, Trophy, X } from "lucide-react";
import { NFL_TEAMS } from "@/lib/nflTeams";
import { BracketPicks, ResolvedBracket } from "@/lib/nflEngine";
import Helmet3D from "./Helmet3D";

export interface SubmissionPayload {
  name: string;
  email: string;
  phone: string;
  afcScore: number;
  nfcScore: number;
  sbMVP: string;
}

interface SubmissionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  resolved: ResolvedBracket;
  picks: BracketPicks;
  onSubmitSuccess: (saved: {
    id: string;
    name: string;
    champion: string;
    finalScore: string;
    sbMVP: string;
  }) => void;
}

export default function SubmissionDialog({
  isOpen,
  onClose,
  resolved,
  picks,
  onSubmitSuccess,
}: SubmissionDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [afcScore, setAfcScore] = useState("27");
  const [nfcScore, setNfcScore] = useState("24");
  const [sbMVP, setSbMVP] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const afcTeamId = resolved.superBowl.topTeam?.teamId || "";
  const nfcTeamId = resolved.superBowl.bottomTeam?.teamId || "";
  const championId = resolved.superBowl.winnerId || "";

  const afcTeam = afcTeamId ? NFL_TEAMS[afcTeamId] : null;
  const nfcTeam = nfcTeamId ? NFL_TEAMS[nfcTeamId] : null;
  const champTeam = championId ? NFL_TEAMS[championId] : null;

  // Smart default score adjustment so the chosen Super Bowl champion leads by default
  useEffect(() => {
    if (!championId) return;
    const a = parseInt(afcScore, 10) || 0;
    const n = parseInt(nfcScore, 10) || 0;
    if (championId === afcTeamId && a <= n) {
      setAfcScore("28");
      setNfcScore("24");
    } else if (championId === nfcTeamId && n <= a) {
      setAfcScore("23");
      setNfcScore("27");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [championId, afcTeamId, nfcTeamId]);

  const suggestedMVPs = useMemo(() => {
    const list: string[] = [];
    if (champTeam) list.push(...champTeam.mvpCandidates);
    const other = championId === afcTeamId ? nfcTeam : afcTeam;
    if (other) list.push(...other.mvpCandidates.slice(0, 2));
    return Array.from(new Set(list));
  }, [champTeam, championId, afcTeamId, afcTeam, nfcTeam]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      setErrorMsg("");
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg("");

    if (!resolved.isComplete || !championId) {
      setErrorMsg("Completa primero los 13 juegos del bracket antes de enviar.");
      return;
    }

    const afcNum = parseInt(afcScore, 10);
    const nfcNum = parseInt(nfcScore, 10);

    if (
      Number.isNaN(afcNum) ||
      Number.isNaN(nfcNum) ||
      afcNum < 0 ||
      nfcNum < 0 ||
      afcNum > 99 ||
      nfcNum > 99
    ) {
      setErrorMsg("Ingresa un marcador válido entre 0 y 99 para ambos equipos.");
      return;
    }

    if (afcNum === nfcNum) {
      setErrorMsg("En el Super Bowl no hay empates. Ajusta el marcador final.");
      return;
    }

    if (championId === afcTeamId && afcNum < nfcNum) {
      setErrorMsg(
        `Escogiste a ${afcTeam?.fullName} como campeón; su marcador debe ser mayor al de ${nfcTeam?.name}.`
      );
      return;
    }

    if (championId === nfcTeamId && nfcNum < afcNum) {
      setErrorMsg(
        `Escogiste a ${nfcTeam?.fullName} como campeón; su marcador debe ser mayor al de ${afcTeam?.name}.`
      );
      return;
    }

    if (!sbMVP.trim()) {
      setErrorMsg("Ingresa o selecciona tu predicción para el MVP del Super Bowl LXI.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/predictions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          picks,
          afcTeamId,
          nfcTeamId,
          afcScore: afcNum,
          nfcScore: nfcNum,
          sbMVP: sbMVP.trim(),
          champion: championId,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "No se pudo guardar tu predicción.");
      }

      // Optional client-side EmailJS confirmation if configured
      try {
        const { sendConfirmationEmail } = await import("@/lib/emailClient");
        await sendConfirmationEmail({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          championName: champTeam?.fullName || championId,
          finalScore: `${afcTeam?.abbr} ${afcNum} - ${nfcTeam?.abbr} ${nfcNum}`,
          sbMVP: sbMVP.trim(),
          picks,
        });
      } catch {
        // Non-blocking if EmailJS template isn't active
      }

      onSubmitSuccess({
        id: data.id,
        name: name.trim(),
        champion: championId,
        finalScore: `${afcTeam?.name} ${afcNum} - ${nfcTeam?.name} ${nfcNum}`,
        sbMVP: sbMVP.trim(),
      });
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Error inesperado al guardar."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="submit-dialog-title"
      onClose={onClose}
      className="m-auto w-[95vw] max-w-2xl rounded-3xl bg-slate-950 border border-amber-400/40 text-white p-0 shadow-[0_0_90px_rgba(245,158,11,0.3)] backdrop:bg-black/85 backdrop:backdrop-blur-md"
    >
      <div className="p-5 md:p-7 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 shadow-lg">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <h1
                id="submit-dialog-title"
                className="text-xl md:text-2xl font-black uppercase tracking-wide text-amber-300"
              >
                Registrar Bracket Oficial • Super Bowl LXI
              </h1>
              <p className="text-xs md:text-sm text-slate-400">
                Completa tus datos y los Tie-Breakers (Marcador Final y MVP) para guardar en la nube.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
            aria-label="Cerrar ventana de registro"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} method="POST" className="mt-5 space-y-6">
          {/* TIE-BREAKER 1: SUPER BOWL FINAL SCORE */}
          <fieldset className="rounded-2xl border border-amber-400/30 bg-gradient-to-b from-amber-500/10 to-slate-900/80 p-4 md:p-5">
            <legend className="px-2.5 text-xs font-black uppercase tracking-widest text-amber-300">
              Tie-Breaker #1 • Marcador Final Super Bowl LXI
            </legend>

            <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-4 mt-1">
              {/* AFC Finalist Score */}
              <div
                className={`flex flex-col items-center p-3 rounded-2xl border ${
                  championId === afcTeamId
                    ? "border-amber-400 bg-amber-500/15 shadow-[0_0_20px_rgba(251,191,36,0.2)]"
                    : "border-white/10 bg-slate-900/70"
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Helmet3D teamId={afcTeamId} facing="right" size="sm" />
                  <div>
                    <span className="text-[10px] font-black uppercase text-red-400 block">
                      Campeón AFC {championId === afcTeamId ? "🏆" : ""}
                    </span>
                    <label
                      htmlFor="afc-score-input"
                      className="text-sm font-black uppercase text-white"
                    >
                      {afcTeam?.name || "AFC"}
                    </label>
                  </div>
                </div>
                <input
                  id="afc-score-input"
                  name="afcScore"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]{1,2}"
                  required
                  value={afcScore}
                  onChange={(e) =>
                    setAfcScore(e.target.value.replace(/[^0-9]/g, "").slice(0, 2))
                  }
                  className="w-24 text-center text-3xl font-black rounded-xl bg-black/70 border border-white/20 py-2 text-amber-300 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/40"
                />
              </div>

              <div className="text-center font-black text-slate-400 text-lg">
                VS
              </div>

              {/* NFC Finalist Score */}
              <div
                className={`flex flex-col items-center p-3 rounded-2xl border ${
                  championId === nfcTeamId
                    ? "border-amber-400 bg-amber-500/15 shadow-[0_0_20px_rgba(251,191,36,0.2)]"
                    : "border-white/10 bg-slate-900/70"
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <div>
                    <span className="text-[10px] font-black uppercase text-blue-400 block text-right">
                      {championId === nfcTeamId ? "🏆 " : ""}Campeón NFC
                    </span>
                    <label
                      htmlFor="nfc-score-input"
                      className="text-sm font-black uppercase text-white block text-right"
                    >
                      {nfcTeam?.name || "NFC"}
                    </label>
                  </div>
                  <Helmet3D teamId={nfcTeamId} facing="left" size="sm" />
                </div>
                <input
                  id="nfc-score-input"
                  name="nfcScore"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]{1,2}"
                  required
                  value={nfcScore}
                  onChange={(e) =>
                    setNfcScore(e.target.value.replace(/[^0-9]/g, "").slice(0, 2))
                  }
                  className="w-24 text-center text-3xl font-black rounded-xl bg-black/70 border border-white/20 py-2 text-amber-300 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/40"
                />
              </div>
            </div>
          </fieldset>

          {/* TIE-BREAKER 2: SUPER BOWL MVP */}
          <div className="rounded-2xl border border-white/15 bg-slate-900/60 p-4">
            <label
              htmlFor="sb-mvp-input"
              className="block text-xs font-black uppercase tracking-widest text-amber-300 mb-1"
            >
              Tie-Breaker #2 • MVP del Super Bowl LXI *
            </label>
            <span id="mvp-hint" className="block text-xs text-slate-400 mb-2">
              Escribe el nombre del jugador o toca una sugerencia rápida de tus finalistas:
            </span>

            {suggestedMVPs.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-2.5">
                {suggestedMVPs.map((player) => (
                  <button
                    key={player}
                    type="button"
                    onClick={() => setSbMVP(player)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition cursor-pointer ${
                      sbMVP === player
                        ? "bg-amber-400 text-slate-950 border-amber-300"
                        : "bg-white/5 hover:bg-white/15 text-slate-200 border-white/10"
                    }`}
                  >
                    {player}
                  </button>
                ))}
              </div>
            )}

            <input
              id="sb-mvp-input"
              name="sbMVP"
              type="text"
              required
              minLength={2}
              maxLength={70}
              aria-describedby="mvp-hint"
              value={sbMVP}
              onChange={(e) => setSbMVP(e.target.value)}
              placeholder="Ej. Josh Allen, Brock Purdy, Patrick Mahomes..."
              className="mwg-input w-full rounded-xl bg-black/70 border border-white/20 px-4 py-3 text-base text-white focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/40"
            />
          </div>

          {/* PLAYER CONTACT DETAILS */}
          <fieldset className="rounded-2xl border border-white/15 bg-slate-900/60 p-4 space-y-4">
            <legend className="px-2 text-xs font-black uppercase tracking-widest text-slate-300">
              Datos del Jugador
            </legend>

            <div>
              <label
                htmlFor="player-name"
                className="block text-sm font-bold text-slate-200 mb-1"
              >
                Nombre y Apellido (o Apodo en el Pool) *
              </label>
              <input
                id="player-name"
                name="name"
                type="text"
                required
                minLength={2}
                maxLength={80}
                autoComplete="name"
                enterKeyHint="next"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Rafael Pérez"
                className="mwg-input w-full rounded-xl bg-black/70 border border-white/20 px-4 py-3 text-base text-white focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/40"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="player-email"
                  className="block text-sm font-bold text-slate-200 mb-1"
                >
                  Correo Electrónico *
                </label>
                <span className="block text-[11px] text-slate-400 mb-1">
                  Formato: nombre@correo.com
                </span>
                <input
                  id="player-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="next"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jugador@correo.com"
                  className="mwg-input w-full rounded-xl bg-black/70 border border-white/20 px-4 py-3 text-base text-white focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/40"
                />
                <p className="mwg-error hidden text-xs text-red-400 mt-1">
                  ❌ Ingresa un correo válido (ej. jugador@correo.com).
                </p>
              </div>

              <div>
                <label
                  htmlFor="player-phone"
                  className="block text-sm font-bold text-slate-200 mb-1"
                >
                  Teléfono / WhatsApp *
                </label>
                <span className="block text-[11px] text-slate-400 mb-1">
                  Ej. 787-555-1234
                </span>
                <input
                  id="player-phone"
                  name="phone"
                  type="tel"
                  required
                  minLength={7}
                  maxLength={25}
                  autoComplete="tel"
                  inputMode="tel"
                  enterKeyHint="done"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="787-555-1234"
                  className="mwg-input w-full rounded-xl bg-black/70 border border-white/20 px-4 py-3 text-base text-white focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/40"
                />
                <p className="mwg-error hidden text-xs text-red-400 mt-1">
                  ❌ Ingresa un número de teléfono válido.
                </p>
              </div>
            </div>
          </fieldset>

          {errorMsg && (
            <div
              role="alert"
              className="flex items-center gap-2.5 p-3.5 rounded-xl bg-red-500/15 border border-red-400/50 text-red-200 text-sm font-semibold"
            >
              <ShieldAlert className="w-5 h-5 text-red-400 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-3 rounded-xl font-bold text-sm bg-white/10 hover:bg-white/15 text-slate-200 transition cursor-pointer"
            >
              Revisar mi Bracket
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl font-black text-sm uppercase tracking-wider bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-slate-950 shadow-[0_0_30px_rgba(251,191,36,0.45)] hover:brightness-110 disabled:opacity-60 transition cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Guardando en la Nube...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-5 h-5" />
                  Confirmar y Guardar Predicción
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
}
