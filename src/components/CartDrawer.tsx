import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { formatINR } from '../data/products';
import { EDITORIAL_EASE } from './Reveal';

const FREE_SHIPPING_THRESHOLD = 1200;
const DELIVERY_FEE = 90;

interface CartDrawerProps {
  onBrowseHarvest?: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ onBrowseHarvest }) => {
  const {
    items,
    isOpen,
    subtotal,
    totalItems,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [orderRef, setOrderRef] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCart();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closeCart]);

  const progressPct = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const deliveryCost = items.length === 0 || remaining === 0 ? 0 : DELIVERY_FEE;
  const totalAmount = subtotal + deliveryCost;

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const randomRef = `KV-${Math.floor(100000 + Math.random() * 900000)}`;
    setOrderRef(randomRef);
    clearCart();
    setStep('confirmed');
  };

  const handleClose = () => {
    closeCart();
    if (step === 'confirmed') {
      setTimeout(() => setStep('bag'), 300);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Cardamom Cart"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={handleClose}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 90,
            backgroundColor: 'rgba(37, 27, 20, 0.56)',
            display: 'flex',
            justifyContent: 'flex-end',
          }}
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: '0%' }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.42, ease: EDITORIAL_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="kv-texture-light"
            style={{
              width: '100%',
              maxWidth: '470px',
              height: '100%',
              borderRadius: '34px 0 0 34px',
              overflow: 'hidden',
              borderLeft: '1px solid var(--rule-strong)',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Header */}
            <div
              style={{
                padding: '1.45rem 1.75rem 1.1rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottom: '1px solid var(--rule-hairline)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <img
                  src="/images/cardamom-pod-cutout.png"
                  alt=""
                  aria-hidden="true"
                  style={{ width: '22px', height: '34px', objectFit: 'contain' }}
                />
                <span
                  className="kv-serif"
                  style={{
                    fontSize: '1.85rem',
                    fontWeight: 500,
                    lineHeight: 1,
                    color: 'var(--ink-seed)',
                  }}
                >
                  {step === 'confirmed' ? 'Dispatched' : 'Cart'}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                {step !== 'confirmed' && (
                  <span
                    className="kv-mono"
                    style={{
                      minWidth: '34px',
                      height: '34px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--bg-seed)',
                      color: 'var(--ink-parchment)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.8rem',
                      fontWeight: 500,
                    }}
                  >
                    {totalItems}
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Close cart"
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--bg-card)',
                    border: '1px solid var(--rule-hairline)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.05rem',
                    color: 'var(--ink-seed)',
                  }}
                >
                  ×
                </button>
              </div>
            </div>

            {/* Shipping Threshold Bar */}
            {step !== 'confirmed' && (
              <div
                style={{
                  padding: '0.8rem 1.75rem',
                  backgroundColor: 'rgba(252, 251, 247, 0.84)',
                  borderBottom: '1px solid var(--rule-hairline)',
                }}
              >
                <div
                  className="kv-mono"
                  style={{
                    fontSize: '0.66rem',
                    color: 'var(--ink-seed)',
                    marginBottom: '0.45rem',
                  }}
                >
                  {remaining === 0
                    ? 'Complimentary India-wide dispatch unlocked'
                    : `Add ${formatINR(remaining)} more for complimentary dispatch`}
                </div>
                <div
                  style={{
                    height: '4px',
                    borderRadius: '999px',
                    backgroundColor: 'rgba(37, 27, 20, 0.1)',
                    overflow: 'hidden',
                  }}
                >
                  <motion.div
                    animate={{ width: `${progressPct}%` }}
                    transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
                    style={{
                      height: '100%',
                      borderRadius: '999px',
                      backgroundColor: 'var(--accent-pod)',
                    }}
                  />
                </div>
              </div>
            )}

            {/* Main Scroll Area */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '1.2rem 1.4rem 8.5rem', position: 'relative', zIndex: 3 }}>
              {step === 'confirmed' ? (
                <div
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    borderRadius: '28px',
                    border: '1px solid var(--rule-hairline)',
                    padding: '2rem 1.75rem',
                    marginTop: '1rem',
                  }}
                >
                  <span className="kv-eyebrow">Estate Order Confirmed</span>
                  <h3
                    className="kv-serif"
                    style={{ fontSize: '2.1rem', lineHeight: 1.1, margin: '0.75rem 0 1rem' }}
                  >
                    Prepared for Tinning.
                  </h3>
                  <p style={{ color: 'var(--ink-muted)', lineHeight: 1.65, marginBottom: '1.5rem' }}>
                    Thank you{customerName ? `, ${customerName}` : ''}. Your parcel
                    allocation is logged under reference{' '}
                    <span className="kv-mono" style={{ color: 'var(--ink-seed)' }}>
                      {orderRef}
                    </span>
                    . Each tin is sealed fresh prior to dispatch.
                  </p>
                  <div
                    style={{
                      borderTop: '1px solid var(--rule-hairline)',
                      borderBottom: '1px solid var(--rule-hairline)',
                      paddingBlock: '1rem',
                      marginBottom: '1.75rem',
                      display: 'grid',
                      gap: '0.45rem',
                    }}
                  >
                    <div className="kv-mono" style={{ fontSize: '0.68rem', color: 'var(--ink-muted)' }}>
                      CONFIRMATION SENT TO
                    </div>
                    <div style={{ fontSize: '0.95rem' }}>{email || 'estate@kodamavalley.com'}</div>
                  </div>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="kv-btn-primary"
                    style={{ width: '100%' }}
                  >
                    Return to Kodama Valley
                  </button>
                </div>
              ) : items.length === 0 ? (
                <div
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    borderRadius: '28px',
                    border: '1px solid var(--rule-hairline)',
                    padding: '3rem 1.75rem',
                    textAlign: 'center',
                    marginTop: '1rem',
                  }}
                >
                  <motion.img
                    src="/images/cardamom-pod-cutout.png"
                    alt="Green cardamom pod"
                    initial={{ scale: 0.9, rotate: -6 }}
                    animate={{ scale: 1, rotate: 4 }}
                    transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
                    style={{
                      width: '74px',
                      height: '112px',
                      objectFit: 'contain',
                      margin: '0 auto 1.25rem',
                    }}
                  />
                  <p
                    className="kv-serif"
                    style={{ fontSize: '1.75rem', margin: '0 0 0.65rem' }}
                  >
                    Your cardamom cart is empty.
                  </p>
                  <p
                    style={{
                      color: 'var(--ink-muted)',
                      fontSize: '0.94rem',
                      maxWidth: '28ch',
                      margin: '0 auto 1.65rem',
                    }}
                  >
                    Select whole 8mm+ green pods, pure black seeds, or estate
                    apothecary tins from the 2026 harvest.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      handleClose();
                      onBrowseHarvest?.();
                    }}
                    className="kv-btn-primary"
                  >
                    Browse Harvest Releases
                  </button>
                </div>
              ) : step === 'bag' ? (
                <div style={{ display: 'grid', gap: '0.8rem' }}>
                  {items.map((item) => (
                    <div
                      key={`${item.productId}-${item.variantLabel}`}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '58px 1fr auto',
                        alignItems: 'center',
                        gap: '0.9rem',
                        padding: '0.9rem 1rem',
                        backgroundColor: 'var(--bg-card)',
                        borderRadius: '24px',
                        border: '1px solid var(--rule-hairline)',
                      }}
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        style={{
                          width: '58px',
                          height: '58px',
                          borderRadius: '50%',
                          objectFit: 'cover',
                          backgroundColor: 'var(--bg-inner-soft)',
                          border: '2px solid var(--bg-inner-pod)',
                        }}
                      />

                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontWeight: 500,
                            fontSize: '0.94rem',
                            lineHeight: 1.25,
                            color: 'var(--ink-seed)',
                          }}
                        >
                          {item.name}
                        </div>
                        <div
                          className="kv-mono"
                          style={{
                            fontSize: '0.64rem',
                            color: 'var(--ink-muted)',
                            marginTop: '0.2rem',
                          }}
                        >
                          {item.variantLabel}
                        </div>

                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.6rem',
                            marginTop: '0.5rem',
                          }}
                        >
                          <div
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              borderRadius: '999px',
                              backgroundColor: 'var(--bg-inner-pod)',
                              border: '1px solid var(--rule-hairline)',
                            }}
                          >
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() =>
                                updateQuantity(
                                  item.productId,
                                  item.variantLabel,
                                  item.quantity - 1
                                )
                              }
                              style={{ padding: '0.2rem 0.6rem', fontSize: '0.8rem' }}
                            >
                              —
                            </button>
                            <span
                              className="kv-mono"
                              style={{
                                padding: '0 0.4rem',
                                fontSize: '0.72rem',
                              }}
                            >
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              onClick={() =>
                                updateQuantity(
                                  item.productId,
                                  item.variantLabel,
                                  item.quantity + 1
                                )
                              }
                              style={{ padding: '0.2rem 0.6rem', fontSize: '0.8rem' }}
                            >
                              +
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeItem(item.productId, item.variantLabel)}
                            className="kv-mono"
                            style={{
                              fontSize: '0.64rem',
                              color: 'var(--ink-muted)',
                            }}
                          >
                            Remove
                          </button>
                        </div>
                      </div>

                      <div
                        className="kv-mono"
                        style={{
                          padding: '0.45rem 0.78rem',
                          borderRadius: '999px',
                          backgroundColor: 'var(--bg-inner-pod)',
                          border: '1px solid var(--rule-hairline)',
                          fontSize: '0.78rem',
                          fontWeight: 500,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {formatINR(item.price * item.quantity)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <form
                  id="kv-checkout-form"
                  onSubmit={handleCheckoutSubmit}
                  style={{
                    display: 'grid',
                    gap: '0.9rem',
                    backgroundColor: 'var(--bg-card)',
                    borderRadius: '26px',
                    border: '1px solid var(--rule-hairline)',
                    padding: '1.35rem',
                  }}
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => setStep('bag')}
                      className="kv-mono"
                      style={{
                        fontSize: '0.7rem',
                        color: 'var(--bg-pod)',
                        marginBottom: '0.55rem',
                      }}
                    >
                      ← Back to Cart
                    </button>
                    <h3 className="kv-serif" style={{ fontSize: '1.7rem', margin: 0 }}>
                      Dispatch Details
                    </h3>
                  </div>

                  <label style={{ display: 'grid', gap: '0.3rem' }}>
                    <span className="kv-mono" style={{ fontSize: '0.66rem', color: 'var(--ink-muted)' }}>
                      Full Name
                    </span>
                    <input
                      required
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Aarav Nair"
                      style={{
                        padding: '0.75rem 1rem',
                        borderRadius: '14px',
                        backgroundColor: 'var(--bg-inner-pod)',
                        border: '1px solid var(--rule-hairline)',
                      }}
                    />
                  </label>

                  <label style={{ display: 'grid', gap: '0.3rem' }}>
                    <span className="kv-mono" style={{ fontSize: '0.66rem', color: 'var(--ink-muted)' }}>
                      Email Address
                    </span>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@domain.com"
                      style={{
                        padding: '0.75rem 1rem',
                        borderRadius: '14px',
                        backgroundColor: 'var(--bg-inner-pod)',
                        border: '1px solid var(--rule-hairline)',
                      }}
                    />
                  </label>

                  <label style={{ display: 'grid', gap: '0.3rem' }}>
                    <span className="kv-mono" style={{ fontSize: '0.66rem', color: 'var(--ink-muted)' }}>
                      Shipping Address
                    </span>
                    <textarea
                      required
                      rows={2}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="House/Flat, Street, City, PIN Code"
                      style={{
                        padding: '0.75rem 1rem',
                        borderRadius: '14px',
                        backgroundColor: 'var(--bg-inner-pod)',
                        border: '1px solid var(--rule-hairline)',
                        resize: 'vertical',
                      }}
                    />
                  </label>
                </form>
              )}
            </div>

            {/* Bottom Real Cardamom-Pod Checkout Panel (Lifted Higher with Wider Belly) */}
            {items.length > 0 && step !== 'confirmed' && (
              <div
                style={{
                  position: 'relative',
                  marginTop: 'auto',
                  width: '100%',
                  padding: '175px 2.45rem 1.85rem',
                  color: 'var(--ink-parchment)',
                  overflow: 'visible',
                  isolation: 'isolate',
                  zIndex: 2,
                  pointerEvents: 'none',
                }}
              >
                <img
                  src="/images/cardamom-pod-cutout.png"
                  alt=""
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    left: '50%',
                    bottom: '-22px',
                    transform: 'translateX(-50%)',
                    width: '126%',
                    maxWidth: 'none',
                    height: 'calc(100% + 225px)',
                    objectFit: 'cover',
                    objectPosition: 'center top',
                    zIndex: -1,
                    pointerEvents: 'none',
                    filter:
                      'brightness(0.82) contrast(1.04) drop-shadow(0 -8px 20px rgba(37, 27, 20, 0.22))',
                  }}
                />

                <div style={{ pointerEvents: 'auto', paddingInline: '0.35rem' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: '0.88rem',
                      color: 'var(--ink-parchment)',
                      textShadow: '0 1px 6px rgba(37, 27, 20, 0.62)',
                      paddingBottom: '0.55rem',
                      borderBottom: '1px solid rgba(245, 242, 230, 0.3)',
                    }}
                  >
                    <span>Delivery Amount</span>
                    <span className="kv-mono" style={{ fontSize: '0.8rem', color: 'var(--ink-parchment)' }}>
                      {deliveryCost === 0 ? 'Complimentary' : formatINR(deliveryCost)}
                    </span>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'baseline',
                      paddingBlock: '0.75rem 0.95rem',
                      textShadow: '0 1px 6px rgba(37, 27, 20, 0.62)',
                    }}
                  >
                    <span style={{ fontSize: '1.02rem', fontWeight: 500 }}>Total Amount</span>
                    <span className="kv-serif" style={{ fontSize: '1.9rem', fontWeight: 500 }}>
                      {formatINR(totalAmount)}
                    </span>
                  </div>

                  {step === 'bag' ? (
                    <button
                      type="button"
                      onClick={() => setStep('checkout')}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.42rem 0.42rem 0.42rem 1.25rem',
                        borderRadius: '999px',
                        backgroundColor: 'var(--bg-card)',
                        color: 'var(--ink-seed)',
                        fontWeight: 500,
                        fontSize: '0.92rem',
                      }}
                    >
                      <span>Proceed to Dispatch</span>
                      <span
                        className="kv-mono"
                        style={{
                          padding: '0.55rem 1.05rem',
                          borderRadius: '999px',
                          backgroundColor: 'var(--bg-seed)',
                          color: 'var(--ink-parchment)',
                          fontSize: '0.74rem',
                          letterSpacing: '0.16em',
                        }}
                      >
                        &gt; &gt; &gt;
                      </span>
                    </button>
                  ) : (
                    <button
                      type="submit"
                      form="kv-checkout-form"
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.42rem 0.42rem 0.42rem 1.25rem',
                        borderRadius: '999px',
                        backgroundColor: 'var(--bg-card)',
                        color: 'var(--ink-seed)',
                        fontWeight: 500,
                        fontSize: '0.92rem',
                      }}
                    >
                      <span>Confirm Estate Order</span>
                      <span
                        className="kv-mono"
                        style={{
                          padding: '0.55rem 1.05rem',
                          borderRadius: '999px',
                          backgroundColor: 'var(--bg-seed)',
                          color: 'var(--ink-parchment)',
                          fontSize: '0.74rem',
                          letterSpacing: '0.16em',
                        }}
                      >
                        &gt; &gt; &gt;
                      </span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
