# ChefRent VI.

Készítette: Farkas Tamás

A ChefRent egy Angularban készült szakácsbérlő alkalmazás,
amelyet a korábbi öt feladat során folyamatosan bővítettem.

Az alkalmazásban lehet szakácsokat keresni, kedvencnek
jelölni, foglalásokat létrehozni és kezelni, valamint
statisztikákat megtekinteni és adatokat exportálni.

## Felhasznált technológiák

- Angular 22
- TypeScript
- HTML, CSS
- Bootstrap 5
- Firebase Realtime Database
- Firebase Authentication
- localStorage
- Reactive Forms

## Telepítés

A futtatáshoz Node.js és npm szükséges.

A projekt letöltése után a projekt könyvtárában
az alábbi parancsot kell futtatni.

```bash
npm install
```

## Indítás

```bash
npx ng serve -o
```

Az alkalmazás alapértelmezett címe:

http://localhost:4200

## Fordítás

```bash
npx ng build
```

## Az alkalmazás funkciói

### Szakácsok

- Szakácsok betöltése Firebase adatbázisból
- Keresés név alapján
- Szűrés konyhatípus szerint
- Rendezés név és napidíj alapján
- Kedvencek hozzáadása és eltávolítása
- Kedvenc szakácsok külön megjelenítése
- Új foglalás létrehozása
- Bérleti díj automatikus kiszámítása

A szakács kiválasztása után a foglalási űrlap közvetlenül
a szakács kártyáján jelenik meg.

A sikeres mentés után az alkalmazás automatikusan
átirányít a foglalások oldalára, ahol megjelenik
a mentésről szóló visszajelzés.

### Foglalásaim

- Mentett foglalások megtekintése
- Keresés szakács és foglaló neve alapján
- Szűrés állapot szerint
- Foglalás részleteinek megtekintése
- Foglalások módosítása
- Foglalások megerősítése
- Foglalások lemondása
- Lemondott foglalások visszaállítása
- Foglalások törlése
- Találatok összesítése
- CSV export

A lemondás és a törlés előtt az alkalmazás
megerősítést kér.

### Foglalás részletei

A foglalás részletei külön oldalon tekinthetők meg.

Az oldalon megjelenik a szakács fényképe, neve,
konyhatípusa, bemutatkozása, valamint a foglaláshoz
tartozó adatok és a teljes bérleti díj.

### Statisztikák

- Összes foglalás száma
- Aktív foglalások száma
- Függőben lévő foglalások száma
- Megerősített foglalások száma
- Lemondott foglalások száma
- Várható bevétel
- Összes lefoglalt nap
- Átlagos foglalási érték
- Legnépszerűbb szakácsok ranglistája
- Százalékos megoszlás

A ranglista a saját aktív foglalások alapján készül.

A lemondott foglalások nem számítanak bele a várható
bevételbe és a népszerűségi ranglistába.

## Útvonalak

| Útvonal | Funkció |
| --- | --- |
| /chefs | Szakácsok |
| /bookings | Foglalásaim |
| /bookings/:id | Foglalás szerkesztése |
| /bookings/:id/details | Foglalás részletei |
| /dashboard | Statisztikák |

## Adatbázis

A szakácsok adatai a feladathoz biztosított közös
Firebase adatbázisból érkeznek.

A foglalások tárolásához saját Firebase Realtime
Database adatbázist használok.

A felhasználók azonosítása a Firebase Authentication
névtelen bejelentkezésével történik.

A foglalások felhasználónként elkülönítve kerülnek
mentésre.

A Firebase konfiguráció helye:

src/app/firebase.config.ts

Saját Firebase projekt használata esetén szükséges:

- Realtime Database létrehozása
- Anonymous bejelentkezés engedélyezése
- Firebase webalkalmazás regisztrálása
- Firebase konfiguráció beállítása
- Adatbázis jogosultságainak beállítása

Az adatbázis szabályainak biztosítaniuk kell, hogy
minden felhasználó csak a saját foglalásait kezelhesse.

Az alkalmazás kipróbálásához kitalált neveket használjunk.

## Kedvencek

A szakácsok fényképén található szív gombbal
lehet kedvencnek jelölni egy szakácsot.

A kedvencek azonosítóit a böngésző localStorage
tárolójában mentem el, így az oldal frissítése
után is megmaradnak.

