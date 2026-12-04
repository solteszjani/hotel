# Borostyán Med Hotel – Vercel + Neon telepítés

## GitHub
1. Hozz létre egy privát GitHub repository-t: borostyan-med-hotel.
2. A projekt mappájának TARTALMÁT töltsd fel a repository gyökerébe (ne a ZIP-et, és ne egy plusz almappába).

## Neon
1. Hozz létre PostgreSQL projektet Neonban.
2. A Connect ablakban másold ki a pooled connection stringet (ha elérhető, a `-pooler` hostnevűt).
3. A jelszót ne tedd bele a GitHub fájljaiba.

## Vercel
1. Importáld a GitHub repository-t Vercelbe.
2. Framework Preset: Vite (automatikus felismerés).
3. Root Directory: `./`.
4. Build Command: `npm run build`.
5. Output Directory: `dist`.
6. Install Command: `npm install`.
7. Environment Variables:
   - `DATABASE_URL` = Neon teljes PostgreSQL connection string
   - `JWT_SECRET` = hosszú, véletlenszerű, titkos érték (legalább 32 karakter)
8. Add hozzá mindhárom környezethez: Production, Preview, Development.
9. Deploy.

A Vercel a projekt `api/` könyvtárában található ESM handler fájlokat külön serverless API-függvényként kezeli. Az adatbázistáblákat az API első adatbázis-kapcsolódáskor az `api/_lib/db.js` automatikusan létrehozza.

## Ellenőrzés
A telepítés után nyisd meg a weboldalt, regisztrálj egy tesztfelhasználót, jelentkezz be, és hozz létre egy próba munkaidő-bejegyzést. Ezután a Neon SQL Editorban ellenőrizd a `users` és `shifts` táblákat.

## Biztonság
- A `DATABASE_URL` és `JWT_SECRET` soha ne kerüljön GitHubra vagy kliensoldali kódba.
- Éles használat előtt ellenőrizd az adminfiókot, a hozzáféréseket és a biztonsági mentést.

## Alapértelmezett adminfiók és adminjogosultságok
Az adatbázis első API-kapcsolódásakor automatikusan létrejön az alapértelmezett adminfiók:
- Felhasználónév: `Admin`
- Jelszó: `Admin123`

A jelszó bcrypt hash formában tárolódik. Az első sikeres belépés után változtasd meg egy erős, egyedi jelszóra. Az első adatbázis-inicializálás a `users.role` oszlopot is létrehozza/migrálja.

Adminjogosultság adása: Adminisztráció → Felhasználók → adott munkatárs szerkesztése → Jogosultság → Adminisztrátor → Mentés. Ugyanitt visszaállítható Munkavállalóra. Az alap Admin fiók nem törölhető és nem fokozható le; az utolsó admin jogköre sem vonható vissza.
