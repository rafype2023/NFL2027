"use client";

import React, { useEffect, useRef } from "react";
import { Download, Sparkles, X } from "lucide-react";

interface PointsSystemDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PointsSystemDialog({
  isOpen,
  onClose,
}: PointsSystemDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="points-dialog-title"
      onClose={onClose}
      onClick={(e) => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        const r = dialog.getBoundingClientRect();
        if (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        ) {
          onClose();
        }
      }}
      className="m-auto w-[95vw] max-w-5xl rounded-3xl bg-slate-950/95 border border-amber-400/40 text-white p-0 shadow-[0_0_90px_rgba(245,158,11,0.35)] backdrop:bg-black/85 backdrop:backdrop-blur-md"
    >
      <div className="p-4 sm:p-6">
        <div className="flex items-center justify-between gap-4 pb-3.5 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-400/30">
              <Sparkles className="w-5 h-5" />
            </span>
            <div>
              <h1
                id="points-dialog-title"
                className="text-base sm:text-xl font-black uppercase tracking-wider text-amber-300"
              >
                Sistema de Puntuación y Reglas • Playoffs NFL 2026-2027
              </h1>
              <p className="text-xs text-slate-400">
                Wild Card 2 pts • Divisional 3 pts • Finales AFC/NFC 5 pts • Super Bowl LXI 8 pts (Máx 42 pts)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="/media/points-nfl-2027.jpg"
              download="Sistema_Puntos_NFL_2027.jpg"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-slate-200 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Descargar</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              autoFocus
              className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
              aria-label="Cerrar sistema de puntuación"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="mt-4 rounded-2xl overflow-hidden border border-amber-400/30 bg-black shadow-2xl">
          <img
            src="/media/points-nfl-2027.jpg"
            alt="Infografía del Sistema de Puntuación Playoffs NFL 2026-2027"
            className="w-full h-auto max-h-[76vh] object-contain mx-auto"
          />
        </div>
      </div>
    </dialog>
  );
}
