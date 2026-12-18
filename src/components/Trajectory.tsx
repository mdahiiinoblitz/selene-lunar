import {useEffect, useId, useMemo, useRef, useState} from 'react';
import {trajectoryRoutes, type TrajectoryRoute} from '../content';
import {clamp, easeOutCubic, pinProgress, range} from '../lib/math';
import {onFrame} from '../lib/scroll';

/**
 * Trajectory Section: Interplanetary flight paths drawn as you scroll.
 * Supports the Grand Tour across 4+ planets (Earth, Moon, Mars, Jupiter, Saturn)
 * with the exact same scroll-driven inking, live distance counter, capsule ride,
 * and per-leg telemetry.
 */

const SECTION_VH = 380;
const WINDOW = [0.06, 0.92] as const;

// Celestial body positions on the 1400x620 star map
const PLANETS = {
  earth: {cx: 130, cy: 330, r: 52, name: 'EARTH', dist: '1.00 AU', color: '#6fb6ff'},
  moon: {cx: 330, cy: 190, r: 22, name: 'MOON', dist: '384,400 KM', color: '#e4e6ea'},
  mars: {cx: 580, cy: 370, r: 36, name: 'MARS', dist: '1.52 AU', color: '#ff7b54'},
  jupiter: {cx: 890, cy: 180, r: 54, name: 'JUPITER', dist: '5.20 AU', color: '#f3c27e'},
  saturn: {cx: 1220, cy: 350, r: 42, name: 'SATURN', dist: '9.58 AU', color: '#e9d8a6'},
};

// Earth texture crop from the hero layer
const LAYER = {cx: 0.657, cy: 0.498, d: 0.401};

