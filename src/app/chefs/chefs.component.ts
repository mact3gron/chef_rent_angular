import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ChefService } from '../services/chef.service';
import { BookingService } from '../services/booking.service';
import { Chef } from '../models/chef';
import { Booking } from '../booking';

@Component({
  selector: 'app-chefs',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './chefs.component.html',
  styleUrl: './chefs.component.css'
})
export class ChefsComponent {
  private chefService = inject(ChefService);
  private bookingService = inject(BookingService);

  // Szakácsok
  chefs = signal<Chef[]>([]);
  loading = signal(true);
  error = signal(false);

  // Keresés, szűrés és rendezés
  searchText = signal('');
  selectedCuisine = signal('all');
  sortOrder = signal('name');

  // Foglalások
  bookings = signal<Booking[]>([]);
  selectedChef = signal<Chef | null>(null);
  days = signal(1);
  saving = signal(false);
  bookingsLoading = signal(false);

  // Visszajelzések
  successMessage = signal('');
  errorMessage = signal('');

  constructor() {
    this.loadChefs();
    this.loadBookings();
  }

  // Szakácsok betöltése
  loadChefs() {
    this.chefService.getChefs().subscribe({
      next: (data) => {
        this.chefs.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Betöltési hiba:', err);
        this.error.set(true);
        this.loading.set(false);
      }
    });
  }

  // Konyhatípusok összegyűjtése
  cuisines = computed(() => {
    const cuisines = this.chefs().map(chef => chef.cuisine);
    return [...new Set(cuisines)].sort();
  });

  // Keresés, szűrés és rendezés
  filteredChefs = computed(() => {
    const text = this.searchText().trim().toLowerCase();
    const cuisine = this.selectedCuisine();

    const result = this.chefs().filter(chef =>
      chef.name.toLowerCase().includes(text) &&
      (cuisine === 'all' || chef.cuisine === cuisine)
    );

    switch (this.sortOrder()) {
      case 'asc':
        result.sort((a, b) => a.daily_rate - b.daily_rate);
        break;

      case 'desc':
        result.sort((a, b) => b.daily_rate - a.daily_rate);
        break;

      default:
        result.sort((a, b) => a.name.localeCompare(b.name, 'hu'));
    }

    return result;
  });

  // Szűrők törlése
  resetFilters() {
    this.searchText.set('');
    this.selectedCuisine.set('all');
    this.sortOrder.set('name');
  }

  // Szakács kiválasztása
  berel(chef: Chef) {
    if (this.saving()) return;

    this.selectedChef.set(chef);
    this.days.set(1);
    this.successMessage.set('');
    this.errorMessage.set('');
  }

  // Napok számának ellenőrzése
  validDays = computed(() => {
    return Number.isInteger(this.days()) && this.days() >= 1;
  });

  // Teljes bérleti díj kiszámítása
  totalPrice = computed(() => {
    const chef = this.selectedChef();

    if (!chef || !this.validDays()) return 0;

    return chef.base_fee + chef.daily_rate * this.days();
  });

  // Foglalás megszakítása
  cancelBooking() {
    this.selectedChef.set(null);
    this.days.set(1);
  }

  // Foglalás mentése
  async saveBooking() {
    const chef = this.selectedChef();

    if (!chef || !this.validDays() || this.saving() || this.bookingsLoading()) {
      return;
    }

    this.saving.set(true);
    this.successMessage.set('');
    this.errorMessage.set('');

    const booking: Booking = {
      chefId: chef.id,
      chefName: chef.name,
      days: this.days(),
      totalPrice: this.totalPrice(),
      createdAt: new Date().toISOString()
    };

    try {
      await this.bookingService.saveBooking(booking);
      this.successMessage.set('Sikeres foglalás!');
      this.cancelBooking();
      await this.loadBookings();
    } catch (error) {
      console.error('Mentési hiba:', error);
      this.errorMessage.set('A foglalás mentése sikertelen!');
    } finally {
      this.saving.set(false);
    }
  }

  // Mentett foglalások lekérdezése
  async loadBookings() {
    this.bookingsLoading.set(true);
    this.errorMessage.set('');

    try {
      const data = await this.bookingService.getBookings();
      this.bookings.set(data);
    } catch (error) {
      console.error('Lekérdezési hiba:', error);
      this.errorMessage.set('A foglalások betöltése sikertelen!');
    } finally {
      this.bookingsLoading.set(false);
    }
  }
}
