import { Component, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Booking, BookingStatus } from '../../booking';
import { BookingService } from '../../services/booking.service';
import { ChefService } from '../../services/chef.service';

@Component({
  selector: 'app-booking-edit',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, DecimalPipe],
  templateUrl: './booking-edit.component.html',
  styleUrl: './booking-edit.component.css'
})
export class BookingEditComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private bookingService = inject(BookingService);
  private chefService = inject(ChefService);
  private fb = inject(FormBuilder);

  booking = signal<Booking | null>(null);

  loading = signal(true);
  saving = signal(false);
  errorMessage = signal('');
  saveError = signal('');

  baseFee = signal(0);
  dailyRate = signal(0);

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
    ],

    status: this.fb.nonNullable.control<BookingStatus>(
      'pending',
      Validators.required
    )
  });

  constructor() {
    this.loadBooking();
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

  // Foglalás betöltése
  async loadBooking() {
    this.loading.set(true);
    this.errorMessage.set('');
    this.booking.set(null);

    try {
      const id = this.route.snapshot.paramMap.get('id');

      if (!id) {
        this.errorMessage.set('Hiányzik a foglalás azonosítója.');
        return;
      }

      const bookings = await this.bookingService.getBookings();

      const booking = bookings.find(item => item.id === id);

      if (!booking) {
        this.errorMessage.set('A foglalás nem található.');
        return;
      }

      // Korábbi foglalások árainak betöltése
      if (booking.baseFee == null || booking.dailyRate == null) {
        const chefs = await firstValueFrom(
          this.chefService.getChefs()
        );

        const chef = chefs.find(item => item.id === booking.chefId);

        if (!chef) {
          this.errorMessage.set('A szakács árai nem találhatók.');
          return;
        }

        this.baseFee.set(chef.base_fee);
        this.dailyRate.set(chef.daily_rate);
      } else {
        this.baseFee.set(booking.baseFee);
        this.dailyRate.set(booking.dailyRate);
      }

      this.booking.set(booking);

      this.bookingForm.patchValue({
        customerName: booking.customerName ?? '',
        days: booking.days,
        status: booking.status ?? 'pending'
      });

    } catch (error) {
      console.error('Betöltési hiba:', error);
      this.errorMessage.set('A foglalás betöltése sikertelen.');
    } finally {
      this.loading.set(false);
    }
  }

  // Teljes bérleti díj
  get totalPrice(): number {
    const days = this.bookingForm.controls.days.value;

    if (this.bookingForm.controls.days.invalid) {
      return 0;
    }

    return this.baseFee() + this.dailyRate() * days;
  }

  // Módosítások mentése
  async saveBooking() {
    const booking = this.booking();

    if (this.bookingForm.invalid) {
      this.bookingForm.markAllAsTouched();
      return;
    }

    if (!booking?.id || this.saving()) {
      return;
    }

    this.saving.set(true);
    this.saveError.set('');

    const formData = this.bookingForm.getRawValue();

    try {
      await this.bookingService.updateBooking(booking.id, {
        customerName: formData.customerName.trim(),
        days: formData.days,
        status: formData.status,
        baseFee: this.baseFee(),
        dailyRate: this.dailyRate(),
        totalPrice: this.totalPrice
      });
    } catch (error) {
      console.error('Mentési hiba:', error);
      this.saveError.set('A módosítás mentése sikertelen.');
      this.saving.set(false);
      return;
    }

    this.saving.set(false);

    await this.router.navigate(['/bookings']);
  }
}
