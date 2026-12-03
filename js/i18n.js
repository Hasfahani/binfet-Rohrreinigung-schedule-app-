// Translations (German / English). German is the default.
// Stored values (service, source, status) stay German in the data;
// they are translated only for display.

const STORAGE_KEY = 'binfet:lang';
const LOCALES = { de: 'de-DE', en: 'en-GB' };

function loadLang() {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    if (v === 'de' || v === 'en') return v;
  } catch {
    /* storage blocked */
  }
  return 'de';
}

let lang = loadLang();

export const getLang = () => lang;
export const locale = () => LOCALES[lang];

export function setLang(next) {
  if (next !== 'de' && next !== 'en') return;
  lang = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    /* storage blocked: language still switches for this visit */
  }
}

const STRINGS = {
  de: {
    appTitle: 'Terminplaner',
    docTitle: '{name} – Terminplaner',
    langButton: 'EN',
    langAria: 'Switch to English',
    tabNew: 'Neu',
    tabToday: 'Heute',
    tabTomorrow: 'Morgen',
    tabAdd: '+ Auftrag',
    tabNewAria: 'Neu, {n} neue Anfragen',
    navAria: 'Ansicht',

    today: 'Heute',
    tomorrow: 'Morgen',
    newLabel: 'Neu',
    timeSuffix: 'Uhr',
    timeFmt: '{time} Uhr',
    justNow: 'gerade eben',
    minAgo: 'vor {n} Min.',
    hoursAgo: 'vor {n} Std.',
    yesterdayAt: 'gestern, {time}',

    summaryAria: 'Übersicht',
    statJobs: 'Termine',
    statDone: 'erledigt',
    statNew: 'neue Anfragen',
    emptyToday: 'Keine Termine für heute.',
    emptyTomorrow: 'Keine Termine für morgen.',

    flagDone: 'Erledigt ✓',
    flagReminded: 'Erinnert ✓',
    flagNote: 'Notiz',

    newHeading: 'Neue Anfragen',
    emptyNew: 'Keine neuen Anfragen.',

    formTitle: 'Neuer Auftrag',
    formIntro: 'Für Anfragen per Telefon oder WhatsApp.',
    fSource: 'Quelle',
    fName: 'Name *',
    fPhone: 'Telefon / WhatsApp *',
    fAddress: 'Straße und Hausnummer *',
    fAddressPh: 'Musterstr. 12',
    fArea: 'Stadtteil',
    fService: 'Leistung',
    fProblem: 'Problem',
    fProblemPh: 'z. B. Wasser tropft unter der Spüle',
    fDirect: 'Termin direkt festlegen',
    fSubmit: 'Auftrag speichern',
    errName: 'Bitte Namen eingeben.',
    errPhone: 'Bitte Telefonnummer eingeben.',
    errAddress: 'Bitte Adresse eingeben.',
    errTime: 'Bitte eine Uhrzeit wählen.',

    pickDayAria: 'Tag wählen',
    pickDate: 'Datum …',
    dateLabel: 'Datum',
    noFreeSlots: 'An diesem Tag ist keine Uhrzeit mehr frei.',
    pickTimeAria: 'Uhrzeit wählen',
    slotTaken: '{time}, belegt',
    slotPast: '{time}, vorbei',

    close: 'Schließen',
    iAppointment: 'Termin',
    iAddress: 'Adresse',
    iPhone: 'Telefon',
    iProblem: 'Problem',
    iReceived: 'Eingang',
    notes: 'Notizen',
    notesPh: 'z. B. Material, Zugang, Absprachen …',
    saved: 'Gespeichert ✓',

    confirmTitle: 'Termin bestätigen',
    remindTitle: 'Erinnerung senden',
    sendTo: 'An {name} · {phone}',
    messageAria: 'Nachricht',
    openWa: '1. In WhatsApp öffnen',
    sent: '2. Gesendet ✓',
    saveSilent: 'Ohne Nachricht speichern',
    back: 'Zurück',

    cancelEnquiryQ: 'Anfrage von {name} wirklich absagen?',
    cancelJobQ: 'Termin von {name} wirklich absagen?',
    cancelHint: 'Der Auftrag verschwindet aus den Listen.',
    cancelNo: 'Nein, zurück',
    cancelYes: 'Ja, absagen',

    reschedule: 'Termin verschieben',
    schedule: 'Termin festlegen',
    currently: 'Bisher: {when}',
    confirmWa: 'Termin bestätigen per WhatsApp',
    chooseFirst: 'Erst Tag und Uhrzeit wählen.',

    aRoute: 'Route',
    aCall: 'Anrufen',
    aRemind: 'Erinnern',
    aRemindSent: 'bereits gesendet',
    aMove: 'Verschieben',
    aDone: 'Erledigt',
    aCancel: 'Absagen',
    aReopen: 'Wieder öffnen',
    bannerDone: 'Erledigt ✓',

    tSaved: 'Termin gespeichert: {when}',
    tMoved: 'Verschoben: {when}',
    tReminded: 'Erinnerung an {name} gesendet',
    tDone: '{name}: erledigt ✓',
    tEnquiryCancelled: 'Anfrage von {name} abgesagt',
    tJobCancelled: 'Termin von {name} abgesagt',
    tFormConfirm: 'Auftrag gespeichert – jetzt Termin bestätigen',
    tFormSaved: 'Neue Anfrage von {name} gespeichert',
  },

  en: {
    appTitle: 'Scheduler',
    docTitle: '{name} – Scheduler',
    langButton: 'DE',
    langAria: 'Auf Deutsch umschalten',
    tabNew: 'New',
    tabToday: 'Today',
    tabTomorrow: 'Tomorrow',
    tabAdd: '+ Job',
    tabNewAria: 'New, {n} new enquiries',
    navAria: 'View',

    today: 'Today',
    tomorrow: 'Tomorrow',
    newLabel: 'New',
    timeSuffix: '',
    timeFmt: '{time}',
    justNow: 'just now',
    minAgo: '{n} min ago',
    hoursAgo: '{n} h ago',
    yesterdayAt: 'yesterday, {time}',

    summaryAria: 'Summary',
    statJobs: 'Jobs',
    statDone: 'done',
    statNew: 'new enquiries',
    emptyToday: 'No jobs today.',
    emptyTomorrow: 'No jobs tomorrow.',

    flagDone: 'Done ✓',
    flagReminded: 'Reminded ✓',
    flagNote: 'Note',

    newHeading: 'New enquiries',
    emptyNew: 'No new enquiries.',

    formTitle: 'New job',
    formIntro: 'For enquiries by phone or WhatsApp.',
    fSource: 'Source',
    fName: 'Name *',
    fPhone: 'Phone / WhatsApp *',
    fAddress: 'Street and number *',
    fAddressPh: 'Musterstr. 12',
    fArea: 'District',
    fService: 'Service',
    fProblem: 'Problem',
    fProblemPh: 'e.g. water dripping under the sink',
    fDirect: 'Set the appointment now',
    fSubmit: 'Save job',
    errName: 'Please enter a name.',
    errPhone: 'Please enter a phone number.',
    errAddress: 'Please enter an address.',
    errTime: 'Please choose a time.',

    pickDayAria: 'Choose a day',
    pickDate: 'Date …',
    dateLabel: 'Date',
    noFreeSlots: 'No free times left on this day.',
    pickTimeAria: 'Choose a time',
    slotTaken: '{time}, booked',
    slotPast: '{time}, past',

    close: 'Close',
    iAppointment: 'When',
    iAddress: 'Address',
    iPhone: 'Phone',
    iProblem: 'Problem',
    iReceived: 'Received',
    notes: 'Notes',
    notesPh: 'e.g. parts, access, agreements …',
    saved: 'Saved ✓',

    confirmTitle: 'Confirm appointment',
    remindTitle: 'Send reminder',
    sendTo: 'To {name} · {phone}',
    messageAria: 'Message',
    openWa: '1. Open in WhatsApp',
    sent: '2. Sent ✓',
    saveSilent: 'Save without a message',
    back: 'Back',

    cancelEnquiryQ: 'Cancel the enquiry from {name}?',
    cancelJobQ: 'Cancel the appointment with {name}?',
    cancelHint: 'The job will be removed from the lists.',
    cancelNo: 'No, go back',
    cancelYes: 'Yes, cancel',

    reschedule: 'Reschedule',
    schedule: 'Set appointment',
    currently: 'Currently: {when}',
    confirmWa: 'Confirm via WhatsApp',
    chooseFirst: 'Choose a day and time first.',

    aRoute: 'Route',
    aCall: 'Call',
    aRemind: 'Remind',
    aRemindSent: 'already sent',
    aMove: 'Reschedule',
    aDone: 'Done',
    aCancel: 'Cancel',
    aReopen: 'Reopen',
    bannerDone: 'Done ✓',

    tSaved: 'Appointment saved: {when}',
    tMoved: 'Rescheduled: {when}',
    tReminded: 'Reminder sent to {name}',
    tDone: '{name}: done ✓',
    tEnquiryCancelled: 'Enquiry from {name} cancelled',
    tJobCancelled: 'Appointment with {name} cancelled',
    tFormConfirm: 'Job saved – now confirm the appointment',
    tFormSaved: 'New enquiry from {name} saved',
  },
};

