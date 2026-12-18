import { Component, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Booking } from '../../booking';
import { BookingService } from '../../services/booking.service';

interface ChefStatistics {
  chefId: number;
  chefName: string;
  bookingCount: number;
  totalDays: number;
  totalRevenue: number;
  percentage: number;
}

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

  // Aktív foglalások listája
  activeBookingList = computed(() => {
    return this.bookings().filter(
      booking => booking.status !== 'cancelled'
    );
  });

  // Aktív foglalások száma
  activeBookings = computed(() => {
    return this.activeBookingList().length;
  });

  // Lemondott foglalások
  cancelledBookings = computed(() => {
    return this.bookings().filter(
      booking => booking.status === 'cancelled'
    ).length;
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

  // Várható bevétel
  expectedRevenue = computed(() => {
    return this.activeBookingList().reduce(
      (sum, booking) => sum + Number(booking.totalPrice ?? 0),
      0
    );
  });

  // Összes lefoglalt nap
  totalDays = computed(() => {
    return this.activeBookingList().reduce(
      (sum, booking) => sum + Number(booking.days ?? 0),
      0
    );
  });

  // Átlagos foglalási érték
  averagePrice = computed(() => {
    const count = this.activeBookings();

    if (count === 0) {
      return 0;
    }

    return this.expectedRevenue() / count;
  });

  // Szakácsok népszerűségi ranglistája
  popularChefs = computed(() => {
    const statistics = new Map<number, ChefStatistics>();

    const active = this.activeBookingList();

    for (const booking of active) {
      const existing = statistics.get(booking.chefId);

      if (existing) {
        existing.bookingCount++;
        existing.totalDays += Number(booking.days);
        existing.totalRevenue += Number(booking.totalPrice);
      } else {
        statistics.set(booking.chefId, {
          chefId: booking.chefId,
          chefName: booking.chefName,
          bookingCount: 1,
          totalDays: Number(booking.days),
          totalRevenue: Number(booking.totalPrice),
          percentage: 0
        });
      }
    }

    const result = Array.from(statistics.values());

    // Százalékos arány kiszámítása
    for (const chef of result) {
      chef.percentage = active.length > 0
        ? (chef.bookingCount / active.length) * 100
        : 0;
    }

    // Rendezés foglalások száma szerint
    result.sort((a, b) =>
      b.bookingCount - a.bookingCount ||
      b.totalRevenue - a.totalRevenue ||
      a.chefName.localeCompare(b.chefName, 'hu')
    );

    return result;
  });

  // Legnépszerűbb szakács
  topChef = computed(() => {
    return this.popularChefs()[0] ?? null;
  });

  // Helyezések megjelenítése
  getRank(index: number): string {
    switch (index) {
      case 0:
        return '🥇';

      case 1:
        return '🥈';

      case 2:
        return '🥉';

      default:
        return `${index + 1}.`;
    }
  }
}
