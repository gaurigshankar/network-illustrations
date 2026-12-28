// Shared 3D kit for Hop by Bit (three.js). Z is up. Every colour comes from config/brand-colors.json; anything else is refused.
// tools/lib/scene-source.mjs puts three.js (THREE_PARTS) and the brand colours (BRAND) in front of this file. A scene that uses this kit must also import el, words, fontFor, clamp and ease from net-art.js.
const { T, RoundedBoxGeometry, mergeGeometries } = THREE_PARTS;
export const FPS = 30, W = 1080, H = 1920;
export const B = { ...BRAND }; delete B.note; const OK = new Set(Object.values(B));
export const col = (h) => { if (!OK.has(h)) throw new Error(`${h} is not a brand colour (config/brand-colors.json)`); return new T.Color(h); };
export const V = (...a) => new T.Vector3(...a);
/** Seeded random numbers, so every run draws the same city. */
export const seeded = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** Value over time from [[frame, number or array], ...]. mode: 'linear', 'smooth' (stops at each key) or 'flow' (passes through the middle keys without stopping). */
export const track = (pairs, mode = 'smooth') => { const arr = Array.isArray(pairs[0][1]), P = pairs.map(([f, v]) => [f, arr ? v : [v]]), n = P.length, D = P[0][1].length;
  const slope = (i, d) => { if (mode !== 'flow' || i === 0 || i === n - 1) return 0; const a = (P[i][1][d] - P[i - 1][1][d]) / (P[i][0] - P[i - 1][0]), b = (P[i + 1][1][d] - P[i][1][d]) / (P[i + 1][0] - P[i][0]); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); };
  return (f) => { let o; if (f <= P[0][0]) o = P[0][1]; else if (f >= P[n - 1][0]) o = P[n - 1][1]; else { let i = 0; while (f >= P[i + 1][0]) i++; const [f0, a] = P[i], [f1, b] = P[i + 1], h = f1 - f0, u = (f - f0) / h;
      o = a.map((x, d) => (mode === 'linear' ? x + (b[d] - x) * u : (2 * u ** 3 - 3 * u * u + 1) * x + (u ** 3 - 2 * u * u + u) * h * slope(i, d) + (3 * u * u - 2 * u ** 3) * b[d] + (u ** 3 - u * u) * h * slope(i + 1, d))); } return arr ? o : o[0]; }; };
/** matt = scenery with no shine; the default has a soft highlight. own = how much of its own colour it gives off. */
export const mat = (c, own = 0, { matt = false, rough = 0.45 } = {}) => { const k = col(c), o = { color: k, emissive: k, emissiveIntensity: own }; return matt ? new T.MeshLambertMaterial(o) : new T.MeshStandardMaterial({ ...o, roughness: rough }); };
const mesh = (g, m, p) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; if (p) o.position.set(...p); return o; };
export const boxGeo = ([x, y, z], bev = 0.12, seg = 2) => (bev ? new RoundedBoxGeometry(x, y, z, seg, Math.min(bev, x / 2.01, y / 2.01, z / 2.01)) : new T.BoxGeometry(x, y, z).toNonIndexed());
export const box = (p, dim, m, bev, seg) => mesh(boxGeo(dim, bev, seg), m, p);
export const ball = (p, r, m) => mesh(new T.SphereGeometry(r, 40, 24), m, p);
export const ring = (p, R, r, m) => mesh(new T.TorusGeometry(R, r, 20, 72).rotateX(Math.PI / 2), m, p);
/** A round bar between two points; .to(a, b) moves its ends. */
export const rod = (a, b, r, m, r2 = r) => { const o = mesh(new T.CylinderGeometry(r2, r, 1, 40), m), A = V(), D = V(), UP = V(0, 1, 0); o.to = (p, q) => { A.set(...p); D.set(...q).sub(A); const L = Math.max(D.length(), 1e-4); o.position.copy(A).addScaledVector(D, 0.5); o.scale.set(1, L, 1); o.quaternion.setFromUnitVectors(UP, D.divideScalar(L)); return o; }; return o.to(a, b); };
/** Many fixed boxes drawn as one object: fast. */
export const merged = (list, m) => mesh(mergeGeometries(list.map(({ p, d, bev = 0.12 }) => { const g = boxGeo(d, bev); return (g.index ? g.toNonIndexed() : g).translate(...p); })), m);
/** Soft light around a signal. */
export const halo = (c, size, k = 0.35) => { const q = document.createElement('canvas'); q.width = q.height = 128; const x = q.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(q), color: col(c), opacity: k, transparent: true, depthWrite: false, fog: false })); s.scale.setScalar(size); return s; };
/** White lamps only: a tinted lamp shifts every brand colour. */
export const lamps = (scene, from, power, sky, area) => { const s = new T.DirectionalLight('#ffffff', power); s.position.set(...from); s.castShadow = true; s.shadow.mapSize.set(4096, 4096); Object.assign(s.shadow.camera, { left: -area, right: area, top: area, bottom: -area, near: 1, far: 300 }); s.shadow.bias = -0.0005; s.shadow.normalBias = 0.04; s.shadow.radius = 3; scene.add(s, s.target, new T.AmbientLight('#ffffff', sky)); return s; };
export const camera = (keys, { lens, ortho }) => { const c = ortho ? new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 1000) : new T.PerspectiveCamera(T.MathUtils.radToDeg(2 * Math.atan(18 / lens)), W / H, 0.5, 600), at = track(keys.map(([f, p]) => [f, p]), 'flow'), aim = track(keys.map(([f, , a]) => [f, a]), 'flow'), o = ortho && track(ortho); c.up.set(0, 0, 1);
  c.move = (f) => { c.position.set(...at(f)); c.lookAt(...aim(f)); if (o) { const h = o(f) / 2, w = (h * W) / H; c.left = -w; c.right = w; c.top = h; c.bottom = -h; } c.updateProjectionMatrix(); c.updateMatrixWorld(true); }; return c; };
