import { business } from './business.js';
import { listJobs, addJob, updateJob, resetDemo } from './data.js';
import {
  escapeHtml as e, todayKey, tomorrowKey, addDaysKey, nowTime,
  formatDateLong, formatDateFull, dayLabel, timeAgo,
  fillTemplate, waLink, telHref, mapsLink, debounce,
} from './util.js';

const $ = (sel, root = document) => root.querySelector(sel);

const els = {
  app: $('#app'),
  main: $('#main'),
  topbar: $('#topbar'),
  demobar: $('#demobar'),
  tabbar: $('#tabbar'),
  badge: $('#newBadge'),
  sheet: $('#sheet'),
  backdrop: $('#backdrop'),
  toast: $('#toast'),
};

const state = {
  tab: 'heute',
  jobs: [],
  sheet: null,       // { id, mode, pick: {day, date, time}, returnFocus }
  form: null,        // + Auftrag: { direct, pick }
  highlightId: null,
  demoIndex: 0,
};

/* =========================================================
   Helpers
   ========================================================= */

const ICON = {
  route: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="10" r="2.3" fill="currentColor"/></svg>',
  call: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.5 9 3l1.6 4-2 1.4a11 11 0 0 0 7 7l1.4-2 4 1.6-.5 2.4a2 2 0 0 1-2 1.6A16 16 0 0 1 5 5.5a2 2 0 0 1 1.6-2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  bell: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15L6 16zM10 20.5a2 2 0 0 0 4 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  move: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3.5 10h17M9 15h6m-2-2 2 2-2 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  done: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  cancel: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="m9 9 6 6m0-6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9 8.5c0 3.5 2.6 6.5 6.5 6.8l.8-1.6-1.8-.9-.9.9a4.6 4.6 0 0 1-2.6-2.6l.9-.9-.9-1.8L9 8.5z" fill="currentColor"/></svg>',
  globe: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3.5 12h17M12 3.5c2.5 2.6 2.5 14.4 0 17M12 3.5c-2.5 2.6-2.5 14.4 0 17" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
};

const SOURCE_CLASS = { Website: 'src-web', Telefon: 'src-tel', WhatsApp: 'src-wa' };

const findJob = (id) => state.jobs.find((j) => j.id === id);
const newJobs = () => state.jobs.filter((j) => j.status === 'neu').sort((a, b) => b.createdAt.localeCompare(a.createdAt));
const jobsOn = (key) =>
  state.jobs
    .filter((j) => j.date === key && (j.status === 'geplant' || j.status === 'erledigt'))
    .sort((a, b) => (a.time || '').localeCompare(b.time || ''));

function fullAddress(job) {
  const place = job.area ? `${business.city}-${job.area}` : business.city;
  return job.address ? `${job.address}, ${place}` : place;
}

function messageFor(kind, job, date, time) {
  return fillTemplate(business.templates[kind], {
    name: job.name,
    date: formatDateLong(date),
    time,
    address: fullAddress(job),
    service: job.service,
    business: business.name,
  });
}

function sourceChip(source) {
  return `<span class="chip ${SOURCE_CLASS[source] || ''}">${e(source)}</span>`;
}

let toastTimer;
function toast(text) {
  els.toast.textContent = text;
  els.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove('show'), 3200);
}

/* =========================================================
   Day / time picker (used in the sheet and in + Auftrag)
   ========================================================= */

function defaultPick() {
  const lastSlot = business.timeSlots[business.timeSlots.length - 1];
  const day = nowTime() >= lastSlot ? 'morgen' : 'heute';
  return { day, date: addDaysKey(todayKey(), 2), time: null };
}

function pickDateKey(pick) {
  if (pick.day === 'heute') return todayKey();
  if (pick.day === 'morgen') return tomorrowKey();
  return pick.date;
}

function slotInfo(dateKey, excludeId) {
  const taken = new Set(
    state.jobs
      .filter((j) => j.id !== excludeId && j.date === dateKey && (j.status === 'geplant' || j.status === 'erledigt'))
      .map((j) => j.time)
  );
  const isToday = dateKey === todayKey();
  const now = nowTime();
  return business.timeSlots.map((t) => ({
    time: t,
    taken: taken.has(t),
    past: isToday && t <= now,
  }));
}

