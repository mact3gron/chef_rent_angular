import { Injectable } from '@angular/core';
import { signInAnonymously } from 'firebase/auth';
import { ref, push, get } from 'firebase/database';
import { auth, database } from '../firebase.config';
import { Booking } from '../booking';

@Injectable({
  providedIn: 'root'
})

export class BookingService {

  // Névtelen bejelentkezés
  private async getUserId(): Promise<string> {

    await auth.authStateReady();

    if (auth.currentUser) {
      return auth.currentUser.uid;
    }

    const result = await signInAnonymously(auth);

    return result.user.uid;
  }

  // Új foglalás mentése
  async saveBooking(booking: Booking): Promise<void> {

    const userId = await this.getUserId();

    const bookingRef = ref(database, `bookings/${userId}`);

    await push(bookingRef, booking);
  }

  // Mentett foglalások lekérdezése
  async getBookings(): Promise<Booking[]> {

    const userId = await this.getUserId();

    const bookingRef = ref(database, `bookings/${userId}`);

    const snapshot = await get(bookingRef);

    if (!snapshot.exists()) {
      return [];
    }

    const data = snapshot.val() as Record<string, Booking>;

    return Object.entries(data).map(([id, booking]) => ({
      ...booking,
      id
    }));
  }
}
