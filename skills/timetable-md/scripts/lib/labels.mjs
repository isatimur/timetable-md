// Small words the engine adds to a page. A document can override any of them with "labels".

export const LABEL_KEYS = ['every', 'notes', 'contents', 'part', 'minutes'];

const EN = { every: 'then every {n} minutes until', notes: 'Notes', contents: 'In this timetable', part: '{i} of {n}', minutes: 'Minutes from the first stop' };

const WORDS = {
  en: EN,
  de: { every: 'dann alle {n} Minuten bis', notes: 'Hinweise', contents: 'In diesem Fahrplan', part: '{i} von {n}', minutes: 'Minuten ab der ersten Haltestelle' },
  fr: { every: 'puis toutes les {n} minutes jusqu’à', notes: 'Notes', contents: 'Dans cet horaire', part: '{i} sur {n}', minutes: 'Minutes depuis le premier arrêt' },
  pt: { every: 'depois a cada {n} minutos até', notes: 'Notas', contents: 'Neste horário', part: '{i} de {n}', minutes: 'Minutos desde a primeira paragem' },
  es: { every: 'después cada {n} minutos hasta', notes: 'Notas', contents: 'En este horario', part: '{i} de {n}', minutes: 'Minutos desde la primera parada' },
  he: { every: 'ובהמשך כל {n} דקות עד', notes: 'הערות', contents: 'בלוח הזמנים הזה', part: '{i} מתוך {n}', minutes: 'דקות מהתחנה הראשונה' },
  ar: { every: 'ثم كل {n} دقيقة حتى', notes: 'ملاحظات', contents: 'في هذا الجدول', part: '{i} من {n}', minutes: 'الدقائق منذ المحطة الأولى' },
};

/** The labels for a language tag, with the document's own labels on top. */
export function labelsFor(lang, own = {}) {
  const base = WORDS[String(lang ?? 'en').toLowerCase().split('-')[0]] || EN;
  return { ...EN, ...base, ...own };
}

/** Fill {n}, {i} slots. */
export const fill = (template, values) => String(template).replace(/\{(\w+)\}/g, (m, k) => (k in values ? values[k] : m));