function renderPicker(pick, excludeId, scope) {
  const dateKey = pickDateKey(pick);
  const slots = slotInfo(dateKey, excludeId);
  const anyFree = slots.some((s) => !s.taken && !s.past);
  const dayBtn = (value, label) =>
    `<button type="button" class="seg-btn" data-day="${value}" aria-pressed="${pick.day === value}">${label}</button>`;

  return `
    <div class="picker" data-picker="${scope}">
      <div class="seg" role="group" aria-label="Tag wählen">
        ${dayBtn('heute', 'Heute')}${dayBtn('morgen', 'Morgen')}${dayBtn('datum', 'Datum …')}
      </div>
      ${pick.day === 'datum' ? `
        <label class="field">
          <span class="field-label">Datum</span>
          <input type="date" class="input" data-pick-date min="${todayKey()}" value="${e(pick.date)}">
        </label>` : ''}
      <p class="picker-date">${e(formatDateFull(dateKey))}</p>
      ${anyFree ? '' : '<p class="hint">An diesem Tag ist keine Uhrzeit mehr frei.</p>'}
      <div class="slots" role="group" aria-label="Uhrzeit wählen">
        ${slots.map((s) => {
          const disabled = s.taken || s.past;
          const label = s.taken ? `${s.time}, belegt` : s.past ? `${s.time}, vorbei` : s.time;
          return `<button type="button" class="slot${s.taken ? ' taken' : ''}" data-slot="${s.time}"
            aria-pressed="${pick.time === s.time}" aria-label="${label}" ${disabled ? 'disabled' : ''}>${s.time}</button>`;
        }).join('')}
      </div>
    </div>`;
}

function handlePickerClick(target, pick) {
  const dayBtn = target.closest('[data-day]');
  if (dayBtn) {
    pick.day = dayBtn.dataset.day;
    pick.time = null;
    return true;
  }
  const slotBtn = target.closest('[data-slot]');
  if (slotBtn && !slotBtn.disabled) {
    pick.time = slotBtn.dataset.slot;
    return true;
  }
  return false;
}

/* =========================================================
   Main views
   ========================================================= */

function renderCard(job) {
  const isNew = job.status === 'neu';
  const timeCol = isNew
    ? `<span class="card-time-main">Neu</span><span class="card-time-sub">${e(timeAgo(job.createdAt))}</span>`
    : `<span class="card-time-main">${e(job.time)}</span><span class="card-time-sub">Uhr</span>`;
  const flags = [];
  if (job.status === 'erledigt') flags.push('<span class="flag flag-done">Erledigt ✓</span>');
  if (job.status === 'geplant' && job.remindedAt) flags.push('<span class="flag">Erinnert ✓</span>');
  if (job.notes) flags.push('<span class="flag">Notiz</span>');

  return `
    <li>
      <button type="button" class="card status-${e(job.status)}${state.highlightId === job.id ? ' highlight' : ''}" data-open="${e(job.id)}">
        <span class="card-time">${timeCol}</span>
        <span class="card-body">
          <span class="card-top">
            <span class="card-service">${e(job.service)}</span>
            ${sourceChip(job.source)}
          </span>
          <span class="card-name">${e(job.name)}</span>
          <span class="card-area">${e(job.area || business.city)}</span>
          <span class="card-problem">${e(job.problem)}</span>
          ${flags.length ? `<span class="card-flags">${flags.join('')}</span>` : ''}
        </span>
      </button>
    </li>`;
}

function renderDay(key, label) {
  const list = jobsOn(key);
  const done = list.filter((j) => j.status === 'erledigt').length;
  const nNew = newJobs().length;
  return `
    <section class="summary" aria-label="Übersicht ${label}">
      <div class="stat"><span class="stat-num">${list.length}</span><span class="stat-label">Termine</span></div>
      <div class="stat"><span class="stat-num">${done}</span><span class="stat-label">erledigt</span></div>
      <button type="button" class="stat stat-link${nNew ? ' has-new' : ''}" data-goto="neu">
        <span class="stat-num">${nNew}</span><span class="stat-label">neue Anfragen</span>
      </button>
    </section>
    <h2 class="section-title">${label} <span class="muted">· ${e(formatDateLong(key))}</span></h2>
    ${list.length
      ? `<ul class="cards">${list.map(renderCard).join('')}</ul>`
      : `<p class="empty">Keine Termine für ${label.toLowerCase()}.</p>`}`;
}

