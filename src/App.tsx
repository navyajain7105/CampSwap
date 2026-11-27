import React, { useState, useEffect } from 'react';
import { RentalItem, BookingRequest, UserProfile, DisputeClaim } from './types';
import { db } from './lib/supabase';
import { INITIAL_DISPUTE } from './data/mockData';
import { useRazorpay } from './hooks/useRazorpay';
import { Navbar } from './components/Navbar';
import { BottomNav } from './components/BottomNav';
import { PaymentModal } from './components/PaymentModal';

import { HomePage } from './pages/HomePage';
import { AuthPage } from './pages/AuthPage';
import { ItemDetailPage } from './pages/ItemDetailPage';
import { ListItemPage } from './pages/ListItemPage';
import { MyRentalsPage } from './pages/MyRentalsPage';
import { LiveChatPage } from './pages/LiveChatPage';
import { ReturnRefundPage } from './pages/ReturnRefundPage';
import { SettlementReceiptPage } from './pages/SettlementReceiptPage';
import { DisputeClaimPage } from './pages/DisputeClaimPage';
import { MediatorDashboardPage } from './pages/MediatorDashboardPage';

export type ScreenType =
  | 'home'
  | 'auth'
  | 'item-detail'
  | 'list-item'
  | 'rentals'
  | 'chat'
  | 'return-refund'
  | 'settlement-receipt'
  | 'dispute'
  | 'mediator';

