import React, { useState } from 'react';
import { PaymentOptions } from '../lib/razorpay';

interface PaymentModalProps {
  isOpen: boolean;
  payment: PaymentOptions | null;
  onConfirm: (upiApp: string) => void;
  onCancel: () => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  payment,
  onConfirm,
  onCancel,
}) => {
  const [selectedApp, setSelectedApp] = useState('Google Pay');
  const [customVpa, setCustomVpa] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  if (!isOpen || !payment) return null;

  const handlePay = () => {
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      onConfirm(customVpa || selectedApp);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-on-surface/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 transition-opacity">
      <div className="w-full max-w-md bg-surface-container-lowest rounded-t-3xl sm:rounded-2xl p-5 shadow-2xl flex flex-col gap-4 animate-in slide-in-from-bottom duration-200">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-surface-container-high/60 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary-fixed text-on-primary-fixed flex items-center justify-center font-bold text-sm">
              ₹
            </div>
            <div>
              <h3 className="font-headline-sm text-headline-sm text-on-surface">Razorpay UPI Checkout</h3>
              <p className="font-label-sm text-label-sm text-on-surface-variant">CampSwap Secure Escrow Gateway</p>
            </div>
          </div>
          <button
            onClick={onCancel}
            className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-on-surface"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {/* Amount Card */}
        <div className="rounded-xl bg-surface-container-low p-4 flex items-center justify-between">
          <div>
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">{payment.title}</span>
            <p className="font-body-md text-xs text-on-surface-variant/80">{payment.description}</p>
          </div>
          <div className="text-right">
            <span className="font-price-lg text-price-lg text-primary font-bold">₹{payment.amount.toLocaleString('en-IN')}</span>
            <span className="block font-label-sm text-[10px] text-tertiary font-semibold">100% Refundable Deposit</span>
          </div>
        </div>

        {/* UPI Apps Selector */}
        <div className="flex flex-col gap-2">
          <span className="font-label-md text-label-md text-on-surface">Pay via Campus UPI</span>
          <div className="grid grid-cols-3 gap-2">
            {[
              { name: 'Google Pay', icon: 'payments', handle: 'GPay' },
              { name: 'PhonePe', icon: 'account_balance_wallet', handle: 'PhonePe' },
              { name: 'Paytm UPI', icon: 'contactless', handle: 'Paytm' },
            ].map((app) => (
              <button
                key={app.name}
                type="button"
                onClick={() => setSelectedApp(app.name)}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${
                  selectedApp === app.name
                    ? 'border-primary bg-primary-fixed/20 text-primary shadow-sm'
                    : 'border-surface-container-high bg-surface text-on-surface-variant hover:bg-surface-container-low'
                }`}
              >
                <span className="material-symbols-outlined text-[24px] mb-1">{app.icon}</span>
                <span className="font-label-sm text-xs font-semibold">{app.handle}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Or enter custom VPA */}
        <div className="flex flex-col gap-1">
          <label className="font-label-sm text-label-sm text-on-surface-variant">Or Enter UPI ID / VPA</label>
          <div className="relative flex items-center">
            <input
              type="text"
              placeholder="e.g. aarav@okhdfcbank"
              value={customVpa}
              onChange={(e) => setCustomVpa(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low text-on-surface placeholder:text-outline font-body-md text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
            <span className="material-symbols-outlined absolute right-3 text-[18px] text-primary">verified</span>
          </div>
        </div>

        {/* Security badge */}
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-surface-container text-on-surface-variant text-xs">
          <span className="material-symbols-outlined text-[16px] text-tertiary">lock</span>
          <span>Razorpay 256-bit encrypted • Deposits protected in CampSwap Smart Vault</span>
        </div>

        {/* Confirm Payment CTA */}
        <button
          onClick={handlePay}
          disabled={isVerifying}
          className="w-full h-12 rounded-xl bg-primary text-on-primary font-label-lg text-label-lg shadow-md hover:bg-primary-container active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-70"
        >
          {isVerifying ? (
            <>
              <span className="w-4 h-4 border-2 border-on-primary border-t-transparent rounded-full animate-spin"></span>
              <span>Authorizing UPI Escrow...</span>
            </>
          ) : (
            <>
              <span className="material-symbols-outlined text-[18px]">lock</span>
              <span>Authorize & Pay ₹{payment.amount.toLocaleString('en-IN')}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