function renderNew() {
  const list = newJobs();
  return `
    <button type="button" class="demo-btn" id="demoEnquiry">
      ${ICON.globe}
      <span>Demo: Kunde schickt Formular auf der Website</span>
    </button>
    <h2 class="section-title">Neue Anfragen <span class="muted">· ${list.length}</span></h2>
    ${list.length
      ? `<ul class="cards">${list.map(renderCard).join('')}</ul>`
      : '<p class="empty">Keine neuen Anfragen. Alles erledigt!</p>'}`;
}

function renderForm() {
  if (!state.form) state.form = { direct: false, pick: defaultPick() };
  const opt = (v) => `<option value="${e(v)}">${e(v)}</option>`;
  return `
    <form class="form" id="jobForm" novalidate>
      <h2 class="section-title">Neuer Auftrag</h2>
      <p class="muted form-intro">Für Anfragen per Telefon oder WhatsApp.</p>

      <fieldset class="field">
        <legend class="field-label">Quelle</legend>
        <div class="seg">
          <label class="seg-radio"><input type="radio" name="source" value="Telefon" checked><span>Telefon</span></label>
          <label class="seg-radio"><input type="radio" name="source" value="WhatsApp"><span>WhatsApp</span></label>
        </div>
      </fieldset>

      <label class="field">
        <span class="field-label">Name *</span>
        <input class="input" name="name" autocomplete="name" required>
        <span class="field-error" data-error="name">Bitte Namen eingeben.</span>
      </label>
      <label class="field">
        <span class="field-label">Telefon / WhatsApp *</span>
        <input class="input" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="0176 1234567" required>
        <span class="field-error" data-error="phone">Bitte Telefonnummer eingeben.</span>
      </label>
      <label class="field">
        <span class="field-label">Straße und Hausnummer *</span>
        <input class="input" name="address" autocomplete="street-address" placeholder="Musterstr. 12" required>
        <span class="field-error" data-error="address">Bitte Adresse eingeben.</span>
      </label>
      <div class="field-row">
        <label class="field">
          <span class="field-label">Stadtteil</span>
          <select class="input" name="area">${business.areas.map(opt).join('')}</select>
        </label>
        <label class="field">
          <span class="field-label">Leistung</span>
          <select class="input" name="service">${business.services.map(opt).join('')}</select>
        </label>
      </div>
      <label class="field">
        <span class="field-label">Problem</span>
        <textarea class="input" name="problem" rows="3" placeholder="z. B. Wasser tropft unter der Spüle"></textarea>
      </label>

      <label class="check">
        <input type="checkbox" name="direct" ${state.form.direct ? 'checked' : ''}>
        <span>Termin direkt festlegen</span>
      </label>
      <div id="formPicker" ${state.form.direct ? '' : 'hidden'}>
        ${renderPicker(state.form.pick, null, 'form')}
        <span class="field-error" data-error="time">Bitte eine Uhrzeit wählen.</span>
      </div>

      <button type="submit" class="btn btn-primary btn-block">Auftrag speichern</button>
    </form>`;
}

function renderMain({ keepForm = false } = {}) {
  if (state.tab === 'auftrag' && keepForm && $('#jobForm')) return;
  let html = '';
  if (state.tab === 'neu') html = renderNew();
  else if (state.tab === 'heute') html = renderDay(todayKey(), 'Heute');
  else if (state.tab === 'morgen') html = renderDay(tomorrowKey(), 'Morgen');
  else html = renderForm();
  els.main.innerHTML = html;
}

