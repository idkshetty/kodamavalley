import React from 'react';

const TICKER_ITEMS = [
  'HARVEST LOT KV-26-04',
  '1,180M WESTERN GHATS CANOPY',
  '36-HOUR SMOKE-FREE KILN',
  '6.8% TO 7.4% VOLATILE OIL',
  'UNBLEACHED EMERALD HUSK',
  'SIEVED BY MILLIMETER',
  'SINGLE-ESTATE TRACEABLE',
  'ZERO SULFUR · ZERO DYE',
];

export const HarvestTicker: React.FC = () => {
  const repeated = [...TICKER_ITEMS, ...TICKER_ITEMS];

  return (
    <div
      className="kv-marquee-wrap"
      aria-label="Estate Provenance Ticker"
      style={{
        backgroundColor: 'var(--bg-canopy-deep)',
        color: 'var(--ink-parchment)',
        borderBottom: '1px solid var(--rule-light)',
        overflow: 'hidden',
        paddingBlock: '0.95rem',
      }}
    >
      <div className="kv-marquee-track">
        {repeated.map((item, idx) => (
          <div
            key={`${item}-${idx}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '1.75rem',
              paddingRight: '1.75rem',
              whiteSpace: 'nowrap',
            }}
          >
            <span
              className="kv-mono"
              style={{
                fontSize: '0.72rem',
                letterSpacing: '0.16em',
                color: 'var(--ink-parchment)',
              }}
            >
              {item}
            </span>
            <span
              aria-hidden="true"
              style={{
                color: 'var(--accent-pod-bright)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.72rem',
              }}
            >
              /
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
