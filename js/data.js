// Data layer. The UI only talks to these async functions:
//   listJobs(), addJob(job), updateJob(id, patch)
// Today they use localStorage (with an in-memory fallback if storage is blocked),
// so jobs are saved on this device and in this browser only.
// Later this file can be swapped for a Supabase version with the same functions.

import { uid } from './util.js';

const STORAGE_KEY = 'binfet:jobs:v1';

// In-memory copy. Used when localStorage is blocked (private mode, strict settings).
let memory = { jobs: [] };

function readStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.jobs)) {
        memory = parsed;
        return parsed;
      }
    }
  } catch {
    /* storage blocked or unreadable: use the memory copy */
  }
  return memory;
}

function writeStore(store) {
  memory = store;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    /* storage blocked: memory copy still works until the page is closed */
  }
}

const clone = (v) => JSON.parse(JSON.stringify(v));

/* ---------- Public API ---------- */

export async function listJobs() {
  return clone(readStore().jobs);
}

export async function addJob(job) {
  const store = readStore();
  const now = new Date().toISOString();
  const full = {
    id: uid(),
    status: 'neu',          // neu | geplant | erledigt | abgesagt
    source: 'Telefon',      // Website | Telefon | WhatsApp
    name: '',
    phone: '',
    address: '',
    area: '',
    service: '',
    problem: '',
    date: null,             // 'YYYY-MM-DD' (local date)
    time: null,             // 'HH:MM'
    notes: '',
    confirmedAt: null,
    remindedAt: null,
    createdAt: now,
    updatedAt: now,
    ...job,
  };
  store.jobs.push(full);
  writeStore(store);
  return clone(full);
}

export async function updateJob(id, patch) {
  const store = readStore();
  const job = store.jobs.find((j) => j.id === id);
  if (!job) throw new Error(`Auftrag ${id} nicht gefunden`);
  Object.assign(job, patch, { updatedAt: new Date().toISOString() });
  writeStore(store);
  return clone(job);
}
