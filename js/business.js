// Business settings: name, area, services, time slots and WhatsApp texts.

function buildTimeSlots(start = '08:00', end = '17:00', stepMinutes = 30) {
  const toMin = (t) => {
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m;
  };
  const slots = [];
  for (let m = toMin(start); m <= toMin(end); m += stepMinutes) {
    slots.push(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`);
  }
  return slots;
}

export const business = {
  name: 'Binfet Rohrreinigung',
  city: 'Köln',
  phone: '0221 9876543',

  areas: [
    'Altstadt', 'Ehrenfeld', 'Nippes', 'Lindenthal', 'Sülz', 'Braunsfeld',
    'Deutz', 'Kalk', 'Mülheim', 'Rodenkirchen', 'Bayenthal', 'Porz',
  ],

  // Stored in German; English labels come from js/i18n.js
  services: [
    'Rohrbruch',
    'Verstopfung',
    'Heizung',
    'Warmwasser/Boiler',
    'Bad & Sanitär',
    'Wartung',
    'Notdienst',
  ],

  // 08:00 to 17:00 every 30 minutes
  timeSlots: buildTimeSlots('08:00', '17:00', 30),

  // WhatsApp texts. The language follows the app language.
  // Placeholders: {name} {date} {time} {address} {service} {business}
  templates: {
    de: {
      confirmation:
        'Guten Tag {name},\n\n' +
        'vielen Dank für Ihre Anfrage. Hiermit bestätigen wir Ihren Termin:\n\n' +
        '📅 {date}, {time} Uhr\n' +
        '📍 {address}\n' +
        '🔧 {service}\n\n' +
        'Falls etwas dazwischenkommt, geben Sie uns bitte kurz Bescheid.\n\n' +
        'Viele Grüße\n{business}',
      reminder:
        'Guten Tag {name},\n\n' +
        'kurze Erinnerung an Ihren Termin morgen:\n\n' +
        '📅 {date}, {time} Uhr\n' +
        '📍 {address}\n' +
        '🔧 {service}\n\n' +
        'Passt der Termin noch? Eine kurze Antwort genügt.\n\n' +
        'Viele Grüße\n{business}',
    },
    en: {
      confirmation:
        'Hello {name},\n\n' +
        'thank you for your enquiry. We are happy to confirm your appointment:\n\n' +
        '📅 {date}, {time}\n' +
        '📍 {address}\n' +
        '🔧 {service}\n\n' +
        'If anything changes, please let us know.\n\n' +
        'Kind regards\n{business}',
      reminder:
        'Hello {name},\n\n' +
        'a quick reminder of your appointment tomorrow:\n\n' +
        '📅 {date}, {time}\n' +
        '📍 {address}\n' +
        '🔧 {service}\n\n' +
        'Does the time still suit you? A short reply is enough.\n\n' +
        'Kind regards\n{business}',
    },
  },
};
