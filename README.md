# ChefRent III. – Foglalások kezelése

Külker Gimnázium – Angular beadandó feladat

A korábban elkészített ChefRent alkalmazást továbbfejlesztettem
a foglalások kezelésével. A szakácsok keresése és bérlése mellett
már a korábban elmentett foglalások is módosíthatók és törölhetők.

## Korábbi funkciók

- Szakácsok listázása
- Név szerinti keresés
- Konyhatípus szerinti szűrés
- Napidíj szerinti rendezés
- Bérlési napok megadása
- Automatikus díjszámítás
- Foglalások mentése Firebase adatbázisba

## Új funkciók

- Foglalások kezelése külön komponensben
- Bérlési napok módosítása
- Teljes bérleti díj újraszámítása
- Foglalások állapotának módosítása
- Állapot szerinti szűrés
- Foglalások végleges törlése megerősítéssel
- Foglalások számának megjelenítése
- Aktív foglalások összesített értékének kiszámítása
- Sikeres és sikertelen műveletek visszajelzése

## Foglalási állapotok

- Függőben – új foglalás
- Megerősítve – elfogadott foglalás
- Lemondva – visszamondott foglalás

Lemondás esetén a foglalás megmarad az adatbázisban.
A törlés véglegesen eltávolítja a kiválasztott rekordot.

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

A foglalásokat saját Firebase Realtime Database adatbázisban
tárolom. A felhasználók azonosításához névtelen hitelesítést
használok.

A foglalások felhasználónként elkülönítve kerülnek mentésre.
Minden foglalás saját egyedi azonosítót kap.

## Bérleti díj számítása

Teljes díj = alapdíj + napidíj × napok száma

Például:

245 + 175 × 4 = 945 egység

A napok számának módosításakor a program újraszámolja
a teljes bérleti díjat.

## Telepítés

A projekt futtatásához Angular 22-vel kompatibilis
Node.js és npm szükséges.

```bash
git clone -b chefrent-3 https://github.com/mact3gron/chef_rent_angular.git
cd chef_rent_angular
npm install
npx ng serve -o
```

Az alkalmazás alapértelmezett elérhetősége:

http://localhost:4200

## Kipróbálás

1. Válassz ki egy szakácsot.
2. Kattints a Bérel gombra.
3. Add meg a bérlési napok számát.
4. Mentsd el a foglalást.
5. A Foglalásaim résznél módosítsd a napok számát.
6. Változtasd meg a foglalás állapotát.
7. Próbáld ki az állapot szerinti szűrést.
8. Frissítsd az oldalt, és ellenőrizd a mentett adatokat.
9. Próbáld ki a lemondást és a végleges törlést.

## Korábbi verziók

- [ChefRent I.](https://github.com/mact3gron/chef_rent_angular/tree/chefrent-1)
- [ChefRent II.](https://github.com/mact3gron/chef_rent_angular/tree/chefrent-2)

## Készítette

Farkas Tamás
