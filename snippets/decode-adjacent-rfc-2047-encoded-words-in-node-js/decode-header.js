'use strict';

// =?charset*lang?B|Q?payload?=
const ENCODED_WORD = /=\?([^?\s*]+)(?:\*[^?\s]*)?\?([bBqQ])\?([^?\s]*)\?=/g;

function wordToBytes(encoding, text) {
  if (encoding.toUpperCase() === 'B') return Buffer.from(text, 'base64');
  const bytes = [];
  for (let i = 0; i < text.length; i++) {
    const hex = text.slice(i + 1, i + 3);
    if (text[i] === '=' && /^[0-9a-fA-F]{2}$/.test(hex)) {
      bytes.push(parseInt(hex, 16));
      i += 2;
    } else {
      bytes.push(text[i] === '_' ? 0x20 : text.charCodeAt(i) & 0xff);
    }
  }
  return Buffer.from(bytes);
}

function bytesToText(charset, chunks) {
  const bytes = Buffer.concat(chunks);
  try {
    return new TextDecoder(charset).decode(bytes);
  } catch {
    return bytes.toString('latin1'); // unknown charset label: keep it readable
  }
}

function decodeHeader(raw) {
  const value = raw.replace(/\r?\n(?=[ \t])/g, ''); // unfold folded header lines
  let out = '';
  let last = 0;
  let run = null; // { charset, chunks } for the current run of adjacent words
  const flush = () => {
    if (run) out += bytesToText(run.charset, run.chunks);
    run = null;
  };

  for (const m of value.matchAll(ENCODED_WORD)) {
    const gap = value.slice(last, m.index);
    const charset = m[1].toLowerCase();
    const adjacent = run !== null && /^\s*$/.test(gap);
    if (!adjacent) {
      flush();
      out += gap; // real text between words: keep it, spaces included
    } else if (run.charset !== charset) {
      flush(); // gap is dropped, but bytes of different charsets are not mixed
    }
    if (!run) run = { charset, chunks: [] };
    run.chunks.push(wordToBytes(m[2], m[3]));
    last = m.index + m[0].length;
  }
  flush();
  return out + value.slice(last);
}

if (typeof module !== 'undefined') module.exports = { decodeHeader };

console.log(decodeHeader('=?UTF-8?Q?Developme?= =?UTF-8?Q?nt?=')); // Development
