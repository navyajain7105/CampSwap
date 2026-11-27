export type UserRole = 'student' | 'merchant' | 'admin';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string;
  role: UserRole;
  isVerifiedStudent: boolean;
  university: string;
  campus: string;
  hostel: string;
  roomNumber?: string;
  studentId?: string;
  trustScore: number;
  totalRentals: number;
  hasActivePass: boolean;
  passExpiryDate?: string;
  upiId?: string;
  phoneNumber?: string;
}

export type ItemCategory = 
  | 'All'
  | 'Electronics'
  | 'Formal Wear'
  | 'Calculators & Lab Gear'
  | 'Appliances'
  | 'Books'
  | 'Other'
  | (string & {});

export interface RentalItem {
  id: string;
  title: string;
  category: ItemCategory;
  customCategory?: string;
  description?: string;
  dailyPrice: number;
  threeDayPrice?: number;
  weeklyPrice: number;
  depositPrice: number;
  photoUrl: string;
  lenderId: string;
  lenderName: string;
  lenderHostel: string;
  lenderRating: number;
  lenderAvatar: string;
  isAvailable: boolean;
  pickupPoint: string;
  conditionNotes: string;
  specs?: string;
  whatsIncluded?: string[];
  campus: string;
  featured?: boolean;
  createdAt: string;
}

export type RentalDuration = '1 Day' | '2 Days' | '3 Days' | '4 Days' | '5 Days' | '1 Week' | string;

export type BookingStatus = 
  | 'requested'
  | 'confirmed'
  | 'active'
  | 'return_pending'
  | 'completed'
  | 'disputed';

export interface BookingRequest {
  id: string;
  itemId: string;
  itemTitle: string;
  itemPhoto: string;
  renterId: string;
  renterName: string;
  renterAvatar: string;
  renterHostel: string;
  lenderId: string;
  lenderName: string;
  lenderAvatar: string;
  lenderHostel: string;
  duration: RentalDuration;
  rentalDays?: number;
  rentalFee: number;
  depositPrice: number;
  totalPayable: number;
  discountAmount?: number;
  status: BookingStatus;
  pickupLocation: string;
  pickupTime: string;
  dueDate: string;
  handoverOtp: string;
  returnOtp?: string;
  handoverPhotos?: string[];
  handoverVideo?: string;
  handoverVerifiedAt?: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: 'renter' | 'lender' | 'system';
  content: string;
  timestamp: string;
  isOtpNotice?: boolean;
  mediaPhotos?: string[];
  mediaVideo?: string;
}

export interface DisputeClaim {
  id: string;
  bookingId: string;
  itemId: string;
  itemTitle: string;
  itemPhoto: string;
  renterName: string;
  renterHostel: string;
  lenderName: string;
  lenderHostel: string;
  escrowAmount: number;
  claimedDeduction: number;
  refundToRenter: number;
  category: string;
  description: string;
  pickupPhotoUrl: string;
  returnPhotoUrl: string;
  status: 'open' | 'council_review' | 'resolved' | 'settled';
  createdAt: string;
  hoursRemaining: number;
}

export interface SettlementReceipt {
  id: string;
  bookingId: string;
  itemTitle: string;
  renterName: string;
  lenderName: string;
  depositPaid: number;
  rentalFee: number;
  deductions: number;
  refundedAmount: number;
  refundUpiId: string;
  transactionId: string;
  timestamp: string;
  status: 'settled';
}
