import { Component, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';
import { ChefService } from '../services/chef.service';
import { BookingService } from '../services/booking.service';
import { FavoritesService } from '../services/favorites.service';
import { Chef } from '../models/chef';
import { Booking } from '../booking';

@Component({
  selector: 'app-chefs',
  standalone: true,
  imports: [ReactiveFormsModule, DecimalPipe, RouterLink],
  templateUrl: './chefs.component.html',
  styleUrl: './chefs.component.css'
})
export class ChefsComponent {
  private chefService = inject(ChefService);
  private bookingService = inject(BookingService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  // Kedvencek
  readonly favorites = inject(FavoritesService);
  readonly showFavoritesOnly = signal(false);

  // Szakácsok
  chefs = signal<Chef[]>([]);
  loading = signal(true);
  error = signal(false);

  // Keresés, szűrés és rendezés
  searchText = signal('');
  selectedCuisine = signal('all');
  sortOrder = signal('name');

  // Foglalás
  selectedChef = signal<Chef | null>(null);
  saving = signal(false);

  // Visszajelzések
  successMessage = signal('');
  errorMessage = signal('');

  // Foglalási űrlap
  bookingForm = this.fb.nonNullable.group({
    customerName: [
      '',
      [
        Validators.required,
        Validators.minLength(2),
        this.nameValidator
      ]
    ],

    days: [
      1,
      [
        Validators.required,
        Validators.min(1),
        Validators.max(30),
        this.integerValidator
      ]
    ]
  });

  constructor() {
    this.loadChefs();
  }

  // Név ellenőrzése
  nameValidator(control: AbstractControl): ValidationErrors | null {
    const name = String(control.value ?? '').trim();

    return name.length >= 2 ? null : { invalidName: true };
  }

  // Egész szám ellenőrzése
  integerValidator(control: AbstractControl): ValidationErrors | null {
    return Number.isInteger(control.value)
      ? null
      : { notInteger: true };
  }

  // Szakácsok betöltése
  loadChefs() {
    this.loading.set(true);
    this.error.set(false);

    this.chefService.getChefs().subscribe({
      next: (data) => {
        this.chefs.set(data);
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Betöltési hiba:', error);
        this.error.set(true);
        this.loading.set(false);
      }
    });
  }

  // Kedvencek szűrése
  toggleFilter() {
    this.showFavoritesOnly.update(value => !value);
  }

  // Konyhatípusok összegyűjtése
  cuisines = computed(() => {
    const cuisines = this.chefs().map(chef => chef.cuisine);

    return [...new Set(cuisines)].sort((a, b) =>
      a.localeCompare(b, 'hu')
    );
  });

  // Keresés, szűrés és rendezés
  filteredChefs = computed(() => {
    const text = this.searchText().trim().toLowerCase();
    const cuisine = this.selectedCuisine();

    const result = this.chefs().filter(chef =>
      chef.name.toLowerCase().includes(text) &&
      (cuisine === 'all' || chef.cuisine === cuisine) &&
      (!this.showFavoritesOnly() ||
        this.favorites.isFavorite(chef.id))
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
    this.showFavoritesOnly.set(false);
  }

  // Szakács kiválasztása
  berel(chef: Chef) {
    if (this.saving()) {
      return;
    }

    this.selectedChef.set(chef);

    this.bookingForm.reset({
      customerName: '',
      days: 1
    });

    this.clearMessages();
  }

  // Teljes bérleti díj kiszámítása
  get totalPrice(): number {
    const chef = this.selectedChef();
    const days = this.bookingForm.controls.days.value;

    if (!chef || this.bookingForm.controls.days.invalid) {
      return 0;
    }

    return Number(chef.base_fee) + Number(chef.daily_rate) * days;
  }

  // Foglalás megszakítása
  cancelBooking() {
    this.selectedChef.set(null);
    this.errorMessage.set('');

    this.bookingForm.reset({
      customerName: '',
      days: 1
    });
  }

  // Foglalás mentése
  async saveBooking() {
    const chef = this.selectedChef();

    // Dupla kattintás elleni védelem
    if (this.saving() || !chef) {
      return;
    }

    // Űrlap ellenőrzése
    if (this.bookingForm.invalid) {
      this.bookingForm.markAllAsTouched();
      return;
    }

    this.clearMessages();

    const formData = this.bookingForm.getRawValue();

    // Napok számának ellenőrzése
    if (
      !Number.isInteger(formData.days) ||
      formData.days < 1 ||
      formData.days > 30
    ) {
      this.errorMessage.set(
        'A bérlés időtartama 1 és 30 nap között lehet.'
      );

      return;
    }

    // Bérleti díj ellenőrzése
    if (!Number.isFinite(this.totalPrice) || this.totalPrice < 0) {
      this.errorMessage.set(
        'A bérleti díj nem számítható ki.'
      );

      return;
    }

    this.saving.set(true);

    const booking: Booking = {
      chefId: chef.id,
      chefName: chef.name,
      customerName: formData.customerName.trim(),
      days: formData.days,
      dailyRate: Number(chef.daily_rate),
      baseFee: Number(chef.base_fee),
      totalPrice: this.totalPrice,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    // Mentés Firebase adatbázisba
    try {
      await this.bookingService.saveBooking(booking);

    } catch (error) {
      console.error('Mentési hiba:', error);

      this.errorMessage.set(
        'A foglalás mentése sikertelen. Próbáld újra!'
      );

      this.saving.set(false);
      return;
    }

    const message =
      `${chef.name} foglalása sikeresen megtörtént!`;

    this.cancelBooking();
    this.successMessage.set(message);

    // Átirányítás a foglalásokhoz
    try {
      await this.router.navigate(['/bookings'], {
        state: {
          successMessage: message
        }
      });

    } catch (error) {
      console.error('Átirányítási hiba:', error);
    } finally {
      this.saving.set(false);
    }
  }

  // Üzenetek törlése
  clearMessages() {
    this.successMessage.set('');
    this.errorMessage.set('');
  }
}