function renderChrome() {
  for (const btn of els.tabbar.querySelectorAll('[data-tab]')) {
    const active = btn.dataset.tab === state.tab;
    btn.classList.toggle('active', active);
    if (active) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  }
  const n = newJobs().length;
  els.badge.textContent = String(n);
  els.badge.hidden = n === 0;
  const newTab = els.tabbar.querySelector('[data-tab="neu"]');
  newTab.setAttribute('aria-label', n ? `Neu, ${n} neue Anfragen` : 'Neu');
}

function render(opts) {
  renderChrome();
  renderMain(opts);
  if (state.sheet) renderSheet();
}

async function refresh(opts) {
  state.jobs = await listJobs();
  render(opts);
}

function setTab(tab) {
  state.tab = tab;
  renderChrome();
  renderMain();
  els.main.scrollTop = 0;
}

/* =========================================================
   Job detail sheet
   ========================================================= */

function openSheet(id, mode = 'view', returnFocus = document.activeElement) {
  state.sheet = { id, mode, pick: defaultPick(), returnFocus, cancelArmed: false };
  els.backdrop.hidden = false;
  els.sheet.hidden = false;
  for (const el of [els.topbar, els.demobar, els.main, els.tabbar]) el.inert = true;
  renderSheet();
  requestAnimationFrame(() => {
    els.sheet.classList.add('open');
    els.backdrop.classList.add('open');
    $('#sheetTitle', els.sheet)?.focus();
  });
}

function closeSheet() {
  if (!state.sheet) return;
  flushNotes();
  const { returnFocus, id } = state.sheet;
  state.sheet = null;
  els.sheet.classList.remove('open');
  els.backdrop.classList.remove('open');
  for (const el of [els.topbar, els.demobar, els.main, els.tabbar]) el.inert = false;
  els.sheet.hidden = true;
  els.backdrop.hidden = true;
  els.sheet.innerHTML = '';
  const again = els.main.querySelector(`[data-open="${CSS.escape(id)}"]`);
  (again || (returnFocus && document.contains(returnFocus) ? returnFocus : els.main)).focus?.();
}

function infoRows(job) {
  const rows = [];
  if (job.date && job.status !== 'neu') {
    rows.push(['Termin', `${dayLabel(job.date)}, ${formatDateLong(job.date)} · ${job.time} Uhr`]);
  }
  rows.push(['Adresse', fullAddress(job)]);
  rows.push(['Telefon', job.phone || '–']);
  rows.push(['Problem', job.problem || '–']);
  rows.push(['Eingang', `${job.source} · ${timeAgo(job.createdAt)}`]);
  return `<dl class="info">${rows.map(([k, v]) => `<div class="info-row"><dt>${k}</dt><dd>${e(v)}</dd></div>`).join('')}</dl>`;
}

function notesField(job) {
  return `
    <label class="field notes">
      <span class="field-label">Notizen <span class="save-state" id="saveState" aria-live="polite"></span></span>
      <textarea class="input" id="notes" rows="3" placeholder="z. B. Material, Zugang, Absprachen …">${e(job.notes)}</textarea>
    </label>`;
}

function sendBlock(kind, job, date, time) {
  const msg = messageFor(kind, job, date, time);
  const title = kind === 'confirmation' ? 'Termin bestätigen' : 'Erinnerung senden';
  return `
    <div class="send">
      <h3 class="block-title">${title}</h3>
      <p class="muted small">An ${e(job.name)} · ${e(job.phone)}</p>
      <div class="message" aria-label="Nachricht">${e(msg)}</div>
      <ol class="steps">
        <li>
          <a class="btn btn-wa btn-block" href="${e(waLink(job.phone, msg))}" target="_blank" rel="noopener">
            ${ICON.wa}<span>1. In WhatsApp öffnen</span>
          </a>
        </li>
        <li>
          <button type="button" class="btn btn-primary btn-block" data-act="${kind === 'confirmation' ? 'confirm-sent' : 'remind-sent'}">
            2. Gesendet ✓
          </button>
        </li>
      </ol>
      ${kind === 'confirmation' ? '<button type="button" class="btn btn-ghost btn-block" data-act="confirm-silent">Ohne Nachricht speichern</button>' : ''}
      <button type="button" class="btn btn-ghost btn-block" data-act="back">Zurück</button>
    </div>`;
}

