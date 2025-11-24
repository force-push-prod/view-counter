// migrate.ts - Run this once to migrate SQLite data to Vercel KV
import { kv } from '@vercel/kv';
import * as Database from 'better-sqlite3';

async function migrateData() {
  const db = new Database('viewtable.db');
  const rows = db.prepare('SELECT id, count FROM viewCount').all();

  console.log(`Migrating ${rows.length} records...`);

  for (const row of rows) {
    await kv.set(row.id, row.count);
    console.log(`Migrated: ${row.id} = ${row.count}`);
  }

  console.log('Migration complete!');
  db.close();
}

migrateData();
