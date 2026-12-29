import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { EDITORIAL_EASE, FadeUp } from './Reveal';

interface ElaichiShowcaseProps {
  onOpenHarvest: () => void;
}

const ELAICHI_LAYERS = [
  {
    step: '01 · Outer Pod',
    title: 'Shade-Cured Husk',
    body: 'Unbleached emerald walls cured slow without smoke.',
    bg: 'var(--bg-pod)',
    text: 'var(--ink-parchment)',
    muted: 'var(--ink-parchment-muted)',
  },
  {
    step: '02 · Inner Husk',
    title: 'Cream Chamber',
    body: 'Papery fibers sealing crisp citrus aroma inside.',
    bg: 'var(--bg-card)',
    text: 'var(--ink-seed)',
    muted: 'var(--ink-muted)',
  },
  {
    step: '03 · Black Seed',
    title: 'Oily Dark Core',
    body: 'Rich roasted-brown seeds dense with essential oil.',
    bg: 'var(--bg-seed)',
    text: 'var(--ink-parchment)',
    muted: 'var(--ink-parchment-muted)',
  },
];

export const ElaichiShowcase: React.FC<ElaichiShowcaseProps> = ({ onOpenHarvest }) => {
  const bannerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: bannerRef,
    offset: ['start end', 'end start'],
  });
  const bannerY = useTransform(scrollYProgress, [0, 1], ['-6%', '6%']);

  return (
    <>
      {/* Quiet Farm Statement + 3 Minimalist Elaichi Color Cards */}
      <section
        id="elaichi"
        className="kv-texture-linen"
        style={{
          paddingBlock: 'clamp(4.5rem, 8vw, 7.5rem)',
          borderBottom: '1px solid var(--rule-hairline)',
        }}
      >
        <div className="kv-container">
          <FadeUp>
            <p
              className="kv-serif"
              style={{
                fontSize: 'clamp(1.85rem, 3.3vw, 3rem)',
                lineHeight: 1.2,
                letterSpacing: '-0.02em',
                maxWidth: '28ch',
                margin: '0 0 clamp(2.5rem, 5vw, 4rem)',
                color: 'var(--ink-seed)',
              }}
            >
              Picked from forest-floor runners beneath wild shade trees. Cured
              slow without bleach or dye. Folded in paper and tied with jute.
            </p>
          </FadeUp>

          <div
            className="kv-layers-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: '1.5rem',
            }}
          >
            {ELAICHI_LAYERS.map((layer, idx) => (
              <motion.article
                key={layer.step}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.55,
                  delay: idx * 0.08,
                  ease: EDITORIAL_EASE,
                }}
                style={{
                  backgroundColor: layer.bg,
                  color: layer.text,
                  borderRadius: '28px',
                  border: '1px solid var(--rule-hairline)',
                  padding: '2rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  minHeight: '210px',
                }}
              >
                <span className="kv-mono" style={{ fontSize: '0.66rem', color: layer.muted }}>
                  {layer.step}
                </span>

                <div style={{ marginTop: '2rem' }}>
                  <h2 className="kv-serif" style={{ fontSize: '1.85rem', lineHeight: 1.08, margin: '0 0 0.5rem' }}>
                    {layer.title}
                  </h2>
                  <p style={{ margin: 0, fontSize: '0.94rem', lineHeight: 1.55, color: layer.muted }}>
                    {layer.body}
                  </p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Serene Panoramic Valley Mist Frame + Minimalist Closing Invitation */}
      <section
        id="origin"
        className="kv-texture-light"
        style={{
          paddingBlock: 'clamp(4rem, 7vw, 6.5rem)',
        }}
      >
        <div className="kv-container">
          <div
            ref={bannerRef}
            style={{
              position: 'relative',
              height: 'clamp(280px, 46vh, 460px)',
              borderRadius: '32px',
              overflow: 'hidden',
              border: '1px solid var(--rule-hairline)',
              backgroundColor: 'var(--bg-pod-deep)',
            }}
          >
            <motion.img
              src="/images/valley-mist.jpg"
              alt="Mist-shrouded cardamom plantation beneath native canopy trees in the Western Ghats"
              style={{
                y: bannerY,
                width: '100%',
                height: '116%',
                marginTop: '-4%',
                objectFit: 'cover',
              }}
            />
          </div>

          <FadeUp>
            <div
              style={{
                marginTop: 'clamp(2.5rem, 5vw, 3.75rem)',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '1.5rem',
              }}
            >
              <h2
                className="kv-serif"
                style={{
                  fontSize: 'clamp(2rem, 3.4vw, 3rem)',
                  lineHeight: 1.08,
                  margin: 0,
                  color: 'var(--ink-seed)',
                }}
              >
                From our forest floor to your kitchen.
              </h2>

              <button
                type="button"
                onClick={onOpenHarvest}
                className="kv-btn-primary"
              >
                Enter the Harvest <span aria-hidden="true">→</span>
              </button>
            </div>
          </FadeUp>
        </div>
      </section>

      <style>{`
        @media (max-width: 860px) {
          .kv-layers-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </>
  );
};
