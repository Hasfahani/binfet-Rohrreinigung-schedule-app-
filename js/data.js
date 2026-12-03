// Data layer. The UI only talks to these four async functions:
//   listJobs(), addJob(job), updateJob(id, patch), resetDemo()
// Today they use localStorage (with an in-memory fallback if storage is blocked).
// Later this file can be swapped for a Supabase version with the same functions.

import { todayKey, addDaysKey, uid } from './util.js';

const STORAGE_KEY = 'klempner-demo:v1';

// In-memory copy. Used when localStorage is blocked (private mode, strict settings).
let memory = null;

function readStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.jobs)) return parsed;
    }
  } catch {
    /* storage blocked or corrupt: fall back to memory */
  }
  return memory;
}

function writeStore(store) {
  memory = store;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    /* storage blocked: memory copy still works for this session */
  }
}

const clone = (v) => JSON.parse(JSON.stringify(v));

// Sample data is relative to today. If it was seeded on an earlier day,
// it is re-seeded so the demo always looks current.
function loadStore() {
  let store = readStore();
  if (!store || store.seededOn !== todayKey()) {
    store = { seededOn: todayKey(), jobs: sampleJobs() };
    writeStore(store);
  }
  return store;
}

/* ---------- Public API ---------- */

export async function listJobs() {
  return clone(loadStore().jobs);
}

export async function addJob(job) {
  const store = loadStore();
  const now = new Date().toISOString();
  const full = {
    id: uid(),
    status: 'neu',
    source: 'Telefon',
    name: '',
    phone: '',
    address: '',
    area: '',
    service: '',
    problem: '',
    date: null,
    time: null,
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
  const store = loadStore();
  const job = store.jobs.find((j) => j.id === id);
  if (!job) throw new Error(`Auftrag ${id} nicht gefunden`);
  Object.assign(job, patch, { updatedAt: new Date().toISOString() });
  writeStore(store);
  return clone(job);
}

export async function resetDemo() {
  const store = { seededOn: todayKey(), jobs: sampleJobs() };
  writeStore(store);
  return clone(store.jobs);
}

/* ---------- Sample data ---------- */

function minutesAgo(min) {
  return new Date(Date.now() - min * 60000).toISOString();
}

function sampleJobs() {
  const today = todayKey();
  const tomorrow = addDaysKey(today, 1);
  const base = { notes: '', confirmedAt: null, remindedAt: null };

  const jobs = [
    // --- Neue Anfragen ---
    {
      id: 's1', status: 'neu', source: 'Website',
      name: 'Katrin Hoffmann', phone: '0176 23456781',
      address: 'Neusser Str. 145', area: 'Nippes',
      service: 'Verstopfung',
      problem: 'Toilette verstopft, Wasser läuft kaum noch ab. Pümpel hat nicht geholfen.',
      date: null, time: null, createdAt: minutesAgo(25),
    },
    {
      id: 's2', status: 'neu', source: 'WhatsApp',
      name: 'Mehmet Yılmaz', phone: '+49 152 98765432',
      address: 'Kalker Hauptstr. 78', area: 'Kalk',
      service: 'Warmwasser/Boiler',
      problem: 'Durchlauferhitzer im Bad gibt kein warmes Wasser mehr. Sicherung ist drin.',
      date: null, time: null, createdAt: minutesAgo(100),
    },
    {
      id: 's3', status: 'neu', source: 'Telefon',
      name: 'Ingrid Schäfer', phone: '0221 4471230',
      address: 'Dürener Str. 233', area: 'Lindenthal',
      service: 'Wartung',
      problem: 'Jährliche Wartung der Gastherme. Gern vormittags, sie ist ab 9 Uhr zu Hause.',
      date: null, time: null, createdAt: minutesAgo(60 * 20),
    },

    // --- Heute ---
    {
      id: 's4', status: 'erledigt', source: 'Telefon',
      name: 'Thomas Becker', phone: '0171 5550123',
      address: 'Venloer Str. 412', area: 'Ehrenfeld',
      service: 'Bad & Sanitär',
      problem: 'Wasser tropft unter der Spüle, Siphon vermutlich undicht.',
      date: today, time: '08:00', createdAt: minutesAgo(60 * 26),
      confirmedAt: minutesAgo(60 * 25),
      notes: 'Siphon und Dichtung getauscht. 1 Std. Arbeitszeit + Material.',
    },
    {
      id: 's5', status: 'geplant', source: 'Website',
      name: 'Laura Wagner', phone: '0157 31234567',
      address: 'Berrenrather Str. 156', area: 'Sülz',
      service: 'Heizung',
      problem: 'Heizung bleibt kalt, obwohl Thermostat auf 5 steht. Druck an der Therme nur 0,5 bar.',
      date: today, time: '10:30', createdAt: minutesAgo(60 * 22),
      confirmedAt: minutesAgo(60 * 21),
    },
    {
      id: 's6', status: 'geplant', source: 'WhatsApp',
      name: 'Stefan Neumann', phone: '0160 7788990',
      address: 'Siegburger Str. 59', area: 'Deutz',
      service: 'Rohrbruch',
      problem: 'Feuchter Fleck an der Kellerdecke, Wasser tropft aus einer Leitung. Haupthahn ist zu.',
      date: today, time: '13:00', createdAt: minutesAgo(60 * 3),
      confirmedAt: minutesAgo(60 * 3 - 10),
    },
    {
      id: 's7', status: 'geplant', source: 'Telefon',
      name: 'Petra Klein', phone: '0221 3804415',
      address: 'Hauptstr. 88', area: 'Rodenkirchen',
      service: 'Bad & Sanitär',
      problem: 'Spülkasten läuft ständig nach, nachts hört man das Wasser rauschen.',
      date: today, time: '15:30', createdAt: minutesAgo(60 * 30),
      confirmedAt: minutesAgo(60 * 29),
    },

    // --- Morgen ---
    {
      id: 's8', status: 'geplant', source: 'Website',
      name: 'Jürgen Weber', phone: '0173 2468024',
      address: 'Frankfurter Str. 301', area: 'Mülheim',
      service: 'Warmwasser/Boiler',
      problem: 'Boiler macht laute Knackgeräusche, Wasser wird nur noch lauwarm.',
      date: tomorrow, time: '09:00', createdAt: minutesAgo(60 * 5),
      confirmedAt: minutesAgo(60 * 5 - 15),
    },
    {
      id: 's9', status: 'geplant', source: 'Telefon',
      name: 'Anna Lehmann', phone: '0151 11223344',
      address: 'Aachener Str. 520', area: 'Braunsfeld',
      service: 'Bad & Sanitär',
      problem: 'Wasserhahn in der Küche tropft, Dichtung vermutlich defekt.',
      date: tomorrow, time: '11:30', createdAt: minutesAgo(60 * 7),
      confirmedAt: minutesAgo(60 * 7 - 20),
    },
  ];

  return jobs.map((j) => ({ ...base, ...j, updatedAt: j.createdAt }));
}
