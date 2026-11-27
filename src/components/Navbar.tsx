import React from 'react';
import { UserProfile } from '../types';

interface NavbarProps {
  user: UserProfile;
  currentScreen: string;
  onNavigate: (screen: string) => void;
  title?: string;
  showBack?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  currentScreen,
  onNavigate,
  title,
  showBack = false,
}) => {
  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] pt-safe">
      <div className="h-16 px-space-md flex items-center justify-between gap-space-sm max-w-4xl mx-auto">
        <div className="flex items-center gap-space-sm min-w-0">
          {showBack && (
            <button
              onClick={() => onNavigate('home')}
              className="w-10 h-10 flex items-center justify-center text-on-surface hover:text-primary rounded-full shrink-0 -ml-1 transition-colors"
              title="Go back"
            >
              <span className="material-symbols-outlined text-[22px]">arrow_back_ios_new</span>
            </button>
          )}

          <div
            onClick={() => onNavigate('home')}
            className="flex items-center gap-space-sm cursor-pointer select-none"
          >
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-sm shrink-0">
              <span className="material-symbols-outlined text-white text-[22px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                swap_horizontal_circle
              </span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-headline-sm text-headline-sm text-on-surface truncate font-bold tracking-tight">
                {title || 'CampSwap'}
              </span>
              <span className="inline-flex items-center gap-1 font-label-sm text-label-sm text-primary bg-primary-fixed/40 px-space-sm py-0.5 rounded-full w-fit">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
                {user.campus || 'IIT Delhi Main Campus'}
              </span>
            </div>
          </div>
        </div>

        {/* Action icons / Quick jump to Mediator & Profile */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => onNavigate('mediator')}
            className={`px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1 transition-all ${
              currentScreen === 'mediator'
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container-high text-on-surface-variant hover:text-primary'
            }`}
            title="Hostel Council Mediator Desk"
          >
            <span className="material-symbols-outlined text-[15px]">gavel</span>
            <span className="hidden sm:inline">Council</span>
          </button>

          <button
            onClick={() => onNavigate('auth')}
            className="w-10 h-10 flex items-center justify-center rounded-full shrink-0 relative transition-transform active:scale-95"
            title="Account & Domain Verification"
          >
            <img
              alt="Profile"
              className="w-8 h-8 rounded-full object-cover ring-2 ring-primary/30"
              src={user.avatarUrl}
            />
            {user.isVerifiedStudent && (
              <span
                className="absolute bottom-0 right-0 w-3 h-3 bg-tertiary rounded-full ring-2 ring-surface flex items-center justify-center"
                title="Verified Campus Student"
              >
                <span className="material-symbols-outlined text-[8px] text-white">check</span>
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
