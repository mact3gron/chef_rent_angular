import { Component, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Booking } from '../../booking';
import { Chef } from '../../models/chef';
import { BookingService } from '../../services/booking.service';
import { ChefService } from '../../services/chef.service';

@Component({
  selector: 'app-booking-details',
  standalone: true,
  imports: [RouterLink, DatePipe, DecimalPipe],
  templateUrl: './booking-details.component.html',
  styleUrl: './booking-details.component.css'
})
export class BookingDetailsComponent {
  private route = inject(ActivatedRoute);
  private bookingService = inject(BookingService);
  private chefService = inject(ChefService);

  booking = signal<Booking | null>(null);
  chef = signal<Chef | null>(null);

  loading = signal(true);
  errorMessage = signal('');
  chefError = signal(false);

  constructor() {
    this.loadBooking();
  }

  // Foglalás betöltése
  async loadBooking() {
    this.loading.set(true);
    this.errorMessage.set('');
    this.chefError.set(false);
    this.booking.set(null);
    this.chef.set(null);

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

      this.booking.set(booking);

      await this.loadChef(booking.chefId);

    } catch (error) {
      console.error('Betöltési hiba:', error);
      this.errorMessage.set('A foglalás betöltése sikertelen.');
    } finally {
      this.loading.set(false);
    }
  }

  // Szakács adatainak betöltése
  async loadChef(chefId: number) {
    try {
      const chefs = await firstValueFrom(
        this.chefService.getChefs()
      );

      const chef = chefs.find(item => item.id === chefId);

      if (chef) {
        this.chef.set(chef);
      } else {
        this.chefError.set(true);
      }

    } catch (error) {
      console.error('Szakács betöltési hiba:', error);
      this.chefError.set(true);
    }
  }

  // Foglalás állapota
  getStatusText(): string {
    switch (this.booking()?.status) {
      case 'confirmed':
        return 'Megerősítve';

      case 'cancelled':
        return 'Lemondva';

      default:
        return 'Függőben';
    }
  }

  // Alapdíj
  get baseFee(): number | null {
    return this.booking()?.baseFee
      ?? this.chef()?.base_fee
      ?? null;
  }

  // Napidíj
  get dailyRate(): number | null {
    return this.booking()?.dailyRate
      ?? this.chef()?.daily_rate
      ?? null;
  }
}
