import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent {
  menuOpen = signal(false);

  // Mobilmenü megnyitása és bezárása
  toggleMenu() {
    this.menuOpen.update(value => !value);
  }

  // Menü bezárása navigáció után
  closeMenu() {
    this.menuOpen.set(false);
  }
}
