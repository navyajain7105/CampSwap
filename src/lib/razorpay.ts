declare global {
  interface Window {
    Razorpay: any;
  }
}

export interface PaymentOptions {
  amount: number; // in INR (₹)
  title: string;
  description: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  notes?: Record<string, string>;
  onSuccess: (paymentId: string) => void;
  onFailure?: (error: any) => void;
}

export const razorpayKeyId = import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_placeholder';

/**
 * Initiates Razorpay payment or returns simulation callback
 */
export function initiateRazorpayPayment(options: PaymentOptions) {
  const isRealRazorpay = Boolean(
    import.meta.env.VITE_RAZORPAY_KEY_ID && 
    !import.meta.env.VITE_RAZORPAY_KEY_ID.includes('placeholder')
  );

  if (isRealRazorpay && typeof window !== 'undefined' && window.Razorpay) {
    const rzpOptions = {
      key: razorpayKeyId,
      amount: options.amount * 100, // Razorpay takes amounts in paise
      currency: 'INR',
      name: 'CampSwap',
      description: options.description,
      image: '/favicon.svg',
      prefill: {
        name: options.prefill?.name || 'Aarav Sharma',
        email: options.prefill?.email || 'aarav.sharma@cse.iitd.ac.in',
        contact: options.prefill?.contact || '9876543210',
      },
      theme: {
        color: '#00685f', // CampSwap primary teal
      },
      handler: function (response: any) {
        options.onSuccess(response.razorpay_payment_id || `pay_sim_${Date.now()}`);
      },
      modal: {
        ondismiss: function () {
          if (options.onFailure) options.onFailure('Payment dismissed by student');
        },
      },
    };

    const rzp = new window.Razorpay(rzpOptions);
    rzp.open();
    return;
  }

  // If in demo/sandbox mode without production keys, return a signal to open internal UPI simulation
  return false;
}
