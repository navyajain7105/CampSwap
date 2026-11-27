import React from 'react';

interface BottomNavProps {
  currentScreen: string;
  onNavigate: (screen: string) => void;
  activeRentalsCount?: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  currentScreen,
  onNavigate,
  activeRentalsCount = 2,
}) => {
  const tabs = [
    {
      id: 'home',
      label: 'Home',
      icon: 'storefront',
    },
    {
      id: 'list-item',
      label: 'List Item',
      icon: 'add_circle',
    },
    {
      id: 'rentals',
      label: 'My Rentals',
      icon: 'inventory_2',
      badge: activeRentalsCount > 0 ? activeRentalsCount : undefined,
    },
    {
      id: 'chat',
      label: 'Live Chat',
      icon: 'chat_bubble',
      badge: '1',
    },
    {
      id: 'auth',
      label: 'Account',
      icon: 'verified_user',
    },
  ];

  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 pb-safe bg-surface/90 backdrop-blur-xl shadow-[0_-4px_16px_rgba(19,27,46,0.06)] border-t border-surface-container-high/40">
      <div className="flex justify-around items-center h-16 px-space-sm max-w-lg mx-auto">
        {tabs.map((tab) => {
          const isActive = currentScreen === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onNavigate(tab.id)}
              className={`flex flex-col items-center justify-center gap-1 min-w-[48px] min-h-[48px] px-2 transition-all active:scale-95 relative ${
                isActive
                  ? 'text-primary font-semibold'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <div className="relative">
                <span
                  className="material-symbols-outlined text-[24px]"
                  style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
                >
                  {tab.icon}
                </span>
                {tab.badge && (
                  <span className="absolute -top-1 -right-2 px-1.5 py-0.2 rounded-full bg-primary text-on-primary text-[10px] font-bold leading-tight">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className="font-label-sm text-[11px] tracking-tight">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