function renderSheet() {
  const s = state.sheet;
  const job = s && findJob(s.id);
  if (!job) { closeSheet(); return; }

  const focusKey = captureFocus();
  let body = '';

  if (s.mode === 'confirm') {
    body = sendBlock('confirmation', job, pickDateKey(s.pick), s.pick.time);
  } else if (s.mode === 'remind') {
    body = sendBlock('reminder', job, job.date, job.time);
  } else if (s.mode === 'cancel') {
    body = `
      <div class="confirm-box" role="alert">
        <p><strong>${job.status === 'neu' ? 'Anfrage' : 'Termin'} von ${e(job.name)} wirklich absagen?</strong></p>
        <p class="muted small">Der Auftrag verschwindet aus den Listen.</p>
        <div class="btn-row">
          <button type="button" class="btn btn-ghost" data-act="back">Nein, zurück</button>
          <button type="button" class="btn btn-danger" data-act="cancel-yes">Ja, absagen</button>
        </div>
      </div>`;
  } else if (s.mode === 'schedule' || job.status === 'neu') {
    const reschedule = job.status !== 'neu';
    body = `
      ${job.status === 'neu' ? infoRows(job) : ''}
      <div class="block">
        <h3 class="block-title">${reschedule ? 'Termin verschieben' : 'Termin festlegen'}</h3>
        ${reschedule ? `<p class="muted small">Bisher: ${e(dayLabel(job.date))}, ${e(job.time)} Uhr</p>` : ''}
        ${renderPicker(s.pick, job.id, 'sheet')}
        <button type="button" class="btn btn-wa btn-block" data-act="to-confirm" ${s.pick.time ? '' : 'disabled'}>
          ${ICON.wa}<span>Termin bestätigen per WhatsApp</span>
        </button>
        ${s.pick.time ? '' : '<p class="hint center">Erst Tag und Uhrzeit wählen.</p>'}
        ${reschedule ? '<button type="button" class="btn btn-ghost btn-block" data-act="back">Zurück</button>' : ''}
      </div>
      ${job.status === 'neu' ? `
        <div class="actions actions-2">
          <a class="action" href="${e(telHref(job.phone))}">${ICON.call}<span>Anrufen</span><small>${e(job.phone)}</small></a>
          <button type="button" class="action action-danger" data-act="cancel">${ICON.cancel}<span>Absagen</span></button>
        </div>
        ${notesField(job)}` : ''}`;
  } else {
    const isTomorrow = job.date === tomorrowKey();
    const done = job.status === 'erledigt';
    body = `
      ${done ? '<p class="banner banner-done">Erledigt ✓</p>' : ''}
      ${infoRows(job)}
      <div class="actions">
        <a class="action" href="${e(mapsLink(fullAddress(job)))}" target="_blank" rel="noopener">${ICON.route}<span>Route</span></a>
        <a class="action" href="${e(telHref(job.phone))}">${ICON.call}<span>Anrufen</span><small>${e(job.phone)}</small></a>
        ${!done && isTomorrow ? `<button type="button" class="action" data-act="remind">${ICON.bell}<span>Erinnern</span>${job.remindedAt ? '<small>bereits gesendet</small>' : ''}</button>` : ''}
        ${!done ? `<button type="button" class="action" data-act="reschedule">${ICON.move}<span>Verschieben</span></button>` : ''}
        ${!done ? `<button type="button" class="action action-ok" data-act="done">${ICON.done}<span>Erledigt</span></button>` : ''}
        ${!done ? `<button type="button" class="action action-danger" data-act="cancel">${ICON.cancel}<span>Absagen</span></button>` : ''}
        ${done ? `<button type="button" class="action" data-act="undone">${ICON.move}<span>Wieder öffnen</span></button>` : ''}
      </div>
      ${notesField(job)}`;
  }

  els.sheet.innerHTML = `
    <div class="sheet-handle" aria-hidden="true"></div>
    <header class="sheet-head">
      <div>
        <h2 class="sheet-title" id="sheetTitle" tabindex="-1">${e(job.name)}</h2>
        <p class="sheet-sub">${e(job.service)} ${sourceChip(job.source)}</p>
      </div>
      <button type="button" class="icon-btn" data-act="close" aria-label="Schließen">${ICON.close}</button>
    </header>
    <div class="sheet-body">${body}</div>`;

  restoreFocus(focusKey);
}

