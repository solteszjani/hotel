import bcrypt from "bcryptjs";
import pg from "pg";
const { Pool } = pg;
let pool;
let initPromise;
export function getPool(){
  if(!process.env.DATABASE_URL) throw new Error("DATABASE_URL nincs beállítva.");
  if(!pool) pool=new Pool({connectionString:process.env.DATABASE_URL,ssl:{rejectUnauthorized:false},max:5});
  return pool;
}
export async function ensureDb(){
  if(!initPromise){
    initPromise=(async()=>{
      const db=getPool();
      await db.query(`
        CREATE TABLE IF NOT EXISTS users(
          id SERIAL PRIMARY KEY,
          email TEXT UNIQUE,
          username TEXT UNIQUE,
          password_hash TEXT NOT NULL,
          created_at TIMESTAMPTZ DEFAULT NOW()
        );
        ALTER TABLE users ADD COLUMN IF NOT EXISTS username TEXT;
        ALTER TABLE users ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'employee';
        ALTER TABLE users ALTER COLUMN email DROP NOT NULL;
        WITH ranked AS (
          SELECT id, split_part(email,'@',1) AS base, ROW_NUMBER() OVER (PARTITION BY split_part(email,'@',1) ORDER BY id) AS rn
          FROM users WHERE (username IS NULL OR username='') AND email IS NOT NULL
        )
        UPDATE users u SET username = CASE WHEN r.rn=1 THEN r.base ELSE r.base || '_' || u.id END
        FROM ranked r WHERE u.id=r.id;
        CREATE UNIQUE INDEX IF NOT EXISTS users_username_unique_idx ON users(username) WHERE username IS NOT NULL;
        ALTER TABLE users DROP COLUMN IF EXISTS shift_group;
        CREATE TABLE IF NOT EXISTS shifts(
          id SERIAL PRIMARY KEY,
          user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          date DATE NOT NULL,
          start_time TEXT NOT NULL,
          end_time TEXT NOT NULL,
          type TEXT NOT NULL,
          location TEXT DEFAULT '',
          note TEXT DEFAULT '',
          call_sign TEXT DEFAULT '',
          created_at TIMESTAMPTZ DEFAULT NOW(),
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );
        ALTER TABLE shifts ADD COLUMN IF NOT EXISTS call_sign TEXT DEFAULT '';
        ALTER TABLE shifts ADD COLUMN IF NOT EXISTS kind TEXT NOT NULL DEFAULT 'service';
        ALTER TABLE shifts ADD COLUMN IF NOT EXISTS parent_shift_id INTEGER REFERENCES shifts(id) ON DELETE SET NULL;
        CREATE INDEX IF NOT EXISTS shifts_parent_idx ON shifts(parent_shift_id);
        -- Régi rendőrségi megnevezésekhez tartozó migráció itt nem szükséges az új hotelrendszerben.
        CREATE INDEX IF NOT EXISTS shifts_user_date_idx ON shifts(user_id,date);
        CREATE INDEX IF NOT EXISTS shifts_call_sign_date_idx ON shifts(call_sign,date);
        CREATE TABLE IF NOT EXISTS system_settings(
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL,
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );
        INSERT INTO system_settings(key,value) VALUES
          ('app_name','Borostyán Med Hotel – Munkaidő'),
          ('retention_days','3650'),
          ('service_types','Recepció|Housekeeping / Szobaszerviz|Wellness|Étterem és bár|Konyha|Karbantartás|Rendezvény és konferencia|Vezetőség|Egyéb'),
          ('call_signs','Recepciós|Szobaasszony / szobafiú|Wellness munkatárs|Felszolgáló|Szakács|Karbantartó|Rendezvényszervező|Műszakvezető')
        ON CONFLICT (key) DO NOTHING;
        UPDATE system_settings SET value='Recepció|Housekeeping / Szobaszerviz|Wellness|Étterem és bár|Konyha|Karbantartás|Rendezvény és konferencia|Vezetőség|Egyéb' WHERE key='service_types' AND value='Járőr szolgálat|Egyéb|Blaha Poszt|Pápa tér poszt';
        UPDATE system_settings SET value='Recepciós|Szobaasszony / szobafiú|Wellness munkatárs|Felszolgáló|Szakács|Karbantartó|Rendezvényszervező|Műszakvezető' WHERE key='call_signs' AND value LIKE 'Józsefváros-%';
        UPDATE system_settings SET value='Borostyán Med Hotel – Munkaidő' WHERE key='app_name' AND value='Szolgálat Naptár';
      `);
      // Alapértelmezett főadmin létrehozása / frissítése egyszer, verziózott jelölővel.
      // A jelszó kizárólag hash formában kerül az adatbázisba.
      const seeded = await db.query("SELECT value FROM system_settings WHERE key='admin_seeded_v2'");
      if (!seeded.rowCount) {
        const passwordHash = await bcrypt.hash("Admin123", 12);
        const existingAdmin = await db.query("SELECT id FROM users WHERE LOWER(username)=LOWER($1) ORDER BY id LIMIT 1", ["Admin"]);
        if (existingAdmin.rowCount) {
          await db.query("UPDATE users SET username=$1,password_hash=$2,role='admin' WHERE id=$3", ["Admin", passwordHash, existingAdmin.rows[0].id]);
        } else {
          await db.query("INSERT INTO users(username,email,password_hash,role) VALUES($1,NULL,$2,'admin') ON CONFLICT DO NOTHING", ["Admin", passwordHash]);
        }
        await db.query("UPDATE users SET role='admin' WHERE LOWER(username)=LOWER($1)", ["Admin"]);
        await db.query("INSERT INTO system_settings(key,value) VALUES('admin_seeded_v2','true') ON CONFLICT(key) DO NOTHING");
      }
      // A régi, név alapján adminisztrált főfiók megkapja az admin szerepkört.
      await db.query("UPDATE users SET role='admin' WHERE LOWER(username)=LOWER($1)", ["Admin"]);
      // Munkaidő-nyilvántartási adatok automatikus törlése kikapcsolva.
      return true;
    })().catch(err=>{initPromise=undefined;throw err});
  }
  return initPromise;
}
export async function readyDb(){await ensureDb();return getPool()}
