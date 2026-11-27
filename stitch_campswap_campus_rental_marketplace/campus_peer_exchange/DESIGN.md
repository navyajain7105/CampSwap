---
name: Campus Peer Exchange
colors:
  surface: '#faf8ff'
  surface-dim: '#d2d9f4'
  surface-bright: '#faf8ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f3ff'
  surface-container: '#eaedff'
  surface-container-high: '#e2e7ff'
  surface-container-highest: '#dae2fd'
  on-surface: '#131b2e'
  on-surface-variant: '#3d4947'
  inverse-surface: '#283044'
  inverse-on-surface: '#eef0ff'
  outline: '#6d7a77'
  outline-variant: '#bcc9c6'
  surface-tint: '#006a61'
  primary: '#00685f'
  on-primary: '#ffffff'
  primary-container: '#008378'
  on-primary-container: '#f4fffc'
  inverse-primary: '#6bd8cb'
  secondary: '#006398'
  on-secondary: '#ffffff'
  secondary-container: '#5bb8fe'
  on-secondary-container: '#00476e'
  tertiary: '#006947'
  on-tertiary: '#ffffff'
  tertiary-container: '#00855b'
  on-tertiary-container: '#f5fff6'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#89f5e7'
  primary-fixed-dim: '#6bd8cb'
  on-primary-fixed: '#00201d'
  on-primary-fixed-variant: '#005049'
  secondary-fixed: '#cce5ff'
  secondary-fixed-dim: '#93ccff'
  on-secondary-fixed: '#001d31'
  on-secondary-fixed-variant: '#004b73'
  tertiary-fixed: '#6ffbbe'
  tertiary-fixed-dim: '#4edea3'
  on-tertiary-fixed: '#002113'
  on-tertiary-fixed-variant: '#005236'
  background: '#faf8ff'
  on-background: '#131b2e'
  surface-variant: '#dae2fd'
typography:
  display-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 44px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
  price-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: '700'
    lineHeight: 24px
    letterSpacing: -0.01em
  price-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '700'
    lineHeight: 20px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
    letterSpacing: 0.02em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  margin: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

## Brand & Style

This design system is built for a mobile-first, peer-to-peer campus rental marketplace in India, tailored to university students who need affordable, short-term access to textbooks, electronics, cycles, and dorm essentials. The visual language balances **Minimalism** with **Corporate / Modern** clarity—prioritizing immediate trust, effortless scanning, and approachable warmth.

- **Personality:** Student-friendly, trustworthy, transparent, and energetic.
- **Emotional Response:** Confidence in peer-to-peer transactions, clarity around pricing and security deposits, and ease of discovery on the go.
- **Visual Direction:** Crisp white surfaces (`#FFFFFF`) layered over a soft cool gray canvas (`#F8FAFC`), anchored by vibrant teal and trust blue accents. Generous whitespace, rounded card containers, and clear typographic hierarchy for Indian Rupee (`₹`) pricing ensure listings feel organized and reliable rather than cluttered.

## Colors

The palette uses a light-mode-first approach designed for high legibility in bright outdoor campus environments and quick mobile scanning.

- **Primary (`#0D9488` Vibrant Teal):** Used for primary actions (e.g., "Rent Now", "List Item"), active bottom navigation states, and key interactive highlights.
- **Secondary (`#0284C7` Trust Blue):** Used for secondary actions, informational links, campus verification prompts, and interactive filters.
- **Neutral & Surfaces:** Dark slate (`#0F172A`) serves as the primary text color for maximum contrast, paired with muted slate (`#475569` / `#64748B`) for secondary metadata. Listings sit on crisp white cards (`#FFFFFF`) over a soft cool gray background (`#F8FAFC`), separated by subtle `#E2E8F0` borders.
- **Semantic Accents:**
  - **Verified & Available (`#10B981` Emerald Green):** Applied to student ID verification badges, "Available Now" status pills, and successful booking confirmations.
  - **Deposits & Warnings (`#F59E0B` Amber):** Reserved for refundable security deposit callouts, due-date reminders, and caution states.

## Typography

The typography pairs **Plus Jakarta Sans** for approachable, geometric headlines and pricing with **Inter** for crisp, utilitarian body copy and UI labels.

