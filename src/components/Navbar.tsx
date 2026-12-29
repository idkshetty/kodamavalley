import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { EDITORIAL_EASE } from './Reveal';

export type SiteTab = 'farm' | 'harvest';

interface NavbarProps {
  activeTab: SiteTab;
  onSelectTab: (tab: SiteTab) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, onSelectTab }) => {
  const { totalItems, openCart } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleTabClick = (tab: SiteTab) => {
    onSelectTab(tab);
    setMobileOpen(false);
  };

  return (
    <>
      <motion.div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: '2px',
          backgroundColor: 'var(--bg-pod)',
          transformOrigin: '0% 50%',
          scaleX,
          zIndex: 70,
          pointerEvents: 'none',
        }}
      />

      <header
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 50,
          backgroundColor: scrolled
            ? 'rgba(245, 242, 230, 0.96)'
            : 'rgba(245, 242, 230, 0.9)',
          borderBottom: scrolled
            ? '1px solid var(--rule-hairline)'
            : '1px solid rgba(37, 27, 20, 0.06)',
          transition: 'background-color 0.3s ease, border-color 0.3s ease',
        }}
      >
        <div
          className="kv-container"
          style={{
            height: '72px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1.25rem',
          }}
        >
          {/* Brand Logo -> Returns to The Farm */}
          <button
            type="button"
            onClick={() => handleTabClick('farm')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.65rem',
              textAlign: 'left',
            }}
          >
            <img
              src="/images/cardamom-pod-cutout.png"
              alt=""
              aria-hidden="true"
              style={{
                width: '18px',
                height: '30px',
                objectFit: 'contain',
              }}
            />
            <span
              className="kv-serif"
              style={{
                fontSize: '1.5rem',
                fontWeight: 500,
                letterSpacing: '0.02em',
                color: 'var(--ink-seed)',
              }}
            >
              Kodama Valley
            </span>
          </button>

          {/* Center 2-Tab Pill Switcher: The Farm | Harvest */}
          <nav
            aria-label="Primary Tabs"
            className="kv-nav-tabs"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              padding: '0.28rem',
              borderRadius: '999px',
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--rule-hairline)',
              gap: '0.25rem',
            }}
          >
            {(
              [
                { id: 'farm', label: 'The Farm' },
                { id: 'harvest', label: 'Harvest' },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabClick(tab.id)}
                  className="kv-mono"
                  style={{
                    position: 'relative',
                    padding: '0.5rem 1.3rem',
                    borderRadius: '999px',
                    fontSize: '0.72rem',
                    letterSpacing: '0.11em',
                    color: active ? 'var(--ink-parchment)' : 'var(--ink-muted)',
                    transition: 'color 0.2s ease',
                    zIndex: 1,
                  }}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-tab-pill"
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
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Right Cardamom Pod Cart + Mobile Menu Trigger */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <motion.button
              type="button"
              onClick={openCart}
              aria-label={`Open cardamom cart with ${totalItems} items`}
              whileHover={{ scale: 1.07, rotate: -6 }}
              whileTap={{ scale: 0.94 }}
              key={totalItems}
              initial={{ scale: 0.92, rotate: 6 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
              style={{
                position: 'relative',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                padding: '0.35rem 0.45rem',
                borderRadius: '999px',
              }}
            >
              <img
                src="/images/cardamom-pod-cutout.png"
                alt="Cardamom Cart"
                style={{
                  width: '24px',
                  height: '36px',
                  objectFit: 'contain',
                  transform: 'rotate(12deg)',
                  filter: 'drop-shadow(0 3px 6px rgba(37, 27, 20, 0.22))',
                }}
              />
              <span
                className="kv-mono"
                style={{
                  minWidth: '24px',
                  height: '24px',
                  borderRadius: '50%',
                  backgroundColor: totalItems > 0 ? 'var(--bg-seed)' : 'var(--bg-card)',
                  color: totalItems > 0 ? 'var(--ink-parchment)' : 'var(--ink-seed)',
                  border: '1px solid var(--bg-seed)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.7rem',
                  fontWeight: 500,
                }}
              >
                {totalItems}
              </span>
            </motion.button>

            <button
              type="button"
              className="kv-mobile-trigger kv-mono"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label="Toggle Menu"
              style={{
                fontSize: '0.72rem',
                padding: '0.45rem 0.9rem',
                borderRadius: '999px',
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--rule-strong)',
                color: 'var(--ink-seed)',
              }}
            >
              {mobileOpen ? 'Close' : 'Menu'}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.32, ease: EDITORIAL_EASE }}
            className="kv-texture-light"
            style={{
              position: 'fixed',
              top: '72px',
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 45,
              borderTop: '1px solid var(--rule-hairline)',
              padding: '2.5rem var(--gutter)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
              <button
                type="button"
                onClick={() => handleTabClick('farm')}
                className="kv-serif"
                style={{
                  textAlign: 'left',
                  fontSize: '2.1rem',
                  lineHeight: 1.15,
                  backgroundColor: activeTab === 'farm' ? 'var(--bg-pod)' : 'var(--bg-card)',
                  color: activeTab === 'farm' ? 'var(--ink-parchment)' : 'var(--ink-seed)',
                  border: '1px solid var(--rule-hairline)',
                  borderRadius: '20px',
                  padding: '0.95rem 1.35rem',
                }}
              >
                The Farm
              </button>
              <button
                type="button"
                onClick={() => handleTabClick('harvest')}
                className="kv-serif"
                style={{
                  textAlign: 'left',
                  fontSize: '2.1rem',
                  lineHeight: 1.15,
                  backgroundColor: activeTab === 'harvest' ? 'var(--bg-pod)' : 'var(--bg-card)',
                  color: activeTab === 'harvest' ? 'var(--ink-parchment)' : 'var(--ink-seed)',
                  border: '1px solid var(--rule-hairline)',
                  borderRadius: '20px',
                  padding: '0.95rem 1.35rem',
                }}
              >
                Harvest Shop
              </button>
            </div>

            <div className="kv-mono" style={{ color: 'var(--ink-muted)', fontSize: '0.72rem' }}>
              12°25&apos;N 75°44&apos;E · KODAGU HILLS · HARVEST 2026
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .kv-mobile-trigger {
          display: none;
        }
        @media (max-width: 720px) {
          .kv-nav-tabs {
            display: none !important;
          }
          .kv-mobile-trigger {
            display: inline-block;
          }
        }
      `}</style>
    </>
  );
};
