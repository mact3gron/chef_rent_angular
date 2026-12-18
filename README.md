# ChefRent II. – Szakácsbérlő alkalmazás

Külker Gimnázium – Angular beadandó feladat

Az első ChefRent feladat továbbfejlesztett változata.
A korábbi szakácslistát kereséssel, szűréssel, rendezéssel
és foglalási lehetőséggel egészítettem ki.

## Funkciók

- Szakácsok listázása
- Név szerinti keresés
- Konyhatípus szerinti szűrés
- Napidíj szerinti növekvő és csökkenő rendezés
- Szűrők alaphelyzetbe állítása
- Szakács kiválasztása
- Bérlési napok megadása
- Teljes bérleti díj kiszámítása
- Foglalások mentése és visszaolvasása
- Mentett foglalások megjelenítése táblázatban
- Hibaüzenetek és visszajelzések kezelése

## Felhasznált technológiák

- Angular 22
- TypeScript
- HTML
- CSS
- Bootstrap 5
- Firebase Realtime Database
- Firebase Authentication

## Adatbázis

A szakácsok adatait a tanár által biztosított Firebase
adatbázisból kérdezem le.

A foglalások tárolásához létrehoztam egy saját Firebase
Realtime Database adatbázist.

A felhasználók azonosítása névtelen hitelesítéssel történik,
így nincs szükség külön regisztrációra és bejelentkezési
felületre.

A foglalások felhasználói azonosító szerint kerülnek tárolásra.

## Bérleti díj számítása

Teljes díj = alapdíj + napidíj × napok száma

Például:

245 + 175 × 3 = 770 egység

A bérléshez legalább egy egész napot kell megadni.

## Telepítés

A projekt futtatásához megfelelő Node.js és npm szükséges.

```bash
git clone -b chefrent-2 https://github.com/mact3gron/chef_rent_angular.git
cd chef_rent_angular
npm install
npx ng serve -o
```

Az alkalmazás alapértelmezett elérhetősége:

http://localhost:4200

## Korábbi feladat

- [ChefRent I.](https://github.com/mact3gron/chef_rent_angular/tree/chefrent-1)

## Készítette

Farkas Tamás
