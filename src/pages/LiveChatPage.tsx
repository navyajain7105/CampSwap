import React, { useState, useEffect } from 'react';
import { BookingRequest, ChatMessage, UserProfile } from '../types';
import { db } from '../lib/supabase';
import { HandoverOtpModal } from '../components/HandoverOtpModal';
import { CampusMapModal } from '../components/CampusMapModal';

interface LiveChatPageProps {
  booking: BookingRequest;
  allBookings?: BookingRequest[];
  onSelectBooking?: (booking: BookingRequest) => void;
  currentUser: UserProfile;
  onBack: () => void;
  onNavigateToReturn: (booking: BookingRequest) => void;
}

export const LiveChatPage: React.FC<LiveChatPageProps> = ({
  booking,
  allBookings = [],
  onSelectBooking,
  currentUser,
  onBack,
  onNavigateToReturn,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>(() => db.getChatMessages(booking));
  const [inputText, setInputText] = useState('');
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [showMapModal, setShowMapModal] = useState(false);
  const [handoverDone, setHandoverDone] = useState(false);

  // Sync messages whenever booking changes
  useEffect(() => {
    setMessages(db.getChatMessages(booking));
    setHandoverDone(false);
  }, [booking.id]);

  const handleSend = (text?: string) => {
    const content = (text || inputText).trim();
    if (!content) return;

    const newMsg: ChatMessage = {
      id: 'msg_' + Date.now(),
      senderId: currentUser.id,
      senderName: currentUser.fullName,
      senderRole: 'renter',
      content,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => {
      const updated = [...prev, newMsg];
      db.saveAllChatMessages(booking.id, updated);
      return updated;
    });
    setInputText('');

    // Simulate lender friendly reply contextual to item and message
    setTimeout(() => {
      let replyContent = `Got it! I am carrying the ${booking.itemTitle} right now. See you by ${booking.pickupLocation}!`;
      const lower = content.toLowerCase();
      if (lower.includes('gate') || lower.includes('here') || lower.includes('reach') || lower.includes('arrived')) {
        replyContent = `Awesome! I'm stepping down from my room now. See you at ${booking.pickupLocation}!`;
      } else if (lower.includes('late') || lower.includes('wait') || lower.includes('min')) {
        replyContent = `No worries at all! Take your time, I am around ${booking.pickupLocation}.`;
      } else if (lower.includes('receipt') || lower.includes('deposit')) {
        replyContent = `Confirmed! The ₹${booking.depositPrice.toLocaleString('en-IN')} deposit is held in CampSwap escrow.`;
      } else if (lower.includes('inspect') || lower.includes('check')) {
        replyContent = `Take your time testing the ${booking.itemTitle} before sharing the OTP!`;
      }

      const lenderReply: ChatMessage = {
        id: 'msg_rep_' + Date.now(),
        senderId: booking.lenderId,
        senderName: booking.lenderName,
        senderRole: 'lender',
        content: replyContent,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => {
        const updated = [...prev, lenderReply];
        db.saveAllChatMessages(booking.id, updated);
        return updated;
      });
    }, 1200);
  };

  return (
    <div className="flex flex-col w-full max-w-2xl mx-auto px-space-md pt-20 pb-28 min-h-screen">
      <div className="flex flex-col w-full gap-4">
        {/* Active Rental Product Switcher */}
        {allBookings && allBookings.length > 1 && (
          <div className="flex flex-col gap-2 bg-surface-container-lowest p-3 rounded-2xl shadow-sm border border-surface-container-high/40">
            <div className="flex items-center justify-between">
              <span className="font-label-md text-xs text-on-surface-variant font-semibold flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px] text-primary">swap_horiz</span>
                <span>Select Rented Product Chat ({allBookings.length})</span>
              </span>
              <span className="text-[11px] text-primary font-medium">Tap to switch item</span>
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              {allBookings.map((b) => {
                const isSelected = b.id === booking.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => onSelectBooking?.(b)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold shrink-0 transition-all ${
                      isSelected
                        ? 'bg-primary text-on-primary shadow-sm ring-2 ring-primary/30 scale-[1.02]'
                        : 'bg-surface-container-low text-on-surface hover:bg-surface-container border border-surface-container-high/40'
                    }`}
                  >
                    <img
                      src={b.itemPhoto}
                      alt={b.itemTitle}
                      className="w-5 h-5 rounded-md object-cover shrink-0"
                    />
                    <span className="truncate max-w-[130px]">{b.itemTitle}</span>
                    {isSelected && (
                      <span className="w-1.5 h-1.5 rounded-full bg-on-primary animate-pulse ml-0.5"></span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Item Rental Context Banner */}
        <section className="w-full bg-surface-container-lowest rounded-2xl shadow-sm p-space-md flex flex-col gap-3 border border-surface-container-high/40">
          <div className="flex items-center gap-3">
            <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-surface-container shrink-0">
              <img
                src={booking.itemPhoto}
                alt={booking.itemTitle}
                className="w-full h-full object-cover"
              />
              <span className="absolute bottom-1 right-1 bg-surface-container-lowest/90 px-1 py-0.5 rounded text-[9px] font-label-sm text-on-surface font-semibold">
                {booking.duration}
              </span>
            </div>
            <div className="flex flex-col min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1">
                <h2 className="font-headline-sm text-headline-sm text-on-surface truncate font-semibold">
                  {booking.itemTitle}
                </h2>
                <span className="font-price-md text-price-md text-primary shrink-0 font-bold">
                  ₹{booking.rentalFee}
                  <span className="font-body-md text-xs text-on-surface-variant font-normal">/day</span>
                </span>
              </div>
              <p className="font-label-sm text-xs text-on-surface-variant truncate">
                Lender: {booking.lenderName} • {booking.lenderHostel}
              </p>
              <div className="flex items-center gap-2 mt-1">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant font-label-sm text-[11px] font-semibold">
                  <span className="material-symbols-outlined text-[13px] text-tertiary">lock</span>
                  Deposit Held: ₹{booking.depositPrice.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1 gap-2">
            <button
              onClick={() => onNavigateToReturn(booking)}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-primary text-on-primary font-label-md text-xs font-semibold shadow-sm hover:bg-primary-container transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]">assignment_return</span>
              <span>Initiate Return &amp; UPI Refund</span>
            </button>
          </div>
        </section>

        {/* Hostel Meetup Coordination Widget */}
        <section className="w-full bg-surface-container-lowest rounded-2xl shadow-sm p-space-md flex flex-col gap-3.5 border border-surface-container-high/40">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-secondary-container/20 flex items-center justify-center text-secondary">
                <span className="material-symbols-outlined text-[18px]">handshake</span>
              </div>
              <span className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                Campus Meetup
              </span>
            </div>
            <span className="inline-flex items-center gap-1 font-label-sm text-xs text-tertiary font-semibold bg-tertiary-container/10 px-2 py-0.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-tertiary animate-pulse"></span>
              Scheduled
            </span>
          </div>

          {/* Location & Time details */}
          <div className="grid grid-cols-1 gap-2 bg-surface-container-low/70 rounded-xl p-3 border border-surface-container-high/30">
            <div className="flex items-start gap-2.5">
              <span className="material-symbols-outlined text-[18px] text-primary mt-0.5">location_on</span>
              <div className="flex flex-col min-w-0 flex-1">
                <span className="font-label-md text-sm text-on-surface font-semibold truncate">
                  {booking.pickupLocation}
                </span>
                <button
                  type="button"
                  onClick={() => setShowMapModal(true)}
                  className="flex items-center gap-1 font-label-sm text-xs text-secondary hover:underline text-left mt-0.5 font-semibold"
                >
                  <span>Tap to navigate on campus map</span>
                  <span className="material-symbols-outlined text-[12px]">open_in_new</span>
                </button>
              </div>
            </div>
            <div className="flex items-center gap-2.5 pt-1.5 border-t border-surface-container-high/40">
              <span className="material-symbols-outlined text-[18px] text-primary">schedule</span>
              <span className="font-label-md text-xs text-on-surface">
                {booking.pickupTime} <strong className="text-primary font-semibold">(Meetup Window Active)</strong>
              </span>
            </div>
          </div>

          {/* 3-step Handover Progress Tracker */}
          <div className="flex flex-col gap-1.5 pt-1">
            <div className="flex items-center justify-between text-center gap-1">
              <div className="flex-1 flex flex-col items-center">
                <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center text-on-primary">
                  <span className="material-symbols-outlined text-[14px]">check</span>
                </div>
                <span className="font-label-sm text-[11px] text-on-surface font-semibold mt-1">Requested</span>
              </div>
              <div className="h-0.5 flex-1 bg-primary -mt-4"></div>
              <div className="flex-1 flex flex-col items-center">
                <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center text-on-primary ring-4 ring-primary-fixed">
                  <span className="material-symbols-outlined text-[14px]">pin_drop</span>
                </div>
                <span className="font-label-sm text-[11px] text-primary font-bold mt-1">At Hostel</span>
              </div>
              <div className="h-0.5 flex-1 bg-primary -mt-4"></div>
              <div className="flex-1 flex flex-col items-center">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center ${handoverDone ? 'bg-primary text-white' : 'bg-surface-container-highest text-on-surface-variant'}`}>
                  <span className="material-symbols-outlined text-[14px]">key</span>
                </div>
                <span className="font-label-sm text-[11px] text-on-surface-variant mt-1">Handover OTP</span>
              </div>
            </div>
          </div>

          {handoverDone && (
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-tertiary-fixed/40 border border-tertiary/30 text-xs">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-tertiary text-base" style={{ fontVariationSettings: "'FILL' 1" }}>
                  check_circle
                </span>
                <span className="font-semibold text-on-tertiary-fixed">
                  Gate Co-Inspection Media Verified
                </span>
              </div>
              <span className="text-[10px] text-primary font-bold">Smart Vault Secured</span>
            </div>
          )}

          {/* OTP Trigger */}
          <button
            type="button"
            onClick={() => setShowOtpModal(true)}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-primary text-on-primary font-label-lg text-sm font-semibold shadow-sm active:scale-[0.99] hover:bg-primary-container transition-all"
          >
            <span className="material-symbols-outlined text-[18px]">vpn_key</span>
            <span>{handoverDone ? `View Handover OTP (Verified: ${booking.handoverOtp})` : `Show Handover OTP (${booking.handoverOtp})`}</span>
          </button>
        </section>

        {/* Live Chat Thread */}
        <section className="w-full bg-surface-container-lowest rounded-2xl shadow-sm p-4 flex flex-col gap-3 border border-surface-container-high/40">
          <div className="flex items-center justify-between border-b border-surface-container-high/40 pb-2">
            <span className="font-label-md text-sm text-on-surface font-semibold">Campus Live Chat</span>
            <span className="font-label-sm text-[11px] text-tertiary flex items-center gap-1 font-semibold">
              <span className="w-2 h-2 rounded-full bg-tertiary"></span>
              Encrypted Peer Line
            </span>
          </div>

          <div className="flex flex-col gap-2.5 max-h-80 overflow-y-auto pr-1">
            {messages.map((msg) => {
              if (msg.senderRole === 'system') {
                return (
                  <div key={msg.id} className="flex flex-col items-center justify-center my-1.5 w-full">
                    <div className="bg-surface-container-low px-3.5 py-2.5 rounded-2xl text-xs text-on-surface-variant max-w-md w-full border border-surface-container-high/40 flex flex-col gap-2">
                      <div className="flex items-center gap-1.5 font-semibold text-primary">
                        <span className="material-symbols-outlined text-sm shrink-0">verified</span>
                        <span>{msg.content}</span>
                      </div>

                      {/* Attached Handover Photos */}
                      {msg.mediaPhotos && msg.mediaPhotos.length > 0 && (
                        <div className="flex flex-col gap-1 w-full pt-1.5 border-t border-surface-container-high/40">
                          <span className="text-[10px] text-on-surface-variant font-bold uppercase tracking-wider">
                            📸 Gate Inspection Proofs ({msg.mediaPhotos.length} Photos)
                          </span>
                          <div className="grid grid-cols-2 gap-1.5 w-full">
                            {msg.mediaPhotos.map((src, pIdx) => (
                              <a
                                key={pIdx}
                                href={src}
                                target="_blank"
                                rel="noreferrer"
                                className="relative rounded-xl overflow-hidden aspect-[4/3] border border-surface-container-high block group bg-surface-container"
                              >
                                <img
                                  src={src}
                                  alt={`Handover proof ${pIdx + 1}`}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                />
                                <div className="absolute bottom-1 right-1 bg-black/70 text-white text-[9px] px-1.5 py-0.5 rounded backdrop-blur-sm flex items-center gap-0.5 font-semibold">
                                  <span className="material-symbols-outlined text-[10px]">photo_camera</span>
                                  <span>Proof #{pIdx + 1}</span>
                                </div>
                              </a>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Attached Handover Video */}
                      {msg.mediaVideo && (
                        <div className="flex flex-col gap-1 w-full pt-1.5 border-t border-surface-container-high/40">
                          <span className="text-[10px] text-on-surface-variant font-bold uppercase tracking-wider flex items-center gap-1">
                            <span className="material-symbols-outlined text-[13px] text-primary">videocam</span>
                            <span>Gate Walkaround Video Inspection</span>
                          </span>
                          <div className="rounded-xl overflow-hidden border border-surface-container-high bg-black/10 aspect-video w-full flex items-center justify-center relative">
                            <video
                              src={msg.mediaVideo}
                              controls
                              className="w-full h-full object-cover rounded-xl"
                              preload="metadata"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              }

              const isMe = msg.senderRole === 'renter';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col max-w-[85%] ${
                    isMe ? 'self-end items-end' : 'self-start items-start'
                  }`}
                >
                  <span className="text-[10px] text-on-surface-variant px-1 mb-0.5">
                    {msg.senderName} • {msg.timestamp}
                  </span>
                  <div
                    className={`rounded-2xl px-3.5 py-2.5 text-sm ${
                      isMe
                        ? 'bg-primary text-on-primary rounded-tr-sm shadow-sm'
                        : 'bg-surface-container-low text-on-surface rounded-tl-sm border border-surface-container-high/40'
                    }`}
                  >
                    {msg.content}
                    {msg.mediaPhotos && msg.mediaPhotos.length > 0 && (
                      <div className="grid grid-cols-2 gap-1.5 mt-2">
                        {msg.mediaPhotos.map((src, pIdx) => (
                          <img
                            key={pIdx}
                            src={src}
                            alt="Attachment"
                            className="rounded-lg object-cover w-full h-24 border border-white/20"
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick Reply Chips */}
          <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar pt-1">
            {[
              "I'm at the gate",
              'Carrying the deposit receipt',
              'Running 5 mins late',
              'Ready for inspection',
            ].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => handleSend(chip)}
                className="shrink-0 px-2.5 py-1 rounded-full bg-surface-container-low hover:bg-surface-container text-xs text-on-surface-variant font-medium transition-colors border border-surface-container-high/30"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Chat Input Bar */}
          <div className="flex items-center gap-2 pt-1">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Message your campus peer..."
              className="flex-1 h-11 px-3.5 rounded-xl bg-surface-container-low text-on-surface placeholder:text-on-surface-variant/60 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
            <button
              type="button"
              onClick={() => handleSend()}
              className="w-11 h-11 rounded-xl bg-primary text-on-primary flex items-center justify-center shadow-sm hover:bg-primary-container active:scale-95 transition-transform shrink-0"
            >
              <span className="material-symbols-outlined text-[20px]">send</span>
            </button>
          </div>
        </section>
      </div>

      {/* Handover OTP Modal */}
      <HandoverOtpModal
        isOpen={showOtpModal}
        otp={booking.handoverOtp}
        depositPrice={booking.depositPrice}
        onClose={() => setShowOtpModal(false)}
        onConfirmHandover={(media) => {
          setHandoverDone(true);
          const hasMedia = media && (media.photos.length > 0 || media.video);
          const confirmMsg: ChatMessage = {
            id: 'msg_cfm_' + Date.now(),
            senderId: 'system',
            senderName: 'CampSwap Bot',
            senderRole: 'system',
            content: `Handover verified with OTP ${booking.handoverOtp}! ${hasMedia ? `Co-inspection proof logged (${media!.photos.length} photos${media!.video ? ', 1 video' : ''}).` : ''} Rental is active until ${booking.dueDate}.`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            mediaPhotos: media?.photos,
            mediaVideo: media?.video,
          };
          setMessages((prev) => {
            const updated = [...prev, confirmMsg];
            db.saveAllChatMessages(booking.id, updated);
            return updated;
          });
        }}
      />

      {/* Campus Map Navigator Modal */}
      <CampusMapModal
        isOpen={showMapModal}
        locationName={booking.pickupLocation}
        onClose={() => setShowMapModal(false)}
      />
    </div>
  );
};
