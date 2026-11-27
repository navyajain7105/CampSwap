import React, { useState } from 'react';
import { UserProfile, UserRole } from '../types';
import { isAllowedCampusEmail, isGeneralEmail, db } from '../lib/supabase';

interface AuthPageProps {
  user: UserProfile;
  onLoginSuccess: (user: UserProfile) => void;
  onNavigate: (screen: string) => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({
  user,
  onLoginSuccess,
  onNavigate,
}) => {
  const [mode, setMode] = useState<UserRole>('student');
  const [email, setEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const isValidEmail = mode === 'student' ? isAllowedCampusEmail(email) : isGeneralEmail(email);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!email.trim()) {
      setErrorMsg('Please enter an email address.');
      return;
    }

    if (mode === 'student' && !isAllowedCampusEmail(email)) {
      setErrorMsg('Access restricted: Must be an official university email ending in .ac.in, .edu.in, or .edu');
      return;
    }

    if (mode === 'merchant' && !isGeneralEmail(email)) {
      setErrorMsg('Please enter a valid merchant business email address.');
      return;
    }

    setIsLoading(true);

    // Simulate OTP / Supabase verification
    setTimeout(() => {
      setIsLoading(false);
      const updatedUser = db.updateUser({
        email: email.trim(),
        role: mode,
        isVerifiedStudent: mode === 'student',
      });
      onLoginSuccess(updatedUser);
      setSuccessMsg(
        mode === 'student'
          ? 'Campus verification successful! Welcome to IIT Delhi network.'
          : 'Campus Merchant session active! Store dashboard unlocked.'
      );
      setTimeout(() => {
        onNavigate('home');
      }, 1200);
    }, 1000);
  };