// Keep keyboard focus on the same control after re-rendering the sheet.
function captureFocus() {
  const a = document.activeElement;
  if (!a || !els.sheet.contains(a)) return null;
  for (const attr of ['data-slot', 'data-day', 'data-act']) {
    if (a.hasAttribute(attr)) return `[${attr}="${a.getAttribute(attr)}"]`;
  }
  return null;
}
function restoreFocus(selector) {
  if (!selector) return;
  const el = els.sheet.querySelector(selector);
  if (el && !el.disabled) el.focus();
  else $('#sheetTitle', els.sheet)?.focus();
}

/* ---------- Notes autosave ---------- */

const saveNotes = debounce(async (id, value) => {
  const job = findJob(id);
  if (!job || job.notes === value) {
    setSaveState('');
    return;
  }
  const updated = await updateJob(id, { notes: value });
  Object.assign(job, updated);
  setSaveState('Gespeichert ✓');
  renderMain({ keepForm: true });
}, 600);

function setSaveState(text) {
  const el = $('#saveState');
  if (el) el.textContent = text;
}

function flushNotes() {
  const ta = $('#notes', els.sheet);
  if (ta && state.sheet) saveNotes.flush(state.sheet.id, ta.value);
}

/* ---------- Sheet actions ---------- */

async function sheetAction(act) {
  const s = state.sheet;
  const job = findJob(s.id);
  if (!job) return;

  switch (act) {
    case 'close':
      closeSheet();
      return;
    case 'back':
      s.mode = 'view';
      if (job.status !== 'neu' && s.prevMode === 'schedule') s.mode = 'schedule';
      s.prevMode = null;
      break;
    case 'to-confirm':
      if (!s.pick.time) return;
      s.prevMode = s.mode === 'schedule' ? 'schedule' : null;
      s.mode = 'confirm';
      break;
    case 'confirm-sent':
    case 'confirm-silent': {
      const date = pickDateKey(s.pick);
      const time = s.pick.time;
      const moved = job.status === 'geplant';
      await updateJob(job.id, {
        status: 'geplant', date, time,
        confirmedAt: act === 'confirm-sent' ? new Date().toISOString() : job.confirmedAt,
        remindedAt: moved ? null : job.remindedAt,
      });
      state.highlightId = job.id;
      closeSheet();
      if (date === todayKey()) state.tab = 'heute';
      else if (date === tomorrowKey()) state.tab = 'morgen';
      await refresh();
      toast(`${moved ? 'Verschoben' : 'Termin gespeichert'}: ${dayLabel(date)}, ${time} Uhr`);
      focusCard(job.id);
      return;
    }
    case 'remind':
      s.mode = 'remind';
      break;
    case 'remind-sent':
      await updateJob(job.id, { remindedAt: new Date().toISOString() });
      s.mode = 'view';
      await refresh();
      toast(`Erinnerung an ${job.name} gesendet`);
      return;
    case 'reschedule':
      s.mode = 'schedule';
      s.pick = defaultPick();
      break;
    case 'done':
      await updateJob(job.id, { status: 'erledigt' });
      await refresh();
      toast(`${job.name}: erledigt ✓`);
      return;
    case 'undone':
      await updateJob(job.id, { status: 'geplant' });
      await refresh();
      return;
    case 'cancel':
      s.mode = 'cancel';
      break;
    case 'cancel-yes':
      await updateJob(job.id, { status: 'abgesagt' });
      closeSheet();
      await refresh();
      toast(`${job.status === 'neu' ? 'Anfrage' : 'Termin'} von ${job.name} abgesagt`);
      return;
    default:
      return;
  }
  renderSheet();
  if (['confirm', 'remind', 'cancel', 'view', 'schedule'].includes(s.mode) && !els.sheet.contains(document.activeElement)) {
    $('#sheetTitle', els.sheet)?.focus();
  }
  els.sheet.scrollTop = 0;
}

