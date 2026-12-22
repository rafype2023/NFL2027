"use client";

import React, { useId } from "react";
import { NFL_TEAMS } from "@/lib/nflTeams";

interface Helmet3DProps {
  teamId?: string | null;
  facing?: "left" | "right";
  size?: "sm" | "md" | "lg" | "xl";
  isSelected?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: "w-10 h-10",
  md: "w-13 h-13",
  lg: "w-16 h-16",
  xl: "w-24 h-24",
};

export default function Helmet3D({
  teamId,
  facing = "right",
  size = "md",
  isSelected = false,
  className = "",
}: Helmet3DProps) {
  const uid = useId().replace(/:/g, "");
  const team = teamId ? NFL_TEAMS[teamId] : null;

  const shellBase = team ? team.helmetShell : "#94A3B8";
  const shellHi = team ? team.helmetHighlight : "#F1F5F9";
  const stripe = team ? team.stripeColor : "#64748B";
  const maskColor = team ? team.facemask : "#CBD5E1";

  // Native SVG drawn facing RIGHT; flip horizontally when facing LEFT (NFC side!)
  const flipTransform = facing === "left" ? "scaleX(-1)" : "none";

  return (
    <div
      className={`relative select-none flex-shrink-0 transition-transform duration-300 ${SIZE_MAP[size]} ${
        isSelected ? "scale-110" : ""
      } ${className}`}
      style={{
        filter: isSelected
          ? `drop-shadow(0 0 12px ${team?.primary || "#FBBF24"}) drop-shadow(0 6px 10px rgba(0,0,0,0.75))`
          : "drop-shadow(0 6px 10px rgba(0,0,0,0.75))",
      }}
    >
      <svg
        viewBox="0 0 120 110"
        className="w-full h-full overflow-visible"
        style={{ transform: flipTransform }}
        aria-hidden="true"
      >
        <defs>
          {/* 3D Metallic Dome Gradient */}
          <radialGradient id={`dome-${uid}`} cx="38%" cy="26%" r="68%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
            <stop offset="18%" stopColor={shellHi} stopOpacity="1" />
            <stop offset="68%" stopColor={shellBase} stopOpacity="1" />
            <stop offset="100%" stopColor="#05080F" stopOpacity="0.95" />
          </radialGradient>

          {/* Top Gloss Specular Reflection */}
          <linearGradient id={`gloss-${uid}`} x1="0%" y1="0%" x2="20%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.72" />
            <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          {/* 3D Facemask Chrome/Paint Gradient */}
          <linearGradient id={`mask-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
            <stop offset="35%" stopColor={maskColor} stopOpacity="1" />
            <stop offset="100%" stopColor="#090D16" stopOpacity="1" />
          </linearGradient>

          <clipPath id={`shell-clip-${uid}`}>
            <path d="M 18 60 C 12 24, 42 7, 74 12 C 98 16, 108 35, 105 52 L 82 54 C 76 55, 74 63, 77 72 L 84 85 C 68 92, 46 92, 30 85 C 21 80, 19 70, 18 60 Z" />
          </clipPath>
        </defs>

        {/* Ground ambient contact shadow */}
        <ellipse cx="60" cy="100" rx="40" ry="6" fill="rgba(0,0,0,0.45)" />

        {/* Back interior shadow cavity */}
        <path
          d="M 73 53 L 104 51 L 109 78 L 83 87 Z"
          fill="#070A12"
          opacity="0.85"
        />

        {/* Helmet Main 3D Shell */}
        <path
          d="M 18 60 C 12 24, 42 7, 74 12 C 98 16, 108 35, 105 52 L 82 54 C 76 55, 74 63, 77 72 L 84 85 C 68 92, 46 92, 30 85 C 21 80, 19 70, 18 60 Z"
          fill={`url(#dome-${uid})`}
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="1.5"
        />

        {/* Helmet Crown Racing Stripe */}
        <g clipPath={`url(#shell-clip-${uid})`}>
          <path
            d="M 22 25 C 44 8, 76 9, 102 28 L 99 35 C 74 17, 45 16, 20 33 Z"
            fill={stripe}
            opacity={team ? 0.92 : 0.35}
          />
          {/* Specular studio light arc */}
          <ellipse
            cx="52"
            cy="26"
            rx="30"
            ry="13"
            transform="rotate(-12 52 26)"
            fill={`url(#gloss-${uid})`}
          />
        </g>

        {/* Team Logo Decal mapped onto side of 3D helmet dome */}
        {team && (
          <g transform="translate(30, 27)">
            <image
              href={team.logo}
              width="40"
              height="40"
              preserveAspectRatio="xMidYMid meet"
              style={{
                filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.55))",
                transform: facing === "left" ? "scaleX(-1)" : "none",
                transformOrigin: "20px 20px",
              }}
            />
          </g>
        )}

        {/* Mystery "?" emblem for TBD silver helmet */}
        {!team && (
          <text
            x="49"
            y="54"
            textAnchor="middle"
            fill="rgba(255,255,255,0.45)"
            fontSize="24"
            fontWeight="900"
            style={{
              transform: facing === "left" ? "scaleX(-1)" : "none",
              transformOrigin: "49px 46px",
            }}
          >
            ?
          </text>
        )}

        {/* Earhole & Rim */}
        <circle
          cx="58"
          cy="68"
          r="6.2"
          fill="#0B0F17"
          stroke="rgba(255,255,255,0.35)"
          strokeWidth="1.4"
        />
        <circle cx="71" cy="61" r="2" fill="#E2E8F0" />
        <circle cx="72" cy="77" r="2" fill="#E2E8F0" />

        {/* Visor Shield (smoked 3D polycarbonate) */}
        <path
          d="M 83 51 L 106 49 C 108 56, 107 62, 103 66 L 78 65 Z"
          fill="rgba(15, 23, 42, 0.72)"
          stroke="rgba(255,255,255,0.4)"
          strokeWidth="1"
        />
        <path
          d="M 86 52 L 103 51 L 101 56 L 84 57 Z"
          fill="rgba(255,255,255,0.32)"
        />

        {/* 3D Tubular Facemask Cage */}
        <g
          fill="none"
          stroke={`url(#mask-${uid})`}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Outer frame */}
          <path d="M 79 54 L 111 55 C 115 64, 114 77, 108 86 L 81 83" />
          {/* Horizontal bars */}
          <path d="M 77 65 L 113 65" />
          <path d="M 79 74 L 112 74" />
          <path d="M 82 81 L 109 81" />
          {/* Vertical center & side guards */}
          <path d="M 98 55 L 96 84" />
          <path d="M 107 55 L 105 85" />
        </g>

        {/* Facemask mounting clips */}
        <rect x="78" y="51" width="5" height="5" rx="1.5" fill="#E2E8F0" />
        <rect x="74" y="63" width="5" height="5" rx="1.5" fill="#E2E8F0" />
      </svg>
    </div>
  );
}
