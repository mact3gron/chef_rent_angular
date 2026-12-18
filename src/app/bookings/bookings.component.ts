import { Component, computed, inject, input, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { BookingService } from '../services/booking.service';
import { Booking, BookingStatus } from '../booking';
import { Chef } from '../models/chef';

@Component({
  selector: 'app-bookings',
  standalone: true,
  imports: [DatePipe, DecimalPipe],
  templateUrl: './bookings.component.html',
  styleUrl: './bookings.component.css'
})
export class BookingsComponent {
  private bookingService = inject(BookingService);

  // Szakácslista átvétele
  chefs = input<Chef[]>([]);

  // Foglalások
  bookings = signal<Booking[]>([]);
  statusFilter = signal('all');

  // Állapotok
  loading = signal(false);
  saving = signal(false);

  // Visszajelzések
  errorMessage = signal('');
  successMessage = signal('');

  constructor() {
    this.loadBookings();
  }

  // Foglalások betöltése
  async loadBookings() {
    this.loading.set(true);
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
      this.errorMessage.set('Nem sikerült betölteni a foglalásokat.');
    } finally {
      this.loading.set(false);
    }
  }

  // Foglalások szűrése állapot szerint
  filteredBookings = computed(() => {
    const status = this.statusFilter();

    return this.bookings().filter(booking =>
      status === 'all' || booking.status === status
    );
  });

  // Összes foglalás száma
  totalBookings = computed(() => {
    return this.bookings().length;
  });

  // Függőben lévő foglalások száma
  pendingBookings = computed(() => {
    return this.bookings().filter(
      booking => booking.status === 'pending'
    ).length;
  });

  // Megerősített foglalások száma
  confirmedBookings = computed(() => {
    return this.bookings().filter(
      booking => booking.status === 'confirmed'
    ).length;
  });

  // Lemondott foglalások száma
  cancelledBookings = computed(() => {
    return this.bookings().filter(
      booking => booking.status === 'cancelled'
    ).length;
  });

  // Aktív foglalások összesített értéke
  totalAmount = computed(() => {
    return this.bookings()
      .filter(booking => booking.status !== 'cancelled')
      .reduce((sum, booking) => sum + booking.totalPrice, 0);
  });

  // Állapot magyar megnevezése
  getStatusName(status?: BookingStatus): string {
    switch (status) {
      case 'confirmed':
        return 'Megerősítve';

      case 'cancelled':
        return 'Lemondva';

      default:
        return 'Függőben';
    }
  }

  // Állapothoz tartozó Bootstrap szín
  getStatusClass(status?: BookingStatus): string {
    switch (status) {
      case 'confirmed':
        return 'badge bg-success';

      case 'cancelled':
        return 'badge bg-danger';

      default:
        return 'badge bg-warning text-dark';
    }
  }

  // Foglalás állapotának módosítása
  async updateStatus(booking: Booking, status: BookingStatus) {
    if (!booking.id || this.saving() || this.loading()) return;

    this.clearMessages();
    this.saving.set(true);

    try {
      await this.bookingService.updateBooking(booking.id, {
        status: status
      });

      this.successMessage.set('A foglalás állapota sikeresen módosult.');
      await this.loadBookings();
    } catch (error) {
      console.error('Állapotmódosítási hiba:', error);
      this.errorMessage.set('Nem sikerült módosítani az állapotot.');
    } finally {
      this.saving.set(false);
    }
  }

  // Bérlési napok módosítása
  async updateDays(booking: Booking, daysText: string) {
    if (!booking.id || this.saving() || this.loading()) return;

    this.clearMessages();

    const days = Number(daysText);

    if (!Number.isInteger(days) || days < 1) {
      this.errorMessage.set('Legalább 1 egész napot kell megadni!');
      return;
    }

    // Korábbi foglalások hiányzó díjainak kezelése
    const chef = this.chefs().find(
      chef => chef.id === booking.chefId
    );

    const baseFee = booking.baseFee ?? chef?.base_fee;
    const dailyRate = booking.dailyRate ?? chef?.daily_rate;

    if (baseFee === undefined || dailyRate === undefined) {
      this.errorMessage.set('A szakács díjadatai nem érhetők el.');
      return;
    }

    // Teljes bérleti díj újraszámítása
    const totalPrice = baseFee + dailyRate * days;

    if (!Number.isFinite(totalPrice)) {
      this.errorMessage.set('A bérleti díj nem számítható ki.');
      return;
    }

    this.saving.set(true);

    try {
      await this.bookingService.updateBooking(booking.id, {
        days,
        baseFee,
        dailyRate,
        totalPrice
      });

      this.successMessage.set('A bérlési napok sikeresen módosultak.');
      await this.loadBookings();
    } catch (error) {
      console.error('Módosítási hiba:', error);
      this.errorMessage.set('Nem sikerült módosítani a foglalást.');
    } finally {
      this.saving.set(false);
    }
  }

  // Foglalás végleges törlése
  async deleteBooking(booking: Booking) {
    if (!booking.id || this.saving() || this.loading()) return;

    const confirmation = confirm(
      `Biztosan törölni szeretnéd ${booking.chefName} foglalását?`
    );

    if (!confirmation) return;

    this.clearMessages();
    this.saving.set(true);

    try {
      await this.bookingService.deleteBooking(booking.id);

      this.successMessage.set('A foglalás sikeresen törölve.');
      await this.loadBookings();
    } catch (error) {
      console.error('Törlési hiba:', error);
      this.errorMessage.set('Nem sikerült törölni a foglalást.');
    } finally {
      this.saving.set(false);
    }
  }

  // Szűrő alaphelyzetbe állítása
  resetFilter() {
    this.statusFilter.set('all');
  }

  // Üzenetek törlése
  clearMessages() {
    this.errorMessage.set('');
    this.successMessage.set('');
  }
}
