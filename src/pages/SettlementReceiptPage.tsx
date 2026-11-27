import React, { useState } from 'react';
import { BookingRequest } from '../types';

interface SettlementReceiptPageProps {
  booking: BookingRequest;
  refundAmount?: number;
  onNavigateHome: () => void;
}

export const SettlementReceiptPage: React.FC<SettlementReceiptPageProps> = ({
  booking,
  refundAmount = 1500,
  onNavigateHome,
}) => {
  const [copied, setCopied] = useState(false);
  const txnId = `UPI-CS-2024-${booking.id}-9982`;

  const handleCopyTxn = () => {
    navigator.clipboard?.writeText(txnId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col w-full max-w-2xl mx-auto px-space-md pt-20 pb-28 min-h-screen">
      <div className="flex flex-col w-full gap-4">
        {/* Success Celebration Banner */}
        <section className="flex flex-col items-center text-center pt-2 pb-4 px-space-xs">
          {/* Pulsing Animated Glow Ring */}
          <div className="relative flex items-center justify-center w-20 h-20 mb-3">
            <div className="absolute inset-0 rounded-full bg-primary-fixed/40 animate-ping opacity-60"></div>
            <div className="absolute inset-1.5 rounded-full bg-primary-fixed-dim/30 animate-pulse"></div>
            <div className="relative flex items-center justify-center w-16 h-16 rounded-full bg-primary text-on-primary shadow-lg shadow-primary/25">
              <span className="material-symbols-outlined text-[34px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                check_circle
              </span>
            </div>
          </div>

          {/* Status & Amount */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-high text-primary mb-2 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-tertiary-container animate-pulse"></span>
            <span className="font-label-sm text-xs uppercase tracking-wider font-semibold">
              Instant UPI 2.0 Settlement
            </span>
          </div>

          <h2 className="font-headline-lg text-headline-lg text-on-surface font-bold">
            Deposit Refunded
          </h2>

          <div className="mt-1 flex items-baseline justify-center gap-1">
            <span className="font-headline-md text-headline-md text-tertiary font-bold">₹</span>
            <span className="font-display-lg text-4xl text-tertiary font-extrabold tracking-tight">
              {refundAmount.toFixed(2)}
            </span>
          </div>

          <p className="font-body-md text-xs text-on-surface-variant max-w-xs mt-1">
            Credited instantly to your campus UPI handle. Co-inspection complete &amp; escrow released.
          </p>

          {/* Timestamp & Txn pill */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-on-surface-variant font-label-sm text-xs bg-surface-container-low px-3 py-1.5 rounded-full border border-surface-container-high/40">
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-[15px] text-primary">schedule</span>
              Just now
            </span>
            <span>•</span>
            <span className="truncate max-w-[190px]">Txn: {txnId}</span>
            <button
              type="button"
              onClick={handleCopyTxn}
              className="text-primary hover:text-primary-container inline-flex items-center active:scale-95 transition-transform"
              title="Copy Txn ID"
            >
              <span className="material-symbols-outlined text-[15px]">
                {copied ? 'check' : 'content_copy'}
              </span>
            </button>
          </div>
        </section>

        {/* Payout & Vault Details Card */}
        <section className="bg-surface-container-lowest rounded-2xl p-space-md shadow-sm border border-surface-container-high/40">
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-surface-container-high/40">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-secondary-fixed/50 flex items-center justify-center text-secondary shrink-0">
                <span className="material-symbols-outlined text-[24px]">account_balance</span>
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="font-label-lg text-sm text-on-surface truncate font-semibold">
                    aarav@okhdfcbank
                  </h3>
                  <span className="material-symbols-outlined text-tertiary text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                    verified
                  </span>
                </div>
                <p className="text-xs text-on-surface-variant">HDFC Campus Branch • VPA Verified</p>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed text-[11px] font-bold">
              SUCCESS
            </span>
          </div>

          <div className="flex flex-col gap-2 pt-3 text-xs">
            <div className="flex justify-between">
              <span className="text-on-surface-variant">Rental Reference:</span>
              <span className="font-semibold text-on-surface">{booking.itemTitle}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-on-surface-variant">Lender Sign-off:</span>
              <span className="font-semibold text-on-surface">{booking.lenderName} ({booking.lenderHostel})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-on-surface-variant">Escrow Protocol:</span>
              <span className="font-semibold text-primary">CampSwap Multi-Sig Smart Vault</span>
            </div>
          </div>
        </section>

        {/* Financial Breakdown Card */}
        <section className="bg-surface-container-lowest rounded-2xl p-space-md shadow-sm border border-surface-container-high/40 flex flex-col gap-2">
          <h4 className="font-label-md text-xs uppercase tracking-wider text-on-surface-variant font-semibold">
            Escrow Settlement Breakdown
          </h4>

          <div className="flex justify-between text-sm py-1">
            <span className="text-on-surface-variant">Security Deposit Held</span>
            <span className="font-semibold text-on-surface">₹{booking.depositPrice.toFixed(2)}</span>
          </div>

          <div className="flex justify-between text-sm py-1">
            <span className="text-on-surface-variant">Rental Fee Completed</span>
            <span className="font-semibold text-on-surface">Paid via Razorpay</span>
          </div>

          {refundAmount < booking.depositPrice && (
            <div className="flex justify-between text-sm py-1 text-error">
              <span>Mutual Council Settlement / Deductions</span>
              <span className="font-semibold">-₹{(booking.depositPrice - refundAmount).toFixed(2)}</span>
            </div>
          )}

          <div className="h-px bg-surface-container-high my-1"></div>

          <div className="flex justify-between text-base font-bold">
            <span className="text-on-surface">Net Refund Amount</span>
            <span className="text-tertiary">₹{refundAmount.toFixed(2)}</span>
          </div>
        </section>

        {/* Buttons */}
        <div className="flex flex-col gap-2 pt-2">
          <button
            type="button"
            onClick={onNavigateHome}
            className="w-full py-3.5 rounded-xl bg-primary text-on-primary font-label-lg text-sm font-bold shadow-md hover:bg-primary-container active:scale-[0.99] transition-all text-center"
          >
            Back to Campus Marketplace
          </button>
        </div>
      </div>
    </div>
  );
};