  return (
    <div className="flex flex-col w-full max-w-lg mx-auto px-margin pt-20 pb-28 min-h-screen">
      <div className="flex flex-col w-full gap-space-lg">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center gap-space-sm">
          <div className="w-16 h-16 rounded-2xl bg-surface-container-lowest shadow-md flex items-center justify-center p-2 border border-surface-container-high/40">
            <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center text-white">
              <span className="material-symbols-outlined text-[30px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                school
              </span>
            </div>
          </div>
          <div className="flex flex-col gap-space-xs">
            <h1 className="font-display-lg-mobile text-display-lg-mobile text-on-surface">
              Your Campus Rental Network
            </h1>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-xs mx-auto">
              Borrow textbooks, cycles &amp; tech from verified seniors right in your hostel.
            </p>
          </div>
        </div>

        {/* Main Auth Card */}
        <div className="w-full bg-surface-container-lowest rounded-2xl shadow-md p-space-lg flex flex-col gap-space-lg border border-surface-container-high/40">
          {/* Segmented Toggle */}
          <div
            aria-label="Login Type"
            className="w-full bg-surface-container-low p-1 rounded-xl flex items-center gap-1"
            role="tablist"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'student'}
              onClick={() => {
                setMode('student');
                setErrorMsg('');
                setSuccessMsg('');
              }}
              className={`flex-1 py-2.5 px-3 rounded-lg font-label-lg text-label-lg transition-all duration-200 flex items-center justify-center gap-1.5 ${
                mode === 'student'
                  ? 'bg-surface-container-lowest text-primary shadow-sm font-semibold'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span
                className="material-symbols-outlined text-[18px]"
                style={mode === 'student' ? { fontVariationSettings: "'FILL' 1" } : undefined}
              >
                school
              </span>
              <span>Student Login</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={mode === 'merchant'}
              onClick={() => {
                setMode('merchant');
                setErrorMsg('');
                setSuccessMsg('');
              }}
              className={`flex-1 py-2.5 px-3 rounded-lg font-label-lg text-label-lg transition-all duration-200 flex items-center justify-center gap-1.5 ${
                mode === 'merchant'
                  ? 'bg-surface-container-lowest text-primary shadow-sm font-semibold'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span
                className="material-symbols-outlined text-[18px]"
                style={mode === 'merchant' ? { fontVariationSettings: "'FILL' 1" } : undefined}
              >
                storefront
              </span>
              <span>Campus Merchant</span>
            </button>
          </div>

          {/* Form Area */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-space-md" noValidate>
            <div className="flex flex-col gap-space-xs">
              <label className="font-label-lg text-label-lg text-on-surface" htmlFor="auth-email">
                {mode === 'student' ? 'College Email Address' : 'Merchant Business Email'}
              </label>

              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-3.5 text-on-surface-variant text-[20px] pointer-events-none">
                  {mode === 'student' ? 'alternate_email' : 'business'}
                </span>
                <input
                  id="auth-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder={mode === 'student' ? 'name@iitd.ac.in' : 'shop@campuspartner.in'}
                  className={`w-full h-12 pl-11 pr-11 rounded-xl bg-surface-container-low text-on-surface placeholder:text-outline font-body-md text-body-md focus:outline-none focus:bg-surface-container transition-colors ${
                    errorMsg ? 'border border-error' : isValidEmail && email ? 'border border-tertiary' : ''
                  }`}
                />
                {isValidEmail && email && (
                  <span
                    className="material-symbols-outlined absolute right-3.5 text-[20px] text-tertiary pointer-events-none"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    check_circle
                  </span>
                )}
              </div>

              {/* Helper / Validation Text */}
              <div className="flex items-start gap-1.5 pt-1">
                <span className="material-symbols-outlined text-[16px] text-primary mt-0.5 shrink-0">
                  {mode === 'student' ? 'verified_user' : 'store'}
                </span>
                <p className="font-label-sm text-label-sm text-on-surface-variant">
                  {mode === 'student' ? (
                    <>
                      Use your official college email ending in{' '}
                      <span className="text-on-surface font-label-md text-label-md">.edu</span>,{' '}
                      <span className="text-on-surface font-label-md text-label-md">.ac.in</span>, or{' '}
                      <span className="text-on-surface font-label-md text-label-md">.edu.in</span>
                    </>
                  ) : (
                    'Verified campus partner shops (₹500/mo featured store tier).'
                  )}
                </p>
              </div>

              {/* Error Message */}
              {errorMsg && (
                <div className="flex items-center gap-1.5 p-2 rounded-lg bg-error-container text-on-error-container text-xs font-medium">
                  <span className="material-symbols-outlined text-[16px]">error</span>
                  <span>{errorMsg}</span>
                </div>
              )}
            </div>

            {/* Primary CTA */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 rounded-xl bg-primary text-on-primary font-label-lg text-label-lg shadow-sm active:scale-[0.98] transition-all flex items-center justify-center gap-2 hover:bg-primary-container disabled:opacity-70"
            >
              {isLoading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <>
                  <span>Verify &amp; Continue</span>
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </>
              )}
            </button>

            {/* Feedback Banner */}
            {successMsg && (
              <div className="rounded-xl p-3 bg-tertiary-fixed text-on-tertiary-fixed flex items-center gap-2.5 animate-in fade-in">
                <span
                  className="material-symbols-outlined text-[20px] shrink-0"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  mark_email_read
                </span>
                <p className="font-label-md text-label-md">{successMsg}</p>
              </div>
            )}
          </form>
        </div>

        {/* Verified Campus Student Preview Card */}
        <div className="w-full bg-surface-container-low rounded-2xl p-space-md flex flex-col gap-space-md border border-surface-container-high/40">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
              Your Campus Trust Badge
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-label-sm font-semibold">
              <span className="material-symbols-outlined text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                verified
              </span>
              Verified Campus Student
            </span>
          </div>

          <div className="flex items-center gap-3 bg-surface-container-lowest rounded-xl p-3 shadow-sm">
            <img
              src={user.avatarUrl}
              alt={user.fullName}
              className="w-12 h-12 rounded-full object-cover shrink-0 bg-surface-container"
            />
            <div className="flex flex-col min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="font-headline-sm text-headline-sm text-on-surface truncate">
                  {user.fullName}
                </span>
                <span
                  className="material-symbols-outlined text-tertiary text-[16px] shrink-0"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  verified
                </span>
              </div>
              <span className="font-body-md text-body-md text-on-surface-variant truncate">
                {user.studentId} • {user.university}
              </span>
            </div>
            <div className="flex flex-col items-end shrink-0">
              <span className="font-price-md text-price-md text-primary font-bold">
                {user.trustScore} ★
              </span>
              <span className="font-label-sm text-label-sm text-on-surface-variant">
                {user.totalRentals} rentals
              </span>
            </div>
          </div>

          {/* Subtle Student Pass Note */}
          <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-secondary-fixed text-on-secondary-fixed">
            <span
              className="material-symbols-outlined text-[18px] text-secondary shrink-0"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              confirmation_number
            </span>
            <p className="font-label-md text-label-md">
              Includes <span className="font-price-md text-price-md font-bold">₹99 / 3-month</span> Student Pass — zero platform fees on all campus rentals.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
