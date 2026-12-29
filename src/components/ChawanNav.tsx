import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { RollText } from './RollText';

export type PageView = 'landing' | 'store';

interface ChawanNavProps {
  view: PageView;
  onNavigate: (view: PageView, sectionId?: string) => void;
}

export const ChawanNav: React.FC<ChawanNavProps> = ({ view, onNavigate }) => {
  const { totalItems, openCart } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [lightHeader, setLightHeader] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const updateContrast = () => {
      setScrolled(window.scrollY > 40);
      if (view === 'store') {
        setLightHeader(window.scrollY > 260 && window.scrollY < document.documentElement.scrollHeight - 1050);
        return;
      }
      // Keep crisp white ink on solid dark bar across landing & #split-stone (no black-on-dark bug!)
      setLightHeader(false);
    };
    updateContrast();
    window.addEventListener('scroll', updateContrast, { passive: true });
    return () => window.removeEventListener('scroll', updateContrast);
  }, [view]);

  const ink = lightHeader ? 'var(--ink)' : 'var(--white)';
  const headerBg = scrolled
    ? lightHeader
      ? 'var(--bg-light)'
      : 'var(--bg-dark)'
    : 'transparent';
  const headerBorder = scrolled
    ? lightHeader
      ? '1px solid var(--rule-light)'
      : '1px solid var(--rule-dark)'
    : '1px solid transparent';

  const handleLink = (targetView: PageView, sectionId?: string) => {
    setMenuOpen(false);
    onNavigate(targetView, sectionId);
  };

  return (
    <>
      <header
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 60,
          padding: '1rem var(--grid-margin)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pointerEvents: 'none',
          color: ink,
          backgroundColor: headerBg,
          borderBottom: headerBorder,
          transition: 'color 0.3s var(--ease-chawan), background-color 0.3s var(--ease-chawan), border-color 0.3s var(--ease-chawan)',
        }}
      >
        {/* Minimalist Architectural Cardamom Mark */}
        <button
          type="button"
          onClick={() => handleLink('landing', 'hero')}
          aria-label="Kodama Valley Home"
          style={{
            pointerEvents: 'auto',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.6rem',
            color: ink,
          }}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M12 2.5C12 4.5 17 7.2 17 13C17 17.5 14.8 20.5 12 21.5C9.2 20.5 7 17.5 7 13C7 7.2 12 4.5 12 2.5Z"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path d="M12 4.5V21" stroke="currentColor" strokeWidth="1" opacity="0.55" />
          </svg>
          <span className="cw-mono" style={{ letterSpacing: '0.08em' }}>
            Kodama
          </span>
        </button>

        {/* Center Exact ChawanSet Links */}
        <nav
          aria-label="Primary navigation"
          className="cw-nav-center"
          style={{
            position: 'absolute',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            alignItems: 'center',
            gap: '1.75rem',
            pointerEvents: 'auto',
          }}
        >
          <button
            type="button"
            onClick={() => handleLink('landing', 'unbox')}
            style={{
              fontFamily: 'var(--font-sans)',
              fontWeight: 500,
              fontSize: '0.875rem',
              letterSpacing: '-0.015em',
              textTransform: 'uppercase',
              color: ink,
            }}
          >
            <RollText text="Parcel" />
          </button>
          <button
            type="button"
            onClick={() => handleLink('landing', 'split')}
            style={{
              fontFamily: 'var(--font-sans)',
              fontWeight: 500,
              fontSize: '0.875rem',
              letterSpacing: '-0.015em',
              textTransform: 'uppercase',
              color: ink,
            }}
          >
            <RollText text="Anatomy" />
          </button>
          <button
            type="button"
            onClick={() => handleLink('landing', 'curing')}
            style={{
              fontFamily: 'var(--font-sans)',
              fontWeight: 500,
              fontSize: '0.875rem',
              letterSpacing: '-0.015em',
              textTransform: 'uppercase',
              color: ink,
            }}
          >
            <RollText text="Curing" />
          </button>
          <button
            type="button"
            onClick={() => handleLink('store')}
            style={{
              fontFamily: 'var(--font-sans)',
              fontWeight: view === 'store' ? 700 : 500,
              fontSize: '0.875rem',
              letterSpacing: '-0.015em',
              textTransform: 'uppercase',
              color: view === 'store' ? (lightHeader ? 'var(--ink)' : 'var(--accent-matcha)') : ink,
              borderBottom: view === 'store' ? '1px solid currentColor' : '1px solid transparent',
              paddingBottom: '2px',
            }}
          >
            <RollText text="Store" />
          </button>
        </nav>

        {/* Right Crisp ChawanSet Order / Bag Pill + Mobile Menu */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.6rem',
            pointerEvents: 'auto',
          }}
        >
          <button
            type="button"
            onClick={openCart}
            style={{
              height: '2.5rem',
              padding: '0 1rem',
              borderRadius: 'var(--radius-button)',
              backgroundColor: lightHeader ? 'var(--ink)' : 'var(--white)',
              color: lightHeader ? 'var(--white)' : 'var(--ink)',
              fontFamily: 'var(--font-sans)',
              fontWeight: 500,
              fontSize: '0.84rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <span className="cw-mono" style={{ opacity: 0.65 }}>
              ₹380
            </span>
            <RollText text={totalItems > 0 ? `Bag (${totalItems})` : 'Order'} />
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="cw-menu-btn cw-mono"
            aria-label="Open menu"
            style={{
              height: '2.5rem',
              padding: '0 0.85rem',
              borderRadius: 'var(--radius-button)',
              border: `1px solid ${lightHeader ? 'var(--rule-light-strong)' : 'var(--rule-dark-strong)'}`,
              color: ink,
            }}
          >
            Menu
          </button>
        </div>
      </header>

      {/* Full-Screen #22251f Curtain Menu (Exact ChawanSet .menu) */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.48, ease: [0.33, 1, 0.68, 1] }}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 80,
              backgroundColor: 'var(--order)',
              color: 'var(--white)',
              padding: '1.25rem var(--grid-margin) 2.5rem',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="cw-mono">Kodama Valley</span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="cw-mono"
                style={{
                  height: '2.5rem',
                  padding: '0 0.9rem',
                  borderRadius: 'var(--radius-button)',
                  border: '1px solid var(--rule-dark-strong)',
                }}
              >
                Close
              </button>
            </div>

            <nav style={{ display: 'flex', flexDirection: 'column' }}>
              {[
                { num: '01', name: 'The Parcel', action: () => handleLink('landing', 'unbox') },
                { num: '02', name: 'Pod Anatomy', action: () => handleLink('landing', 'split') },
                { num: '03', name: 'Kiln Curing', action: () => handleLink('landing', 'curing') },
                { num: '04', name: 'Full Store', action: () => handleLink('store') },
              ].map((item) => (
                <button
                  key={item.num}
                  type="button"
                  onClick={item.action}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    gap: '0.35rem',
                    paddingBlock: '1rem',
                    borderBottom: '1px solid var(--rule-dark)',
                    textAlign: 'left',
                  }}
                >
                  <span className="cw-mono" style={{ opacity: 0.65 }}>
                    {item.num}
                  </span>
                  <span className="cw-heading" style={{ fontSize: 'clamp(2rem, 8vw, 3.6rem)' }}>
                    {item.name}
                  </span>
                </button>
              ))}
            </nav>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  handleLink('store');
                }}
                className="cw-btn"
                style={{ width: '100%' }}
              >
                <span>Open Store</span>
                <span className="cw-mono">From ₹320</span>
              </button>
              <div
                className="cw-mono"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  opacity: 0.72,
                }}
              >
                <span>hello@kodamavalley.com</span>
                <span>Kodagu © 2026</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .cw-menu-btn {
          display: none;
        }
        @media (max-width: 820px) {
          .cw-nav-center {
            display: none !important;
          }
          .cw-menu-btn {
            display: inline-flex;
            align-items: center;
          }
        }
      `}</style>
    </>
  );
};
