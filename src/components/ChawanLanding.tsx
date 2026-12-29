import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { EditionId } from '../data/storeProducts';
import { ChawanOrder } from './ChawanOrder';
import { ChawanFooter } from './ChawanFooter';
import { KodamaStage3D } from './KodamaStage3D';
import { RollText } from './RollText';
import { assetUrl } from '../utils/assetUrl';

interface ChawanLandingProps {
  selectedEditionId: EditionId;
  onSelectEdition: (id: EditionId) => void;
  onOpenStore: () => void;
  onLoadProgress?: (percent: number) => void;
  onSceneReady?: () => void;
}

const STATEMENT_WORDS =
  'The green husk keeps its essential oil sealed until you split it. Eighteen to twenty-two oily dark seeds rest inside a pale cream chamber, folded into paper and tied by hand on the farm.'.split(
    ' '
  );

export const ChawanLanding: React.FC<ChawanLandingProps> = ({
  selectedEditionId,
  onSelectEdition,
  onOpenStore,
  onLoadProgress,
  onSceneReady,
}) => {
  const statementRef = useRef<HTMLDivElement>(null);
  const [litRatio, setLitRatio] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const el = statementRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(1, el.offsetHeight - window.innerHeight * 0.45);
      const passed = window.innerHeight * 0.65 - rect.top;
      setLitRatio(Math.max(0, Math.min(1, passed / total)));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div style={{ position: 'relative', backgroundColor: 'var(--bg-dark)' }}>
      {/* Fixed 3D Scroll Stage (Parcel -> Burst -> Hero Floating Pod -> Split Open + Seeds) */}
      <KodamaStage3D onLoadProgress={onLoadProgress} onSceneReady={onSceneReady} />

      {/* 00 · FILM HERO (#hero) */}
      <section
        id="hero"
        style={{
          position: 'relative',
          minHeight: '100dvh',
          padding: '5.5rem var(--grid-margin) 2.5rem',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: 'var(--bg-dark)',
          overflow: 'clip',
        }}
      >
        {/* Subtle muted atmospheric backdrop photo behind 3D parcel */}
        <img
          src={assetUrl('images/valley-mist.jpg')}
          alt=""
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: 0.14,
            pointerEvents: 'none',
          }}
        />

        {/* Monumental Edge-to-Edge ChawanSet Wordmark */}
        <div style={{ position: 'relative', zIndex: 3 }}>
          <div style={{ overflow: 'hidden' }}>
            <motion.h1
              initial={{ y: '105%' }}
              animate={{ y: '0%' }}
              transition={{ duration: 0.9, ease: [0.33, 1, 0.68, 1] }}
              style={{
                margin: 0,
                fontFamily: 'var(--font-sans)',
                fontWeight: 900,
                fontSize: 'clamp(4rem, 18.2vw, 17.5rem)',
                letterSpacing: '-0.03em',
                lineHeight: 0.88,
                color: 'var(--white)',
                textTransform: 'uppercase',
              }}
            >
              Kodama
            </motion.h1>
          </div>

          <div
            style={{
              marginTop: '1.75rem',
              maxWidth: '28rem',
            }}
          >
            <div style={{ fontSize: '0.95rem', fontWeight: 500, opacity: 0.88 }}>
              (Green cardamom kept whole)
            </div>
            <p
              style={{
                margin: '0.65rem 0 0',
                fontSize: '1.08rem',
                lineHeight: 1.45,
                opacity: 0.78,
              }}
            >
              Shade-grown at 1,180 meters in Kodagu. Folded into paper parcels,
              tied with raw jute twine, and sent directly from our valley.
            </p>
          </div>
        </div>

        {/* Bottom 3-Column ChawanSet Metadata Strip */}
        <div
          className="cw-hero-meta"
          style={{
            position: 'relative',
            zIndex: 3,
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: '1rem',
            borderTop: '1px solid var(--rule-dark)',
            paddingTop: '1.15rem',
          }}
        >
          <div className="cw-mono" style={{ opacity: 0.76 }}>
            ©2026 · Kodama Valley · Elettaria cardamomum
          </div>
          <div className="cw-mono" style={{ opacity: 0.76 }}>
            Scroll to open parcel ↓
          </div>
          <div className="cw-mono" style={{ color: 'var(--accent-matcha)' }}>
            2026 Kodagu Harvest
          </div>
        </div>
      </section>

      {/* 01 · THE PARCEL UNBOXING & BURST (#unbox) */}
      <section
        id="unbox"
        style={{
          position: 'relative',
          minHeight: '220dvh',
          padding: '6.5rem var(--grid-margin) 4rem',
          backgroundColor: 'var(--bg-dark)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div
          style={{
            position: 'relative',
            zIndex: 3,
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '1.5rem',
          }}
        >
          <p
            style={{
              margin: 0,
              maxWidth: '24rem',
              fontSize: 'clamp(1.15rem, 1.8vw, 1.5rem)',
              fontWeight: 500,
              lineHeight: 1.2,
              letterSpacing: '-0.015em',
            }}
          >
            Unfasten the jute twine. Lift the hand-stamped seal. Eighteen whole
            green cardamom pods burst free from breathable cotton paper.
          </p>

          <div
            className="cw-mono"
            style={{ textAlign: 'right', opacity: 0.76, lineHeight: 1.45 }}
          >
            Paper &amp; Jute
            <br />
            Hand-Wrapped on the Farm
            <br />
            Kodama Valley
          </div>
        </div>

        <div style={{ position: 'relative', zIndex: 3, marginTop: 'auto' }}>
          <div className="cw-mono" style={{ opacity: 0.7, marginBottom: '0.6rem' }}>
            01 · Kodama Parcel
          </div>
          <h2 className="cw-heading">
            A paper
            <br />
            parcel
          </h2>
        </div>
      </section>

      {/* 02 · FLOATING HERO GREEN CARDAMOM POD (#husk) */}
      <section
        id="husk"
        style={{
          position: 'relative',
          minHeight: '140dvh',
          padding: '6rem var(--grid-margin) 4rem',
          backgroundColor: 'var(--bg-dark)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div
          style={{
            position: 'relative',
            zIndex: 3,
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: '1.5rem',
          }}
        >
          <p
            style={{
              margin: 0,
              maxWidth: '25rem',
              fontSize: 'clamp(1.15rem, 1.8vw, 1.5rem)',
              fontWeight: 500,
              lineHeight: 1.2,
            }}
          >
            Plump, three-lobed green pods harvested from low canopy runners.
            Zero bleach, zero dye, zero mineral polish.
          </p>
          <div className="cw-mono" style={{ textAlign: 'right', opacity: 0.76, lineHeight: 1.45 }}>
            Outer Pod
            <br />
            Unbleached Emerald Husk
            <br />
            8.2mm+ Reserve
          </div>
        </div>

        <div style={{ position: 'relative', zIndex: 3 }}>
          <div className="cw-mono" style={{ opacity: 0.7, marginBottom: '0.6rem' }}>
            02 · Elettaria cardamomum
          </div>
          <h2 className="cw-heading">
            A green
            <br />
            husk
          </h2>
        </div>
      </section>

      {/* SCROLL-LIT STATEMENT (Exact ChawanSet .parts-statement) */}
      <section
        id="statement"
        ref={statementRef}
        style={{
          position: 'relative',
          minHeight: '120dvh',
          padding: '7rem var(--grid-margin)',
          backgroundColor: 'var(--bg-dark)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div className="cw-mono" style={{ position: 'relative', zIndex: 3, opacity: 0.75 }}>
          Natural Architecture
          <br />
          Sealed Until Cracked
        </div>

        <p
          className="cw-statement"
          style={{
            position: 'relative',
            zIndex: 3,
            maxWidth: '26ch',
          }}
        >
          {STATEMENT_WORDS.map((word, idx) => {
            const threshold = idx / STATEMENT_WORDS.length;
            const isLit = litRatio >= threshold;
            return (
              <span
                key={`${word}-${idx}`}
                style={{
                  color: isLit ? '#ffffff' : 'rgba(255, 255, 255, 0.22)',
                  transition: 'color 0.25s ease',
                }}
              >
                {word}{' '}
              </span>
            );
          })}
        </p>
      </section>

      {/* 03 · SPLIT OPEN 3D POD & ANATOMY CALLOUTS (#split) */}
      <section
        id="split"
        style={{
          position: 'relative',
          minHeight: '135dvh',
          padding: '7rem var(--grid-margin) 4.5rem',
          backgroundColor: 'var(--bg-dark)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ position: 'relative', zIndex: 3 }}>
          <div className="cw-mono" style={{ color: 'var(--accent-matcha)', marginBottom: '0.6rem' }}>
            03 · Section View
          </div>
          <h2 className="cw-heading">
            Split open
            <br />
            to reveal
          </h2>
        </div>

        {/* Clean solid bottom strip keeping anatomy notes readable off the cream inner chamber */}
        <div
          className="cw-anatomy-callouts"
          style={{
            position: 'relative',
            zIndex: 5,
            display: 'grid',
            gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
            gap: '1.5rem',
            backgroundColor: 'var(--bg-dark)',
            borderTop: '1px solid var(--rule-dark)',
            padding: '1.25rem 1.25rem',
          }}
        >
          {[
            {
              tag: '01 · OUTER HUSK',
              title: 'Ribbed Green Shell',
              body: 'Thick fibrous walls shade volatile oils from oxygen and heat until split fresh in a mortar.',
            },
            {
              tag: '02 · INNER CHAMBER',
              title: 'Cream Fibrous Seal',
              body: 'Three pale cream inner compartments divide and cushion every cluster of aromatic seeds.',
            },
            {
              tag: '03 · BLACK SEEDS',
              title: '18–22 Oily Seeds',
              body: 'Glossy dark espresso-brown seeds rich in 1,8-cineole and sweet terpinyl citrus aroma.',
            },
          ].map((part) => (
            <div key={part.tag}>
              <div className="cw-mono" style={{ color: 'var(--accent-matcha)', marginBottom: '0.4rem' }}>
                {part.tag}
              </div>
              <div style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.4rem' }}>
                {part.title}
              </div>
              <p style={{ margin: 0, fontSize: '0.94rem', opacity: 0.78, lineHeight: 1.55 }}>
                {part.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* EXACT CHAWANSET .parts-list SPLIT STONE PANEL (#split-stone) */}
      <section
        id="split-stone"
        className="cw-stone-split"
        style={{
          position: 'relative',
          minHeight: '95dvh',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
        }}
      >
        {/* Left side lets the shifted split 3D pod shine through over subtle dark canvas */}
        <div
          style={{
            backgroundColor: 'var(--bg-dark)',
            minHeight: '360px',
          }}
        />

        {/* Right #b4b8a9 Light Stone Panel */}
        <div
          style={{
            position: 'relative',
            zIndex: 4,
            backgroundColor: 'var(--bg-light)',
            color: 'var(--ink)',
            padding: 'clamp(4rem, 7vw, 6.5rem) var(--grid-margin)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <span className="cw-mono" style={{ opacity: 0.65, marginBottom: '0.75rem' }}>
            Every Layer Matters
          </span>
          <h2 className="cw-heading" style={{ fontSize: 'clamp(2rem, 3.6vw, 3.25rem)', marginBottom: '2.5rem' }}>
            Everything has its place
          </h2>

          <div>
            {[
              ['01', 'Whole unbleached pods preserve colour naturally', 'GREEN HUSK'],
              ['02', 'Thin cream walls separate three tight seed rows', 'CHAMBER'],
              ['03', 'Dark glossy seeds carry 7.1% essential oil', 'INNER CORE'],
              ['04', 'Folded in breathable paper and raw jute twine', 'FARM PACK'],
            ].map(([num, text, tag]) => (
              <div
                key={num}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '2.25rem 1fr auto',
                  gap: '1rem',
                  alignItems: 'baseline',
                  paddingBlock: '1.15rem',
                  borderTop: '1px solid var(--rule-light)',
                }}
              >
                <span className="cw-mono" style={{ opacity: 0.65 }}>
                  {num}
                </span>
                <span style={{ fontSize: '1.02rem', fontWeight: 500, lineHeight: 1.35 }}>
                  {text}
                </span>
                <span className="cw-mono" style={{ opacity: 0.62 }}>
                  {tag}
                </span>
              </div>
            ))}
            <div style={{ borderTop: '1px solid var(--rule-light)' }} />
          </div>
        </div>
      </section>

      {/* 04 · THERMAL / KILN CURING STUDY (#curing — Exact ChawanSet .parts-thermal) */}
      <section
        id="curing"
        style={{
          position: 'relative',
          zIndex: 4,
          minHeight: '100dvh',
          padding: '6.5rem var(--grid-margin) 4.5rem',
          backgroundColor: 'var(--bg-dark)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          overflow: 'clip',
        }}
      >
        <img
          src={assetUrl('images/valley-mist.jpg')}
          alt="Mist-shrouded Western Ghats cardamom canopy"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: 0.2,
            pointerEvents: 'none',
          }}
        />

        <div
          style={{
            position: 'relative',
            zIndex: 2,
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: '1.5rem',
          }}
        >
          <p
            style={{
              margin: 0,
              maxWidth: '22rem',
              fontSize: 'clamp(1.25rem, 2vw, 1.65rem)',
              fontWeight: 500,
              lineHeight: 1.15,
            }}
          >
            Warm air inside.
            <br />
            Unbroken emerald green on the outside.
          </p>

          <div className="cw-mono" style={{ textAlign: 'right', opacity: 0.78, lineHeight: 1.45 }}>
            Kiln Study
            <br />
            Smoke-Free Indirect Heat
            <br />
            36-Hour Slow Cure
          </div>
        </div>

        <div style={{ position: 'relative', zIndex: 2 }}>
          <div
            style={{
              fontFamily: 'var(--font-sans)',
              fontWeight: 800,
              fontSize: 'clamp(4.5rem, 15vw, 13.5rem)',
              lineHeight: 0.9,
              letterSpacing: '-0.03em',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            48°C
          </div>

          {/* Flat Stepped Thermal Blocks (Strictly Zero Gradients) */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
              gap: '4px',
              marginTop: '1.75rem',
              maxWidth: '640px',
            }}
          >
            {[
              { color: '#6b775c', label: 'COOL · 22°C' },
              { color: '#9ab05d', label: 'WARM · 36°C' },
              { color: '#b5c77a', label: 'PEAK · 48°C' },
              { color: '#7a3e1c', label: 'MOISTURE · 9.4%' },
            ].map((bar) => (
              <div key={bar.label}>
                <div style={{ height: '10px', backgroundColor: bar.color }} />
                <div className="cw-mono" style={{ marginTop: '0.45rem', opacity: 0.78, fontSize: '0.62rem' }}>
                  {bar.label}
                </div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: '2.5rem' }}>
            <button
              type="button"
              onClick={onOpenStore}
              className="cw-btn"
            >
              <RollText text="Browse Full Store" />
              <span className="cw-mono">→</span>
            </button>
          </div>
        </div>
      </section>

      {/* EXACT CHAWANSET .order BAND */}
      <ChawanOrder
        selectedEditionId={selectedEditionId}
        onSelectEdition={onSelectEdition}
        onOpenStore={onOpenStore}
      />

      {/* EXACT CHAWANSET .footer */}
      <ChawanFooter onOpenStore={onOpenStore} />

      <style>{`
        @media (max-width: 900px) {
          .cw-stone-split,
          .cw-anatomy-callouts {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};
