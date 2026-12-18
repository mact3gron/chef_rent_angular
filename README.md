# ChefRent IV.

Készítette: Farkas Tamás

A ChefRent egy szakácsbérléssel foglalkozó Angular alkalmazás.
A szakácsok között lehet keresni, konyhatípus alapján szűrni,
valamint név és napidíj szerint rendezni.

A kiválasztott szakácsot megadott számú napra lehet lefoglalni.
A program automatikusan kiszámolja a fizetendő összeget.

## Felhasznált technológiák

- Angular 22
- TypeScript
- HTML, CSS
- Bootstrap 5
- Firebase Realtime Database
- Firebase Authentication

## Telepítés és indítás

A projekt letöltése után a projekt könyvtárában futtatni kell
az alábbi parancsot.

```bash
npm install
```

Az alkalmazás indítása:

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
- Új foglalás létrehozása
- Bérleti díj kiszámítása

### Foglalásaim

- Mentett foglalások megtekintése
- Foglalások módosítása
- Foglalások törlése
- Foglalások megerősítése és lemondása
- Lemondott foglalások visszaállítása
- Szűrés állapot alapján

### Statisztikák

- Összes foglalás száma
- Aktív foglalások száma
- Lemondott foglalások száma
- Várható bevétel

A lemondott foglalások nem számítanak bele a várható bevételbe.

## Útvonalak

| Útvonal | Funkció |
| --- | --- |
| /chefs | Szakácsok |
| /bookings | Foglalásaim |
| /bookings/:id | Foglalás szerkesztése |
| /dashboard | Statisztikák |

## Adatbázis

A szakácsok adatai a feladathoz biztosított Firebase
adatbázisból érkeznek.

A foglalások tárolásához saját Firebase Realtime Database
adatbázist használok.

A felhasználók azonosítása névtelen bejelentkezéssel történik,
így minden felhasználó a saját foglalásait kezelheti.

A Firebase beállításai az alábbi fájlban találhatók:

src/app/firebase.config.ts

Saját Firebase projekt használata esetén létre kell hozni
egy Realtime Database adatbázist, engedélyezni kell az
Anonymous bejelentkezést, majd meg kell adni a saját
webalkalmazás Firebase konfigurációját.

Az adatbázis jogosultságait úgy kell beállítani, hogy minden
felhasználó csak a saját bookings/uid útvonalát olvashassa
és módosíthassa.

## Űrlapok ellenőrzése

A foglalási és szerkesztési űrlapok Reactive Forms
használatával készültek.

- A név megadása kötelező.
- A név legalább 2 karakter hosszú legyen.
- A bérlés időtartama minimum 1 nap.
- A bérlés időtartama maximum 30 nap.
- Csak egész szám adható meg.

A teljes bérleti díj kiszámítása:

Alapdíj + (napidíj × napok száma)

## Kipróbálás

Válasszunk ki egy szakácsot, majd adjunk meg egy tesztnevet
és a bérlés időtartamát.

Mentés után a Foglalásaim menüpontban megtekinthető és
módosítható a foglalás.

Érdemes kipróbálni a 0, 1, 30 és 31 napos időtartamokat,
valamint az üres névmezőt is.

A Statisztikák oldalon ellenőrizhető, hogyan változnak
az összesített adatok egy foglalás lemondása után.

## Fordítás

```bash
npx ng build
```
