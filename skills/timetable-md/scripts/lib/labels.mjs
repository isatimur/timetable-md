// Small words the engine adds to a page. A document can override any of them with "labels".

export const LABEL_KEYS = ['every', 'notes', 'contents', 'part'];

const EN = { every: 'then every {n} minutes until', notes: 'Notes', contents: 'In this timetable', part: '{i} of {n}' };

const WORDS = {
  en: EN,
  de: { every: 'dann alle {n} Minuten bis', notes: 'Hinweise', contents: 'In diesem Fahrplan', part: '{i} von {n}' },
  fr: { every: 'puis toutes les {n} minutes jusqu’à', notes: 'Notes', contents: 'Dans cet horaire', part: '{i} sur {n}' },
  pt: { every: 'depois a cada {n} minutos até', notes: 'Notas', contents: 'Neste horário', part: '{i} de {n}' },
  es: { every: 'después cada {n} minutos hasta', notes: 'Notas', contents: 'En este horario', part: '{i} de {n}' },
  he: { every: 'ואז כל {n} דקות עד', notes: 'הערות', contents: 'בלוח הזמנים', part: '{i} מתוך {n}' },
  ar: { every: 'ثم كل {n} دقيقة حتى', notes: 'ملاحظات', contents: 'في هذا الجدول', part: '{i} من {n}' },
};

/** The labels for a language tag, with the document's own labels on top. */
export function labelsFor(lang, own = {}) {
  const base = WORDS[String(lang ?? 'en').toLowerCase().split('-')[0]] || EN;
  return { ...EN, ...base, ...own };
}

/** Fill {n}, {i} slots. */
export const fill = (template, values) => String(template).replace(/\{(\w+)\}/g, (m, k) => (k in values ? values[k] : m));
