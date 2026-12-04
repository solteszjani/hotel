# Borostyán Med Hotel – Munkaidő-nyilvántartás

React + Vite frontend, Express API és PostgreSQL adatbázis.

## Funkciók
- Munkatársi regisztráció és bejelentkezés
- Egyéni munkaidő/műszak rögzítése, módosítása és törlése
- Szabadság, betegállomány és túlóra rögzítése
- Naptár, közös csapatbeosztás és havi órastatisztika
- Adminisztráció: munkatársi fiókok, munkaterületek és munkakörök kezelése
- PostgreSQL online adattárolás és automatikus szinkronizálás
- Mobilra optimalizált, telepíthető PWA, sötét/világos mód

## Render telepítés
1. Töltsd fel a projektet GitHubra.
2. Renderben hozz létre **Web Service**-t Node környezettel.
3. Build Command: `npm install && npm run build`
4. Start Command: `npm start`
5. Csatolj PostgreSQL adatbázist, és add meg a `DATABASE_URL` környezeti változót.
6. Állíts be hosszú, véletlenszerű `JWT_SECRET` értéket.

A health check útvonal: `/health`.

## Fontos
A rendszer munkaidő-bejegyzéseket kezel. A rögzített adatok automatikus törlése ki van kapcsolva, hogy a korábbi munkaidő-adatok megmaradjanak. A tényleges munkajogi jelenléti és bérszámfejtési megfelelőséget a hotel belső szabályai szerint külön ellenőrizni kell.

## Első használat
Az adatbázis első inicializálásakor automatikusan létrejön az Admin / Admin123 alap adminfiók. Első belépés után azonnal változtasd meg a jelszót. Az adminisztrációs felületen a Felhasználók szerkesztésénél más munkatársaknak is adhatsz Adminisztrátor jogosultságot. A munkatársak a bejelentkezési képernyőn regisztrálhatnak; az új fiókok alapértelmezésben Munkavállaló szerepkört kapnak.
