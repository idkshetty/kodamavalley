import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { formatINR } from '../data/products';
import { EDITORIAL_EASE } from './Reveal';

export const FloatingCartPod: React.FC = () => {
  const { totalItems, subtotal, isOpen, openCart } = useCart();

  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
          style={{
            position: 'fixed',
            bottom: '1rem',
            right: '1.15rem',
            zIndex: 60,
          }}
        >
          <motion.button
            type="button"
            onClick={openCart}
            aria-label={`Open Cardamom Cart (${totalItems} items, ${formatINR(subtotal)})`}
            whileHover={{ y: -3, scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            style={{
              position: 'relative',
              width: '216px',
              height: '128px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.6rem',
              padding: '0 2.75rem 0.2rem 1.35rem',
              color: 'var(--ink-parchment)',
              isolation: 'isolate',
              cursor: 'pointer',
            }}
          >
            {/* Real Horizontal Green Cardamom Pod at Natural Plump Proportions */}
            <img
              src="/images/cardamom-pod-horizontal.png"
              alt=""
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                zIndex: -1,
                pointerEvents: 'none',
                filter:
                  'brightness(0.84) contrast(1.04) drop-shadow(0 12px 24px rgba(37, 27, 20, 0.3))',
              }}
            />

            {/* Seed Espresso Count Badge */}
            <motion.span
              key={totalItems}
              initial={{ scale: 0.85 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
              className="kv-mono"
              style={{
                minWidth: '28px',
                height: '28px',
                borderRadius: '50%',
                backgroundColor: 'var(--bg-seed)',
                color: 'var(--ink-parchment)',
                fontSize: '0.74rem',
                fontWeight: 500,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1.5px solid var(--bg-inner-pod)',
                flexShrink: 0,
              }}
            >
              {totalItems}
            </motion.span>

            <div
              style={{
                textAlign: 'left',
                textShadow: '0 1px 6px rgba(37, 27, 20, 0.72)',
              }}
            >
              <div style={{ fontSize: '0.9rem', fontWeight: 500, lineHeight: 1.1 }}>
                {totalItems > 0 ? `Cart · ${formatINR(subtotal)}` : 'Cart'}
              </div>
              <div
                className="kv-mono"
                style={{
                  fontSize: '0.58rem',
                  color: 'var(--ink-parchment)',
                  opacity: 0.92,
                  marginTop: '0.18rem',
                }}
              >
                {totalItems === 0
                  ? 'Empty Pod'
                  : `${totalItems} ${totalItems === 1 ? 'Release' : 'Releases'}`}
              </div>
            </div>
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