function focusCard(id) {
  const card = els.main.querySelector(`[data-open="${CSS.escape(id)}"]`);
  if (card) {
    card.scrollIntoView({ block: 'center', behavior: 'smooth' });
    card.focus({ preventScroll: true });
  }
  setTimeout(() => {
    state.highlightId = null;
    els.main.querySelector('.card.highlight')?.classList.remove('highlight');
  }, 2500);
}

/* =========================================================
   + Auftrag form
   ========================================================= */

async function submitForm(form) {
  const data = new FormData(form);
  const val = (k) => String(data.get(k) || '').trim();
  const errors = [];
  for (const k of ['name', 'phone', 'address']) if (!val(k)) errors.push(k);
  const direct = state.form.direct;
  if (direct && !state.form.pick.time) errors.push('time');

  for (const el of form.querySelectorAll('[data-error]')) el.classList.toggle('show', errors.includes(el.dataset.error));
  for (const k of ['name', 'phone', 'address']) form.elements[k].setAttribute('aria-invalid', String(errors.includes(k)));
  if (errors.length) {
    const first = errors[0] === 'time' ? form.querySelector('[data-slot]:not([disabled])') : form.elements[errors[0]];
    first?.focus();
    return;
  }

  const job = await addJob({
    status: 'neu',
    source: val('source') || 'Telefon',
    name: val('name'),
    phone: val('phone'),
    address: val('address'),
    area: val('area'),
    service: val('service'),
    problem: val('problem'),
  });

  const pick = { ...state.form.pick };
  state.form = null;
  state.highlightId = job.id;

  if (direct) {
    // Open the confirmation step so the appointment can be confirmed via WhatsApp.
    state.tab = 'neu';
    await refresh();
    openSheet(job.id, 'confirm', null);
    state.sheet.pick = pick;
    renderSheet();
    toast('Auftrag gespeichert – jetzt Termin bestätigen');
  } else {
    state.tab = 'neu';
    await refresh();
    toast(`Neue Anfrage von ${job.name} gespeichert`);
    focusCard(job.id);
  }
}

/* =========================================================
   Demo: website enquiry
   ========================================================= */

const DEMO_ENQUIRIES = [
  { name: 'Sabine Krämer', phone: '0178 4561237', address: 'Zülpicher Str. 40', area: 'Sülz', service: 'Verstopfung',
    problem: 'Dusche läuft nicht mehr ab, nach zwei Minuten steht das Wasser in der Wanne.' },
  { name: 'Michael Schmitz', phone: '0162 9081726', address: 'Bergisch Gladbacher Str. 610', area: 'Mülheim', service: 'Heizung',
    problem: 'Heizkörper im Wohnzimmer gluckert und wird nur oben warm.' },
  { name: 'Elif Demir', phone: '+49 170 3344556', address: 'Severinstr. 120', area: 'Altstadt', service: 'Bad & Sanitär',
    problem: 'Unter dem Waschbecken ist alles nass, das Eckventil tropft.' },
  { name: 'Frank Richter', phone: '0221 7712345', address: 'Bonner Str. 270', area: 'Bayenthal', service: 'Warmwasser/Boiler',
    problem: 'Seit heute Morgen kein warmes Wasser. Die Gastherme zeigt eine Störung an.' },
  { name: 'Julia Brandt', phone: '0159 01234567', address: 'Subbelrather Str. 300', area: 'Ehrenfeld', service: 'Bad & Sanitär',
    problem: 'Wir planen ein neues Bad und hätten gern einen Termin zur Besichtigung.' },
  { name: 'Hans-Peter Vogel', phone: '0172 6655443', address: 'Porzer Ringstr. 12', area: 'Porz', service: 'Notdienst',
    problem: 'Wasser kommt aus der Wand im Keller, Haupthahn lässt sich nicht ganz schließen!' },
];

