import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { formatINR, Product, ProductCategory, PRODUCTS } from '../data/products';
import { useCart } from '../context/CartContext';
import { EDITORIAL_EASE, FadeUp, LineReveal } from './Reveal';

interface CatalogProps {
  onSelectProduct: (product: Product) => void;
}

const CATEGORIES: { id: 'all' | ProductCategory; label: string }[] = [
  { id: 'all', label: 'Featured' },
  { id: 'whole', label: 'Whole Pods' },
  { id: 'seeds', label: 'Seeds & Ground' },
  { id: 'parcels', label: 'Farm Parcels' },
];

const FEATURED_IDS = ['reserve-8mm', 'estate-7mm', 'black-seeds', 'tasting-flight'];

export const Catalog: React.FC<CatalogProps> = ({ onSelectProduct }) => {
  const [activeCategory, setActiveCategory] = useState<'all' | ProductCategory>('all');

  const filtered =
    activeCategory === 'all'
      ? PRODUCTS.filter((p) => FEATURED_IDS.includes(p.id))
      : PRODUCTS.filter((p) => p.category === activeCategory);

  return (
    <section
      id="harvest"
      className="kv-texture-light"
      style={{
        paddingBlock: 'var(--section-py)',
      }}
    >
      <div className="kv-container">
        {/* Section Header */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: '1.5rem',
            paddingBottom: '2.25rem',
          }}
        >
          <div>
            <span className="kv-eyebrow">2026 Harvest Cellar</span>
            <div style={{ marginTop: '0.6rem' }}>
              <LineReveal
                as="h2"
                lines={['Freshly Cured Releases.']}
                className="kv-section-title"
              />
            </div>
          </div>

          {/* Rounded Pill Category Tabs */}
          <div
            role="tablist"
            aria-label="Filter cardamom releases"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.55rem',
            }}
          >
            {CATEGORIES.map((cat) => {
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
                    padding: '0.6rem 1.2rem',
                    borderRadius: '999px',
                    fontSize: '0.72rem',
                    letterSpacing: '0.1em',
                    color: active ? 'var(--ink-parchment)' : 'var(--ink-muted)',
                    backgroundColor: active ? 'transparent' : 'var(--bg-card)',
                    border: active
                      ? '1px solid var(--bg-pod)'
                      : '1px solid var(--rule-hairline)',
                    transition: 'color 0.2s ease',
                    zIndex: 1,
                  }}
                >
                  {active && (
                    <motion.span
                      layoutId="catalog-filter-pill"
                      transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
                      style={{
                        position: 'absolute',
                        inset: 0,
                        borderRadius: '999px',
                        backgroundColor: 'var(--bg-pod)',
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

        {/* Clean 4-Column Gallery Grid on Desktop */}
        <FadeUp>
          <div
            className="kv-catalog-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
              gap: '1.5rem',
            }}
          >
            {filtered.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                index={index}
                onInspect={() => onSelectProduct(product)}
              />
            ))}
          </div>
        </FadeUp>
      </div>

      <style>{`
        @media (max-width: 1120px) {
          .kv-catalog-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          }
        }
        @media (max-width: 600px) {
          .kv-catalog-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </section>
  );
};

interface ProductCardProps {
  product: Product;
  index: number;
  onInspect: () => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, index, onInspect }) => {
  const { addItem } = useCart();
  const [variantIdx, setVariantIdx] = useState(0);
  const [justAdded, setJustAdded] = useState(false);

  const variant = product.variants[variantIdx] ?? product.variants[0];

  const handleAdd = () => {
    addItem({
      productId: product.id,
      variantLabel: variant.label,
      name: product.name,
      price: variant.price,
      image: product.image,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{
        duration: 0.6,
        delay: (index % 4) * 0.06,
        ease: EDITORIAL_EASE,
      }}
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        backgroundColor: 'var(--bg-card)',
        borderRadius: 'var(--radius-card)',
        border: '1px solid var(--rule-hairline)',
        padding: '1rem',
      }}
    >
      <div>
        {/* Vertical Image Frame */}
        <div
          onClick={onInspect}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onInspect();
            }
          }}
          aria-label={`Inspect ${product.name}`}
          style={{
            position: 'relative',
            aspectRatio: '4 / 5',
            borderRadius: 'var(--radius-media)',
            overflow: 'hidden',
            backgroundColor: 'var(--bg-inner-soft)',
            cursor: 'pointer',
            marginBottom: '1rem',
          }}
        >
          <motion.img
            src={product.image}
            alt={product.name}
            whileHover={{ scale: 1.04 }}
            transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: product.imagePosition ?? 'center',
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: '0.75rem',
              left: '0.75rem',
              backgroundColor: 'var(--bg-seed)',
              color: 'var(--ink-parchment)',
              borderRadius: '999px',
              padding: '0.28rem 0.72rem',
            }}
          >
            <span className="kv-mono" style={{ fontSize: '0.6rem' }}>
              {product.gradeLabel}
            </span>
          </div>
        </div>

        {/* Title & Inspect Link */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            gap: '0.5rem',
            paddingInline: '0.2rem',
            marginBottom: '0.35rem',
          }}
        >
          <span className="kv-mono" style={{ fontSize: '0.62rem', color: 'var(--accent-pod)' }}>
            {product.volatileOil} Oil
          </span>
          <button
            type="button"
            onClick={onInspect}
            className="kv-mono"
            style={{
              fontSize: '0.62rem',
              color: 'var(--ink-muted)',
              borderBottom: '1px solid var(--rule-hairline)',
            }}
          >
            Details
          </button>
        </div>

        <h3
          onClick={onInspect}
          className="kv-serif"
          style={{
            fontSize: '1.48rem',
            lineHeight: 1.14,
            margin: '0 0 0.45rem',
            paddingInline: '0.2rem',
            cursor: 'pointer',
            color: 'var(--ink-seed)',
          }}
        >
          {product.name}
        </h3>

        <p
          style={{
            margin: '0 0 1rem',
            paddingInline: '0.2rem',
            fontSize: '0.88rem',
            color: 'var(--ink-muted)',
            lineHeight: 1.5,
          }}
        >
          {product.tastingNotes}
        </p>
      </div>

      {/* Weight Selector Pills + INR Add to Cart */}
      <div>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.35rem',
            marginBottom: '0.85rem',
          }}
        >
          {product.variants.map((v, i) => {
            const active = i === variantIdx;
            return (
              <button
                key={v.label}
                type="button"
                onClick={() => setVariantIdx(i)}
                className="kv-mono"
                style={{
                  fontSize: '0.62rem',
                  padding: '0.32rem 0.65rem',
                  borderRadius: '999px',
                  border: active
                    ? '1px solid var(--bg-seed)'
                    : '1px solid var(--rule-hairline)',
                  backgroundColor: active ? 'var(--bg-inner-soft)' : 'var(--bg-inner-pod)',
                  color: active ? 'var(--ink-seed)' : 'var(--ink-muted)',
                }}
              >
                {v.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleAdd}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0.68rem 1.05rem',
            borderRadius: '999px',
            backgroundColor: justAdded ? 'var(--bg-seed)' : 'var(--bg-pod)',
            color: 'var(--ink-parchment)',
            fontSize: '0.82rem',
            fontWeight: 500,
            transition: 'background-color 0.25s ease',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
            <img
              src="/images/cardamom-pod-cutout.png"
              alt=""
              aria-hidden="true"
              style={{ width: '13px', height: '20px', objectFit: 'contain' }}
            />
            {justAdded ? 'Added' : 'Add to Cart'}
          </span>
          <span className="kv-mono" style={{ fontSize: '0.78rem' }}>
            {formatINR(variant.price)}
          </span>
        </button>
      </div>
    </motion.article>
  );
};
