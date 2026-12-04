// Validate a timetable document. Zero dependencies: this mirrors
// schema/timetable-md.schema.json, and test/engine.test.mjs keeps the two in step.

import { normalize } from './model.mjs';

export { LIMITS, REQUIRED } from './model.mjs';

/** Check a document. Returns { errors, warnings }; errors block rendering. */
export function validate(doc) {
  const { errors, warnings } = normalize(doc);
  return { errors, warnings };
}