async function addDemoEnquiry() {
  const sample = DEMO_ENQUIRIES[state.demoIndex % DEMO_ENQUIRIES.length];
  state.demoIndex++;
  const job = await addJob({ ...sample, status: 'neu', source: 'Website' });
  state.highlightId = job.id;
  state.tab = 'neu';
  await refresh();
  toast(`Neue Website-Anfrage: ${job.name} – ${job.service}`);
  focusCard(job.id);
}

/* =========================================================
   Events
   ========================================================= */

els.tabbar.addEventListener('click', (ev) => {
  const btn = ev.target.closest('[data-tab]');
  if (btn) setTab(btn.dataset.tab);
});

$('#resetBtn').addEventListener('click', async () => {
  await resetDemo();
  state.form = null;
  state.highlightId = null;
  if (state.sheet) closeSheet();
  await refresh();
  toast('Beispieldaten wiederhergestellt');
});

els.main.addEventListener('click', async (ev) => {
  const t = ev.target;
  const open = t.closest('[data-open]');
  if (open) return openSheet(open.dataset.open, 'view', open);
  if (t.closest('[data-goto]')) return setTab(t.closest('[data-goto]').dataset.goto);
  if (t.closest('#demoEnquiry')) return addDemoEnquiry();

  const picker = t.closest('[data-picker="form"]');
  if (picker && state.form && handlePickerClick(t, state.form.pick)) {
    const focusSel = t.closest('[data-slot]') ? `[data-slot="${state.form.pick.time}"]` : `[data-day="${state.form.pick.day}"]`;
    rerenderFormPicker();
    $(`#formPicker ${focusSel}`)?.focus();
  }
});

function rerenderFormPicker() {
  const box = $('#formPicker');
  if (!box) return;
  const err = box.querySelector('[data-error="time"]');
  const showErr = err?.classList.contains('show') && !state.form.pick.time;
  box.innerHTML = `${renderPicker(state.form.pick, null, 'form')}
    <span class="field-error${showErr ? ' show' : ''}" data-error="time">Bitte eine Uhrzeit wählen.</span>`;
}

els.main.addEventListener('change', (ev) => {
  const t = ev.target;
  if (t.name === 'direct' && state.form) {
    state.form.direct = t.checked;
    $('#formPicker').hidden = !t.checked;
  }
  if (t.matches('[data-pick-date]') && state.form && t.value) {
    state.form.pick.date = t.value < todayKey() ? todayKey() : t.value;
    state.form.pick.time = null;
    rerenderFormPicker();
    $('#formPicker [data-pick-date]')?.focus();
  }
});

els.main.addEventListener('submit', (ev) => {
  ev.preventDefault();
  if (ev.target.id === 'jobForm') submitForm(ev.target);
});

els.sheet.addEventListener('click', (ev) => {
  const t = ev.target;
  const s = state.sheet;
  if (!s) return;
  if (t.closest('[data-picker="sheet"]') && handlePickerClick(t, s.pick)) {
    renderSheet();
    return;
  }
  const act = t.closest('[data-act]');
  if (act && !act.disabled) sheetAction(act.dataset.act);
});

els.sheet.addEventListener('change', (ev) => {
  const t = ev.target;
  if (t.matches('[data-pick-date]') && state.sheet && t.value) {
    state.sheet.pick.date = t.value < todayKey() ? todayKey() : t.value;
    state.sheet.pick.time = null;
    renderSheet();
    $('[data-pick-date]', els.sheet)?.focus();
  }
});

els.sheet.addEventListener('input', (ev) => {
  if (ev.target.id === 'notes' && state.sheet) {
    setSaveState('…');
    saveNotes(state.sheet.id, ev.target.value);
  }
});

els.sheet.addEventListener('focusout', (ev) => {
  if (ev.target.id === 'notes') flushNotes();
});

els.backdrop.addEventListener('click', closeSheet);

document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape' && state.sheet) {
    ev.preventDefault();
    closeSheet();
  }
});

// Save notes if the page is hidden or closed.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') flushNotes();
});

/* =========================================================
   Start
   ========================================================= */

function renderHeader() {
  $('#bizName').textContent = business.name;
  $('#todayLabel').textContent = formatDateFull(todayKey());
  document.title = `${business.name} – Terminplaner (Demo)`;
}

renderHeader();
refresh();
