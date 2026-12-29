import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { formatINR, STORE_PRODUCTS, StoreEdition } from '../data/storeProducts';
import { useCart } from '../context/CartContext';
import { ChawanFooter } from './ChawanFooter';
import { RollText } from './RollText';

type CategoryFilter = 'all' | 'whole' | 'parcels' | 'seeds' | 'gifts';
type SortMode = 'featured' | 'price-asc' | 'price-desc';

const CATEGORIES: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'whole', label: 'Whole Pods' },
  { id: 'parcels', label: 'Farm Parcels' },
  { id: 'seeds', label: 'Seeds' },
  { id: 'gifts', label: 'Gift Sets' },
];

export const StorePage: React.FC = () => {
  const { addItem, openCart } = useCart();

  const [category, setCategory] = useState<CategoryFilter>('all');
  const [sort, setSort] = useState<SortMode>('featured');
  const [query, setQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<StoreEdition | null>(null);
  const [modalWeightIdx, setModalWeightIdx] = useState(0);
  const [modalQty, setModalQty] = useState(1);

  const visibleProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = STORE_PRODUCTS.filter((p) => {
      const catOk = category === 'all' || p.category === category;
      const qOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.tastingNote.toLowerCase().includes(q);
      return catOk && qOk;
    });

    if (sort === 'price-asc') {
      return [...list].sort((a, b) => a.weights[0].price - b.weights[0].price);
    }
    if (sort === 'price-desc') {
      return [...list].sort((a, b) => b.weights[0].price - a.weights[0].price);
    }
    return list;
  }, [category, query, sort]);

  const openDetail = (product: StoreEdition) => {
    setSelectedProduct(product);
    setModalWeightIdx(0);
    setModalQty(1);
  };

  return (
    <div style={{ backgroundColor: 'var(--bg-dark)', color: 'var(--white)', minHeight: '100dvh' }}>
      {/* Editorial Store Header Band (#2f342c) */}
      <section
        style={{
          padding: '7.5rem var(--grid-margin) 3.5rem',
          borderBottom: '1px solid var(--rule-dark)',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: '2rem',
          }}
        >
          <div>
            <span className="cw-mono" style={{ color: 'var(--accent-matcha)' }}>
              Direct From Kodama Valley · Kodagu, 1,180m
            </span>
            <h1
              className="cw-heading"
              style={{ fontSize: 'clamp(2.8rem, 7vw, 6.2rem)', marginTop: '0.75rem' }}
            >
              Harvest
              <br />
              Store
            </h1>
          </div>

          <p style={{ margin: 0, maxWidth: '38ch', fontSize: '1.05rem', opacity: 0.78, lineHeight: 1.55 }}>
            Six small-batch cardamom releases packed in breathable paper parcels
            and jute twine. Free shipping across India on orders over ₹1,200.
          </p>
        </div>
      </section>

      {/* Light Stone Store Catalog Surface (#b4b8a9) */}
      <section
        style={{
          backgroundColor: 'var(--bg-light)',
          color: 'var(--ink)',
          padding: '2.5rem var(--grid-margin) 5.5rem',
        }}
      >
        {/* Interactive Filter / Sort / Search Toolbar */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
            paddingBottom: '1.75rem',
            borderBottom: '1px solid var(--rule-light)',
            marginBottom: '2.5rem',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {CATEGORIES.map((c) => {
              const active = category === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategory(c.id)}
                  className="cw-mono"
                  style={{
                    padding: '0.6rem 1rem',
                    borderRadius: 'var(--radius-button)',
                    backgroundColor: active ? 'var(--ink)' : 'rgba(255, 255, 255, 0.45)',
                    color: active ? 'var(--white)' : 'var(--ink)',
                    border: active ? '1px solid var(--ink)' : '1px solid var(--rule-light)',
                  }}
                >
                  {c.label}
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search parcels, pods, seeds..."
              aria-label="Search store products"
              style={{
                height: '2.5rem',
                paddingInline: '0.9rem',
                borderRadius: 'var(--radius-button)',
                backgroundColor: 'rgba(255, 255, 255, 0.6)',
                border: '1px solid var(--rule-light-strong)',
                color: 'var(--ink)',
                minWidth: '210px',
              }}
            />

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortMode)}
              aria-label="Sort products"
              className="cw-mono"
              style={{
                height: '2.5rem',
                paddingInline: '0.75rem',
                borderRadius: 'var(--radius-button)',
                backgroundColor: 'rgba(255, 255, 255, 0.6)',
                border: '1px solid var(--rule-light-strong)',
                color: 'var(--ink)',
              }}
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low–High</option>
              <option value="price-desc">Price: High–Low</option>
            </select>
          </div>
        </div>

        {/* Full 6-Product Grid */}
        {visibleProducts.length === 0 ? (
          <div style={{ paddingBlock: '4rem', textAlign: 'center' }}>
            <p style={{ fontSize: '1.25rem', fontWeight: 500 }}>No matching cardamom releases.</p>
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setQuery('');
              }}
              className="cw-btn-dark"
              style={{ marginTop: '1rem' }}
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div
            className="cw-store-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: '2.5rem var(--grid-gutter)',
            }}
          >
            {visibleProducts.map((product) => (
              <StoreCard
                key={product.id}
                product={product}
                onOpenDetail={() => openDetail(product)}
                onAdd={(weightLabel, price) => {
                  addItem({
                    productId: product.id,
                    variantLabel: weightLabel,
                    name: product.name,
                    price,
                    image: product.image,
                    chipColor: product.chipColor,
                  });
                }}
              />
            ))}
          </div>
        )}
      </section>

      {/* Store Craft & Dispatch Strip (#22251f) */}
      <section
        style={{
          backgroundColor: 'var(--order)',
          padding: '3.5rem var(--grid-margin)',
          borderTop: '1px solid var(--rule-dark)',
        }}
      >
        <div
          className="cw-store-promises"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
            gap: '2rem',
          }}
        >
          {[
            ['01 · PACKED FRESH', 'Weighed and wrapped on the farm within 48 hours of order.'],
            ['02 · ZERO ADDITIVES', 'Unbleached green cardamom. No sulfur, no dye, no mineral oil.'],
            ['03 · INDIA DISPATCH', 'Free shipping above ₹1,200. Standard flat ₹90 below ₹1,200.'],
          ].map(([k, v]) => (
            <div key={k} style={{ borderTop: '1px solid var(--rule-dark)', paddingTop: '1rem' }}>
              <div className="cw-mono" style={{ color: 'var(--accent-matcha)', marginBottom: '0.5rem' }}>
                {k}
              </div>
              <p style={{ margin: 0, fontSize: '0.96rem', opacity: 0.82, lineHeight: 1.55 }}>{v}</p>
            </div>
          ))}
        </div>
      </section>

      <ChawanFooter onOpenStore={() => window.scrollTo({ top: 0, behavior: 'smooth' })} />

      {/* Product Specification Modal */}
      <AnimatePresence>
        {selectedProduct && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={selectedProduct.name}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProduct(null)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 82,
              backgroundColor: 'rgba(21, 23, 18, 0.72)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1.25rem',
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.3, ease: [0.33, 1, 0.68, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="cw-store-modal"
              style={{
                width: '100%',
                maxWidth: '900px',
                maxHeight: '90vh',
                overflowY: 'auto',
                backgroundColor: 'var(--order)',
                color: 'var(--white)',
                borderRadius: '12px',
                border: '1px solid var(--rule-dark)',
                display: 'grid',
                gridTemplateColumns: '0.95fr 1.05fr',
              }}
            >
              <img
                src={selectedProduct.image}
                alt={selectedProduct.name}
                style={{ width: '100%', height: '100%', minHeight: '320px', objectFit: 'cover' }}
              />

              <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="cw-mono" style={{ color: 'var(--accent-matcha)' }}>
                    {selectedProduct.origin}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(null)}
                    className="cw-mono"
                    style={{ opacity: 0.75 }}
                  >
                    Close
                  </button>
                </div>

                <h3 style={{ fontSize: '2.1rem', fontWeight: 700, margin: 0, lineHeight: 1.05 }}>
                  {selectedProduct.name}
                </h3>
                <p style={{ margin: 0, fontSize: '0.96rem', opacity: 0.78, lineHeight: 1.6 }}>
                  {selectedProduct.description}
                </p>

                {/* Flat Sensory Index */}
                <div style={{ display: 'grid', gap: '0.55rem' }}>
                  {(
                    [
                      ['Eucalyptus', selectedProduct.sensory.eucalyptus],
                      ['Citrus Peel', selectedProduct.sensory.citrus],
                      ['Warm Spice', selectedProduct.sensory.warmSpice],
                      ['Sweetness', selectedProduct.sensory.sweetness],
                    ] as const
                  ).map(([label, score]) => (
                    <div key={label}>
                      <div
                        className="cw-mono"
                        style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.2rem', opacity: 0.8 }}
                      >
                        <span>{label}</span>
                        <span>{score}/100</span>
                      </div>
                      <div style={{ height: '3px', backgroundColor: 'rgba(255,255,255,0.14)' }}>
                        <div style={{ height: '100%', width: `${score}%`, backgroundColor: 'var(--accent-matcha)' }} />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Weight Picker */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                  {selectedProduct.weights.map((w, i) => {
                    const active = i === modalWeightIdx;
                    return (
                      <button
                        key={w.label}
                        type="button"
                        onClick={() => setModalWeightIdx(i)}
                        className="cw-mono"
                        style={{
                          padding: '0.5rem 0.85rem',
                          borderRadius: '8px',
                          border: active ? '1px solid var(--white)' : '1px solid var(--rule-dark)',
                          backgroundColor: active ? 'var(--white)' : 'transparent',
                          color: active ? 'var(--ink)' : 'var(--white)',
                        }}
                      >
                        {w.label} — {formatINR(w.price)}
                      </button>
                    );
                  })}
                </div>

                {/* Qty + Add to Bag */}
                <div style={{ display: 'flex', gap: '0.75rem', marginTop: 'auto' }}>
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      border: '1px solid var(--rule-dark-strong)',
                      borderRadius: '10px',
                      height: '3.5rem',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                      style={{ width: '40px', height: '100%' }}
                    >
                      −
                    </button>
                    <span className="cw-mono" style={{ paddingInline: '0.45rem' }}>
                      {modalQty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setModalQty((q) => q + 1)}
                      style={{ width: '40px', height: '100%' }}
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const chosen = selectedProduct.weights[modalWeightIdx] ?? selectedProduct.weights[0];
                      addItem(
                        {
                          productId: selectedProduct.id,
                          variantLabel: chosen.label,
                          name: selectedProduct.name,
                          price: chosen.price,
                          image: selectedProduct.image,
                          chipColor: selectedProduct.chipColor,
                        },
                        modalQty
                      );
                      setSelectedProduct(null);
                      openCart();
                    }}
                    className="cw-btn"
                    style={{ flex: 1 }}
                  >
                    <RollText text="Add to Bag" />
                    <span className="cw-mono">
                      {formatINR(
                        (selectedProduct.weights[modalWeightIdx] ?? selectedProduct.weights[0]).price * modalQty
                      )}
                    </span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @media (max-width: 1024px) {
          .cw-store-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          }
        }
        @media (max-width: 720px) {
          .cw-store-grid,
          .cw-store-promises,
          .cw-store-modal {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

interface StoreCardProps {
  product: StoreEdition;
  onOpenDetail: () => void;
  onAdd: (weightLabel: string, price: number) => void;
}

const StoreCard: React.FC<StoreCardProps> = ({ product, onOpenDetail, onAdd }) => {
  const [wIdx, setWIdx] = useState(0);
  const [added, setAdded] = useState(false);
  const chosen = product.weights[wIdx] ?? product.weights[0];

  return (
    <article
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        borderBottom: '1px solid var(--rule-light)',
        paddingBottom: '1.5rem',
      }}
    >
      <div>
        <div
          onClick={onOpenDetail}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpenDetail();
            }
          }}
          style={{
            position: 'relative',
            aspectRatio: '4 / 5',
            borderRadius: '10px',
            overflow: 'hidden',
            backgroundColor: 'var(--kinari)',
            cursor: 'pointer',
            marginBottom: '1rem',
          }}
        >
          <img
            src={product.image}
            alt={product.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <span
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: '0.75rem',
              left: '0.75rem',
              width: '14px',
              height: '14px',
              borderRadius: '4px',
              backgroundColor: product.chipColor,
              border: '1px solid rgba(255,255,255,0.65)',
            }}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.5rem' }}>
          <h2
            onClick={onOpenDetail}
            style={{ fontSize: '1.35rem', fontWeight: 700, margin: 0, cursor: 'pointer', letterSpacing: '-0.02em' }}
          >
            {product.name}
          </h2>
          <span className="cw-mono" style={{ fontWeight: 500 }}>
            {formatINR(chosen.price)}
          </span>
        </div>

        <p style={{ margin: '0.35rem 0 0.9rem', fontSize: '0.9rem', opacity: 0.72, lineHeight: 1.45 }}>
          {product.tastingNote}
        </p>
      </div>

      <div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '0.85rem' }}>
          {product.weights.map((w, i) => {
            const active = i === wIdx;
            return (
              <button
                key={w.label}
                type="button"
                onClick={() => setWIdx(i)}
                className="cw-mono"
                style={{
                  padding: '0.35rem 0.65rem',
                  borderRadius: '6px',
                  border: active ? '1px solid var(--ink)' : '1px solid var(--rule-light-strong)',
                  backgroundColor: active ? 'var(--ink)' : 'transparent',
                  color: active ? 'var(--white)' : 'var(--ink)',
                  fontSize: '0.62rem',
                }}
              >
                {w.label}
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', gap: '0.55rem' }}>
          <button
            type="button"
            onClick={() => {
              onAdd(chosen.label, chosen.price);
              setAdded(true);
              setTimeout(() => setAdded(false), 1200);
            }}
            className="cw-btn-dark"
            style={{ flex: 1, height: '2.95rem', fontSize: '0.86rem' }}
          >
            <span>{added ? 'Added' : 'Add to Bag'}</span>
            <span className="cw-mono">{formatINR(chosen.price)}</span>
          </button>
          <button
            type="button"
            onClick={onOpenDetail}
            className="cw-mono"
            style={{
              height: '2.95rem',
              paddingInline: '0.9rem',
              borderRadius: '10px',
              border: '1px solid var(--rule-light-strong)',
            }}
          >
            Specs
          </button>
        </div>
      </div>
    </article>
  );
};
