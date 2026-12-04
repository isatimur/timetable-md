// A small YAML reader for timetable files. Zero dependencies.
// It reads the part of YAML that people use to write lists and maps:
//   - maps ("key: value") and lists ("- item"), nested by indentation
//   - one-line flow lists and maps: [07:10, 07:35, -]  and  { name: Pier, note: a }
//   - plain, 'single' and "double" quoted text; | and > block text
//   - # comments
// It rejects anchors, tags, tabs and duplicate keys, with the line number.

export class YamlError extends Error {}

const fail = (line, msg) => {
  throw new YamlError(`line ${line}: ${msg}`);
};

/** Cut a trailing comment: "#" counts when it starts the line or follows a space, outside quotes. */
function stripComment(text) {
  let quote = null;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    const prev = i === 0 ? ' ' : text[i - 1];
    if (quote) {
      if (quote === '"' && c === '\\') i++;
      else if (c === quote) {
        if (quote === "'" && text[i + 1] === "'") i++;
        else quote = null;
      }
    } else if ((c === '"' || c === "'") && /[\s[{,:]/.test(prev)) quote = c;
    else if (c === '#' && /\s/.test(prev)) return text.slice(0, i);
  }
  return text;
}

/** Index of the "key:" colon in a line, or -1. The colon must end the text or precede a space. */
function keyColon(text) {
  if (/^[[{]/.test(text)) return -1;
  let quote = null;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quote) {
      if (quote === '"' && c === '\\') i++;
      else if (c === quote) quote = null;
    } else if ((c === '"' || c === "'") && i === 0) quote = c;
    else if (c === ':' && (i === text.length - 1 || text[i + 1] === ' ')) return i;
  }
  return -1;
}

const ESCAPES = { n: '\n', t: '\t', '"': '"', '\\': '\\', '/': '/', r: '\r', 0: '\0' };

function unquote(text, line) {
  const q = text[0];
  if (text.length < 2 || text[text.length - 1] !== q) fail(line, `a quoted text is not closed: ${text}`);
  const inner = text.slice(1, -1);
  if (q === "'") return inner.replace(/''/g, "'");
  return inner.replace(/\\(u[0-9a-fA-F]{4}|.)/g, (m, e) => {
    if (e[0] === 'u' && e.length === 5) return String.fromCharCode(parseInt(e.slice(1), 16));
    if (e in ESCAPES) return ESCAPES[e];
    return fail(line, `unknown escape ${m}`);
  });
}

function scalar(raw, line) {
  const text = raw.trim();
  if (text === '' || text === '~' || text === 'null') return null;
  if (text[0] === '"' || text[0] === "'") return unquote(text, line);
  if (text === 'true') return true;
  if (text === 'false') return false;
  if (/^-?\d+$/.test(text)) return Number(text);
  if (/^[&*!][^\s]/.test(text)) fail(line, `anchors, aliases and tags are not supported: ${text}`);
  return text;
}

/** Parse a one-line flow list or map, or a scalar. */
function inline(raw, line) {
  const s = raw.trim();
  if (s[0] !== '[' && s[0] !== '{') return scalar(s, line);
  let i = 0;
  const skip = () => {
    while (i < s.length && /\s/.test(s[i])) i++;
  };
  const text = (stops) => {
    skip();
    if (s[i] === '"' || s[i] === "'") {
      const q = s[i];
      const start = i++;
      while (i < s.length) {
        if (q === '"' && s[i] === '\\') {
          i += 2;
          continue;
        }
        if (s[i] === q) {
          if (q === "'" && s[i + 1] === "'") {
            i += 2;
            continue;
          }
          break;
        }
        i++;
      }
      i++;
      return scalar(s.slice(start, i), line);
    }
    const start = i;
    while (i < s.length) {
      if (stops.includes(s[i])) break;
      if (s[i] === ':' && (s[i + 1] === ' ' || s[i + 1] === ',' || s[i + 1] === '}' || s[i + 1] === ']' || i + 1 === s.length)) break;
      i++;
    }
    return scalar(s.slice(start, i), line);
  };
  const value = () => {
    skip();
    if (s[i] === '[') {
      i++;
      const list = [];
      skip();
      while (s[i] !== ']') {
        if (i >= s.length) fail(line, 'a [ list is not closed');
        list.push(value());
        skip();
        if (s[i] === ',') i++;
        else if (s[i] !== ']') fail(line, `expected "," or "]" in a list: ${s.slice(i, i + 20)}`);
        skip();
      }
      i++;
      return list;
    }
    if (s[i] === '{') {
      i++;
      const map = {};
      skip();
      while (s[i] !== '}') {
        if (i >= s.length) fail(line, 'a { map is not closed');
        const key = text([',', '}', ']']);
        skip();
        if (s[i] !== ':') fail(line, `a map entry needs "key: value": ${key}`);
        i++;
        if (Object.hasOwn(map, key)) fail(line, `the key "${key}" appears twice`);
        map[key] = value();
        skip();
        if (s[i] === ',') i++;
        else if (s[i] !== '}') fail(line, `expected "," or "}" in a map: ${s.slice(i, i + 20)}`);
        skip();
      }
      i++;
      return map;
    }
    return text([',', ']', '}']);
  };
  const out = value();
  skip();
  if (i < s.length) fail(line, `unexpected text after the list or map: ${s.slice(i, i + 20)}`);
  return out;
}

const depth = (s) => [...s].reduce((n, c) => n + (c === '[' || c === '{' ? 1 : c === ']' || c === '}' ? -1 : 0), 0);

/** Read YAML text into plain values. */
export function parseYaml(source) {
  const raw = String(source).replace(/^﻿/, '').split(/\r\n?|\n/);
  const rows = raw.map((text, i) => {
    const body = stripComment(text);
    const indent = body.length - body.trimStart().length;
    if (body.slice(0, indent).includes('\t')) fail(i + 1, 'use spaces, not tabs, to indent');
    return { n: i + 1, indent, text: body.trim(), raw: text };
  });
  let pos = 0;
  const skipBlank = () => {
    while (pos < rows.length && rows[pos].text === '') pos++;
  };

  /** Join following lines while a [ or { is still open. */
  const flowText = (first) => {
    let text = first;
    const start = rows[pos].n;
    while (depth(text) > 0) {
      pos++;
      if (pos >= rows.length) fail(start, 'a [ list or { map is not closed');
      text += ' ' + rows[pos].text;
    }
    return text;
  };

  const blockScalar = (style, indent) => {
    const lines = [];
    pos++;
    let base = null;
    while (pos < rows.length) {
      const r = rows[pos];
      const blank = r.raw.trim() === '';
      if (!blank) {
        const ind = r.raw.length - r.raw.trimStart().length;
        if (ind <= indent) break;
        if (base === null) base = ind;
      }
      lines.push(blank ? '' : r.raw.slice(base ?? 0));
      pos++;
    }
    while (lines.length && lines[lines.length - 1] === '') lines.pop();
    return style === '|' ? lines.join('\n') : lines.join('\n').replace(/([^\n])\n(?=[^\n])/g, '$1 ').replace(/\n\n/g, '\n');
  };

  /** The value after "key:" or "-": inline, block text, or a nested block. */
  const valueAfter = (rest, indent, allowSame) => {
    const row = rows[pos];
    if (rest === '') {
      pos++;
      skipBlank();
      const next = rows[pos];
      if (next && (next.indent > indent || (allowSame && next.indent === indent && /^-(\s|$)/.test(next.text)))) return block(next.indent);
      return null;
    }
    if (rest === '|' || rest === '>' || /^[|>][+-]?$/.test(rest)) return blockScalar(rest[0], indent);
    const value = inline(flowText(rest), row.n);
    pos++;
    return value;
  };

  const block = (indent) => {
    skipBlank();
    const row = rows[pos];
    if (!row) return null;
    if (row.indent !== indent) fail(row.n, `unexpected indentation (expected ${indent} spaces, found ${row.indent})`);
    return /^-(\s|$)/.test(row.text) ? list(indent) : map(indent);
  };

  const list = (indent) => {
    const out = [];
    for (;;) {
      skipBlank();
      const row = rows[pos];
      if (!row || row.indent !== indent || !/^-(\s|$)/.test(row.text)) break;
      const rest = row.text.slice(1).trim();
      const offset = row.text.length - row.text.slice(1).trimStart().length;
      if (rest !== '' && (/^-(\s|$)/.test(rest) || keyColon(rest) !== -1)) {
        // "- key: value" or "- - x": read the item as a block that starts after the dash.
        rows[pos] = { ...row, indent: indent + offset, text: rest };
        out.push(block(indent + offset));
      } else out.push(valueAfter(rest, indent, false));
    }
    return out;
  };

  const map = (indent) => {
    const out = {};
    for (;;) {
      skipBlank();
      const row = rows[pos];
      if (!row || row.indent < indent) break;
      if (row.indent > indent) fail(row.n, `unexpected indentation (expected ${indent} spaces, found ${row.indent})`);
      if (/^-(\s|$)/.test(row.text)) break;
      const c = keyColon(row.text);
      if (c === -1) fail(row.n, `expected "key: value", found: ${row.text}`);
      const key = scalar(row.text.slice(0, c), row.n);
      if (typeof key !== 'string') fail(row.n, `a key must be text: ${row.text.slice(0, c)}`);
      if (Object.hasOwn(out, key)) fail(row.n, `the key "${key}" appears twice`);
      out[key] = valueAfter(row.text.slice(c + 1).trim(), indent, true);
    }
    return out;
  };

  skipBlank();
  if (pos >= rows.length) return null;
  const doc = block(rows[pos].indent);
  skipBlank();
  if (pos < rows.length) fail(rows[pos].n, `unexpected text: ${rows[pos].text}`);
  return doc;
}
