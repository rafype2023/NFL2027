"use client";

import React, { useId } from "react";
import { motion } from "framer-motion";
import { NFL_TEAMS } from "@/lib/nflTeams";

interface LombardiTrophy3DProps {
  championId?: string | null;
  className?: string;
}

export default function LombardiTrophy3D({
  championId,
  className = "",
}: LombardiTrophy3DProps) {
  const uid = useId().replace(/:/g, "");
  const champ = championId ? NFL_TEAMS[championId] : null;
  const glowColor = champ ? champ.primary : "#F59E0B";

  return (
    <motion.div
      animate={{ y: [0, -7, 0] }}
      transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
      className={`relative flex flex-col items-center justify-center select-none ${className}`}
    >
      {/* Dynamic 3D Stadium Backlight Aura */}
      <div
        className="absolute inset-0 rounded-full blur-3xl opacity-55 pointer-events-none transition-colors duration-700"
        style={{
          background: `radial-gradient(circle, ${glowColor} 0%, rgba(251,191,36,0.28) 45%, transparent 75%)`,
        }}
      />

      <svg
        viewBox="0 0 220 320"
        className="w-40 h-56 md:w-48 md:h-68 relative z-10 drop-shadow-[0_18px_28px_rgba(0,0,0,0.85)]"
        aria-label="Trofeo Vince Lombardi Super Bowl LXI"
      >
        <defs>
          {/* Chrome Silver Ball Reflection */}
          <radialGradient id={`ball-${uid}`} cx="36%" cy="30%" r="68%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="20%" stopColor="#F8FAFC" />
            <stop offset="48%" stopColor="#CBD5E1" />
            <stop offset="76%" stopColor="#475569" />
            <stop offset="92%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#94A3B8" />
          </radialGradient>

          {/* Chrome Pedestal Column */}
          <linearGradient id={`col-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="18%" stopColor="#94A3B8" />
            <stop offset="38%" stopColor="#FFFFFF" />
            <stop offset="54%" stopColor="#E2E8F0" />
            <stop offset="74%" stopColor="#475569" />
            <stop offset="90%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#1E293B" />
          </linearGradient>

          {/* Gold Rim Accent */}
          <linearGradient id={`gold-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="45%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#78350F" />
          </linearGradient>
        </defs>

        {/* Ground Turf Shadow */}
        <ellipse cx="110" cy="304" rx="74" ry="11" fill="rgba(0,0,0,0.65)" />

        {/* Base Pedestal Disks */}
        <ellipse
          cx="110"
          cy="292"
          rx="62"
          ry="13"
          fill={`url(#col-${uid})`}
          stroke={`url(#gold-${uid})`}
          strokeWidth="1.5"
        />
        <path
          d="M 48 278 L 48 292 A 62 13 0 0 0 172 292 L 172 278 Z"
          fill={`url(#col-${uid})`}
        />
        <ellipse
          cx="110"
          cy="278"
          rx="62"
          ry="12"
          fill="#E2E8F0"
          stroke="#94A3B8"
          strokeWidth="1"
        />

        {/* Upper Base Step */}
        <path
          d="M 62 266 L 62 277 A 48 9 0 0 0 158 277 L 158 266 Z"
          fill={`url(#col-${uid})`}
        />
        <ellipse cx="110" cy="266" rx="48" ry="9" fill="#F8FAFC" />

        {/* 3-Sided Concave Silver Tower */}
        <path
          d="M 96 106 L 74 268 Q 110 278 146 268 L 124 106 Z"
          fill={`url(#col-${uid})`}
          stroke="rgba(255,255,255,0.55)"
          strokeWidth="1"
        />
        {/* Center spine specular line */}
        <line
          x1="110"
          y1="112"
          x2="110"
          y2="273"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          opacity="0.75"
        />

        {/* Official-Style NFL Shield Plaque on Column */}
        <g transform="translate(92, 168)">
          <path
            d="M 18 0 L 36 6 L 36 25 C 36 36, 18 44, 18 44 C 18 44, 0 36, 0 25 L 0 6 Z"
            fill="#0F172A"
            stroke="#F8FAFC"
            strokeWidth="2"
          />
          <path
            d="M 18 3 L 33 8 L 33 17 L 3 17 L 3 8 Z"
            fill="#1E3A8A"
          />
          <text
            x="18"
            y="32"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="11"
            fontWeight="900"
            letterSpacing="0.5"
          >
            NFL
          </text>
          <circle cx="18" cy="10" r="2.2" fill="#F8FAFC" />
        </g>

        {/* Tilted 3D Sterling Silver Football at Crown */}
        <g transform="translate(112, 68) rotate(-32)">
          <ellipse
            cx="0"
            cy="0"
            rx="62"
            ry="37"
            fill={`url(#ball-${uid})`}
            stroke="#FFFFFF"
            strokeWidth="1.4"
          />
          {/* Football seam curve */}
          <path
            d="M -58 0 Q 0 -20 58 0"
            fill="none"
            stroke="rgba(30,41,59,0.6)"
            strokeWidth="1.6"
          />
          <path
            d="M -58 0 Q 0 22 58 0"
            fill="none"
            stroke="rgba(255,255,255,0.65)"
            strokeWidth="1.2"
          />
          {/* Silver Laces */}
          <line
            x1="-22"
            y1="-9"
            x2="22"
            y2="-9"
            stroke="#F8FAFC"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          {[-16, -8, 0, 8, 16].map((lx) => (
            <line
              key={lx}
              x1={lx}
              y1="-14"
              x2={lx}
              y2="-4"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          ))}
          {/* Bright stadium highlight */}
          <ellipse
            cx="-14"
            cy="-16"
            rx="26"
            ry="8"
            fill="rgba(255,255,255,0.55)"
          />
        </g>
      </svg>
    </motion.div>
  );
}
