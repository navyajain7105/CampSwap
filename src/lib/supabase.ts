import { createClient } from '@supabase/supabase-js';
import { RentalItem, BookingRequest, UserProfile, ChatMessage } from '../types';
import { INITIAL_ITEMS, INITIAL_BOOKINGS, CURRENT_USER, getDefaultChatMessages } from '../data/mockData';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://xyzcompany.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'public-anon-key-placeholder';

export const isConfigured = Boolean(
  import.meta.env.VITE_SUPABASE_URL && 
  import.meta.env.VITE_SUPABASE_ANON_KEY &&
  !import.meta.env.VITE_SUPABASE_URL.includes('xyzcompany')
);

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * Validates that student emails strictly belong to approved university domains
 * (e.g. .edu, .ac.in, or .edu.in)
 */
export function isAllowedCampusEmail(email: string): boolean {
  const studentEmailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.(edu|ac\.in|edu\.in)$/i;
  return studentEmailRegex.test(email.trim());
}

/**
 * General email check for Campus Merchants
 */
export function isGeneralEmail(email: string): boolean {
  const generalEmailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return generalEmailRegex.test(email.trim());
}

// Local Storage Keys for offline / demo mode
const STORAGE_ITEMS_KEY = 'campswap_items';
const STORAGE_BOOKINGS_KEY = 'campswap_bookings';
const STORAGE_USER_KEY = 'campswap_user';
const STORAGE_CHATS_KEY = 'campswap_chats';

export const db = {
  getItems: async (): Promise<RentalItem[]> => {
    if (isConfigured) {
      const { data, error } = await supabase
        .from('rental_items')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) return data as RentalItem[];
    }
    const saved = localStorage.getItem(STORAGE_ITEMS_KEY);
    return saved ? JSON.parse(saved) : INITIAL_ITEMS;
  },

  createItem: async (item: Omit<RentalItem, 'id' | 'createdAt'>): Promise<RentalItem> => {
    const newItem: RentalItem = {
      ...item,
      id: 'item_' + Date.now(),
      createdAt: new Date().toISOString(),
    };

    if (isConfigured) {
      await supabase.from('rental_items').insert([newItem]);
    }

    const current = await db.getItems();
    const updated = [newItem, ...current];
    localStorage.setItem(STORAGE_ITEMS_KEY, JSON.stringify(updated));
    return newItem;
  },

  toggleItemAvailability: async (id: string, isAvailable: boolean): Promise<void> => {
    if (isConfigured) {
      await supabase
        .from('rental_items')
        .update({ is_available: isAvailable })
        .eq('id', id);
    }
    const current = await db.getItems();
    const updated = current.map((it) => (it.id === id ? { ...it, isAvailable } : it));
    localStorage.setItem(STORAGE_ITEMS_KEY, JSON.stringify(updated));
  },

  getBookings: async (): Promise<BookingRequest[]> => {
    if (isConfigured) {
      const { data, error } = await supabase
        .from('booking_requests')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) return data as BookingRequest[];
    }
    const saved = localStorage.getItem(STORAGE_BOOKINGS_KEY);
    return saved ? JSON.parse(saved) : INITIAL_BOOKINGS;
  },

  createBooking: async (booking: Omit<BookingRequest, 'id' | 'createdAt'>): Promise<BookingRequest> => {
    const newBooking: BookingRequest = {
      ...booking,
      id: 'CS-' + Math.floor(1000 + Math.random() * 9000),
      createdAt: new Date().toISOString(),
    };

    if (isConfigured) {
      await supabase.from('booking_requests').insert([newBooking]);
    }

    const current = await db.getBookings();
    const updated = [newBooking, ...current];
    localStorage.setItem(STORAGE_BOOKINGS_KEY, JSON.stringify(updated));
    return newBooking;
  },

  getUser: (): UserProfile => {
    const saved = localStorage.getItem(STORAGE_USER_KEY);
    return saved ? JSON.parse(saved) : CURRENT_USER;
  },

  updateUser: (updates: Partial<UserProfile>): UserProfile => {
    const current = db.getUser();
    const updated = { ...current, ...updates };
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(updated));
    return updated;
  },

  getChatMessages: (booking: BookingRequest): ChatMessage[] => {
    try {
      const saved = localStorage.getItem(STORAGE_CHATS_KEY);
      if (saved) {
        const allChats = JSON.parse(saved);
        if (allChats[booking.id] && Array.isArray(allChats[booking.id]) && allChats[booking.id].length > 0) {
          return allChats[booking.id];
        }
      }
    } catch (e) {
      console.error('Error reading chat messages from storage', e);
    }
    const defaultMsgs = getDefaultChatMessages(booking);
    db.saveAllChatMessages(booking.id, defaultMsgs);
    return defaultMsgs;
  },

  saveChatMessage: (bookingId: string, message: ChatMessage): void => {
    try {
      const saved = localStorage.getItem(STORAGE_CHATS_KEY);
      const allChats = saved ? JSON.parse(saved) : {};
      const current = allChats[bookingId] || [];
      allChats[bookingId] = [...current, message];
      localStorage.setItem(STORAGE_CHATS_KEY, JSON.stringify(allChats));
    } catch (e) {
      console.error('Error saving chat message', e);
    }
  },

  saveAllChatMessages: (bookingId: string, messages: ChatMessage[]): void => {
    try {
      const saved = localStorage.getItem(STORAGE_CHATS_KEY);
      const allChats = saved ? JSON.parse(saved) : {};
      allChats[bookingId] = messages;
      localStorage.setItem(STORAGE_CHATS_KEY, JSON.stringify(allChats));
    } catch (e) {
      console.error('Error saving all chat messages', e);
    }
  },
};
