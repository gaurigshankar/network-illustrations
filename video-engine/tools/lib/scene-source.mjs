// Source of a scene as one self-contained module. A scene may import shared drawings from scene-lib/; the file is inlined, so the result still loads without a server.
// A scene built on three-kit.js also gets three.js itself and the brand colours in front, so nothing is loaded from the internet.
import fs from 'node:fs'; import path from 'node:path'; import { root } from './run.mjs';
const IMPORT = /^import \{[^}]*\} from '\.\.\/\.\.\/scene-lib\/([a-z-]+)\.js';$/gm, read = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8');
/** The scene's own code and our shared drawings, without three.js. */
export const ownSource = (name) => read('scenes', name, 'scene.js').replace(IMPORT, (_, lib) => read('scene-lib', `${lib}.js`).replace(/^export /gm, ''));
export const is3d = (name) => read('scenes', name, 'scene.js').includes("scene-lib/three-kit.js'");
/** The picture reaches the screen edges on purpose (the header says "full-bleed:"). */
export const fullBleed = (name) => /^\/\/ full-bleed:/m.test(read('scenes', name, 'scene.js'));
/** 3D scenes need the graphics chip; other scenes keep the plain browser they were always drawn with. */
export const browserArgs = (names) => (names.some(is3d) ? { args: ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist'] } : {});
const three = () => { const s = (...p) => JSON.stringify(read('node_modules/three', ...p)); return `const BRAND = ${read('config/brand-colors.json')};
const THREE_PARTS = (globalThis.__three ??= await (async () => { const u = (s) => URL.createObjectURL(new Blob([s], { type: 'text/javascript' })), core = u(${s('build/three.core.js')}), main = u(${s('build/three.module.js')}.replaceAll('./three.core.js', core)), add = (s) => import(u(s.replaceAll("from 'three'", "from '" + main + "'")));
  return { T: await import(main), ...(await add(${s('examples/jsm/geometries/RoundedBoxGeometry.js')})), ...(await add(${s('examples/jsm/utils/BufferGeometryUtils.js')})) }; })());\n`; };
export const sceneSource = (name) => (is3d(name) ? three() : '') + ownSource(name);
