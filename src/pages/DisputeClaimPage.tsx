import React, { useState } from 'react';
import { DisputeClaim } from '../types';

interface DisputeClaimPageProps {
  dispute: DisputeClaim;
  onAcceptSettlement: (refundAmount: number) => void;
  onEscalateToCouncil: () => void;
  onBack: () => void;
}

export const DisputeClaimPage: React.FC<DisputeClaimPageProps> = ({
  dispute,
  onAcceptSettlement,
  onEscalateToCouncil,
  onBack,
}) => {
  const [activeTab, setActiveTab] = useState<'proofs' | 'timeline'>('proofs');

  return (
    <div className="flex flex-col w-full max-w-2xl mx-auto px-space-md pt-20 pb-28 min-h-screen">
      <div className="flex flex-col w-full gap-4">
        {/* Escrow Freeze & Dispute Status Banner */}
        <section className="bg-surface-container-highest/60 rounded-2xl p-space-md shadow-sm border border-surface-container-high/60">
          <div className="flex items-center justify-between gap-space-xs mb-2">
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-error text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                lock_clock
              </span>
              <span className="font-label-md text-xs text-on-surface uppercase tracking-wider font-bold">
                Escrow Frozen
              </span>
            </div>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-error-container text-on-error-container font-label-sm text-xs font-semibold">
              Claim Open • #{dispute.id}
            </span>
          </div>

          <div className="flex items-baseline justify-between mb-2">
            <span className="font-display-lg-mobile text-3xl text-on-surface font-extrabold">
              ₹{dispute.escrowAmount.toLocaleString('en-IN')}
            </span>
            <span className="font-label-sm text-xs text-primary bg-primary-fixed/40 px-2.5 py-1 rounded-full flex items-center gap-1 font-semibold">
              <span className="material-symbols-outlined text-[14px]">hourglass_top</span>
              {dispute.hoursRemaining}h to respond
            </span>
          </div>

          <p className="font-body-md text-xs text-on-surface-variant leading-relaxed">
            Payouts and deposits are held securely in the CampSwap Smart Vault while condition proofs are under review.
          </p>
        </section>

        {/* Rental Overview Card */}
        <section className="bg-surface-container-lowest rounded-2xl p-space-md shadow-sm border border-surface-container-high/40">
          <div className="flex gap-space-md items-center mb-3">
            <img
              src={dispute.itemPhoto}
              alt={dispute.itemTitle}
              className="w-16 h-16 rounded-xl object-cover shrink-0 bg-surface-container"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="font-label-sm text-xs text-primary uppercase font-bold tracking-wider">
                  Rental #{dispute.bookingId}
                </span>
                <span className="w-1 h-1 rounded-full bg-outline-variant"></span>
                <span className="font-label-sm text-xs text-on-surface-variant font-medium">
                  {dispute.lenderHostel}
                </span>
              </div>
              <h2 className="font-headline-sm text-sm text-on-surface truncate font-semibold">
                {dispute.itemTitle}
              </h2>
              <span className="font-body-md text-xs text-on-surface-variant">
                Lender: {dispute.lenderName}
              </span>
            </div>
          </div>

          {/* Peer Handover Details */}
          <div className="grid grid-cols-2 gap-space-sm bg-surface-container-low rounded-xl p-3 border border-surface-container-high/30">
            <div className="flex flex-col">
              <span className="font-label-sm text-[11px] text-on-surface-variant flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px] text-tertiary">arrow_circle_up</span>
                Lender
              </span>
              <span className="font-label-lg text-xs text-on-surface font-semibold truncate">
                {dispute.lenderName}
              </span>
              <span className="font-label-sm text-[10px] text-on-surface-variant truncate">
                {dispute.lenderHostel}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-sm text-[11px] text-on-surface-variant flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px] text-secondary">arrow_circle_down</span>
                Renter
              </span>
              <span className="font-label-lg text-xs text-on-surface font-semibold truncate">
                {dispute.renterName}
              </span>
              <span className="font-label-sm text-[10px] text-on-surface-variant truncate">
                {dispute.renterHostel}
              </span>
            </div>
          </div>
        </section>

        {/* Condition Evidence Comparison Section */}
        <section className="bg-surface-container-lowest rounded-2xl p-space-md shadow-sm border border-surface-container-high/40 flex flex-col gap-3">
          <div className="flex items-center justify-between border-b border-surface-container-high/40 pb-2">
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-primary text-[20px]">compare</span>
              <h3 className="font-headline-sm text-sm text-on-surface font-semibold">
                Inspection Proofs
              </h3>
            </div>
            <span className="bg-error-container text-on-error-container px-2.5 py-0.5 rounded-full font-label-sm text-xs font-semibold">
              Flagged Item
            </span>
          </div>

          {/* Claimed Category Pill */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-error-container/70 text-on-error-container font-label-md text-xs font-semibold w-fit">
            <span className="material-symbols-outlined text-[16px]">warning</span>
            <span>{dispute.category}</span>
          </div>

          <p className="text-xs text-on-surface-variant leading-relaxed">
            {dispute.description}
          </p>

          {/* Side-by-Side Proof Comparison Grid */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            {/* Pickup Check-in */}
            <div className="flex flex-col bg-surface-container-low rounded-xl p-2 border border-surface-container-high/30">
              <div className="relative w-full aspect-square rounded-lg overflow-hidden mb-1.5">
                <img
                  src={dispute.pickupPhotoUrl}
                  alt="Pickup baseline"
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-1 left-1 bg-surface-container-lowest/90 px-1.5 py-0.5 rounded text-[10px] font-semibold text-tertiary">
                  At Handover
                </span>
              </div>
              <span className="font-label-sm text-[11px] font-semibold text-on-surface truncate">
                Baseline Photo
              </span>
              <span className="text-[10px] text-on-surface-variant">Lens cap present</span>
            </div>

            {/* Return Check-in */}
            <div className="flex flex-col bg-surface-container-low rounded-xl p-2 border border-surface-container-high/30">
              <div className="relative w-full aspect-square rounded-lg overflow-hidden mb-1.5">
                <img
                  src={dispute.returnPhotoUrl}
                  alt="Return photo"
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-1 left-1 bg-error-container text-on-error-container px-1.5 py-0.5 rounded text-[10px] font-semibold">
                  At Return
                </span>
              </div>
              <span className="font-label-sm text-[11px] font-semibold text-on-surface truncate">
                Return Photo
              </span>
              <span className="text-[10px] text-error font-semibold">Cap missing</span>
            </div>
          </div>
        </section>

        {/* Mutual Resolution Proposal Card */}
        <section className="bg-surface-container-lowest rounded-2xl p-space-md shadow-sm border border-surface-container-high/40 flex flex-col gap-3">
          <h4 className="font-headline-sm text-sm text-on-surface font-semibold flex items-center gap-1.5">
            <span className="material-symbols-outlined text-secondary text-[20px]">handshake</span>
            <span>Recommended Mutual Settlement</span>
          </h4>

          <div className="bg-surface-container-low p-3 rounded-xl flex flex-col gap-2 text-xs">
            <div className="flex justify-between">
              <span className="text-on-surface-variant">Replacement 58mm Canon Cap:</span>
              <span className="font-semibold text-on-surface">₹350</span>
            </div>
            <div className="flex justify-between">
              <span className="text-on-surface-variant">Cosmetic Surface Touch-up:</span>
              <span className="font-semibold text-on-surface">₹250</span>
            </div>
            <div className="h-px bg-surface-container-high"></div>
            <div className="flex justify-between font-bold text-sm">
              <span className="text-on-surface">Total Deduction:</span>
              <span className="text-error font-bold">₹{dispute.claimedDeduction}</span>
            </div>
            <div className="flex justify-between font-bold text-sm text-tertiary">
              <span>Instant Refund to Renter:</span>
              <span>₹{dispute.refundToRenter}</span>
            </div>
          </div>

          <div className="flex flex-col gap-2 pt-1">
            <button
              type="button"
              onClick={() => onAcceptSettlement(dispute.refundToRenter)}
              className="w-full py-3 rounded-xl bg-primary text-on-primary font-semibold text-xs sm:text-sm shadow-sm hover:bg-primary-container active:scale-[0.99] transition-all flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">verified</span>
              <span>Accept Settlement &amp; Receive ₹{dispute.refundToRenter} UPI Refund</span>
            </button>

            <button
              type="button"
              onClick={onEscalateToCouncil}
              className="w-full py-3 rounded-xl bg-surface-container-low text-on-surface hover:bg-surface-container font-semibold text-xs sm:text-sm border border-surface-container-high/40 transition-colors flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">gavel</span>
              <span>Escalate to Hostel Council Mediator</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
