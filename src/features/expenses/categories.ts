import { BedDouble, Bus, CircleEllipsis, ShoppingBag, Ticket, Utensils, type LucideIcon } from 'lucide-react';

export const CATEGORY_IDS = ['transportation', 'accommodation', 'food', 'activities', 'shopping', 'misc'] as const;
export type Category = (typeof CATEGORY_IDS)[number];

export const CATEGORIES: Record<Category, { label: string; icon: LucideIcon }> = {
  transportation: { label: 'Travel', icon: Bus },
  accommodation: { label: 'Stay', icon: BedDouble },
  food: { label: 'Food', icon: Utensils },
  activities: { label: 'Activities', icon: Ticket },
  shopping: { label: 'Shopping', icon: ShoppingBag },
  misc: { label: 'Other', icon: CircleEllipsis },
};

export const PAYMENT_IDS = ['upi', 'card', 'cash', 'other'] as const;
export type PaymentMethod = (typeof PAYMENT_IDS)[number];
export const PAYMENTS: Record<PaymentMethod, string> = { upi: 'UPI', card: 'Card', cash: 'Cash', other: 'Other' };
