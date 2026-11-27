import React, { useState } from 'react';
import { BookingRequest, RentalItem, UserProfile } from '../types';
import { db } from '../lib/supabase';

interface MyRentalsPageProps {
  currentUser: UserProfile;
  bookings: BookingRequest[];
  userListings: RentalItem[];
  onOpenChat: (booking: BookingRequest) => void;
  onInitiateReturn: (booking: BookingRequest) => void;
  onRenewSubscription: () => void;
  onNavigate: (screen: string) => void;
}

export const MyRentalsPage: React.FC<MyRentalsPageProps> = ({
  currentUser,
  bookings,
  userListings,
  onOpenChat,
  onInitiateReturn,
  onRenewSubscription,
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<'rentals' | 'listings' | 'subscription'>('rentals');
  const [listings, setListings] = useState<RentalItem[]>(userListings);

  const handleToggle = async (item: RentalItem) => {
    const nextState = !item.isAvailable;
    await db.toggleItemAvailability(item.id, nextState);
    setListings((prev) =>
      prev.map((it) => (it.id === item.id ? { ...it, isAvailable: nextState } : it))
    );
  };

  return (
    <div className="flex flex-col w-full max-w-2xl mx-auto px-space-md pt-20 pb-28 min-h-screen">
      <div className="flex flex-col w-full gap-4">
        {/* Top Profile Summary */}
        <section className="relative overflow-hidden rounded-2xl bg-surface-container-lowest p-4 shadow-sm border border-surface-container-high/40">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-tertiary/5"></div>
          <div className="relative flex items-center gap-3.5">
            <div className="relative shrink-0">
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.fullName}
                className="h-16 w-16 rounded-2xl object-cover shadow-sm ring-2 ring-primary/20"
              />
              <span
                className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-tertiary text-on-tertiary shadow-sm"
                title="Verified Campus Student"
              >
                <span className="material-symbols-outlined text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                  verified
                </span>
              </span>
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <h2 className="truncate font-headline-sm text-headline-sm text-on-surface">
                  {currentUser.fullName}
                </h2>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-tertiary-fixed px-2.5 py-0.5 font-label-sm text-xs font-semibold text-on-tertiary-fixed">
                  <span className="material-symbols-outlined text-[13px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                    verified_user
                  </span>
                  Verified Student
                </span>
              </div>
              <p className="flex items-center gap-1 text-body-md text-on-surface-variant text-sm">
                <span className="material-symbols-outlined text-[16px] text-primary">location_on</span>
                <span className="truncate">{currentUser.university} • {currentUser.hostel}</span>
              </p>
            </div>
          </div>

          {/* Quick Stats Strip */}
          <div className="relative mt-4 grid grid-cols-3 gap-2">
            <div className="flex flex-col rounded-xl bg-surface-container-low px-3 py-2 border border-surface-container-high/30">
              <span className="font-label-sm text-xs text-on-surface-variant">Active Rentals</span>
              <span className="font-price-md text-price-md text-on-surface font-bold">
                {bookings.length} Items
              </span>
            </div>
            <div className="flex flex-col rounded-xl bg-surface-container-low px-3 py-2 border border-surface-container-high/30">
              <span className="font-label-sm text-xs text-on-surface-variant">My Listings</span>
              <span className="font-price-md text-price-md text-on-surface font-bold">
                {listings.length} Live
              </span>
            </div>
            <div className="flex flex-col rounded-xl bg-surface-container-low px-3 py-2 border border-surface-container-high/30">
              <span className="font-label-sm text-xs text-on-surface-variant">Trust Score</span>
              <span className="flex items-center gap-1 font-price-md text-price-md text-tertiary font-bold">
                {currentUser.trustScore}
                <span className="material-symbols-outlined text-[15px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                  star
                </span>
              </span>
            </div>
          </div>
        </section>

        {/* 3-Tab Switcher */}
        <div aria-label="Dashboard sections" className="rounded-2xl bg-surface-container-low p-1.5 border border-surface-container-high/30" role="tablist">
          <div className="grid grid-cols-3 gap-1">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'rentals'}
              onClick={() => setActiveTab('rentals')}
              className={`flex items-center justify-center rounded-xl px-2 py-2.5 text-center font-label-md text-xs sm:text-sm font-semibold transition-all ${
                activeTab === 'rentals'
                  ? 'bg-surface-container-lowest text-primary shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              My Active Rentals
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'listings'}
              onClick={() => setActiveTab('listings')}
              className={`flex items-center justify-center rounded-xl px-2 py-2.5 text-center font-label-md text-xs sm:text-sm font-semibold transition-all ${
                activeTab === 'listings'
                  ? 'bg-surface-container-lowest text-primary shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              My Listed Items
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'subscription'}
              onClick={() => setActiveTab('subscription')}
              className={`flex items-center justify-center rounded-xl px-2 py-2.5 text-center font-label-md text-xs sm:text-sm font-semibold transition-all ${
                activeTab === 'subscription'
                  ? 'bg-surface-container-lowest text-primary shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Subscription
            </button>
          </div>
        </div>

        {/* TAB 1: My Active Rentals */}
        {activeTab === 'rentals' && (
          <section className="flex flex-col gap-3">
            {bookings.length > 0 ? (
              bookings.map((booking) => (
                <article
                  key={booking.id}
                  className="flex flex-col gap-3 rounded-2xl bg-surface-container-lowest p-3.5 shadow-sm border border-surface-container-high/40"
                >
                  <div className="flex gap-3">
                    <img
                      src={booking.itemPhoto}
                      alt={booking.itemTitle}
                      className="h-24 w-24 shrink-0 rounded-xl object-cover bg-surface-container-low"
                    />
                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div>
                        <h3 className="line-clamp-2 font-headline-sm text-headline-sm text-on-surface font-semibold">
                          {booking.itemTitle}
                        </h3>
                        <p className="mt-0.5 text-body-md text-on-surface-variant text-xs">
                          From <span className="font-medium text-on-surface">{booking.lenderName}</span> • {booking.lenderHostel}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 text-label-md font-label-md text-secondary text-xs">
                        <span className="material-symbols-outlined text-[16px]">schedule</span>
                        <span>Due: {booking.dueDate}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 rounded-xl bg-tertiary-fixed/40 px-3 py-2">
                    <div className="flex items-center gap-1.5 text-label-md font-label-md text-on-tertiary-fixed text-xs font-semibold">
                      <span className="h-2 w-2 rounded-full bg-tertiary animate-pulse"></span>
                      <span>Active • ₹{booking.depositPrice.toLocaleString('en-IN')} Deposit Held</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenChat(booking)}
                        className="rounded-lg bg-surface-container-lowest px-2.5 py-1 font-label-sm text-xs font-semibold text-primary shadow-sm active:scale-95 transition-transform"
                      >
                        Chat
                      </button>
                      <button
                        type="button"
                        onClick={() => onInitiateReturn(booking)}
                        className="rounded-lg bg-primary px-2.5 py-1 font-label-sm text-xs font-semibold text-on-primary shadow-sm active:scale-95 transition-transform"
                      >
                        Return
                      </button>
                    </div>
                  </div>
                </article>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center p-8 bg-surface-container-lowest rounded-2xl text-center">
                <span className="material-symbols-outlined text-4xl text-on-surface-variant mb-2">
                  shopping_bag
                </span>
                <p className="font-label-lg text-on-surface">No active rentals yet</p>
                <p className="text-xs text-on-surface-variant mt-1">Browse campus gear from seniors</p>
                <button
                  onClick={() => onNavigate('home')}
                  className="mt-3 px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-semibold"
                >
                  Explore Marketplace
                </button>
              </div>
            )}

            {/* Campus Tip */}
            <div className="flex items-center gap-3 rounded-2xl bg-surface-container-low px-4 py-3 border border-surface-container-high/30">
              <span className="material-symbols-outlined text-[22px] text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
                tips_and_updates
              </span>
              <p className="text-body-md text-xs text-on-surface-variant leading-relaxed">
                Return items on time at the hostel gate to get your deposit refunded instantly via UPI.
              </p>
            </div>
          </section>
        )}

        {/* TAB 2: My Listed Items */}
        {activeTab === 'listings' && (
          <section className="flex flex-col gap-3">
            {listings.map((item) => (
              <article
                key={item.id}
                className="flex items-center gap-3 rounded-2xl bg-surface-container-lowest p-3.5 shadow-sm border border-surface-container-high/40"
              >
                <img
                  src={item.photoUrl}
                  alt={item.title}
                  className="h-20 w-20 shrink-0 rounded-xl object-cover bg-surface-container-low"
                />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <h3 className="truncate font-headline-sm text-headline-sm text-on-surface font-semibold">
                    {item.title}
                  </h3>
                  <p className="font-price-md text-price-md text-primary font-bold">
                    ₹{item.dailyPrice}
                    <span className="font-body-md text-xs text-on-surface-variant font-normal">/day</span>
                  </p>
                  <span
                    className={`inline-flex w-fit items-center gap-1 rounded-full px-2 py-0.5 font-label-sm text-[11px] font-semibold ${
                      item.isAvailable
                        ? 'bg-tertiary-fixed/60 text-on-tertiary-fixed'
                        : 'bg-surface-container-high text-on-surface-variant'
                    }`}
                  >
                    {item.isAvailable ? 'Available for rent' : 'Paused / Rented'}
                  </span>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={item.isAvailable}
                  onClick={() => handleToggle(item)}
                  className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full p-1 transition-colors duration-200 ${
                    item.isAvailable ? 'bg-primary' : 'bg-surface-container-high'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                      item.isAvailable ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  ></span>
                </button>
              </article>
            ))}

            <button
              onClick={() => onNavigate('list-item')}
              className="w-full py-3 rounded-2xl border-2 border-dashed border-primary/30 text-primary font-semibold text-sm flex items-center justify-center gap-2 hover:bg-primary-fixed/20 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">add_circle</span>
              <span>List Another Item</span>
            </button>
          </section>
        )}

        {/* TAB 3: Subscription Status */}
        {activeTab === 'subscription' && (
          <section className="flex flex-col gap-3">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-tertiary p-5 text-on-primary shadow-md">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-on-primary/15 px-2.5 py-0.5 font-label-sm text-xs font-semibold text-on-primary">
                    <span className="material-symbols-outlined text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                      workspace_premium
                    </span>
                    Active Pass
                  </span>
                  <h3 className="mt-2 font-headline-lg text-headline-lg text-on-primary font-bold">
                    ₹99 / 3-Month Student Pass
                  </h3>
                </div>
              </div>
              <p className="mt-2 flex items-center gap-1.5 text-body-md text-xs text-on-primary/90">
                <span className="material-symbols-outlined text-[18px]">event_available</span>
                <span>Active until {currentUser.passExpiryDate || 'Dec 2025'}</span>
              </p>
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-on-primary/15 px-3 py-2.5">
                <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                  all_inclusive
                </span>
                <span className="font-label-lg text-label-lg text-on-primary font-semibold">
                  Unlimited Peer Rentals Unlocked
                </span>
              </div>
              <button
                type="button"
                onClick={onRenewSubscription}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-surface-container-lowest py-3 font-label-lg text-label-lg text-primary shadow-sm transition-transform active:scale-[0.98] font-bold"
              >
                <span>Renew / Extend Pass via Razorpay</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </button>
            </div>

            {/* Pass Perks */}
            <div className="flex flex-col gap-2.5 rounded-2xl bg-surface-container-lowest p-4 shadow-sm border border-surface-container-high/40">
              <h4 className="font-label-lg text-label-lg text-on-surface font-semibold">
                Included with your Campus Pass
              </h4>
              <div className="flex items-center gap-2.5 text-body-md text-xs text-on-surface-variant">
                <span className="material-symbols-outlined text-[18px] text-tertiary" style={{ fontVariationSettings: "'FILL' 1" }}>
                  check_circle
                </span>
                <span>₹0 platform &amp; convenience fees on all rentals</span>
              </div>
              <div className="flex items-center gap-2.5 text-body-md text-xs text-on-surface-variant">
                <span className="material-symbols-outlined text-[18px] text-tertiary" style={{ fontVariationSettings: "'FILL' 1" }}>
                  check_circle
                </span>
                <span>Priority hostel-to-hostel handoff &amp; automated UPI escrow</span>
              </div>
              <div className="flex items-center gap-2.5 text-body-md text-xs text-on-surface-variant">
                <span className="material-symbols-outlined text-[18px] text-tertiary" style={{ fontVariationSettings: "'FILL' 1" }}>
                  check_circle
                </span>
                <span>Access to campus mediator dispute guarantee</span>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
