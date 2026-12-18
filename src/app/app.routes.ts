import { Routes } from '@angular/router';
import { ChefsComponent } from './chefs/chefs.component';
import { BookingsComponent } from './bookings/bookings.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { BookingEditComponent } from './pages/booking-edit/booking-edit.component';
import { BookingDetailsComponent } from './pages/booking-details/booking-details.component';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'chefs',
    pathMatch: 'full'
  },
  {
    path: 'chefs',
    component: ChefsComponent,
    title: 'ChefRent - Szakácsok'
  },
  {
    path: 'bookings',
    component: BookingsComponent,
    title: 'ChefRent - Foglalások'
  },
  {
    path: 'bookings/:id/details',
    component: BookingDetailsComponent,
    title: 'ChefRent - Foglalás részletei'
  },
  {
    path: 'bookings/:id',
    component: BookingEditComponent,
    title: 'ChefRent - Foglalás szerkesztése'
  },
  {
    path: 'dashboard',
    component: DashboardComponent,
    title: 'ChefRent - Statisztika'
  },
  {
    path: '**',
    redirectTo: 'chefs'
  }
];
