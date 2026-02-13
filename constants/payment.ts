import type { PaymentMethod } from '@/types';

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  paymaya: 'PayMaya',
  gcash: 'GCash',
  cash: 'Cash',
};

export const PAYMENT_METHODS: PaymentMethod[] = ['paymaya', 'gcash', 'cash'];
