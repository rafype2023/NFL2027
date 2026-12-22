"use client";

import React, { useEffect, useRef } from "react";
import { X, Film } from "lucide-react";

interface PromoVideoDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PromoVideoDialog({
  isOpen,
  onClose,
}: PromoVideoDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
      videoRef.current?.play().catch(() => {
        // User can tap play if browser blocks unmuted autoplay
      });
    } else if (!isOpen && dialog.open) {
      videoRef.current?.pause();
      dialog.close();
    }
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="promo-dialog-title"
      onClose={() => {
        videoRef.current?.pause();
        onClose();
      }}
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
      className="m-auto w-[94vw] max-w-3xl rounded-3xl bg-slate-950/95 border border-amber-400/40 text-white p-0 shadow-[0_0_80px_rgba(245,158,11,0.35)] backdrop:bg-black/80 backdrop:backdrop-blur-md"
    >
      <div className="p-4 md:p-6">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-400/30">
              <Film className="w-5 h-5" />
            </span>
            <div>
              <h1
                id="promo-dialog-title"
                className="text-lg md:text-xl font-black tracking-wide uppercase text-amber-300"
              >
                Perez Playoff NFL App — Promo Oficial 2027
              </h1>
              <p className="text-xs text-slate-400">
                Road to Super Bowl LXI • ¡Escoge tus ganadores y llévate la gloria!
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            autoFocus
            className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
            aria-label="Cerrar video promocional"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 rounded-2xl overflow-hidden border border-white/15 bg-black shadow-2xl aspect-video">
          <video
            ref={videoRef}
            src="/media/nflapp.mp4"
            controls
            playsInline
            preload="metadata"
            className="w-full h-full object-contain"
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-amber-200/80 font-semibold">
            🏈 &ldquo;Who&apos;s taking it all in 2027? ¡WEEEPAAA!&rdquo;
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl font-black text-sm uppercase tracking-wider bg-gradient-to-r from-amber-400 to-amber-600 text-slate-950 hover:brightness-110 transition shadow-lg cursor-pointer"
          >
            ¡Ir al Bracket Ahora!
          </button>
        </div>
      </div>
    </dialog>
  );
}
