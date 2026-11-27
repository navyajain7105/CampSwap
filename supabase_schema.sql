-- ==============================================================================
-- CAMPSWAP: HYPER-LOCAL CAMPUS PEER RENTAL MARKETPLACE
-- SUPABASE POSTGRESQL DATABASE SCHEMA & ROW-LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. User Profiles Table
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    avatar_url TEXT,
    role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'merchant', 'admin')),
    is_verified_student BOOLEAN DEFAULT FALSE,
    university TEXT DEFAULT 'IIT Delhi',
    campus TEXT DEFAULT 'IIT Delhi Main Campus',
    hostel TEXT,
    room_number TEXT,
    student_id TEXT,
    trust_score NUMERIC(3, 2) DEFAULT 5.0,
    total_rentals INTEGER DEFAULT 0,
    has_active_pass BOOLEAN DEFAULT FALSE,
    pass_expiry_date TIMESTAMPTZ,
    upi_id TEXT,
    phone_number TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    -- Domain restriction constraint for student accounts (.ac.in, .edu.in, .edu)
    CONSTRAINT check_student_domain CHECK (
        role != 'student' OR 
        email ~* '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.(edu|ac\.in|edu\.in)$'
    )
);

-- 3. Rental Items Table
CREATE TABLE IF NOT EXISTS public.rental_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN (
        'Electronics', 
        'Formal Wear', 
        'Calculators & Lab Gear', 
        'Appliances', 
        'Books'
    )),
    daily_price NUMERIC(10, 2) NOT NULL CHECK (daily_price > 0),
    weekly_price NUMERIC(10, 2) NOT NULL CHECK (weekly_price >= daily_price),
    deposit_price NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (deposit_price >= 0),
    photo_url TEXT NOT NULL,
    pickup_point TEXT NOT NULL,
    condition_notes TEXT,
    specs TEXT,
    whats_included TEXT[],
    is_available BOOLEAN DEFAULT TRUE,
    campus TEXT NOT NULL DEFAULT 'IIT Delhi',
    featured BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Booking Requests & Escrow Table
CREATE TABLE IF NOT EXISTS public.booking_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_code TEXT NOT NULL UNIQUE,
    item_id UUID NOT NULL REFERENCES public.rental_items(id) ON DELETE CASCADE,
    renter_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    duration TEXT NOT NULL CHECK (duration IN ('1 Day', '3 Days', '1 Week')),
    rental_fee NUMERIC(10, 2) NOT NULL,
    deposit_held NUMERIC(10, 2) NOT NULL,
    total_payable NUMERIC(10, 2) NOT NULL,
    status TEXT NOT NULL DEFAULT 'requested' CHECK (status IN (
        'requested',
        'confirmed',
        'active',
        'return_pending',
        'completed',
        'disputed'
    )),
    pickup_location TEXT NOT NULL,
    pickup_time TEXT NOT NULL,
    due_date TIMESTAMPTZ,
    handover_otp VARCHAR(6) NOT NULL,
    return_otp VARCHAR(6),
    razorpay_payment_id TEXT,
    refund_upi_id TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Merchant Partner Listings Table
CREATE TABLE IF NOT EXISTS public.merchant_shops (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    shop_name TEXT NOT NULL,
    gst_number TEXT,
    campus_location TEXT NOT NULL,
    monthly_featured_fee NUMERIC(10, 2) DEFAULT 500.00,
    subscription_status TEXT DEFAULT 'active' CHECK (subscription_status IN ('active', 'past_due', 'cancelled')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Disputes & Hostel Council Review Table
CREATE TABLE IF NOT EXISTS public.disputes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    claim_code TEXT NOT NULL UNIQUE,
    booking_id UUID NOT NULL REFERENCES public.booking_requests(id) ON DELETE CASCADE,
    item_id UUID NOT NULL REFERENCES public.rental_items(id) ON DELETE CASCADE,
    complainant_id UUID NOT NULL REFERENCES public.profiles(id),
    respondent_id UUID NOT NULL REFERENCES public.profiles(id),
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    escrow_amount NUMERIC(10, 2) NOT NULL,
    claimed_deduction NUMERIC(10, 2) NOT NULL,
    refund_to_renter NUMERIC(10, 2) NOT NULL,
    pickup_photo_url TEXT,
    return_photo_url TEXT,
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'council_review', 'resolved', 'settled')),
    mediator_notes TEXT,
    resolved_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- ROW-LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rental_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.merchant_shops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.disputes ENABLE ROW LEVEL SECURITY;

-- Profiles: Anyone can view verified campus profiles; users can update their own
CREATE POLICY "Public profiles are viewable by campus users" 
ON public.profiles FOR SELECT USING (true);

CREATE POLICY "Users can update their own profile" 
ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Rental Items: Anyone can browse; only authenticated students/merchants can create
CREATE POLICY "Anyone can view rental items" 
ON public.rental_items FOR SELECT USING (true);

CREATE POLICY "Authenticated users can create items" 
ON public.rental_items FOR INSERT WITH CHECK (auth.uid() = lender_id);

CREATE POLICY "Lenders can update their own items" 
ON public.rental_items FOR UPDATE USING (auth.uid() = lender_id);

CREATE POLICY "Lenders can delete their own items" 
ON public.rental_items FOR DELETE USING (auth.uid() = lender_id);

-- Booking Requests: Renter and Lender can view and manage their bookings
CREATE POLICY "Users can view bookings they are part of" 
ON public.booking_requests FOR SELECT 
USING (auth.uid() = renter_id OR auth.uid() IN (
    SELECT lender_id FROM public.rental_items WHERE id = public.booking_requests.item_id
));

CREATE POLICY "Authenticated students can request bookings" 
ON public.booking_requests FOR INSERT 
WITH CHECK (auth.uid() = renter_id);

-- ==============================================================================
-- STORAGE BUCKET FOR RENTAL PHOTOS
-- ==============================================================================
-- Run in Supabase SQL editor to create the item-photos bucket
INSERT INTO storage.buckets (id, name, public) 
VALUES ('item-photos', 'item-photos', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Item photos are publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'item-photos');

CREATE POLICY "Authenticated users can upload item photos"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'item-photos' AND auth.role() = 'authenticated');
