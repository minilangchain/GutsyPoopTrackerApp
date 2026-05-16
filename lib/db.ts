import type { SQLiteDatabase } from 'expo-sqlite';
import type { PoopLog, PoopLogInput } from './models';

export async function migrateDatabase(db: SQLiteDatabase): Promise<void> {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS logs (
      id TEXT PRIMARY KEY NOT NULL,
      occurred_at INTEGER NOT NULL,
      bristol INTEGER NOT NULL,
      urgency INTEGER,
      blood INTEGER NOT NULL DEFAULT 0,
      mucus INTEGER NOT NULL DEFAULT 0,
      flare INTEGER NOT NULL DEFAULT 0,
      notes TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_logs_occurred_at ON logs (occurred_at DESC);
  `);
}

type Row = {
  id: string;
  occurred_at: number;
  bristol: number;
  urgency: number | null;
  blood: number;
  mucus: number;
  flare: number;
  notes: string | null;
};

function rowToLog(r: Row): PoopLog {
  return {
    id: r.id,
    occurredAt: r.occurred_at,
    bristol: r.bristol as PoopLog['bristol'],
    urgency: r.urgency,
    blood: r.blood === 1,
    mucus: r.mucus === 1,
    flare: r.flare === 1,
    notes: r.notes,
  };
}

export async function fetchAllLogs(db: SQLiteDatabase): Promise<PoopLog[]> {
  const rows = await db.getAllAsync<Row>(
    'SELECT id, occurred_at, bristol, urgency, blood, mucus, flare, notes FROM logs ORDER BY occurred_at DESC'
  );
  return rows.map(rowToLog);
}

export async function insertLog(db: SQLiteDatabase, id: string, input: PoopLogInput): Promise<void> {
  await db.runAsync(
    `INSERT INTO logs (id, occurred_at, bristol, urgency, blood, mucus, flare, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    input.occurredAt,
    input.bristol,
    input.urgency,
    input.blood ? 1 : 0,
    input.mucus ? 1 : 0,
    input.flare ? 1 : 0,
    input.notes
  );
}

export async function updateLog(db: SQLiteDatabase, id: string, input: PoopLogInput): Promise<void> {
  await db.runAsync(
    `UPDATE logs SET occurred_at = ?, bristol = ?, urgency = ?, blood = ?, mucus = ?, flare = ?, notes = ? WHERE id = ?`,
    input.occurredAt,
    input.bristol,
    input.urgency,
    input.blood ? 1 : 0,
    input.mucus ? 1 : 0,
    input.flare ? 1 : 0,
    input.notes,
    id
  );
}

export async function deleteLog(db: SQLiteDatabase, id: string): Promise<void> {
  await db.runAsync('DELETE FROM logs WHERE id = ?', id);
}
