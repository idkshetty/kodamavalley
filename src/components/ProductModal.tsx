import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { formatINR, Product } from '../data/products';
import { useCart } from '../context/CartContext';
import { EDITORIAL_EASE } from './Reveal';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  onClose,
}) => {
  const { addItem, openCart } = useCart();
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);

  useEffect(() => {
    setSelectedVariantIdx(0);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  const variant = product?.variants[selectedVariantIdx] ?? product?.variants[0];

  return (
    <AnimatePresence>
      {product && variant && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={product.name}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 80,
            backgroundColor: 'rgba(37, 27, 20, 0.56)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.25rem',
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '900px',
              maxHeight: '90vh',
              overflowY: 'auto',
              backgroundColor: 'var(--bg-card)',
              borderRadius: '28px',
              border: '1px solid var(--rule-strong)',
              padding: '1.25rem',
              display: 'grid',
              gridTemplateColumns: '0.95fr 1.15fr',
              gap: '1.5rem',
            }}
            className="kv-modal-grid"
          >
            {/* Left Rounded Image */}
            <div
              style={{
                backgroundColor: 'var(--bg-inner-soft)',
                borderRadius: '20px',
                overflow: 'hidden',
                minHeight: '340px',
              }}
              className="kv-modal-media"
            >
              <img
                src={product.image}
                alt={product.name}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: product.imagePosition ?? 'center',
                }}
              />
            </div>

            {/* Right Spec Sheet */}
            <div
              style={{
                padding: 'clamp(0.75rem, 2vw, 1.5rem)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '1.5rem',
              }}
            >
              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '1rem',
                    marginBottom: '1rem',
                  }}
                >
                  <span className="kv-eyebrow">{product.gradeLabel}</span>
                  <button
                    type="button"
                    onClick={onClose}
                    className="kv-mono"
                    aria-label="Close product details"
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--bg-inner-pod)',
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

                <h3
                  className="kv-serif"
                  style={{
                    fontSize: 'clamp(1.85rem, 2.6vw, 2.35rem)',
                    lineHeight: 1.08,
                    margin: '0 0 0.75rem',
                  }}
                >
                  {product.name}
                </h3>

                <p
                  style={{
                    margin: '0 0 1.4rem',
                    color: 'var(--ink-muted)',
                    fontSize: '0.95rem',
                    lineHeight: 1.65,
                  }}
                >
                  {product.description}
                </p>

                {/* Metadata Grid */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                    backgroundColor: 'var(--bg-inner-pod)',
                    borderRadius: '18px',
                    border: '1px solid var(--rule-hairline)',
                    padding: '1rem 1.15rem',
                    gap: '0.75rem 1.25rem',
                    marginBottom: '1.4rem',
                  }}
                >
                  <div>
                    <div className="kv-mono" style={{ fontSize: '0.66rem', color: 'var(--ink-muted)' }}>
                      Volatile Oil
                    </div>
                    <div style={{ fontSize: '0.95rem' }}>{product.volatileOil}</div>
                  </div>
                  <div>
                    <div className="kv-mono" style={{ fontSize: '0.66rem', color: 'var(--ink-muted)' }}>
                      Elevation
                    </div>
                    <div style={{ fontSize: '0.95rem' }}>{product.elevation}</div>
                  </div>
                  <div>
                    <div className="kv-mono" style={{ fontSize: '0.66rem', color: 'var(--ink-muted)' }}>
                      Harvest Window
                    </div>
                    <div style={{ fontSize: '0.95rem' }}>{product.harvestWindow}</div>
                  </div>
                  <div>
                    <div className="kv-mono" style={{ fontSize: '0.66rem', color: 'var(--ink-muted)' }}>
                      Tasting Notes
                    </div>
                    <div style={{ fontSize: '0.95rem' }}>{product.tastingNotes}</div>
                  </div>
                </div>

                {/* Sensory Profile Bars */}
                <div style={{ marginBottom: '1.5rem' }}>
                  <div
                    className="kv-mono"
                    style={{
                      fontSize: '0.68rem',
                      color: 'var(--ink-muted)',
                      marginBottom: '0.7rem',
                    }}
                  >
                    Aromatic Sensory Index
                  </div>
                  <div style={{ display: 'grid', gap: '0.55rem' }}>
                    {(
                      [
                        ['Eucalyptus Lift', product.sensory.eucalyptus],
                        ['Green Citrus Peel', product.sensory.citrus],
                        ['Warm Resin Spice', product.sensory.warmSpice],
                        ['Honeyed Sweetness', product.sensory.sweetness],
                      ] as const
                    ).map(([label, score]) => (
                      <div key={label}>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontSize: '0.82rem',
                            marginBottom: '0.2rem',
                          }}
                        >
                          <span>{label}</span>
                          <span className="kv-mono" style={{ fontSize: '0.7rem', color: 'var(--ink-muted)' }}>
                            {score}/100
                          </span>
                        </div>
                        <div
                          style={{
                            height: '5px',
                            borderRadius: '999px',
                            backgroundColor: 'var(--bg-inner-soft)',
                            width: '100%',
                            overflow: 'hidden',
                          }}
                        >
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${score}%` }}
                            transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
                            style={{
                              height: '100%',
                              borderRadius: '999px',
                              backgroundColor: 'var(--accent-pod)',
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Variant Selector */}
                <div>
                  <div
                    className="kv-mono"
                    style={{
                      fontSize: '0.68rem',
                      color: 'var(--ink-muted)',
                      marginBottom: '0.55rem',
                    }}
                  >
                    Select Vessel &amp; Weight
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {product.variants.map((v, i) => {
                      const active = i === selectedVariantIdx;
                      return (
                        <button
                          key={v.label}
                          type="button"
                          onClick={() => setSelectedVariantIdx(i)}
                          className="kv-mono"
                          style={{
                            fontSize: '0.72rem',
                            padding: '0.55rem 1rem',
                            borderRadius: '999px',
                            border: active
                              ? '1px solid var(--bg-pod)'
                              : '1px solid var(--rule-strong)',
                            backgroundColor: active
                              ? 'var(--bg-pod)'
                              : 'var(--bg-inner-pod)',
                            color: active
                              ? 'var(--ink-parchment)'
                              : 'var(--ink-seed)',
                          }}
                        >
                          {v.label} — {formatINR(v.price)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div
                style={{
                  paddingTop: '1rem',
                  borderTop: '1px solid var(--rule-hairline)',
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    addItem({
                      productId: product.id,
                      variantLabel: variant.label,
                      name: product.name,
                      price: variant.price,
                      image: product.image,
                    });
                    onClose();
                    openCart();
                  }}
                  className="kv-btn-primary"
                  style={{ width: '100%' }}
                >
                  Add to Cart — {formatINR(variant.price)}
                </button>
              </div>
            </div>
          </motion.div>

          <style>{`
            @media (max-width: 780px) {
              .kv-modal-grid {
                grid-template-columns: 1fr !important;
              }
              .kv-modal-media {
                max-height: 260px;
              }
            }
          `}</style>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
