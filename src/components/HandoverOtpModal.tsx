import React, { useState, useRef } from 'react';

interface HandoverOtpModalProps {
  isOpen: boolean;
  otp: string;
  depositPrice?: number;
  onClose: () => void;
  onConfirmHandover: (media?: { photos: string[]; video?: string }) => void;
}

export const HandoverOtpModal: React.FC<HandoverOtpModalProps> = ({
  isOpen,
  otp,
  depositPrice,
  onClose,
  onConfirmHandover,
}) => {
  const [copied, setCopied] = useState(false);
  const [photos, setPhotos] = useState<string[]>([]);
  const [video, setVideo] = useState<string | null>(null);
  const [videoName, setVideoName] = useState<string>('');
  const [isCoInspected, setIsCoInspected] = useState(true);

  const photoInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard?.writeText(otp);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) {
          setPhotos((prev) => [...prev, ev.target!.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setVideoName(file.name);
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) {
          setVideo(ev.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddSamplePhotos = () => {
    setPhotos((prev) => [
      ...prev,
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDdW92wR8CsHsA7Bc1E6CWPAEZTr3lJonnmhDf0FWJ7luJaP_cGXDSlk-5348pDG9ujRPGk7lBTEi3_xFhRo67cYqE7RVHvagEDEDdIpkXBrpu0ysMgUkw5OFa6EnfFaUav66mRH63bjx0OvbvPa3xiTfsl6sQe6Y-XvYuBJRmrhu4y79UXE9bxcaD66NWqCps20NuIKIWKvMIFGyZahZBU_rf1HEHfTxgdsSUs-kQ',
    ]);
  };

  const handleAddSampleVideo = () => {
    setVideoName('gate_handover_360_inspection.mp4');
    setVideo('https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4');
  };

  const handleConfirm = () => {
    onConfirmHandover({
      photos,
      video: video || undefined,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-on-surface/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-md bg-surface-container-lowest rounded-2xl p-5 sm:p-6 shadow-2xl flex flex-col items-center text-center gap-4 animate-in zoom-in-95 duration-150 my-auto max-h-[92vh] overflow-y-auto border border-surface-container-high/40">
        <div className="w-14 h-14 rounded-full bg-primary-fixed text-primary flex items-center justify-center shadow-sm shrink-0">
          <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>
            verified_user
          </span>
        </div>

        <div className="flex flex-col gap-1">
          <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">Secure Handover &amp; Verification</h3>
          <p className="font-body-md text-xs text-on-surface-variant max-w-xs">
            Share this 4-digit OTP with your lender after verifying physical condition at the hostel gate.
          </p>
        </div>

        {/* 4-digit code display */}
        <div className="flex items-center justify-center gap-2.5 my-0.5">
          {otp.split('').map((digit, idx) => (
            <div
              key={idx}
              className="w-12 h-14 rounded-xl bg-surface-container flex items-center justify-center font-display-lg text-2xl font-bold text-primary border border-surface-container-high shadow-inner"
            >
              {digit}
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-low text-primary font-label-sm text-xs hover:bg-surface-container transition-colors"
        >
          <span className="material-symbols-outlined text-[16px]">
            {copied ? 'check' : 'content_copy'}
          </span>
          <span>{copied ? 'OTP Copied!' : 'Copy Code'}</span>
        </button>

        {/* Handover Inspection Proof (Photos & Video) */}
        <div className="w-full flex flex-col gap-2.5 p-3.5 rounded-2xl bg-surface-container-low text-left border border-surface-container-high/60">
          <div className="flex items-center justify-between">
            <span className="font-label-md text-xs font-bold text-on-surface flex items-center gap-1.5">
              <span className="material-symbols-outlined text-primary text-base">video_camera_front</span>
              <span>Hostel Gate Co-Inspection Media</span>
            </span>
            <span className="text-[10px] font-bold text-tertiary bg-tertiary-fixed/60 px-2 py-0.5 rounded-full">
              Dispute Protection
            </span>
          </div>

          <p className="text-[11px] text-on-surface-variant leading-relaxed">
            Upload photos &amp; walkaround video taken at the gate. This baseline proof protects both peers and ensures fast deposit refund.
          </p>

          <div className="flex items-center gap-2 pt-0.5">
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handlePhotoChange}
              className="hidden"
            />
            <input
              ref={videoInputRef}
              type="file"
              accept="video/*"
              onChange={handleVideoChange}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              className="flex-1 py-2 px-2.5 rounded-xl bg-surface-container-lowest hover:bg-surface-container text-xs font-semibold text-primary border border-surface-container-high flex items-center justify-center gap-1.5 transition-colors shadow-xs"
            >
              <span className="material-symbols-outlined text-[17px]">add_a_photo</span>
              <span>Take/Add Photos</span>
            </button>

            <button
              type="button"
              onClick={() => videoInputRef.current?.click()}
              className="flex-1 py-2 px-2.5 rounded-xl bg-surface-container-lowest hover:bg-surface-container text-xs font-semibold text-primary border border-surface-container-high flex items-center justify-center gap-1.5 transition-colors shadow-xs"
            >
              <span className="material-symbols-outlined text-[17px]">videocam</span>
              <span>Record/Add Video</span>
            </button>
          </div>

          {/* Quick sample attachments for testing */}
          <div className="flex items-center gap-1 text-[11px] text-on-surface-variant">
            <span>Quick test:</span>
            <button
              type="button"
              onClick={handleAddSamplePhotos}
              className="text-primary hover:underline font-semibold"
            >
              + Sample Gate Photo
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={handleAddSampleVideo}
              className="text-primary hover:underline font-semibold"
            >
              + Sample Video
            </button>
          </div>

          {/* Media previews */}
          {(photos.length > 0 || video) && (
            <div className="flex flex-col gap-2 pt-1 border-t border-surface-container-high/40 mt-1">
              <span className="text-[11px] font-semibold text-on-surface">
                Attached Media Proofs ({photos.length} photo{photos.length === 1 ? '' : 's'}{video ? ', 1 video' : ''})
              </span>

              {photos.length > 0 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                  {photos.map((src, i) => (
                    <div key={i} className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-surface-container-high shadow-xs group">
                      <img src={src} alt={`Proof ${i + 1}`} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setPhotos((prev) => prev.filter((_, idx) => idx !== i))}
                        className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 text-white flex items-center justify-center"
                        title="Remove"
                      >
                        <span className="material-symbols-outlined text-[12px]">close</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {video && (
                <div className="flex items-center justify-between p-2 rounded-xl bg-surface-container-lowest border border-surface-container-high/60 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="material-symbols-outlined text-primary text-[18px]">videocam</span>
                    <span className="font-semibold text-on-surface truncate max-w-[170px]">{videoName || 'gate_inspection.mp4'}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setVideo(null); setVideoName(''); }}
                    className="text-error hover:text-error-container text-xs font-semibold"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Co-inspection checklist confirmation */}
          <label className="flex items-start gap-2 pt-1 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isCoInspected}
              onChange={(e) => setIsCoInspected(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded text-primary accent-primary"
            />
            <span className="text-[11px] text-on-surface-variant font-medium">
              I have co-inspected the item accessories &amp; physical condition with my peer.
            </span>
          </label>
        </div>

        <div className="w-full bg-surface-container-low rounded-xl p-3 text-left flex items-start gap-2.5">
          <span className="material-symbols-outlined text-tertiary text-[18px] shrink-0 mt-0.5">
            lock
          </span>
          <p className="font-label-sm text-[11px] text-on-surface-variant leading-relaxed">
            Sharing this code releases the rental start event. Your {depositPrice !== undefined ? `₹${depositPrice.toLocaleString('en-IN')}` : 'security'} deposit remains securely locked in CampSwap Smart Vault.
          </p>
        </div>

        <div className="flex flex-col w-full gap-2 pt-1">
          <button
            type="button"
            onClick={handleConfirm}
            className="w-full h-12 rounded-xl bg-primary text-on-primary font-label-lg text-sm font-semibold shadow-sm hover:bg-primary-container active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">handshake</span>
            <span>Confirm Handover &amp; Save Proofs</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full h-10 rounded-xl bg-surface-container-low text-on-surface-variant font-label-md text-sm hover:text-on-surface transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
