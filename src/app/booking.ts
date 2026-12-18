export type BookingStatus = 'pending' | 'confirmed' | 'cancelled';

export interface Booking {
  id?: string;
  chefId: number;
  chefName: string;
  customerName?: string;
  days: number;
  dailyRate?: number;
  baseFee?: number;
  totalPrice: number;
  status?: BookingStatus;
  createdAt: string;
}