- **Price Hierarchy (`₹`):** Indian Rupee amounts use `price-lg` or `price-md` in bold Plus Jakarta Sans with tabular numerals (`font-variant-numeric: tabular-nums`) so daily/weekly rates align cleanly across listing grids. Rental duration units (e.g., `/day`, `/week`) step down to `body-md` in muted slate.
- **Responsive Scaling:** `display-lg` scales down to `display-lg-mobile` (28px) on viewports under 640px to prevent awkward wrapping on compact phone screens.

## Layout & Spacing

This design system uses a **mobile-first fluid grid** that adapts seamlessly to tablet and desktop viewports:

- **Mobile (< 640px):** 4-column fluid grid with `1rem` (16px) outer margins and `1rem` gutters. A persistent bottom navigation bar (`64px` height + safe area inset) anchors primary navigation, with `space-xl` bottom padding on scrollable feeds so content is never obscured.
- **Tablet (640px – 1024px):** 8-column fluid grid with `1.5rem` (24px) outer margins and `1rem` gutters. Listing cards reflow from 1–2 columns into 2–3 columns.
- **Desktop (> 1024px):** 12-column fluid grid capped at a `1200px` max-width container, centered with `1.5rem` gutters. The bottom navigation bar transitions to a clean top header bar.

## Elevation & Depth

Hierarchy is established through a combination of **tonal surface contrast**, **low-contrast borders**, and **soft ambient shadows**:

- **Canvas vs. Card:** The `#F8FAFC` background creates a gentle recessed stage, allowing `#FFFFFF` cards to stand out naturally without heavy drop shadows.
- **Subtle Borders:** Interactive cards and containers use a `1px solid #E2E8F0` border to maintain crisp edges on high-DPI mobile screens.
- **Ambient Shadows:** Elevated cards, floating action buttons, and the mobile bottom navigation bar use extra-diffused, low-opacity shadows (`0 4px 16px -2px rgba(15, 23, 42, 0.06)`) tinted with dark slate. Modals and bottom sheets use a slightly deeper shadow (`0 12px 32px -4px rgba(15, 23, 42, 0.12)`) paired with a subtle dark backdrop scrim.

## Shapes

The shape language is **Rounded**, creating a friendly, approachable feel suited for a student community:

- **Cards & Containers:** Primary listing cards and modal sheets use `rounded-2xl` (`1rem` / `16px`–`24px`) corners, paired with `1px` subtle borders.
- **Inputs & Buttons:** Action buttons and form fields use `0.5rem` (`8px`) to `0.75rem` (`12px`) corner radii for a modern, tactile touch target.
- **Badges & Chips:** Status pills (verified student, available now, deposit required) and category filter chips use full pill rounding (`9999px`) to distinguish metadata from rectangular containers.

## Components

- **Buttons:**
  - *Primary:* Solid `#0D9488` fill, `#FFFFFF` text (`label-lg`), `44px`–`48px` minimum height for comfortable mobile tapping, `0.75rem` radius.
  - *Secondary:* `#FFFFFF` fill with `1px solid #0284C7` border and `#0284C7` text, or soft `#E0F2FE` tint for low-emphasis actions.
- **Listing Cards:** Crisp `#FFFFFF` background, `rounded-2xl` corners, `1px solid #E2E8F0` border, and soft ambient shadow. Features a `4:3` or `1:1` product image with a top-left emerald (`#10B981`) "Verified" badge, clear `₹` price hierarchy (`price-md`), item title (`headline-sm` truncated to 2 lines), and an amber (`#F59E0B`) deposit pill when applicable.
- **Chips:** Pill-shaped category filters (e.g., "Textbooks", "Electronics", "Cycles") with `#FFFFFF` background and `#E2E8F0` border in default state; `#0D9488` fill with `#FFFFFF` text when selected.
- **Input Fields:** `48px` height, `#FFFFFF` background, `1px solid #CBD5E1` border, `0.75rem` radius, and `#0D9488` focus ring. Search bars include a leading magnifying glass icon and optional campus-filter pill.
- **Checkboxes & Radio Buttons:** `20px` touch-friendly controls with `0.375rem` radius for checkboxes and full circle for radios, using `#0D9488` fill when checked.
- **Lists:** Clean `#FFFFFF` rows separated by `1px solid #F1F5F9` dividers, with `space-md` vertical padding for rental history, chat threads, and campus pickup locations.
- **Mobile Bottom Navigation Bar:** Fixed `#FFFFFF` bar with top `1px solid #E2E8F0` border and soft upward shadow. Houses 4–5 items (Home, Search, List Item, Messages, Profile) with `#0D9488` active icon/label states and `#64748B` inactive states.