export function t(key, vars = {}) {
  const str = STRINGS[lang][key] ?? STRINGS.de[key] ?? key;
  return str.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

/* ---------- Stored values -> display labels ---------- */

const SERVICES_EN = {
  'Rohrbruch': 'Burst pipe',
  'Verstopfung': 'Blockage',
  'Heizung': 'Heating',
  'Warmwasser/Boiler': 'Hot water/Boiler',
  'Bad & Sanitär': 'Bathroom & sanitary',
  'Wartung': 'Maintenance',
  'Notdienst': 'Emergency',
};
const SOURCES_EN = { Website: 'Website', Telefon: 'Phone', WhatsApp: 'WhatsApp' };

export const serviceLabel = (s) => (lang === 'en' ? SERVICES_EN[s] || s : s);
export const sourceLabel = (s) => (lang === 'en' ? SOURCES_EN[s] || s : s);

/* ---------- Example customer texts ----------
   Texts customers type are shown as typed. Only the built-in example
   texts have an English version, so the English view reads naturally. */

const SAMPLE_TEXT_EN = {
  'Toilette verstopft, Wasser läuft kaum noch ab. Pümpel hat nicht geholfen.':
    'Toilet blocked, water barely drains. The plunger did not help.',
  'Durchlauferhitzer im Bad gibt kein warmes Wasser mehr. Sicherung ist drin.':
    'Water heater in the bathroom no longer gives hot water. The fuse is fine.',
  'Jährliche Wartung der Gastherme. Gern vormittags, sie ist ab 9 Uhr zu Hause.':
    'Annual service of the gas boiler. Mornings preferred, she is home from 9 am.',
  'Wasser tropft unter der Spüle, Siphon vermutlich undicht.':
    'Water dripping under the sink, the trap is probably leaking.',
  'Siphon und Dichtung getauscht. 1 Std. Arbeitszeit + Material.':
    'Replaced trap and seal. 1 h labour + parts.',
  'Heizung bleibt kalt, obwohl Thermostat auf 5 steht. Druck an der Therme nur 0,5 bar.':
    'Heating stays cold although the thermostat is on 5. Boiler pressure only 0.5 bar.',
  'Feuchter Fleck an der Kellerdecke, Wasser tropft aus einer Leitung. Haupthahn ist zu.':
    'Damp patch on the cellar ceiling, water dripping from a pipe. Main valve is closed.',
  'Spülkasten läuft ständig nach, nachts hört man das Wasser rauschen.':
    'Cistern keeps running, you can hear the water at night.',
  'Boiler macht laute Knackgeräusche, Wasser wird nur noch lauwarm.':
    'Boiler makes loud cracking noises, water only gets lukewarm.',
  'Wasserhahn in der Küche tropft, Dichtung vermutlich defekt.':
    'Kitchen tap is dripping, the seal is probably worn.',
};

export const sampleText = (s) => (lang === 'en' ? SAMPLE_TEXT_EN[s] || s : s);
