import React, { useState } from 'react';
import { SiteTab } from './Navbar';

interface FooterProps {
  onSelectTab: (tab: SiteTab) => void;
}

export const Footer: React.FC<FooterProps> = ({ onSelectTab }) => {
  const [email, setEmail] = useState('');
  const [joined, setJoined] = useState(false);

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    setJoined(true);
  };

  return (
    <footer
      className="kv-texture-seed"
      style={{
        color: 'var(--ink-parchment)',
        paddingTop: 'clamp(4rem, 6vw, 5.5rem)',
        paddingBottom: '2.5rem',
      }}
    >
      <div className="kv-container">
        <div
          className="kv-footer-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: '1.15fr 0.75fr 1.1fr',
            gap: '2.5rem',
            paddingBottom: '3.5rem',
            borderBottom: '1px solid var(--rule-light)',
            alignItems: 'start',
          }}
        >
          <div>
            <span className="kv-mono" style={{ fontSize: '0.68rem', color: 'var(--accent-ochre-light)' }}>
              ESTATE ORIGIN
            </span>
            <p
              style={{
                marginTop: '0.8rem',
                color: 'var(--ink-parchment-muted)',
                fontSize: '0.94rem',
                lineHeight: 1.65,
                maxWidth: '30ch',
              }}
            >
              Kodama Valley Cardamom Estate
              <br />
              Upper Ridge Contour, Kodagu Hills
              <br />
              Western Ghats · 1,180m ASL
            </p>
          </div>

          <div>
            <span className="kv-mono" style={{ fontSize: '0.68rem', color: 'var(--accent-ochre-light)' }}>
              NAVIGATION
            </span>
            <ul
              style={{
                listStyle: 'none',
                padding: 0,
                margin: '0.8rem 0 0',
                display: 'grid',
                gap: '0.5rem',
                fontSize: '0.92rem',
                color: 'var(--ink-parchment-muted)',
              }}
            >
              <li>
                <button type="button" onClick={() => onSelectTab('farm')} style={{ color: 'inherit' }}>
                  The Farm
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectTab('harvest')} style={{ color: 'inherit' }}>
                  Harvest Shop
                </button>
              </li>
              <li><span>estate@kodamavalley.com</span></li>
            </ul>
          </div>

          <div>
            <span className="kv-mono" style={{ fontSize: '0.68rem', color: 'var(--accent-ochre-light)' }}>
              HARVEST DISPATCHES
            </span>
            {joined ? (
              <p style={{ marginTop: '0.85rem', color: 'var(--accent-pod-light)', fontSize: '0.94rem' }}>
                {email} is registered for the next seasonal harvest release.
              </p>
            ) : (
              <form
                onSubmit={handleJoin}
                style={{
                  marginTop: '0.85rem',
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '0.65rem',
                }}
              >
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email for seasonal notes"
                  aria-label="Email for seasonal harvest notes"
                  style={{
                    flex: '1 1 200px',
                    padding: '0.78rem 1.1rem',
                    borderRadius: '999px',
                    backgroundColor: 'var(--bg-seed-soft)',
                    border: '1px solid var(--rule-light)',
                    color: 'var(--ink-parchment)',
                  }}
                />
                <button type="submit" className="kv-btn-light" style={{ padding: '0.78rem 1.4rem' }}>
                  Join
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Oversized Editorial Display Wordmark */}
        <div
          style={{
            paddingTop: 'clamp(2.25rem, 4.5vw, 3.5rem)',
            paddingBottom: '1.25rem',
            borderBottom: '1px solid var(--rule-light)',
          }}
        >
          <div
            className="kv-serif"
            style={{
              fontSize: 'clamp(3rem, 11vw, 9.5rem)',
              lineHeight: 0.9,
              letterSpacing: '-0.03em',
              color: 'var(--ink-parchment)',
              textAlign: 'center',
              userSelect: 'none',
            }}
          >
            Kodama Valley
          </div>
        </div>

        <div
          style={{
            paddingTop: '1.35rem',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: '1rem',
            fontSize: '0.7rem',
            color: 'var(--ink-parchment-muted)',
          }}
          className="kv-mono"
        >
          <span>© 2026 KODAMA VALLEY ESTATE · SINGLE-ORIGIN GREEN CARDAMOM</span>
          <span>12°25&apos;N 75°44&apos;E</span>
        </div>
      </div>

      <style>{`
        @media (max-width: 820px) {
          .kv-footer-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </footer>
  );
};
