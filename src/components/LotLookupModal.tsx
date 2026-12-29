import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LOT_RECORDS, LotRecord } from '../data/estate';
import { EDITORIAL_EASE } from './Reveal';

interface LotLookupModalProps {
  isOpen: boolean;
  initialLot?: string;
  onClose: () => void;
}

const SAMPLE_CODES = Object.keys(LOT_RECORDS);

export const LotLookupModal: React.FC<LotLookupModalProps> = ({
  isOpen,
  initialLot,
  onClose,
}) => {
  const [query, setQuery] = useState(initialLot || 'KV-26-04');

  useEffect(() => {
    if (initialLot) setQuery(initialLot);
  }, [initialLot]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const normalized = query.trim().toUpperCase();
  const record: LotRecord | undefined = LOT_RECORDS[normalized];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Trace Cardamom Lot Ledger"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 85,
            backgroundColor: 'rgba(30, 41, 11, 0.58)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.25rem',
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '720px',
              maxHeight: '90vh',
              overflowY: 'auto',
              backgroundColor: 'var(--bg-card)',
              borderRadius: '28px',
              border: '1px solid var(--rule-strong)',
              padding: 'clamp(1.5rem, 4vw, 2.75rem)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: '1rem',
                marginBottom: '1.5rem',
              }}
            >
              <div>
                <span className="kv-eyebrow">Estate Traceability Archive</span>
                <h3
                  className="kv-serif"
                  style={{ fontSize: '2.1rem', lineHeight: 1.08, margin: '0.5rem 0 0' }}
                >
                  Inspect Your Tin Lot
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="kv-mono"
                aria-label="Close lot ledger"
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--bg-parchment)',
                  border: '1px solid var(--rule-hairline)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.95rem',
                }}
              >
                ×
              </button>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem' }}>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter lot code e.g. KV-26-04"
                aria-label="Lot code"
                className="kv-mono"
                style={{
                  flex: 1,
                  padding: '0.85rem 1.2rem',
                  borderRadius: '999px',
                  backgroundColor: 'var(--bg-parchment)',
                  border: '1px solid var(--rule-strong)',
                  fontSize: '0.85rem',
                }}
              />
            </div>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '0.45rem',
                marginBottom: '1.75rem',
              }}
            >
              {SAMPLE_CODES.map((code) => {
                const active = code === normalized;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setQuery(code)}
                    className="kv-mono"
                    style={{
                      fontSize: '0.68rem',
                      padding: '0.4rem 0.8rem',
                      borderRadius: '999px',
                      border: active
                        ? '1px solid var(--bg-canopy)'
                        : '1px solid var(--rule-hairline)',
                      backgroundColor: active ? 'var(--bg-canopy)' : 'var(--bg-parchment)',
                      color: active ? 'var(--ink-parchment)' : 'var(--ink-muted)',
                    }}
                  >
                    {code}
                  </button>
                );
              })}
            </div>

            {record ? (
              <div
                style={{
                  backgroundColor: 'var(--bg-parchment)',
                  borderRadius: '22px',
                  border: '1px solid var(--rule-hairline)',
                  padding: '1.5rem',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    paddingBottom: '1rem',
                    borderBottom: '1px solid var(--rule-hairline)',
                  }}
                >
                  <div>
                    <div className="kv-mono" style={{ fontSize: '0.7rem', color: 'var(--accent-pod)' }}>
                      LOT {record.lotCode}
                    </div>
                    <div className="kv-serif" style={{ fontSize: '1.55rem', marginTop: '0.2rem' }}>
                      {record.releaseName}
                    </div>
                  </div>
                  <span className="kv-mono" style={{ fontSize: '0.7rem', color: 'var(--ink-muted)' }}>
                    {record.grade}
                  </span>
                </div>

                <p style={{ margin: '1rem 0 1.25rem', color: 'var(--ink-muted)', fontSize: '0.94rem', lineHeight: 1.6 }}>
                  {record.summary}
                </p>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                    gap: '0.95rem 1.5rem',
                    borderTop: '1px solid var(--rule-hairline)',
                    paddingTop: '1rem',
                  }}
                  className="kv-lot-grid"
                >
                  {[
                    ['Estate Parcel', record.parcel],
                    ['Elevation', record.elevation],
                    ['Harvest Date', record.harvestDate],
                    ['Kiln Schedule', `${record.kilnWindow} (${record.kilnTemp})`],
                    ['1,8-Cineole (GC-MS)', record.cineole],
                    ['α-Terpinyl Acetate', record.terpinylAcetate],
                    ['Residual Moisture', record.moisture],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <div className="kv-mono" style={{ fontSize: '0.65rem', color: 'var(--ink-muted)' }}>
                        {k}
                      </div>
                      <div style={{ fontSize: '0.92rem', marginTop: '0.15rem' }}>{v}</div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div
                style={{
                  padding: '1.5rem',
                  borderRadius: '20px',
                  border: '1px solid var(--rule-hairline)',
                  color: 'var(--ink-muted)',
                  fontSize: '0.94rem',
                }}
              >
                No lot record found for &ldquo;{query}&rdquo;. Select one of the
                active 2026 harvest codes above (for example{' '}
                <span className="kv-mono">KV-26-04</span>) to inspect its kiln and
                GC-MS volatile oil dossier.
              </div>
            )}
          </motion.div>

          <style>{`
            @media (max-width: 560px) {
              .kv-lot-grid {
                grid-template-columns: 1fr !important;
              }
            }
          `}</style>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
