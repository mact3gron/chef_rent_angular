import { Injectable, computed, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class FavoritesService {
  private storageKey = 'chefrent-favorites';

  private favoriteIds = signal<number[]>([]);

  storageError = signal(false);

  // Kedvencek száma
  favoriteCount = computed(() => {
    return this.favoriteIds().length;
  });

  constructor() {
    this.loadFavorites();
  }

  // Kedvenc ellenőrzése
  isFavorite(id: number): boolean {
    return this.favoriteIds().includes(id);
  }

  // Kedvenc hozzáadása vagy eltávolítása
  toggleFavorite(id: number) {
    this.favoriteIds.update(ids => {
      if (ids.includes(id)) {
        return ids.filter(item => item !== id);
      }

      return [...ids, id];
    });

    this.saveFavorites();
  }

  // Kedvencek betöltése
  private loadFavorites() {
    try {
      const data = localStorage.getItem(this.storageKey);

      if (!data) {
        return;
      }

      const saved = JSON.parse(data);

      if (Array.isArray(saved)) {
        const ids = saved.filter(
          (id): id is number =>
            typeof id === 'number' && Number.isInteger(id)
        );

        this.favoriteIds.set([...new Set(ids)]);
      }

      this.storageError.set(false);

    } catch (error) {
      console.error('Kedvencek betöltési hibája:', error);
      this.favoriteIds.set([]);
      this.storageError.set(true);
    }
  }

  // Kedvencek mentése
  private saveFavorites() {
    try {
      localStorage.setItem(
        this.storageKey,
        JSON.stringify(this.favoriteIds())
      );

      this.storageError.set(false);

    } catch (error) {
      console.error('Kedvencek mentési hibája:', error);
      this.storageError.set(true);
    }
  }

  // Összes kedvenc törlése
  clearFavorites() {
    this.favoriteIds.set([]);
    this.saveFavorites();
  }
}
