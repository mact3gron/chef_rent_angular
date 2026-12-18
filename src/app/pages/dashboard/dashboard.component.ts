import { Component, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Booking } from '../../booking';
import { BookingService } from '../../services/booking.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [DecimalPipe, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent {
  private bookingService = inject(BookingService);

  bookings = signal<Booking[]>([]);
  loading = signal(true);
  error = signal(false);

  constructor() {
    this.loadBookings();
  }

  // Foglalások betöltése
  async loadBookings() {
    this.loading.set(true);
    this.error.set(false);

    try {
      const data = await this.bookingService.getBookings();
      this.bookings.set(data);
    } catch (error) {
      console.error('Betöltési hiba:', error);
      this.error.set(true);
    } finally {
      this.loading.set(false);
    }
  }

  // Összes foglalás
  totalBookings = computed(() => {
    return this.bookings().length;
  });

  // Aktív foglalások
  activeBookings = computed(() => {
    return this.bookings().filter(
      booking => booking.status !== 'cancelled'
    ).length;
  });

  // Lemondott foglalások
  cancelledBookings = computed(() => {
    return this.bookings().filter(
      booking => booking.status === 'cancelled'
    ).length;
  });

  // Várható bevétel
  expectedRevenue = computed(() => {
    return this.bookings()
      .filter(booking => booking.status !== 'cancelled')
      .reduce((sum, booking) => sum + booking.totalPrice, 0);
  });
}
