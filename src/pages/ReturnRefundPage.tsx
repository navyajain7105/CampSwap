import React, { useState } from 'react';
import { BookingRequest } from '../types';
import confetti from 'canvas-confetti';

interface ReturnRefundPageProps {
  booking: BookingRequest;
  onConfirmRefund: () => void;
  onOpenDispute: () => void;
  onBack: () => void;
}

export const ReturnRefundPage: React.FC<ReturnRefundPageProps> = ({
  booking,
  onConfirmRefund,
  onOpenDispute,
  onBack,
}) => {
  const [checklist, setChecklist] = useState({
    lensClean: true,
    sdCardAndCharger: true,
    powerWorking: true,
    cosmeticClean: true,
  });

  const [hasFlaggedDamage, setHasFlaggedDamage] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const allPassed =
    checklist.lensClean &&
    checklist.sdCardAndCharger &&
    checklist.powerWorking &&
    checklist.cosmeticClean;

  const handleInstantRefund = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      confetti({
        particleCount: 80,
        spread: 80,
        origin: { y: 0.6 },
      });
      onConfirmRefund();
    }, 1200);
  };

  return (
    <div className="flex flex-col w-full max-w-2xl mx-auto px-space-md pt-20 pb-28 min-h-screen">
      <div className="flex flex-col w-full gap-4">
        {/* Top Context Status & Rental ID Badge */}
        <div className="flex items-center justify-between py-space-xs">
          <div className="flex items-center gap-space-xs">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-secondary-container/30 text-secondary">
              <span className="material-symbols-outlined text-[16px]">assignment_turned_in</span>
            </span>
            <span className="font-label-md text-label-md text-on-surface font-semibold">
              Rental #{booking.id}
            </span>
          </div>
          <span className="px-space-sm py-0.5 rounded-full bg-surface-container-highest text-primary font-label-sm font-semibold tracking-wide text-xs">
            Escrow Protected
          </span>
        </div>

        {/* 3-Step Campus Handover Stepper */}
        <div className="bg-surface-container-lowest rounded-2xl p-space-md shadow-sm border border-surface-container-high/40">
          <div className="flex items-center justify-between relative px-2">
            <div className="absolute left-8 right-8 top-4 h-0.5 bg-surface-container -z-0">
              <div className="h-full bg-primary" style={{ width: '50%' }}></div>
            </div>
            {/* Step 1 */}
            <div className="flex flex-col items-center gap-1 z-10">
              <div className="w-8 h-8 rounded-full bg-tertiary text-on-tertiary flex items-center justify-center shadow-sm">
                <span className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                  check
                </span>
              </div>
              <span className="font-label-sm text-[11px] text-tertiary font-semibold text-center">
                Gate Meetup
              </span>
            </div>
            {/* Step 2 */}
            <div className="flex flex-col items-center gap-1 z-10">
              <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-sm ring-4 ring-primary-fixed/40">
                <span className="material-symbols-outlined text-[18px]">checklist_rtl</span>
              </div>
              <span className="font-label-sm text-[11px] text-primary font-bold text-center">
                Co-Check
              </span>
            </div>
            {/* Step 3 */}
            <div className="flex flex-col items-center gap-1 z-10">
              <div className="w-8 h-8 rounded-full bg-surface-container text-on-surface-variant flex items-center justify-center">
                <span className="material-symbols-outlined text-[18px]">currency_rupee</span>
              </div>
              <span className="font-label-sm text-[11px] text-on-surface-variant text-center">
                UPI Refund
              </span>
            </div>
          </div>
        </div>

        {/* Rental Summary Card */}
        <div className="bg-surface-container-lowest rounded-2xl p-space-md shadow-sm border border-surface-container-high/40 flex items-center gap-3">
          <img
            src={booking.itemPhoto}
            alt={booking.itemTitle}
            className="w-16 h-16 rounded-xl object-cover bg-surface-container-low shrink-0"
          />
          <div className="flex flex-col min-w-0 flex-1">
            <h3 className="font-headline-sm text-sm text-on-surface truncate font-semibold">
              {booking.itemTitle}
            </h3>
            <p className="font-label-sm text-xs text-on-surface-variant">
              Lender: {booking.lenderName} ({booking.lenderHostel})
            </p>
            <div className="flex items-center gap-1 mt-1 text-xs font-semibold text-primary">
              <span className="material-symbols-outlined text-[15px]">lock</span>
              <span>₹{booking.depositPrice.toLocaleString('en-IN')} Locked in CampSwap Smart Vault</span>
            </div>
          </div>
        </div>

        {/* Mutual Co-Inspection Checklist */}
        <div className="bg-surface-container-lowest rounded-2xl p-space-md shadow-sm border border-surface-container-high/40 flex flex-col gap-3">
          <div className="flex items-center justify-between border-b border-surface-container-high/40 pb-2">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">fact_check</span>
              <h3 className="font-headline-sm text-sm text-on-surface font-semibold">
                Dual Handover Co-Inspection
              </h3>
            </div>
            <span className="text-[11px] font-semibold text-tertiary bg-tertiary-fixed/40 px-2 py-0.5 rounded-full truncate max-w-[150px]">
              {booking.pickupLocation}
            </span>
          </div>

          <div className="flex flex-col gap-2.5">
            {[
              {
                id: 'lensClean',
                title: 'Lens glass / hardware surface scratch-free',
                subtitle: 'Checked against pickup baseline photos',
              },
              {
                id: 'sdCardAndCharger',
                title: 'All accessories, memory card & cables returned',
                subtitle: 'Includes original charger and kit bag',
              },
              {
                id: 'powerWorking',
                title: 'Device powers on smoothly & functions correctly',
                subtitle: 'Tested shutter, screen display and dials',
              },
              {
                id: 'cosmeticClean',
                title: 'Cosmetic condition accepted by both peers',
                subtitle: 'No unrecorded drops, spills or cosmetic dents',
              },
            ].map((check) => {
              const isChecked = (checklist as any)[check.id];
              return (
                <label
                  key={check.id}
                  className="flex items-start gap-3 p-3 rounded-xl bg-surface-container-low cursor-pointer hover:bg-surface-container transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={(e) =>
                      setChecklist({ ...checklist, [check.id]: e.target.checked })
                    }
                    className="mt-0.5 w-5 h-5 rounded-md text-primary focus:ring-primary accent-primary"
                  />
                  <div className="flex flex-col min-w-0">
                    <span className="font-label-md text-xs font-semibold text-on-surface">
                      {check.title}
                    </span>
                    <span className="font-label-sm text-[11px] text-on-surface-variant">
                      {check.subtitle}
                    </span>
                  </div>
                </label>
              );
            })}
          </div>

          {/* Toggle for reporting damage */}
          <div className="pt-1 flex items-center justify-between border-t border-surface-container-high/40 mt-1">
            <span className="text-xs text-on-surface-variant">Discrepancy observed during meetup?</span>
            <button
              type="button"
              onClick={() => setHasFlaggedDamage(!hasFlaggedDamage)}
              className="text-xs font-semibold text-error hover:underline flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[15px]">flag</span>
              <span>{hasFlaggedDamage ? 'Hide Claim Options' : 'Flag Damage / Missing Part'}</span>
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        {hasFlaggedDamage ? (
          <div className="flex flex-col gap-2 bg-error-container/40 p-4 rounded-2xl border border-error-container">
            <div className="flex items-center gap-2 text-on-error-container">
              <span className="material-symbols-outlined text-error">warning</span>
              <h4 className="font-headline-sm text-sm font-semibold">Damage or Item Dispute</h4>
            </div>
            <p className="text-xs text-on-error-container/90">
              If an item is returned damaged or missing accessories (e.g. lens cap), escrow remains frozen while you review proofs or escalate to the Hostel Council Mediator Desk.
            </p>
            <button
              type="button"
              onClick={onOpenDispute}
              className="w-full mt-2 py-3 rounded-xl bg-error text-on-error font-semibold text-sm shadow-sm hover:opacity-90 transition-opacity"
            >
              Open Dispute &amp; Review Inspection Proofs
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <button
              type="button"
              disabled={!allPassed || isProcessing}
              onClick={handleInstantRefund}
              className="w-full py-3.5 rounded-xl bg-primary text-on-primary font-label-lg text-sm font-bold shadow-md hover:bg-primary-container active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isProcessing ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  <span>Processing Instant UPI Refund...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[18px]">verified</span>
                  <span>Co-Check Passed: Release ₹{booking.depositPrice.toLocaleString('en-IN')} UPI Refund</span>
                </>
              )}
            </button>
            <p className="text-center text-[11px] text-on-surface-variant">
              Instant payout to renter's UPI handle (<strong className="text-on-surface">aarav@okhdfcbank</strong>) via CampSwap Smart Escrow.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