export function App() {
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('home');
  const [user, setUser] = useState<UserProfile>(db.getUser());
  const [items, setItems] = useState<RentalItem[]>([]);
  const [selectedItem, setSelectedItem] = useState<RentalItem | null>(null);
  const [bookings, setBookings] = useState<BookingRequest[]>([]);
  const [activeBooking, setActiveBooking] = useState<BookingRequest | null>(null);
  const [disputes, setDisputes] = useState<DisputeClaim[]>([INITIAL_DISPUTE]);
  const [lastRefundAmount, setLastRefundAmount] = useState<number>(1500);

  const {
    showSimulatedModal,
    activePayment,
    startPayment,
    completeSimulatedPayment,
    cancelSimulatedPayment,
  } = useRazorpay();

  // Load items and bookings on mount
  useEffect(() => {
    async function loadData() {
      const loadedItems = await db.getItems();
      const loadedBookings = await db.getBookings();
      setItems(loadedItems);
      setBookings(loadedBookings);
      if (loadedItems.length > 0 && !selectedItem) {
        setSelectedItem(loadedItems[0]);
      }
      if (loadedBookings.length > 0 && !activeBooking) {
        setActiveBooking(loadedBookings[0]);
      }
    }
    loadData();
  }, []);

  const handleSelectItem = (item: RentalItem) => {
    setSelectedItem(item);
    setCurrentScreen('item-detail');
  };

  const handleBookingCreated = (newBooking: BookingRequest) => {
    setBookings((prev) => [newBooking, ...prev]);
    setActiveBooking(newBooking);
  };

  const handleItemPublished = (newItem: RentalItem) => {
    setItems((prev) => [newItem, ...prev]);
  };

  const handleTriggerPayment = (
    amount: number,
    title: string,
    description: string,
    onPaid: () => void
  ) => {
    startPayment({
      amount,
      title,
      description,
      onSuccess: () => {
        onPaid();
      },
      onFailure: (err) => {
        console.warn('Payment failed or cancelled:', err);
      },
    });
  };

  const handleRenewStudentPass = () => {
    startPayment({
      amount: 99,
      title: 'CampSwap 3-Month Student Pass',
      description: 'Zero platform fees on all hostel rentals for 90 days',
      onSuccess: () => {
        const updated = db.updateUser({
          hasActivePass: true,
          passExpiryDate: 'May 2026',
        });
        setUser(updated);
        alert('Student Pass renewed successfully! Unlimited peer rentals active.');
      },
    });
  };

  // Determine navbar title & back button behavior
  const getNavbarConfig = () => {
    switch (currentScreen) {
      case 'item-detail':
        return { title: 'Item Detail & Booking', showBack: true };
      case 'list-item':
        return { title: 'List An Item Form', showBack: true };
      case 'rentals':
        return { title: 'My Rentals Dashboard', showBack: false };
      case 'chat':
        return { title: 'Live Meetup Coordination', showBack: true };
      case 'return-refund':
        return { title: 'Return & Co-Inspection', showBack: true };
      case 'settlement-receipt':
        return { title: 'Instant UPI Settlement', showBack: false };
      case 'dispute':
        return { title: 'Dispute & Damage Claim', showBack: true };
      case 'mediator':
        return { title: 'Hostel Council Mediator Desk', showBack: true };
      case 'auth':
        return { title: 'Campus Verification Gate', showBack: true };
      default:
        return { title: 'CampSwap', showBack: false };
    }
  };

  const navConfig = getNavbarConfig();

  // Filter listings belonging to current user
  const userListings = items.filter((it) => it.lenderId === user.id || it.lenderName === user.fullName);

  return (
    <div className="min-h-screen bg-surface flex flex-col antialiased selection:bg-primary-fixed selection:text-on-primary-fixed">
      {/* Top Navbar */}
      <Navbar
        user={user}
        currentScreen={currentScreen}
        onNavigate={(screen) => setCurrentScreen(screen as ScreenType)}
        title={navConfig.title}
        showBack={navConfig.showBack}
      />

      {/* Screen Router */}
      <main className="flex-1 w-full flex flex-col">
        {currentScreen === 'home' && (
          <HomePage
            items={items}
            onSelectItem={handleSelectItem}
            onNavigate={(screen) => setCurrentScreen(screen as ScreenType)}
          />
        )}

        {currentScreen === 'auth' && (
          <AuthPage
            user={user}
            onLoginSuccess={(updatedUser) => setUser(updatedUser)}
            onNavigate={(screen) => setCurrentScreen(screen as ScreenType)}
          />
        )}

        {currentScreen === 'item-detail' && selectedItem && (
          <ItemDetailPage
            item={selectedItem}
            currentUser={user}
            onBack={() => setCurrentScreen('home')}
            onRequestBooking={handleBookingCreated}
            onNavigate={(screen) => setCurrentScreen(screen as ScreenType)}
            onTriggerPayment={handleTriggerPayment}
          />
        )}

        {currentScreen === 'list-item' && (
          <ListItemPage
            currentUser={user}
            onItemPublished={handleItemPublished}
            onNavigate={(screen) => setCurrentScreen(screen as ScreenType)}
          />
        )}

        {currentScreen === 'rentals' && (
          <MyRentalsPage
            currentUser={user}
            bookings={bookings}
            userListings={userListings}
            onOpenChat={(booking) => {
              setActiveBooking(booking);
              setCurrentScreen('chat');
            }}
            onInitiateReturn={(booking) => {
              setActiveBooking(booking);
              setCurrentScreen('return-refund');
            }}
            onRenewSubscription={handleRenewStudentPass}
            onNavigate={(screen) => setCurrentScreen(screen as ScreenType)}
          />
        )}

        {currentScreen === 'chat' && (
          (activeBooking || bookings[0]) ? (
            <LiveChatPage
              key={(activeBooking || bookings[0]).id}
              booking={activeBooking || bookings[0]}
              allBookings={bookings}
              onSelectBooking={(b) => setActiveBooking(b)}
              currentUser={user}
              onBack={() => setCurrentScreen('rentals')}
              onNavigateToReturn={(booking) => {
                setActiveBooking(booking);
                setCurrentScreen('return-refund');
              }}
            />
          ) : (
            <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center">
              <span className="material-symbols-outlined text-5xl text-on-surface-variant mb-3">chat</span>
              <h2 className="text-lg font-semibold text-on-surface">No Active Rental Chats</h2>
              <p className="text-sm text-on-surface-variant mt-1 max-w-xs">
                When you rent an item, your dedicated live chat and handover OTP will appear here.
              </p>
              <button
                onClick={() => setCurrentScreen('home')}
                className="mt-4 px-4 py-2 bg-primary text-on-primary rounded-xl text-sm font-semibold"
              >
                Browse Marketplace
              </button>
            </div>
          )
        )}

        {currentScreen === 'return-refund' && activeBooking && (
          <ReturnRefundPage
            booking={activeBooking}
            onConfirmRefund={() => {
              setLastRefundAmount(activeBooking.depositPrice);
              setCurrentScreen('settlement-receipt');
            }}
            onOpenDispute={() => setCurrentScreen('dispute')}
            onBack={() => setCurrentScreen('rentals')}
          />
        )}

        {currentScreen === 'settlement-receipt' && activeBooking && (
          <SettlementReceiptPage
            booking={activeBooking}
            refundAmount={lastRefundAmount}
            onNavigateHome={() => setCurrentScreen('home')}
          />
        )}

        {currentScreen === 'dispute' && (
          <DisputeClaimPage
            dispute={disputes[0]}
            onAcceptSettlement={(refundAmount) => {
              setLastRefundAmount(refundAmount);
              setCurrentScreen('settlement-receipt');
            }}
            onEscalateToCouncil={() => setCurrentScreen('mediator')}
            onBack={() => setCurrentScreen('return-refund')}
          />
        )}

        {currentScreen === 'mediator' && (
          <MediatorDashboardPage
            disputes={disputes}
            onResolveDispute={(disputeId, renterRefund) => {
              setLastRefundAmount(renterRefund);
              setCurrentScreen('settlement-receipt');
            }}
            onBack={() => setCurrentScreen('home')}
          />
        )}
      </main>

      {/* Mobile-first Bottom Navigation Bar */}
      {['home', 'list-item', 'rentals', 'auth'].includes(currentScreen) && (
        <BottomNav
          currentScreen={currentScreen}
          onNavigate={(screen) => setCurrentScreen(screen as ScreenType)}
          activeRentalsCount={bookings.length}
        />
      )}

      {/* Razorpay UPI Checkout Simulator Modal */}
      <PaymentModal
        isOpen={showSimulatedModal}
        payment={activePayment}
        onConfirm={(upiApp) => completeSimulatedPayment(upiApp)}
        onCancel={() => cancelSimulatedPayment()}
      />
    </div>
  );
}

export default App;