## Foglalási feltételek

- A foglaló nevének megadása kötelező.
- A név legalább 2 karakter hosszú legyen.
- A bérlés időtartama minimum 1 nap.
- A bérlés időtartama maximum 30 nap.
- Csak egész szám adható meg.
- Mentés közben a mentés gomb inaktív.

A teljes bérleti díj számítása:

Alapdíj + (napidíj × napok száma)

## CSV export

A foglalások két külön fájlba exportálhatók.

- chefrent-foglalasok.csv
- chefrent-aktiv-foglalasok.csv

Az első fájl az aktuális keresésnek és szűrésnek
megfelelő foglalásokat tartalmazza.

A második fájl ezek közül csak az aktív
foglalásokat tartalmazza.

A fájlok UTF-8 kódolással és pontosvesszős
elválasztással készülnek.

Az exportált fájlok nem tartalmazzák a foglaló nevét.

## Hibakezelés

Az alkalmazás adatbetöltés közben betöltési jelzést mutat.

Sikertelen adatlekérés esetén hibaüzenet jelenik meg,
és lehetőség van az újrapróbálkozásra.

Üres találati lista esetén külön tájékoztató
üzenet jelenik meg.

A mentés gomb a mentési folyamat alatt letiltásra kerül,
így gyors egymás utáni kattintásokkal nem indul több
mentési kérés ugyanarról az űrlapról.

## Tesztelés és önellenőrzés

Az alkalmazás működését az alábbi esetekkel lehet ellenőrizni.

| Teszt | Elvárt eredmény |
| --- | --- |
| Alkalmazás indítása | Betöltődik a szakácslista |
| Navigáció | Minden menüpont megnyitható |
| Név szerinti keresés | Megfelelő találatok jelennek meg |
| Konyhatípus szűrése | Csak a kiválasztott típus látható |
| Rendezés | Megfelelő sorrend |
| Kedvencek mentése | Frissítés után is megmaradnak |
| Nem létező szakács keresése | Üres találati üzenet |
| Üres név | Mentés letiltva |
| 0 nap | Mentés letiltva |
| 1 nap | Menthető |
| 30 nap | Menthető |
| 31 nap | Mentés letiltva |
| 1,5 nap | Mentés letiltva |
| Két napos bérlés | Alapdíj és kétszeres napidíj |
| Foglalás mentése | Megjelenik a foglalások között |
| Dupla kattintás | Egy mentési kérés indul |
| Foglalás módosítása | A megfelelő rekord változik |
| Foglalás lemondása | Csökken az aktív összérték |
| Foglalás törlése | A kiválasztott rekord törlődik |
| Részletek megnyitása | Megjelennek a foglalás adatai |
| CSV export | A szűrt találatok kerülnek a fájlba |
| Aktív CSV export | A lemondott foglalások kimaradnak |
| Statisztika | Az aktív foglalások alapján számol |
| Sikertelen adatlekérés | Hibaüzenet jelenik meg |

## Példa az összesítés ellenőrzésére

| Szakács | Állapot | Összeg |
| --- | --- | ---: |
| Alejandro Torres | Megerősítve | 445 |
| Anil Sharma | Lemondva | 440 |
| Amelie Laurent | Függőben | 440 |

A fenti adatok alapján az összesítés eredménye:

- Összes foglalás: 3
- Aktív foglalások: 2
- Lemondott foglalások: 1
- Teljes összérték: 1325 egység
- Aktív foglalások összértéke: 885 egység

## Szorgalmi feladatok

- Foglalás részleteinek megjelenítése külön útvonalon
- Automatikus átirányítás sikeres mentés után
- Sikeres mentés visszajelzése
- Legnépszerűbb szakácsok ranglistája
- Népszerűség százalékos megjelenítése

## Korábbi verziók

A korábbi feladatok külön Git-ágakon találhatók.

| Git-ág | Tartalom |
| --- | --- |
| chefrent-1 | Alkalmazás alapjai |
| chefrent-2 | Keresés, szűrés és foglalás |
| chefrent-3 | Foglalások kezelése |
| chefrent-4 | Navigáció és Reactive Forms |
| chefrent-5 | Kedvencek és CSV export |
| chefrent-6 | Összefoglaló alkalmazás |

## Készítette

Farkas Tamás
