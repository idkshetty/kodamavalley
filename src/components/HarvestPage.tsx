import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { formatINR, Product, ProductCategory, PRODUCTS } from '../data/products';
import { useCart } from '../context/CartContext';
import { EDITORIAL_EASE, FadeUp, LineReveal } from './Reveal';

const HARVEST_CATEGORIES: { id: 'all' | ProductCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'whole', label: 'Whole' },
  { id: 'parcels', label: 'Parcels' },
  { id: 'seeds', label: 'Seeds' },
];

export const HarvestPage: React.FC = () => {
  const { addItem, openCart } = useCart();

  const [activeCategory, setActiveCategory] = useState<'all' | ProductCategory>('all');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [variantIdx, setVariantIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const savedBrowseScrollRef = useRef(0);

  const openProduct = (product: Product) => {
    savedBrowseScrollRef.current = window.scrollY;
    setSelectedProduct(product);
  };

  const closeProduct = () => {
    setSelectedProduct(null);
  };

  const filtered =
    activeCategory === 'all'
      ? PRODUCTS
      : PRODUCTS.filter((p) => p.category === activeCategory);

  const activeVariant = selectedProduct
    ? selectedProduct.variants[variantIdx] ?? selectedProduct.variants[0]
    : null;

  useEffect(() => {
    setVariantIdx(0);
    setQuantity(1);
  }, [selectedProduct?.id]);

  const handleQuickAdd = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    const v = product.variants[0];
    addItem({
      productId: product.id,
      variantLabel: v.label,
      name: product.name,
      price: v.price,
      image: product.image,
    });
  };

  const handleStageAdd = () => {
    if (!selectedProduct || !activeVariant) return;
    addItem(
      {
        productId: selectedProduct.id,
        variantLabel: activeVariant.label,
        name: selectedProduct.name,
        price: activeVariant.price,
        image: selectedProduct.image,
      },
      quantity
    );
    openCart();
  };

  return (
    <section
      className="kv-texture-light"
      style={{
        paddingTop: '112px',
        paddingBottom: 'clamp(5rem, 8vw, 8rem)',
        minHeight: '90svh',
      }}
    >
      <div className="kv-container">
        <AnimatePresence
          mode="wait"
          onExitComplete={() => {
            const targetTop = selectedProduct ? 0 : savedBrowseScrollRef.current;
            requestAnimationFrame(() => {
              window.scrollTo({ top: targetTop, behavior: 'instant' as ScrollBehavior });
            });
          }}
        >
          {!selectedProduct ? (
            /* DEFAULT HARVEST BROWSE VIEW */
            <motion.div
              key="harvest-browse"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.32, ease: EDITORIAL_EASE }}
            >
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'flex-end',
                  gap: '1.5rem',
                  marginBottom: '2.25rem',
                }}
              >
                <div>
                  <span className="kv-eyebrow">Kodama Valley Farm · 2026</span>
                  <div style={{ marginTop: '0.5rem' }}>
                    <LineReveal
                      as="h1"
                      immediate
                      lines={['Order From The', 'Kodama Harvest.']}
                      className="kv-section-title"
                    />
                  </div>
                </div>

                {/* Category Filter Pills */}
                <div
                  role="tablist"
                  aria-label="Harvest Categories"
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '0.55rem',
                  }}
                >
                  {HARVEST_CATEGORIES.map((cat) => {
                    const active = activeCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        role="tab"
                        type="button"
                        aria-selected={active}
                        onClick={() => setActiveCategory(cat.id)}
                        className="kv-mono"
                        style={{
                          position: 'relative',
                          padding: '0.6rem 1.3rem',
                          borderRadius: '999px',
                          fontSize: '0.72rem',
                          letterSpacing: '0.1em',
                          color: active ? 'var(--ink-parchment)' : 'var(--ink-muted)',
                          backgroundColor: active ? 'transparent' : 'var(--bg-card)',
                          border: active
                            ? '1px solid var(--bg-seed)'
                            : '1px solid var(--rule-hairline)',
                          zIndex: 1,
                        }}
                      >
                        {active && (
                          <motion.span
                            layoutId="harvest-pill-bg"
                            transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
                            style={{
                              position: 'absolute',
                              inset: 0,
                              borderRadius: '999px',
                              backgroundColor: 'var(--bg-seed)',
                              zIndex: -1,
                            }}
                          />
                        )}
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div
                style={{
                  fontSize: '1.02rem',
                  fontWeight: 500,
                  color: 'var(--ink-seed)',
                  marginBottom: '1.35rem',
                }}
              >
                Harvest <span style={{ fontWeight: 600 }}>Collections</span>
              </div>

              {/* Pastel Botanical Packaging Cards Grid */}
              <FadeUp immediate>
                <div
                  className="kv-harvest-grid"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                    gap: '1.75rem',
                  }}
                >
                  {filtered.map((product, idx) => {
                    const baseVariant = product.variants[0];
                    return (
                      <motion.article
                        key={product.id}
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.48,
                          delay: idx * 0.05,
                          ease: EDITORIAL_EASE,
                        }}
                        whileHover={{ y: -4 }}
                        onClick={() => openProduct(product)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            openProduct(product);
                          }
                        }}
                        style={{
                          backgroundColor: product.cardTint,
                          borderRadius: '34px',
                          border: '1px solid var(--rule-hairline)',
                          padding: '1.45rem',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          cursor: 'pointer',
                          minHeight: '450px',
                        }}
                      >
                        <div>
                          <h2
                            className="kv-serif"
                            style={{
                              fontSize: '1.85rem',
                              fontWeight: 600,
                              lineHeight: 1.06,
                              margin: '0 0 0.6rem',
                              color: 'var(--ink-seed)',
                            }}
                          >
                            {product.name}
                          </h2>
                          <span
                            className="kv-mono"
                            style={{
                              display: 'inline-block',
                              fontSize: '0.62rem',
                              padding: '0.3rem 0.85rem',
                              borderRadius: '999px',
                              backgroundColor: 'var(--bg-card)',
                              color: 'var(--ink-muted)',
                            }}
                          >
                            {product.gradeLabel}
                          </span>
                        </div>

                        {/* Tilted Real Photo */}
                        <motion.div
                          whileHover={{ rotate: 0, scale: 1.03 }}
                          initial={{ rotate: -2 }}
                          transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
                          style={{
                            marginBlock: '1.25rem',
                            borderRadius: '24px',
                            overflow: 'hidden',
                            aspectRatio: '4 / 4.2',
                            backgroundColor: 'var(--bg-card)',
                            border: '4px solid var(--bg-card)',
                            boxShadow: '0 14px 28px rgba(37, 27, 20, 0.1)',
                          }}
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
                        </motion.div>

                        {/* Bottom White Price Pill + Dark Quick-Add */}
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '0.42rem 0.42rem 0.42rem 1.15rem',
                            borderRadius: '999px',
                            backgroundColor: 'var(--bg-card)',
                            border: '1px solid var(--rule-hairline)',
                          }}
                        >
                          <div>
                            <span
                              className="kv-mono"
                              style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--ink-seed)' }}
                            >
                              {formatINR(baseVariant.price)}
                            </span>
                            <span
                              className="kv-mono"
                              style={{ fontSize: '0.6rem', color: 'var(--ink-muted)', marginLeft: '0.5rem' }}
                            >
                              {baseVariant.label}
                            </span>
                          </div>

                          <motion.button
                            type="button"
                            onClick={(e) => handleQuickAdd(e, product)}
                            whileHover={{ scale: 1.08 }}
                            whileTap={{ scale: 0.92 }}
                            aria-label={`Quick add ${product.name}`}
                            style={{
                              width: '38px',
                              height: '38px',
                              borderRadius: '50%',
                              backgroundColor: 'var(--bg-seed)',
                              color: 'var(--ink-parchment)',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '1.1rem',
                            }}
                          >
                            +
                          </motion.button>
                        </div>
                      </motion.article>
                    );
                  })}
                </div>
              </FadeUp>
            </motion.div>
          ) : (
            /* CLICK-TO-OPEN FOCUSED PRODUCT DETAIL CARD */
            activeVariant && (
              <motion.div
                key={`detail-${selectedProduct.id}`}
                initial={{ opacity: 0, y: 18, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.98 }}
                transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
                style={{
                  maxWidth: '460px',
                  marginInline: 'auto',
                  backgroundColor: 'var(--bg-card)',
                  borderRadius: '38px',
                  border: '1px solid var(--rule-hairline)',
                  boxShadow: '0 26px 56px rgba(37, 27, 20, 0.11)',
                  padding: '1.85rem 1.65rem 1.55rem',
                }}
              >
                {/* Header + Circular Back Button */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: '0.75rem',
                  }}
                >
                  <div>
                    <h1
                      className="kv-serif"
                      style={{
                        fontSize: '2.15rem',
                        fontWeight: 600,
                        lineHeight: 1.04,
                        margin: 0,
                        color: 'var(--ink-seed)',
                      }}
                    >
                      {selectedProduct.name}
                    </h1>
                    <div style={{ fontSize: '0.88rem', color: 'var(--ink-muted)', marginTop: '0.25rem' }}>
                      Kodama Valley
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={closeProduct}
                    aria-label="Back to Harvest collection"
                    style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--bg-inner-pod)',
                      border: '1px solid var(--rule-hairline)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.05rem',
                      color: 'var(--ink-seed)',
                      flexShrink: 0,
                    }}
                  >
                    &lt;
                  </button>
                </div>

                {/* Centered Product Photo */}
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    marginBlock: '1.25rem',
                  }}
                >
                  <div
                    style={{
                      width: '86%',
                      aspectRatio: '1 / 1',
                      borderRadius: '26px',
                      overflow: 'hidden',
                      backgroundColor: selectedProduct.cardTint,
                      border: '1px solid var(--rule-hairline)',
                    }}
                  >
                    <img
                      src={selectedProduct.image}
                      alt={selectedProduct.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                </div>

                {/* Parcel Weight Selector */}
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'center',
                    gap: '0.4rem',
                    marginBottom: '1.15rem',
                  }}
                >
                  {selectedProduct.variants.map((v, i) => {
                    const active = i === variantIdx;
                    return (
                      <button
                        key={v.label}
                        type="button"
                        onClick={() => setVariantIdx(i)}
                        className="kv-mono"
                        style={{
                          fontSize: '0.64rem',
                          padding: '0.38rem 0.8rem',
                          borderRadius: '999px',
                          border: active
                            ? '1px solid var(--bg-pod)'
                            : '1px solid var(--rule-hairline)',
                          backgroundColor: active ? 'var(--bg-pod)' : 'var(--bg-inner-pod)',
                          color: active ? 'var(--ink-parchment)' : 'var(--ink-muted)',
                        }}
                      >
                        {v.label}
                      </button>
                    );
                  })}
                </div>

                {/* Stepper (+   01   —) & Sunlit Cardamom INR Price Pill */}
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '0.75rem',
                    marginBottom: '1.25rem',
                  }}
                >
                  <div
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingInline: '0.85rem',
                    }}
                  >
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => setQuantity((q) => q + 1)}
                      style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--bg-inner-pod)',
                        fontSize: '1.2rem',
                      }}
                    >
                      +
                    </button>

                    <span
                      style={{
                        fontFamily: 'var(--font-sans)',
                        fontVariantNumeric: 'tabular-nums',
                        fontSize: '2.25rem',
                        fontWeight: 600,
                        lineHeight: 1,
                        color: 'var(--ink-seed)',
                      }}
                    >
                      {String(quantity).padStart(2, '0')}
                    </span>

                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--bg-inner-pod)',
                        fontSize: '1.1rem',
                      }}
                    >
                      —
                    </button>
                  </div>

                  <div
                    className="kv-mono"
                    style={{
                      padding: '0.48rem 1.35rem',
                      borderRadius: '999px',
                      backgroundColor: '#E2E89B',
                      color: 'var(--ink-seed)',
                      fontSize: '0.92rem',
                      fontWeight: 600,
                    }}
                  >
                    {formatINR(activeVariant.price * quantity)}
                  </div>
                </div>

                {/* Bottom Add To Cart Pill Bar */}
                <button
                  type="button"
                  onClick={handleStageAdd}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.38rem 0.38rem 0.38rem 1.5rem',
                    borderRadius: '999px',
                    backgroundColor: 'var(--bg-inner-pod)',
                    border: '1px solid var(--rule-hairline)',
                    color: 'var(--ink-seed)',
                    fontSize: '0.94rem',
                    fontWeight: 500,
                  }}
                >
                  <span>Add To Cart</span>
                  <span
                    style={{
                      width: '46px',
                      height: '46px',
                      borderRadius: '50%',
                      backgroundColor: '#E2E89B',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <img
                      src="/images/cardamom-pod-cutout.png"
                      alt=""
                      aria-hidden="true"
                      style={{ width: '16px', height: '26px', objectFit: 'contain' }}
                    />
                  </span>
                </button>
              </motion.div>
            )
          )}
        </AnimatePresence>
      </div>

      <style>{`
        @media (max-width: 1080px) {
          .kv-harvest-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          }
        }
        @media (max-width: 640px) {
          .kv-harvest-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </section>
  );
};
