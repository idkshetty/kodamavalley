import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  EditionId,
  FEATURED_EDITIONS,
  formatINR,
  ORDER_SPECS,
} from '../data/storeProducts';
import { useCart } from '../context/CartContext';
import { RollText } from './RollText';

interface ChawanOrderProps {
  selectedEditionId: EditionId;
  onSelectEdition: (id: EditionId) => void;
  onOpenStore: () => void;
}

export const ChawanOrder: React.FC<ChawanOrderProps> = ({
  selectedEditionId,
  onSelectEdition,
  onOpenStore,
}) => {
  const { addItem, openCart } = useCart();
  const [weightIdx, setWeightIdx] = useState(0);

  const edition =
    FEATURED_EDITIONS.find((e) => e.id === selectedEditionId) ?? FEATURED_EDITIONS[0];
  const weight = edition.weights[weightIdx] ?? edition.weights[0];

  const handleSelectEdition = (id: EditionId) => {
    onSelectEdition(id);
    setWeightIdx(0);
  };

  const handleOrder = () => {
    addItem({
      productId: edition.id,
      variantLabel: weight.label,
      name: edition.name,
      price: weight.price,
      image: edition.image,
      chipColor: edition.chipColor,
    });
    openCart();
  };

  return (
    <section
      id="order"
      style={{
        position: 'relative',
        zIndex: 5,
        backgroundColor: 'var(--order)',
        color: 'var(--white)',
        padding: 'clamp(5rem, 8vw, 7rem) var(--grid-margin)',
      }}
    >
      <div
        className="cw-order-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: '0.95fr 1.05fr',
          gap: 'clamp(2.5rem, 5vw, 4.5rem)',
          alignItems: 'start',
        }}
      >
        {/* Left Studio Product Image */}
        <div
          style={{
            position: 'relative',
            aspectRatio: '4 / 5',
            borderRadius: '10px',
            overflow: 'hidden',
            backgroundColor: 'var(--bg-dark)',
          }}
        >
          <AnimatePresence mode="wait">
            <motion.img
              key={edition.id}
              src={edition.image}
              alt={edition.name}
              initial={{ opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.33, 1, 0.68, 1] }}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
          </AnimatePresence>
        </div>

        {/* Right Exact ChawanSet Order Column */}
        <div>
          <span className="cw-mono" style={{ color: 'var(--accent-matcha)' }}>
            Direct From The Farm
          </span>
          <h2
            style={{
              fontSize: 'clamp(2.1rem, 3.8vw, 3.25rem)',
              fontWeight: 700,
              letterSpacing: '-0.025em',
              lineHeight: 1.04,
              margin: '0.75rem 0 1rem',
            }}
          >
            Wrapped by hand on the farm
          </h2>
          <p
            style={{
              margin: '0 0 2rem',
              fontSize: '1.05rem',
              lineHeight: 1.55,
              opacity: 0.78,
              maxWidth: '42ch',
            }}
          >
            {edition.description}
          </p>

          {/* 3 Square Swatch Chips (Exact ChawanSet .order__swatches) */}
          <div style={{ marginBottom: '1.75rem' }}>
            <div className="cw-mono" style={{ opacity: 0.7, marginBottom: '0.75rem' }}>
              Edition
            </div>
            <div style={{ display: 'flex', gap: '1.5rem' }}>
              {FEATURED_EDITIONS.map((item) => {
                const active = item.id === edition.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectEdition(item.id as EditionId)}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'flex-start',
                      gap: '0.6rem',
                      opacity: active ? 1 : 0.62,
                      transition: 'opacity 0.2s ease',
                    }}
                  >
                    <span
                      style={{
                        width: '3.5rem',
                        height: '3.5rem',
                        borderRadius: '10px',
                        backgroundColor: item.chipColor,
                        border: active ? '2px solid #ffffff' : '1px solid var(--rule-dark)',
                        display: 'block',
                      }}
                    />
                    <span style={{ fontSize: '0.9rem', fontWeight: active ? 600 : 400 }}>
                      {item.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Weight Options */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.75rem' }}>
            {edition.weights.map((w, i) => {
              const active = i === weightIdx;
              return (
                <button
                  key={w.label}
                  type="button"
                  onClick={() => setWeightIdx(i)}
                  className="cw-mono"
                  style={{
                    padding: '0.55rem 0.95rem',
                    borderRadius: '8px',
                    border: active ? '1px solid var(--white)' : '1px solid var(--rule-dark)',
                    backgroundColor: active ? 'var(--white)' : 'transparent',
                    color: active ? 'var(--ink)' : 'var(--white)',
                  }}
                >
                  {w.label}
                </button>
              );
            })}
          </div>

          {/* Price & Shipping Note */}
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '1.25rem', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '1.75rem', fontWeight: 700 }}>
              {formatINR(weight.price)}
            </span>
            <span className="cw-mono" style={{ opacity: 0.68 }}>
              Free shipping over ₹1,200 · Packed fresh in Kodagu
            </span>
          </div>

          {/* Full-width White Order CTA */}
          <button
            type="button"
            onClick={handleOrder}
            className="cw-btn"
            style={{ width: '100%', marginTop: '2rem' }}
          >
            <RollText text={`Order ${edition.name}`} />
            <span style={{ fontSize: '0.88rem', opacity: 0.6 }}>Dispatches in 48 hrs</span>
          </button>

          <button
            type="button"
            onClick={onOpenStore}
            className="cw-btn-outline-light"
            style={{ width: '100%', marginTop: '0.75rem' }}
          >
            <RollText text="Visit Full Store (6 Releases)" />
            <span className="cw-mono">→</span>
          </button>

          {/* Exact ChawanSet .order__specs Hairline Table */}
          <div style={{ marginTop: '2.75rem' }}>
            {ORDER_SPECS.map(([key, val], idx) => (
              <div
                key={key}
                className="cw-spec-row"
                style={{
                  display: 'grid',
                  gridTemplateColumns: '10.5rem 1fr',
                  gap: '1rem',
                  alignItems: 'baseline',
                  paddingBlock: '0.8rem',
                  borderTop: '1px solid var(--rule-dark)',
                  borderBottom: idx === ORDER_SPECS.length - 1 ? '1px solid var(--rule-dark)' : 'none',
                }}
              >
                <span className="cw-mono" style={{ opacity: 0.6 }}>
                  {key}
                </span>
                <span style={{ fontSize: '0.95rem', opacity: 0.9 }}>{val}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 920px) {
          .cw-order-grid {
            grid-template-columns: 1fr !important;
          }
        }
        @media (max-width: 520px) {
          .cw-spec-row {
            grid-template-columns: 6.5rem 1fr !important;
          }
        }
      `}</style>
    </section>
  );
};
