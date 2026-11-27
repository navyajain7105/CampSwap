import React, { useState } from 'react';
import { RentalItem, RentalDuration, BookingRequest, UserProfile } from '../types';
import { db } from '../lib/supabase';
import confetti from 'canvas-confetti';

interface ItemDetailPageProps {
  item: RentalItem;
  currentUser: UserProfile;
  onBack: () => void;
  onRequestBooking: (booking: BookingRequest) => void;
  onNavigate: (screen: string) => void;
  onTriggerPayment: (amount: number, title: string, desc: string, onPaid: () => void) => void;
}

export const ItemDetailPage: React.FC<ItemDetailPageProps> = ({
  item,
  currentUser,
  onBack,
  onRequestBooking,
  onNavigate,
  onTriggerPayment,
}) => {
  const [rentalDays, setRentalDays] = useState<number>(1);
  const [isFavorite, setIsFavorite] = useState(false);
  const [showToast, setShowToast] = useState(false);

  // Flexible pricing calculation with multi-day discounts for any N days
  const calculatePricing = (days: number) => {
    const validDays = Math.max(1, Math.floor(days) || 1);
    const baseTotal = item.dailyPrice * validDays;
    let fee = baseTotal;
    let discount = 0;
    let discountBadge = '';

    if (validDays >= 30) {
      // 30+ days: Monthly semester discount (40% off)
      fee = Math.round(baseTotal * 0.60);
      discount = baseTotal - fee;
      discountBadge = `Semester/Monthly 40% OFF (Save ₹${discount})`;
    } else if (validDays >= 14) {
      // 14 to 29 days: Fortnightly discount (30% off)
      fee = Math.round(baseTotal * 0.70);
      discount = baseTotal - fee;
      discountBadge = `2-Week 30% OFF (Save ₹${discount})`;
    } else if (validDays >= 7) {
      // 7 to 13 days: Weekly rate (25% off)
      const weekRate = item.weeklyPrice || Math.round(item.dailyPrice * 7 * 0.75);
      const dailyTier = weekRate / 7;
      fee = Math.round(dailyTier * validDays);
      discount = baseTotal - fee;
      discountBadge = `Weekly 25% OFF (Save ₹${discount})`;
    } else if (validDays >= 3) {
      // 3 to 6 days: Multi-day rate (12% off)
      const threeDayRate = item.threeDayPrice || Math.round(item.dailyPrice * 3 * 0.88);
      const dailyTier = threeDayRate / 3;
      fee = Math.round(dailyTier * validDays);
      discount = baseTotal - fee;
      discountBadge = `3+ Days Multi-Day Saving (Save ₹${discount})`;
    } else if (validDays === 2) {
      // Exactly 2 days: 5% student courtesy discount
      fee = Math.round(baseTotal * 0.95);
      discount = baseTotal - fee;
      if (discount > 0) discountBadge = `2-Day Student Discount (Save ₹${discount})`;
    }

    return {
      baseTotal,
      fee: Math.max(fee, 10),
      discount,
      discountBadge,
      deposit: item.depositPrice,
      totalPayable: Math.max(fee, 10) + item.depositPrice,
    };
  };

  const pricing = calculatePricing(rentalDays);
  const durationLabel = `${rentalDays} Day${rentalDays > 1 ? 's' : ''}`;

  const getDueDateString = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const dayName = dayNames[d.getDay()];
    const monthName = monthNames[d.getMonth()];
    const dateNum = d.getDate();
    if (days === 1) return `Tomorrow, 6:00 PM (${dayName}, ${dateNum} ${monthName})`;
    if (days === 2) return `In 2 Days — ${dayName}, ${dateNum} ${monthName} at 6:00 PM`;
    return `In ${days} Days — ${dayName}, ${dateNum} ${monthName} at 6:00 PM`;
  };

  const handleRequestToRent = () => {
    onTriggerPayment(
      pricing.totalPayable,
      `Rental + Escrow Deposit: ${item.title}`,
      `₹${pricing.fee} rent (${durationLabel}) + ₹${pricing.deposit} refundable security deposit`,
      () => {
        // Payment successful callback
        const newBooking: BookingRequest = {
          id: 'CS-' + Math.floor(1000 + Math.random() * 9000),
          itemId: item.id,
          itemTitle: item.title,
          itemPhoto: item.photoUrl,
          renterId: currentUser.id,
          renterName: currentUser.fullName,
          renterAvatar: currentUser.avatarUrl,
          renterHostel: currentUser.hostel,
          lenderId: item.lenderId,
          lenderName: item.lenderName,
          lenderAvatar: item.lenderAvatar,
          lenderHostel: item.lenderHostel,
          duration: durationLabel,
          rentalDays,
          discountAmount: pricing.discount,
          rentalFee: pricing.fee,
          depositPrice: pricing.deposit,
          totalPayable: pricing.totalPayable,
          status: 'confirmed',
          pickupLocation: item.pickupPoint,
          pickupTime: 'Today, 6:30 PM - 7:00 PM',
          dueDate: getDueDateString(rentalDays),
          handoverOtp: String(Math.floor(1000 + Math.random() * 9000)),
          createdAt: new Date().toISOString(),
        };

        db.createBooking(newBooking);
        onRequestBooking(newBooking);

        // Celebration confetti
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { y: 0.7 },
        });

        setShowToast(true);
        setTimeout(() => {
          setShowToast(false);
          onNavigate('chat');
        }, 1800);
      }
    );
  };

  return (
    <div className="flex flex-col w-full max-w-2xl mx-auto px-space-md pt-20 pb-36 min-h-screen">
      <div className="flex flex-col w-full gap-space-md">
        {/* Product Photo Hero Card */}
        <div className="relative w-full rounded-2xl overflow-hidden bg-surface-container-lowest shadow-md border border-surface-container-high/40">
          <img
            src={item.photoUrl}
            alt={item.title}
            className="w-full h-72 object-cover"
          />
          <div className="absolute top-3 left-3 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed shadow-sm font-semibold">
            <span className="w-2 h-2 rounded-full bg-tertiary animate-pulse"></span>
            <span className="font-label-md text-label-md">
              {item.isAvailable ? 'Available Now' : 'Currently Rented'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsFavorite(!isFavorite)}
            className="absolute top-3 right-3 w-10 h-10 rounded-full bg-surface-container-lowest/90 backdrop-blur-md flex items-center justify-center text-on-surface-variant shadow-sm transition-transform active:scale-90"
          >
            <span
              className={`material-symbols-outlined ${isFavorite ? 'text-error' : ''}`}
              style={isFavorite ? { fontVariationSettings: "'FILL' 1" } : undefined}
            >
              favorite
            </span>
          </button>
        </div>

        {/* Title & Specs */}
        <div className="flex flex-col gap-space-xs">
          <h2 className="font-headline-lg text-headline-lg text-on-surface">{item.title}</h2>
          <div className="flex items-center gap-space-sm text-on-surface-variant flex-wrap">
            <span className="font-label-md text-label-md text-primary bg-primary-fixed/40 px-2.5 py-0.5 rounded-full font-semibold">
              {item.customCategory && item.category === 'Other' ? item.customCategory : item.category}
            </span>
            <span>•</span>
            <span className="font-body-md text-body-md">
              {item.specs || 'Campus peer verified hardware'}
            </span>
          </div>
        </div>

        {/* Lender Card */}
        <div className="flex items-center justify-between p-space-md rounded-2xl bg-surface-container-lowest shadow-sm border border-surface-container-high/40">
          <div className="flex items-center gap-space-sm min-w-0">
            <img
              src={item.lenderAvatar}
              alt={item.lenderName}
              className="w-12 h-12 rounded-full object-cover shrink-0 ring-2 ring-primary/20"
            />
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-headline-sm text-headline-sm text-on-surface truncate">
                  {item.lenderName}
                </span>
                <span className="font-body-md text-body-md text-on-surface-variant">•</span>
                <span className="font-body-md text-body-md text-on-surface-variant truncate">
                  {item.lenderHostel}
                </span>
              </div>
              <div className="flex items-center gap-1 text-tertiary mt-0.5 font-semibold text-xs">
                <span className="material-symbols-outlined text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                  verified
                </span>
                <span>Verified Campus Student</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-surface-container-low text-on-surface shrink-0">
            <span className="material-symbols-outlined text-base text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
              star
            </span>
            <span className="font-label-lg text-label-lg font-bold">{item.lenderRating}</span>
          </div>
        </div>

        {/* Condition Notes & What's Included */}
        <div className="flex flex-col gap-space-sm p-space-md rounded-2xl bg-surface-container-low border border-surface-container-high/40">
          <div className="flex items-center gap-2 text-on-surface">
            <span className="material-symbols-outlined text-primary">inventory_2</span>
            <h3 className="font-headline-sm text-headline-sm">Condition &amp; What's Included</h3>
          </div>
          <p className="font-body-md text-body-md text-on-surface-variant">
            {item.conditionNotes}
          </p>
          {item.whatsIncluded && item.whatsIncluded.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {item.whatsIncluded.map((feat, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-surface-container-lowest text-on-surface font-label-sm text-xs shadow-sm border border-surface-container-high/30"
                >
                  <span className="material-symbols-outlined text-xs text-tertiary">check_circle</span>
                  {feat}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Item Description Card */}
        {item.description && (
          <div className="flex flex-col gap-2 p-space-md rounded-2xl bg-surface-container-lowest shadow-sm border border-surface-container-high/40">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">description</span>
              <h3 className="font-headline-sm text-sm text-on-surface font-semibold">About This Item</h3>
            </div>
            <p className="text-body-md text-xs text-on-surface-variant leading-relaxed">
              {item.description}
            </p>
          </div>
        )}

        {/* Interactive Flexible Duration Selector */}
        <div className="flex flex-col gap-space-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-primary text-[20px]">calendar_month</span>
              <h3 className="font-headline-sm text-headline-sm text-on-surface">Select Rental Duration</h3>
            </div>
            <span className="text-xs text-primary font-semibold bg-primary-fixed/40 px-2.5 py-0.5 rounded-full flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
              <span>Any N Days Supported</span>
            </span>
          </div>

          {/* Popular Duration Presets */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {[
              { days: 1, label: '1 Day', badge: undefined },
              { days: 2, label: '2 Days', badge: 'Save ₹' + calculatePricing(2).discount },
              { days: 3, label: '3 Days', badge: '12% OFF' },
              { days: 5, label: '5 Days', badge: '15% OFF' },
              { days: 7, label: '1 Week', badge: '25% OFF' },
              { days: 14, label: '2 Weeks', badge: '30% OFF' },
            ].map((p) => {
              const isSelected = rentalDays === p.days;
              const pPrice = calculatePricing(p.days).fee;
              return (
                <button
                  key={p.days}
                  type="button"
                  onClick={() => setRentalDays(p.days)}
                  className={`flex flex-col items-center justify-center py-2 px-1.5 rounded-2xl shadow-sm transition-all active:scale-95 border relative ${
                    isSelected
                      ? 'bg-primary text-on-primary border-primary shadow-md scale-[1.02]'
                      : 'bg-surface-container-lowest text-on-surface border-surface-container-high/40 hover:bg-surface-container-low'
                  }`}
                >
                  {p.badge && (
                    <span
                      className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold mb-0.5 leading-none ${
                        isSelected
                          ? 'bg-white/20 text-white'
                          : 'bg-tertiary-fixed text-on-tertiary-fixed'
                      }`}
                    >
                      {p.badge}
                    </span>
                  )}
                  <span className="font-label-md text-xs font-semibold">{p.label}</span>
                  <span className="font-price-md text-xs mt-0.5 font-bold">
                    ₹{pPrice.toLocaleString('en-IN')}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Custom N-Days Direct Input & Stepper Card */}
          <div className="flex flex-col gap-3 p-3.5 rounded-2xl bg-surface-container-lowest border border-surface-container-high/40 shadow-sm mt-0.5">
            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <span className="font-label-md text-xs font-semibold text-on-surface flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-primary text-base">tune</span>
                  <span>Custom Duration: Type Any N Days</span>
                </span>
                <span className="text-[11px] text-on-surface-variant">
                  Rent for exactly 2 days, 4 days, 10 days, or any random duration (1–60 days)
                </span>
              </div>

              {/* Direct numeric input + Stepper */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setRentalDays((prev) => Math.max(1, prev - 1))}
                  disabled={rentalDays <= 1}
                  className="w-8 h-8 rounded-xl bg-surface-container-low hover:bg-surface-container disabled:opacity-40 text-on-surface flex items-center justify-center font-bold text-base transition-colors"
                  title="Decrease 1 day"
                >
                  -
                </button>

                <div className="flex items-center bg-primary-fixed/30 rounded-xl px-2 py-1 border border-primary/20">
                  <input
                    type="number"
                    min="1"
                    max="60"
                    value={rentalDays}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      if (!isNaN(val)) {
                        setRentalDays(Math.max(1, Math.min(60, val)));
                      }
                    }}
                    className="w-10 bg-transparent text-center font-headline-sm text-sm font-bold text-primary focus:outline-none"
                    aria-label="Rental days"
                  />
                  <span className="text-xs font-semibold text-primary ml-0.5">
                    {rentalDays === 1 ? 'day' : 'days'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setRentalDays((prev) => Math.min(60, prev + 1))}
                  disabled={rentalDays >= 60}
                  className="w-8 h-8 rounded-xl bg-surface-container-low hover:bg-surface-container disabled:opacity-40 text-on-surface flex items-center justify-center font-bold text-base transition-colors"
                  title="Increase 1 day"
                >
                  +
                </button>
              </div>
            </div>

            {/* Interactive Range Slider */}
            <div className="flex flex-col gap-1 pt-1">
              <input
                type="range"
                min="1"
                max="30"
                value={Math.min(30, rentalDays)}
                onChange={(e) => setRentalDays(Number(e.target.value))}
                className="w-full accent-primary h-2 bg-surface-container-high rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-on-surface-variant font-medium px-0.5">
                <span className={rentalDays === 1 ? 'text-primary font-bold' : ''}>1 Day</span>
                <span className={rentalDays === 2 ? 'text-primary font-bold' : ''}>2 Days (5% off)</span>
                <span className={rentalDays === 3 ? 'text-primary font-bold' : ''}>3 Days (12% off)</span>
                <span className={rentalDays === 7 ? 'text-primary font-bold' : ''}>7 Days (25% off)</span>
                <span className={rentalDays === 14 ? 'text-primary font-bold' : ''}>14 Days (30% off)</span>
                <span className={rentalDays === 30 ? 'text-primary font-bold' : ''}>30 Days (40% off)</span>
              </div>
            </div>

            {/* Dynamic Return Scheduled Due Date notice */}
            <div className="flex items-center gap-1.5 p-2 rounded-xl bg-surface-container-low text-xs text-on-surface">
              <span className="material-symbols-outlined text-base text-primary">schedule</span>
              <span>
                <strong>Scheduled Return:</strong> {getDueDateString(rentalDays)}
              </span>
            </div>
          </div>
        </div>

        {/* Automatic Price Breakdown Card */}
        <div className="flex flex-col gap-space-sm p-space-md rounded-2xl bg-surface-container-lowest shadow-sm border border-surface-container-high/40">
          <div className="flex items-center justify-between">
            <h3 className="font-headline-sm text-headline-sm text-on-surface">Price Breakdown</h3>
            {pricing.discount > 0 && (
              <span className="inline-flex items-center gap-1 font-label-sm text-xs font-semibold text-on-tertiary-fixed bg-tertiary-fixed px-2 py-0.5 rounded-full">
                <span className="material-symbols-outlined text-[13px]">savings</span>
                <span>Multi-Day Discount Applied</span>
              </span>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-body-md text-body-md text-on-surface-variant">
                Base Daily Rate (₹{item.dailyPrice} × {durationLabel})
              </span>
              <span className="font-price-md text-price-md text-on-surface font-semibold">
                ₹{pricing.baseTotal.toLocaleString('en-IN')}
              </span>
            </div>

            {pricing.discount > 0 && (
              <div className="flex items-center justify-between text-tertiary">
                <div className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px]">trending_down</span>
                  <span className="font-label-md text-xs font-semibold">
                    {pricing.discountBadge}
                  </span>
                </div>
                <span className="font-price-md text-price-md font-bold">
                  -₹{pricing.discount.toLocaleString('en-IN')}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between pt-1 border-t border-surface-container-high/40">
              <span className="font-body-md text-body-md text-on-surface font-semibold">
                Net Rental Fee ({durationLabel})
              </span>
              <span className="font-price-md text-price-md text-primary font-bold">
                ₹{pricing.fee.toLocaleString('en-IN')}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="font-body-md text-body-md text-on-surface-variant">
                  Refundable UPI Escrow Deposit
                </span>
                <span
                  className="material-symbols-outlined text-base text-tertiary"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  verified_user
                </span>
              </div>
              <span className="font-price-md text-price-md text-on-surface font-semibold">
                ₹{pricing.deposit.toLocaleString('en-IN')}
              </span>
            </div>

            <div className="h-px w-full bg-surface-container-high my-1"></div>

            <div className="flex items-center justify-between">
              <span className="font-headline-sm text-headline-sm text-on-surface font-bold">
                Total Payable via UPI
              </span>
              <span className="font-price-lg text-price-lg text-primary font-bold">
                ₹{pricing.totalPayable.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2 p-2.5 rounded-xl bg-tertiary-fixed/40 text-on-tertiary-fixed mt-1">
            <span className="material-symbols-outlined text-base shrink-0 mt-0.5">shield</span>
            <span className="font-label-sm text-xs">
              The ₹{pricing.deposit.toLocaleString('en-IN')} security deposit is 100% refunded instantly to your UPI upon return co-inspection.
            </span>
          </div>
        </div>

        {/* CampSwap Student Pass Banner */}
        <div className="flex items-center gap-space-sm p-space-md rounded-2xl bg-gradient-to-r from-primary to-secondary text-on-primary shadow-md">
          <div className="w-10 h-10 rounded-full bg-on-primary/20 flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-on-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
              workspace_premium
            </span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-label-lg text-label-lg font-bold">CampSwap Student Pass</span>
            <span className="font-body-md text-xs text-on-primary/90">
              ₹99 / 3-month Student Pass required to unlock unlimited peer rentals
            </span>
          </div>
        </div>
      </div>

      {/* Sticky Bottom CTA */}
      <div className="fixed bottom-0 inset-x-0 z-40 p-space-md bg-surface/90 backdrop-blur-xl shadow-[0_-4px_16px_rgba(19,27,46,0.06)] border-t border-surface-container-high/40 pb-safe">
        <div className="flex items-center justify-between gap-space-md max-w-2xl mx-auto">
          <div className="flex flex-col">
            <span className="font-label-sm text-label-sm text-on-surface-variant">Total Payable ({durationLabel})</span>
            <span className="font-price-lg text-price-lg text-on-surface font-bold">
              ₹{pricing.totalPayable.toLocaleString('en-IN')}
            </span>
          </div>
          <button
            type="button"
            onClick={handleRequestToRent}
            className="flex-1 h-12 rounded-xl bg-primary text-on-primary font-label-lg text-label-lg shadow-md flex items-center justify-center gap-2 transition-transform active:scale-95 hover:bg-primary-container"
          >
            <span>Request to Rent ({durationLabel})</span>
            <span className="material-symbols-outlined text-xl">arrow_forward</span>
          </button>
        </div>
      </div>

      {/* Booking Confirmation Toast */}
      {showToast && (
        <div className="fixed top-20 inset-x-4 z-50 max-w-md mx-auto flex items-center gap-3 p-space-md rounded-2xl bg-inverse-surface text-inverse-on-surface shadow-2xl animate-in slide-in-from-top-4 duration-200">
          <div className="w-9 h-9 rounded-full bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
              check_circle
            </span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-label-lg text-label-lg font-bold">Booking Request Sent!</span>
            <span className="font-body-md text-xs text-inverse-on-surface/80 truncate">
              {item.lenderName} will confirm pickup at {item.pickupPoint} shortly.
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
