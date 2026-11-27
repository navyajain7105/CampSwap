import { useState } from 'react';
import { initiateRazorpayPayment, PaymentOptions } from '../lib/razorpay';

export function useRazorpay() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSimulatedModal, setShowSimulatedModal] = useState(false);
  const [activePayment, setActivePayment] = useState<PaymentOptions | null>(null);

  const startPayment = (options: PaymentOptions) => {
    setIsProcessing(true);
    setActivePayment(options);

    const handledBySdk = initiateRazorpayPayment({
      ...options,
      onSuccess: (paymentId) => {
        setIsProcessing(false);
        setActivePayment(null);
        options.onSuccess(paymentId);
      },
      onFailure: (err) => {
        setIsProcessing(false);
        setActivePayment(null);
        if (options.onFailure) options.onFailure(err);
      },
    });

    // If real SDK didn't handle it, show interactive UPI modal
    if (handledBySdk === false) {
      setShowSimulatedModal(true);
      setIsProcessing(false);
    }
  };

  const completeSimulatedPayment = (upiApp: string = 'Google Pay') => {
    if (activePayment) {
      const simPaymentId = `pay_upi_${upiApp.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}`;
      setShowSimulatedModal(false);
      activePayment.onSuccess(simPaymentId);
      setActivePayment(null);
    }
  };

  const cancelSimulatedPayment = () => {
    setShowSimulatedModal(false);
    if (activePayment?.onFailure) {
      activePayment.onFailure('Student cancelled UPI checkout');
    }
    setActivePayment(null);
  };

  return {
    isProcessing,
    showSimulatedModal,
    activePayment,
    startPayment,
    completeSimulatedPayment,
    cancelSimulatedPayment,
  };
}
