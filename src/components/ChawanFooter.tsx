import React from 'react';
import { RollText } from './RollText';
import { assetUrl } from '../utils/assetUrl';

interface ChawanFooterProps {
  onOpenStore: () => void;
}

const GALLERY = [
  { src: assetUrl('images/kodama-packaging.jpg'), alt: 'Hand-wrapped Kodama Valley paper parcels' },
  { src: assetUrl('images/kodama-cardamom-bowl.jpg'), alt: 'Sorted bold green cardamom in scalloped bowl' },
  { src: assetUrl('images/kodama-parcel-closeup.jpg'), alt: 'Jute-tied parcel with green handprint seal' },
  { src: assetUrl('images/kodama-cardamom-real.jpg'), alt: 'Estate green elaichi sorted by hand' },
  { src: assetUrl('images/valley-mist.jpg'), alt: 'Western Ghats cardamom farm under dawn mist' },
];

export const ChawanFooter: React.FC<ChawanFooterProps> = ({ onOpenStore }) => {
  return (
    <footer
      style={{
        position: 'relative',
        zIndex: 5,
        backgroundColor: 'var(--bg-dark)',
        color: 'var(--white)',
        padding: 'clamp(4rem, 7vw, 6rem) var(--grid-margin) 2rem',
        borderTop: '1px solid var(--rule-dark)',
      }}
    >
      {/* Top 5-Photo Editorial Strip matching ChawanSet footer */}
      <div
        className="cw-footer-gallery"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
          gap: 'var(--grid-gutter)',
          marginBottom: 'clamp(3rem, 6vw, 5rem)',
        }}
      >
        {GALLERY.map((item) => (
          <div
            key={item.src}
            style={{
              aspectRatio: '4 / 5',
              borderRadius: '8px',
              overflow: 'hidden',
              backgroundColor: 'var(--order)',
            }}
          >
            <img
              src={item.src}
              alt={item.alt}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
        ))}
      </div>

      {/* Middle Statement & Links */}
      <div
        className="cw-footer-info"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          gap: '2rem',
          paddingBottom: '2.5rem',
          borderBottom: '1px solid var(--rule-dark)',
        }}
      >
        <p
          style={{
            margin: 0,
            maxWidth: '28rem',
            fontSize: 'clamp(1.2rem, 1.8vw, 1.45rem)',
            fontWeight: 500,
            lineHeight: 1.25,
          }}
        >
          Single-estate green cardamom grown under canopy shade in Kodagu and
          folded by hand into paper parcels.
        </p>

        <div
          className="cw-mono"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '1.25rem 2rem',
            opacity: 0.78,
          }}
        >
          <button type="button" onClick={onOpenStore}>
            <RollText text="Store" />
          </button>
          <a href="mailto:hello@kodamavalley.com">
            <RollText text="hello@kodamavalley.com" />
          </a>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <RollText text="Back to top ↑" />
          </button>
          <span>Kodagu © 2026</span>
        </div>
      </div>

      {/* Monumental Edge-to-Edge Wordmark */}
      <div
        style={{
          paddingTop: '1.5rem',
          fontFamily: 'var(--font-sans)',
          fontWeight: 900,
          fontSize: 'clamp(3.6rem, 17vw, 16rem)',
          lineHeight: 0.85,
          letterSpacing: '-0.03em',
          textTransform: 'uppercase',
          color: 'var(--white)',
          userSelect: 'none',
        }}
      >
        Kodama<sup style={{ fontSize: '0.18em', verticalAlign: 'top', fontWeight: 500 }}>®</sup>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .cw-footer-gallery {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          }
        }
      `}</style>
    </footer>
  );
};
