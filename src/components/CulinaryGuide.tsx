import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CULINARY_PREPARATIONS } from '../data/estate';
import { EDITORIAL_EASE, FadeUp, ImageCurtain, LineReveal } from './Reveal';

export const CulinaryGuide: React.FC = () => {
  const [openId, setOpenId] = useState<string>(CULINARY_PREPARATIONS[0].id);

  return (
    <section
      id="preparations"
      className="kv-texture-linen"
      style={{
        paddingBlock: 'var(--section-py)',
        borderTop: '1px solid var(--rule-hairline)',
        borderBottom: '1px solid var(--rule-hairline)',
      }}
    >
      <div className="kv-container">
        <div
          className="kv-culinary-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: '0.9fr 1.15fr',
            gap: 'clamp(2.5rem, 5vw, 4.75rem)',
            alignItems: 'start',
          }}
        >
          {/* Left Photography Column */}
          <div>
            <span className="kv-eyebrow">Extraction &amp; Kitchen Craft</span>
            <div style={{ marginTop: '0.85rem', marginBottom: '2rem' }}>
              <LineReveal
                as="h2"
                lines={['Crack to Order.', 'Never Pre-Ground.']}
                className="kv-section-title"
              />
            </div>

            <ImageCurtain
              src="/images/cardamom-seeds-macro.jpg"
              alt="Cracked green cardamom pod revealing glistening black aromatic seeds on dark charcoal slate"
              style={{
                aspectRatio: '3 / 4',
                borderRadius: '28px',
                border: '1px solid var(--rule-hairline)',
                backgroundColor: 'var(--bg-stone)',
              }}
            />

            <FadeUp delay={0.15}>
              <p
                style={{
                  margin: '1.25rem 0 0',
                  padding: '1.15rem 1.35rem',
                  backgroundColor: 'var(--bg-card)',
                  borderRadius: '20px',
                  border: '1px solid var(--rule-hairline)',
                  fontSize: '0.92rem',
                  color: 'var(--ink-muted)',
                  lineHeight: 1.65,
                }}
              >
                The green pericarp husk seals volatile cineole and terpinyl
                acetate inside the seeds until the moment of impact. Store tins
                away from stove steam and crush only what the pot requires.
              </p>
            </FadeUp>
          </div>

          {/* Right Accordion Dossier Card */}
          <div
            style={{
              backgroundColor: 'var(--bg-card)',
              borderRadius: 'var(--radius-card)',
              border: '1px solid var(--rule-hairline)',
              padding: 'clamp(1rem, 3vw, 2.25rem)',
            }}
          >
            {CULINARY_PREPARATIONS.map((prep, idx) => {
              const isOpen = prep.id === openId;
              const isLast = idx === CULINARY_PREPARATIONS.length - 1;
              return (
                <div
                  key={prep.id}
                  style={{
                    borderBottom: isLast ? 'none' : '1px solid var(--rule-hairline)',
                  }}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? '' : prep.id)}
                    style={{
                      width: '100%',
                      paddingBlock: '1.35rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '1.25rem',
                      textAlign: 'left',
                    }}
                  >
                    <div>
                      <span
                        className="kv-mono"
                        style={{
                          fontSize: '0.68rem',
                          color: 'var(--accent-pod)',
                          display: 'block',
                          marginBottom: '0.35rem',
                        }}
                      >
                        0{idx + 1} · {prep.originNote}
                      </span>
                      <span
                        className="kv-serif"
                        style={{
                          fontSize: 'clamp(1.45rem, 2.2vw, 1.9rem)',
                          lineHeight: 1.15,
                        }}
                      >
                        {prep.title}
                      </span>
                    </div>

                    <span
                      className="kv-mono"
                      style={{
                        width: '34px',
                        height: '34px',
                        borderRadius: '50%',
                        backgroundColor: isOpen ? 'var(--bg-canopy)' : 'var(--bg-parchment)',
                        color: isOpen ? 'var(--ink-parchment)' : 'var(--ink-seed)',
                        border: '1px solid var(--rule-hairline)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1rem',
                        flexShrink: 0,
                      }}
                    >
                      {isOpen ? '—' : '+'}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.36, ease: EDITORIAL_EASE }}
                        style={{ overflow: 'hidden' }}
                      >
                        <div style={{ paddingBottom: '1.65rem' }}>
                          <div
                            style={{
                              display: 'grid',
                              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                              gap: '1rem',
                              padding: '1rem 1.15rem',
                              backgroundColor: 'var(--bg-parchment)',
                              borderRadius: '18px',
                              border: '1px solid var(--rule-hairline)',
                              marginBottom: '1.2rem',
                            }}
                            className="kv-prep-specs"
                          >
                            <div>
                              <div className="kv-mono" style={{ fontSize: '0.64rem', color: 'var(--ink-muted)' }}>
                                Dose Ratio
                              </div>
                              <div style={{ fontSize: '0.88rem', marginTop: '0.2rem' }}>{prep.ratio}</div>
                            </div>
                            <div>
                              <div className="kv-mono" style={{ fontSize: '0.64rem', color: 'var(--ink-muted)' }}>
                                Mortar Prep
                              </div>
                              <div style={{ fontSize: '0.88rem', marginTop: '0.2rem' }}>{prep.grindMethod}</div>
                            </div>
                            <div>
                              <div className="kv-mono" style={{ fontSize: '0.64rem', color: 'var(--ink-muted)' }}>
                                Thermal Target
                              </div>
                              <div style={{ fontSize: '0.88rem', marginTop: '0.2rem' }}>{prep.tempNote}</div>
                            </div>
                          </div>

                          <ol
                            style={{
                              margin: 0,
                              paddingLeft: '1.25rem',
                              display: 'grid',
                              gap: '0.55rem',
                              color: 'var(--ink-muted)',
                              fontSize: '0.94rem',
                              lineHeight: 1.6,
                            }}
                          >
                            {prep.steps.map((stepText) => (
                              <li key={stepText}>{stepText}</li>
                            ))}
                          </ol>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 960px) {
          .kv-culinary-grid {
            grid-template-columns: 1fr !important;
          }
        }
        @media (max-width: 600px) {
          .kv-prep-specs {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </section>
  );
};
