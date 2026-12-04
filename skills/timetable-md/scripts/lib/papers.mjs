// Paper sizes in millimetres, portrait. The orientation option turns a sheet sideways.
// The pocket format always prints sideways: three folded panels on one sheet.

export const PAPERS = {
  a4: { w: 210, h: 297, label: 'A4' },
  letter: { w: 215.9, h: 279.4, label: 'US Letter' },
};
export const PAPER_IDS = Object.keys(PAPERS);
export const DEFAULT_PAPER = 'a4';
export const ORIENTATIONS = ['landscape', 'portrait'];
export const FORMATS = ['sheet', 'pocket'];
export const CLOCKS = ['24h', '12h'];
export const MODES = ['route', 'week'];

/** Page size in mm for a paper, orientation and format. */
export function pageSize(paper, orientation, format) {
  const p = PAPERS[paper];
  const sideways = format === 'pocket' || orientation === 'landscape';
  return sideways ? { w: p.h, h: p.w } : { w: p.w, h: p.h };
}
