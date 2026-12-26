// Source of a scene as one self-contained module. A scene may import shared drawings from scene-lib/; the file is inlined, so the result still loads without a server.
import fs from 'node:fs'; import path from 'node:path'; import { root } from './run.mjs';
const IMPORT = /^import \{[^}]*\} from '\.\.\/\.\.\/scene-lib\/([a-z-]+)\.js';$/gm;
export const sceneSource = (name) => fs.readFileSync(path.join(root, 'scenes', name, 'scene.js'), 'utf8').replace(IMPORT, (_, lib) => fs.readFileSync(path.join(root, 'scene-lib', `${lib}.js`), 'utf8').replace(/^export /gm, ''));
