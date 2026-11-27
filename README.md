# 🎒 CampSwap — Campus Peer Rental Marketplace

> **Hyper-local peer-to-peer student rental marketplace for university campuses in India.**
> Borrow textbooks, lab gear, calculators, formal wear, cameras, and appliances directly from verified seniors in your hostel.

---

## ⚡ Quick Start: How to Preview on Your Screen Right Now

Since you have zero coding experience, follow these 2 simple steps:

### Step 1: Open Terminal in this folder
Make sure you are in `c:\Users\asus\Downloads\campswap_campus_rental_marketplace`.

### Step 2: Start the Development Server
Run:
```bash
npm run dev
```

### Step 3: Open in Browser
Click or open the link displayed in your terminal (usually `http://localhost:5173`).
You will immediately see the complete CampSwap Progressive Web App running with live Indian campus dummy data!

---

## 📱 Progressive Web App (PWA) Features & Screens

CampSwap has been built pixel-perfect using the exact design system from your `stitch` folder:

1. **Authentication & Campus Verification Gate (`/auth`)**:
   - Strictly validates university student emails ending in `.ac.in`, `.edu.in`, or `.edu` (e.g. `aarav.sharma@cse.iitd.ac.in`).
   - Campus Merchant toggle for verified local shops (₹500/mo featured tier).
   - Showcases the **"Verified Campus Student"** badge with trust score (5.0 ★).
   - Highlights the ₹99 / 3-month Student Pass required for unlimited rentals.

2. **Home / Marketplace Feed (`/`)**:
   - Campus banner (`IIT Delhi Campus`) and real-time search bar.
   - Category filter pills: *All, Electronics, Formal Wear, Calculators & Lab Gear, Appliances, Books*.
   - **"Featured Campus Shops"** banner (*Campus Tech Hub - 10% off with Student Pass*).
   - Interactive card grid with 4:3 product photography, availability pills (Available / Rented), lender names, hostel wings, daily prices in ₹, and refundable micro-deposits in ₹.

3. **Item Detail & Booking Flow**:
   - Product photo hero card with pulsing "Available Now" badge and favorite button.
   - Lender profile with hostel and trust rating.
   - Interactive duration selector: **1 Day** (₹250), **3 Days** (₹700), or **1 Week** (₹1,500).
   - Automatic breakdown of (Rental Fee + Refundable UPI Micro-Deposit) and Total Payable.
   - **"Request to Rent"** button that opens the Razorpay UPI checkout simulator.

4. **List an Item Flow**:
   - "List in under 60 seconds • 0% Commission".
   - Photo upload dropzone with instant preview and change badge.
   - Form for title, category, daily price (₹), deposit (₹), hostel pickup point, and condition notes.
   - Celebratory confetti on publish!

5. **My Rentals Dashboard**:
   - **My Active Rentals Tab**: Shows ongoing rentals (Canon DSLR, Casio calculator), due dates, and deposit held badges.
   - **My Listed Items Tab**: Raymond Navy Blazer and Electric Kettle with instant availability toggle switches.
   - **Subscription Status Tab**: Status of the active ₹99 / 3-Month Student Pass with Razorpay renewal button.

6. **Live Chat & Meetup Coordination**:
   - Online lender avatar and instant encrypted campus line.
   - Hostel Meetup Card: **Hostel B - Main Security Gate** with time window (6:30 PM - 7:00 PM).
   - Interactive **Campus Map Navigator** modal showing hostel layout and security post.
   - 3-step progress tracker (*Requested -> Confirmed -> Handover OTP*).
   - **4-Digit Handover OTP Modal** (8492) with copy button.

