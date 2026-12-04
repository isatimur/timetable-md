// Read a timetable file: YAML (.yaml, .yml) or JSON (.json).

import fs from 'node:fs';
import { parseYaml, YamlError } from './yaml.mjs';

/** Parse document text. The file name decides the format; anything but .json is YAML. */
export function parseDocument(text, file = 'timetable.yaml') {
  const body = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  if (/\.json$/i.test(file)) {
    try {
      return JSON.parse(body);
    } catch (e) {
      throw new Error(`${file} is not valid JSON: ${e.message}`);
    }
  }
  try {
    return parseYaml(body);
  } catch (e) {
    if (e instanceof YamlError) throw new Error(`${file} is not valid YAML: ${e.message}`);
    throw e;
  }
}

/** Read and parse a file from disk. */
export function readDocument(file) {
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (e) {
    throw new Error(`cannot read ${file}: ${e.code === 'ENOENT' ? 'no such file' : e.message}`);
  }
  return parseDocument(text, file);
}
