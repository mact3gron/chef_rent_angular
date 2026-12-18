# ChefRent V.

Készítette: Farkas Tamás

A ChefRent egy Angularban készült szakácsbérlő alkalmazás.
A szakácsok között lehet keresni, szűrni és rendezni,
valamint kedvencnek jelölni őket.

A foglalások menthetők, módosíthatók, törölhetők és
CSV fájlba is exportálhatók.

## Felhasznált technológiák

- Angular 22
- TypeScript
- HTML, CSS
- Bootstrap 5
- Firebase Realtime Database
- Firebase Authentication
- localStorage

## Telepítés

A projekt könyvtárában futtassuk az alábbi parancsot.

```bash
npm install
```

## Indítás

```bash
npx ng serve -o
```

Az alkalmazás alapértelmezett címe:

http://localhost:4200

## Funkciók

### Szakácsok

- Szakácsok listázása
- Keresés név alapján
- Szűrés konyhatípus szerint
- Rendezés név és napidíj alapján
- Kedvencek hozzáadása és eltávolítása
- Csak a kedvenc szakácsok megjelenítése
- Új foglalás létrehozása
- Bérleti díj kiszámítása

### Foglalásaim

- Foglalások listázása
- Keresés szakács és foglaló neve alapján
- Szűrés állapot szerint
- Foglalások szerkesztése és törlése
- Foglalások megerősítése és lemondása
- Lemondott foglalások visszaállítása
- Találatok számának és összértékének megjelenítése
- Aktív foglalások összértékének kiszámítása
- CSV export

### Statisztikák

- Összes foglalás száma
- Aktív foglalások száma
- Lemondott foglalások száma
- Várható bevétel

## Kedvencek

A szakácsok fényképén található szív gombbal lehet
kedvencnek jelölni egy szakácsot.

Ismételt kattintással a jelölés visszavonható.

A kedvenceket a böngésző localStorage tárolójában
mentem el, így az oldal frissítése után is megmaradnak.

## CSV export

A foglalások két külön fájlba exportálhatók.

- chefrent-foglalasok.csv
- chefrent-aktiv-foglalasok.csv

Az első fájl az aktuális keresésnek és szűrésnek megfelelő
foglalásokat tartalmazza.

A második fájl ezek közül csak az aktív foglalásokat
tartalmazza.

A fájlok UTF-8 kódolással és pontosvesszős elválasztással
készülnek.

## Adatbázis

A szakácsok adatai a feladathoz biztosított Firebase
adatbázisból érkeznek.

A foglalásokat saját Firebase Realtime Database
adatbázisban tárolom.

A felhasználók azonosítása névtelen bejelentkezéssel történik.

A Firebase konfiguráció helye:

src/app/firebase.config.ts

Saját Firebase projekt használata esetén engedélyezni kell
az Anonymous bejelentkezést, létre kell hozni a Realtime
Database adatbázist, majd be kell állítani a konfigurációt.

Az adatbázis jogosultságait felhasználónként kell beállítani,
hogy mindenki csak a saját foglalásaihoz férjen hozzá.

## Útvonalak

| Útvonal | Funkció |
| --- | --- |
| /chefs | Szakácsok |
| /bookings | Foglalásaim |
| /bookings/:id | Foglalás szerkesztése |
| /dashboard | Statisztikák |

## Űrlapok ellenőrzése

- A név megadása kötelező.
- A név legalább 2 karakter legyen.
- A bérlés minimum 1 és maximum 30 nap lehet.
- Csak egész szám adható meg.

## Kipróbálás

Jelöljünk meg néhány szakácsot kedvencnek, majd
frissítsük az oldalt.

Hozzunk létre több foglalást, majd az egyiket mondjuk le.

A kereső és az állapotszűrő használatával ellenőrizhető,
hogyan változik a találatok száma és összértéke.

A CSV export gombokkal letölthetők a szűrt adatok.

## Fordítás

```bash
npx ng build
```
