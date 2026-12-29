import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { formatINR } from '../data/storeProducts';

const FREE_SHIPPING_THRESHOLD = 1200;
const DELIVERY_FEE = 90;

export const OrderSlip: React.FC = () => {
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

  const [step, setStep] = useState<'slip' | 'checkout' | 'done'>('slip');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [orderRef, setOrderRef] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCart();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, closeCart]);

  const delivery = items.length === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : DELIVERY_FEE;
  const total = subtotal + delivery;

  const handleClose = () => {
    closeCart();
    if (step === 'done') {
      setTimeout(() => setStep('slip'), 300);
    }
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setOrderRef(`KV-${Math.floor(100000 + Math.random() * 900000)}`);
    clearCart();
    setStep('done');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={handleClose}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 85,
              backgroundColor: 'rgba(34, 37, 31, 0.56)',
            }}
          />

          {/* Exact ChawanSet .slip right-hand #b4b8a9 stone drawer */}
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Order Slip"
            initial={{ x: '100%' }}
            animate={{ x: '0%' }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.42, ease: [0.33, 1, 0.68, 1] }}
            style={{
              position: 'fixed',
              top: 0,
              bottom: 0,
              right: 0,
              width: '100%',
              maxWidth: '460px',
              zIndex: 90,
              backgroundColor: 'var(--bg-light)',
              color: 'var(--ink)',
              padding: '1rem var(--grid-gutter) 2rem',
              display: 'flex',
              flexDirection: 'column',
              overflowY: 'auto',
            }}
          >
            {/* Top Bar */}
            <div
              style={{
                height: 'var(--size-button)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottom: '1px solid var(--rule-light)',
                paddingBottom: '0.75rem',
              }}
            >
              <span className="cw-mono">
                Order Slip ({totalItems})
              </span>
              <button
                type="button"
                onClick={handleClose}
                className="cw-mono"
                style={{ padding: '0.25rem 0.5rem' }}
              >
                Close
              </button>
            </div>

            {/* Body */}
            <div style={{ flex: 1, paddingBlock: '1.5rem', display: 'flex', flexDirection: 'column' }}>
              {step === 'done' ? (
                <div style={{ paddingBlock: '2rem' }}>
                  <span className="cw-mono" style={{ opacity: 0.65 }}>
                    Reservation Logged · {orderRef}
                  </span>
                  <h3
                    style={{
                      fontSize: '2rem',
                      fontWeight: 700,
                      letterSpacing: '-0.02em',
                      lineHeight: 1.05,
                      margin: '0.75rem 0 1rem',
                    }}
                  >
                    Folded for dispatch.
                  </h3>
                  <p style={{ fontSize: '0.95rem', lineHeight: 1.6, opacity: 0.8 }}>
                    Thank you{name ? `, ${name}` : ''}. Your Kodama Valley paper
                    parcels are queued for hand-packing and sealing in Kodagu.
                    Confirmation sent to {email || 'your email'}.
                  </p>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="cw-btn-dark"
                    style={{ width: '100%', marginTop: '1.75rem' }}
                  >
                    <span>Return to Kodama Valley</span>
                    <span className="cw-mono">→</span>
                  </button>
                </div>
              ) : items.length === 0 ? (
                <div style={{ paddingBlock: '4rem' }}>
                  <div className="cw-mono" style={{ opacity: 0.6, marginBottom: '0.65rem' }}>
                    Empty Slip
                  </div>
                  <p style={{ fontSize: '1.25rem', fontWeight: 500, margin: 0, lineHeight: 1.3 }}>
                    Select Bold Pods, Farm Parcel, or Black Seeds from the page or
                    full Store to build your parcel.
                  </p>
                </div>
              ) : step === 'slip' ? (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <div className="cw-mono" style={{ opacity: 0.65, marginBottom: '1rem' }}>
                    {subtotal >= FREE_SHIPPING_THRESHOLD
                      ? 'Free India-wide shipping unlocked'
                      : `Add ${formatINR(FREE_SHIPPING_THRESHOLD - subtotal)} for free shipping`}
                  </div>

                  {items.map((item) => (
                    <div
                      key={`${item.productId}-${item.variantLabel}`}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '48px 1fr auto',
                        gap: '0.85rem',
                        alignItems: 'center',
                        paddingBlock: '1rem',
                        borderTop: '1px solid var(--rule-light)',
                      }}
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        style={{
                          width: '48px',
                          height: '48px',
                          borderRadius: '8px',
                          objectFit: 'cover',
                        }}
                      />

                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.95rem', lineHeight: 1.2 }}>
                          {item.name}
                        </div>
                        <div className="cw-mono" style={{ opacity: 0.65, marginTop: '0.2rem' }}>
                          {item.variantLabel} · {formatINR(item.price)}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginTop: '0.45rem' }}>
                          <div
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              border: '1px solid var(--rule-light-strong)',
                              borderRadius: '6px',
                            }}
                          >
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() =>
                                updateQuantity(item.productId, item.variantLabel, item.quantity - 1)
                              }
                              style={{ width: '26px', height: '24px' }}
                            >
                              −
                            </button>
                            <span className="cw-mono" style={{ paddingInline: '0.4rem' }}>
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              onClick={() =>
                                updateQuantity(item.productId, item.variantLabel, item.quantity + 1)
                              }
                              style={{ width: '26px', height: '24px' }}
                            >
                              +
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(item.productId, item.variantLabel)}
                            className="cw-mono"
                            style={{ opacity: 0.6 }}
                          >
                            Remove
                          </button>
                        </div>
                      </div>

                      <div className="cw-mono" style={{ fontWeight: 500 }}>
                        {formatINR(item.price * item.quantity)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <form
                  id="chawan-order-form"
                  onSubmit={handlePlaceOrder}
                  style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}
                >
                  <button
                    type="button"
                    onClick={() => setStep('slip')}
                    className="cw-mono"
                    style={{ alignSelf: 'flex-start', opacity: 0.7 }}
                  >
                    ← Back to slip
                  </button>

                  {[
                    { label: 'Full Name', val: name, set: setName, type: 'text', ph: 'Aarav Nair' },
                    { label: 'Email', val: email, set: setEmail, type: 'email', ph: 'you@domain.com' },
                    { label: 'Phone', val: phone, set: setPhone, type: 'tel', ph: '+91 98XXXXXXXX' },
                  ].map((f) => (
                    <label key={f.label} style={{ display: 'grid', gap: '0.3rem' }}>
                      <span className="cw-mono" style={{ opacity: 0.72 }}>{f.label}</span>
                      <input
                        required
                        type={f.type}
                        value={f.val}
                        onChange={(e) => f.set(e.target.value)}
                        placeholder={f.ph}
                        style={{
                          height: '2.9rem',
                          paddingInline: '0.85rem',
                          borderRadius: '8px',
                          backgroundColor: 'rgba(255, 255, 255, 0.55)',
                          border: '1px solid var(--rule-light-strong)',
                          color: 'var(--ink)',
                        }}
                      />
                    </label>
                  ))}

                  <label style={{ display: 'grid', gap: '0.3rem' }}>
                    <span className="cw-mono" style={{ opacity: 0.72 }}>Delivery Address</span>
                    <textarea
                      required
                      rows={3}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Flat / House, Street, City, PIN Code"
                      style={{
                        padding: '0.75rem 0.85rem',
                        borderRadius: '8px',
                        backgroundColor: 'rgba(255, 255, 255, 0.55)',
                        border: '1px solid var(--rule-light-strong)',
                        color: 'var(--ink)',
                        resize: 'vertical',
                      }}
                    />
                  </label>
                </form>
              )}
            </div>

            {/* Footer Totals & CTA */}
            {items.length > 0 && step !== 'done' && (
              <div
                style={{
                  borderTop: '1px solid var(--rule-light)',
                  paddingTop: '1rem',
                  display: 'grid',
                  gap: '0.5rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                  <span style={{ opacity: 0.72 }}>Shipping</span>
                  <span className="cw-mono">{delivery === 0 ? 'Free' : formatINR(delivery)}</span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    paddingBottom: '0.75rem',
                  }}
                >
                  <span style={{ fontWeight: 600, fontSize: '1.05rem' }}>Total</span>
                  <span style={{ fontWeight: 700, fontSize: '1.45rem' }}>{formatINR(total)}</span>
                </div>

                {step === 'slip' ? (
                  <button
                    type="button"
                    onClick={() => setStep('checkout')}
                    className="cw-btn-dark"
                    style={{ width: '100%' }}
                  >
                    <span>Proceed to Checkout</span>
                    <span className="cw-mono">{formatINR(total)}</span>
                  </button>
                ) : (
                  <button
                    type="submit"
                    form="chawan-order-form"
                    className="cw-btn-dark"
                    style={{ width: '100%' }}
                  >
                    <span>Place Order</span>
                    <span className="cw-mono">{formatINR(total)}</span>
                  </button>
                )}
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
