// Every picture uses only the colours in config/brand-colors.json. The studio refuses to start, and the tests fail, if a scene writes another one.
import fs from 'node:fs'; import path from 'node:path'; import { root } from './run.mjs';
export const brandColours = () => { const { note, ...c } = JSON.parse(fs.readFileSync(path.join(root, 'config/brand-colors.json'), 'utf8')); return new Set(Object.values(c)); };
/** Colours in a piece of scene code that are not brand colours. Short codes and other notations are refused too, except rgba() of a brand colour. */
export function offBrand(code, ok = brandColours()) {
  const bad = (code.match(/#[0-9a-f]{3,8}\b/gi) ?? []).filter((c) => !ok.has(c.toLowerCase())), rgb = new Set([...ok].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join()));
  for (const m of code.matchAll(/(?:rgb|hsl)a?\(([^)]*)\)/gi)) if (/^hsl/i.test(m[0]) || !rgb.has(m[1].split(/[\s,/]+/).filter(Boolean).slice(0, 3).join())) bad.push(m[0]);
  return [...new Set(bad)];
}
/** scene-lib/three-kit.js may also use pure white, for lamps and soft light only. */
export function brandProblems() {
  const files = [...fs.readdirSync(path.join(root, 'scenes')).map((s) => `scenes/${s}/scene.js`), ...fs.readdirSync(path.join(root, 'scene-lib')).filter((f) => f.endsWith('.js')).map((f) => `scene-lib/${f}`)].filter((f) => fs.existsSync(path.join(root, f)));
  return files.flatMap((f) => offBrand(fs.readFileSync(path.join(root, f), 'utf8')).filter((c) => !(f.endsWith('three-kit.js') && (c === '#ffffff' || /^rgba\(255,255,255,/.test(c)))).map((c) => `${f}: ${c}`));
}
