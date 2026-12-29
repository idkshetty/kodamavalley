import React, { useState } from 'react';
import { FadeUp, LineReveal } from './Reveal';

interface TradeAndNewsletterProps {
  onOpenLotLookup: (code?: string) => void;
}

export const TradeAndNewsletter: React.FC<TradeAndNewsletterProps> = ({
  onOpenLotLookup,
}) => {
  const [tradeName, setTradeName] = useState('');
  const [tradeEmail, setTradeEmail] = useState('');
  const [tradeNote, setTradeNote] = useState('');
  const [tradeSent, setTradeSent] = useState(false);

  const [ledgerEmail, setLedgerEmail] = useState('');
  const [ledgerSent, setLedgerSent] = useState(false);

  const handleTradeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTradeSent(true);
  };

  const handleLedgerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLedgerSent(true);
  };

  return (
    <section
      id="trade"
      className="kv-texture-light"
      style={{
        paddingBlock: 'var(--section-py)',
      }}
    >
      <div className="kv-container">
        {/* Inline Trace Your Tin Band */}
        <FadeUp>
          <div
            style={{
              backgroundColor: 'var(--bg-card)',
              borderRadius: 'var(--radius-card)',
              border: '1px solid var(--rule-hairline)',
              padding: 'clamp(1.65rem, 3.5vw, 2.5rem)',
              marginBottom: '2.5rem',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '1.5rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
              <img
                src="/images/cardamom-pod-horizontal.png"
                alt=""
                aria-hidden="true"
                className="kv-hide-sm"
                style={{ width: '58px', height: '36px', objectFit: 'contain' }}
              />
              <div>
                <span className="kv-eyebrow">Batch Provenance Verification</span>
                <h3
                  className="kv-serif"
                  style={{ fontSize: 'clamp(1.65rem, 2.5vw, 2.2rem)', margin: '0.35rem 0 0.25rem' }}
                >
                  Every tin carries a parcel number.
                </h3>
                <p style={{ margin: 0, color: 'var(--ink-muted)', fontSize: '0.94rem' }}>
                  Verify kiln temperature, picking date, and GC-MS essential oil
                  breakdown for any 2026 harvest tin.
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              <button
                type="button"
                onClick={() => onOpenLotLookup('KV-26-04')}
                className="kv-btn-primary"
              >
                Trace Lot KV-26-04
              </button>
              <button
                type="button"
                onClick={() => onOpenLotLookup()}
                className="kv-btn-outline"
              >
                Search All Lots
              </button>
            </div>
          </div>
        </FadeUp>

        {/* Two-Column Botanical Card Split */}
        <div
          className="kv-trade-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '2rem',
          }}
        >
          {/* Left: Wholesale & Roaster Allocation */}
          <div
            style={{
              backgroundColor: 'var(--bg-card)',
              borderRadius: 'var(--radius-card)',
              border: '1px solid var(--rule-hairline)',
              padding: 'clamp(2rem, 4vw, 3rem)',
            }}
          >
            <span className="kv-eyebrow">Hospitality, Bakeries &amp; Tea Blenders</span>
            <div style={{ marginTop: '0.75rem', marginBottom: '1rem' }}>
              <LineReveal
                as="h2"
                lines={['Trade & Roaster', 'Allocations.']}
                className="kv-section-title"
              />
            </div>
            <p
              style={{
                color: 'var(--ink-muted)',
                fontSize: '0.96rem',
                lineHeight: 1.65,
                maxWidth: '42ch',
                marginBottom: '1.75rem',
              }}
            >
              We ship 5 kg and 10 kg nitrogen-flushed foil sacks directly from
              the curing house to bakeries, distilleries, and specialty tea
              programs worldwide.
            </p>

            {tradeSent ? (
              <div
                style={{
                  padding: '1.5rem',
                  borderRadius: '20px',
                  backgroundColor: 'var(--bg-parchment)',
                  border: '1px solid var(--rule-strong)',
                }}
              >
                <div className="kv-mono" style={{ fontSize: '0.72rem', color: 'var(--accent-pod)' }}>
                  INQUIRY LOGGED
                </div>
                <p style={{ margin: '0.5rem 0 0', fontSize: '0.94rem' }}>
                  Our estate desk has received your allocation request for{' '}
                  <strong>{tradeName}</strong> and will send current FOB harvest
                  sheets to {tradeEmail}.
                </p>
              </div>
            ) : (
              <form onSubmit={handleTradeSubmit} style={{ display: 'grid', gap: '0.85rem' }}>
                <input
                  required
                  type="text"
                  value={tradeName}
                  onChange={(e) => setTradeName(e.target.value)}
                  placeholder="Bakery, Roastery, or Kitchen Name"
                  aria-label="Business name"
                  style={{
                    padding: '0.85rem 1.1rem',
                    borderRadius: '16px',
                    backgroundColor: 'var(--bg-parchment)',
                    border: '1px solid var(--rule-hairline)',
                  }}
                />
                <input
                  required
                  type="email"
                  value={tradeEmail}
                  onChange={(e) => setTradeEmail(e.target.value)}
                  placeholder="Purchasing Email"
                  aria-label="Purchasing email"
                  style={{
                    padding: '0.85rem 1.1rem',
                    borderRadius: '16px',
                    backgroundColor: 'var(--bg-parchment)',
                    border: '1px solid var(--rule-hairline)',
                  }}
                />
                <input
                  type="text"
                  value={tradeNote}
                  onChange={(e) => setTradeNote(e.target.value)}
                  placeholder="Preferred grade & monthly volume (e.g. 10 kg 8mm+)"
                  aria-label="Preferred grade and volume"
                  style={{
                    padding: '0.85rem 1.1rem',
                    borderRadius: '16px',
                    backgroundColor: 'var(--bg-parchment)',
                    border: '1px solid var(--rule-hairline)',
                  }}
                />
                <button type="submit" className="kv-btn-primary" style={{ justifySelf: 'start', marginTop: '0.35rem' }}>
                  Request Wholesale Sheet →
                </button>
              </form>
            )}
          </div>

          {/* Right: Harvest Ledger Dispatch */}
          <div
            style={{
              backgroundColor: 'var(--bg-card)',
              borderRadius: 'var(--radius-card)',
              border: '1px solid var(--rule-hairline)',
              padding: 'clamp(2rem, 4vw, 3rem)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <span className="kv-eyebrow">Seasonal Notes</span>
              <div style={{ marginTop: '0.75rem', marginBottom: '1rem' }}>
                <LineReveal
                  as="h2"
                  lines={['The Harvest', 'Ledger.']}
                  className="kv-section-title"
                />
              </div>
              <p
                style={{
                  color: 'var(--ink-muted)',
                  fontSize: '0.96rem',
                  lineHeight: 1.65,
                  maxWidth: '40ch',
                  marginBottom: '2rem',
                }}
              >
                Four dispatches a year. Monsoon blossom counts, first-pick tin
                openings, and field recipes from our curing house—never weekly
                promotions.
              </p>
            </div>

            {ledgerSent ? (
              <div
                style={{
                  padding: '1.5rem',
                  borderRadius: '20px',
                  backgroundColor: 'var(--bg-parchment)',
                  border: '1px solid var(--rule-strong)',
                }}
              >
                <div className="kv-mono" style={{ fontSize: '0.72rem', color: 'var(--accent-pod)' }}>
                  SUBSCRIBED TO HARVEST LEDGER
                </div>
                <p style={{ margin: '0.5rem 0 0', fontSize: '0.94rem' }}>
                  {ledgerEmail} has been added for the next monsoon bloom note.
                </p>
              </div>
            ) : (
              <form
                onSubmit={handleLedgerSubmit}
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                }}
              >
                <input
                  required
                  type="email"
                  value={ledgerEmail}
                  onChange={(e) => setLedgerEmail(e.target.value)}
                  placeholder="Enter your email address"
                  aria-label="Email address for Harvest Ledger"
                  style={{
                    flex: '1 1 220px',
                    padding: '0.9rem 1.2rem',
                    borderRadius: '999px',
                    backgroundColor: 'var(--bg-parchment)',
                    border: '1px solid var(--rule-hairline)',
                  }}
                />
                <button type="submit" className="kv-btn-primary">
                  Join Ledger
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .kv-trade-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </section>
  );
};
