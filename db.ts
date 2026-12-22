import * as SQLite from 'expo-sqlite';
import type { Penalty, Solve } from '../core/stats';

const db = SQLite.openDatabaseSync('cubemaster.db');
db.execSync(`
  CREATE TABLE IF NOT EXISTS solves (id INTEGER PRIMARY KEY AUTOINCREMENT, ms INTEGER NOT NULL,
    penalty TEXT NOT NULL, scramble TEXT NOT NULL, createdAt INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS favorites (id TEXT PRIMARY KEY);
  CREATE TABLE IF NOT EXISTS training (id INTEGER PRIMARY KEY AUTOINCREMENT, caseId TEXT NOT NULL,
    correct INTEGER NOT NULL, ms INTEGER NOT NULL, createdAt INTEGER NOT NULL);
`);

db.execSync(`
  CREATE TABLE IF NOT EXISTS sessions (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, event TEXT NOT NULL);
  INSERT OR IGNORE INTO sessions (id, name, event) VALUES (1, 'Main', '3x3');
`);
// nâng cấp dữ liệu cũ: solve có sẵn thuộc session Main
if (!db.getAllSync<{ name: string }>('PRAGMA table_info(solves)').some((c) => c.name === 'sessionId'))
  db.execSync('ALTER TABLE solves ADD COLUMN sessionId INTEGER NOT NULL DEFAULT 1');

export interface Session { id: number; name: string; event: string }
export const listSolves = (session: number) =>
  db.getAllSync<Solve>('SELECT * FROM solves WHERE sessionId = ? ORDER BY id DESC', session);
export const addSolve = (ms: number, p: Penalty, scramble: string, session: number) =>
  db.runSync('INSERT INTO solves (ms, penalty, scramble, createdAt, sessionId) VALUES (?, ?, ?, ?, ?)', ms, p, scramble, Date.now(), session);
export const setPenalty = (id: number, p: Penalty) => db.runSync('UPDATE solves SET penalty = ? WHERE id = ?', p, id);
export const deleteSolve = (id: number) => db.runSync('DELETE FROM solves WHERE id = ?', id);
export const getInspection = () =>
  Number(db.getFirstSync<{ value: string }>("SELECT value FROM settings WHERE key = 'inspection'")?.value ?? 15);
export const saveInspection = (n: number) =>
  db.runSync("INSERT OR REPLACE INTO settings (key, value) VALUES ('inspection', ?)", String(n));
export const listFavorites = () => db.getAllSync<{ id: string }>('SELECT id FROM favorites').map((r) => r.id);
export const setFavorite = (id: string, on: boolean) =>
  db.runSync(on ? 'INSERT OR IGNORE INTO favorites (id) VALUES (?)' : 'DELETE FROM favorites WHERE id = ?', id);
export const logTraining = (caseId: string, correct: boolean, ms: number) =>
  db.runSync('INSERT INTO training (caseId, correct, ms, createdAt) VALUES (?, ?, ?, ?)', caseId, correct ? 1 : 0, ms, Date.now());
export const trainingStats = () =>
  db.getAllSync<{ caseId: string; n: number; ok: number; ms: number }>(
    'SELECT caseId, COUNT(*) AS n, SUM(correct) AS ok, AVG(ms) AS ms FROM training GROUP BY caseId');
export const listSessions = () => db.getAllSync<Session>('SELECT * FROM sessions ORDER BY id');
export const addSession = (name: string, event: string) =>
  db.runSync('INSERT INTO sessions (name, event) VALUES (?, ?)', name, event).lastInsertRowId;
export const renameSession = (id: number, name: string) => db.runSync('UPDATE sessions SET name = ? WHERE id = ?', name, id);
export const deleteSession = (id: number) => {
  if (id === 1) return;
  db.runSync('DELETE FROM solves WHERE sessionId = ?', id);
  db.runSync('DELETE FROM sessions WHERE id = ?', id);
};
export const getSession = () =>
  Number(db.getFirstSync<{ value: string }>("SELECT value FROM settings WHERE key = 'session'")?.value ?? 1);
export const saveSession = (id: number) =>
  db.runSync("INSERT OR REPLACE INTO settings (key, value) VALUES ('session', ?)", String(id));

const TABLES = ['sessions', 'solves', 'favorites', 'training', 'settings'];
export const backup = () =>
  JSON.stringify({ app: 'cube-master-pro', tables: Object.fromEntries(TABLES.map((t) => [t, db.getAllSync(`SELECT * FROM ${t}`)])) });
export function restore(json: string) {
  const { app, tables } = JSON.parse(json);
  if (app !== 'cube-master-pro' || !TABLES.every((t) => Array.isArray(tables?.[t]))) throw new Error('Không phải bản sao lưu hợp lệ');
  db.withTransactionSync(() => {
    for (const t of TABLES) {
      db.execSync(`DELETE FROM ${t}`);
      for (const row of tables[t]) {
        const cols = Object.keys(row);
        if (!cols.every((c) => /^\w+$/.test(c))) throw new Error('Bản sao lưu bị hỏng');
        db.runSync(`INSERT INTO ${t} (${cols.join()}) VALUES (${cols.map(() => '?').join()})`, ...(Object.values(row) as (string | number)[]));
      }
    }
  });
}
