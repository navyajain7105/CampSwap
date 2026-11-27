import React, { useState, useRef } from 'react';
import { ItemCategory, RentalItem, UserProfile } from '../types';
import { db } from '../lib/supabase';
import { analyzeItemPhoto, isGeminiConfigured, getGeminiApiKey, setGeminiApiKey } from '../lib/gemini';
import confetti from 'canvas-confetti';

interface ListItemPageProps {
  currentUser: UserProfile;
  onItemPublished: (item: RentalItem) => void;
  onNavigate: (screen: string) => void;
}

const CATEGORIES: { name: ItemCategory; icon: string }[] = [
  { name: 'Electronics', icon: 'devices' },
  { name: 'Formal Wear', icon: 'checkroom' },
  { name: 'Calculators & Lab Gear', icon: 'calculate' },
  { name: 'Appliances', icon: 'kitchen' },
  { name: 'Books', icon: 'menu_book' },
  { name: 'Other', icon: 'category' },
];

export const ListItemPage: React.FC<ListItemPageProps> = ({
  currentUser,
  onItemPublished,
  onNavigate,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [photoUrl, setPhotoUrl] = useState<string>('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ItemCategory>('Calculators & Lab Gear');
  const [customCategory, setCustomCategory] = useState('');
  const [description, setDescription] = useState('');
  const [dailyPrice, setDailyPrice] = useState('40');
  const [threeDayPrice, setThreeDayPrice] = useState('105');
  const [weeklyPrice, setWeeklyPrice] = useState('220');
  const [depositPrice, setDepositPrice] = useState('200');
  const [pickupPoint, setPickupPoint] = useState('Hostel B - Main Gate');
  const [conditionNotes, setConditionNotes] = useState('');
  const [publishedItem, setPublishedItem] = useState<RentalItem | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [isAiScanning, setIsAiScanning] = useState(false);
  const [aiDetected, setAiDetected] = useState(false);
  const [isRealGeminiUsed, setIsRealGeminiUsed] = useState(false);

  // Trigger AI Auto-Fill using Google Gemini 1.5 Flash Vision or Smart Campus Vision
  const triggerAiAutoFill = async (filename: string, photo?: string) => {
    setIsAiScanning(true);
    setAiDetected(false);

    if (photo) {
      setPhotoUrl(photo);
    }

    try {
      const result = await analyzeItemPhoto(photo || photoUrl, filename);
      setTitle(result.title);
      setCategory(result.category);
      if (result.customCategory) {
        setCustomCategory(result.customCategory);
      }
      setDescription(result.description);
      setConditionNotes(result.conditionNotes);
      setDailyPrice(result.dailyPrice);
      setDepositPrice(result.depositPrice);
      setThreeDayPrice(result.threeDayPrice);
      setWeeklyPrice(result.weeklyPrice);
      setIsRealGeminiUsed(result.isRealGemini);
      setAiDetected(true);
    } catch (err) {
      console.warn('AI Vision analysis error:', err);
    } finally {
      setIsAiScanning(false);
    }
  };

  const handleDailyPriceChange = (val: string) => {
    setDailyPrice(val);
    const num = Number(val);
    if (num > 0) {
      setThreeDayPrice(String(Math.round(num * 3 * 0.88)));
      setWeeklyPrice(String(Math.round(num * 7 * 0.75)));
    }
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) {
          const url = ev.target.result as string;
          setPhotoUrl(url);
          triggerAiAutoFill(file.name, url);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !dailyPrice || !depositPrice) return;

    // Use selected photo or high-res student tech placeholder
    const finalPhoto =
      photoUrl ||
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBWgtyX3_AatodDnpM9_4QtSWyXg0JGd20qp4sqoAVOcBNw0UkLRLirXwiwyVWZ-tPFqzDrJvzTuJMDPz0ZUbaCteNeWdNhBgH7FLl-IwE7IrjUxJhMcYlg7OJFo9yCeCgTj7ZZoxXIMlaBITv_EUNmL94Va2KCiyH8kp2U0bNErb83SHviQIOL4-zxH69VkCBd3J6QBqgTKa4RAFx5bB9xY3V3luHduHj-NWdCFgE';

    const finalCategory =
      category === 'Other' && customCategory.trim() ? customCategory.trim() : category;

    const newItem = await db.createItem({
      title: title.trim(),
      category: finalCategory,
      customCategory: category === 'Other' && customCategory.trim() ? customCategory.trim() : undefined,
      description: description.trim() || undefined,
      dailyPrice: Number(dailyPrice),
      threeDayPrice: Number(threeDayPrice) || Math.round(Number(dailyPrice) * 3 * 0.88),
      weeklyPrice: Number(weeklyPrice) || Math.round(Number(dailyPrice) * 5),
      depositPrice: Number(depositPrice),
      photoUrl: finalPhoto,
      lenderId: currentUser.id,
      lenderName: currentUser.fullName,
      lenderHostel: currentUser.hostel,
      lenderRating: 5.0,
      lenderAvatar: currentUser.avatarUrl,
      isAvailable: true,
      pickupPoint,
      conditionNotes: conditionNotes.trim() || 'Well maintained in student hostel, ready for immediate handover.',
      campus: currentUser.campus || 'IIT Delhi',
    });

    onItemPublished(newItem);
    setPublishedItem(newItem);
    setShowSuccessModal(true);

    confetti({
      particleCount: 70,
      spread: 60,
      origin: { y: 0.6 },
    });
  };

  const handleResetForm = () => {
    setTitle('');
    setPhotoUrl('');
    setCategory('Calculators & Lab Gear');
    setCustomCategory('');
    setDescription('');
    setDailyPrice('40');
    setThreeDayPrice('105');
    setWeeklyPrice('220');
    setDepositPrice('200');
    setConditionNotes('');
    setAiDetected(false);
    setShowSuccessModal(false);
  };

  return (
    <div className="flex flex-col w-full max-w-2xl mx-auto px-space-md pt-20 pb-28 min-h-screen">
      <div className="flex flex-col w-full gap-space-md">
        {/* Banner */}
        <div className="flex items-center justify-between bg-primary-fixed/40 rounded-2xl px-space-md py-space-sm border border-primary-fixed">
          <div className="flex items-center gap-space-sm min-w-0">
            <span className="material-symbols-outlined text-primary text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>
              bolt
            </span>
            <p className="font-label-md text-label-md text-on-primary-fixed truncate font-semibold">
              List in under 60 seconds
            </p>
          </div>
          <span className="font-label-sm text-label-sm text-primary bg-surface-container-lowest px-space-sm py-0.5 rounded-full shadow-sm font-semibold shrink-0">
            0% Commission
          </span>
        </div>

        {/* Form */}
        <form onSubmit={handlePublish} className="flex flex-col gap-space-md">
          {/* AI Vision Engine Status Banner */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-surface-container-low border border-surface-container-high/60 shadow-xs">
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${isGeminiConfigured() ? 'bg-primary text-white' : 'bg-primary-fixed text-primary'}`}>
                <span className="material-symbols-outlined text-[18px]">
                  {isGeminiConfigured() ? 'cloud_done' : 'psychology'}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-on-surface flex items-center gap-1.5">
                  <span>{isGeminiConfigured() ? 'Google Gemini 1.5 Flash Vision' : 'Smart Campus Vision AI'}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full font-bold bg-primary-fixed text-primary leading-none">
                    {isGeminiConfigured() ? 'Live Cloud API' : 'Active Zero-Setup'}
                  </span>
                </span>
                <span className="text-[11px] text-on-surface-variant">
                  {isGeminiConfigured()
                    ? 'Multi-modal photo analysis active via Google Gemini 1.5 API'
                    : '100% active: Auto-detects electronics, jewellery, calculators, blazers & books'}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('auth')}
              className="text-[11px] font-semibold text-primary hover:underline px-2.5 py-1 rounded-xl bg-surface-container-lowest border border-surface-container-high shadow-xs"
            >
              API Status
            </button>
          </div>

          {/* Photo Dropzone with AI Vision */}
          <div className="flex flex-col gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoSelect}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full h-48 rounded-2xl bg-surface-container-low hover:bg-surface-container transition-colors flex flex-col items-center justify-center gap-space-sm p-space-md shadow-sm overflow-hidden relative group border-2 border-dashed border-outline-variant/60"
            >
              {isAiScanning && (
                <div className="absolute inset-0 z-20 bg-primary/90 backdrop-blur-md flex flex-col items-center justify-center gap-2 p-4 text-white animate-in fade-in duration-150">
                  <div className="relative w-12 h-12 flex items-center justify-center">
                    <span className="material-symbols-outlined text-4xl animate-spin text-white">
                      auto_awesome
                    </span>
                  </div>
                  <span className="font-label-lg text-sm font-bold tracking-wide">
                    CampSwap AI Vision Scanning...
                  </span>
                  <p className="text-[11px] text-white/80 text-center max-w-xs">
                    Auto-identifying item, category, description, tiered rates &amp; condition report
                  </p>
                </div>
              )}

              {photoUrl ? (
                <>
                  <img
                    src={photoUrl}
                    alt="Preview"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute bottom-3 right-3 bg-surface/90 backdrop-blur-md text-on-surface px-space-sm py-1 rounded-full font-label-sm text-xs shadow-md flex items-center gap-1 font-semibold">
                    <span className="material-symbols-outlined text-sm">edit</span>
                    <span>Change Photo</span>
                  </div>
                  {aiDetected && !isAiScanning && (
                    <div className="absolute top-3 left-3 bg-tertiary-fixed text-on-tertiary-fixed px-2.5 py-1 rounded-full text-xs font-semibold shadow-md flex items-center gap-1 backdrop-blur-sm">
                      <span className="material-symbols-outlined text-[14px]">auto_awesome</span>
                      <span>AI Analyzed</span>
                    </div>
                  )}
                </>
              ) : (
                <div className="flex flex-col items-center justify-center gap-space-sm text-center">
                  <div className="w-14 h-14 rounded-full bg-primary-fixed text-on-primary-fixed flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                    <span className="material-symbols-outlined text-2xl text-primary">photo_camera</span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label-lg text-label-lg text-on-surface font-semibold flex items-center justify-center gap-1.5">
                      <span>Tap to upload item photo</span>
                      <span className="text-[11px] bg-primary-fixed/60 text-primary px-2 py-0.5 rounded-full font-bold">
                        AI Enabled
                      </span>
                    </span>
                    <span className="font-label-sm text-label-sm text-on-surface-variant">
                      AI instantly fills name, description, category &amp; condition
                    </span>
                  </div>
                </div>
              )}
            </button>

            {/* AI Presets / Quick Test Triggers */}
            <div className="flex flex-col gap-1.5 p-3 rounded-2xl bg-surface-container-low/70 border border-surface-container-high/40">
              <div className="flex items-center justify-between">
                <span className="text-xs text-primary font-semibold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[15px]">psychology</span>
                  <span>Try AI Vision Demo Presets</span>
                </span>
                <span className="text-[10px] text-on-surface-variant font-medium">1-tap auto-fill</span>
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
                {[
                  {
                    label: 'DSLR Camera',
                    icon: 'photo_camera',
                    file: 'camera_canon_1500d.jpg',
                    img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBTDKPLO4ww01-LqchlxAIkXhBqag3D5mhTdVPb_6ie5TwirALrbUCqhlZASph26OUz6ClvFjx-gXxZqrU2-tdoKr3xpU2JTPcDrzkPpyxLPdKUjNB1vhrMHstcCa58tkQ1FHa6CwF1lUgnoUVq08U1erP_WKjgLsETjZ6LtMHmDwytv0XASnK0vhGFpUWFJVojlR89qY5Cri3hdaFHGzG17AoK3NKsEfMHOwMwxBU',
                  },
                  {
                    label: 'Scientific Calc',
                    icon: 'calculate',
                    file: 'casio_fx991ex_calc.jpg',
                    img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBWgtyX3_AatodDnpM9_4QtSWyXg0JGd20qp4sqoAVOcBNw0UkLRLirXwiwyVWZ-tPFqzDrJvzTuJMDPz0ZUbaCteNeWdNhBgH7FLl-IwE7IrjUxJhMcYlg7OJFo9yCeCgTj7ZZoxXIMlaBITv_EUNmL94Va2KCiyH8kp2U0bNErb83SHviQIOL4-zxH69VkCBd3J6QBqgTKa4RAFx5bB9xY3V3luHduHj-NWdCFgE',
                  },
                  {
                    label: 'Jewellery Set',
                    icon: 'diamond',
                    file: 'kundan_jewellery_necklace.jpg',
                    img: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&q=80&w=800',
                  },
                  {
                    label: 'Formal Blazer',
                    icon: 'checkroom',
                    file: 'formal_blazer_navy.jpg',
                    img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDyCO0fI_3GSzo4GMsM1PxeVHS_TGxHDvfJ7NMGdaBjA4REJ0F_yI21MpZdtg3x-1_j7DHfSbN2KwfuE2DQWOrQMo6EcCQx5n_nAes7us4N6bp9dq4t-XnFtpzrQXgHOpU0ccB0vMJEz9N8r0MrLsa_nKpD0zBL2dWa3PhwUIf0bEJQqlJBvjA6CUBOV6rOgY3yRcEZa7RB50kH1AP8_C1GjnsdKhh_icn-CfEqS9E',
                  },
                  {
                    label: 'Electric Kettle',
                    icon: 'kitchen',
                    file: 'prestige_electric_kettle.jpg',
                    img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDU_rKmdbYSxeHR2WD8e_KBJavl97PJhdqps6G7V3zCW4r-PLf4a_uBlbb2eG8R-ywLUkc322Qdlq89ZA2kZkoqZeEBzOg7ruWsS3WIu4o5__osJZPH4gOxNAwI9RD8z_GPfCQnb7C-oUA0gRIdrRIPYFo3cVYG_HB_6py2DgT0yI-TdgoJUrx3o-_CdGf95haK0f8HkD2zgV4VMfpYIPjtCgdbUWb2ZIdx_IiJP10',
                  },
                  {
                    label: 'Campus Bicycle',
                    icon: 'pedal_bike',
                    file: 'campus_bicycle_cycle.jpg',
                    img: 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&q=80&w=800',
                  },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => triggerAiAutoFill(preset.file, preset.img)}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-surface-container-lowest hover:bg-primary-fixed/30 text-on-surface text-xs font-semibold shrink-0 border border-surface-container-high/60 transition-colors shadow-xs"
                  >
                    <span className="material-symbols-outlined text-[14px] text-primary">{preset.icon}</span>
                    <span>{preset.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* AI Auto-filled Confirmation Strip */}
            {aiDetected && (
              <div className="flex items-center justify-between p-3 rounded-xl bg-tertiary-fixed/40 border border-tertiary/30 animate-in fade-in duration-200">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-tertiary text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>
                    auto_awesome
                  </span>
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-on-tertiary-fixed">
                      CampSwap AI Auto-Filled Details
                    </span>
                    <span className="text-[11px] text-on-surface-variant">
                      Title, description, category, tiered rates &amp; condition report populated
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setAiDetected(false)}
                  className="text-on-surface-variant hover:text-on-surface p-1"
                >
                  <span className="material-symbols-outlined text-base">close</span>
                </button>
              </div>
            )}
          </div>

          {/* Item Title */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="item-title" className="font-label-md text-label-md text-on-surface px-1 font-semibold">
              Item Title
            </label>
            <div className="bg-surface-container-low rounded-xl px-space-md py-3 shadow-sm focus-within:bg-surface-container-lowest focus-within:ring-2 focus-within:ring-primary/30 transition-all border border-surface-container-high/40">
              <input
                id="item-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  category === 'Other'
                    ? (customCategory ? `e.g., ${customCategory} item name...` : "e.g., Traditional Kundan Jewellery Set, Badminton Racket...")
                    : "e.g., Casio Scientific Calculator fx-991EX"
                }
                className="w-full bg-transparent text-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none"
              />
            </div>
          </div>

          {/* Category Selection */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between px-1">
              <span className="font-label-md text-label-md text-on-surface font-semibold">
                Category
              </span>
              {category === 'Other' && (
                <span className="text-xs text-primary font-semibold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">tune</span>
                  Custom Category Active
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const isSelected = category === cat.name;
                return (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => setCategory(cat.name)}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full font-label-md text-label-md transition-all shadow-sm ${
                      isSelected
                        ? 'bg-primary text-on-primary font-semibold scale-[1.02]'
                        : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
                    }`}
                  >
                    <span className="material-symbols-outlined text-base">{cat.icon}</span>
                    <span>{cat.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Custom Category Input (shown when "Other" is selected) */}
            {category === 'Other' && (
              <div className="flex flex-col gap-2 mt-1 p-3.5 rounded-2xl bg-surface-container-lowest border border-primary/30 shadow-sm animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="flex items-center justify-between">
                  <label htmlFor="custom-category-input" className="font-label-md text-label-md text-primary font-semibold flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-base">interests</span>
                    <span>Specify Custom Category</span>
                  </label>
                  <span className="text-[11px] text-on-surface-variant font-medium">Free text or tap below</span>
                </div>

                <div className="bg-surface-container-low rounded-xl px-3.5 py-2.5 shadow-sm focus-within:bg-surface-container-lowest focus-within:ring-2 focus-within:ring-primary/40 transition-all border border-surface-container-high/60 flex items-center gap-2">
                  <span className="material-symbols-outlined text-on-surface-variant text-base">edit</span>
                  <input
                    id="custom-category-input"
                    type="text"
                    required={category === 'Other'}
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    placeholder="e.g., Jewellery, Musical Instruments, Sports Gear, Cycle..."
                    className="w-full bg-transparent text-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none font-medium"
                    autoFocus
                  />
                  {customCategory && (
                    <button
                      type="button"
                      onClick={() => setCustomCategory('')}
                      className="text-on-surface-variant hover:text-on-surface p-1 rounded-full"
                      title="Clear"
                    >
                      <span className="material-symbols-outlined text-base">close</span>
                    </button>
                  )}
                </div>

                {/* Quick Suggestion Chips */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[11px] text-on-surface-variant font-medium">Suggested:</span>
                  {[
                    'Jewellery',
                    'Sports & Fitness',
                    'Musical Instruments',
                    'Cycle & Wheels',
                    'Board Games',
                    'Lab Coat & Safety',
                  ].map((sug) => {
                    const isChipActive = customCategory.toLowerCase() === sug.toLowerCase();
                    return (
                      <button
                        key={sug}
                        type="button"
                        onClick={() => setCustomCategory(sug)}
                        className={`text-xs px-2.5 py-1 rounded-full border transition-all ${
                          isChipActive
                            ? 'bg-primary text-on-primary border-primary font-semibold shadow-xs'
                            : 'bg-surface-container-low text-on-surface-variant border-surface-container-high hover:border-primary/40'
                        }`}
                      >
                        + {sug}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Item Description */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between px-1">
              <label htmlFor="item-description" className="font-label-md text-label-md text-on-surface font-semibold flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[18px] text-primary">description</span>
                <span>Item Description</span>
              </label>
              {aiDetected && (
                <span className="text-[11px] text-primary font-semibold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[13px]">auto_awesome</span>
                  AI Generated
                </span>
              )}
            </div>
            <div className="bg-surface-container-low rounded-xl px-space-md py-3 shadow-sm focus-within:bg-surface-container-lowest focus-within:ring-2 focus-within:ring-primary/30 transition-all border border-surface-container-high/40">
              <textarea
                id="item-description"
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe features, accessories included, and how peers can make the best use of this item..."
                className="w-full bg-transparent text-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none resize-none"
              ></textarea>
            </div>
          </div>

          {/* Pricing Grid */}
          <div className="grid grid-cols-2 gap-space-sm">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="daily-price" className="font-label-md text-label-md text-on-surface px-1 font-semibold">
                Daily Rental (₹)
              </label>
              <div className="bg-surface-container-low rounded-xl px-space-md py-3 shadow-sm focus-within:bg-surface-container-lowest focus-within:ring-2 focus-within:ring-primary/30 transition-all flex items-center gap-1.5 border border-surface-container-high/40">
                <span className="font-price-md text-price-md text-primary font-bold">₹</span>
                <input
                  id="daily-price"
                  type="number"
                  min="1"
                  required
                  value={dailyPrice}
                  onChange={(e) => handleDailyPriceChange(e.target.value)}
                  placeholder="40"
                  className="w-full bg-transparent font-price-md text-price-md text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="deposit-price" className="font-label-md text-label-md text-on-surface px-1 font-semibold">
                Deposit (₹)
              </label>
              <div className="bg-surface-container-low rounded-xl px-space-md py-3 shadow-sm focus-within:bg-surface-container-lowest focus-within:ring-2 focus-within:ring-primary/30 transition-all flex items-center gap-1.5 border border-surface-container-high/40">
                <span className="font-price-md text-price-md text-on-surface-variant font-bold">₹</span>
                <input
                  id="deposit-price"
                  type="number"
                  min="0"
                  required
                  value={depositPrice}
                  onChange={(e) => setDepositPrice(e.target.value)}
                  placeholder="200"
                  className="w-full bg-transparent font-price-md text-price-md text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Multi-Day Rental Discount Options */}
          <div className="flex flex-col gap-2.5 p-3.5 rounded-2xl bg-surface-container-lowest border border-primary/30 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-primary text-lg">percent</span>
                <span className="font-label-md text-xs font-bold text-on-surface">
                  Multi-Day Discounts (Flexible Duration Pricing)
                </span>
              </div>
              <span className="text-[11px] font-semibold text-primary bg-primary-fixed/40 px-2 py-0.5 rounded-full">
                Auto-Saved
              </span>
            </div>
            <p className="text-[11px] text-on-surface-variant leading-relaxed">
              Renters choosing 2+ or 3+ days will automatically receive these discount rates, making your gear rent faster!
            </p>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div className="flex flex-col gap-1">
                <label htmlFor="three-day-rate" className="font-label-sm text-[11px] text-on-surface-variant font-medium">
                  3-Day Total Rate (₹)
                </label>
                <div className="bg-surface-container-low rounded-xl px-3 py-2 border border-surface-container-high/60 flex items-center gap-1.5 focus-within:bg-surface-container-lowest focus-within:ring-2 focus-within:ring-primary/30">
                  <span className="font-price-md text-xs text-primary font-bold">₹</span>
                  <input
                    id="three-day-rate"
                    type="number"
                    min="1"
                    value={threeDayPrice}
                    onChange={(e) => setThreeDayPrice(e.target.value)}
                    placeholder="105"
                    className="w-full bg-transparent text-sm font-semibold text-on-surface focus:outline-none"
                  />
                </div>
                <span className="text-[10px] text-on-surface-variant">
                  {dailyPrice && Number(dailyPrice) * 3 > Number(threeDayPrice)
                    ? `Save ₹${Number(dailyPrice) * 3 - Number(threeDayPrice)} (vs ₹${Number(dailyPrice) * 3})`
                    : `Base: ₹${Number(dailyPrice || 0) * 3}`}
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="weekly-rate" className="font-label-sm text-[11px] text-on-surface-variant font-medium">
                  7-Day / Weekly Rate (₹)
                </label>
                <div className="bg-surface-container-low rounded-xl px-3 py-2 border border-surface-container-high/60 flex items-center gap-1.5 focus-within:bg-surface-container-lowest focus-within:ring-2 focus-within:ring-primary/30">
                  <span className="font-price-md text-xs text-primary font-bold">₹</span>
                  <input
                    id="weekly-rate"
                    type="number"
                    min="1"
                    value={weeklyPrice}
                    onChange={(e) => setWeeklyPrice(e.target.value)}
                    placeholder="220"
                    className="w-full bg-transparent text-sm font-semibold text-on-surface focus:outline-none"
                  />
                </div>
                <span className="text-[10px] text-on-surface-variant">
                  {dailyPrice && Number(dailyPrice) * 7 > Number(weeklyPrice)
                    ? `Save ₹${Number(dailyPrice) * 7 - Number(weeklyPrice)} (vs ₹${Number(dailyPrice) * 7})`
                    : `Base: ₹${Number(dailyPrice || 0) * 7}`}
                </span>
              </div>
            </div>
          </div>

          {/* Hostel Pickup Point */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="pickup-point" className="font-label-md text-label-md text-on-surface px-1 font-semibold">
              Hostel Pickup Point
            </label>
            <div className="relative bg-surface-container-low rounded-xl px-space-md py-3 shadow-sm focus-within:bg-surface-container-lowest transition-all flex items-center gap-2 border border-surface-container-high/40">
              <span className="material-symbols-outlined text-primary text-xl shrink-0">location_on</span>
              <select
                id="pickup-point"
                value={pickupPoint}
                onChange={(e) => setPickupPoint(e.target.value)}
                className="w-full bg-transparent text-body-md text-on-surface focus:outline-none appearance-none pr-6 cursor-pointer"
              >
                <option value="Hostel B - Main Gate">Hostel B - Main Gate</option>
                <option value="Hostel A - Security Cabin">Hostel A - Security Cabin</option>
                <option value="Kailash Hostel Quad">Kailash Hostel Quad</option>
                <option value="Himadri Hostel Gate">Himadri Hostel Gate</option>
                <option value="Central Library Lawn">Central Library Lawn</option>
                <option value="Lecture Hall Complex (LHC)">Lecture Hall Complex (LHC)</option>
              </select>
              <span className="material-symbols-outlined text-on-surface-variant text-xl pointer-events-none absolute right-3">
                expand_more
              </span>
            </div>
          </div>

          {/* Condition Notes */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="condition-notes" className="font-label-md text-label-md text-on-surface px-1 font-semibold">
              Condition Notes &amp; Accessories
            </label>
            <div className="bg-surface-container-low rounded-xl px-space-md py-3 shadow-sm focus-within:bg-surface-container-lowest focus-within:ring-2 focus-within:ring-primary/30 transition-all border border-surface-container-high/40">
              <textarea
                id="condition-notes"
                rows={3}
                value={conditionNotes}
                onChange={(e) => setConditionNotes(e.target.value)}
                placeholder="e.g., Mint condition, includes original slide cover and fresh batteries."
                className="w-full bg-transparent text-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none resize-none"
              ></textarea>
            </div>
          </div>

          {/* Submit CTA */}
          <button
            type="submit"
            className="w-full bg-primary text-on-primary font-label-lg text-label-lg py-4 rounded-xl shadow-md hover:bg-primary-container active:scale-[0.99] transition-all flex items-center justify-center gap-2 mt-1"
          >
            <span className="material-symbols-outlined text-xl">rocket_launch</span>
            <span>Publish Item Now</span>
          </button>
        </form>

        {/* Success Modal */}
        {showSuccessModal && publishedItem && (
          <div className="fixed inset-0 z-50 bg-on-surface/50 backdrop-blur-sm flex items-center justify-center p-space-md">
            <div className="bg-surface-container-lowest rounded-2xl p-space-lg w-full max-w-sm shadow-2xl flex flex-col items-center text-center gap-space-md relative overflow-hidden border border-surface-container-high/40 animate-in zoom-in-95 duration-150">
              <div className="w-16 h-16 rounded-full bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center shadow-sm">
                <span className="material-symbols-outlined text-3xl text-tertiary" style={{ fontVariationSettings: "'FILL' 1" }}>
                  check_circle
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <h2 className="font-headline-sm text-headline-sm text-on-surface">Item Published!</h2>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  Your item is now live for IIT Delhi students to rent.
                </p>
              </div>

              <div className="w-full bg-surface-container-low rounded-xl p-space-md flex items-center justify-between text-left">
                <div className="flex flex-col min-w-0">
                  <span className="font-label-lg text-label-lg text-on-surface truncate font-semibold">
                    {publishedItem.title}
                  </span>
                  <span className="font-label-sm text-label-sm text-on-surface-variant truncate">
                    {publishedItem.pickupPoint}
                  </span>
                </div>
                <span className="font-price-md text-price-md text-primary shrink-0 font-bold">
                  ₹{publishedItem.dailyPrice}/day
                </span>
              </div>

              <div className="flex flex-col w-full gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleResetForm}
                  className="w-full bg-primary text-on-primary font-label-lg text-label-lg py-3 rounded-xl shadow-sm hover:bg-primary-container"
                >
                  List Another Item
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="w-full bg-surface-container-low text-on-surface font-label-lg text-label-lg py-3 rounded-xl text-center hover:bg-surface-container"
                >
                  Back to Marketplace
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
