import React, { useState } from 'react';
import { DisputeClaim } from '../types';
import confetti from 'canvas-confetti';

interface MediatorDashboardPageProps {
  disputes: DisputeClaim[];
  onResolveDispute: (disputeId: string, renterRefund: number) => void;
  onBack: () => void;
}

export const MediatorDashboardPage: React.FC<MediatorDashboardPageProps> = ({
  disputes,
  onResolveDispute,
  onBack,
}) => {
  const [selectedDisputeId, setSelectedDisputeId] = useState<string>(
    disputes[0]?.id || 'DIS-4029'
  );
  const [resolutionNote, setResolutionNote] = useState('');
  const [verdictSuccess, setVerdictSuccess] = useState(false);

  const activeDispute =
    disputes.find((d) => d.id === selectedDisputeId) || disputes[0];

  const handleApplyVerdict = (renterRefund: number, verdictLabel: string) => {
    if (!activeDispute) return;
    setVerdictSuccess(true);
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.6 },
    });
    setTimeout(() => {
      onResolveDispute(activeDispute.id, renterRefund);
      setVerdictSuccess(false);
    }, 1500);
  };

  return (
    <div className="flex flex-col w-full max-w-3xl mx-auto px-space-md pt-20 pb-28 min-h-screen">
      <div className="flex flex-col w-full gap-4">
        {/* Mediator Profile Context Card */}
        <section className="bg-surface-container rounded-2xl p-space-md shadow-sm relative overflow-hidden border border-surface-container-high/60">
          <div className="relative z-10 flex flex-col gap-space-sm">
            <div className="flex items-start justify-between gap-space-xs">
              <div className="flex items-center gap-space-sm">
                <div className="w-12 h-12 rounded-2xl bg-primary-container text-on-primary-container flex items-center justify-center shrink-0 shadow-sm">
                  <span className="material-symbols-outlined text-2xl text-white" style={{ fontVariationSettings: "'FILL' 1" }}>
                    shield_person
                  </span>
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-headline-sm text-headline-sm text-on-surface truncate font-bold">
                      Kunal Verma
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary text-on-primary font-label-sm text-xs font-semibold tracking-wide">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary-fixed animate-pulse"></span>
                      ACTIVE DUTY
                    </span>
                  </div>
                  <p className="font-label-sm text-xs text-on-surface-variant truncate">
                    Technical &amp; Welfare Secy • Hostel B Arbitrations
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-on-surface-variant font-label-sm text-xs pt-1 bg-surface/80 rounded-xl px-3 py-2 border border-surface-container-high/40">
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[15px] text-tertiary">verified_user</span>
                Council Authority: IITD Bylaw §8.1
              </span>
              <span className="font-semibold text-primary">Shift 14:00 - 22:00</span>
            </div>
          </div>
        </section>

        {/* Metric Quick Stats Grid */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {/* Active Disputes */}
          <div className="bg-surface-container-low p-3 rounded-2xl shadow-sm flex flex-col justify-between border border-surface-container-high/40">
            <div className="flex items-center justify-between">
              <span className="font-label-sm text-[11px] text-on-surface-variant font-medium">Active Disputes</span>
              <span className="w-6 h-6 rounded-lg bg-error-container text-on-error-container flex items-center justify-center">
                <span className="material-symbols-outlined text-[15px]">warning</span>
              </span>
            </div>
            <div className="mt-2">
              <div className="font-price-lg text-lg text-on-surface font-bold">3 Pending</div>
              <p className="font-label-sm text-[10px] text-error flex items-center gap-0.5 mt-0.5 font-semibold">
                <span className="material-symbols-outlined text-[11px]">alarm</span> 1 SLA &lt; 2h
              </p>
            </div>
          </div>

          {/* Escrow in Vault */}
          <div className="bg-surface-container-low p-3 rounded-2xl shadow-sm flex flex-col justify-between border border-surface-container-high/40">
            <div className="flex items-center justify-between">
              <span className="font-label-sm text-[11px] text-on-surface-variant font-medium">Escrow in Vault</span>
              <span className="w-6 h-6 rounded-lg bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center">
                <span className="material-symbols-outlined text-[15px]">lock</span>
              </span>
            </div>
            <div className="mt-2">
              <div className="font-price-lg text-lg text-primary font-bold">₹8,450</div>
              <p className="font-label-sm text-[10px] text-secondary truncate mt-0.5 font-semibold">
                Multi-Sig Smart Vault
              </p>
            </div>
          </div>

          {/* Avg Resolution */}
          <div className="bg-surface-container-low p-3 rounded-2xl shadow-sm flex flex-col justify-between border border-surface-container-high/40">
            <div className="flex items-center justify-between">
              <span className="font-label-sm text-[11px] text-on-surface-variant font-medium">Avg Resolution</span>
              <span className="w-6 h-6 rounded-lg bg-primary-fixed text-on-primary-fixed flex items-center justify-center">
                <span className="material-symbols-outlined text-[15px]">timer</span>
              </span>
            </div>
            <div className="mt-2">
              <div className="font-price-lg text-lg text-on-surface font-bold">3.8 hrs</div>
              <p className="font-label-sm text-[10px] text-tertiary flex items-center gap-0.5 mt-0.5 font-semibold">
                <span className="material-symbols-outlined text-[11px]">trending_up</span> Campus SLA &lt; 6h
              </p>
            </div>
          </div>

          {/* Resolved Term */}
          <div className="bg-surface-container-low p-3 rounded-2xl shadow-sm flex flex-col justify-between border border-surface-container-high/40">
            <div className="flex items-center justify-between">
              <span className="font-label-sm text-[11px] text-on-surface-variant font-medium">Resolved Term</span>
              <span className="w-6 h-6 rounded-lg bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center">
                <span className="material-symbols-outlined text-[15px]">task_alt</span>
              </span>
            </div>
            <div className="mt-2">
              <div className="font-price-lg text-lg text-on-surface font-bold">42 Cases</div>
              <p className="font-label-sm text-[10px] text-tertiary mt-0.5 font-semibold">
                97.6% mutual verdict
              </p>
            </div>
          </div>
        </section>

        {/* Active Dispute Detail */}
        {activeDispute && (
          <section className="bg-surface-container-lowest rounded-2xl p-space-md shadow-sm border border-surface-container-high/40 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-surface-container-high/40 pb-3">
              <div>
                <span className="text-xs font-bold text-primary uppercase tracking-wider">
                  Case #{activeDispute.id}
                </span>
                <h3 className="font-headline-sm text-base text-on-surface font-bold">
                  {activeDispute.itemTitle}
                </h3>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-error-container text-on-error-container text-xs font-bold">
                ₹{activeDispute.escrowAmount} Escrow Frozen
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-surface-container-low p-3 rounded-xl border border-surface-container-high/30">
              <div>
                <span className="text-on-surface-variant block font-medium">Lender (Claimant):</span>
                <span className="font-bold text-on-surface">{activeDispute.lenderName}</span>
                <span className="text-on-surface-variant block">{activeDispute.lenderHostel}</span>
              </div>
              <div>
                <span className="text-on-surface-variant block font-medium">Renter (Respondent):</span>
                <span className="font-bold text-on-surface">{activeDispute.renterName}</span>
                <span className="text-on-surface-variant block">{activeDispute.renterHostel}</span>
              </div>
            </div>

            <div className="flex flex-col gap-1 text-xs">
              <span className="font-semibold text-on-surface">Dispute Category:</span>
              <p className="text-on-surface-variant">{activeDispute.category}</p>
              <p className="text-on-surface-variant/80 italic mt-0.5">{activeDispute.description}</p>
            </div>

            {/* Verdict Resolution Buttons */}
            <div className="flex flex-col gap-2 pt-2 border-t border-surface-container-high/40">
              <span className="font-label-md text-xs uppercase tracking-wider text-on-surface-variant font-bold">
                Hostel Council Arbitrated Verdict
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleApplyVerdict(
                      activeDispute.refundToRenter,
                      `Mutual: ₹${activeDispute.claimedDeduction} to lender, ₹${activeDispute.refundToRenter} to renter`
                    )
                  }
                  className="py-2.5 px-3 rounded-xl bg-primary text-on-primary font-semibold text-xs shadow-sm hover:bg-primary-container transition-all flex flex-col items-center"
                >
                  <span>Approve Fair Settlement</span>
                  <span className="text-[10px] opacity-90">Refund ₹{activeDispute.refundToRenter} to Renter</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleApplyVerdict(
                      activeDispute.escrowAmount,
                      '100% Full Refund to Renter (Claim dismissed)'
                    )
                  }
                  className="py-2.5 px-3 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface font-semibold text-xs border border-surface-container-high/50 transition-all flex flex-col items-center"
                >
                  <span>Dismiss Claim</span>
                  <span className="text-[10px] text-on-surface-variant">Refund 100% (₹{activeDispute.escrowAmount})</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleApplyVerdict(
                      Math.round(activeDispute.escrowAmount / 2),
                      '50/50 Split mutual penalty'
                    )
                  }
                  className="py-2.5 px-3 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface font-semibold text-xs border border-surface-container-high/50 transition-all flex flex-col items-center"
                >
                  <span>50/50 Mutual Split</span>
                  <span className="text-[10px] text-on-surface-variant">Refund ₹{Math.round(activeDispute.escrowAmount / 2)}</span>
                </button>
              </div>

              {verdictSuccess && (
                <div className="p-3 bg-tertiary-fixed text-on-tertiary-fixed rounded-xl text-xs font-semibold flex items-center gap-2 animate-in fade-in">
                  <span className="material-symbols-outlined text-[18px]">verified</span>
                  <span>Verdict executed! Instant UPI 2.0 release authorized by Hostel Council.</span>
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
