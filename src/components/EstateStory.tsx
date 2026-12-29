import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { HARVEST_STAGES } from '../data/estate';
import { EDITORIAL_EASE, FadeUp, ImageCurtain, LineReveal } from './Reveal';

export const EstateStory: React.FC = () => {
  const bannerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: bannerRef,
    offset: ['start end', 'end start'],
  });
  const bannerY = useTransform(scrollYProgress, [0, 1], ['-6%', '6%']);

  return (
    <section
      id="valley"
      className="kv-texture-light"
      style={{
        paddingTop: 'clamp(2.5rem, 5vw, 4rem)',
        paddingBottom: 'var(--section-py)',
      }}
    >
      {/* Framed Landscape Valley Photograph */}
      <div className="kv-container">
        <div
          ref={bannerRef}
          style={{
            position: 'relative',
            height: 'clamp(340px, 56vh, 580px)',
            borderRadius: '32px',
            overflow: 'hidden',
            border: '1px solid var(--rule-hairline)',
            backgroundColor: 'var(--bg-canopy)',
          }}
        >
          <motion.img
            src="/images/valley-mist.jpg"
            alt="Mist-shrouded cardamom plantation beneath native canopy trees in the Western Ghats at dawn"
            style={{
              y: bannerY,
              width: '100%',
              height: '116%',
              marginTop: '-4%',
              objectFit: 'cover',
            }}
          />
        </div>

        {/* Pill Caption Bar directly below photo */}
        <div
          style={{
            marginTop: '1rem',
            borderRadius: '999px',
            border: '1px solid var(--rule-hairline)',
            backgroundColor: 'var(--bg-card)',
            padding: '0.75rem 1.5rem',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: '0.75rem',
          }}
        >
          <span className="kv-mono" style={{ fontSize: '0.7rem', color: 'var(--ink-seed)' }}>
            PLATE 02 — UPPER RIDGE PARCEL, KODAGU HILLS
          </span>
          <span className="kv-mono" style={{ fontSize: '0.7rem', color: 'var(--ink-muted)' }}>
            ANNUAL RAINFALL 3,100MM · LOAMY FOREST HUMUS
          </span>
        </div>
      </div>

      {/* Sticky Editorial Narrative */}
      <div className="kv-container" style={{ paddingTop: 'var(--section-py)' }}>
        <div
          className="kv-story-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: '0.9fr 1.1fr',
            gap: 'clamp(2.5rem, 6vw, 5.5rem)',
            alignItems: 'start',
          }}
        >
          {/* Sticky Left Column */}
          <div className="kv-story-sticky">
            <span className="kv-eyebrow">Cultivation &amp; Curing Discipline</span>
            <div style={{ marginTop: '0.85rem', marginBottom: '2rem' }}>
              <LineReveal
                as="h2"
                lines={['Nine Months', 'in Canopy Shade.', 'Thirty-Six Hours', 'in the Kiln.']}
                className="kv-section-title"
              />
            </div>

            <ImageCurtain
              src="/images/harvest-canopy.jpg"
              alt="Shade-grown cardamom foliage beneath mossy old-growth canopy trees in Kodama Valley"
              style={{
                aspectRatio: '3 / 4',
                borderRadius: '28px',
                border: '1px solid var(--rule-hairline)',
                backgroundColor: 'var(--bg-linen)',
              }}
            />
          </div>

          {/* Right Narrative Stages */}
          <div style={{ display: 'grid', gap: '1.5rem' }}>
            <FadeUp>
              <blockquote
                className="kv-serif"
                style={{
                  margin: 0,
                  backgroundColor: 'var(--bg-card)',
                  borderRadius: 'var(--radius-card)',
                  border: '1px solid var(--rule-hairline)',
                  padding: 'clamp(1.75rem, 3.5vw, 2.5rem)',
                  fontSize: 'clamp(1.55rem, 2.4vw, 2.15rem)',
                  lineHeight: 1.24,
                  fontStyle: 'italic',
                  color: 'var(--ink-seed)',
                }}
              >
                &ldquo;True green cardamom is never sun-bleached and never
                polished with mineral oil. Its emerald colour is earned solely
                by picking at dusk and curing slow before dawn.&rdquo;
              </blockquote>
            </FadeUp>

            {HARVEST_STAGES.map((stage, idx) => (
              <motion.article
                key={stage.number}
                initial={{ opacity: 0.35, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{
                  duration: 0.65,
                  delay: idx * 0.05,
                  ease: EDITORIAL_EASE,
                }}
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderRadius: 'var(--radius-card)',
                  border: '1px solid var(--rule-hairline)',
                  padding: 'clamp(1.5rem, 3vw, 2.2rem)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.75rem',
                    marginBottom: '0.85rem',
                  }}
                >
                  <span
                    className="kv-mono"
                    style={{
                      fontSize: '0.7rem',
                      padding: '0.3rem 0.8rem',
                      borderRadius: '999px',
                      backgroundColor: 'var(--bg-parchment)',
                      color: 'var(--bg-canopy)',
                    }}
                  >
                    STAGE {stage.number}
                  </span>
                  <span
                    className="kv-mono"
                    style={{ fontSize: '0.68rem', color: 'var(--ink-muted)' }}
                  >
                    {stage.metric}
                  </span>
                </div>

                <h3
                  className="kv-serif"
                  style={{
                    fontSize: 'clamp(1.6rem, 2.2vw, 2.05rem)',
                    lineHeight: 1.12,
                    margin: '0 0 0.75rem',
                  }}
                >
                  {stage.title}
                </h3>

                <p
                  style={{
                    margin: 0,
                    color: 'var(--ink-muted)',
                    fontSize: '0.97rem',
                    lineHeight: 1.7,
                  }}
                >
                  {stage.body}
                </p>
              </motion.article>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        .kv-story-sticky {
          position: sticky;
          top: 96px;
        }
        @media (max-width: 960px) {
          .kv-story-grid {
            grid-template-columns: 1fr !important;
          }
          .kv-story-sticky {
            position: static !important;
          }
        }
      `}</style>
    </section>
  );
};
