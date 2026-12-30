import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface KodamaLoaderProps {
  visible: boolean;
  progress: number;
  ready: boolean;
  onComplete: () => void;
}

const HAND_OVAL_PATH =
  'M 36 22 C 88 4, 184 8, 202 44 C 216 74, 162 94, 98 90 C 34 86, 8 64, 20 38 C 28 20, 62 12, 104 14';

function getStageNote(pct: number): { text: string; tilt: number } {
  if (pct < 25) return { text: 'sorting the green pods...', tilt: -1.4 };
  if (pct < 55) return { text: 'folding the cotton paper...', tilt: 1.1 };
  if (pct < 82) return { text: 'tying the jute twine...', tilt: -0.9 };
  if (pct < 96) return { text: 'stamping the valley seal...', tilt: 1.3 };
  return { text: 'parcel ready.', tilt: -0.5 };
}

export const KodamaLoader: React.FC<KodamaLoaderProps> = ({
  visible,
  progress,
  ready,
  onComplete,
}) => {
  const [displayProgress, setDisplayProgress] = useState(0);
  const [revealing, setRevealing] = useState(false);

  const progressRef = useRef(progress);
  const readyRef = useRef(ready);
  const onCompleteRef = useRef(onComplete);
  const currentRef = useRef(0);
  const triggeredRef = useRef(false);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  useEffect(() => {
    readyRef.current = ready;
  }, [ready]);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  // Lock page scroll only while the dark canvas covers the viewport
  useEffect(() => {
    if (!visible || revealing) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [visible, revealing]);

  // Smoothly interpolate percentage toward real GLB download + GPU compile readiness
  useEffect(() => {
    if (!visible) return;
    let rafId = 0;
    let revealTimer = 0;
    let completeTimer = 0;

    const tick = () => {
      const target = readyRef.current ? 100 : Math.min(99, progressRef.current);
      const next = currentRef.current + (target - currentRef.current) * 0.14;

      if (readyRef.current && next >= 99.4) {
        currentRef.current = 100;
        setDisplayProgress(100);
        if (!triggeredRef.current) {
          triggeredRef.current = true;
          revealTimer = window.setTimeout(() => {
            setRevealing(true);
            completeTimer = window.setTimeout(() => {
              onCompleteRef.current();
            }, 860);
          }, 220);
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
      if (revealTimer) window.clearTimeout(revealTimer);
      if (completeTimer) window.clearTimeout(completeTimer);
    };
  }, [visible]);

  if (!visible) return null;

  const pct = Math.round(displayProgress);
  const norm = Math.max(0, Math.min(1, displayProgress / 100));
  const clipRight = Math.max(0, 100 - displayProgress);
  const note = getStageNote(displayProgress);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Loading Kodama Valley 3D parcel: ${pct} percent`}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: revealing ? 'none' : 'auto',
        userSelect: 'none',
        overflow: 'hidden',
      }}
    >
      {/* Layer 1: Diagonal-Wiping Matte Ink Curtain with Subtle Paper Grain */}
      <motion.div
        aria-hidden="true"
        initial={{ clipPath: 'polygon(0% 0%, 130% 0%, 100% 100%, 0% 100%)' }}
        animate={
          revealing
            ? { clipPath: 'polygon(0% 0%, 0% 0%, -30% 100%, 0% 100%)' }
            : { clipPath: 'polygon(0% 0%, 130% 0%, 100% 100%, 0% 100%)' }
        }
        transition={{ duration: 0.78, ease: [0.76, 0, 0.24, 1] }}
        style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: '#161914',
        }}
      >
        <svg
          width="100%"
          height="100%"
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            opacity: 0.05,
            pointerEvents: 'none',
          }}
        >
          <filter id="kv-loader-grain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.82"
              numOctaves="3"
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter="url(#kv-loader-grain)" />
        </svg>
      </motion.div>

      {/* Layer 2: Hand-Brushed Marker Wordmark (Reveals Left-to-Right, Floats Over Wipe) */}
      <motion.div
        animate={revealing ? { opacity: 0, y: -16 } : { opacity: 1, y: 0 }}
        transition={
          revealing
            ? { duration: 0.36, delay: 0.34, ease: [0.33, 1, 0.68, 1] }
            : { duration: 0.2 }
        }
        style={{
          position: 'relative',
          zIndex: 2,
          marginBottom: '2.75rem',
          paddingInline: '1.25rem',
          transform: 'rotate(-2.6deg)',
          maxWidth: '100vw',
        }}
      >
        <div
          style={{
            clipPath: `inset(-8% ${clipRight}% -8% 0%)`,
          }}
        >
          <div
            style={{
              fontFamily: "'Permanent Marker', var(--font-sans)",
              fontSize: 'clamp(2.85rem, 10.6vw, 9.5rem)',
              lineHeight: 0.94,
              letterSpacing: '0.02em',
              color: '#f2f0ea',
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
              textAlign: 'center',
            }}
          >
            Kodama Valley
          </div>
        </div>
      </motion.div>

      {/* Layer 3: Hand-Sketched Oval Counter & Handwritten Masking-Tape Note */}
      <motion.div
        animate={revealing ? { opacity: 0, y: 8 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.33, 1, 0.68, 1] }}
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        {/* Hand-Drawn Imperfect Oval Wrapping Percentage */}
        <div
          style={{
            position: 'relative',
            width: '216px',
            height: '98px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg
            viewBox="0 0 216 98"
            width="216"
            height="98"
            fill="none"
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              overflow: 'visible',
            }}
          >
            <path
              d={HAND_OVAL_PATH}
              stroke="#f2f0ea"
              strokeOpacity="0.1"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d={HAND_OVAL_PATH}
              stroke="#f2f0ea"
              strokeWidth="2.4"
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset={1 - norm}
            />
          </svg>

          <span
            style={{
              fontFamily: "'Caveat', cursive",
              fontWeight: 600,
              fontSize: 'clamp(2.2rem, 4.2vw, 3.1rem)',
              color: '#f2f0ea',
              letterSpacing: '0.02em',
              lineHeight: 1,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {pct}%
          </span>
        </div>

        {/* Torn Paper Masking-Tape Strip Cycling Authentic Prep Notes */}
        <div
          style={{
            marginTop: '1.15rem',
            minHeight: '2rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <AnimatePresence mode="wait">
            <motion.span
              key={note.text}
              initial={{ opacity: 0, y: 4, rotate: note.tilt - 1 }}
              animate={{ opacity: 1, y: 0, rotate: note.tilt }}
              exit={{ opacity: 0, y: -4, rotate: note.tilt + 1 }}
              transition={{ duration: 0.24, ease: [0.33, 1, 0.68, 1] }}
              style={{
                display: 'inline-block',
                backgroundColor: '#e3ded3',
                color: '#161914',
                padding: '0.22rem 1.05rem 0.28rem',
                clipPath: 'polygon(1.5% 4%, 99% 0%, 98% 96%, 0% 100%)',
                fontFamily: "'Caveat', cursive",
                fontWeight: 600,
                fontSize: '1.18rem',
                letterSpacing: '0.01em',
                lineHeight: 1.15,
                whiteSpace: 'nowrap',
              }}
            >
              {note.text}
            </motion.span>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};
