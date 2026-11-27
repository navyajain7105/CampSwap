import React from 'react';

interface CampusMapModalProps {
  isOpen: boolean;
  locationName: string;
  onClose: () => void;
}

export const CampusMapModal: React.FC<CampusMapModalProps> = ({
  isOpen,
  locationName,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-on-surface/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-surface-container-lowest rounded-2xl p-5 shadow-2xl flex flex-col gap-4 animate-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary-fixed text-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">map</span>
            </div>
            <div>
              <h3 className="font-headline-sm text-headline-sm text-on-surface">Campus Meetup Navigator</h3>
              <p className="font-label-sm text-label-sm text-primary font-semibold">{locationName}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-on-surface"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {/* Visual Map Canvas / Blueprint */}
        <div className="relative w-full h-56 rounded-xl bg-surface-container-low border border-surface-container-high overflow-hidden p-3 flex flex-col justify-between">
          {/* Subtle grid pattern */}
          <div className="absolute inset-0 bg-[radial-gradient(#bcc9c6_1px,transparent_1px)] [background-size:16px_16px] opacity-40"></div>

          {/* Map Landmarks */}
          <div className="relative z-10 flex justify-between text-xs">
            <span className="bg-surface-container-lowest/90 px-2 py-0.5 rounded shadow-sm text-on-surface-variant font-medium">
              Hostel A
            </span>
            <span className="bg-surface-container-lowest/90 px-2 py-0.5 rounded shadow-sm text-on-surface-variant font-medium">
              Central Library
            </span>
          </div>

          {/* Active Pinpoint Marker */}
          <div className="relative z-10 self-center flex flex-col items-center">
            <div className="relative flex items-center justify-center">
              <div className="w-10 h-10 rounded-full bg-primary/20 animate-ping absolute"></div>
              <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-lg">
                <span className="material-symbols-outlined text-[18px]">location_on</span>
              </div>
            </div>
            <div className="bg-on-surface text-inverse-on-surface px-2.5 py-1 rounded-full text-xs font-semibold shadow-md mt-1 flex items-center gap-1">
              <span>{locationName}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-tertiary animate-pulse"></span>
            </div>
          </div>

          <div className="relative z-10 flex justify-between text-xs">
            <span className="bg-primary-fixed/80 text-on-primary-fixed px-2 py-0.5 rounded shadow-sm font-semibold">
              Hostel B (Security Cabin)
            </span>
            <span className="bg-surface-container-lowest/90 px-2 py-0.5 rounded shadow-sm text-on-surface-variant font-medium">
              Lecture Hall Complex (LHC)
            </span>
          </div>
        </div>

        {/* Directions info */}
        <div className="bg-surface-container-low rounded-xl p-3 flex items-start gap-3">
          <span className="material-symbols-outlined text-primary text-[20px] shrink-0 mt-0.5">
            directions_walk
          </span>
          <div className="flex flex-col text-xs text-on-surface-variant">
            <span className="font-semibold text-on-surface">Meetup Protocol:</span>
            <span>Security guard post is illuminated 24/7 with CCTV coverage. Ideal designated zone for safe student handoffs.</span>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full h-11 rounded-xl bg-primary text-on-primary font-label-lg text-label-lg shadow-sm hover:bg-primary-container active:scale-[0.98] transition-all"
        >
          Got it
        </button>
      </div>
    </div>
  );
};
