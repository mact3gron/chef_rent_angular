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

  // Keresés és szűrés
  searchText = signal('');
  selectedStatus = signal('all');

  // Visszajelzések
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

  // Keresés név és állapot alapján
  filteredBookings = computed(() => {
    const text = this.searchText().trim().toLowerCase();
    const filter = this.selectedStatus();

    return this.bookings().filter(booking => {
      const status = booking.status ?? 'pending';

      const matchesName =
        booking.chefName.toLowerCase().includes(text) ||
        (booking.customerName ?? '').toLowerCase().includes(text);

      const matchesStatus =
        filter === 'all' ||
        filter === status ||
        (filter === 'active' && status !== 'cancelled');

      return matchesName && matchesStatus;
    });
  });

  // Szűrt aktív foglalások
  activeResults = computed(() => {
    return this.filteredBookings().filter(
      booking => booking.status !== 'cancelled'
    );
  });

  // Szűrt foglalások darabszáma
  bookingCount = computed(() => {
    return this.filteredBookings().length;
  });

  // Szűrt foglalások összértéke
  bookingTotal = computed(() => {
    return this.filteredBookings().reduce(
      (sum, booking) => sum + Number(booking.totalPrice ?? 0),
      0
    );
  });

  // Aktív foglalások összértéke
  activeTotal = computed(() => {
    return this.activeResults().reduce(
      (sum, booking) => sum + Number(booking.totalPrice ?? 0),
      0
    );
  });

  // Szűrők törlése
  resetFilter() {
    this.searchText.set('');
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

  // CSV mezők formázása
  private csvCell(value: unknown): string {
    let text = String(value ?? '');

    // Képletként értelmezhető szövegek kezelése
    if (/^\s*[=+@-]/.test(text)) {
      text = "'" + text;
    }

    return '"' + text.replaceAll('"', '""') + '"';
  }

  // CSV export
  exportCsv(activeOnly = false) {
    const items = activeOnly
      ? this.activeResults()
      : this.filteredBookings();

    if (items.length === 0) {
      return;
    }

    const header = [
      'Szakács neve',
      'Foglaló neve',
      'Állapot',
      'Napok',
      'Összeg',
      'Foglalás dátuma'
    ];

    const rows = items.map(booking => [
      booking.chefName,
      booking.customerName ?? '',
      this.getStatusText(booking.status),
      booking.days,
      booking.totalPrice,
      booking.createdAt
    ]);

    const csv = [header, ...rows]
      .map(row =>
        row.map(value => this.csvCell(value)).join(';')
      )
      .join('\r\n');

    const blob = new Blob(
      ['\uFEFF', csv],
      { type: 'text/csv;charset=utf-8' }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;

    link.download = activeOnly
      ? 'chefrent-aktiv-foglalasok.csv'
      : 'chefrent-foglalasok.csv';

    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
