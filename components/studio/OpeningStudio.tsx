"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { StudioBrandTitle } from "./StudioBrandTitle";
import { CREATOR_TOOL_LOGOS } from "@/lib/creator-tool-logos";
import { useI18n } from "@/lib/i18n";
import { toolsDict } from "@/lib/i18n/tools-dict";

type OpeningStudioProps = {
  onClose: () => void;
  onExport: (blob: Blob, duration: number, width: number, height: number) => void;
  width: number;
  height: number;
};

type PresetId =
  | "neon-gaming"
  | "tech-circle"
  | "cyber-vibes"
  | "pixel-power"
  | "anime-style"
  | "royal-intro"
  | "smoke-reveal"
  | "glitch-effect"
  | "neon-triangle"
  | "futuristic-hud"
  | "cinematic-film"
  | "gradient-flow"
  | "geometric"
  | "paint-splash"
  | "retro-wave"
  | "metal-tech"
  | "elegant-flow"
  | "hexagon"
  | "dynamic-split"
  | "manga-burst"
  | "space-journey"
  | "liquid-style"
  | "digital-scan"
  | "minimal-circle"
  | "color-burst";

type ActiveStage = "title" | "logo" | "cta";
type TextAnim = "pop" | "letter-wave" | "typewriter" | "fade" | "slide-up" | "slide-left" | "bounce" | "zoom-in" | "glitch" | "rise";
type TextStyle = "classic" | "subtitle-top" | "underline" | "badge" | "minimal" | "split";
type LogoAnim = "pop" | "elastic" | "spin" | "float";
type LogoEffectType = "none" | "glow" | "shadow";

type PresetConfig = {
  id: PresetId;
  name: string;
  subtitle: string;
  popular?: boolean;
  primary: string;
  secondary: string;
  bgTop: string;
  bgBottom: string;
  font: string;
  skewDeg: number;
};

const PRESETS: PresetConfig[] = [
  { id: "neon-gaming", name: "Neon Gaming", subtitle: "Intro moderna con efectos neón", popular: true, primary: "#22e6ff", secondary: "#d946ef", bgTop: "#050a1f", bgBottom: "#14082e", font: "Arial Black", skewDeg: -6 },
  { id: "tech-circle", name: "Tech Circle", subtitle: "Intro futurista con círculos", primary: "#38bdf8", secondary: "#ec4899", bgTop: "#040817", bgBottom: "#111633", font: "Arial Black", skewDeg: -4 },
  { id: "cyber-vibes", name: "Cyber Vibes", subtitle: "Estilo cyberpunk moderno", primary: "#00f5d4", secondary: "#8b5cf6", bgTop: "#06091c", bgBottom: "#190c33", font: "Arial Black", skewDeg: -5 },
  { id: "pixel-power", name: "Pixel Power", subtitle: "Intro con estilo pixel art", primary: "#38bdf8", secondary: "#818cf8", bgTop: "#070b1e", bgBottom: "#111836", font: "Courier New", skewDeg: -3 },
  { id: "anime-style", name: "Anime Style", subtitle: "Intro estilo anime", primary: "#ef4444", secondary: "#f472b6", bgTop: "#bae6fd", bgBottom: "#e0f2fe", font: "Arial Black", skewDeg: -4 },
  { id: "royal-intro", name: "Royal Intro", subtitle: "Intro elegante y premium", primary: "#fbbf24", secondary: "#f59e0b", bgTop: "#0c0906", bgBottom: "#24190c", font: "Georgia", skewDeg: -4 },
  { id: "smoke-reveal", name: "Smoke Reveal", subtitle: "Efecto humo dinámico", primary: "#c084fc", secondary: "#6366f1", bgTop: "#080614", bgBottom: "#1e1035", font: "Arial Black", skewDeg: -4 },
  { id: "glitch-effect", name: "Glitch Effect", subtitle: "Intro con efecto glitch", primary: "#22d3ee", secondary: "#f43f5e", bgTop: "#050712", bgBottom: "#160a24", font: "Arial Black", skewDeg: -5 },
  { id: "neon-triangle", name: "Neon Triangle", subtitle: "Intro con triángulos neón", primary: "#38bdf8", secondary: "#e879f9", bgTop: "#05091c", bgBottom: "#190a36", font: "Arial Black", skewDeg: -4 },
  { id: "futuristic-hud", name: "Futuristic HUD", subtitle: "Intro tecnológica avanzada", primary: "#38bdf8", secondary: "#0ea5e9", bgTop: "#040a17", bgBottom: "#0a1c2e", font: "Trebuchet MS", skewDeg: -4 },
  { id: "cinematic-film", name: "Cinematic Film", subtitle: "Intro estilo cine", primary: "#38bdf8", secondary: "#94a3b8", bgTop: "#050914", bgBottom: "#0f172a", font: "Georgia", skewDeg: -4 },
  { id: "gradient-flow", name: "Gradient Flow", subtitle: "Intro con degradados suaves", primary: "#38bdf8", secondary: "#f472b6", bgTop: "#0f172a", bgBottom: "#311042", font: "Trebuchet MS", skewDeg: -4 },
  { id: "geometric", name: "Geometric", subtitle: "Intro con formas geométricas", primary: "#38bdf8", secondary: "#8b5cf6", bgTop: "#060919", bgBottom: "#151230", font: "Arial Black", skewDeg: -4 },
  { id: "paint-splash", name: "Paint Splash", subtitle: "Intro con salpicaduras", primary: "#22d3ee", secondary: "#ee1a80", bgTop: "#171a2e", bgBottom: "#171a2e", font: "Impact", skewDeg: -5 },
  { id: "retro-wave", name: "Retro Wave", subtitle: "Intro estilo retro 80s", primary: "#f43f5e", secondary: "#facc15", bgTop: "#140726", bgBottom: "#3b0764", font: "Arial Black", skewDeg: -5 },
  { id: "metal-tech", name: "Metal Tech", subtitle: "Intro metálica futurista", primary: "#38bdf8", secondary: "#cbd5e1", bgTop: "#060b14", bgBottom: "#162233", font: "Arial Black", skewDeg: -4 },
  { id: "elegant-flow", name: "Elegant Flow", subtitle: "Intro elegante y minimalista", primary: "#93c5fd", secondary: "#e2e8f0", bgTop: "#060b19", bgBottom: "#111c33", font: "Georgia", skewDeg: -3 },
  { id: "hexagon", name: "Hexagon", subtitle: "Intro con hexágonos", primary: "#22d3ee", secondary: "#3b82f6", bgTop: "#040a18", bgBottom: "#0a1d36", font: "Arial Black", skewDeg: -4 },
  { id: "dynamic-split", name: "Dynamic Split", subtitle: "Intro con cortes dinámicos", primary: "#38bdf8", secondary: "#c084fc", bgTop: "#060919", bgBottom: "#190e36", font: "Arial Black", skewDeg: -6 },
  { id: "manga-burst", name: "Manga Burst", subtitle: "Intro estilo manga", primary: "#0f172a", secondary: "#64748b", bgTop: "#f8fafc", bgBottom: "#e2e8f0", font: "Arial Black", skewDeg: -5 },
  { id: "space-journey", name: "Space Journey", subtitle: "Intro espacial épica", primary: "#38bdf8", secondary: "#a855f7", bgTop: "#180e30", bgBottom: "#2e1c52", font: "Arial Black", skewDeg: -4 },
  { id: "liquid-style", name: "Liquid Style", subtitle: "Intro con formas líquidas", primary: "#22d3ee", secondary: "#f472b6", bgTop: "#070c24", bgBottom: "#1e1245", font: "Arial Black", skewDeg: -4 },
  { id: "digital-scan", name: "Digital Scan", subtitle: "Intro con efecto de escaneo", primary: "#22d3ee", secondary: "#e879f9", bgTop: "#040714", bgBottom: "#130b29", font: "Courier New", skewDeg: -4 },
  { id: "minimal-circle", name: "Minimal Circle", subtitle: "Intro minimalista moderna", primary: "#38bdf8", secondary: "#e2e8f0", bgTop: "#040814", bgBottom: "#091224", font: "Trebuchet MS", skewDeg: -3 },
  { id: "color-burst", name: "Color Burst", subtitle: "Intro con explosión de color", primary: "#38bdf8", secondary: "#f43f5e", bgTop: "#080921", bgBottom: "#240b36", font: "Arial Black", skewDeg: -6 },
];