export const pixel = (c, p) => { const v = V(...p).project(c); return [Math.round(((v.x + 1) / 2) * W * 10) / 10, Math.round(((1 - v.y) / 2) * H * 10) / 10, v.z < 1]; };
/** Shiny dark floor: the reflection gets softer and fainter the further it is from the object. Set .size, then call .before(renderer, camera) each frame. */
export function shinyFloor(scene, root, strength = 0.3) {
  const rt = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, samples: 4 }), clip = [new T.Plane(V(0, 0, -1), 0)];
  const m = new T.ShaderMaterial({ uniforms: { t: { value: rt.texture }, bg: { value: col(B.background) }, k: { value: strength } }, vertexShader: 'varying vec4 s; varying vec3 w; void main(){ w=(modelMatrix*vec4(position,1.)).xyz; s=projectionMatrix*viewMatrix*vec4(w,1.); gl_Position=s; }',
    fragmentShader: `uniform sampler2D t; uniform vec3 bg; uniform float k; varying vec4 s; varying vec3 w; void main(){ vec2 u=s.xy/s.w*.5+.5; float d=max(0.,-w.y-.6), r=.0012+.0026*min(d,14.); vec3 c=vec3(0.); float n=0.;
      for(int i=0;i<40;i++){ float q=sqrt((float(i)+.5)/40.), a=float(i)*2.39996; c+=textureLod(t,u+vec2(cos(a),sin(a)*.5625)*q*r,clamp(log2(r*260.),0.,3.5)).rgb; n+=1.; }
      gl_FragColor=vec4(mix(bg,c/n,k*exp(-d*.26)),1.);
      #include <colorspace_fragment>
      }` });
  const f = new T.Mesh(new T.PlaneGeometry(300, 300), m); scene.add(f);
  return { before(r, cam) { f.visible = false; root.scale.z = -1; root.updateMatrixWorld(true); r.clippingPlanes = clip; r.setRenderTarget(rt); r.clear(); r.render(scene, cam); r.setRenderTarget(null); r.clippingPlanes = []; root.scale.z = 1; root.updateMatrixWorld(true); f.visible = true; } };
}

/** One graphics context for the whole page, however many beats use 3D. */
const gpu = () => (globalThis.__gl3 ??= (() => { const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(1.5); r.setSize(W, H); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.NoToneMapping; r.domElement.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px`; return r; })());
/** Prepares a shot for one frame. Returns where its labels go; stops if something important leaves the phone-safe area. */
export const place = (s, f) => { s.run.forEach((g) => g(f)); s.cam.move(f); s.scene.updateMatrixWorld(true); const a = {}; for (const k in s.keys) { const p = pixel(s.cam, s.keys[k]); a[k] = p; if (f >= s.safe[0] && f <= s.safe[1] && !(p[2] && p[0] >= 90 && p[0] <= 990 && p[1] >= 400 && p[1] <= 1300)) throw new Error(`3D frame ${f}: ${k} is outside the phone-safe area (${p[0]}, ${p[1]})`); } return a; };
/** Mounts a 3D shot with sharp labels on top. from = the shot's own frame number at t = 0. */
export function mount3d(root, { from, duration, shot, draw, dim = () => 1 }) {
  root.style.background = B.background; const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, style: 'position:absolute;left:0;top:0;font-family:"DejaVu Sans",Arial,sans-serif' }, root), px = new Uint8Array(4); let s;
  return { duration, seek(t) { s ??= shot(); const f = Math.round((from + t * FPS) * 1e3) / 1e3, at = place(s, f), r = gpu(), gl = r.getContext(); if (r.domElement.parentNode !== root) root.insertBefore(r.domElement, svg);
    s.floor?.before(r, s.cam); r.render(s.scene, s.cam); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); r.domElement.style.opacity = dim(f); svg.replaceChildren(); draw(svg, t, at); } };
}
/** Text on a 3D picture: bold, with a dark edge, fading in at `from` seconds. */
export const label = (g, t) => (x, y, str, size, { fill = B.ink, from = -9 } = {}) => { const o = clamp((t - from) / 0.2); if (o > 0) words(g, x, y, str, size, { fill, opacity: o, 'stroke-width': size > 45 ? 10 : 7 }); };
/** Title, small note (the latest of notes), and the banner with the latest step. Returns the label function. */
export function frameText(svg, t, { title, notes = [], steps = [] }) {
  const g = el('g', { style: `paint-order:stroke;stroke:${B.background};stroke-linejoin:round` }, svg), txt = label(g, t), now = (l) => l.filter((x) => t >= x.t).at(-1), n = now(notes), b = now(steps);
  txt(540, 340, title ?? '', Math.max(38, Math.min(56, 1430 / Math.max(1, (title ?? '').length)))); if (n) txt(540, 398, n.text, fontFor(n.text, 34, 880), { fill: B.steel });
  if (b) { const k = el('g', { opacity: ease((t - b.t) / 0.25) }, svg); el('rect', { x: 95, y: 1338, width: 890, height: 92, rx: 24, fill: B.surface, stroke: B.gold, 'stroke-width': 4 }, k); words(k, 540, 1399, b.text, fontFor(b.text, 44, 850)); } return txt;
}