export function Trajectory() {
  const rootRef = useRef<HTMLElement>(null);
  const legRefs = useRef<SVGPathElement[]>([]);
  const capsuleRef = useRef<SVGGElement>(null);
  const kmRef = useRef<HTMLSpanElement>(null);

  const [activeRouteId, setActiveRouteId] = useState<string>('grand-tour');
  const [leg, setLeg] = useState(0);

  const activeRoute: TrajectoryRoute = useMemo(() => {
    return trajectoryRoutes.find((r) => r.id === activeRouteId) || trajectoryRoutes[0];
  }, [activeRouteId]);

  // Unique ID prefix for SVG defs to avoid any clipping clashes
  const id = useId();

  // Dynamic SVG path definitions for each route
  const legsForRoute = useMemo(() => {
    const {earth, moon, mars, jupiter, saturn} = PLANETS;

    if (activeRoute.id === 'grand-tour') {
      return [
        // Leg 1: Earth Parking Orbit
        `M ${earth.cx} ${earth.cy - 72} a 72 72 0 1 1 -0.1 0 a 72 72 0 0 1 62 36`,
        // Leg 2: Earth → Moon transfer & Lunar swingby
        `M ${earth.cx + 62} ${earth.cy - 36} C ${earth.cx + 110} 100, ${moon.cx - 75} 90, ${moon.cx - 14} ${moon.cy - 38} a 38 38 0 1 1 0.1 0 a 38 38 0 0 1 30 24`,
        // Leg 3: Moon → Mars Interplanetary insertion
        `M ${moon.cx + 18} ${moon.cy + 18} C ${moon.cx + 110} 460, ${mars.cx - 110} 470, ${mars.cx - 16} ${mars.cy - 52} a 52 52 0 1 1 0.1 0 a 52 52 0 0 1 42 30`,
        // Leg 4: Mars → Jupiter Jovian transfer across Asteroid Belt
        `M ${mars.cx + 26} ${mars.cy - 26} C ${mars.cx + 130} 60, ${jupiter.cx - 140} 50, ${jupiter.cx - 20} ${jupiter.cy - 72} a 72 72 0 1 1 0.1 0 a 72 72 0 0 1 58 44`,
        // Leg 5: Jupiter → Saturn Ring Plane arrival
        `M ${jupiter.cx + 36} ${jupiter.cy + 36} C ${jupiter.cx + 130} 480, ${saturn.cx - 140} 490, ${saturn.cx - 24} ${saturn.cy - 60} a 60 60 0 1 1 0.1 0 a 60 60 0 0 1 48 36`,
      ];
    }

    if (activeRoute.id === 'mars') {
      return [
        `M ${earth.cx} ${earth.cy - 72} a 72 72 0 1 1 -0.1 0 a 72 72 0 0 1 62 36`,
        `M ${earth.cx + 62} ${earth.cy - 36} C ${earth.cx + 140} 160, ${moon.cx - 50} 150, ${moon.cx + 14} ${moon.cy - 32}`,
        `M ${moon.cx + 14} ${moon.cy - 32} C ${moon.cx + 140} 480, ${mars.cx - 130} 490, ${mars.cx - 20} ${mars.cy - 52}`,
        `M ${mars.cx - 20} ${mars.cy - 52} a 52 52 0 1 1 0.1 0 a 52 52 0 0 1 40 32`,
      ];
    }

    if (activeRoute.id === 'jupiter') {
      return [
        `M ${earth.cx} ${earth.cy - 72} a 72 72 0 1 1 -0.1 0 a 72 72 0 0 1 62 36`,
        `M ${earth.cx + 62} ${earth.cy - 36} C ${earth.cx + 160} 460, ${mars.cx - 80} 460, ${mars.cx + 20} ${mars.cy - 40}`,
        `M ${mars.cx + 20} ${mars.cy - 40} C ${mars.cx + 140} 60, ${jupiter.cx - 150} 50, ${jupiter.cx - 24} ${jupiter.cy - 72}`,
        `M ${jupiter.cx - 24} ${jupiter.cy - 72} a 72 72 0 1 1 0.1 0 a 72 72 0 0 1 58 44`,
      ];
    }

    if (activeRoute.id === 'saturn') {
      return [
        `M ${earth.cx} ${earth.cy - 72} a 72 72 0 1 1 -0.1 0 a 72 72 0 0 1 62 36`,
        `M ${earth.cx + 62} ${earth.cy - 36} C ${earth.cx + 300} 70, ${jupiter.cx - 140} 60, ${jupiter.cx + 16} ${jupiter.cy - 68}`,
        `M ${jupiter.cx + 16} ${jupiter.cy - 68} C ${jupiter.cx + 150} 480, ${saturn.cx - 140} 490, ${saturn.cx - 24} ${saturn.cy - 60}`,
        `M ${saturn.cx - 24} ${saturn.cy - 60} a 60 60 0 1 1 0.1 0 a 60 60 0 0 1 48 36`,
      ];
    }

    // Default Earth → Moon route
    return [
      `M ${earth.cx} ${earth.cy - 72} a 72 72 0 1 1 -0.1 0 a 72 72 0 0 1 62 36`,
      `M ${earth.cx + 62} ${earth.cy - 36} C ${earth.cx + 100} 140, ${moon.cx - 80} 140, ${moon.cx - 14} ${moon.cy - 38}`,
      `M ${moon.cx - 14} ${moon.cy - 38} a 38 38 0 1 1 0.1 0 a 38 38 0 0 1 30 22`,
      `M ${moon.cx + 20} ${moon.cy - 20} Q ${moon.cx + 36} ${moon.cy} ${moon.cx + 16} ${moon.cy + 16}`,
    ];
  }, [activeRoute.id]);

  // Keep a ref to the active route distance for rAF direct DOM manipulation
  const routeDistanceRef = useRef(activeRoute.distance);
  routeDistanceRef.current = activeRoute.distance;

  const legsCountRef = useRef(legsForRoute.length);
  legsCountRef.current = legsForRoute.length;

  useEffect(() => {
    let lastP = -1;
    let currentLegIndex = 0;

    return onFrame(() => {
      const root = rootRef.current;
      if (!root) return;
      const {p, rect, vh} = pinProgress(root);
      if (rect.bottom < 0 || rect.top > vh) return;
      if (Math.abs(p - lastP) < 0.00005) return;
      lastP = p;

      const legsCount = legsCountRef.current;
      const u = range(p, ...WINDOW) * legsCount;
      const s = clamp(Math.floor(u), 0, legsCount - 1);

      if (s !== currentLegIndex) {
        currentLegIndex = s;
        setLeg(s);
      }

      legRefs.current.forEach((path, i) => {
        if (!path) return;
        const k = easeOutCubic(clamp(u - i));
        path.style.strokeDashoffset = String(1 - k);
        if (i === s && capsuleRef.current) {
          const len = path.getTotalLength();
          const pt = path.getPointAtLength(len * k);
          capsuleRef.current.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
        }
      });

      const coast = easeOutCubic(clamp(u - 1));
      if (kmRef.current) {
        kmRef.current.textContent = Math.round(coast * routeDistanceRef.current).toLocaleString('en-US');
      }
    });
  }, [activeRouteId, legsForRoute]);

  const current = activeRoute.legs[leg] || activeRoute.legs[0];
  const earthW = (PLANETS.earth.r * 2) / LAYER.d;
  const earthH = earthW * (1520 / 2688);

  return (
    <section ref={rootRef} id="trajectory" aria-labelledby="trajectory-title" className="relative bg-void" style={{height: `${SECTION_VH}svh`}}>
      <div className="sticky top-0 flex h-screen-s flex-col overflow-hidden px-4 pt-16 pb-6 sm:px-6 md:px-[6vw] md:pt-20">
        {/* Header & Telemetry */}
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <p className="font-mono text-label text-earth uppercase">Trajectory</p>
              <span className="font-mono text-[0.625rem] text-regolith/40">·</span>
              <span className="font-mono text-[0.625rem] tracking-[0.14em] text-regolith/60 uppercase">
                {activeRoute.planets.join(' → ')}
              </span>
            </div>
            <h2 id="trajectory-title" className="mt-2 max-w-[24ch] font-display text-[1.625rem] text-white sm:text-display">
              {activeRoute.heading}
            </h2>
          </div>

          <div className="flex flex-col items-start gap-3 md:items-end">
            <p className="font-mono text-label text-regolith/60 uppercase" aria-live="off">
              Distance flown <span ref={kmRef} className="text-white tabular-nums">0</span> km
            </p>

            {/* Destination / Route Selector Buttons */}
            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Select interplanetary flight route">
              {trajectoryRoutes.map((r) => {
                const isSelected = r.id === activeRoute.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => {
                      setActiveRouteId(r.id);
                      setLeg(0);
                    }}
                    className={`rounded-[3px] px-2.5 py-1 font-mono text-[0.625rem] tracking-[0.12em] uppercase transition-all ${
                      isSelected
                        ? 'bg-earth text-void font-semibold shadow-[0_0_15px_rgba(111,182,255,0.4)]'
                        : 'bg-white/5 text-regolith/70 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {r.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* SVG Planetary System & Inking Trajectory */}
        <div className="relative flex min-h-0 flex-1 items-center justify-center">
          <svg
            viewBox="0 0 1400 620"
            className="h-auto max-h-full w-full select-none"
            role="img"
            aria-label="Interplanetary trajectory drawing across Earth, Moon, Mars, Jupiter, and Saturn."
          >
            <defs>
              {/* Earth defs */}
              <clipPath id={`${id}-earth-clip`}>
                <circle cx={PLANETS.earth.cx} cy={PLANETS.earth.cy} r={PLANETS.earth.r} />
              </clipPath>
              <radialGradient id={`${id}-earth-glow`}>
                <stop offset="0.75" stopColor="#6fb6ff" stopOpacity="0.4" />
                <stop offset="1" stopColor="#6fb6ff" stopOpacity="0" />
              </radialGradient>

              {/* Moon defs */}
              <radialGradient id={`${id}-moon-shade`} cx="35%" cy="35%" r="75%">
                <stop offset="0%" stopColor="#e4e6ea" />
                <stop offset="65%" stopColor="#8b909b" />
                <stop offset="100%" stopColor="#252932" />
              </radialGradient>

              {/* Mars defs */}
              <radialGradient id={`${id}-mars-glow`}>
                <stop offset="0.75" stopColor="#ff7b54" stopOpacity="0.38" />
                <stop offset="1" stopColor="#ff7b54" stopOpacity="0" />
              </radialGradient>
              <radialGradient id={`${id}-mars-surface`} cx="35%" cy="35%" r="75%">
                <stop offset="0%" stopColor="#f39268" />
                <stop offset="45%" stopColor="#d35400" />
                <stop offset="80%" stopColor="#962d00" />
                <stop offset="100%" stopColor="#3d1200" />
              </radialGradient>
              <clipPath id={`${id}-mars-clip`}>
                <circle cx={PLANETS.mars.cx} cy={PLANETS.mars.cy} r={PLANETS.mars.r} />
              </clipPath>

              {/* Jupiter defs */}
              <radialGradient id={`${id}-jupiter-glow`}>
                <stop offset="0.75" stopColor="#d4a373" stopOpacity="0.35" />
                <stop offset="1" stopColor="#d4a373" stopOpacity="0" />
              </radialGradient>
              <radialGradient id={`${id}-jupiter-shade`} cx="38%" cy="35%" r="75%">
                <stop offset="0%" stopColor="#faedcd" />
                <stop offset="50%" stopColor="#d4a373" />
                <stop offset="85%" stopColor="#8d5b4c" />
                <stop offset="100%" stopColor="#2b1a17" />
              </radialGradient>
              <clipPath id={`${id}-jupiter-clip`}>
                <circle cx={PLANETS.jupiter.cx} cy={PLANETS.jupiter.cy} r={PLANETS.jupiter.r} />
              </clipPath>

              {/* Saturn defs */}
              <radialGradient id={`${id}-saturn-glow`}>
                <stop offset="0.75" stopColor="#eed7a1" stopOpacity="0.32" />
                <stop offset="1" stopColor="#eed7a1" stopOpacity="0" />
              </radialGradient>
              <radialGradient id={`${id}-saturn-shade`} cx="40%" cy="35%" r="75%">
                <stop offset="0%" stopColor="#fefae0" />
                <stop offset="50%" stopColor="#e9d8a6" />
                <stop offset="85%" stopColor="#bb9457" />
                <stop offset="100%" stopColor="#382918" />
              </radialGradient>
              <clipPath id={`${id}-saturn-clip`}>
                <circle cx={PLANETS.saturn.cx} cy={PLANETS.saturn.cy} r={PLANETS.saturn.r} />
              </clipPath>
              {/* Front ring clip for 3D occlusion */}
              <clipPath id={`${id}-saturn-ring-front`}>
                <rect
                  x={PLANETS.saturn.cx - 140}
                  y={PLANETS.saturn.cy}
                  width="280"
                  height="120"
                />
              </clipPath>
            </defs>

            {/* Background Starfield */}
            <g fill="#fff">
              {Array.from({length: 90}, (_, i) => (
                <circle
                  key={i}
                  cx={(i * 187) % 1400}
                  cy={(i * 93) % 620}
                  r={i % 9 === 0 ? 1.5 : i % 4 === 0 ? 1.0 : 0.6}
                  opacity={0.12 + ((i * 37) % 55) / 100}
                />
              ))}
            </g>

            {/* Asteroid Belt particles between Mars (580) and Jupiter (890) */}
            <g fill="#9aa0a6" opacity="0.35">
              {Array.from({length: 32}, (_, i) => {
                const ax = 700 + ((i * 29) % 120);
                const ay = 80 + ((i * 47) % 460);
                return <circle key={`ast-${i}`} cx={ax} cy={ay} r={0.8 + ((i * 13) % 15) / 10} />;
              })}
            </g>

            {/* 1. EARTH */}
            <g>
              <circle cx={PLANETS.earth.cx} cy={PLANETS.earth.cy} r={PLANETS.earth.r * 1.25} fill={`url(#${id}-earth-glow)`} />
              <image
                href={`${import.meta.env.BASE_URL}layers/m/earth.webp`}
                x={PLANETS.earth.cx - LAYER.cx * earthW}
                y={PLANETS.earth.cy - LAYER.cy * earthH}
                width={earthW}
                height={earthH}
                clipPath={`url(#${id}-earth-clip)`}
                preserveAspectRatio="none"
              />
            </g>

            {/* 2. MOON */}
            <g>
              <circle cx={PLANETS.moon.cx} cy={PLANETS.moon.cy} r={PLANETS.moon.r} fill={`url(#${id}-moon-shade)`} />
              <g fill="#5d626c" opacity="0.6">
                <circle cx={PLANETS.moon.cx - 6} cy={PLANETS.moon.cy - 5} r="3.5" />
                <circle cx={PLANETS.moon.cx + 5} cy={PLANETS.moon.cy + 6} r="2.5" />
                <circle cx={PLANETS.moon.cx + 8} cy={PLANETS.moon.cy - 7} r="1.8" />
              </g>
            </g>

            {/* 3. MARS (Extra Planet 1) */}
            <g>
              <circle cx={PLANETS.mars.cx} cy={PLANETS.mars.cy} r={PLANETS.mars.r * 1.28} fill={`url(#${id}-mars-glow)`} />
              <circle cx={PLANETS.mars.cx} cy={PLANETS.mars.cy} r={PLANETS.mars.r} fill={`url(#${id}-mars-surface)`} />
              <g clipPath={`url(#${id}-mars-clip)`}>
                {/* Polar ice cap */}
                <ellipse cx={PLANETS.mars.cx} cy={PLANETS.mars.cy - PLANETS.mars.r + 4} rx={PLANETS.mars.r * 0.42} ry={PLANETS.mars.r * 0.18} fill="#ffffff" opacity="0.9" />
                {/* Surface terrain & Syrtis Major */}
                <path
                  d={`M ${PLANETS.mars.cx - PLANETS.mars.r * 0.6} ${PLANETS.mars.cy + 4} q ${PLANETS.mars.r * 0.5} -${PLANETS.mars.r * 0.3} ${PLANETS.mars.r} 0 q -${PLANETS.mars.r * 0.4} ${PLANETS.mars.r * 0.4} -${PLANETS.mars.r} 0`}
                  fill="#521500"
                  opacity="0.45"
                />
                <ellipse cx={PLANETS.mars.cx + PLANETS.mars.r * 0.25} cy={PLANETS.mars.cy + PLANETS.mars.r * 0.25} rx={PLANETS.mars.r * 0.35} ry={PLANETS.mars.r * 0.18} fill="#3d0f00" opacity="0.4" />
              </g>
            </g>

            {/* 4. JUPITER (Extra Planet 2) */}
            <g>
              <circle cx={PLANETS.jupiter.cx} cy={PLANETS.jupiter.cy} r={PLANETS.jupiter.r * 1.25} fill={`url(#${id}-jupiter-glow)`} />
              <circle cx={PLANETS.jupiter.cx} cy={PLANETS.jupiter.cy} r={PLANETS.jupiter.r} fill={`url(#${id}-jupiter-shade)`} />
              <g clipPath={`url(#${id}-jupiter-clip)`}>
                {/* Atmosphere bands */}
                <rect x={PLANETS.jupiter.cx - PLANETS.jupiter.r} y={PLANETS.jupiter.cy - PLANETS.jupiter.r * 0.55} width={PLANETS.jupiter.r * 2} height={PLANETS.jupiter.r * 0.16} fill="#7f4f24" opacity="0.45" />
                <rect x={PLANETS.jupiter.cx - PLANETS.jupiter.r} y={PLANETS.jupiter.cy - PLANETS.jupiter.r * 0.22} width={PLANETS.jupiter.r * 2} height={PLANETS.jupiter.r * 0.2} fill="#936639" opacity="0.4" />
                <rect x={PLANETS.jupiter.cx - PLANETS.jupiter.r} y={PLANETS.jupiter.cy + PLANETS.jupiter.r * 0.08} width={PLANETS.jupiter.r * 2} height={PLANETS.jupiter.r * 0.22} fill="#a68a64" opacity="0.35" />
                <rect x={PLANETS.jupiter.cx - PLANETS.jupiter.r} y={PLANETS.jupiter.cy + PLANETS.jupiter.r * 0.38} width={PLANETS.jupiter.r * 2} height={PLANETS.jupiter.r * 0.16} fill="#582f0e" opacity="0.48" />
                {/* Great Red Spot */}
                <ellipse cx={PLANETS.jupiter.cx + PLANETS.jupiter.r * 0.32} cy={PLANETS.jupiter.cy + PLANETS.jupiter.r * 0.2} rx={PLANETS.jupiter.r * 0.22} ry={PLANETS.jupiter.r * 0.13} fill="#c1440e" opacity="0.85" />
                <ellipse cx={PLANETS.jupiter.cx + PLANETS.jupiter.r * 0.32} cy={PLANETS.jupiter.cy + PLANETS.jupiter.r * 0.2} rx={PLANETS.jupiter.r * 0.13} ry={PLANETS.jupiter.r * 0.08} fill="#e05a1e" opacity="0.9" />
              </g>
            </g>

            {/* 5. SATURN (Extra Planet 3) */}
            <g>
              <circle cx={PLANETS.saturn.cx} cy={PLANETS.saturn.cy} r={PLANETS.saturn.r * 1.3} fill={`url(#${id}-saturn-glow)`} />
              {/* Back half of rings */}
              <g transform={`rotate(-18 ${PLANETS.saturn.cx} ${PLANETS.saturn.cy})`}>
                <ellipse cx={PLANETS.saturn.cx} cy={PLANETS.saturn.cy} rx={PLANETS.saturn.r * 2.15} ry={PLANETS.saturn.r * 0.65} fill="none" stroke="#d4a373" strokeWidth={PLANETS.saturn.r * 0.42} opacity="0.38" />
                <ellipse cx={PLANETS.saturn.cx} cy={PLANETS.saturn.cy} rx={PLANETS.saturn.r * 2.3} ry={PLANETS.saturn.r * 0.72} fill="none" stroke="#f4e2bb" strokeWidth={PLANETS.saturn.r * 0.18} opacity="0.6" />
                {/* Cassini Division shadow line */}
                <ellipse cx={PLANETS.saturn.cx} cy={PLANETS.saturn.cy} rx={PLANETS.saturn.r * 1.95} ry={PLANETS.saturn.r * 0.58} fill="none" stroke="#05070c" strokeWidth="2" opacity="0.75" />
              </g>
              {/* Planet body */}
              <circle cx={PLANETS.saturn.cx} cy={PLANETS.saturn.cy} r={PLANETS.saturn.r} fill={`url(#${id}-saturn-shade)`} />
              <g clipPath={`url(#${id}-saturn-clip)`}>
                <rect x={PLANETS.saturn.cx - PLANETS.saturn.r} y={PLANETS.saturn.cy - PLANETS.saturn.r * 0.2} width={PLANETS.saturn.r * 2} height={PLANETS.saturn.r * 0.14} fill="#997b4d" opacity="0.3" />
                <rect x={PLANETS.saturn.cx - PLANETS.saturn.r} y={PLANETS.saturn.cy + PLANETS.saturn.r * 0.1} width={PLANETS.saturn.r * 2} height={PLANETS.saturn.r * 0.18} fill="#c49e62" opacity="0.35" />
              </g>
              {/* Front half of rings (casts across front of planet) */}
              <g transform={`rotate(-18 ${PLANETS.saturn.cx} ${PLANETS.saturn.cy})`} clipPath={`url(#${id}-saturn-ring-front)`}>
                <ellipse cx={PLANETS.saturn.cx} cy={PLANETS.saturn.cy} rx={PLANETS.saturn.r * 2.15} ry={PLANETS.saturn.r * 0.65} fill="none" stroke="#d4a373" strokeWidth={PLANETS.saturn.r * 0.42} opacity="0.55" />
                <ellipse cx={PLANETS.saturn.cx} cy={PLANETS.saturn.cy} rx={PLANETS.saturn.r * 2.3} ry={PLANETS.saturn.r * 0.72} fill="none" stroke="#f4e2bb" strokeWidth={PLANETS.saturn.r * 0.18} opacity="0.8" />
              </g>
            </g>

            {/* Ghost Trajectory Route (Dashed Guide) */}
            {legsForRoute.map((d, i) => (
              <path key={`ghost-${activeRoute.id}-${i}`} d={d} fill="none" stroke="#fff" strokeOpacity="0.1" strokeWidth="1.5" strokeDasharray="3 6" />
            ))}

            {/* Inked Trajectory Route (Drawn by Scroll) */}
            {legsForRoute.map((d, i) => (
              <path
                key={`inked-${activeRoute.id}-${i}`}
                ref={(el) => {
                  if (el) legRefs.current[i] = el;
                }}
                d={d}
                pathLength={1}
                fill="none"
                stroke={i % 2 === 1 ? '#6fb6ff' : '#f2e6c9'}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray="1 1"
                strokeDashoffset="1"
              />
            ))}

            {/* Moving Capsule Marker */}
            <g ref={capsuleRef} transform={`translate(${PLANETS.earth.cx} ${PLANETS.earth.cy - 72})`}>
              <circle r="14" fill="#6fb6ff" opacity="0.25" className="animate-pulse" />
              <circle r="5" fill="#ffffff" />
            </g>

            {/* Planet Labels & Orbital Readouts */}
            {Object.values(PLANETS).map((p) => {
              const isIncluded = activeRoute.planets.includes(p.name);
              return (
                <g key={p.name} fontFamily="IBM Plex Mono, monospace" className="transition-opacity duration-500" opacity={isIncluded ? 1 : 0.4}>
                  <text
                    x={p.cx}
                    y={p.cy + p.r + 34}
                    textAnchor="middle"
                    fontSize="12"
                    letterSpacing="2.5"
                    fill={isIncluded ? '#ffffff' : '#8b909b'}
                    fontWeight="500"
                  >
                    {p.name}
                  </text>
                  <text
                    x={p.cx}
                    y={p.cy + p.r + 48}
                    textAnchor="middle"
                    fontSize="9"
                    letterSpacing="1.5"
                    fill="#8b909b"
                    opacity="0.8"
                  >
                    {p.dist}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Current Leg Telemetry & Navigation */}
        <div className="grid gap-3 border-t border-white/10 pt-4 md:grid-cols-[auto_1fr_auto] md:items-end md:gap-8">
          <div>
            <p className="font-mono text-label text-earth uppercase">
              {current.day} · Leg {leg + 1}/{activeRoute.legs.length}
            </p>
            <p className="font-mono text-[0.625rem] text-regolith/50 uppercase">
              Mission: {activeRoute.name}
            </p>
          </div>

          <div key={`${activeRoute.id}-${leg}`} className="animate-[leg-in_0.5s_cubic-bezier(0.2,0.7,0.1,1)]" aria-live="polite">
            <h3 className="font-display text-[1rem] tracking-[0.08em] text-white uppercase sm:text-[1.25rem]">{current.title}</h3>
            <p className="mt-1 max-w-[42rem] text-body text-regolith/70">{current.body}</p>
          </div>

          <div className="flex gap-1.5" aria-hidden="true">
            {activeRoute.legs.map((_, i) => (
              <span key={i} className={`h-1 w-8 rounded-full transition-colors duration-500 ${i <= leg ? 'bg-earth' : 'bg-white/15'}`} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