const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));
const easeOutCubic = (x: number) => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
const easeOutBack = (x: number) => {
  const t = clamp(x, 0, 1);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const fmtTime = (s: number) => {
  const mins = Math.floor(s / 60);
  const secs = Math.floor(s % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
};

const PARTICLES = Array.from({ length: 48 }, (_, i) => {
  const a = Math.sin(i * 12.9898) * 43758.5453;
  const b = Math.sin(i * 78.233) * 43758.5453;
  const c = Math.sin(i * 45.164) * 43758.5453;
  return {
    x: a - Math.floor(a),
    y: b - Math.floor(b),
    size: 1.5 + (c - Math.floor(c)) * 5.5,
    speed: 0.04 + (i % 6) * 0.015,
    phase: i * 0.85,
  };
});

// SVG de Space Journey suministrado por el usuario (viewBox 1568x1000)
const SPACE_JOURNEY_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1568 1000" width="1568" height="1000">
  <defs>
    <radialGradient id="bg" cx="45%" cy="45%" r="75%">
      <stop offset="0" stop-color="#2e1c52"/>
      <stop offset=".55" stop-color="#241543"/>
      <stop offset="1" stop-color="#180e30"/>
    </radialGradient>
    <radialGradient id="gPinkPlanet" gradientUnits="userSpaceOnUse" cx="-20" cy="560" r="650">
      <stop offset="0" stop-color="#ffeafa"/><stop offset=".25" stop-color="#ffb9ea"/>
      <stop offset=".55" stop-color="#f65fd0"/><stop offset=".8" stop-color="#e02cb4"/>
      <stop offset="1" stop-color="#c81fa8"/>
    </radialGradient>
    <radialGradient id="gRedBig" gradientUnits="userSpaceOnUse" cx="1330" cy="430" r="560">
      <stop offset="0" stop-color="#ffe4dc"/><stop offset=".3" stop-color="#ff9d86"/>
      <stop offset=".6" stop-color="#ee5340"/><stop offset=".85" stop-color="#cf2d1c"/>
      <stop offset="1" stop-color="#b82415"/>
    </radialGradient>
    <radialGradient id="gRedSmall" gradientUnits="userSpaceOnUse" cx="1200" cy="850" r="330">
      <stop offset="0" stop-color="#ffd9cf"/><stop offset=".35" stop-color="#ff8a6e"/>
      <stop offset=".7" stop-color="#e04428"/><stop offset="1" stop-color="#b82415"/>
    </radialGradient>
    <radialGradient id="gOrange" gradientUnits="userSpaceOnUse" cx="430" cy="215" r="190">
      <stop offset="0" stop-color="#fff4dc"/><stop offset=".3" stop-color="#ffcf90"/>
      <stop offset=".6" stop-color="#ff9a55"/><stop offset=".85" stop-color="#f4633e"/>
      <stop offset="1" stop-color="#e85430"/>
    </radialGradient>
    <radialGradient id="gDarkTop" gradientUnits="userSpaceOnUse" cx="965" cy="150" r="95">
      <stop offset="0" stop-color="#ff7a45"/><stop offset=".3" stop-color="#c04058"/>
      <stop offset=".6" stop-color="#4a2560"/><stop offset="1" stop-color="#2c1a48"/>
    </radialGradient>
    <radialGradient id="gDarkMid" gradientUnits="userSpaceOnUse" cx="398" cy="440" r="55">
      <stop offset="0" stop-color="#d0559f"/><stop offset=".4" stop-color="#5b2a6e"/>
      <stop offset="1" stop-color="#2c1a48"/>
    </radialGradient>
    <radialGradient id="gDarkLow" gradientUnits="userSpaceOnUse" cx="1005" cy="800" r="60">
      <stop offset="0" stop-color="#6a3f8f"/><stop offset=".5" stop-color="#3a2258"/>
      <stop offset="1" stop-color="#241640"/>
    </radialGradient>
    <radialGradient id="gDarkBL" gradientUnits="userSpaceOnUse" cx="330" cy="880" r="260">
      <stop offset="0" stop-color="#ff8fa0"/><stop offset=".2" stop-color="#f0507e"/>
      <stop offset=".45" stop-color="#a03068"/><stop offset=".7" stop-color="#4a2560"/>
      <stop offset="1" stop-color="#241a4e"/>
    </radialGradient>
    <linearGradient id="cPurple" gradientUnits="userSpaceOnUse" x1="545" y1="38" x2="655" y2="150">
      <stop offset="0" stop-color="#5b4bd6" stop-opacity="0"/>
      <stop offset=".5" stop-color="#6a5ae8" stop-opacity=".7"/>
      <stop offset="1" stop-color="#9a7bff"/>
    </linearGradient>
    <linearGradient id="cPink" gradientUnits="userSpaceOnUse" x1="388" y1="296" x2="576" y2="487">
      <stop offset="0" stop-color="#b03bd4" stop-opacity="0"/>
      <stop offset=".6" stop-color="#e0459f" stop-opacity=".8"/>
      <stop offset="1" stop-color="#ff5fae"/>
    </linearGradient>
    <linearGradient id="cTeal" gradientUnits="userSpaceOnUse" x1="826" y1="796" x2="916" y2="886">
      <stop offset="0" stop-color="#2a3f8f" stop-opacity="0"/>
      <stop offset=".6" stop-color="#2f7fc0" stop-opacity=".8"/>
      <stop offset="1" stop-color="#3fe8d8"/>
    </linearGradient>
    <linearGradient id="cMagenta" gradientUnits="userSpaceOnUse" x1="1398" y1="676" x2="1480" y2="758">
      <stop offset="0" stop-color="#a03bd4" stop-opacity="0"/>
      <stop offset="1" stop-color="#ff4fa0"/>
    </linearGradient>
    <radialGradient id="glPink"><stop offset="0" stop-color="#ff2f7e" stop-opacity=".55"/><stop offset="1" stop-color="#ff2f7e" stop-opacity="0"/></radialGradient>
    <radialGradient id="glYellow"><stop offset="0" stop-color="#ffd76a" stop-opacity=".5"/><stop offset="1" stop-color="#ffd76a" stop-opacity="0"/></radialGradient>
    <radialGradient id="glWhite"><stop offset="0" stop-color="#ffffff" stop-opacity=".65"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
    <radialGradient id="glWarm"><stop offset="0" stop-color="#ffcf9a" stop-opacity=".6"/><stop offset="1" stop-color="#ffcf9a" stop-opacity="0"/></radialGradient>
    <path id="spk" d="M0 -10 Q2.4 -2.4 10 0 Q2.4 2.4 0 10 Q-2.4 2.4 -10 0 Q-2.4 -2.4 0 -10 Z"/>
    <clipPath id="clipPink"><circle cx="-256" cy="284" r="451"/></clipPath>
    <clipPath id="clipRedBig"><circle cx="1620" cy="140" r="400"/></clipPath>
    <clipPath id="clipRedSmall"><circle cx="1287" cy="960" r="200"/></clipPath>
    <clipPath id="clipOrange"><circle cx="395" cy="165" r="95"/></clipPath>
  </defs>
  <rect width="1568" height="1000" fill="url(#bg)"/>
  <path d="M540 0 L760 0 L1568 640 L1568 820 Z" fill="#241645" opacity=".5"/>
  <circle cx="1500" cy="1060" r="570" fill="#2a1a4e" opacity=".45"/>
  <line x1="480" y1="-30" x2="680" y2="170" stroke="#4a3a8e" stroke-width="60" opacity=".12" stroke-linecap="round"/>
  <g>
    <circle cx="225" cy="26" r="4" fill="#a86ae0"/><circle cx="318" cy="20" r="3" fill="#c95fd6"/>
    <circle cx="487" cy="52" r="4" fill="#b06ae0"/><circle cx="672" cy="36" r="3" fill="#8a5cd0"/>
    <circle cx="783" cy="62" r="3" fill="#b06ae0"/><circle cx="884" cy="38" r="4" fill="#c95fd6"/>
    <circle cx="1078" cy="120" r="3" fill="#a86ae0"/><circle cx="1178" cy="157" r="3" fill="#b06ae0"/>
    <circle cx="258" cy="100" r="4" fill="#c95fd6"/><circle cx="748" cy="185" r="4" fill="#b06ae0"/>
    <circle cx="925" cy="205" r="3" fill="#8a5cd0"/><circle cx="1097" cy="233" r="4" fill="#c95fd6"/>
    <circle cx="368" cy="337" r="3" fill="#b06ae0"/><circle cx="487" cy="357" r="4" fill="#c95fd6"/>
    <circle cx="318" cy="457" r="4" fill="#a86ae0"/><circle cx="468" cy="497" r="3" fill="#b06ae0"/>
    <circle cx="1108" cy="327" r="4" fill="#b06ae0"/><circle cx="1268" cy="400" r="3" fill="#8a5cd0"/>
    <circle cx="1092" cy="522" r="4" fill="#c95fd6"/><circle cx="1290" cy="567" r="3" fill="#a86ae0"/>
    <circle cx="388" cy="650" r="4" fill="#b06ae0"/><circle cx="658" cy="652" r="4" fill="#c95fd6"/>
    <circle cx="692" cy="670" r="3" fill="#8a5cd0"/><circle cx="995" cy="680" r="3" fill="#b06ae0"/>
    <circle cx="1102" cy="717" r="4" fill="#a86ae0"/><circle cx="1222" cy="680" r="4" fill="#c95fd6"/>
    <circle cx="1272" cy="674" r="3" fill="#b06ae0"/><circle cx="1495" cy="624" r="4" fill="#b06ae0"/>
    <circle cx="1532" cy="670" r="3" fill="#c95fd6"/><circle cx="1508" cy="834" r="4" fill="#a86ae0"/>
    <circle cx="88" cy="784" r="3" fill="#b06ae0"/><circle cx="35" cy="824" r="4" fill="#c95fd6"/>
    <circle cx="82" cy="882" r="4" fill="#a86ae0"/><circle cx="428" cy="944" r="4" fill="#b06ae0"/>
    <circle cx="662" cy="944" r="4" fill="#c95fd6"/><circle cx="795" cy="840" r="4" fill="#a86ae0"/>
    <circle cx="932" cy="757" r="4" fill="#c95fd6"/><circle cx="962" cy="924" r="4" fill="#b06ae0"/>
    <circle cx="1028" cy="960" r="4" fill="#c95fd6"/>
  </g>
  <g stroke-linecap="round" fill="none">
    <line x1="545" y1="38" x2="652" y2="147" stroke="url(#cPurple)" stroke-width="7"/>
    <line x1="388" y1="296" x2="574" y2="485" stroke="url(#cPink)" stroke-width="7"/>
    <line x1="826" y1="796" x2="914" y2="884" stroke="url(#cTeal)" stroke-width="6"/>
    <line x1="1398" y1="676" x2="1478" y2="756" stroke="url(#cMagenta)" stroke-width="5"/>
  </g>
  <circle cx="654" cy="149" r="6.5" fill="#a88bff"/>
  <circle cx="576" cy="487" r="6" fill="#ff7fc0"/>
  <circle cx="916" cy="886" r="5.5" fill="#6ff2e4"/>
  <circle cx="1480" cy="758" r="4.5" fill="#ff6fb5"/>
  <circle cx="1620" cy="140" r="470" fill="#3a1f63" opacity=".35"/>
  <circle cx="1620" cy="140" r="448" fill="#3a1f63" opacity=".8"/>
  <circle cx="1620" cy="140" r="400" fill="url(#gRedBig)"/>
  <g clip-path="url(#clipRedBig)">
    <path d="M1200 25 C1330 -5 1450 55 1580 25 C1710 -5 1830 55 2040 20 L2040 70 C1830 105 1710 45 1580 75 C1450 105 1330 45 1200 75 Z" fill="#a81f12" opacity=".38"/>
    <path d="M1200 115 C1330 85 1450 145 1580 115 C1710 85 1830 145 2040 110 L2040 152 C1830 187 1710 127 1580 157 C1450 187 1330 127 1200 157 Z" fill="#ff8a68" opacity=".35"/>
    <path d="M1200 205 C1330 175 1450 235 1580 205 C1710 175 1830 235 2040 200 L2040 252 C1830 287 1710 227 1580 257 C1450 287 1330 227 1200 257 Z" fill="#b02415" opacity=".35"/>
    <path d="M1200 305 C1330 278 1450 335 1580 305 C1710 275 1830 335 2040 300 L2040 342 C1830 377 1710 317 1580 347 C1450 377 1330 317 1200 347 Z" fill="#ff9d7e" opacity=".3"/>
    <path d="M1200 405 C1330 378 1450 435 1580 405 C1710 375 1830 435 2040 400 L2040 444 C1830 479 1710 419 1580 449 C1450 479 1330 419 1200 449 Z" fill="#c22a18" opacity=".3"/>
    <path d="M1200 495 C1330 470 1450 525 1580 495 C1710 465 1830 525 2040 490 L2040 528 C1830 563 1710 503 1580 533 C1450 563 1330 503 1200 533 Z" fill="#ffb090" opacity=".28"/>
  </g>
  <circle cx="-256" cy="284" r="520" fill="#3f2367" opacity=".35"/>
  <circle cx="-256" cy="284" r="497" fill="#3f2367" opacity=".8"/>
  <circle cx="-256" cy="284" r="451" fill="url(#gPinkPlanet)"/>
  <g clip-path="url(#clipPink)">
    <path d="M-720 55 C-560 15 -440 95 -280 60 C-120 25 -20 85 210 45 L210 105 C-20 145 -120 85 -280 120 C-440 155 -560 75 -720 115 Z" fill="#c81fa8" opacity=".3"/>
    <path d="M-720 185 C-560 150 -440 225 -280 190 C-120 155 -20 215 210 175 L210 225 C-20 265 -120 205 -280 240 C-440 275 -560 200 -720 235 Z" fill="#ff8fdd" opacity=".35"/>
    <path d="M-720 315 C-560 280 -440 355 -280 320 C-120 285 -20 345 210 305 L210 355 C-20 395 -120 335 -280 370 C-440 405 -560 330 -720 365 Z" fill="#e04fc4" opacity=".28"/>
    <path d="M-720 455 C-560 425 -440 495 -280 462 C-120 429 -20 485 210 448 L210 492 C-20 529 -120 473 -280 506 C-440 539 -560 469 -720 499 Z" fill="#ffffff" opacity=".3"/>
    <path d="M-720 560 C-560 530 -440 600 -280 567 C-120 534 -20 590 210 553 L210 597 C-20 634 -120 578 -280 611 C-440 644 -560 574 -720 604 Z" fill="#ff9adf" opacity=".22"/>
  </g>
  <circle cx="395" cy="165" r="134" fill="#3a2160" opacity=".4"/>
  <circle cx="395" cy="165" r="120" fill="#3a2160" opacity=".9"/>
  <circle cx="395" cy="165" r="95" fill="url(#gOrange)"/>
  <g clip-path="url(#clipOrange)">
    <path d="M290 108 C330 96 370 118 410 106 C450 94 470 112 500 102 L500 122 C470 132 450 114 410 126 C370 138 330 116 290 128 Z" fill="#e8542f" opacity=".4"/>
    <path d="M290 146 C330 136 370 156 410 146 C450 136 470 152 500 142 L500 158 C470 168 450 152 410 162 C370 172 330 152 290 162 Z" fill="#ffd9a0" opacity=".5"/>
    <path d="M290 180 C330 170 370 190 410 180 C450 170 470 186 500 176 L500 194 C470 204 450 188 410 198 C370 208 330 188 290 198 Z" fill="#ef6a3a" opacity=".35"/>
    <path d="M290 212 C330 204 370 220 410 212 C450 204 470 216 500 208 L500 222 C470 230 450 218 410 226 C370 234 330 218 290 226 Z" fill="#ffcf90" opacity=".4"/>
  </g>
  <circle cx="992" cy="115" r="66" fill="#3a2160" opacity=".8"/>
  <circle cx="992" cy="115" r="55" fill="url(#gDarkTop)"/>
  <circle cx="410" cy="425" r="30" fill="url(#gDarkMid)"/>
  <circle cx="1015" cy="815" r="34" fill="url(#gDarkLow)"/>
  <circle cx="245" cy="1005" r="186" fill="#3a2160" opacity=".9"/>
  <circle cx="245" cy="1005" r="165" fill="url(#gDarkBL)"/>
  <circle cx="1287" cy="960" r="246" fill="#4a2166" opacity=".4"/>
  <circle cx="1287" cy="960" r="228" fill="#4a2166" opacity=".9"/>
  <circle cx="1287" cy="960" r="200" fill="url(#gRedSmall)"/>
  <g clip-path="url(#clipRedSmall)">
    <path d="M1145 740 C1120 830 1170 900 1145 990 C1120 1080 1170 1150 1145 1200 L1185 1200 C1210 1150 1160 1080 1185 990 C1210 900 1160 830 1185 740 Z" fill="#b52415" opacity=".32"/>
    <path d="M1235 740 C1210 830 1260 900 1235 990 C1210 1080 1260 1150 1235 1200 L1272 1200 C1297 1150 1247 1080 1272 990 C1297 900 1247 830 1272 740 Z" fill="#ff8a6a" opacity=".3"/>
    <path d="M1325 740 C1300 830 1350 900 1325 990 C1300 1080 1350 1150 1325 1200 L1365 1200 C1390 1150 1340 1080 1365 990 C1390 900 1340 830 1365 740 Z" fill="#b52415" opacity=".32"/>
    <path d="M1415 740 C1390 830 1440 900 1415 990 C1390 1080 1440 1150 1415 1200 L1448 1200 C1473 1150 1423 1080 1448 990 C1473 900 1423 830 1448 740 Z" fill="#ff9d7e" opacity=".28"/>
  </g>
  <circle cx="560" cy="592" r="26" fill="url(#glPink)"/>
  <use href="#spk" transform="translate(560 592) scale(2.2)" fill="#ff2f7e"/>
  <circle cx="1128" cy="56" r="20" fill="url(#glPink)"/>
  <use href="#spk" transform="translate(1128 56) scale(1.8)" fill="#ff3b6b"/>
  <circle cx="1032" cy="608" r="14" fill="url(#glYellow)"/>
  <use href="#spk" transform="translate(1032 608) scale(1.3)" fill="#ffd76a" opacity=".85"/>
  <circle cx="548" cy="958" r="13" fill="url(#glYellow)"/>
  <use href="#spk" transform="translate(548 958) scale(1.2)" fill="#ffd76a"/>
  <circle cx="1508" cy="936" r="15" fill="url(#glYellow)"/>
  <use href="#spk" transform="translate(1508 936) scale(1.4)" fill="#ffe08a"/>
  <use href="#spk" transform="translate(578 160) scale(1)" fill="#b06ae0" opacity=".9"/>
  <circle cx="452" cy="214" r="16" fill="url(#glWhite)"/>
  <use href="#spk" transform="translate(452 214) scale(1.1)" fill="#ffffff"/>
  <circle cx="350" cy="853" r="30" fill="url(#glWarm)"/>
  <use href="#spk" transform="translate(350 853) scale(2)" fill="#fff3d6"/>
</svg>`;

let spaceJourneyImage: HTMLImageElement | null = null;
let spaceJourneyImageLoading = false;

function getSpaceJourneyImage(onLoad?: () => void): HTMLImageElement | null {
  if (typeof window === "undefined") return null;
  if (spaceJourneyImage && spaceJourneyImage.complete && spaceJourneyImage.naturalWidth > 0) {
    return spaceJourneyImage;
  }
  if (!spaceJourneyImageLoading) {
    spaceJourneyImageLoading = true;
    const blob = new Blob([SPACE_JOURNEY_SVG], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      spaceJourneyImage = img;
      URL.revokeObjectURL(url);
      onLoad?.();
    };
    img.onerror = () => {
      spaceJourneyImageLoading = false;
      URL.revokeObjectURL(url);
    };
    img.src = url;
  }
  return null;
}

type RenderOptions = {
  preset: PresetConfig;
  title: string;
  subtitle: string;
  primary: string;
  secondary: string;
  bgTop: string;
  bgBottom: string;
  transparentBg: boolean;
  isExporting?: boolean;
  font: string;
  glowIntensity: number;

  // Stage visibility
  showTitle: boolean;
  showLogo: boolean;

  // Stage 1: Title props
  textX: number;
  textY: number;
  textScale: number;
  skewDeg: number;
  letterSpacing: number;
  textAnim: TextAnim;
  titleColorMode: "preset" | "custom";
  titleColor: string;
  subtitleColorMode: "preset" | "custom";
  subtitleColor: string;
  textStyle: TextStyle;
  titleLineSpacing?: number;
  subtitleSpacing?: number;

  // Stage 2: Logo / Crown props
  logo?: HTMLImageElement | null;
  logoX: number;
  logoY: number;
  logoScale: number;
  logoRot: number;
  logoAnim: LogoAnim;
  logoEffect: LogoEffectType;
  logoEffectColor: string;
  logoEffectBlur: number;
  logoLineGlow?: boolean;

  // Stage 3: Subscribe CTA props
  includeOutro: boolean;
  ctaText: string;
  ctaColor1: string;
  ctaColor2: string;
  ctaFont: string;
  ctaX: number;
  ctaY: number;
  ctaScale: number;
  ctaShowBell: boolean;
};

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number | number[]
) {
  const raw = Array.isArray(r) ? Number(r[0]) || 0 : Number(r) || 0;
  const rr = Math.max(0, Math.min(raw, Math.min(Math.abs(w), Math.abs(h)) / 2));
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.arcTo(x + w, y, x + w, y + rr, rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
  ctx.lineTo(x + rr, y + h);
  ctx.arcTo(x, y + h, x, y + h - rr, rr);
  ctx.lineTo(x, y + rr);
  ctx.arcTo(x, y, x + rr, y, rr);
  ctx.closePath();
}
function drawDiagonalShards(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  primary: string,
  secondary: string
) {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const shards = [
    { x: 0.14, y: 0.18, len: 0.28, thick: 12, color: primary },
    { x: 0.22, y: 0.12, len: 0.22, thick: 6, color: secondary },
    { x: 0.84, y: 0.24, len: 0.26, thick: 10, color: primary },
    { x: 0.78, y: 0.78, len: 0.3, thick: 14, color: secondary },
    { x: 0.16, y: 0.82, len: 0.24, thick: 8, color: primary },
  ];
  shards.forEach((sh, idx) => {
    const shift = Math.sin(t * 2 + idx) * 0.025;
    const cx = (sh.x + shift) * w;
    const cy = (sh.y - shift) * h;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-Math.PI / 4);
    const L = Math.min(w, h) * sh.len;
    const grad = ctx.createLinearGradient(-L / 2, 0, L / 2, 0);
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(0.5, sh.color);
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.shadowColor = sh.color;
    ctx.shadowBlur = 18;
    ctx.globalAlpha = 0.65;
    ctx.fillRect(-L / 2, -sh.thick / 2, L, sh.thick);
    ctx.restore();
  });
  ctx.restore();
}

function drawLensFlare(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, color: string, alpha: number) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.globalAlpha = alpha;
  const grad = ctx.createLinearGradient(x - width / 2, y, x + width / 2, y);
  grad.addColorStop(0, "rgba(255,255,255,0)");
  grad.addColorStop(0.35, color);
  grad.addColorStop(0.5, "#ffffff");
  grad.addColorStop(0.65, color);
  grad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(x - width / 2, y - 3, width, 6);

  const core = ctx.createRadialGradient(x, y, 0, x, y, width * 0.16);
  core.addColorStop(0, "rgba(255,255,255,0.95)");
  core.addColorStop(0.4, `${color}88`);
  core.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(x, y, width * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawStylizedSpaceScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  transparentBg: boolean
) {
  const m = Math.min(w, h);
  const svgW = 1568;
  const svgH = 1000;
  const scale = Math.max(w / svgW, h / svgH);
  const drawW = svgW * scale;
  const drawH = svgH * scale;
  const offsetX = (w - drawW) / 2;
  const offsetY = (h - drawH) / 2;

  ctx.save();
  const img = getSpaceJourneyImage();
  if (img) {
    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
  } else if (!transparentBg) {
    // Fallback inmediato mientras carga la imagen SVG en el primer frame
    const space = ctx.createRadialGradient(w * 0.45, h * 0.45, 0, w * 0.45, h * 0.45, Math.max(w, h) * 0.75);
    space.addColorStop(0, "#2e1c52");
    space.addColorStop(0.55, "#241543");
    space.addColorStop(1, "#180e30");
    ctx.fillStyle = space;
    ctx.fillRect(0, 0, w, h);
  }

  // Movimiento sutil sincronizado con las estelas de los cometas del SVG
  const mapX = (sx: number) => offsetX + sx * scale;
  const mapY = (sy: number) => offsetY + sy * scale;
  const svgComets = [
    { x1: 545, y1: 38, x2: 654, y2: 149, color: "#9a7bff", head: "#a88bff", phase: 0.1 },
    { x1: 388, y1: 296, x2: 576, y2: 487, color: "#ff5fae", head: "#ff7fc0", phase: 0.45 },
    { x1: 826, y1: 796, x2: 916, y2: 886, color: "#3fe8d8", head: "#6ff2e4", phase: 0.72 },
    { x1: 1398, y1: 676, x2: 1480, y2: 758, color: "#ff4fa0", head: "#ff6fb5", phase: 0.28 },
  ];

  ctx.globalCompositeOperation = "lighter";
  svgComets.forEach((c) => {
    const p = (t * 0.35 + c.phase) % 1;
    const cx = mapX(c.x1 + (c.x2 - c.x1) * p);
    const cy = mapY(c.y1 + (c.y2 - c.y1) * p);
    const pulse = Math.sin(p * Math.PI);
    ctx.globalAlpha = pulse * 0.85;
    ctx.fillStyle = c.head;
    ctx.shadowColor = c.color;
    ctx.shadowBlur = m * 0.025;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(2.5, m * 0.0055), 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.restore();
}

// SVG de Paint Splash suministrado por el usuario (base con halos + 8 manchas animables)
const PAINT_SPLASH_BASE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080"><defs><radialGradient id="halo0"><stop offset="0" stop-color="#4757c4" stop-opacity=".32"/><stop offset=".55" stop-color="#4757c4" stop-opacity=".12"/><stop offset="1" stop-color="#4757c4" stop-opacity="0"/></radialGradient><radialGradient id="halo1"><stop offset="0" stop-color="#16b9ea" stop-opacity=".32"/><stop offset=".55" stop-color="#16b9ea" stop-opacity=".12"/><stop offset="1" stop-color="#16b9ea" stop-opacity="0"/></radialGradient><radialGradient id="halo2"><stop offset="0" stop-color="#2fb454" stop-opacity=".32"/><stop offset=".55" stop-color="#2fb454" stop-opacity=".12"/><stop offset="1" stop-color="#2fb454" stop-opacity="0"/></radialGradient><radialGradient id="halo3"><stop offset="0" stop-color="#ee1a80" stop-opacity=".32"/><stop offset=".55" stop-color="#ee1a80" stop-opacity=".12"/><stop offset="1" stop-color="#ee1a80" stop-opacity="0"/></radialGradient><radialGradient id="halo4"><stop offset="0" stop-color="#b55fc9" stop-opacity=".32"/><stop offset=".55" stop-color="#b55fc9" stop-opacity=".12"/><stop offset="1" stop-color="#b55fc9" stop-opacity="0"/></radialGradient><radialGradient id="halo5"><stop offset="0" stop-color="#f9a13b" stop-opacity=".32"/><stop offset=".55" stop-color="#f9a13b" stop-opacity=".12"/><stop offset="1" stop-color="#f9a13b" stop-opacity="0"/></radialGradient></defs><circle cx="100.3" cy="81.7" r="312.5" fill="url(#halo2)" opacity="0.55"/><circle cx="1816.4" cy="103.7" r="304.9" fill="url(#halo4)" opacity="0.55"/><circle cx="82.1" cy="997.9" r="276.9" fill="url(#halo5)" opacity="0.55"/><circle cx="1810.6" cy="984.9" r="320.0" fill="url(#halo3)" opacity="0.55"/><circle cx="710.4" cy="19.5" r="172.1" fill="url(#halo0)" opacity="0.55"/><circle cx="1330.5" cy="1056.4" r="201.5" fill="url(#halo1)" opacity="0.55"/><circle cx="13.6" cy="559.4" r="189.3" fill="url(#halo2)" opacity="0.55"/><circle cx="1907.1" cy="532.2" r="168.2" fill="url(#halo4)" opacity="0.55"/><circle cx="1275.0" cy="40.6" r="180.0" fill="url(#halo5)" opacity="0.55"/><circle cx="620.2" cy="1049.8" r="158.8" fill="url(#halo3)" opacity="0.55"/><circle cx="358.1" cy="322.4" r="126.1" fill="url(#halo0)" opacity="0.55"/><circle cx="1583.4" cy="722.0" r="124.0" fill="url(#halo1)" opacity="0.55"/><circle cx="1563.3" cy="298.0" r="125.6" fill="url(#halo2)" opacity="0.55"/></svg>`;

type PaintSplatGroup = {
  cx: number;
  cy: number;
  delay: number;
  svg: string;
};

const PAINT_SPLASH_GROUPS: PaintSplatGroup[] = [
  {
    cx: 110,
    cy: 110,
    delay: 0.0,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080"><g><path d="M 154.7 240.4 C 153.5 258.0 142.8 259.2 135.3 260.7 C 127.8 262.1 116.8 266.1 109.7 249.2 C 102.6 232.3 99.3 165.8 92.7 159.4 C 86.0 153.1 77.9 201.9 70.0 211.3 C 62.1 220.6 51.9 218.2 45.4 215.5 C 38.8 212.8 30.1 206.5 30.8 195.2 C 31.5 183.9 56.7 150.8 49.6 147.6 C 42.6 144.4 2.3 172.6 -11.6 175.8 C -25.5 179.1 -30.3 172.4 -33.8 166.9 C -37.3 161.5 -42.3 154.3 -32.4 143.0 C -22.5 131.7 32.3 109.6 25.5 99.2 C 18.6 88.7 -54.7 87.6 -73.4 80.4 C -92.1 73.1 -87.7 63.1 -86.7 55.7 C -85.6 48.2 -86.0 36.7 -67.1 35.6 C -48.2 34.4 40.6 63.2 26.7 48.9 C 12.9 34.5 -122.4 -24.2 -150.4 -50.5 C -178.5 -76.8 -152.3 -95.4 -141.8 -108.9 C -131.2 -122.3 -120.0 -151.7 -87.1 -131.0 C -54.2 -110.2 31.4 3.1 55.6 15.5 C 79.8 28.0 54.2 -41.4 58.0 -56.2 C 61.8 -71.1 70.9 -72.5 78.4 -73.6 C 85.9 -74.7 96.9 -72.1 102.8 -62.6 C 108.7 -53.0 108.7 -15.6 113.8 -16.5 C 118.8 -17.3 124.6 -58.7 133.2 -67.9 C 141.7 -77.1 156.4 -75.3 165.0 -71.7 C 173.5 -68.1 186.0 -60.8 184.5 -46.3 C 182.9 -31.8 147.2 14.1 155.7 15.3 C 164.2 16.4 217.1 -32.9 235.5 -39.6 C 254.0 -46.2 261.4 -32.9 266.7 -24.7 C 271.9 -16.4 280.4 -3.7 267.1 9.8 C 253.8 23.3 187.4 42.8 187.0 56.3 C 186.7 69.8 250.1 81.0 264.9 90.9 C 279.8 100.7 277.7 108.2 276.3 115.5 C 275.0 122.7 274.5 133.4 256.7 134.1 C 238.8 134.8 163.8 108.4 169.1 119.5 C 174.4 130.7 269.2 181.0 288.4 200.9 C 307.6 220.8 291.2 230.8 284.4 238.8 C 277.6 246.8 271.4 262.7 247.6 248.7 C 223.9 234.7 157.5 156.3 142.0 155.0 C 126.5 153.6 155.8 222.8 154.7 240.4 Z" fill="#2fb454"/><circle cx="240.5" cy="-127.7" r="12.9" fill="#2fb454"/><ellipse cx="-68.4" cy="382.9" rx="32.1" ry="18.9" transform="rotate(119 -68.4 382.9)" fill="#2fb454"/><ellipse cx="-188.4" cy="-89.7" rx="26.2" ry="15.4" transform="rotate(211 -188.4 -89.7)" fill="#2fb454"/><circle cx="299.0" cy="-41.8" r="16.2" fill="#2fb454"/><circle cx="-210.2" cy="78.0" r="25.3" fill="#2fb454"/><circle cx="-73.5" cy="172.4" r="3.9" fill="#2fb454" opacity=".9"/><circle cx="297.3" cy="442.1" r="4.3" fill="#2fb454" opacity=".9"/><circle cx="152.2" cy="-177.1" r="4.9" fill="#2fb454" opacity=".9"/><circle cx="-230.6" cy="286.8" r="2.1" fill="#2fb454" opacity=".9"/><circle cx="357.0" cy="219.7" r="3.2" fill="#2fb454" opacity=".9"/><circle cx="-42.2" cy="-125.6" r="3.0" fill="#2fb454" opacity=".9"/><line x1="76.2" y1="116.4" x2="76.2" y2="280.8" stroke="#2fb454" stroke-width="17.4" stroke-linecap="round"/><circle cx="76.2" cy="280.8" r="13.0" fill="#2fb454"/></g></svg>`,
  },
  {
    cx: 1810,
    cy: 120,
    delay: 0.08,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080"><g><path d="M 1855.9 -54.9 C 1869.6 -65.4 1882.4 -61.6 1892.0 -57.1 C 1901.5 -52.6 1917.0 -46.3 1913.2 -28.0 C 1909.5 -9.7 1866.8 43.5 1869.4 52.7 C 1872.0 61.9 1915.4 29.1 1928.9 27.3 C 1942.4 25.4 1947.4 34.8 1950.5 41.4 C 1953.5 48.1 1956.0 57.9 1947.4 67.1 C 1938.7 76.3 1892.7 88.9 1898.8 96.6 C 1904.9 104.2 1968.1 105.6 1984.2 113.0 C 2000.3 120.3 1997.0 132.5 1995.3 140.6 C 1993.6 148.6 1990.7 160.4 1974.2 161.5 C 1957.7 162.6 1885.6 128.9 1896.3 147.2 C 1907.1 165.5 2018.7 240.6 2038.7 271.2 C 2058.7 301.8 2030.3 318.4 2016.3 330.8 C 2002.2 343.2 1983.0 371.8 1954.3 345.5 C 1925.6 319.1 1863.1 193.6 1844.1 172.8 C 1825.2 152.1 1844.9 210.7 1840.7 220.9 C 1836.5 231.1 1826.3 233.6 1819.0 233.8 C 1811.7 233.9 1802.3 228.3 1796.8 221.8 C 1791.2 215.2 1793.3 192.5 1785.7 194.4 C 1778.0 196.4 1761.8 227.6 1751.0 233.5 C 1740.2 239.4 1728.1 235.0 1721.1 229.7 C 1714.2 224.5 1705.8 214.8 1709.3 202.0 C 1712.9 189.2 1748.7 161.8 1742.4 152.9 C 1736.0 144.0 1686.2 153.3 1671.2 148.7 C 1656.2 144.1 1653.7 133.8 1652.6 125.4 C 1651.5 117.0 1650.0 104.5 1664.5 98.1 C 1679.0 91.8 1746.4 99.5 1739.5 87.3 C 1732.6 75.0 1642.5 41.9 1623.1 24.8 C 1603.7 7.6 1617.3 -5.8 1623.3 -15.5 C 1629.3 -25.3 1635.9 -42.5 1659.2 -33.7 C 1682.5 -25.0 1750.1 34.2 1763.3 37.0 C 1776.4 39.8 1739.7 -4.1 1738.1 -16.9 C 1736.5 -29.6 1746.7 -36.3 1753.8 -39.5 C 1761.0 -42.6 1771.8 -43.2 1781.1 -35.6 C 1790.4 -28.1 1797.3 9.2 1809.7 6.0 C 1822.2 2.7 1842.2 -44.4 1855.9 -54.9 Z" fill="#b55fc9"/><ellipse cx="1626.8" cy="-57.7" rx="27.9" ry="16.4" transform="rotate(220 1626.8 -57.7)" fill="#b55fc9"/><circle cx="2107.3" cy="82.8" r="10.9" fill="#b55fc9"/><circle cx="1675.9" cy="-231.4" r="10.2" fill="#b55fc9"/><circle cx="1501.9" cy="344.8" r="4.4" fill="#b55fc9" opacity=".9"/><circle cx="2130.4" cy="57.9" r="3.6" fill="#b55fc9" opacity=".9"/><circle cx="1673.9" cy="325.6" r="2.3" fill="#b55fc9" opacity=".9"/><circle cx="1621.0" cy="301.3" r="3.2" fill="#b55fc9" opacity=".9"/><circle cx="2146.4" cy="302.4" r="2.2" fill="#b55fc9" opacity=".9"/><circle cx="1558.5" cy="159.4" r="3.6" fill="#b55fc9" opacity=".9"/><circle cx="2216.9" cy="110.0" r="2.6" fill="#b55fc9" opacity=".9"/><circle cx="1519.1" cy="161.7" r="3.6" fill="#b55fc9" opacity=".9"/><circle cx="1485.0" cy="53.1" r="2.0" fill="#b55fc9" opacity=".9"/><line x1="1777.7" y1="137.6" x2="1777.7" y2="318.7" stroke="#b55fc9" stroke-width="16.9" stroke-linecap="round"/><circle cx="1777.7" cy="318.7" r="12.7" fill="#b55fc9"/></g></svg>`,
  },
  {
    cx: 85,
    cy: 990,
    delay: 0.16,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080"><g><path d="M 87.4 852.4 C 94.6 841.1 110.6 841.9 120.2 844.3 C 129.9 846.7 145.5 850.8 145.4 866.8 C 145.4 882.8 113.8 929.7 120.1 940.2 C 126.4 950.6 169.0 928.3 183.2 929.6 C 197.3 930.8 201.6 939.8 204.7 947.5 C 207.9 955.1 211.0 967.2 202.0 975.4 C 193.0 983.6 147.9 990.9 151.0 996.7 C 154.0 1002.5 207.8 1002.9 220.5 1010.1 C 233.3 1017.3 229.7 1031.3 227.2 1039.9 C 224.8 1048.4 220.6 1060.5 205.7 1061.4 C 190.9 1062.3 143.8 1032.9 138.1 1045.3 C 132.5 1057.8 170.0 1116.2 171.6 1136.0 C 173.2 1155.8 157.7 1160.4 147.6 1164.4 C 137.4 1168.4 122.3 1176.9 110.7 1160.0 C 99.1 1143.1 89.9 1054.3 77.9 1063.0 C 66.0 1071.7 52.7 1186.2 39.0 1212.2 C 25.4 1238.3 7.7 1224.0 -3.9 1219.4 C -15.5 1214.9 -36.3 1212.5 -30.7 1185.2 C -25.2 1157.8 33.5 1071.5 29.6 1055.5 C 25.8 1039.5 -34.9 1088.0 -53.7 1089.2 C -72.6 1090.4 -79.3 1073.7 -83.6 1062.6 C -88.0 1051.5 -96.4 1033.4 -79.7 1022.8 C -63.0 1012.1 12.2 1003.5 16.8 998.8 C 21.3 994.2 -39.7 1001.0 -52.4 994.7 C -65.1 988.3 -61.9 970.7 -59.3 960.6 C -56.7 950.6 -49.9 935.6 -36.5 934.4 C -23.2 933.3 24.3 972.0 20.9 953.9 C 17.5 935.7 -49.7 854.1 -57.0 825.3 C -64.2 796.5 -37.7 788.2 -22.7 781.0 C -7.6 773.7 16.7 759.8 33.4 781.7 C 50.1 803.6 68.5 900.6 77.5 912.4 C 86.5 924.2 80.3 863.8 87.4 852.4 Z" fill="#f9a13b"/><ellipse cx="-209.8" cy="1111.8" rx="34.2" ry="20.1" transform="rotate(159 -209.8 1111.8)" fill="#f9a13b"/><circle cx="-114.1" cy="1231.4" r="21.1" fill="#f9a13b"/><circle cx="338.0" cy="801.2" r="21.6" fill="#f9a13b"/><ellipse cx="278.2" cy="877.9" rx="31.1" ry="18.3" transform="rotate(329 278.2 877.9)" fill="#f9a13b"/><circle cx="127.7" cy="1262.8" r="15.5" fill="#f9a13b"/><circle cx="-152.3" cy="978.2" r="4.0" fill="#f9a13b" opacity=".9"/><circle cx="39.0" cy="1160.1" r="3.1" fill="#f9a13b" opacity=".9"/><circle cx="255.3" cy="1035.8" r="4.8" fill="#f9a13b" opacity=".9"/><circle cx="310.8" cy="965.5" r="4.3" fill="#f9a13b" opacity=".9"/><circle cx="106.9" cy="1331.6" r="2.4" fill="#f9a13b" opacity=".9"/></g></svg>`,
  },
  {
    cx: 1810,
    cy: 985,
    delay: 0.24,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080"><g><path d="M 1802.9 1237.1 C 1792.0 1266.3 1773.7 1257.0 1761.4 1254.7 C 1749.0 1252.5 1727.9 1256.2 1728.8 1223.6 C 1729.7 1191.1 1770.5 1075.7 1767.0 1059.5 C 1763.5 1043.3 1723.5 1117.0 1707.8 1126.3 C 1692.1 1135.6 1679.9 1123.2 1672.5 1115.4 C 1665.2 1107.6 1655.0 1094.4 1663.7 1079.6 C 1672.4 1064.8 1727.6 1035.3 1724.7 1026.5 C 1721.8 1017.8 1662.4 1030.5 1646.2 1026.9 C 1629.9 1023.3 1628.1 1013.0 1627.2 1005.1 C 1626.4 997.3 1624.3 985.3 1641.0 979.8 C 1657.6 974.2 1730.3 982.8 1727.2 971.8 C 1724.0 960.7 1640.5 928.5 1622.3 913.3 C 1604.2 898.1 1613.9 888.3 1618.2 880.4 C 1622.5 872.5 1628.0 860.6 1648.0 866.0 C 1668.1 871.3 1729.6 915.3 1738.4 912.6 C 1747.3 910.0 1703.9 865.7 1701.0 850.1 C 1698.1 834.4 1711.4 823.8 1720.9 818.7 C 1730.4 813.6 1746.2 806.5 1758.0 819.3 C 1769.7 832.1 1781.7 899.6 1791.4 895.5 C 1801.2 891.5 1806.4 813.9 1816.7 795.1 C 1827.0 776.4 1842.4 780.7 1853.2 783.0 C 1864.0 785.2 1880.2 789.8 1881.7 808.8 C 1883.2 827.8 1854.7 891.9 1862.1 896.9 C 1869.5 902.0 1910.2 847.5 1926.2 839.0 C 1942.2 830.5 1951.7 839.6 1957.9 846.2 C 1964.0 852.7 1976.2 860.6 1963.2 878.2 C 1950.1 895.8 1873.9 945.1 1879.5 951.8 C 1885.0 958.6 1972.8 919.8 1996.5 918.8 C 2020.2 917.9 2019.6 935.7 2021.5 946.0 C 2023.4 956.2 2030.2 971.6 2007.9 980.3 C 1985.5 989.0 1893.8 989.7 1887.5 998.0 C 1881.1 1006.3 1955.5 1019.7 1969.9 1030.1 C 1984.3 1040.5 1977.6 1052.6 1974.0 1060.4 C 1970.4 1068.2 1965.9 1081.1 1948.3 1076.9 C 1930.6 1072.7 1873.8 1026.9 1868.1 1035.3 C 1862.3 1043.8 1909.0 1107.5 1913.9 1127.5 C 1918.8 1147.5 1905.5 1151.3 1897.4 1155.5 C 1889.2 1159.6 1876.8 1164.9 1865.0 1152.3 C 1853.2 1139.8 1836.8 1065.8 1826.4 1079.9 C 1816.1 1094.1 1813.7 1208.0 1802.9 1237.1 Z" fill="#ee1a80"/><circle cx="1979.5" cy="1136.1" r="13.4" fill="#ee1a80"/><ellipse cx="1624.0" cy="720.0" rx="45.2" ry="26.6" transform="rotate(235 1624.0 720.0)" fill="#ee1a80"/><circle cx="2057.9" cy="1004.2" r="10.8" fill="#ee1a80"/><circle cx="2040.1" cy="1079.1" r="21.4" fill="#ee1a80"/><circle cx="2053.5" cy="753.5" r="20.7" fill="#ee1a80"/><circle cx="1951.0" cy="708.8" r="3.4" fill="#ee1a80" opacity=".9"/><circle cx="1833.5" cy="1264.9" r="1.6" fill="#ee1a80" opacity=".9"/><circle cx="1643.9" cy="1149.4" r="4.6" fill="#ee1a80" opacity=".9"/><circle cx="1865.4" cy="1246.8" r="4.8" fill="#ee1a80" opacity=".9"/><circle cx="1875.0" cy="1194.4" r="2.3" fill="#ee1a80" opacity=".9"/><circle cx="1505.9" cy="1282.0" r="3.7" fill="#ee1a80" opacity=".9"/><circle cx="2137.3" cy="1016.8" r="1.7" fill="#ee1a80" opacity=".9"/><circle cx="2230.6" cy="894.4" r="3.2" fill="#ee1a80" opacity=".9"/><circle cx="1759.3" cy="605.4" r="4.6" fill="#ee1a80" opacity=".9"/></g></svg>`,
  },
  {
    cx: 700,
    cy: 35,
    delay: 0.32,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080"><g><path d="M 781.4 21.0 C 787.2 25.4 786.5 33.5 785.2 38.8 C 783.8 44.1 779.5 50.8 773.3 52.6 C 767.1 54.3 749.6 43.9 747.7 49.1 C 745.9 54.2 761.1 75.4 762.0 83.5 C 763.0 91.7 757.6 95.6 753.4 97.9 C 749.2 100.2 742.7 103.1 736.7 97.5 C 730.7 91.8 720.4 60.5 717.6 64.2 C 714.8 68.0 723.4 109.2 719.8 119.9 C 716.3 130.6 703.7 129.2 696.4 128.2 C 689.0 127.3 677.7 124.7 675.8 114.2 C 673.9 103.7 695.8 62.1 684.9 65.1 C 673.9 68.1 627.0 122.7 610.0 132.2 C 592.9 141.8 587.9 129.0 582.7 122.6 C 577.6 116.2 565.9 108.9 579.1 94.0 C 592.2 79.0 653.4 44.1 661.8 32.8 C 670.2 21.5 635.8 30.5 629.3 26.4 C 622.8 22.2 622.0 13.6 622.7 7.8 C 623.5 2.0 625.5 -6.9 634.0 -8.4 C 642.5 -9.8 677.3 10.8 673.8 -0.8 C 670.3 -12.4 620.4 -60.3 613.1 -77.9 C 605.8 -95.6 621.7 -101.5 630.1 -106.8 C 638.5 -112.2 651.5 -123.3 663.5 -110.0 C 675.5 -96.6 695.2 -32.2 701.8 -26.7 C 708.4 -21.1 699.8 -67.1 703.1 -76.8 C 706.4 -86.4 715.9 -85.4 721.8 -84.8 C 727.7 -84.2 737.0 -83.5 738.3 -72.9 C 739.7 -62.4 725.0 -27.8 729.8 -21.5 C 734.6 -15.1 758.3 -33.9 767.0 -34.9 C 775.6 -35.8 779.2 -31.1 781.8 -27.0 C 784.5 -22.9 788.2 -16.8 783.0 -10.3 C 777.7 -3.7 750.6 6.9 750.4 12.2 C 750.1 17.4 775.6 16.6 781.4 21.0 Z" fill="#4757c4"/><ellipse cx="622.6" cy="129.6" rx="21.0" ry="12.4" transform="rotate(129 622.6 129.6)" fill="#4757c4"/><circle cx="518.5" cy="91.7" r="11.7" fill="#4757c4"/><circle cx="595.1" cy="-18.9" r="9.7" fill="#4757c4"/><circle cx="644.8" cy="177.5" r="3.9" fill="#4757c4" opacity=".9"/><circle cx="831.1" cy="-143.1" r="4.5" fill="#4757c4" opacity=".9"/><circle cx="671.1" cy="-107.6" r="4.0" fill="#4757c4" opacity=".9"/><circle cx="672.2" cy="-153.1" r="2.4" fill="#4757c4" opacity=".9"/><circle cx="798.7" cy="115.1" r="2.9" fill="#4757c4" opacity=".9"/><circle cx="604.9" cy="-141.8" r="2.8" fill="#4757c4" opacity=".9"/><circle cx="807.7" cy="-151.7" r="3.2" fill="#4757c4" opacity=".9"/></g></svg>`,
  },
  {
    cx: 1340,
    cy: 1055,
    delay: 0.4,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080"><g><path d="M 1325.3 977.2 C 1330.2 970.9 1340.4 970.5 1347.1 971.8 C 1353.8 973.1 1362.0 978.5 1365.2 985.1 C 1368.5 991.7 1356.7 1019.9 1366.6 1011.4 C 1376.5 1002.9 1408.9 944.0 1424.6 933.8 C 1440.2 923.6 1453.1 941.0 1460.6 950.2 C 1468.1 959.3 1482.1 972.8 1469.4 988.7 C 1456.8 1004.6 1390.6 1033.6 1384.6 1045.5 C 1378.7 1057.4 1424.7 1053.9 1433.9 1060.3 C 1443.0 1066.7 1441.3 1076.9 1439.5 1083.9 C 1437.8 1090.8 1433.7 1099.7 1423.4 1102.0 C 1413.0 1104.2 1382.6 1086.3 1377.4 1097.2 C 1372.1 1108.2 1392.7 1152.4 1391.9 1167.5 C 1391.1 1182.5 1380.5 1185.2 1372.7 1187.7 C 1365.0 1190.2 1354.2 1195.5 1345.3 1182.4 C 1336.4 1169.4 1330.0 1114.5 1319.5 1109.6 C 1308.9 1104.8 1292.2 1146.6 1282.1 1153.2 C 1271.9 1159.9 1264.1 1153.8 1258.7 1149.6 C 1253.2 1145.4 1245.4 1139.6 1249.2 1127.9 C 1253.0 1116.2 1279.6 1086.5 1281.4 1079.2 C 1283.3 1071.8 1265.4 1085.6 1260.1 1083.8 C 1254.7 1082.1 1250.1 1074.1 1249.3 1068.7 C 1248.4 1063.2 1249.2 1055.9 1255.1 1051.0 C 1261.1 1046.2 1288.4 1048.0 1285.1 1039.6 C 1281.7 1031.2 1241.7 1012.0 1235.2 1000.5 C 1228.7 989.1 1239.3 977.7 1246.1 971.0 C 1252.9 964.3 1263.9 954.0 1275.8 960.4 C 1287.8 966.9 1309.7 1006.8 1317.9 1009.6 C 1326.1 1012.4 1320.4 983.5 1325.3 977.2 Z" fill="#16b9ea"/><circle cx="1387.2" cy="919.5" r="10.1" fill="#16b9ea"/><ellipse cx="1176.8" cy="1123.8" rx="16.0" ry="9.4" transform="rotate(156 1176.8 1123.8)" fill="#16b9ea"/><circle cx="1473.3" cy="1108.7" r="15.1" fill="#16b9ea"/><circle cx="1196.4" cy="1136.3" r="14.1" fill="#16b9ea"/><ellipse cx="1387.9" cy="1243.9" rx="19.8" ry="11.6" transform="rotate(73 1387.9 1243.9)" fill="#16b9ea"/><circle cx="1177.5" cy="996.8" r="2.0" fill="#16b9ea" opacity=".9"/><circle cx="1535.6" cy="1106.4" r="1.9" fill="#16b9ea" opacity=".9"/><circle cx="1378.6" cy="1200.8" r="4.5" fill="#16b9ea" opacity=".9"/><circle cx="1481.9" cy="881.1" r="4.4" fill="#16b9ea" opacity=".9"/><circle cx="1140.3" cy="1180.2" r="2.7" fill="#16b9ea" opacity=".9"/></g></svg>`,
  },
  {
    cx: 25,
    cy: 560,
    delay: 0.48,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080"><g><path d="M -77.5 545.3 C -84.2 539.4 -83.4 533.5 -81.9 529.0 C -80.5 524.5 -76.9 519.4 -68.9 518.2 C -60.9 517.1 -31.2 531.5 -33.9 522.2 C -36.6 513.0 -78.3 476.7 -85.3 462.7 C -92.2 448.7 -81.5 442.7 -75.5 438.3 C -69.5 433.9 -62.2 423.3 -49.3 436.2 C -36.3 449.1 -6.3 509.4 2.3 515.9 C 10.9 522.3 -0.0 483.0 2.3 474.8 C 4.6 466.6 11.6 466.5 16.2 466.6 C 20.7 466.7 27.0 467.9 29.6 475.5 C 32.2 483.1 25.8 510.5 31.8 512.3 C 37.8 514.1 56.9 489.5 65.8 486.3 C 74.7 483.0 81.1 488.6 85.2 493.0 C 89.3 497.4 94.2 505.2 90.5 512.9 C 86.7 520.6 57.6 537.4 62.8 539.1 C 68.1 540.8 109.8 522.6 122.1 523.2 C 134.4 523.9 135.9 535.8 136.8 543.0 C 137.8 550.1 139.8 561.7 127.8 565.9 C 115.8 570.1 71.6 562.7 64.9 568.1 C 58.2 573.6 84.0 590.8 87.6 598.4 C 91.2 606.0 89.1 610.2 86.6 613.6 C 84.0 617.1 80.3 621.1 72.3 619.0 C 64.3 616.9 36.9 582.6 38.4 600.9 C 40.0 619.2 78.5 703.4 81.4 728.7 C 84.4 754.1 66.0 750.9 56.3 753.0 C 46.6 755.1 31.1 765.6 23.3 741.5 C 15.5 717.5 16.4 623.8 9.4 608.7 C 2.4 593.7 -10.9 644.1 -18.7 651.3 C -26.6 658.5 -33.1 654.6 -37.9 651.9 C -42.6 649.3 -49.9 646.0 -47.4 635.4 C -44.9 624.7 -21.4 593.4 -22.8 588.0 C -24.2 582.6 -48.1 601.7 -55.6 602.9 C -63.2 604.1 -66.2 598.7 -67.9 595.0 C -69.5 591.3 -69.7 585.7 -65.4 580.6 C -61.0 575.5 -39.7 570.1 -41.7 564.3 C -43.7 558.4 -70.8 551.2 -77.5 545.3 Z" fill="#2fb454"/><circle cx="4.0" cy="396.7" r="6.4" fill="#2fb454"/><ellipse cx="33.7" cy="378.7" rx="17.4" ry="10.2" transform="rotate(276 33.7 378.7)" fill="#2fb454"/><circle cx="233.5" cy="587.3" r="10.3" fill="#2fb454"/><circle cx="68.3" cy="700.0" r="13.1" fill="#2fb454"/><circle cx="-47.6" cy="343.6" r="15.6" fill="#2fb454"/><circle cx="-87.3" cy="626.1" r="3.4" fill="#2fb454" opacity=".9"/><circle cx="157.5" cy="531.4" r="2.7" fill="#2fb454" opacity=".9"/><circle cx="-127.4" cy="536.4" r="2.7" fill="#2fb454" opacity=".9"/><circle cx="-116.0" cy="452.3" r="3.3" fill="#2fb454" opacity=".9"/><circle cx="73.8" cy="321.0" r="4.8" fill="#2fb454" opacity=".9"/><circle cx="143.6" cy="710.5" r="2.1" fill="#2fb454" opacity=".9"/><circle cx="-10.4" cy="356.3" r="2.2" fill="#2fb454" opacity=".9"/></g></svg>`,
  },
  {
    cx: 1905,
    cy: 540,
    delay: 0.56,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080"><g><path d="M 1979.9 564.6 C 1984.7 571.7 1981.5 576.8 1978.9 580.6 C 1976.4 584.4 1972.4 590.4 1964.4 587.6 C 1956.5 584.7 1928.1 552.5 1931.4 563.5 C 1934.8 574.6 1979.4 634.5 1984.5 653.8 C 1989.6 673.0 1971.3 675.4 1962.0 678.9 C 1952.7 682.4 1937.2 690.5 1928.6 674.7 C 1919.9 658.8 1916.4 591.3 1910.1 583.8 C 1903.7 576.3 1896.6 621.1 1890.5 629.5 C 1884.4 637.9 1878.3 635.7 1873.7 634.1 C 1869.1 632.6 1862.2 631.8 1862.9 620.4 C 1863.6 609.1 1882.8 569.9 1877.8 566.1 C 1872.8 562.3 1843.6 594.2 1833.0 597.5 C 1822.4 600.7 1817.3 591.4 1814.0 585.7 C 1810.8 580.0 1804.7 571.1 1813.4 563.4 C 1822.1 555.6 1866.3 545.9 1866.4 539.0 C 1866.5 532.1 1823.4 527.4 1813.8 521.8 C 1804.2 516.2 1807.4 510.0 1808.7 505.4 C 1809.9 500.7 1810.8 493.0 1821.5 493.8 C 1832.1 494.5 1866.9 510.6 1872.4 509.9 C 1878.0 509.2 1856.9 495.0 1854.6 489.4 C 1852.3 483.8 1855.9 479.1 1858.9 476.6 C 1861.8 474.1 1867.2 472.2 1872.1 474.2 C 1877.1 476.2 1885.2 495.5 1888.4 488.8 C 1891.7 482.0 1887.7 444.6 1891.8 433.8 C 1895.9 423.0 1906.1 423.7 1913.0 424.1 C 1919.9 424.4 1931.1 425.1 1933.1 436.0 C 1935.0 446.9 1918.0 491.4 1924.8 489.4 C 1931.5 487.4 1961.0 433.9 1973.6 424.1 C 1986.2 414.3 1994.4 425.1 2000.3 430.6 C 2006.2 436.0 2018.5 442.5 2009.1 456.6 C 1999.6 470.8 1947.8 508.0 1943.5 515.4 C 1939.1 522.8 1974.5 501.4 1982.9 501.0 C 1991.4 500.6 1993.1 508.4 1994.1 512.9 C 1995.2 517.5 1996.3 524.4 1989.0 528.5 C 1981.7 532.6 1951.9 531.6 1950.4 537.6 C 1948.9 543.6 1975.2 557.4 1979.9 564.6 Z" fill="#b55fc9"/><circle cx="2048.5" cy="589.7" r="8.5" fill="#b55fc9"/><circle cx="1867.0" cy="712.6" r="14.0" fill="#b55fc9"/><circle cx="2055.6" cy="650.0" r="9.4" fill="#b55fc9"/><circle cx="1815.3" cy="472.9" r="3.4" fill="#b55fc9" opacity=".9"/><circle cx="2075.3" cy="564.9" r="4.8" fill="#b55fc9" opacity=".9"/><circle cx="2021.0" cy="395.0" r="3.9" fill="#b55fc9" opacity=".9"/><circle cx="1958.8" cy="365.4" r="4.0" fill="#b55fc9" opacity=".9"/><circle cx="1754.3" cy="622.1" r="3.7" fill="#b55fc9" opacity=".9"/></g></svg>`,
  },
  {
    cx: 1275,
    cy: 45,
    delay: 0.64,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080"><g><path d="M 1195.1 154.6 C 1179.2 163.8 1170.5 150.4 1163.8 143.1 C 1157.0 135.9 1143.1 125.2 1154.9 110.9 C 1166.7 96.6 1229.1 66.5 1234.7 57.3 C 1240.3 48.2 1197.6 58.9 1188.3 56.0 C 1179.1 53.0 1179.3 45.0 1179.3 39.6 C 1179.4 34.2 1181.3 26.7 1188.7 23.4 C 1196.0 20.2 1221.9 24.6 1223.5 19.9 C 1225.1 15.3 1202.0 2.3 1198.3 -4.7 C 1194.6 -11.7 1198.0 -18.3 1201.3 -22.1 C 1204.6 -26.0 1209.8 -30.9 1218.1 -27.9 C 1226.3 -24.8 1246.8 9.3 1250.8 -3.6 C 1254.8 -16.6 1239.3 -85.6 1242.0 -105.3 C 1244.7 -125.0 1258.5 -121.4 1267.2 -121.8 C 1275.8 -122.3 1289.4 -127.6 1293.8 -107.8 C 1298.2 -88.1 1289.6 -12.5 1293.3 -3.4 C 1297.1 5.8 1308.6 -45.0 1316.2 -52.9 C 1323.8 -60.7 1333.4 -54.1 1338.9 -50.2 C 1344.3 -46.4 1352.8 -40.9 1349.0 -29.8 C 1345.1 -18.7 1311.2 7.2 1315.8 16.6 C 1320.3 25.9 1364.4 21.4 1376.1 26.1 C 1387.8 30.8 1386.2 38.6 1385.9 44.7 C 1385.7 50.8 1384.9 59.1 1374.8 62.5 C 1364.6 65.9 1329.0 62.5 1325.0 65.2 C 1320.9 67.8 1346.7 73.3 1350.7 78.3 C 1354.6 83.3 1351.7 91.4 1348.8 95.3 C 1345.9 99.3 1340.6 103.5 1333.0 102.0 C 1325.5 100.6 1309.3 80.2 1303.6 86.4 C 1297.9 92.6 1302.7 128.4 1298.9 139.1 C 1295.1 149.8 1287.1 150.3 1281.0 150.6 C 1274.8 151.0 1265.6 151.6 1261.9 141.1 C 1258.3 130.6 1270.4 85.5 1259.3 87.7 C 1248.1 90.0 1211.1 145.4 1195.1 154.6 Z" fill="#f9a13b"/><circle cx="1121.2" cy="152.3" r="8.6" fill="#f9a13b"/><ellipse cx="1135.4" cy="157.0" rx="10.4" ry="6.1" transform="rotate(140 1135.4 157.0)" fill="#f9a13b"/><circle cx="1387.0" cy="108.1" r="7.4" fill="#f9a13b"/><circle cx="1264.3" cy="192.9" r="11.1" fill="#f9a13b"/><circle cx="1426.2" cy="202.3" r="3.0" fill="#f9a13b" opacity=".9"/><circle cx="1266.9" cy="-89.1" r="2.7" fill="#f9a13b" opacity=".9"/><circle cx="1393.0" cy="32.5" r="4.3" fill="#f9a13b" opacity=".9"/><circle cx="1296.3" cy="-104.8" r="2.8" fill="#f9a13b" opacity=".9"/><circle cx="1212.8" cy="-104.8" r="3.6" fill="#f9a13b" opacity=".9"/><circle cx="1223.1" cy="160.4" r="3.5" fill="#f9a13b" opacity=".9"/><circle cx="1297.0" cy="186.3" r="2.5" fill="#f9a13b" opacity=".9"/></g></svg>`,
  },
];

let paintSplashBaseImg: HTMLImageElement | null = null;
let paintSplashSplatImgs: (HTMLImageElement | null)[] = [];
let paintSplashLoading = false;

function loadSvgAsImage(svgText: string, onLoad?: () => void): HTMLImageElement | null {
  if (typeof window === "undefined") return null;
  const blob = new Blob([svgText], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.onload = () => {
    URL.revokeObjectURL(url);
    onLoad?.();
  };
  img.onerror = () => {
    URL.revokeObjectURL(url);
  };
  img.src = url;
  return img;
}

function ensurePaintSplashAssets(onLoad?: () => void): boolean {
  if (typeof window === "undefined") return false;
  if (!paintSplashLoading) {
    paintSplashLoading = true;
    paintSplashBaseImg = loadSvgAsImage(PAINT_SPLASH_BASE_SVG, onLoad);
    paintSplashSplatImgs = PAINT_SPLASH_GROUPS.map((g) => loadSvgAsImage(g.svg, onLoad));
  }
  return Boolean(paintSplashBaseImg && paintSplashBaseImg.complete && paintSplashBaseImg.naturalWidth > 0);
}

function drawPaintSplashScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  transparentBg: boolean
) {
  ensurePaintSplashAssets();

  const svgW = 1920;
  const svgH = 1080;
  const scale = Math.max(w / svgW, h / svgH);
  const drawW = svgW * scale;
  const drawH = svgH * scale;
  const offsetX = (w - drawW) / 2;
  const offsetY = (h - drawH) / 2;

  ctx.save();
  if (!transparentBg) {
    ctx.fillStyle = "#171a2e";
    ctx.fillRect(0, 0, w, h);
  }

  if (paintSplashBaseImg && paintSplashBaseImg.complete && paintSplashBaseImg.naturalWidth > 0) {
    ctx.drawImage(paintSplashBaseImg, offsetX, offsetY, drawW, drawH);
  }

  // Animación pop escalonada en las manchas de pintura + leve respiración
  PAINT_SPLASH_GROUPS.forEach((grp, idx) => {
    const img = paintSplashSplatImgs[idx];
    if (!img || !img.complete || img.naturalWidth === 0) return;

    const localT = Math.max(0, t - grp.delay);
    const popProgress = clamp(localT / 0.48, 0, 1);
    const popScale = easeOutBack(popProgress);
    const breath = popProgress >= 1 ? 1 + Math.sin(t * 1.4 + idx * 0.9) * 0.015 : 1;
    const finalScale = Math.max(0.001, popScale * breath);

    const pivotX = offsetX + grp.cx * scale;
    const pivotY = offsetY + grp.cy * scale;

    ctx.save();
    ctx.globalAlpha = clamp(popProgress * 1.6, 0, 1);
    ctx.translate(pivotX, pivotY);
    ctx.scale(finalScale, finalScale);
    ctx.translate(-pivotX, -pivotY);
    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
    ctx.restore();
  });

  ctx.restore();
}

// Exact palm silhouette supplied by the user as SVG (original viewBox 374x581).
const RETRO_PALM_PATH_DATA = `M1590 5463 c0 -19 60 -166 84 -207 32 -55 109 -125 195 -176 l66 -40 -40 0 c-36 0 -100 12 -147 26 -27 8 -22 -14 17 -93 26 -52 56 -91 115 -147 44 -42 75 -76 70 -76 -5 0 -37 9 -71 21 -33 12 -62 19 -64 17 -2 -2 4 -30 13 -62 12 -46 29 -73 69 -117 29 -31 53 -59 53 -62 0 -3 -16 -1 -36 5 -20 5 -38 7 -41 4 -3 -3 0 -33 6 -67 6 -35 9 -64 7 -66 -2 -2 -20 24 -39 59 -86 153 -224 275 -382 341 -190 78 -427 77 -646 -3 -87 -31 -250 -118 -256 -136 -4 -12 194 -79 259 -89 57 -7 147 8 246 42 41 13 76 23 78 20 3 -3 -33 -36 -81 -73 l-85 -68 32 -17 c78 -39 221 -48 353 -23 l30 5 -29 -25 c-16 -13 -47 -32 -68 -42 -21 -9 -38 -20 -38 -24 0 -4 26 -19 59 -34 49 -22 73 -26 147 -26 86 -1 88 -1 68 -18 -12 -9 -30 -22 -40 -28 -15 -9 -10 -15 42 -48 49 -31 54 -36 29 -32 -223 41 -381 29 -540 -39 -118 -51 -263 -175 -345 -295 -83 -122 -153 -306 -166 -438 l-7 -65 69 38 c161 90 217 145 280 281 24 51 44 99 44 106 0 9 3 8 11 -2 6 -9 7 -52 3 -113 l-6 -98 28 13 c83 35 157 105 230 213 l46 70 -6 -54 c-4 -30 -10 -67 -13 -82 -3 -16 -2 -29 3 -29 5 0 38 15 74 33 51 25 75 45 114 97 l48 64 -7 -53 c-7 -50 -6 -53 11 -47 51 20 254 76 273 76 20 0 17 -6 -27 -57 -232 -271 -395 -661 -463 -1108 -17 -112 -21 -186 -21 -370 0 -240 17 -418 62 -655 31 -161 35 -175 175 -715 72 -278 79 -396 29 -470 l-23 -35 562 0 562 1 -70 23 c-239 77 -407 230 -538 492 -182 361 -321 738 -386 1044 -50 235 -56 294 -56 570 0 291 11 379 74 598 64 223 187 463 314 616 l41 48 13 -38 c19 -54 53 -281 53 -353 0 -33 4 -62 8 -65 5 -3 23 4 41 15 42 25 49 19 23 -19 -38 -53 -62 -129 -62 -198 l0 -66 38 29 c51 40 93 65 98 60 2 -2 -18 -37 -45 -78 -62 -93 -90 -165 -98 -246 l-6 -63 84 39 c137 65 143 63 66 -16 -123 -125 -160 -201 -178 -364 -6 -55 -9 -102 -7 -104 8 -8 135 75 204 134 141 119 247 281 300 456 21 74 26 111 27 205 1 168 -39 298 -138 450 -47 74 -46 77 17 28 42 -33 58 -30 58 10 0 50 16 55 29 10 22 -72 57 -132 100 -171 23 -20 45 -37 50 -37 5 0 12 34 16 75 4 41 10 75 14 75 3 0 15 -33 25 -72 25 -101 68 -187 123 -248 l47 -53 18 72 c9 39 26 90 36 113 l19 43 6 -97 c8 -105 34 -202 69 -260 13 -20 54 -71 92 -113 51 -57 71 -73 77 -63 17 31 31 197 26 298 -22 377 -230 666 -553 770 -51 16 -121 32 -158 36 -36 4 -63 10 -61 14 3 5 36 14 75 21 l69 12 -29 34 c-17 18 -30 36 -30 38 0 2 29 -7 65 -20 64 -25 151 -32 203 -19 21 6 20 9 -29 61 -28 30 -49 56 -47 59 3 2 43 -14 89 -36 95 -45 182 -65 246 -55 l43 6 -28 42 c-16 23 -42 65 -58 92 -25 44 -26 48 -7 35 120 -85 182 -122 225 -135 58 -17 288 -22 288 -6 0 6 -39 51 -86 101 -127 133 -257 214 -429 266 -47 15 -92 19 -205 18 -136 0 -150 -2 -227 -30 -100 -37 -169 -79 -259 -155 -38 -32 -70 -57 -71 -55 -1 1 6 25 17 53 37 97 53 186 53 293 0 155 -34 263 -129 406 -104 158 -289 292 -488 353 -77 24 -76 24 -76 14z`;
let retroPalmPath: Path2D | null = null;
function drawRetroPalmSvg(ctx: CanvasRenderingContext2D, baseX: number, baseY: number, height: number, flip = 1) {
  try {
    if (typeof Path2D === "undefined") return;
    retroPalmPath ||= new Path2D(RETRO_PALM_PATH_DATA);
    const unit = height / 5810;
    ctx.save();
    ctx.translate(baseX, baseY);
    ctx.scale(unit * flip, -unit);
    ctx.fillStyle = "#090719";
    ctx.shadowColor = "#ff4fc8";
    ctx.shadowBlur = height * 0.018;
    ctx.fill(retroPalmPath);
    ctx.restore();
  } catch { /* Keep the rest of the preset usable if Path2D is unavailable. */ }
}

function drawCrownIcon(ctx: CanvasRenderingContext2D, r: number, primary: string, drawP: number) {
  ctx.save();
  ctx.strokeStyle = primary;
  ctx.fillStyle = `${primary}26`;
  ctx.lineWidth = Math.max(3, r * 0.08);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  const pts: [number, number][] = [
    [-r * 0.85, r * 0.55],
    [-r * 0.95, -r * 0.35],
    [-r * 0.42, r * 0.08],
    [0, -r * 0.65],
    [r * 0.42, r * 0.08],
    [r * 0.95, -r * 0.35],
    [r * 0.85, r * 0.55],
  ];
  ctx.beginPath();
  pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
  ctx.closePath();
  if (drawP > 0.5) ctx.fill();
  ctx.stroke();

  ctx.fillStyle = primary;
  ctx.fillRect(-r * 0.82, r * 0.68, r * 1.64, Math.max(4, r * 0.1));
  ctx.restore();
}

function drawBellIcon(ctx: CanvasRenderingContext2D, r: number, ringAngle: number, glowColor: string) {
  ctx.save();
  ctx.rotate(ringAngle);
  ctx.fillStyle = "#f8fafc";
  ctx.shadowColor = glowColor;
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.arc(0, -r * 0.15, r * 0.55, Math.PI, 0, false);
  ctx.lineTo(r * 0.72, r * 0.45);
  ctx.lineTo(-r * 0.72, r * 0.45);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, r * 0.62, r * 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Decorative art-direction pass: each preset gets its own layered identity. */
function drawPresetDetailLayer(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, preset: PresetConfig, primary: string, secondary: string) {
  if (preset.id === "space-journey" || preset.id === "paint-splash") return;
  const m = Math.min(w, h);
  const glow = (x: number, y: number, r: number, color: string, alpha = 0.35) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `${color}${Math.round(alpha * 255).toString(16).padStart(2, '0')}`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(x-r, y-r, r*2, r*2);
  };
  const line = (x1:number,y1:number,x2:number,y2:number,color:string,width=2,alpha=.5) => {
    ctx.save(); ctx.globalAlpha=alpha; ctx.strokeStyle=color; ctx.lineWidth=width; ctx.shadowColor=color; ctx.shadowBlur=12;
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke(); ctx.restore();
  };
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  switch (preset.id) {
    case 'neon-gaming': {
      glow(w*.12,h*.18,m*.38,primary,.45); glow(w*.88,h*.82,m*.38,secondary,.42);
      for(let i=0;i<9;i++){ const x=((i*137+t*70)%(w+180))-90; line(x,0,x-m*.34,h, i%2?secondary:primary, 2+(i%3),.25); }
      for(let i=0;i<14;i++){ const x=(i*83)%w,y=(i*47)%h; ctx.fillStyle=i%2?primary:secondary; ctx.globalAlpha=.5; ctx.fillRect(x,y, m*.018,m*.018); }
      break;
    }
    case 'tech-circle': case 'futuristic-hud': {
      ctx.translate(w/2,h/2);
      for(let ring=0;ring<5;ring++){ctx.save();ctx.rotate(t*(ring%2?-.12:.16)+ring*.4);ctx.strokeStyle=ring%2?secondary:primary;ctx.globalAlpha=.5-ring*.065;ctx.lineWidth=Math.max(2,m*.003);ctx.setLineDash([m*(.04+ring*.012),m*.018]);ctx.beginPath();ctx.arc(0,0,m*(.24+ring*.075),ring*.55,Math.PI*1.8+ring*.55);ctx.stroke();ctx.restore();}
      for(let i=0;i<32;i++){const a=i*Math.PI/16;const r=m*.43;line(Math.cos(a)*r,Math.sin(a)*r,Math.cos(a)*(r+m*.035),Math.sin(a)*(r+m*.035),i%2?primary:secondary,2,.6);}
      ctx.restore(); break;
    }
    case 'cyber-vibes': {
      for(let i=0;i<18;i++){const y=(i/18)*h; const shift=Math.sin(t*2+i)*m*.025; line(0,y,w,y+shift,i%2?primary:secondary,1,.24);}
      for(let i=0;i<8;i++){const x=((i*151+t*95)%(w+m*.3))-m*.15; line(x,0,x+m*.22,h,primary,3,.22);}
      glow(w*.5,h*.5,m*.48,secondary,.24); break;
    }
    case 'pixel-power': {
      const cell=Math.max(12,m*.055); for(let i=0;i<42;i++){const col=(i*7)%18,row=(i*11)%9,x=(col/18)*w,y=(row/9)*h; const pulse=.25+.5*Math.abs(Math.sin(t*2+i));ctx.globalAlpha=pulse*.6;ctx.fillStyle=i%3?primary:secondary;ctx.fillRect(x,y,cell*(i%4===0?2:1),cell*(i%5===0?2:1));ctx.fillStyle='#fff';ctx.fillRect(x+cell*.18,y+cell*.18,cell*.12,cell*.12);}
      break;
    }
    case 'anime-style': {
      glow(w*.76,h*.2,m*.28,'#fff1b8',.5); for(let i=0;i<34;i++){const x=((i*97+t*(12+i%4)*3)%(w+40))-20;const y=((i*61+t*(18+i%5)*2)%(h+30))-15;ctx.save();ctx.translate(x,y);ctx.rotate(t*.7+i);ctx.fillStyle=i%2?'#f9a8d4':'#fff1f2';ctx.globalAlpha=.7;ctx.beginPath();ctx.ellipse(0,0,m*.009,m*.004,0,0,Math.PI*2);ctx.fill();ctx.restore();}
      line(0,h*.78,w,h*.78,'#fff',2,.18); break;
    }
    case 'royal-intro': {
      glow(w/2,h*.45,m*.5,'#fbbf24',.28); ctx.strokeStyle='#fcd878';ctx.lineWidth=Math.max(2,m*.004);ctx.globalAlpha=.6;ctx.beginPath();ctx.ellipse(w/2,h*.52,m*.36,m*.43,0,Math.PI,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.ellipse(w/2,h*.52,m*.42,m*.48,0,Math.PI,Math.PI*2);ctx.stroke();
      for(let i=0;i<38;i++){const x=(i*71)%w,y=((i*113+t*12)%h);glow(x,y,m*.018,'#fbbf24',.6);} break;
    }
    case 'smoke-reveal': {
      for(let i=0;i<16;i++){const x=w*(.08+((i*.173+Math.sin(t*.55+i)*.08)% .84));const y=h*(.18+((i*.119+Math.cos(t*.7+i)*.12)% .72));const r=m*(.09+(i%4)*.035);glow(x,y,r,i%2?secondary:primary,.2);}
      break;
    }
    case 'glitch-effect': case 'digital-scan': {
      for(let i=0;i<22;i++){const y=((i*.071+t*.18)%1)*h;const x=((i*47+Math.floor(t*12)*29)%100)/100*w;const ww=w*(.05+(i%5)*.055);ctx.globalAlpha=.38;ctx.fillStyle=i%2?primary:secondary;ctx.fillRect(x,y,ww,Math.max(2,m*.006));}
      line(0,h*(.25+Math.sin(t)*.12),w,h*(.25+Math.sin(t)*.12), '#fff',1,.35);break;
    }
    case 'neon-triangle': {
      for(let k=0;k<4;k++){const r=m*(.22+k*.09);ctx.save();ctx.translate(w/2,h/2);ctx.rotate((k%2?1:-1)*t*.08);ctx.strokeStyle=k%2?secondary:primary;ctx.lineWidth=Math.max(2,m*.004);ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=18;ctx.globalAlpha=.5;ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(r*.88,r*.7);ctx.lineTo(-r*.88,r*.7);ctx.closePath();ctx.stroke();ctx.restore();}break;
    }
    case 'cinematic-film': {
      const beam=ctx.createLinearGradient(0,0,w,h);beam.addColorStop(0,'rgba(255,255,255,0)');beam.addColorStop(.5,`${primary}25`);beam.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=beam;ctx.fillRect(0,0,w,h);
      for(let side=0;side<2;side++){const x=side?w*.86:w*.14;ctx.fillStyle='#02040b';ctx.globalAlpha=.55;ctx.fillRect(x-m*.055,0,m*.11,h);for(let y=0;y<h;y+=m*.11){ctx.fillStyle='#a5b4fc';ctx.globalAlpha=.22;ctx.fillRect(x-m*.027,y,m*.054,m*.045);}}
      break;
    }
    case 'gradient-flow': case 'liquid-style': {
      for(let i=0;i<7;i++){const x=w*(.12+((i*.21+Math.sin(t*.35+i)*.08)% .78));const y=h*(.12+((i*.17+Math.cos(t*.3+i)*.1)% .78));const r=m*(.18+(i%3)*.07);glow(x,y,r,i%2?primary:secondary,.38);}
      break;
    }
    case 'geometric': case 'dynamic-split': {
      for(let i=0;i<12;i++){const side=i%2;const x=side?w:0;const y=(i/12)*h;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(side?-1:1)*w*(.12+(i%4)*.045),y-h*.18);ctx.lineTo(x+(side?-1:1)*w*(.2+(i%3)*.04),y+h*.13);ctx.closePath();ctx.fillStyle=i%2?primary:secondary;ctx.globalAlpha=.18;ctx.fill();}
      break;
    }
    case 'paint-splash': {
      for(let i=0;i<55;i++){const x=(i*97)%w,y=(i*173)%h,r=m*(.006+(i%6)*.009);ctx.fillStyle=i%2?primary:secondary;ctx.globalAlpha=.45;ctx.beginPath();ctx.arc(x+Math.sin(t+i)*m*.012,y+Math.cos(t*.8+i)*m*.012,r,0,Math.PI*2);ctx.fill();for(let d=0;d<3;d++)line(x,y,x+Math.sin(i+d*2)*r*5,y+Math.cos(i+d*2)*r*5,i%2?primary:secondary,1,.3);}
      break;
    }
    case 'retro-wave': {
      glow(w/2,h*.48,m*.42,'#fb7185',.22);
      glow(w/2,h*.68,m*.24,'#f0abfc',.16);
      break;
    }
    case 'metal-tech': {
      for(let i=0;i<5;i++){const inset=m*(.04+i*.035);ctx.strokeStyle=i%2?secondary:primary;ctx.globalAlpha=.55-i*.07;ctx.lineWidth=Math.max(2,m*.004);ctx.strokeRect(inset,inset*.55,w-inset*2,h-inset*1.1);}
      for(let i=0;i<12;i++){const x=(i/11)*w;line(x,0,x+m*.04,h, '#dbeafe',1,.1);}break;
    }
    case 'elegant-flow': {
      for(let k=0;k<6;k++){ctx.beginPath();ctx.strokeStyle=k%2?secondary:primary;ctx.globalAlpha=.35;ctx.lineWidth=1.5+k*.5;for(let x=0;x<=w;x+=Math.max(8,w/90)){const y=h*(.5+k*.025)+Math.sin(x/w*5+t*.35+k*.8)*h*(.12+k*.012);if(!x)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.stroke();}break;
    }
    case 'hexagon': {
      for(let ring=0;ring<4;ring++){const size=m*(.16+ring*.11);ctx.strokeStyle=ring%2?secondary:primary;ctx.globalAlpha=.48;ctx.lineWidth=2;ctx.beginPath();for(let j=0;j<6;j++){const a=j*Math.PI/3+t*.035;const x=w/2+Math.cos(a)*size,y=h/2+Math.sin(a)*size;if(!j)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.closePath();ctx.stroke();}break;
    }
    case 'manga-burst': {
      for(let i=0;i<64;i++){const a=i*Math.PI/32;const inner=m*(.31+(i%4)*.025);const outer=m*1.1;line(w/2+Math.cos(a)*inner,h/2+Math.sin(a)*inner,w/2+Math.cos(a)*outer,h/2+Math.sin(a)*outer,'#111827',i%3===0?3:1,.3);}break;
    }
    case 'color-burst': {
      for(let i=0;i<34;i++){const a=i*Math.PI*2/34;const r1=m*.18,r2=m*(.38+(i%4)*.09);ctx.beginPath();ctx.moveTo(w/2+Math.cos(a)*r1,h/2+Math.sin(a)*r1);ctx.lineTo(w/2+Math.cos(a+.025)*r2,h/2+Math.sin(a+.025)*r2);ctx.lineTo(w/2+Math.cos(a-.025)*r2,h/2+Math.sin(a-.025)*r2);ctx.closePath();ctx.fillStyle=i%2?primary:secondary;ctx.globalAlpha=.22;ctx.fill();}glow(w/2,h/2,m*.35,primary,.24);break;
    }
    case 'minimal-circle': {
      ctx.translate(w/2,h/2); for(let i=0;i<5;i++){ctx.save();ctx.rotate(t*(i%2?-.08:.1));ctx.strokeStyle=i%2?secondary:primary;ctx.globalAlpha=.45-i*.06;ctx.lineWidth=1.5+i*.4;ctx.setLineDash(i%2?[m*.06,m*.025]:[]);ctx.beginPath();ctx.ellipse(0,0,m*(.2+i*.075),m*(.14+i*.052),0,0,Math.PI*2);ctx.stroke();ctx.restore();}ctx.restore();break;
    }
  }
  const vignette=ctx.createRadialGradient(w/2,h/2,m*.18,w/2,h/2,Math.max(w,h)*.72);vignette.addColorStop(.55,'rgba(0,0,0,0)');vignette.addColorStop(1,'rgba(0,0,0,.32)');ctx.globalAlpha=1;ctx.fillStyle=vignette;ctx.fillRect(0,0,w,h);
  ctx.restore();
}

function drawPresetBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  preset: PresetConfig,
  primary: string,
  secondary: string,
  transparentBg = false
) {
  const minDim = Math.min(w, h);

  switch (preset.id) {
    case "space-journey":
      drawStylizedSpaceScene(ctx, w, h, t, transparentBg);
      break;

    case "anime-style":
      drawAnimeLandscape(ctx, w, h, t, primary, secondary);
      break;

    case "neon-gaming":
    case "color-burst":
      drawDiagonalShards(ctx, w, h, t, primary, secondary);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      PARTICLES.slice(0, 18).forEach((p, idx) => {
        const px = ((p.x + t * 0.02) % 1) * w;
        const py = ((p.y - t * 0.03 + 1) % 1) * h;
        ctx.fillStyle = idx % 2 === 0 ? primary : secondary;
        ctx.globalAlpha = 0.18;
        ctx.beginPath();
        ctx.arc(px, py, p.size * (minDim / 350), 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
      break;

    case "tech-circle":
    case "futuristic-hud":
      ctx.save();
      ctx.translate(w / 2, h / 2);
      [0.34, 0.43, 0.52].forEach((mult, i) => {
        ctx.save();
        ctx.rotate(t * (i % 2 === 0 ? 0.45 : -0.35) + i);
        ctx.strokeStyle = i === 1 ? secondary : primary;
        ctx.lineWidth = Math.max(2, minDim * (preset.id === "futuristic-hud" ? 0.008 : 0.005));
        ctx.shadowColor = i === 1 ? secondary : primary;
        ctx.shadowBlur = 18;
        ctx.globalAlpha = 0.65 - i * 0.12;
        ctx.setLineDash(
          preset.id === "futuristic-hud"
            ? [minDim * 0.26, minDim * 0.12]
            : [minDim * 0.16, minDim * 0.07, minDim * 0.04, minDim * 0.07]
        );
        ctx.beginPath();
        ctx.arc(0, 0, minDim * mult, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });
      ctx.restore();
      break;

    case "cyber-vibes":
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const bars = 30;
      const barW = (w * 0.76) / bars;
      const startX = w * 0.12;
      for (let i = 0; i < bars; i++) {
        const wave = Math.abs(Math.sin(t * 5.5 + i * 0.42)) * Math.cos(i * 0.15 - 1.5);
        const bh = minDim * (0.06 + Math.abs(wave) * 0.32);
        const bx = startX + i * barW;
        const grad = ctx.createLinearGradient(0, h / 2 - bh / 2, 0, h / 2 + bh / 2);
        grad.addColorStop(0, primary);
        grad.addColorStop(1, secondary);
        ctx.fillStyle = grad;
        ctx.globalAlpha = 0.28;
        ctx.fillRect(bx + 2, h / 2 - bh / 2, Math.max(2, barW - 4), bh);
      }
      ctx.restore();
      break;

    case "pixel-power": {
      ctx.save();
      const step = Math.max(20, Math.round(minDim / 16));
      PARTICLES.slice(0, 22).forEach((p, idx) => {
        const bx = Math.floor(((p.x + t * 0.04) % 1) * (w / step)) * step;
        const by = Math.floor(((p.y - t * 0.06 + 1) % 1) * (h / step)) * step;
        ctx.fillStyle = idx % 2 === 0 ? primary : secondary;
        ctx.globalAlpha = 0.35;
        ctx.fillRect(bx, by, step * 0.85, step * 0.85);
      });
      ctx.restore();
      break;
    }

    case "royal-intro":
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      PARTICLES.forEach((p) => {
        const px = ((p.x + Math.sin(t + p.phase) * 0.02 + 1) % 1) * w;
        const py = ((1 + p.y - t * p.speed) % 1) * h;
        ctx.fillStyle = primary;
        ctx.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(t * 3 + p.phase));
        ctx.beginPath();
        ctx.arc(px, py, p.size * 0.8, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
      break;

    case "smoke-reveal":
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 8; i++) {
        const cx = w * (0.2 + ((i * 0.11 + Math.sin(t * 0.7 + i) * 0.04) % 0.7));
        const cy = h * (0.35 + ((i * 0.09 + Math.cos(t * 0.6 + i) * 0.05) % 0.4));
        const r = minDim * (0.2 + (i % 3) * 0.06);
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        g.addColorStop(0, `${i % 2 === 0 ? primary : secondary}38`);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      break;

    case "glitch-effect":
    case "digital-scan":
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 16; i++) {
        const gy = ((i * 0.065 + t * 0.25) % 1) * h;
        const gw = w * (0.15 + ((i * 37) % 50) / 100);
        const gx = ((i * 19 + Math.floor(t * 14) * 23) % 80) * (w / 100);
        ctx.fillStyle = i % 2 === 0 ? primary : secondary;
        ctx.globalAlpha = 0.24;
        ctx.fillRect(gx, gy, gw, Math.max(2, minDim * 0.006));
      }
      const scanY = ((t * 0.45) % 1) * h;
      const scanGrad = ctx.createLinearGradient(0, scanY - 12, 0, scanY + 12);
      scanGrad.addColorStop(0, "rgba(0,0,0,0)");
      scanGrad.addColorStop(0.5, primary);
      scanGrad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = scanGrad;
      ctx.globalAlpha = 0.55;
      ctx.fillRect(0, scanY - 12, w, 24);
      ctx.restore();
      break;

    case "neon-triangle":
      ctx.save();
      ctx.translate(w / 2, h / 2);
      [1, 0.78].forEach((sc, idx) => {
        const r = minDim * 0.36 * sc;
        ctx.strokeStyle = idx === 0 ? primary : secondary;
        ctx.lineWidth = Math.max(3, minDim * 0.008);
        ctx.shadowColor = idx === 0 ? primary : secondary;
        ctx.shadowBlur = 24;
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.lineTo(r * 0.92, r * 0.68);
        ctx.lineTo(-r * 0.92, r * 0.68);
        ctx.closePath();
        ctx.stroke();
      });
      ctx.restore();
      break;

    case "cinematic-film": {
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate(-0.32);
      const stripW = w * 1.3;
      const stripH = minDim * 0.22;
      ctx.fillStyle = "rgba(15, 23, 42, 0.75)";
      ctx.strokeStyle = `${primary}55`;
      ctx.lineWidth = 2;
      ctx.fillRect(-stripW / 2, -stripH / 2, stripW, stripH);
      ctx.strokeRect(-stripW / 2, -stripH / 2, stripW, stripH);
      ctx.fillStyle = primary;
      ctx.globalAlpha = 0.45;
      const offset = (t * 60) % 28;
      for (let x = -stripW / 2 - offset; x < stripW / 2; x += 28) {
        ctx.fillRect(x, -stripH / 2 + 6, 12, 7);
        ctx.fillRect(x, stripH / 2 - 13, 12, 7);
      }
      ctx.restore();
      break;
    }

    case "gradient-flow":
    case "liquid-style":
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const blobs = [
        { x: 0.2, y: 0.35, r: 0.28, c: primary },
        { x: 0.8, y: 0.65, r: 0.32, c: secondary },
        { x: 0.52, y: 0.22, r: 0.22, c: primary },
      ];
      blobs.forEach((b, i) => {
        const bx = w * (b.x + Math.sin(t + i) * 0.04);
        const by = h * (b.y + Math.cos(t * 0.8 + i) * 0.04);
        const rad = minDim * b.r;
        const g = ctx.createRadialGradient(bx, by, 0, bx, by, rad);
        g.addColorStop(0, `${b.c}88`);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(bx, by, rad, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
      break;

    case "geometric":
    case "dynamic-split":
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const polys = [
        { pts: [[0, 0], [w * 0.35, 0], [w * 0.15, h * 0.6]], c: primary },
        { pts: [[w, h], [w * 0.62, h], [w * 0.84, h * 0.35]], c: secondary },
        { pts: [[w * 0.72, 0], [w, 0], [w, h * 0.35]], c: primary },
      ];
      polys.forEach((poly) => {
        ctx.fillStyle = `${poly.c}26`;
        ctx.beginPath();
        poly.pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
        ctx.closePath();
        ctx.fill();
      });
      ctx.restore();
      break;

    case "paint-splash":
      drawPaintSplashScene(ctx, w, h, t, transparentBg);
      break;

    case "retro-wave": {
      ctx.save();
      const horizon = h * 0.59;
      const sunX = w * 0.5;
      const sunY = h * 0.405;
      const sunR = minDim * 0.265;
      const sunGrad = ctx.createLinearGradient(0, sunY - sunR, 0, sunY + sunR);
      sunGrad.addColorStop(0, "#fff2a6");
      sunGrad.addColorStop(0.22, "#ffb347");
      sunGrad.addColorStop(0.58, "#ff5e9c");
      sunGrad.addColorStop(1, "#a52cff");
      ctx.save();
      ctx.shadowColor = "#ff4fc8";
      ctx.shadowBlur = minDim * 0.075;
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR, Math.PI, 0);
      ctx.lineTo(sunX + sunR, sunY);
      ctx.arc(sunX, sunY, sunR, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR - 1, Math.PI, 0);
      ctx.lineTo(sunX + sunR, sunY);
      ctx.arc(sunX, sunY, sunR, 0, Math.PI);
      ctx.closePath();
      ctx.clip();
      ctx.fillStyle = "#210b39";
      const stripeStart = sunY + sunR * 0.28;
      [0.035, 0.045, 0.06, 0.078, 0.105].forEach((gap, i) => {
        const yy = stripeStart + i * sunR * 0.19;
        ctx.fillRect(sunX - sunR, yy, sunR * 2, sunR * gap);
      });
      ctx.restore();

      const palmHeight = Math.min(h * 0.42, w * 0.22);
      const palmBaseY = horizon + minDim * 0.015;
      drawRetroPalmSvg(ctx, w * 0.16, palmBaseY, palmHeight, 1);
      drawRetroPalmSvg(ctx, w * 0.84, palmBaseY, palmHeight, -1);

      const horizonGlow = ctx.createLinearGradient(0, horizon - minDim*0.055, 0, horizon + minDim*0.055);
      horizonGlow.addColorStop(0, "rgba(255,70,190,0)");
      horizonGlow.addColorStop(0.5, "rgba(255,75,190,0.34)");
      horizonGlow.addColorStop(1, "rgba(255,70,190,0)");
      ctx.fillStyle = horizonGlow;
      ctx.fillRect(0, horizon - minDim*0.055, w, minDim*0.11);

      const roadTop = horizon + minDim * 0.008;
      const roadBottom = h * 1.04;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, horizon, w, h - horizon);
      ctx.clip();
      const roadShade = ctx.createLinearGradient(0, horizon, 0, h);
      roadShade.addColorStop(0, "rgba(13,5,35,0.62)");
      roadShade.addColorStop(1, "rgba(5,3,20,0.96)");
      ctx.fillStyle = roadShade;
      ctx.fillRect(0, horizon, w, h-horizon);
      ctx.lineWidth = Math.max(1, minDim * 0.0022);
      for (let i = -12; i <= 12; i++) {
        const bottomX = w*0.5 + i*(w*0.092);
        ctx.globalAlpha = 0.58;
        ctx.strokeStyle = i%2===0 ? "#ff55cf" : "#38d9ff";
        ctx.shadowColor = ctx.strokeStyle;
        ctx.shadowBlur = minDim*0.012;
        ctx.beginPath();
        ctx.moveTo(w*0.5 + i*minDim*0.0015, roadTop);
        ctx.lineTo(bottomX, roadBottom);
        ctx.stroke();
      }
      const bandCount = 13;
      const travel = (t * 0.72) % 1;
      for (let i = 0; i < bandCount; i++) {
        const phase = (i / bandCount + travel) % 1;
        const depth = Math.pow(phase, 1.72);
        const y = roadTop + depth * (roadBottom - roadTop);
        ctx.globalAlpha = 0.2 + depth * 0.62;
        ctx.strokeStyle = i%2===0 ? "#ff5acb" : "#49dfff";
        ctx.shadowColor = ctx.strokeStyle;
        ctx.shadowBlur = minDim * (0.004 + depth*0.009);
        ctx.lineWidth = Math.max(1, minDim * (0.0015 + depth*0.002));
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      ctx.restore();
      ctx.restore();
      break;
    }

    case "metal-tech":
      ctx.save();
      ctx.strokeStyle = `${secondary}55`;
      ctx.lineWidth = 2;
      ctx.strokeRect(w * 0.14, h * 0.22, w * 0.72, h * 0.56);
      ctx.strokeStyle = primary;
      ctx.strokeRect(w * 0.16, h * 0.25, w * 0.68, h * 0.5);
      ctx.restore();
      break;

    case "elegant-flow":
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        ctx.strokeStyle = k % 2 === 0 ? primary : secondary;
        ctx.globalAlpha = 0.22;
        ctx.lineWidth = 3;
        for (let x = 0; x <= w; x += Math.max(16, Math.floor(w / 36))) {
          const y = h * 0.5 + Math.sin(x * 0.004 + t * 1.4 + k * 1.5) * (h * (0.07 + k * 0.03));
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.restore();
      break;

    case "hexagon":
      ctx.save();
      ctx.translate(w / 2, h / 2);
      [1, 0.76].forEach((sc, idx) => {
        const r = minDim * 0.34 * sc;
        ctx.strokeStyle = idx === 0 ? primary : secondary;
        ctx.lineWidth = Math.max(3, minDim * 0.007);
        ctx.shadowColor = primary;
        ctx.shadowBlur = 22;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const ang = (Math.PI / 3) * i - Math.PI / 6;
          const hx = Math.cos(ang) * r;
          const hy = Math.sin(ang) * r;
          if (i === 0) ctx.moveTo(hx, hy);
          else ctx.lineTo(hx, hy);
        }
        ctx.closePath();
        ctx.stroke();
      });
      ctx.restore();
      break;

    case "manga-burst":
      ctx.save();
      ctx.translate(w / 2, h / 2);
      const rays = 48;
      for (let i = 0; i < rays; i++) {
        const ang = (i / rays) * Math.PI * 2 + Math.sin(t * 8 + i) * 0.015;
        const innerR = minDim * (0.28 + (i % 4) * 0.035);
        const outerR = Math.max(w, h);
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * innerR, Math.sin(ang) * innerR);
        ctx.lineTo(Math.cos(ang - 0.025) * outerR, Math.sin(ang - 0.025) * outerR);
        ctx.lineTo(Math.cos(ang + 0.025) * outerR, Math.sin(ang + 0.025) * outerR);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      break;

    case "minimal-circle":
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.strokeStyle = primary;
      ctx.lineWidth = Math.max(2.5, minDim * 0.006);
      ctx.shadowColor = primary;
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.arc(0, 0, minDim * 0.34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      break;
  }
  drawPresetDetailLayer(ctx, w, h, t, preset, primary, secondary);
}

function drawAnimeLandscape(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  sunColor: string,
  sakuraColor: string
) {
  const minDim = Math.min(w, h);
  ctx.save();

  const drawCloud = (cx: number, cy: number, cw: number, ch: number) => {
    ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
    ctx.beginPath();
    roundRectPath(ctx, cx - cw / 2, cy - ch / 2, cw, ch, ch / 2);
    ctx.fill();
    ctx.beginPath();
    roundRectPath(ctx, cx - cw * 0.25, cy - ch * 1.15, cw * 0.55, ch * 0.9, ch / 2);
    ctx.fill();
  };
  const drift1 = Math.sin(t * 0.5) * (w * 0.015);
  drawCloud(w * 0.34 + drift1, h * 0.14, w * 0.18, h * 0.022);
  drawCloud(w * 0.14 - drift1, h * 0.26, w * 0.34, h * 0.028);
  drawCloud(w * 0.88 + drift1, h * 0.37, w * 0.26, h * 0.025);

  const sunX = w * 0.74;
  const sunY = h * 0.19;
  const sunR = minDim * 0.095;
  ctx.fillStyle = sunColor || "#dc2626";
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
  ctx.fill();
  drawCloud(sunX - sunR * 0.45 - drift1 * 0.8, sunY - sunR * 0.22, sunR * 3.1, sunR * 0.26);

  const fujiX = w * 0.41;
  const fujiPeakY = h * 0.41;
  const fujiBaseY = h * 0.72;
  const fujiGrad = ctx.createLinearGradient(0, fujiPeakY, 0, fujiBaseY);
  fujiGrad.addColorStop(0, "#3b82a6");
  fujiGrad.addColorStop(1, "#1e3a5f");
  ctx.fillStyle = fujiGrad;
  ctx.beginPath();
  ctx.moveTo(fujiX, fujiPeakY);
  ctx.quadraticCurveTo(fujiX - w * 0.12, h * 0.56, fujiX - w * 0.34, fujiBaseY);
  ctx.lineTo(fujiX + w * 0.34, fujiBaseY);
  ctx.quadraticCurveTo(fujiX + w * 0.12, h * 0.56, fujiX, fujiPeakY);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(fujiX, fujiPeakY);
  ctx.lineTo(fujiX - w * 0.068, h * 0.485);
  ctx.lineTo(fujiX - w * 0.035, h * 0.468);
  ctx.lineTo(fujiX - w * 0.015, h * 0.505);
  ctx.lineTo(fujiX + w * 0.012, h * 0.472);
  ctx.lineTo(fujiX + w * 0.042, h * 0.498);
  ctx.lineTo(fujiX + w * 0.072, h * 0.485);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#163d4d";
  ctx.beginPath();
  ctx.moveTo(0, h * 0.51);
  ctx.quadraticCurveTo(w * 0.18, h * 0.55, w * 0.36, h * 0.63);
  ctx.quadraticCurveTo(w * 0.65, h * 0.65, w, h * 0.47);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  const px = w * 0.78;
  const baseY = h * 0.85;
  const pagodaW = minDim * 0.25;
  const pagodaH = h * 0.4;
  const topY = baseY - pagodaH;
  ctx.fillStyle = "#0f2e3a";
  ctx.fillRect(px - 2, topY - pagodaH * 0.24, 4, pagodaH * 0.26);
  for (let r = 0; r < 6; r++) {
    const ry = topY - pagodaH * 0.2 + r * (pagodaH * 0.032);
    ctx.fillRect(px - 7, ry, 14, 2.5);
  }
  for (let tier = 0; tier < 5; tier++) {
    const ty = topY + tier * (pagodaH * 0.165);
    const rw = pagodaW * (0.68 + tier * 0.085);
    const rh = pagodaH * 0.075;
    ctx.fillRect(px - rw * 0.32, ty, rw * 0.64, pagodaH * 0.17);
    ctx.beginPath();
    ctx.moveTo(px - rw * 0.56, ty + rh * 0.4);
    ctx.quadraticCurveTo(px, ty + rh * 0.85, px + rw * 0.56, ty + rh * 0.4);
    ctx.lineTo(px + rw * 0.36, ty - rh * 0.35);
    ctx.lineTo(px - rw * 0.36, ty - rh * 0.35);
    ctx.closePath();
    ctx.fill();
  }

  const drawBlossomCluster = (cx: number, cy: number, radius: number, color: string) => {
    ctx.fillStyle = color;
    const offsets = [
      [0, 0, 1],
      [-0.65, 0.25, 0.82],
      [0.65, 0.28, 0.85],
      [-0.35, -0.45, 0.78],
      [0.38, -0.42, 0.8],
    ];
    offsets.forEach(([ox, oy, sc]) => {
      ctx.beginPath();
      ctx.arc(cx + ox * radius, cy + oy * radius, radius * sc, 0, Math.PI * 2);
      ctx.fill();
    });
  };
  drawBlossomCluster(w * 0.06, h * 0.76, minDim * 0.22, "#fbcfe8");
  drawBlossomCluster(w * 0.22, h * 0.86, minDim * 0.24, "#fce7f3");
  drawBlossomCluster(w * 0.02, h * 0.94, minDim * 0.25, "#fff1f2");
  drawBlossomCluster(w * 0.93, h * 0.75, minDim * 0.23, sakuraColor || "#f472b6");
  drawBlossomCluster(w * 0.76, h * 0.85, minDim * 0.24, "#fb7185");
  drawBlossomCluster(w * 0.56, h * 0.95, minDim * 0.22, "#fda4af");

  PARTICLES.slice(0, 24).forEach((p, idx) => {
    const ppx = ((p.x + t * 0.06 + Math.sin(t * 2 + idx) * 0.02) % 1) * w;
    const ppy = ((p.y + t * 0.08) % 1) * h;
    ctx.save();
    ctx.translate(ppx, ppy);
    ctx.rotate(t * 2.2 + idx);
    ctx.fillStyle = idx % 2 === 0 ? "#fda4af" : "#ffffff";
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.size * 1.15, p.size * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  ctx.restore();
}

function renderCompositionFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  duration: number,
  opts: RenderOptions
) {
  const {
    preset,
    title,
    subtitle,
    primary,
    secondary,
    bgTop,
    bgBottom,
    transparentBg,
    isExporting,
    font,
    glowIntensity,
    textX,
    textY,
    textScale,
    skewDeg,
    letterSpacing,
    textAnim,
    titleColorMode,
    titleColor,
    subtitleColorMode,
    subtitleColor,
    textStyle,
    titleLineSpacing = 20,
    subtitleSpacing = 0,
    logo,
    logoX,
    logoY,
    logoScale,
    logoRot,
    logoAnim,
    logoEffect,
    logoEffectColor,
    logoEffectBlur,
    logoLineGlow = true,
    includeOutro,
    ctaText,
    ctaColor1,
    ctaColor2,
    ctaFont,
    ctaX,
    ctaY,
    ctaScale,
    ctaShowBell,
    showTitle = true,
    showLogo = true,
  } = opts;

  const minDim = Math.min(w, h);
  const progress = clamp(t / Math.max(0.1, duration), 0, 1);

  const titleWeight = showTitle ? 0.48 : 0;
  const logoWeight = showLogo ? 0.28 : 0;
  const ctaWeight = includeOutro ? 0.24 : 0;
  const activeWeight = titleWeight + logoWeight + ctaWeight;
  const s1End = activeWeight > 0 ? titleWeight / activeWeight : 0;
  const s2End = activeWeight > 0 ? (titleWeight + logoWeight) / activeWeight : 0;

  ctx.clearRect(0, 0, w, h);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  ctx.filter = "none";
  ctx.setLineDash([]);

  // 1. Background or Transparent Checkerboard
  if (transparentBg) {
    if (!isExporting) {
      ctx.save();
      const sq = Math.max(16, Math.round(minDim / 24));
      ctx.fillStyle = "#161f33";
      for (let y = 0; y < h; y += sq) {
        for (let x = 0; x < w; x += sq) {
          if ((Math.floor(x / sq) + Math.floor(y / sq)) % 2 === 0) {
            ctx.fillRect(x, y, sq, sq);
          }
        }
      }
      ctx.restore();
    }
  } else {
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, bgTop);
    bg.addColorStop(1, bgBottom);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    if (preset.id !== "anime-style" && preset.id !== "manga-burst" && preset.id !== "space-journey") {
      const radial = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.65);
      radial.addColorStop(0, `${primary}2e`);
      radial.addColorStop(0.5, `${secondary}1c`);
      radial.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = radial;
      ctx.fillRect(0, 0, w, h);
    }
  }

  const isLightTheme = (preset.id === "anime-style" || preset.id === "manga-burst") && !transparentBg;

  // 2. Preset Scenic Layer
  drawPresetBackdrop(ctx, w, h, t, preset, primary, secondary, transparentBg);

  // 3. SCENE 1: HERO TITLE
  if (showTitle && progress < s1End) {
    const localP = progress / s1End;
    const enter = easeOutBack(localP * 2.4);
    const animP = easeOutCubic(localP * 2.15);
    const exit = localP > 0.82 ? 1 - (localP - 0.82) / 0.18 : 1;
    const animAlpha = textAnim === "fade" ? animP : 1;
    const alpha = clamp(exit * animAlpha, 0, 1);

    ctx.save();
    ctx.globalAlpha = alpha;
    let animX = 0, animY = 0, animScale = 1, animRotation = 0;
    if (textAnim === "pop") animScale = 0.82 + 0.18 * enter;
    if (textAnim === "zoom-in") animScale = 0.18 + 0.82 * animP;
    if (textAnim === "slide-up" || textAnim === "rise") animY = minDim * (1 - animP) * 0.34;
    if (textAnim === "slide-left") animX = -w * (1 - animP) * 0.42;
    if (textAnim === "bounce") { animScale = 0.72 + 0.28 * easeOutBack(localP * 1.8); animY = Math.sin((1-animP)*Math.PI*2) * minDim * .035 * (1-animP); }
    if (textAnim === "glitch" && localP < .42) animX = Math.sin(localP * 95) * minDim * .012 * (1 - localP * 2);
    ctx.translate((textX / 100) * w + animX, (textY / 100) * h + animY);
    ctx.rotate(animRotation);
    ctx.scale(textScale * animScale, textScale * animScale);
    if (textAnim === "rise") ctx.filter = `blur(${Math.max(0, (1-animP)*8)}px)`;
    if (skewDeg !== 0) {
      ctx.rotate((skewDeg * Math.PI) / 180);
    }

    if (preset.id === "neon-gaming" || preset.id === "cyber-vibes") {
      const dSize = minDim * 0.4 * enter;
      ctx.save();
      ctx.rotate(Math.PI / 4);
      ctx.strokeStyle = secondary;
      ctx.lineWidth = Math.max(3, minDim * 0.008);
      ctx.shadowColor = secondary;
      ctx.shadowBlur = glowIntensity;
      ctx.strokeRect(-dSize / 2 - 9, -dSize / 2 - 9, dSize + 18, dSize + 18);

      ctx.strokeStyle = primary;
      ctx.shadowColor = primary;
      ctx.strokeRect(-dSize / 2, -dSize / 2, dSize, dSize);
      ctx.restore();
    }

    const rawTitle = (title || "YOUR CHANNEL").trim();
    const shownTitle =
      textAnim === "typewriter"
        ? rawTitle.slice(0, Math.max(1, Math.ceil(rawTitle.length * clamp(localP * 2.2, 0, 1))))
        : rawTitle;

    const words = shownTitle.split(/\s+/);
    const line1 = words.length > 1 ? words.slice(0, Math.ceil(words.length / 2)).join(" ") : words[0];
    const line2 = words.length > 1 ? words.slice(Math.ceil(words.length / 2)).join(" ") : "";

    const baseFontSize = Math.round(minDim * (line2 ? 0.092 : 0.105) * (textStyle === "minimal" ? 0.88 : 1));
    ctx.font = `900 ${baseFontSize}px "${font}", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.letterSpacing = `${letterSpacing}px`;

    const waveOffset =
      textAnim === "letter-wave" ? Math.sin(localP * Math.PI * 3) * (baseFontSize * 0.08) * (1 - localP) : 0;
    const titleLineGap = baseFontSize * (0.78 + titleLineSpacing / 100);
    const titleBlockCenterY = textStyle === "subtitle-top" || textStyle === "badge" ? baseFontSize * 0.4 : -baseFontSize * 0.01;
    const titleLine1Y = line2 ? titleBlockCenterY - titleLineGap / 2 : -minDim * 0.02;
    const titleLine2Y = titleBlockCenterY + titleLineGap / 2;

    const resolvedLine1Fill =
      titleColorMode === "custom" ? titleColor : isLightTheme ? "#0f172a" : "#ffffff";

    ctx.save();
    if (isLightTheme || preset.id === "space-journey") {
      ctx.strokeStyle = isLightTheme ? "#ffffff" : "#0b0724";
      ctx.lineWidth = Math.max(4, baseFontSize * 0.12);
      ctx.lineJoin = "round";
      ctx.strokeText(line1, 0, titleLine1Y + waveOffset, w * 0.84);
      ctx.fillStyle = resolvedLine1Fill;
    } else {
      ctx.shadowColor = primary;
      ctx.shadowBlur = glowIntensity;
      ctx.fillStyle = resolvedLine1Fill;
    }
    ctx.fillText(line1, 0, titleLine1Y + waveOffset, w * 0.84);
    ctx.restore();

    if (line2) {
      ctx.save();
      if (isLightTheme) {
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = Math.max(4, baseFontSize * 0.12);
        ctx.lineJoin = "round";
        ctx.strokeText(line2, 0, titleLine2Y - waveOffset, w * 0.84);
        ctx.fillStyle = titleColorMode === "custom" ? titleColor : primary;
      } else {
        if (preset.id === "space-journey") {
          ctx.strokeStyle = "#0b0724";
          ctx.lineWidth = Math.max(4, baseFontSize * 0.12);
          ctx.lineJoin = "round";
          ctx.strokeText(line2, 0, titleLine2Y - waveOffset, w * 0.84);
        }
        if (titleColorMode === "custom") {
          ctx.fillStyle = titleColor;
        } else {
          const tGrad = ctx.createLinearGradient(-w * 0.25, 0, w * 0.25, 0);
          tGrad.addColorStop(0, primary);
          tGrad.addColorStop(0.5, "#e879f9");
          tGrad.addColorStop(1, secondary);
          ctx.fillStyle = tGrad;
        }
        ctx.shadowColor = secondary;
        ctx.shadowBlur = glowIntensity;
      }
      ctx.fillText(line2, 0, titleLine2Y - waveOffset, w * 0.84);
      ctx.restore();
    }

    if (subtitle.trim()) {
      const subP = easeOutCubic((localP - 0.12) * 3);
      ctx.save();
      ctx.globalAlpha = alpha * subP;
      const subSize = Math.round(minDim * (textStyle === "minimal" ? 0.021 : 0.025));
      ctx.font = `${textStyle === "badge" ? 800 : 700} ${subSize}px "${font}", sans-serif`;
      ctx.letterSpacing = textStyle === "minimal" ? "5px" : "3px";
      const resolvedSubtitleFill =
        subtitleColorMode === "custom" ? subtitleColor : isLightTheme ? "#0f172a" : "#e2e8f0";
      ctx.fillStyle = resolvedSubtitleFill;
      let subY = line2 ? baseFontSize * 1.22 : baseFontSize * 0.82;
      if (textStyle === "subtitle-top") subY = -baseFontSize * 0.92;
      if (textStyle === "badge") subY = -baseFontSize * 0.98;
      if (textStyle === "split") subY = line2 ? baseFontSize * 1.5 : baseFontSize * 1.05;
      if (textStyle === "minimal") subY = line2 ? baseFontSize * 1.08 : baseFontSize * 0.72;

      const subtitleGapOffset = baseFontSize * (subtitleSpacing / 100);
      if (textStyle === "subtitle-top" || textStyle === "badge") subY -= subtitleGapOffset;
      else subY += subtitleGapOffset;

      if (textStyle === "badge") {
        const badgeText = subtitle.toUpperCase();
        const badgeMaxTextWidth = w * 0.8;
        const measuredTextWidth = Math.min(ctx.measureText(badgeText).width, badgeMaxTextWidth);
        const badgeWidth = Math.min(w * 0.84, measuredTextWidth + subSize * 2.4);
        const badgeHeight = subSize * 1.9;

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = `${primary}55`;
        ctx.strokeStyle = `${primary}bb`;
        ctx.lineWidth = Math.max(1.5, minDim * 0.002);
        ctx.beginPath();
        roundRectPath(ctx, -badgeWidth / 2, subY - badgeHeight / 2, badgeWidth, badgeHeight, subSize * 0.55);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = resolvedSubtitleFill;
        ctx.fillText(badgeText, 0, subY, badgeMaxTextWidth);
      } else {
        ctx.fillText(subtitle.toUpperCase(), 0, subY, w * 0.8);
      }
      if (textStyle === "underline") {
        const lineY = subY + subSize * .9; ctx.strokeStyle = primary; ctx.lineWidth = Math.max(2, minDim*.003); ctx.shadowColor = primary; ctx.shadowBlur = glowIntensity; ctx.beginPath(); ctx.moveTo(-w*.2,lineY); ctx.lineTo(w*.2,lineY); ctx.stroke();
      }
      ctx.restore();
    }

    if (!isLightTheme && glowIntensity > 0 && textStyle === "classic") {
      const flareY = line2 ? baseFontSize * 0.9 : baseFontSize * 0.52;
      drawLensFlare(ctx, 0, flareY, w * 0.56 * enter, primary, alpha * 0.85);
    }

    ctx.restore();
  }

  // 4. SCENE 2: LOGO / CROWN EMBLEM
  if (showLogo && progress >= s1End && progress < s2End) {
    const localP = (progress - s1End) / (s2End - s1End);
    const enter = easeOutBack(localP * 2.5);
    const exit = localP > 0.82 ? 1 - (localP - 0.82) / 0.18 : 1;

    let animScale = enter;
    let animRot = 0;
    let floatY = 0;

    if (logoAnim === "elastic") {
      animScale = 0.2 + 0.8 * (1 + Math.sin((1 - clamp(localP * 2.2, 0, 1)) * Math.PI * 2.5) * 0.16) * clamp(localP * 2.2, 0, 1);
    } else if (logoAnim === "spin") {
      animRot = (1 - easeOutCubic(localP * 2.2)) * -180;
    } else if (logoAnim === "float") {
      floatY = Math.sin(localP * Math.PI * 3) * (minDim * 0.02);
    }

    ctx.save();
    ctx.globalAlpha = clamp(exit, 0, 1);
    ctx.translate((logoX / 100) * w, (logoY / 100) * h + floatY);
    ctx.rotate(((logoRot + animRot) * Math.PI) / 180);
    ctx.scale(logoScale * animScale, logoScale * animScale);

    const drawLogoSubject = () => {
      if (logo) {
        const maxLogo = minDim * 0.42;
        const ratio = Math.min(maxLogo / logo.naturalWidth, maxLogo / logo.naturalHeight);
        const lw = logo.naturalWidth * ratio;
        const lh = logo.naturalHeight * ratio;
        ctx.drawImage(logo, -lw / 2, -lh / 2, lw, lh);
      } else {
        drawCrownIcon(ctx, minDim * 0.16, primary, localP);
      }
    };

    const scaledBlur = (logoEffectBlur / 36) * (minDim * 0.065);

    if (logoLineGlow && logoEffect !== "none" && logoEffectBlur > 0) {
      drawLensFlare(ctx, 0, 0, w * 0.42, logoEffectColor, clamp(exit, 0, 1) * 0.58);
    }

    if (logoEffect === "glow" && logoEffectBlur > 0) {
      ctx.save();
      ctx.shadowColor = logoEffectColor;
      ctx.shadowBlur = scaledBlur;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
      drawLogoSubject();
      ctx.shadowBlur = scaledBlur * 0.45;
      drawLogoSubject();
      ctx.restore();
    } else if (logoEffect === "shadow" && logoEffectBlur > 0) {
      ctx.save();
      ctx.shadowColor = logoEffectColor;
      ctx.shadowBlur = scaledBlur * 0.7;
      ctx.shadowOffsetX = minDim * 0.014;
      ctx.shadowOffsetY = minDim * 0.018;
      drawLogoSubject();
      ctx.restore();
    } else {
      drawLogoSubject();
    }

    ctx.restore();
  }

  // 5. SCENE 3: SUBSCRIBE CTA & BELL
  if (includeOutro && progress >= s2End) {
    const localP = (progress - s2End) / (1 - s2End);
    const enter = easeOutBack(localP * 2.8);
    const bellShake = Math.sin(localP * Math.PI * 10) * 0.25 * (1 - localP);

    ctx.save();
    ctx.translate((ctaX / 100) * w, (ctaY / 100) * h);
    ctx.scale(ctaScale * enter, ctaScale * enter);

    const btnW = minDim * 0.54;
    const btnH = minDim * 0.14;
    const btnX = ctaShowBell ? -btnW * 0.08 : 0;

    const pillGrad = ctx.createLinearGradient(btnX - btnW / 2, 0, btnX + btnW / 2, 0);
    pillGrad.addColorStop(0, ctaColor1);
    pillGrad.addColorStop(1, ctaColor2);
    ctx.fillStyle = pillGrad;
    ctx.shadowColor = ctaColor1;
    ctx.shadowBlur = glowIntensity;
    ctx.beginPath();
    roundRectPath(ctx, btnX - btnW / 2, -btnH / 2, btnW, btnH, btnH / 2);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.round(btnH * 0.42)}px "${ctaFont}", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(ctaText || T.opening.ctaFallback, btnX, 0, btnW * 0.82);

    if (ctaShowBell) {
      ctx.save();
      ctx.translate(btnX + btnW / 2 + minDim * 0.085, 0);
      drawBellIcon(ctx, minDim * 0.06, bellShake, ctaColor1);
      ctx.restore();
    }

    ctx.restore();
  }

  [s1End, s2End].forEach((cut) => {
    const dist = Math.abs(progress - cut);
    if (dist < 0.035) {
      const flash = (1 - dist / 0.035) * 0.45;
      ctx.save();
      ctx.fillStyle = isLightTheme ? "#ffffff" : primary;
      ctx.globalAlpha = flash;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  });

  if (!isLightTheme && !transparentBg && preset.id !== "space-journey") {
    const vig = ctx.createRadialGradient(w / 2, h / 2, minDim * 0.35, w / 2, h / 2, Math.max(w, h) * 0.78);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(0,0,0,0.52)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }
}

function PresetThumbnail({ preset }: { preset: PresetConfig }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { locale } = useI18n();
  const T = toolsDict(locale);
  const [svgTick, setSvgTick] = useState(0);

  useEffect(() => {
    if (preset.id === "space-journey" && !getSpaceJourneyImage(() => setSvgTick((n) => n + 1))) {
      // Espera al callback onload para redibujar la miniatura
    }
    if (preset.id === "paint-splash" && !ensurePaintSplashAssets(() => setSvgTick((n) => n + 1))) {
      // Espera al callback onload para redibujar la miniatura
    }
  }, [preset.id]);

  useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const isLight = preset.id === "anime-style" || preset.id === "manga-burst";
    renderCompositionFrame(ctx, 320, 180, 1.35, 6, {
      preset,
      title: "YOUR CHANNEL",
      subtitle: "",
      primary: preset.primary,
      secondary: preset.secondary,
      bgTop: preset.bgTop,
      bgBottom: preset.bgBottom,
      transparentBg: false,
      font: preset.font,
      glowIntensity: 22,
      textX: 50,
      textY: preset.id === "anime-style" ? 42 : 50,
      textScale: 1,
      skewDeg: preset.skewDeg,
      letterSpacing: 1,
      textAnim: "pop",
      titleColorMode: "preset",
      titleColor: isLight ? "#0f172a" : "#ffffff",
      subtitleColorMode: "preset",
      subtitleColor: isLight ? "#0f172a" : "#e2e8f0",
      textStyle: "classic",
      logoX: 50,
      logoY: 50,
      logoScale: 1,
      logoRot: 0,
      logoAnim: "pop",
      logoEffect: "glow",
      logoEffectColor: preset.secondary,
      logoEffectBlur: 24,
      includeOutro: true,
      showTitle: true,
      showLogo: true,
      ctaText: "¡Suscríbete!",
      ctaColor1: preset.primary,
      ctaColor2: preset.secondary,
      ctaFont: preset.font,
      ctaX: 50,
      ctaY: 50,
      ctaScale: 1,
      ctaShowBell: true,
    });
  }, [preset, svgTick]);

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-slate-950">
      <canvas ref={ref} width={320} height={180} className="block h-full w-full object-contain" />
      {preset.popular && (
        <span className="absolute left-1.5 top-1.5 rounded-full bg-gradient-to-r from-cyan-400 to-violet-500 px-1.5 py-0.5 text-[7px] font-black text-slate-950 shadow">{T.opening.popular}</span>
      )}
      <span className="absolute bottom-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-black/65 text-[8px] text-white">
        ▶
      </span>
    </div>
  );
}

const POSITION_GRID: { label: string; x: number; y: number }[] = [
  { label: "↖", x: 26, y: 26 },
  { label: "↑", x: 50, y: 24 },
  { label: "↗", x: 74, y: 26 },
  { label: "←", x: 26, y: 50 },
  { label: "•", x: 50, y: 50 },
  { label: "→", x: 74, y: 50 },
  { label: "↙", x: 26, y: 74 },
  { label: "↓", x: 50, y: 76 },
  { label: "↘", x: 74, y: 74 },
];

function PositionControl({
  x,
  y,
  onChange,
}: {
  x: number;
  y: number;
  onChange: (nx: number, ny: number) => void;
}) {
  const { locale } = useI18n();
  const T = toolsDict(locale);
  return (
    <div className="grid grid-cols-[84px_1fr] items-center gap-2.5 rounded-lg border border-slate-800/80 bg-[#060b17] p-2">
      <div>
        <label className="mb-1 block text-[9px] font-bold uppercase tracking-wider text-slate-500">{T.opening.position}</label>
        <div className="grid grid-cols-3 gap-1">
          {POSITION_GRID.map((pt) => {
            const isSelected = Math.abs(x - pt.x) <= 4 && Math.abs(y - pt.y) <= 4;
            return (
              <button
                key={pt.label}
                type="button"
                onClick={() => onChange(pt.x, pt.y)}
                className={`flex h-6 items-center justify-center rounded border text-[10px] font-bold transition ${
                  isSelected
                    ? "border-cyan-400 bg-cyan-400/20 text-cyan-200"
                    : "border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-600 hover:text-white"
                }`}
              >
                {pt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-1.5">
        <div>
          <div className="flex justify-between text-[10px] text-slate-400">
            <span>{T.opening.horiz}</span>
            <span className="tabular-nums text-cyan-300">{x}%</span>
          </div>
          <input
            type="range"
            min={10}
            max={90}
            value={x}
            onChange={(e) => onChange(Number(e.target.value), y)}
            className="w-full accent-cyan-400"
          />
        </div>
        <div>
          <div className="flex justify-between text-[10px] text-slate-400">
            <span>{T.opening.vert}</span>
            <span className="tabular-nums text-cyan-300">{y}%</span>
          </div>
          <input
            type="range"
            min={12}
            max={88}
            value={y}
            onChange={(e) => onChange(x, Number(e.target.value))}
            className="w-full accent-cyan-400"
          />
        </div>
      </div>
    </div>
  );
}

export function OpeningStudio({ onClose, onExport, width, height }: OpeningStudioProps) {
  const { locale } = useI18n();
  const T = toolsDict(locale);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);
  const playheadRef = useRef(0);
  const logoUrlRef = useRef<string | null>(null);
  const draggingRef = useRef(false);

  const [selectedPresetId, setSelectedPresetId] = useState<PresetId>("neon-gaming");
  const activePreset = useMemo(
    () => PRESETS.find((p) => p.id === selectedPresetId) || PRESETS[0],
    [selectedPresetId]
  );

  const [activeStage, setActiveStage] = useState<ActiveStage>("title");
  const [showTitle, setShowTitle] = useState(true);
  const [showLogo, setShowLogo] = useState(true);

  // Global Theme & Colors
  const [primary, setPrimary] = useState(PRESETS[0].primary);
  const [secondary, setSecondary] = useState(PRESETS[0].secondary);
  const [bgTop, setBgTop] = useState(PRESETS[0].bgTop);
  const [bgBottom, setBgBottom] = useState(PRESETS[0].bgBottom);
  const [transparentBg, setTransparentBg] = useState(false);
  const [font, setFont] = useState(PRESETS[0].font);
  const [glowIntensity, setGlowIntensity] = useState(22);
  const [duration, setDuration] = useState(6);
  const [resolutionScale, setResolutionScale] = useState<"1080p" | "720p" | "4k">("1080p");
  const [aspectMode, setAspectMode] = useState<"16:9" | "9:16">(width >= height ? "16:9" : "9:16");

  // Stage 1: Main Title State
  const [title, setTitle] = useState("YOUR CHANNEL");
  const [subtitle, setSubtitle] = useState(T.opening.subtitlePh);
  const [textX, setTextX] = useState(50);
  const [textY, setTextY] = useState(50);
  const [textScale, setTextScale] = useState(1);
  const [skewDeg, setSkewDeg] = useState(PRESETS[0].skewDeg);
  const [letterSpacing, setLetterSpacing] = useState(1);
  const [textAnim, setTextAnim] = useState<TextAnim>("pop");
  const [titleColorMode, setTitleColorMode] = useState<"preset" | "custom">("preset");
  const [titleColor, setTitleColor] = useState(PRESETS[0].primary);
  const [subtitleColorMode, setSubtitleColorMode] = useState<"preset" | "custom">("preset");
  const [subtitleColor, setSubtitleColor] = useState("#e2e8f0");
  const [textStyle, setTextStyle] = useState<TextStyle>("classic");
  const [titleLineSpacing, setTitleLineSpacing] = useState(20);
  const [subtitleSpacing, setSubtitleSpacing] = useState(0);

  // Stage 2: Logo / Crown Emblem State
  const [logoImg, setLogoImg] = useState<HTMLImageElement | null>(null);
  const [logoPreviewUrl, setLogoPreviewUrl] = useState<string>("");
  const [logoName, setLogoName] = useState("");
  const [logoX, setLogoX] = useState(50);
  const [logoY, setLogoY] = useState(50);
  const [logoScale, setLogoScale] = useState(1);
  const [logoRot, setLogoRot] = useState(0);
  const [logoAnim, setLogoAnim] = useState<LogoAnim>("pop");
  const [logoEffect, setLogoEffect] = useState<LogoEffectType>("glow");
  const [logoEffectColor, setLogoEffectColor] = useState<string>(PRESETS[0].primary);
  const [logoEffectBlur, setLogoEffectBlur] = useState<number>(26);
  const [logoLineGlow, setLogoLineGlow] = useState(true);

  // Stage 3: Subscribe CTA State
  const [includeOutro, setIncludeOutro] = useState(true);
  const [ctaText, setCtaText] = useState(T.opening.btnTextPh);
  const [ctaColor1, setCtaColor1] = useState(PRESETS[0].primary);
  const [ctaColor2, setCtaColor2] = useState(PRESETS[0].secondary);
  const [ctaFont, setCtaFont] = useState(PRESETS[0].font);
  const [ctaX, setCtaX] = useState(50);
  const [ctaY, setCtaY] = useState(50);
  const [ctaScale, setCtaScale] = useState(1);
  const [ctaShowBell, setCtaShowBell] = useState(true);

  const [time, setTime] = useState(1.2);
  const [playing, setPlaying] = useState(true);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [spaceSvgReady, setSpaceSvgReady] = useState(0);

  useEffect(() => {
    getSpaceJourneyImage(() => setSpaceSvgReady((n) => n + 1));
    ensurePaintSplashAssets(() => setSpaceSvgReady((n) => n + 1));
  }, []);

  const outW = useMemo(() => {
    const shortSide = resolutionScale === "4k" ? 2160 : resolutionScale === "720p" ? 720 : 1080;
    return aspectMode === "16:9" ? Math.round(shortSide * 16 / 9) : shortSide;
  }, [aspectMode, resolutionScale]);

  const outH = useMemo(() => {
    const shortSide = resolutionScale === "4k" ? 2160 : resolutionScale === "720p" ? 720 : 1080;
    return aspectMode === "16:9" ? shortSide : Math.round(shortSide * 16 / 9);
  }, [aspectMode, resolutionScale]);

  const jumpToStage = (stage: ActiveStage) => {
    setActiveStage(stage);
    setPlaying(false);
    if (stage === "title") {
      setTime(duration * 0.25);
    } else if (stage === "logo") {
      setTime(duration * (includeOutro ? 0.64 : 0.78));
    } else {
      setIncludeOutro(true);
      setTime(duration * 0.89);
    }
  };

  const selectPreset = (preset: PresetConfig) => {
    const isLight = preset.id === "anime-style" || preset.id === "manga-burst";
    setSelectedPresetId(preset.id);
    setPrimary(preset.primary);
    setSecondary(preset.secondary);
    setBgTop(preset.bgTop);
    setBgBottom(preset.bgBottom);
    setFont(preset.font);
    setSkewDeg(preset.skewDeg);
    setTitleColorMode("preset");
    setTitleColor(preset.primary);
    setSubtitleColorMode("preset");
    setSubtitleColor(isLight ? "#0f172a" : "#e2e8f0");
    setCtaColor1(preset.primary);
    setCtaColor2(preset.secondary);
    setCtaFont(preset.font);
    if (logoEffect !== "shadow") {
      setLogoEffectColor(preset.primary);
    }
    const defaultY = preset.id === "anime-style" ? 42 : 50;
    setTextX(50);
    setTextY(defaultY);
    setLogoX(50);
    setLogoY(defaultY);
    setCtaX(50);
    setCtaY(defaultY);
    setActiveStage("title");
    setTime(0);
    setPlaying(true);
  };

  const resetCurrentStage = () => {
    const defaultY = activePreset.id === "anime-style" ? 42 : 50;
    const isLight = activePreset.id === "anime-style" || activePreset.id === "manga-burst";
    if (activeStage === "title") {
      setTitle("YOUR CHANNEL");
      setSubtitle(T.opening.subtitlePh);
      setPrimary(activePreset.primary);
      setSecondary(activePreset.secondary);
      setBgTop(activePreset.bgTop);
      setBgBottom(activePreset.bgBottom);
      setTransparentBg(false);
      setTextX(50);
      setTextY(defaultY);
      setTextScale(1);
      setSkewDeg(activePreset.skewDeg);
      setLetterSpacing(1);
      setTitleLineSpacing(20);
      setSubtitleSpacing(0);
      setGlowIntensity(22);
      setTextAnim("pop");
      setTitleColorMode("preset");
      setTitleColor(activePreset.primary);
      setSubtitleColorMode("preset");
      setSubtitleColor(isLight ? "#0f172a" : "#e2e8f0");
      setTextStyle("classic");
    } else if (activeStage === "logo") {
      setLogoX(50);
      setLogoY(defaultY);
      setLogoScale(1);
      setLogoRot(0);
      setLogoAnim("pop");
      setLogoEffect("glow");
      setLogoEffectColor(primary);
      setLogoEffectBlur(26);
    } else {
      setCtaText(T.opening.btnTextPh);
      setCtaColor1(activePreset.primary);
      setCtaColor2(activePreset.secondary);
      setCtaFont(activePreset.font);
      setCtaX(50);
      setCtaY(defaultY);
      setCtaScale(1);
      setCtaShowBell(true);
      setIncludeOutro(true);
    }
  };

  const renderAt = useCallback(
    (sec: number, isExporting = false) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) return;
      renderCompositionFrame(ctx, outW, outH, clamp(sec, 0, duration), duration, {
        preset: activePreset,
        title,
        subtitle,
        primary,
        secondary,
        bgTop,
        bgBottom,
        transparentBg,
        isExporting,
        font,
        glowIntensity,
        textX,
        textY,
        textScale,
        skewDeg,
        letterSpacing,
        textAnim,
        titleColorMode,
        titleColor,
        subtitleColorMode,
        subtitleColor,
        textStyle,
        titleLineSpacing,
        subtitleSpacing,
        logo: logoImg,
        logoX,
        logoY,
        logoScale,
        logoRot,
        logoAnim,
        logoEffect,
        logoEffectColor,
        logoEffectBlur,
        logoLineGlow,
        includeOutro,
        showTitle,
        showLogo,
        ctaText,
        ctaColor1,
        ctaColor2,
        ctaFont,
        ctaX,
        ctaY,
        ctaScale,
        ctaShowBell,
      });
    },
    [
      outW,
      outH,
      duration,
      activePreset,
      title,
      subtitle,
      primary,
      secondary,
      bgTop,
      bgBottom,
      transparentBg,
      font,
      glowIntensity,
      textX,
      textY,
      textScale,
      skewDeg,
      letterSpacing,
      textAnim,
      titleColorMode,
      titleColor,
      subtitleColorMode,
      subtitleColor,
      textStyle,
      titleLineSpacing,
      subtitleSpacing,
      logoImg,
      logoX,
      logoY,
      logoScale,
      logoRot,
      logoAnim,
      logoEffect,
      logoEffectColor,
      logoEffectBlur,
      logoLineGlow,
      includeOutro,
      showTitle,
      showLogo,
      ctaText,
      ctaColor1,
      ctaColor2,
      ctaFont,
      ctaX,
      ctaY,
      ctaScale,
      ctaShowBell,
      spaceSvgReady,
    ]
  );

  useEffect(() => {
    renderAt(time, false);
  }, [renderAt, time]);

  useEffect(() => {
    playheadRef.current = time;
  }, [time]);

  useEffect(() => {
    if (!playing || busy) return;
    let last = performance.now();
    let acc = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      acc += dt;
      if (acc >= 1 / 30) {
        playheadRef.current += acc;
        acc = 0;
        if (playheadRef.current >= duration) {
          playheadRef.current = 0;
          setTime(0);
        } else {
          setTime(playheadRef.current);
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [playing, busy, duration]);

  useEffect(
    () => () => {
      if (logoUrlRef.current) URL.revokeObjectURL(logoUrlRef.current);
    },
    []
  );

  const updatePosFromPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    let nx = Math.round(clamp(((e.clientX - rect.left) / rect.width) * 100, 10, 90));
    let ny = Math.round(clamp(((e.clientY - rect.top) / rect.height) * 100, 12, 88));
    if (Math.abs(nx - 50) <= 2) nx = 50;
    if (Math.abs(ny - 50) <= 2) ny = 50;

    if (activeStage === "title") {
      setTextX(nx);
      setTextY(ny);
    } else if (activeStage === "logo") {
      setLogoX(nx);
      setLogoY(ny);
    } else {
      setCtaX(nx);
      setCtaY(ny);
    }
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (busy) return;
    draggingRef.current = true;
    setPlaying(false);
    e.currentTarget.setPointerCapture(e.pointerId);
    updatePosFromPointer(e);
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draggingRef.current) return;
    updatePosFromPointer(e);
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (draggingRef.current) {
      draggingRef.current = false;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  };

  const handleLogoUpload = (file?: File) => {
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp", "image/svg+xml"].includes(file.type)) {
      setError(T.opening.errFormat);
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      if (logoUrlRef.current) URL.revokeObjectURL(logoUrlRef.current);
      logoUrlRef.current = url;
      setLogoImg(img);
      setLogoPreviewUrl(url);
      setLogoName(file.name);
      setError("");
      jumpToStage("logo");
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setError(T.opening.errLogo);
    };
    img.src = url;
  };

  const clearCustomLogo = () => {
    if (logoUrlRef.current) URL.revokeObjectURL(logoUrlRef.current);
    logoUrlRef.current = null;
    setLogoImg(null);
    setLogoPreviewUrl("");
    setLogoName("");
  };

  const exportCancelRef = useRef(false);
  const exportRafRef = useRef<number | null>(null);

  const cancelOpeningExport = () => { exportCancelRef.current = true; };

  // Escape cierra el estudio; durante un render, Escape cancela ese render.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (busy) { exportCancelRef.current = true; return; }
      onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy, onClose]);

  useEffect(() => () => {
    exportCancelRef.current = true;
    if (exportRafRef.current !== null) cancelAnimationFrame(exportRafRef.current);
  }, []);

  const handleExport = async () => {
    const canvas = canvasRef.current;
    if (!canvas || busy) return;
    if (typeof MediaRecorder === "undefined" || !canvas.captureStream) {
      setError(T.opening.errSupport);
      return;
    }
    const mime = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"].find((m) =>
      MediaRecorder.isTypeSupported(m)
    );
    if (!mime) { setError(T.opening.errCodec); return; }

    exportCancelRef.current = false;
    setError("");
    setPlaying(false);
    setTime(0);
    setBusy(true);
    setProgress(0);

    let stream: MediaStream | null = null;
    let rec: MediaRecorder | null = null;
    let settled = false;

    const stopLoop = () => {
      if (exportRafRef.current !== null) {
        cancelAnimationFrame(exportRafRef.current);
        exportRafRef.current = null;
      }
    };
    const releaseTracks = () => { stream?.getTracks().forEach((t) => t.stop()); };
    const finish = (msg?: string) => {
      if (settled) return;
      settled = true;
      stopLoop();
      releaseTracks();
      setBusy(false);
      if (msg) setError(msg);
    };

    try {
      renderAt(0, true);
      stream = canvas.captureStream(30);
      rec = new MediaRecorder(stream, {
        mimeType: mime,
        videoBitsPerSecond: Math.min(36_000_000, Math.max(10_000_000, outW * outH * 0.007)),
      });
      const chunks: BlobPart[] = [];
      rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      rec.onerror = () => finish(T.opening.errRender);
      rec.onstop = () => {
        if (settled) return;
        settled = true;
        stopLoop();
        releaseTracks();
        setBusy(false);
        if (exportCancelRef.current) { setProgress(0); setError(T.opening.errCancelled); return; }
        const blob = new Blob(chunks, { type: mime });
        setProgress(100);
        if (blob.size) onExport(blob, duration, outW, outH);
        else setError(T.opening.errEmpty);
      };
      rec.start(200);

      const startedAt = performance.now();
      const step = () => {
        exportRafRef.current = null;
        if (exportCancelRef.current) { try { rec?.stop(); } catch { finish(T.opening.errCancelled); } return; }
        // En segundo plano el navegador congela rAF y el WebM saldría con huecos.
        if (document.visibilityState === "hidden") {
          try { rec?.stop(); } catch { finish(); }
          exportCancelRef.current = true;
          setError(T.opening.errHidden);
          return;
        }
        const elapsed = (performance.now() - startedAt) / 1000;
        if (elapsed >= duration) {
          renderAt(duration, true);
          setProgress(100);
          try { rec?.stop(); } catch { finish(); }
          return;
        }
        renderAt(elapsed, true);
        setProgress(Math.min(99, Math.round((elapsed / duration) * 100)));
        exportRafRef.current = requestAnimationFrame(step);
      };
      exportRafRef.current = requestAnimationFrame(step);
    } catch (e) {
      finish(e instanceof Error ? e.message : T.opening.errExport);
    }
  };

  const inputCls =
    "w-full rounded-lg border border-slate-700/80 bg-[#0b1326] px-2.5 py-1.5 text-xs text-slate-100 outline-none transition focus:border-cyan-400";

  const enabledSceneWeight = (showTitle ? 0.48 : 0) + (showLogo ? 0.28 : 0) + (includeOutro ? 0.24 : 0);
  const safeSceneWeight = enabledSceneWeight || 1;
  const titleSceneEnd = (showTitle ? 0.48 : 0) / safeSceneWeight;
  const logoSceneEnd = ((showTitle ? 0.48 : 0) + (showLogo ? 0.28 : 0)) / safeSceneWeight;

  const stageTitleLabel =
    activeStage === "title" ? T.opening.cfgTitle : activeStage === "logo" ? T.opening.cfgLogo : T.opening.cfgCta;

  const content = (
    <div
      className="fixed inset-0 z-[310] flex items-center justify-center bg-[#030612]/95 p-1 sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
    >
      <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-[#070c1b] sm:h-[min(95vh,940px)] sm:w-[min(1560px,98vw)] sm:flex-col sm:rounded-2xl sm:border sm:border-cyan-400/20 sm:shadow-[0_30px_120px_rgba(0,0,0,0.85)]">
        {/* Main Workspace */}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          {/* Header */}
          <header className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-800/80 bg-[#080e20] px-3 py-2.5 sm:px-5 sm:py-3">
            <div className="flex min-w-0 items-center gap-3 sm:gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center sm:h-12 sm:w-12"><img src={CREATOR_TOOL_LOGOS.opening} alt="" aria-hidden="true" draggable={false} className="h-11 w-11 object-contain drop-shadow-[0_2px_10px_rgba(139,92,246,0.35)] sm:h-12 sm:w-12" /></div>
              <div className="shrink-0 border-r border-slate-700/80 pr-3 sm:pr-4">
                <div className="text-sm font-black leading-tight sm:text-base"><StudioBrandTitle name="Opening" /></div>
                <span className="text-[9px] font-bold text-cyan-300 sm:text-[10px]">{T.opening.by}</span>
              </div>
              <div className="min-w-0">
                <h2 className="truncate text-sm font-black text-white sm:text-lg">{T.opening.headline}</h2>
                <p className="hidden text-[11px] text-slate-400 sm:block">{T.opening.sub}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              disabled={busy}
              className="ml-2 shrink-0 rounded-lg border border-slate-700/80 px-3 py-1.5 text-xs font-bold text-slate-400 transition hover:bg-slate-800 hover:text-white disabled:opacity-40"
            >
              ✕
            </button>
          </header>

          {/* Responsive Body */}
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-3 sm:p-4 lg:grid lg:grid-cols-[minmax(390px,0.62fr)_minmax(0,1fr)] lg:gap-4">
            {/* Preview Column */}
            <div className="order-1 mb-3 flex min-h-[360px] shrink-0 flex-col rounded-2xl border border-slate-800/90 bg-[#040814] p-2.5 sm:p-3 lg:order-2 lg:mb-0 lg:min-h-0">
              <div className="mb-2 flex shrink-0 items-center justify-between gap-2 px-1">
                <div className="flex items-center gap-2 text-xs font-black text-slate-100"><span className="text-cyan-300">◉</span>{T.opening.preview}</div>
                <div className="flex items-center rounded-lg border border-slate-700 bg-[#0b1326] p-1" role="group" aria-label={T.opening.formatGroup}>
                  <button type="button" onClick={() => setAspectMode("16:9")} disabled={busy} className={`rounded-md px-2.5 py-1.5 text-[10px] font-black transition ${aspectMode === "16:9" ? "bg-cyan-400/20 text-cyan-200" : "text-slate-400 hover:text-white"}`}>16:9 <span className="opacity-70">YouTube</span></button>
                  <button type="button" onClick={() => setAspectMode("9:16")} disabled={busy} className={`rounded-md px-2.5 py-1.5 text-[10px] font-black transition ${aspectMode === "9:16" ? "bg-violet-400/20 text-violet-200" : "text-slate-400 hover:text-white"}`}>9:16 <span className="opacity-70">TikTok</span></button>
                </div>
              </div>
              <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-xl bg-[#020611]">
                <div
                  className="relative flex max-h-full max-w-full items-center justify-center overflow-hidden rounded-xl border border-cyan-400/20 shadow-[0_0_40px_rgba(34,211,238,0.12)]"
                  style={{ aspectRatio: `${outW}/${outH}` }}
                >
                  <canvas
                    ref={canvasRef}
                    width={outW}
                    height={outH}
                    onPointerDown={handleCanvasPointerDown}
                    onPointerMove={handleCanvasPointerMove}
                    onPointerUp={handleCanvasPointerUp}
                    className="block h-auto max-h-[42vh] w-auto max-w-full cursor-grab object-contain active:cursor-grabbing sm:max-h-[54vh] lg:max-h-[58vh]"
                  />
                </div>
              </div>

              {/* Video Scrubber Controls */}
              <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-slate-800 bg-[#080f20] px-2.5 py-2 sm:gap-3 sm:px-3.5">
                <button
                  onClick={() => setPlaying((v) => !v)}
                  disabled={busy}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-r from-cyan-400 to-violet-500 text-xs font-black text-slate-950"
                >
                  {playing ? "Ⅱ" : "▶"}
                </button>
                <span className="text-[11px] font-bold tabular-nums text-slate-300">
                  {fmtTime(time)} / {fmtTime(duration)}
                </span>
                <input
                  type="range"
                  min={0}
                  max={duration}
                  step={0.02}
                  value={time}
                  onChange={(e) => {
                    setTime(Number(e.target.value));
                    setPlaying(false);
                  }}
                  className="min-w-0 flex-1 accent-cyan-400"
                />
                <span className="hidden rounded bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-cyan-300 sm:inline">
                  {activePreset.name}
                </span>
              </div>
            </div>

            {/* Left Column: Scrollable 25 Presets + Contextual Configuration */}
            <div className="order-2 space-y-3 lg:order-1 lg:overflow-y-auto lg:pr-1">
              {/* Scrollable Presets Grid */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-xs font-black text-white">{T.opening.presetsTitle} ({PRESETS.length})</span>
                  <span className="text-[10px] font-bold text-cyan-300">{activePreset.name}</span>
                </div>
                <div className="max-h-[260px] overflow-y-auto rounded-xl border border-slate-800/80 bg-[#050914] p-2 pr-1.5">
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {PRESETS.map((p) => {
                      const active = p.id === selectedPresetId;
                      return (
                        <button
                          key={p.id}
                          onClick={() => selectPreset(p)}
                          className={`group rounded-xl border p-1.5 text-left transition ${
                            active
                              ? "border-cyan-400 bg-cyan-400/10 shadow-[0_0_16px_rgba(34,211,238,0.22)]"
                              : "border-slate-800 bg-[#0b1224] hover:border-slate-600"
                          }`}
                        >
                          <PresetThumbnail preset={p} />
                          <div className="mt-1 truncate px-0.5 text-[10px] font-bold text-slate-100">{p.name}</div>
                          <div className="truncate px-0.5 text-[8px] text-slate-500">{T.opening.subs[p.id] ?? p.subtitle}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Contextual Configuration Card */}
              <div className="rounded-xl border border-slate-800 bg-[#091021] p-3">
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="text-xs font-black text-cyan-200">{stageTitleLabel}</span>
                  <button
                    onClick={resetCurrentStage}
                    className="text-[10px] font-bold text-slate-400 transition hover:text-cyan-300"
                  >{T.opening.reset}</button>
                </div>

                {/* STAGE 1: MAIN TITLE OPTIONS */}
                {activeStage === "title" && (
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-[10px] font-semibold text-slate-400">{T.opening.mainText}</label>
                        <input
                          className={inputCls}
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          placeholder={T.opening.mainTextPh}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[10px] font-semibold text-slate-400">{T.opening.subtitle}</label>
                        <input
                          className={inputCls}
                          value={subtitle}
                          onChange={(e) => setSubtitle(e.target.value)}
                          placeholder={T.opening.subtitlePh}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 rounded-lg border border-slate-800/80 bg-[#060b17] p-2">
                      <div>
                        <label className="mb-1 block text-[10px] font-semibold text-slate-400">{T.opening.neonColors}</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={primary}
                            onChange={(e) => setPrimary(e.target.value)}
                            className="h-7 w-7 cursor-pointer rounded-full border border-slate-600 bg-transparent"
                            title={T.opening.primaryColor}
                          />
                          <input
                            type="color"
                            value={secondary}
                            onChange={(e) => setSecondary(e.target.value)}
                            className="h-7 w-7 cursor-pointer rounded-full border border-slate-600 bg-transparent"
                            title={T.opening.secondaryColor}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block text-[10px] font-semibold text-slate-400">{T.opening.background}</label>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="color"
                            value={bgTop}
                            disabled={transparentBg}
                            onChange={(e) => setBgTop(e.target.value)}
                            className="h-7 w-7 cursor-pointer rounded-full border border-slate-600 bg-transparent disabled:opacity-35"
                            title={T.opening.bgTop}
                          />
                          <input
                            type="color"
                            value={bgBottom}
                            disabled={transparentBg}
                            onChange={(e) => setBgBottom(e.target.value)}
                            className="h-7 w-7 cursor-pointer rounded-full border border-slate-600 bg-transparent disabled:opacity-35"
                            title={T.opening.bgBottom}
                          />
                          <label className="ml-auto flex cursor-pointer items-center gap-1 text-[10px] font-bold text-slate-300">
                            <input
                              type="checkbox"
                              checked={transparentBg}
                              onChange={(e) => setTransparentBg(e.target.checked)}
                              className="accent-cyan-400"
                            />{T.opening.alpha}</label>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 rounded-lg border border-slate-800/80 bg-[#060b17] p-2">
                      <div>
                        <label className="mb-1 block text-[10px] font-semibold text-slate-400">{T.opening.titleColor}</label>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="color"
                            value={titleColor}
                            onChange={(e) => {
                              setTitleColor(e.target.value);
                              setTitleColorMode("custom");
                            }}
                            className="h-8 w-9 cursor-pointer rounded-md border border-slate-600 bg-transparent"
                          />
                          <span className="text-[9px] text-slate-400">
                            {titleColorMode === 'preset' ? T.opening.preset : titleColor}
                          </span>
                        </div>
                      </div>
                      <div>
                        <label className="mb-1 block text-[10px] font-semibold text-slate-400">{T.opening.subtitleColor}</label>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="color"
                            value={subtitleColor}
                            onChange={(e) => {
                              setSubtitleColor(e.target.value);
                              setSubtitleColorMode("custom");
                            }}
                            className="h-8 w-9 cursor-pointer rounded-md border border-slate-600 bg-transparent"
                          />
                          <span className="text-[9px] text-slate-400">
                            {subtitleColorMode === 'preset' ? T.opening.preset : subtitleColor}
                          </span>
                        </div>
                      </div>
                      <div>
                        <label className="mb-1 block text-[10px] font-semibold text-slate-400">{T.opening.composition}</label>
                        <select className={inputCls} value={textStyle} onChange={(e) => setTextStyle(e.target.value as TextStyle)}>
                          <option value="classic">{T.opening.stClassic}</option>
                          <option value="subtitle-top">{T.opening.stTop}</option>
                          <option value="underline">{T.opening.stUnderline}</option>
                          <option value="badge">{T.opening.stBadge}</option>
                          <option value="minimal">{T.opening.stMinimal}</option>
                          <option value="split">{T.opening.stSplit}</option>
                        </select>
                      </div>
                    </div>

                    <PositionControl
                      x={textX}
                      y={textY}
                      onChange={(nx, ny) => {
                        setTextX(nx);
                        setTextY(ny);
                      }}
                    />

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <div className="flex justify-between text-[10px] text-slate-400">
                          <span>{T.opening.textSize}</span>
                          <span className="tabular-nums text-cyan-300">{Math.round(textScale * 100)}%</span>
                        </div>
                        <input
                          type="range"
                          min={0.55}
                          max={1.7}
                          step={0.05}
                          value={textScale}
                          onChange={(e) => setTextScale(Number(e.target.value))}
                          className="w-full accent-cyan-400"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-[10px] text-slate-400">
                          <span>{T.opening.skew}</span>
                          <span className="tabular-nums text-cyan-300">{skewDeg}°</span>
                        </div>
                        <input
                          type="range"
                          min={-18}
                          max={18}
                          step={1}
                          value={skewDeg}
                          onChange={(e) => setSkewDeg(Number(e.target.value))}
                          className="w-full accent-cyan-400"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-[10px] text-slate-400">
                          <span>{T.opening.spacing}</span>
                          <span className="tabular-nums text-cyan-300">{letterSpacing}px</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={14}
                          step={1}
                          value={letterSpacing}
                          onChange={(e) => setLetterSpacing(Number(e.target.value))}
                          className="w-full accent-cyan-400"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-[10px] text-slate-400">
                          <span>{T.opening.lineSpacing}</span>
                          <span className="tabular-nums text-cyan-300">{titleLineSpacing}%</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={70}
                          step={2}
                          value={titleLineSpacing}
                          onChange={(e) => setTitleLineSpacing(Number(e.target.value))}
                          className="w-full accent-cyan-400"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-[10px] text-slate-400">
                          <span>{T.opening.subSpacing}</span>
                          <span className="tabular-nums text-cyan-300">{subtitleSpacing}%</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          step={2}
                          value={subtitleSpacing}
                          onChange={(e) => setSubtitleSpacing(Number(e.target.value))}
                          className="w-full accent-cyan-400"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-[10px] text-slate-400">
                          <span>{T.opening.glow}</span>
                          <span className="tabular-nums text-cyan-300">{glowIntensity}</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={48}
                          step={2}
                          value={glowIntensity}
                          onChange={(e) => setGlowIntensity(Number(e.target.value))}
                          className="w-full accent-cyan-400"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5">
                      <div>
                        <label className="mb-1 block text-[9px] font-bold text-slate-400">{T.opening.font}</label>
                        <select className={inputCls} value={font} onChange={(e) => setFont(e.target.value)}>
                          <option value="Arial Black">{T.opening.fontImpact}</option>
                          <option value="Impact">{T.opening.fontCondensed}</option>
                          <option value="Trebuchet MS">{T.opening.fontTech}</option>
                          <option value="Georgia">{T.opening.fontSerif}</option>
                          <option value="Courier New">{T.opening.fontMono}</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-[9px] font-bold text-slate-400">{T.opening.animation}</label>
                        <select
                          className={inputCls}
                          value={textAnim}
                          onChange={(e) => setTextAnim(e.target.value as TextAnim)}
                        >
                          <option value="pop">{T.opening.anPop}</option>
                          <option value="zoom-in">{T.opening.anZoom}</option>
                          <option value="fade">{T.opening.anFade}</option>
                          <option value="slide-up">{T.opening.anSlideUp}</option>
                          <option value="slide-left">{T.opening.anSlideLeft}</option>
                          <option value="rise">{T.opening.anRise}</option>
                          <option value="bounce">{T.opening.anBounce}</option>
                          <option value="letter-wave">{T.opening.anWave}</option>
                          <option value="typewriter">{T.opening.anType}</option>
                          <option value="glitch">{T.opening.anGlitch}</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-[9px] font-bold text-slate-400">{T.opening.duration}</label>
                        <select
                          className={inputCls}
                          value={duration}
                          onChange={(e) => {
                            setDuration(Number(e.target.value));
                            setTime(0);
                          }}
                        >
                          <option value={4}>{T.opening.sec4}</option>
                          <option value={6}>{T.opening.sec6}</option>
                          <option value={8}>{T.opening.sec8}</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {/* STAGE 2: LOGO / CROWN EMBLEM OPTIONS */}
                {activeStage === "logo" && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 rounded-xl border border-violet-400/35 bg-gradient-to-r from-violet-950/40 to-[#0a1326] p-3">
                      <div
                        className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-violet-400/40 shadow-inner"
                        style={{
                          backgroundImage:
                            "linear-gradient(45deg, #162038 25%, transparent 25%), linear-gradient(-45deg, #162038 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #162038 75%), linear-gradient(-45deg, transparent 75%, #162038 75%)",
                          backgroundSize: "12px 12px",
                          backgroundPosition: "0 0, 0 6px, 6px -6px, -6px 0",
                          backgroundColor: "#0c1324",
                        }}
                      >
                        {logoPreviewUrl ? (
                          <img
                            src={logoPreviewUrl}
                            alt={T.opening.logoAlt}
                            className="h-11 w-11 object-contain"
                            style={{
                              filter:
                                logoEffect === "glow" && logoEffectBlur > 0
                                  ? `drop-shadow(0 0 6px ${logoEffectColor})`
                                  : logoEffect === "shadow" && logoEffectBlur > 0
                                  ? `drop-shadow(2px 3px 4px ${logoEffectColor})`
                                  : "none",
                            }}
                          />
                        ) : (
                          <svg
                            viewBox="0 0 64 64"
                            className="h-9 w-9"
                            fill="none"
                            stroke={primary}
                            strokeWidth="3.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M10 44L7 20L22 32L32 14L42 32L57 20L54 44H10Z" fill={`${primary}25`} />
                            <line x1="11" y1="51" x2="53" y2="51" />
                          </svg>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs font-black text-white">
                          {logoName ? logoName : T.opening.crownDefault}
                        </div>
                        <p className="mt-0.5 text-[10px] text-slate-400">
                          {logoName
                            ? T.opening.alphaDetected
                            : T.opening.uploadHint}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          <label className="cursor-pointer rounded-lg bg-gradient-to-r from-cyan-400 to-violet-500 px-3 py-1 text-[10px] font-black text-slate-950 shadow transition hover:brightness-110">
                            {logoName ? T.opening.changeLogo : T.opening.uploadLogo}
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp,image/svg+xml"
                              className="hidden"
                              onChange={(e) => handleLogoUpload(e.target.files?.[0])}
                            />
                          </label>
                          {logoName && (
                            <button
                              type="button"
                              onClick={clearCustomLogo}
                              className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[10px] font-bold text-slate-300 hover:border-rose-400 hover:text-rose-300"
                            >{T.opening.useCrown}</button>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-lg border border-slate-800/90 bg-[#060b17] p-2.5">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-300">{T.opening.shadowGlow}</span>
                        <div className="flex rounded-md border border-slate-800 bg-slate-950 p-0.5">
                          {(
                            [
                              { id: "none", label: T.opening.noEffect },
                              { id: "glow", label: T.opening.neonGlow },
                              { id: "shadow", label: T.opening.shadow },
                            ] as { id: LogoEffectType; label: string }[]
                          ).map((mode) => (
                            <button
                              key={mode.id}
                              type="button"
                              onClick={() => {
                                setLogoEffect(mode.id);
                                if (mode.id === "shadow" && logoEffectColor === primary) {
                                  setLogoEffectColor("#000000");
                                } else if (mode.id === "glow" && logoEffectColor === "#000000") {
                                  setLogoEffectColor(primary);
                                }
                              }}
                              className={`rounded px-2 py-0.5 text-[9px] font-bold transition ${
                                logoEffect === mode.id
                                  ? "bg-cyan-400/20 text-cyan-200"
                                  : "text-slate-400 hover:text-white"
                              }`}
                            >
                              {mode.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {logoEffect !== "none" && (
                        <div className="grid grid-cols-[auto_1fr] items-center gap-3 pt-1">
                          <div className="flex items-center gap-1.5">
                            <input
                              type="color"
                              value={logoEffectColor}
                              onChange={(e) => setLogoEffectColor(e.target.value)}
                              className="h-7 w-7 cursor-pointer rounded-full border border-slate-600 bg-transparent"
                              title={T.opening.shadowColor}
                            />
                            <span className="text-[10px] font-bold uppercase text-slate-400">{logoEffectColor}</span>
                          </div>

                          <div>
                            <div className="flex justify-between text-[10px] text-slate-400">
                              <span>{logoEffect === 'glow' ? T.opening.glowIntensity : T.opening.shadowBlur}</span>
                              <span className="tabular-nums text-cyan-300">{logoEffectBlur}px</span>
                            </div>
                            <input
                              type="range"
                              min={2}
                              max={56}
                              step={2}
                              value={logoEffectBlur}
                              onChange={(e) => setLogoEffectBlur(Number(e.target.value))}
                              className="w-full accent-cyan-400"
                            />
                          </div>
                        </div>
                      )}
                      {logoEffect !== "none" && (
                        <label className="mt-2 flex cursor-pointer items-center gap-2 border-t border-slate-800/80 pt-2 text-[10px] font-semibold text-slate-300">
                          <input
                            type="checkbox"
                            checked={logoLineGlow}
                            onChange={(e) => setLogoLineGlow(e.target.checked)}
                            className="h-3.5 w-3.5 accent-cyan-400"
                          />{T.opening.glowLine}<span className="ml-auto text-[9px] font-normal text-slate-500">
                            {logoLineGlow ? T.opening.glowVisible : T.opening.glowOff}
                          </span>
                        </label>
                      )}
                    </div>

                    <PositionControl
                      x={logoX}
                      y={logoY}
                      onChange={(nx, ny) => {
                        setLogoX(nx);
                        setLogoY(ny);
                      }}
                    />

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <div className="flex justify-between text-[10px] text-slate-400">
                          <span>{T.opening.logoSize}</span>
                          <span className="tabular-nums text-cyan-300">{Math.round(logoScale * 100)}%</span>
                        </div>
                        <input
                          type="range"
                          min={0.4}
                          max={2.0}
                          step={0.05}
                          value={logoScale}
                          onChange={(e) => setLogoScale(Number(e.target.value))}
                          className="w-full accent-cyan-400"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-[10px] text-slate-400">
                          <span>{T.opening.rotation}</span>
                          <span className="tabular-nums text-cyan-300">{logoRot}°</span>
                        </div>
                        <input
                          type="range"
                          min={-45}
                          max={45}
                          step={1}
                          value={logoRot}
                          onChange={(e) => setLogoRot(Number(e.target.value))}
                          className="w-full accent-cyan-400"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-[10px] font-semibold text-slate-400">{T.opening.entryAnim}</label>
                      <select
                        className={inputCls}
                        value={logoAnim}
                        onChange={(e) => setLogoAnim(e.target.value as LogoAnim)}
                      >
                        <option value="pop">{T.opening.anPop}</option>
                        <option value="elastic">{T.opening.anElastic}</option>
                        <option value="spin">{T.opening.anSpin}</option>
                        <option value="float">{T.opening.anFloat}</option>
                      </select>
                    </div>
                  </div>
                )}

                {/* STAGE 3: SUBSCRIBE CTA OPTIONS */}
                {activeStage === "cta" && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_auto] sm:items-end">
                      <div>
                        <label className="mb-1 block text-[10px] font-semibold text-slate-400">{T.opening.btnText}</label>
                        <input
                          className={inputCls}
                          value={ctaText}
                          onChange={(e) => setCtaText(e.target.value)}
                          placeholder={T.opening.btnTextPh}
                        />
                      </div>
                      <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-800 bg-[#060b17] px-3 py-2 text-[11px] font-bold text-slate-200">
                        <input
                          type="checkbox"
                          checked={ctaShowBell}
                          onChange={(e) => setCtaShowBell(e.target.checked)}
                          className="accent-cyan-400"
                        />{T.opening.bell}</label>
                    </div>

                    <div className="grid grid-cols-2 gap-2 rounded-lg border border-slate-800/80 bg-[#060b17] p-2.5">
                      <div>
                        <label className="mb-1 block text-[10px] font-semibold text-slate-400">{T.opening.btnGradient}</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={ctaColor1}
                            onChange={(e) => setCtaColor1(e.target.value)}
                            className="h-7 w-7 cursor-pointer rounded-full border border-slate-600 bg-transparent"
                            title={T.opening.gradStart}
                          />
                          <span className="text-[10px] text-slate-500">→</span>
                          <input
                            type="color"
                            value={ctaColor2}
                            onChange={(e) => setCtaColor2(e.target.value)}
                            className="h-7 w-7 cursor-pointer rounded-full border border-slate-600 bg-transparent"
                            title={T.opening.gradEnd}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block text-[10px] font-semibold text-slate-400">{T.opening.btnFont}</label>
                        <select className={inputCls} value={ctaFont} onChange={(e) => setCtaFont(e.target.value)}>
                          <option value="Arial Black">{T.opening.fontImpact}</option>
                          <option value="Impact">{T.opening.fontCondensed}</option>
                          <option value="Trebuchet MS">{T.opening.fontTech}</option>
                          <option value="Georgia">{T.opening.fontSerif}</option>
                          <option value="Courier New">{T.opening.fontMono}</option>
                        </select>
                      </div>
                    </div>

                    <PositionControl
                      x={ctaX}
                      y={ctaY}
                      onChange={(nx, ny) => {
                        setCtaX(nx);
                        setCtaY(ny);
                      }}
                    />

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <div className="flex justify-between text-[10px] text-slate-400">
                          <span>{T.opening.btnSize}</span>
                          <span className="tabular-nums text-cyan-300">{Math.round(ctaScale * 100)}%</span>
                        </div>
                        <input
                          type="range"
                          min={0.55}
                          max={1.7}
                          step={0.05}
                          value={ctaScale}
                          onChange={(e) => setCtaScale(Number(e.target.value))}
                          className="w-full accent-cyan-400"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-[10px] text-slate-400">
                          <span>{T.opening.glow}</span>
                          <span className="tabular-nums text-cyan-300">{glowIntensity}</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={48}
                          step={2}
                          value={glowIntensity}
                          onChange={(e) => setGlowIntensity(Number(e.target.value))}
                          className="w-full accent-cyan-400"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Bottom Storyboard Timeline + Export CTA */}
          <footer className="shrink-0 border-t border-slate-800/90 bg-[#060b18] px-3 py-2.5 sm:px-4 sm:py-3">
            <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex items-center justify-between text-[10px] font-bold text-slate-400">
                  <span>{T.opening.storyboard}</span>
                  <span className="text-cyan-300">
                    {T.opening.editing} {activeStage === "title" ? T.opening.editingText : activeStage === "logo" ? T.opening.editingLogo : T.opening.editingCta}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-2 rounded-xl border border-slate-800 bg-[#091124] p-2 sm:grid-cols-3">
                  <div className={`flex min-w-0 items-center gap-2 rounded-lg border p-2 ${activeStage === "title" ? "border-cyan-400 bg-cyan-500/10" : "border-slate-700/70 bg-slate-900/70"}`}>
                    <button type="button" onClick={() => jumpToStage("title")} className="flex min-w-0 flex-1 items-center gap-2 text-left">
                      <span className="text-lg text-cyan-300">T</span><span className="min-w-0"><span className="block truncate text-[11px] font-black text-white">{title || T.opening.mainTextFallback}</span><span className="block text-[9px] text-slate-400">{T.opening.scene1} · 0:00 – {showTitle ? fmtTime(duration * titleSceneEnd) : T.opening.disabled}</span></span>
                    </button>
                    <button type="button" role="switch" aria-checked={showTitle} aria-label="Activar escena de texto" onClick={() => setShowTitle(v => !v)} className={`relative h-5 w-9 shrink-0 rounded-full transition ${showTitle ? "bg-cyan-400" : "bg-slate-700"}`}><span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${showTitle ? "left-[18px]" : "left-0.5"}`} /></button>
                    <span className={`w-7 text-[9px] font-black ${showTitle ? "text-cyan-300" : "text-slate-500"}`}>{showTitle ? "ON" : "OFF"}</span>
                  </div>
                  <div className={`flex min-w-0 items-center gap-2 rounded-lg border p-2 ${activeStage === "logo" ? "border-violet-400 bg-violet-500/10" : "border-slate-700/70 bg-slate-900/70"}`}>
                    <button type="button" onClick={() => jumpToStage("logo")} className="flex min-w-0 flex-1 items-center gap-2 text-left">
                      <span className="text-lg text-violet-300">♛</span><span className="min-w-0"><span className="block truncate text-[11px] font-black text-white">{logoImg ? T.opening.yourLogo : T.opening.logoFallback}</span><span className="block text-[9px] text-slate-400">{T.opening.scene2} · {showLogo ? `${fmtTime(duration * titleSceneEnd)} – ${fmtTime(duration * logoSceneEnd)}` : T.opening.disabled}</span></span>
                    </button>
                    <button type="button" role="switch" aria-checked={showLogo} aria-label="Activar escena de logo" onClick={() => setShowLogo(v => !v)} className={`relative h-5 w-9 shrink-0 rounded-full transition ${showLogo ? "bg-violet-400" : "bg-slate-700"}`}><span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${showLogo ? "left-[18px]" : "left-0.5"}`} /></button>
                    <span className={`w-7 text-[9px] font-black ${showLogo ? "text-violet-300" : "text-slate-500"}`}>{showLogo ? "ON" : "OFF"}</span>
                  </div>
                  <div className={`flex min-w-0 items-center gap-2 rounded-lg border p-2 ${activeStage === "cta" ? "border-sky-400 bg-sky-500/10" : "border-slate-700/70 bg-slate-900/70"}`}>
                    <button type="button" onClick={() => jumpToStage("cta")} className="flex min-w-0 flex-1 items-center gap-2 text-left">
                      <span className="text-lg text-sky-300">♧</span><span className="min-w-0"><span className="block truncate text-[11px] font-black text-white">{ctaText || T.opening.ctaFallback}</span><span className="block text-[9px] text-slate-400">{T.opening.scene3} · {includeOutro ? `${fmtTime(duration * logoSceneEnd)} – ${fmtTime(duration)}` : T.opening.disabled}</span></span>
                    </button>
                    <button type="button" role="switch" aria-checked={includeOutro} aria-label="Activar escena de suscripción" onClick={() => setIncludeOutro(v => !v)} className={`relative h-5 w-9 shrink-0 rounded-full transition ${includeOutro ? "bg-sky-400" : "bg-slate-700"}`}><span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${includeOutro ? "left-[18px]" : "left-0.5"}`} /></button>
                    <span className={`w-7 text-[9px] font-black ${includeOutro ? "text-sky-300" : "text-slate-500"}`}>{includeOutro ? "ON" : "OFF"}</span>
                  </div>
                </div>
              </div>

              {/* Export Controls */}
              <div className="flex shrink-0 items-center gap-2 lg:pl-4">
                <select
                  value={resolutionScale}
                  onChange={(e) => setResolutionScale(e.target.value as "1080p" | "720p" | "4k")}
                  className="rounded-lg border border-slate-700 bg-[#0b1326] px-2.5 py-2.5 text-xs font-bold text-slate-200"
                >
                  <option value="720p">720p</option>
                  <option value="1080p">1080p</option>
                  <option value="4k">4K</option>
                </select>

                <button
                  onClick={handleExport}
                  disabled={busy}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-violet-500 px-5 py-2.5 text-xs font-black text-slate-950 shadow-lg shadow-cyan-500/25 transition hover:brightness-110 disabled:opacity-50 sm:flex-initial sm:px-6 sm:py-3"
                >
                  <span>🚀</span>
                  <span>{busy ? `${T.opening.generating} ${progress}%` : T.opening.generate}</span>
                </button>
             {busy && (
               <button
                 type="button"
                 onClick={cancelOpeningExport}
                 className="shrink-0 rounded-xl border border-rose-400/50 bg-rose-500/10 px-4 py-2.5 text-xs font-black text-rose-200 transition hover:bg-rose-500/20 sm:py-3"
               >{T.opening.cancel}</button>
             )}
              </div>
            </div>
            {error && <div className="mt-1.5 text-[11px] font-medium text-rose-400">{error}</div>}
          </footer>
        </div>
      </div>
    </div>
  );

  return typeof document !== "undefined" ? createPortal(content, document.body) : null;
}