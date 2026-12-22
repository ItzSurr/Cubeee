import { create } from 'zustand';
import * as db from './data/db';
import { scramble } from './core/scramble';
import type { Penalty, Solve } from './core/stats';

interface State {
  solves: Solve[]; sessions: db.Session[]; session: number; scramble: string; inspection: number;
  reload(): void; nextScramble(): void;
  addSolve(ms: number, p: Penalty, scramble: string): void;
  setPenalty(id: number, p: Penalty): void;
  remove(id: number): void;
  setInspection(n: number): void;
  selectSession(id: number): void;
  addSession(name: string, event: string): void;
  renameSession(name: string): void;
  removeSession(): void;
}

const load = () => {
  const sessions = db.listSessions();
  const saved = db.getSession();
  const current = sessions.find((x) => x.id === saved) ?? sessions[0];
  return { sessions, session: current.id, solves: db.listSolves(current.id), inspection: db.getInspection(), scramble: scramble(current.event) };
};

export const useStore = create<State>((set, get) => {
  const refresh = () => set({ solves: db.listSolves(get().session) });
  return {
    ...load(),
    reload: () => set(load()),
    nextScramble: () => set({ scramble: scramble(get().sessions.find((x) => x.id === get().session)?.event) }),
    addSolve: (ms, p, sc) => { db.addSolve(ms, p, sc, get().session); refresh(); },
    setPenalty: (id, p) => { db.setPenalty(id, p); refresh(); },
    remove: (id) => { db.deleteSolve(id); refresh(); },
    setInspection: (n) => { db.saveInspection(n); set({ inspection: n }); },
    selectSession: (id) => { db.saveSession(id); set(load()); },
    addSession: (name, event) => { db.saveSession(db.addSession(name, event)); set(load()); },
    renameSession: (name) => { db.renameSession(get().session, name); set({ sessions: db.listSessions() }); },
    removeSession: () => { db.deleteSession(get().session); db.saveSession(1); set(load()); },
  };
});
