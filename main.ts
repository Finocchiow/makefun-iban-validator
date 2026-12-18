import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs';

function solve(buf) {
  const out = [];
  const clean = new Uint8Array(34);
  let n = 0;          // cleaned length (capped counting beyond 34 still tracked)
  let total = 0;
  let bad = false;
  let started = false; // current line has any byte (incl. spaces)
  const flush = () => {
    let cc = 'XX';
    if (total >= 2 && clean[0] >= 65 && clean[0] <= 90 && clean[1] >= 65 && clean[1] <= 90) {
      cc = String.fromCharCode(clean[0], clean[1]);
    }
    let ok = false;
    if (!bad && total >= 15 && total <= 34 &&
        clean[0] >= 65 && clean[0] <= 90 && clean[1] >= 65 && clean[1] <= 90 &&
        clean[2] >= 48 && clean[2] <= 57 && clean[3] >= 48 && clean[3] <= 57) {
      let rem = 0;
      for (let i = 4; i < total; i++) {
        const c = clean[i];
        if (c >= 48 && c <= 57) rem = (rem * 10 + c - 48) % 97;
        else rem = (rem * 100 + c - 55) % 97; // A=10 .. Z=35
      }
      for (let i = 0; i < 4; i++) {
        const c = clean[i];
        if (c >= 48 && c <= 57) rem = (rem * 10 + c - 48) % 97;
        else rem = (rem * 100 + c - 55) % 97;
      }
      ok = rem === 1;
    }
    out.push(cc + (ok ? ' VALID' : ' INVALID'));
    n = 0; total = 0; bad = false; started = false;
  };
  let i = (buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) ? 3 : 0; // skip BOM
  let afterCR = false;
  for (; i < buf.length; i++) {
    let c = buf[i];
    if (c === 10) { if (!afterCR) flush(); afterCR = false; continue; }
    if (c === 13) { flush(); afterCR = true; continue; }
    afterCR = false;
    started = true;
    if (c === 32) continue;
    if (c >= 97 && c <= 122) c -= 32;
    if (!((c >= 65 && c <= 90) || (c >= 48 && c <= 57))) bad = true;
    if (total < 34) clean[total] = c;
    total++;
  }
  if (started) flush();
  return out.length ? out.join('\n') + '\n' : '';
}

let done = false;
if (existsSync('/input')) {
  const files = readdirSync('/input').filter((f) => f.endsWith('.in'));
  if (files.length) {
    const name = files[0];
    const data = readFileSync('/input/' + name);
    mkdirSync('/output', { recursive: true });
    writeFileSync('/output/' + name.slice(0, -3) + '.out', solve(data));
    done = true;
  }
}
if (!done) {
  const data = readFileSync(0);
  process.stdout.write(solve(data));
}