7. **Return & Deposit Refund Flow**:
   - Escrow Protected status (#CS-8921).
   - Dual peer co-inspection checklist (scratch-free glass, power on, accessories included).
   - Direct button to release instant UPI refund or flag damage.

8. **Instant UPI Settlement Receipt**:
   - Pulsing glow ring confirmation.
   - Instant UPI 2.0 refund credited to `aarav@okhdfcbank`.
   - Transaction ID with copy button and full escrow deduction audit trail.

9. **Dispute & Damage Claim Flow**:
   - Escrow freeze banner (#DIS-4029, 11h countdown).
   - Side-by-side photo comparison (Pickup baseline vs. Return damage).
   - Mutual settlement recommendation or escalation to Hostel Council.

10. **Hostel Council Mediator Desk**:
    - Arbitrator profile: Kunal Verma (Technical & Welfare Secy).
    - Multi-Sig smart vault metrics (₹8,450 held, 3.8h SLA).
    - Council verdict tools: Fair settlement, dismiss claim, or 50/50 split.

---

## 🗄️ Setting Up Free Supabase (Database & Storage)

You can run CampSwap out of the box with zero setup because it includes a built-in mock database and local storage fallback. When you are ready to connect a real cloud database, follow these steps:

1. Go to [https://supabase.com](https://supabase.com) and create a free account.
2. Click **New Project** and name it `campswap`.
3. Open **SQL Editor** from the left sidebar.
4. Copy the entire contents of `supabase_schema.sql` (included in your project) and paste it into the SQL editor, then click **Run**.
   - This automatically creates the `profiles`, `rental_items`, `booking_requests`, `merchant_shops`, and `disputes` tables.
   - It enforces domain restrictions (`.ac.in`, `.edu.in`, `.edu`) on students.
   - It enables Row-Level Security (RLS) so only logged-in users can list items or book rentals.
   - It creates the `item-photos` storage bucket for uploaded item photos.
5. In Supabase, go to **Project Settings -> API** and copy:
   - **Project URL**
   - **Project API Anon Key**
6. Open `.env` in this project and replace:
   ```env
   VITE_SUPABASE_URL=https://your-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

---

## 💳 Connecting Razorpay (Indian Payments & UPI)

CampSwap includes clean payment hooks for Razorpay:
- ₹99 / 3-month Student Pass
- Refundable UPI Micro-Deposits (₹200 – ₹1,500)
- ₹500/month Featured Merchant Listing Fees

1. Create a free account at [https://razorpay.com](https://razorpay.com).
2. Go to **Settings -> API Keys** and generate a **Test Key ID** (starts with `rzp_test_...`).
3. Add it to your `.env` file:
   ```env
   VITE_RAZORPAY_KEY_ID=rzp_test_your_key_here
   ```
*(When no key is configured, CampSwap automatically opens a built-in interactive UPI payment modal supporting Google Pay, PhonePe, Paytm, and BHIM!)*

---

## 🚀 How to Deploy to Vercel or Netlify (Free Hosting)

### Option A: Deploy to Vercel (Recommended)
1. Push this folder to a GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "CampSwap initial release"
   git remote add origin https://github.com/your-username/campswap.git
   git push -u origin main
   ```
2. Log in to [Vercel](https://vercel.com) with GitHub.
3. Click **Add New -> Project** and select `campswap`.
4. Under **Environment Variables**, add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_RAZORPAY_KEY_ID`
5. Click **Deploy**. In under 60 seconds, your PWA is live on the internet with a free SSL domain!

### Option B: Deploy to Netlify
1. Log in to [Netlify](https://netlify.com).
2. Click **Add new site -> Import an existing project** from GitHub.
3. Set Build command to `npm run build` and Publish directory to `dist`.
4. Add your `.env` variables under Site Configuration.
5. Click **Deploy**.

---

## 📲 How to Install as an App on Your Phone (PWA)

CampSwap includes a valid `manifest.json` and a caching Service Worker (`sw.js`).

- **Android (Chrome)**: Open the deployed website link, tap the 3 dots in the top right, and tap **"Install App"** or **"Add to Home Screen"**. It installs as a native app icon on your phone!
- **iPhone (Safari)**: Open the link, tap the **Share** button (box with upward arrow), and select **"Add to Home Screen"**.
