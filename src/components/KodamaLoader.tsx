import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface KodamaLoaderProps {
  visible: boolean;
  progress: number;
  ready: boolean;
  onComplete: () => void;
}

const POD_OUTER_PATH =
  'M80 14 C84 26 116 48 122 92 C127 132 108 168 80 184 C52 168 33 132 38 92 C44 48 76 26 80 14 Z';
const POD_CENTER_RIB = 'M80 22 C80 68 80 128 80 176';
const POD_LEFT_RIB = 'M72 34 C56 64 50 116 68 166';
const POD_RIGHT_RIB = 'M88 34 C104 64 110 116 92 166';

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export const KodamaLoader: React.FC<KodamaLoaderProps> = ({
  visible,
  progress,
  ready,
  onComplete,
}) => {
  const [displayProgress, setDisplayProgress] = useState(0);
  const progressRef = useRef(progress);
  const readyRef = useRef(ready);
  const onCompleteRef = useRef(onComplete);
  const currentRef = useRef(0);
  const completedRef = useRef(false);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  useEffect(() => {
    readyRef.current = ready;
  }, [ready]);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  // Lock page scroll while the loading curtain is active
  useEffect(() => {
    if (!visible) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [visible]);

  // Smoothly interpolate percentage toward real GLB download + GPU compile state
  useEffect(() => {
    if (!visible) return;
    let rafId = 0;
    let doneTimer = 0;

    const tick = () => {
      const target = readyRef.current ? 100 : Math.min(99, progressRef.current);
      const next = currentRef.current + (target - currentRef.current) * 0.14;

      if (readyRef.current && next >= 99.4) {
        currentRef.current = 100;
        setDisplayProgress(100);
        if (!completedRef.current) {
          completedRef.current = true;
          doneTimer = window.setTimeout(() => {
            onCompleteRef.current();
          }, 340);
        }
        return;
      }

      currentRef.current = Math.max(currentRef.current, next);
      setDisplayProgress(currentRef.current);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      if (doneTimer) window.clearTimeout(doneTimer);
    };
  }, [visible]);

  const pct = Math.round(displayProgress);
  const paddedPct = String(pct).padStart(2, '0');
  const norm = displayProgress / 100;

  // Dynamic stroke draws driven strictly by real load progress
  const outerDraw = clamp01(displayProgress / 75);
  const ribDraw = clamp01((displayProgress - 25) / 65);
  const seedsOpacity = clamp01((displayProgress - 65) / 35);

  // Rising flat botanical tint fill clipped inside the pod contour (zero gradients)
  const fillHeight = norm * 172;
  const fillY = 185 - fillHeight;

  const statusText =
    displayProgress < 35
      ? 'FETCHING KODAMA PARCEL · 15.2 MB'
      : displayProgress < 82
        ? 'UNPACKING 137 GREEN PODS'
        : displayProgress < 96
          ? 'CALIBRATING STUDIO LIGHT'
          : 'PARCEL READY';

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="kodama-loader"
          role="status"
          aria-live="polite"
          aria-label={`Loading Kodama Valley 3D parcel: ${pct} percent`}
          initial={{ clipPath: 'inset(0 0 0% 0)' }}
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: 0.82, ease: [0.76, 0, 0.24, 1] }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 100,
            backgroundColor: 'var(--order)',
            color: 'var(--white)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '1.25rem var(--grid-margin) 1.75rem',
            userSelect: 'none',
          }}
        >
          {/* Top Architectural Header Bar */}
          <div
            className="cw-mono"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.75rem',
              paddingBottom: '1rem',
              borderBottom: '1px solid var(--rule-dark)',
              opacity: 0.82,
            }}
          >
            <span>Kodama Valley · Kodagu</span>
            <span>Elettaria cardamomum · 1,180m</span>
          </div>

          {/* Center Botanical Pod Specimen Frame */}
          <div
            style={{
              position: 'relative',
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              paddingBlock: '2rem',
            }}
          >
            <div
              style={{
                position: 'relative',
                width: 'min(260px, 66vw)',
                aspectRatio: '160 / 200',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {/* Hairline Caliper Corner Ticks */}
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '14px',
                  height: '14px',
                  borderTop: '1px solid var(--rule-dark-strong)',
                  borderLeft: '1px solid var(--rule-dark-strong)',
                }}
              />
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  top: 0,
                  right: 0,
                  width: '14px',
                  height: '14px',
                  borderTop: '1px solid var(--rule-dark-strong)',
                  borderRight: '1px solid var(--rule-dark-strong)',
                }}
              />
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  width: '14px',
                  height: '14px',
                  borderBottom: '1px solid var(--rule-dark-strong)',
                  borderLeft: '1px solid var(--rule-dark-strong)',
                }}
              />
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  bottom: 0,
                  right: 0,
                  width: '14px',
                  height: '14px',
                  borderBottom: '1px solid var(--rule-dark-strong)',
                  borderRight: '1px solid var(--rule-dark-strong)',
                }}
              />

              {/* Coordinate Caliper Captions */}
              <span
                className="cw-mono"
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  top: '-1.35rem',
                  left: 0,
                  opacity: 0.52,
                }}
              >
                01 · Parcel
              </span>
              <span
                className="cw-mono"
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  bottom: '-1.35rem',
                  right: 0,
                  color: 'var(--accent-matcha)',
                  opacity: 0.85,
                }}
              >
                8.2mm+
              </span>

              {/* Architectural Cardamom Pod SVG */}
              <svg
                viewBox="0 0 160 200"
                width="100%"
                height="100%"
                fill="none"
                aria-hidden="true"
              >
                <defs>
                  <clipPath id="kv-loader-pod-clip">
                    <path d={POD_OUTER_PATH} />
                  </clipPath>
                </defs>

                {/* Faint Guide Silhouette */}
                <path
                  d={POD_OUTER_PATH}
                  stroke="#ffffff"
                  strokeOpacity="0.1"
                  strokeWidth="1"
                />

                {/* Rising Solid Matcha Tint Fill (clipped inside pod contour) */}
                <rect
                  x="20"
                  y={fillY}
                  width="120"
                  height={fillHeight}
                  fill="#b5c77a"
                  fillOpacity="0.14"
                  clipPath="url(#kv-loader-pod-clip)"
                />

                {/* Outer Three-Lobed Contour Drawing */}
                <path
                  d={POD_OUTER_PATH}
                  stroke="#ffffff"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  pathLength={1}
                  strokeDasharray="1"
                  strokeDashoffset={1 - outerDraw}
                />

                {/* Longitudinal Husk Ribs & Central Seam */}
                <path
                  d={POD_CENTER_RIB}
                  stroke="#b5c77a"
                  strokeWidth="1"
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray="1"
                  strokeDashoffset={1 - ribDraw}
                />
                <path
                  d={POD_LEFT_RIB}
                  stroke="#b5c77a"
                  strokeWidth="1"
                  strokeOpacity="0.72"
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray="1"
                  strokeDashoffset={1 - ribDraw}
                />
                <path
                  d={POD_RIGHT_RIB}
                  stroke="#b5c77a"
                  strokeWidth="1"
                  strokeOpacity="0.72"
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray="1"
                  strokeDashoffset={1 - ribDraw}
                />

                {/* Three Faceted Inner Seed Marks */}
                <g opacity={seedsOpacity} fill="#dcd6ca">
                  <polygon points="80,72 86,80 80,88 74,80" />
                  <polygon points="80,96 86,104 80,112 74,104" />
                  <polygon points="80,120 85,127 80,134 75,127" />
                </g>
              </svg>
            </div>
          </div>

          {/* Bottom Editorial Telemetry, Progress Rail & Metadata */}
          <div>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'flex-end',
                gap: '1rem',
                marginBottom: '1rem',
              }}
            >
              <div
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontWeight: 900,
                  fontSize: 'clamp(3rem, 7.5vw, 6rem)',
                  lineHeight: 0.88,
                  letterSpacing: '-0.04em',
                  fontVariantNumeric: 'tabular-nums',
                  color: 'var(--white)',
                }}
              >
                {paddedPct}
                <span
                  style={{
                    fontSize: '0.4em',
                    fontWeight: 600,
                    letterSpacing: '-0.01em',
                    color: 'var(--accent-matcha)',
                    marginLeft: '0.12em',
                  }}
                >
                  %
                </span>
              </div>

              <div
                className="cw-mono"
                style={{
                  textAlign: 'right',
                  color: displayProgress >= 96 ? 'var(--accent-matcha)' : 'var(--white)',
                  opacity: displayProgress >= 96 ? 1 : 0.78,
                }}
              >
                {statusText}
              </div>
            </div>

            {/* Full-Width 1px Hairline Progress Rail */}
            <div
              style={{
                position: 'relative',
                width: '100%',
                height: '1px',
                backgroundColor: 'var(--rule-dark)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  backgroundColor: 'var(--accent-matcha)',
                  transformOrigin: 'left center',
                  transform: `scaleX(${norm})`,
                }}
              />
            </div>

            {/* Bottom Metadata Strip */}
            <div
              className="cw-mono"
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.75rem',
                paddingTop: '1rem',
                opacity: 0.68,
              }}
            >
              <span>Hand-Folded Paper · Raw Jute Twine</span>
              <span>2026 Kodagu Harvest</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
