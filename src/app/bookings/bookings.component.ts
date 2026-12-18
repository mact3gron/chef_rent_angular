import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Booking, BookingStatus } from '../booking';
import { BookingService } from '../services/booking.service';

@Component({
  selector: 'app-bookings',
  standalone: true,
  imports: [DatePipe, DecimalPipe, RouterLink],
  templateUrl: './bookings.component.html',
  styleUrl: './bookings.component.css'
})
export class BookingsComponent {
  private bookingService = inject(BookingService);

  bookings = signal<Booking[]>([]);
  loading = signal(true);
  saving = signal(false);
  error = signal(false);

  selectedStatus = signal('all');

  successMessage = signal('');
  errorMessage = signal('');

  constructor() {
    this.loadBookings();
  }

  // Foglalások betöltése
  async loadBookings() {
    this.loading.set(true);
    this.error.set(false);
    this.errorMessage.set('');

    try {
      const data = await this.bookingService.getBookings();

      data.sort((a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
      );

      this.bookings.set(data);
    } catch (error) {
      console.error('Betöltési hiba:', error);
      this.error.set(true);
      this.errorMessage.set('A foglalások betöltése sikertelen.');
    } finally {
      this.loading.set(false);
    }
  }

  // Szűrés állapot alapján
  filteredBookings = computed(() => {
    const status = this.selectedStatus();

    if (status === 'all') {
      return this.bookings();
    }

    return this.bookings().filter(
      booking => (booking.status ?? 'pending') === status
    );
  });

  // Szűrő törlése
  resetFilter() {
    this.selectedStatus.set('all');
  }

  // Összes foglalás
  totalBookings = computed(() => {
    return this.bookings().length;
  });

  // Függőben lévő foglalások
  pendingBookings = computed(() => {
    return this.bookings().filter(
      booking => (booking.status ?? 'pending') === 'pending'
    ).length;
  });

  // Megerősített foglalások
  confirmedBookings = computed(() => {
    return this.bookings().filter(
      booking => booking.status === 'confirmed'
    ).length;
  });

  // Lemondott foglalások
  cancelledBookings = computed(() => {
    return this.bookings().filter(
      booking => booking.status === 'cancelled'
    ).length;
  });

  // Aktív foglalások értéke
  totalRevenue = computed(() => {
    return this.bookings()
      .filter(booking => booking.status !== 'cancelled')
      .reduce((sum, booking) => sum + booking.totalPrice, 0);
  });

  // Állapot magyarul
  getStatusText(status?: BookingStatus): string {
    switch (status) {
      case 'confirmed':
        return 'Megerősítve';

      case 'cancelled':
        return 'Lemondva';

      default:
        return 'Függőben';
    }
  }

  // Állapot módosítása
  async updateStatus(booking: Booking, status: BookingStatus) {
    if (!booking.id || this.saving()) {
      return;
    }

    this.saving.set(true);
    this.successMessage.set('');
    this.errorMessage.set('');

    try {
      await this.bookingService.updateBooking(booking.id, {
        status: status
      });

      this.bookings.update(bookings =>
        bookings.map(item =>
          item.id === booking.id
            ? { ...item, status }
            : item
        )
      );

      this.successMessage.set('A foglalás állapota megváltozott.');
    } catch (error) {
      console.error('Módosítási hiba:', error);
      this.errorMessage.set('Az állapot módosítása sikertelen.');
    } finally {
      this.saving.set(false);
    }
  }

  // Foglalás törlése
  async deleteBooking(booking: Booking) {
    if (!booking.id || this.saving()) {
      return;
    }

    const confirmed = confirm(
      `Biztosan törlöd ${booking.chefName} foglalását?`
    );

    if (!confirmed) {
      return;
    }

    this.saving.set(true);
    this.successMessage.set('');
    this.errorMessage.set('');

    try {
      await this.bookingService.deleteBooking(booking.id);

      this.bookings.update(bookings =>
        bookings.filter(item => item.id !== booking.id)
      );

      this.successMessage.set('A foglalás törölve lett.');
    } catch (error) {
      console.error('Törlési hiba:', error);
      this.errorMessage.set('A foglalás törlése sikertelen.');
    } finally {
      this.saving.set(false);
    }
  }
}
