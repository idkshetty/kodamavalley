import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CARDAMOM_GRADES } from '../data/estate';
import { EDITORIAL_EASE, FadeUp, LineReveal } from './Reveal';

export const GradingGuide: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>(CARDAMOM_GRADES[0].id);
  const grade =
    CARDAMOM_GRADES.find((g) => g.id === selectedId) ?? CARDAMOM_GRADES[0];

  const rx = grade.caliperWidthPx / 2;
  const ry = grade.caliperHeightPx / 2;
  const cx = 160;
  const cy = 140;

  return (
    <section
      id="grades"
      className="kv-texture-dark"
      style={{
        color: 'var(--ink-parchment)',
        paddingBlock: 'var(--section-py)',
        borderTop: '1px solid var(--rule-light)',
        borderBottom: '1px solid var(--rule-light)',
      }}
    >
      <div className="kv-container">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: '2rem',
            paddingBottom: '2.25rem',
            borderBottom: '1px solid var(--rule-light)',
          }}
        >
          <div>
            <span className="kv-eyebrow kv-eyebrow-light">
              Calibration &amp; Sieve Architecture
            </span>
            <div style={{ marginTop: '0.85rem' }}>
              <LineReveal
                as="h2"
                lines={['Sorted by the', 'Millimeter.']}
                className="kv-section-title"
              />
            </div>
          </div>

          <FadeUp style={{ maxWidth: '42ch' }}>
            <p
              style={{
                margin: 0,
                color: 'var(--ink-parchment-muted)',
                fontSize: '0.98rem',
                lineHeight: 1.65,
              }}
            >
              Commercial spice brokers blend pods of mixed maturity. Every
              Kodama Valley lot passes across calibrated brass sieves so husk
              thickness, seed density, and volatile oil stay uniform per tin.
            </p>
          </FadeUp>
        </div>

        {/* Grade Pill Selector */}
        <div
          role="tablist"
          aria-label="Cardamom Grade Specifications"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.85rem',
            paddingBlock: '1.65rem',
          }}
        >
          {CARDAMOM_GRADES.map((item) => {
            const active = item.id === grade.id;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setSelectedId(item.id)}
                style={{
                  position: 'relative',
                  padding: '0.75rem 1.35rem',
                  borderRadius: '999px',
                  textAlign: 'left',
                  backgroundColor: active
                    ? 'transparent'
                    : 'rgba(54, 73, 18, 0.72)',
                  border: active
                    ? '1px solid var(--accent-pod-bright)'
                    : '1px solid var(--rule-light)',
                  color: active
                    ? 'var(--ink-seed)'
                    : 'var(--ink-parchment)',
                  transition: 'color 0.2s ease',
                  zIndex: 1,
                }}
              >
                {active && (
                  <motion.span
                    layoutId="grade-active-pill"
                    transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      borderRadius: '999px',
                      backgroundColor: 'var(--accent-pod-bright)',
                      zIndex: -1,
                    }}
                  />
                )}
                <span
                  className="kv-mono"
                  style={{
                    display: 'block',
                    fontSize: '0.62rem',
                    opacity: active ? 0.85 : 0.75,
                  }}
                >
                  {item.code}
                </span>
                <span
                  className="kv-serif"
                  style={{ fontSize: '1.35rem', lineHeight: 1.1, fontWeight: 500 }}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Architectural Blueprint + Spec Ledger */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '0.92fr 1.18fr',
            gap: 'clamp(2rem, 5vw, 4.25rem)',
            paddingTop: '1.5rem',
            alignItems: 'center',
          }}
          className="kv-grade-grid"
        >
          {/* Bespoke 1px Botanical Caliper Diagram */}
          <div
            style={{
              backgroundColor: 'var(--bg-canopy)',
              borderRadius: 'var(--radius-card)',
              border: '1px solid var(--rule-light)',
              padding: '2rem',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <div
              style={{
                width: '100%',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '1rem',
              }}
            >
              <span
                className="kv-mono"
                style={{ fontSize: '0.68rem', color: 'var(--ink-parchment-muted)' }}
              >
                FIG. 01 — BOTANICAL SECTION
              </span>
              <span
                className="kv-mono"
                style={{ fontSize: '0.68rem', color: 'var(--accent-ochre-light)' }}
              >
                {grade.sieveMm}
              </span>
            </div>

            <svg
              viewBox="0 0 320 280"
              width="100%"
              height="260"
              role="img"
              aria-label={`Scale caliper diagram for ${grade.label}`}
              style={{ maxWidth: '340px' }}
            >
              <line
                x1="28"
                y1={cy}
                x2="292"
                y2={cy}
                stroke="rgba(247, 249, 243, 0.16)"
                strokeWidth="1"
                strokeDasharray="3 4"
              />
              <line
                x1={cx}
                y1="24"
                x2={cx}
                y2="256"
                stroke="rgba(247, 249, 243, 0.16)"
                strokeWidth="1"
                strokeDasharray="3 4"
              />

              <motion.path
                initial={false}
                animate={{
                  d:
                    grade.id === 'seed'
                      ? `M ${cx} ${cy - ry} C ${cx + rx * 1.15} ${cy - ry * 0.6}, ${cx + rx * 1.15} ${cy + ry * 0.6}, ${cx} ${cy + ry} C ${cx - rx * 1.15} ${cy + ry * 0.6}, ${cx - rx * 1.15} ${cy - ry * 0.6}, ${cx} ${cy - ry} Z`
                      : `M ${cx} ${cy - ry - 12} L ${cx + 3} ${cy - ry} C ${cx + rx * 1.15} ${cy - ry * 0.55}, ${cx + rx * 1.15} ${cy + ry * 0.55}, ${cx} ${cy + ry} L ${cx} ${cy + ry + 10} L ${cx} ${cy + ry} C ${cx - rx * 1.15} ${cy + ry * 0.55}, ${cx - rx * 1.15} ${cy - ry * 0.55}, ${cx - 3} ${cy - ry} Z`,
                }}
                transition={{ duration: 0.48, ease: EDITORIAL_EASE }}
                fill="rgba(181, 195, 100, 0.18)"
                stroke="#F7F9F3"
                strokeWidth="1.25"
              />

              <motion.path
                initial={false}
                animate={{
                  d: `M ${cx} ${cy - ry} Q ${cx + rx * 0.42} ${cy} ${cx} ${cy + ry}`,
                }}
                transition={{ duration: 0.48, ease: EDITORIAL_EASE }}
                fill="none"
                stroke="rgba(247, 249, 243, 0.45)"
                strokeWidth="1"
              />
              <motion.path
                initial={false}
                animate={{
                  d: `M ${cx} ${cy - ry} Q ${cx - rx * 0.42} ${cy} ${cx} ${cy + ry}`,
                }}
                transition={{ duration: 0.48, ease: EDITORIAL_EASE }}
                fill="none"
                stroke="rgba(247, 249, 243, 0.45)"
                strokeWidth="1"
              />

              <motion.g
                initial={false}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
              >
                <motion.line
                  animate={{ x1: cx - rx - 8, x2: cx + rx + 8, y1: 236, y2: 236 }}
                  transition={{ duration: 0.48, ease: EDITORIAL_EASE }}
                  stroke="#C6D17B"
                  strokeWidth="1"
                />
                <motion.line
                  animate={{ x1: cx - rx - 8, x2: cx - rx - 8, y1: cy + 8, y2: 242 }}
                  transition={{ duration: 0.48, ease: EDITORIAL_EASE }}
                  stroke="rgba(198, 209, 123, 0.55)"
                  strokeWidth="1"
                />
                <motion.line
                  animate={{ x1: cx + rx + 8, x2: cx + rx + 8, y1: cy + 8, y2: 242 }}
                  transition={{ duration: 0.48, ease: EDITORIAL_EASE }}
                  stroke="rgba(198, 209, 123, 0.55)"
                  strokeWidth="1"
                />
                <text
                  x={cx}
                  y="256"
                  textAnchor="middle"
                  fill="#C6D17B"
                  fontSize="10"
                  fontFamily="IBM Plex Mono, monospace"
                  letterSpacing="1.2"
                >
                  WIDTH: {grade.sieveMm.toUpperCase()}
                </text>
              </motion.g>

              <motion.line
                animate={{ x1: 256, x2: 256, y1: cy - ry, y2: cy + ry }}
                transition={{ duration: 0.48, ease: EDITORIAL_EASE }}
                stroke="#C6D17B"
                strokeWidth="1"
              />
              <motion.line
                animate={{ x1: 250, x2: 262, y1: cy - ry, y2: cy - ry }}
                transition={{ duration: 0.48, ease: EDITORIAL_EASE }}
                stroke="#C6D17B"
                strokeWidth="1"
              />
              <motion.line
                animate={{ x1: 250, x2: 262, y1: cy + ry, y2: cy + ry }}
                transition={{ duration: 0.48, ease: EDITORIAL_EASE }}
                stroke="#C6D17B"
                strokeWidth="1"
              />
            </svg>

            <p
              style={{
                margin: '0.75rem 0 0',
                fontSize: '0.88rem',
                color: 'var(--ink-parchment-muted)',
                textAlign: 'center',
                lineHeight: 1.55,
                maxWidth: '34ch',
              }}
            >
              {grade.notes}
            </p>
          </div>

          {/* Specification Ledger Card */}
          <AnimatePresence mode="wait">
            <motion.div
              key={grade.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
              style={{
                backgroundColor: 'rgba(63, 84, 21, 0.92)',
                borderRadius: 'var(--radius-card)',
                border: '1px solid var(--rule-light)',
                padding: 'clamp(1.5rem, 3vw, 2.25rem)',
              }}
            >
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                  borderTop: '1px solid var(--rule-light)',
                }}
                className="kv-spec-ledger"
              >
                {[
                  ['Sieve Aperture', grade.sieveMm],
                  ['Capsule Length', grade.podLengthMm],
                  ['Essential Oil', grade.volatileOil],
                  ['Seeds per Pod', grade.seedsPerPod],
                  ['Husk Finish', grade.huskHue],
                  ['Storage Window', grade.shelfLife],
                ].map(([label, val]) => (
                  <div
                    key={label}
                    style={{
                      padding: '1.15rem 1.15rem 1.15rem 0',
                      borderBottom: '1px solid var(--rule-light)',
                    }}
                  >
                    <div
                      className="kv-mono"
                      style={{
                        fontSize: '0.68rem',
                        color: 'var(--accent-ochre-light)',
                        marginBottom: '0.35rem',
                      }}
                    >
                      {label}
                    </div>
                    <div style={{ fontSize: '1.05rem', color: 'var(--ink-parchment)' }}>
                      {val}
                    </div>
                  </div>
                ))}
              </div>

              <div
                style={{
                  paddingTop: '1.35rem',
                  display: 'grid',
                  gap: '1rem',
                }}
              >
                <div>
                  <span
                    className="kv-mono"
                    style={{
                      fontSize: '0.68rem',
                      color: 'var(--accent-ochre-light)',
                      display: 'block',
                      marginBottom: '0.3rem',
                    }}
                  >
                    Aroma Profile
                  </span>
                  <div style={{ fontSize: '1.05rem' }}>{grade.aromaProfile}</div>
                </div>
                <div>
                  <span
                    className="kv-mono"
                    style={{
                      fontSize: '0.68rem',
                      color: 'var(--accent-ochre-light)',
                      display: 'block',
                      marginBottom: '0.3rem',
                    }}
                  >
                    Recommended Kitchen Use
                  </span>
                  <div style={{ fontSize: '1.05rem', color: 'var(--ink-parchment-muted)' }}>
                    {grade.idealUse}
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <style>{`
        @media (max-width: 920px) {
          .kv-grade-grid {
            grid-template-columns: 1fr !important;
          }
        }
        @media (max-width: 540px) {
          .kv-spec-ledger {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </section>
  );
};
