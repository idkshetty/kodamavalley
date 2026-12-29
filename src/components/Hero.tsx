import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { EDITORIAL_EASE, FadeUp, ImageCurtain, LineReveal } from './Reveal';

interface HeroProps {
  onOpenHarvest: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onOpenHarvest }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const leftY = useTransform(scrollYProgress, [0, 1], ['0%', '6%']);
  const rightY = useTransform(scrollYProgress, [0, 1], ['0%', '-6%']);

  return (
    <section
      id="top"
      ref={sectionRef}
      className="kv-texture-light"
      style={{
        paddingTop: 'clamp(6.8rem, 11vh, 9rem)',
        paddingBottom: 'clamp(3.5rem, 6vw, 5.5rem)',
        borderBottom: '1px solid var(--rule-hairline)',
      }}
    >
      <div className="kv-container">
        {/* Minimalist Editorial Opening */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: '2rem',
            marginBottom: 'clamp(2.5rem, 5vw, 4rem)',
          }}
        >
          <div>
            <FadeUp immediate delay={0.04}>
              <span
                className="kv-mono"
                style={{
                  fontSize: '0.7rem',
                  letterSpacing: '0.16em',
                  color: 'var(--ink-muted)',
                  display: 'block',
                  marginBottom: '1.1rem',
                }}
              >
                KODAGU · WESTERN GHATS · 1,180M
              </span>
            </FadeUp>

            <LineReveal
              as="h1"
              immediate
              delay={0.1}
              lines={['Kodama Valley.']}
              className="kv-min-headline"
            />
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.24, ease: EDITORIAL_EASE }}
              className="kv-min-subline"
              style={{ fontStyle: 'italic', color: 'var(--bg-pod)' }}
            >
              Wild-canopy elaichi, wrapped by hand.
            </motion.div>
          </div>

          <FadeUp immediate delay={0.3}>
            <button
              type="button"
              onClick={onOpenHarvest}
              className="kv-btn-primary"
            >
              Explore Harvest <span aria-hidden="true">→</span>
            </button>
          </FadeUp>
        </div>

        {/* Clean Two-Frame Architectural Diptych of Real Packaging & Cardamoms */}
        <div
          className="kv-diptych-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: '1.2fr 0.8fr',
            gap: '1.5rem',
            alignItems: 'stretch',
          }}
        >
          <motion.div
            style={{
              y: leftY,
              borderRadius: '32px',
              overflow: 'hidden',
              height: 'clamp(340px, 56vh, 560px)',
              border: '1px solid var(--rule-hairline)',
              backgroundColor: 'var(--bg-inner-soft)',
            }}
          >
            <ImageCurtain
              immediate
              delay={0.14}
              src="/images/kodama-packaging.jpg"
              alt="Hand-wrapped paper parcels stamped From Kodama Valley resting among live cardamom runners"
              style={{ width: '100%', height: '100%' }}
            />
          </motion.div>

          <motion.div
            style={{
              y: rightY,
              borderRadius: '32px',
              overflow: 'hidden',
              height: 'clamp(340px, 56vh, 560px)',
              border: '1px solid var(--rule-hairline)',
              backgroundColor: 'var(--bg-inner-soft)',
            }}
          >
            <ImageCurtain
              immediate
              delay={0.22}
              src="/images/kodama-cardamom-bowl.jpg"
              alt="Hand-sorted green Kodama Valley cardamom pods in a scalloped white bowl"
              style={{ width: '100%', height: '100%' }}
            />
          </motion.div>
        </div>
      </div>

      <style>{`
        .kv-min-headline {
          font-family: var(--font-serif);
          font-weight: 400;
          font-size: clamp(3.3rem, 7vw, 6.4rem);
          line-height: 0.94;
          letter-spacing: -0.028em;
          color: var(--ink-seed);
        }
        .kv-min-subline {
          font-family: var(--font-serif);
          font-weight: 400;
          font-size: clamp(2rem, 4.1vw, 3.6rem);
          line-height: 1.05;
          letter-spacing: -0.02em;
          margin-top: 0.35rem;
        }
        @media (max-width: 860px) {
          .kv-diptych-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </section>
  );
};
