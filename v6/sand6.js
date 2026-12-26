/* The real sandwiches (23.12): every ingredient is a photographed piece (blender/food), lying where it lies in Lisha's own photos. One shader knows both states:
   closed on the plate (A) and hanging in the air, layer over layer (B); the light on every point was worked out for both and is mixed on the way.
   S7.make(name) -> a group that behaves like the old photo model (material.opacity, userData.sh) and has userData.S: the layers and how far each one is open. */
window.S7 = (() => {
  const Q = 1e-5, file = {}, kind = {}, ready = {}, wait = {}, more = {},      /* more: pieces that came along in another one's file (v7.py): those of a single dish in the dish itself, the four parts of a loaf in its upper crust */
    /* the models come as scripts with the bytes written as text: a public link does not hand out .glb files, and a script also loads from the phone's own memory */
    bin = (f, n) => new Promise((ok, no) => { if (more[f]) { ok(more[f]); delete more[f]; return; } const s = document.createElement('script'), end = () => { clearTimeout(t); s.remove(); if (wait[f]) { delete wait[f]; no(Error(f)); } }, t = setTimeout(end, 2e4 * (1 + (n > 0 ? n : 0))); wait[f] = ok; s.onload = s.onerror = end; s.src = (window.S7P || './v6/') + f + '.js'; document.head.append(s); }).then(t => { const q = atob(t), a = new Uint8Array(q.length); for (let i = 0; i < a.length; i++) a[i] = q.charCodeAt(i); return a.buffer; }).catch(e => { const k = n > 0 ? n : 0; if (k > 2) throw e; return new Promise(go => setTimeout(go, 400 * (k + 1))).then(() => bin(f, k + 1)); }),      /* one lost file on a weak network: asked for again, three times */
    get = f => file[f] || (file[f] = (/^k7_(cr\d+[tl]|br\d+l)$/.test(f) ? get(f.replace('cr', 'br').replace(/l$/, 't')) : Promise.resolve()).then(() => bin('food/' + f)).then(b => {
    const n = new DataView(b).getUint32(12, true), j = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 20, n))), o = i => 28 + n + j.v[i][0]; return { j, arr: (A, i) => new A(b, o(i), j.v[i][1] / A.BYTES_PER_ELEMENT), pic: i => new Blob([new Uint8Array(b, o(i), j.v[i][1])], { type: 'image/webp' }) }; }).catch(e => { delete file[f]; throw e; }));
  const tex = async (blob, an, flat) => { const t = new window.THREE.Texture(); t.anisotropy = an; if (flat) { t.generateMipmaps = false; t.minFilter = window.THREE.LinearFilter; } t.again = async () => { t.gone = 0; t.image = undefined; const B = window.BITS6, b = B && await B.of(blob); if (b) return B.put(t, b); const im = new Image(), u = URL.createObjectURL(blob); im.src = u; try { await im.decode(); } catch (e) { await new Promise((ok, no) => { if (im.complete && im.naturalWidth) return ok(); im.onload = ok; im.onerror = no; }); } URL.revokeObjectURL(u); t.flipY = true; t.image = im; t.needsUpdate = true; }; await t.again(); return t; };
  /* the light: a window at the back left, a paler room in front (blender/food/show.py); all in the sandwich's own directions, turned by 24 degrees as when it was worked out */
  const VS = `attribute vec3 pB, nB, lA, lB; attribute float lay; uniform float uE[14]; uniform vec4 uM[14]; varying vec2 vUv; varying vec3 vN, vP, vL; varying float vK;
#ifdef SUN
uniform mat4 uR; varying vec3 vW; varying vec4 vR;
#endif
#ifdef HALF
attribute float hs; varying float vH;
#endif
#ifdef CUT
uniform mat4 uW; uniform vec2 uB; uniform float uK; varying vec2 vC;
#endif
void main() {
#ifdef HALF
  vH = (dot(position.xz, vec2(.913, .408)) + .0035 * sin(position.z * 83. + 1.) + .0022 * sin(position.z * 190.)) * hs;
#endif
  int i = int(lay + .5); float e = uE[i], k = clamp(e, 0., 1.); vec4 m = uM[i]; vec3 p = mix(position, pB + vec3(0., m.y, 0.), e); p = vec3(p.x * m.w + m.x, mix(m.y * k, p.y, m.w), p.z * m.w + m.z); vUv = uv; vN = mix(normal, nB, k); vL = mix(lA, lB, smoothstep(0., .5, max(k, clamp(uE[i > 12 ? 13 : i + 1], 0., 1.)))); 
#ifdef CUT
  vC = position.xz; if (uK > .5) { float t6 = max(0., 1. - length(vC) / uB.y); p.y -= uB.x * t6 * t6; p = (uW * vec4(p, 1.)).xyz; vN = (uW * vec4(vN, 0.)).xyz; }      /* the slice that is pulled out (pull6.js) */
#endif
  vP = p; vK = k; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
#ifdef SUN
  vW = (modelMatrix * vec4(p, 1.)).xyz; vR = uR * vec4(position, 1.);      /* vR: where this point lies in the photograph of the closed dish */
#endif
}`;
  const FS = `precision highp float; uniform sampler2D map, nmap; uniform vec3 uCam, uTint; uniform vec3 uBt; uniform float uA, uTr, uHi, uGl; varying vec2 vUv; varying vec3 vN, vP, vL; varying float vK;
#ifdef SUN
varying vec3 vW;
#endif
#ifdef HALF
varying float vH;
#endif
#ifdef SUN
//SUNF
uniform vec4 uS, uP, uQ; uniform float sE, uE6, uN5; uniform mat4 uM5; uniform sampler2D pA, pB, pD, pN; varying vec4 vR;
#endif
#ifdef CUT
uniform vec4 uC; uniform float uK; varying vec2 vC;
#endif
const vec3 K = vec3(-.3225, .6766, -.6620), F = vec3(.1273, .5687, .8126);
float ggx(float nh, float a) { float a2 = a * a, d = nh * nh * (a2 - 1.) + 1.; return a2 / (3.1416 * d * d); }
float lamp(vec3 n, vec3 v, vec3 l, float a, float wide) { vec3 h = normalize(v + l); float nl = max(dot(n, l), 0.), nv = max(dot(n, v), .05), a1 = min(1., a + wide), k = a * .5 + .05; return ggx(max(dot(n, h), 0.), a1) * nl / (4. * (nl * (1. - k) + k) * (nv * (1. - k) + k)) * (.04 + .96 * pow(1. - max(dot(v, h), 0.), 5.)); }
float pane(vec3 r, vec3 d, vec3 x, vec3 y, float s) { float z = max(dot(r, d), .05); vec2 p = abs(vec2(dot(r, x), dot(r, y)) / z), e = 1. - smoothstep(vec2(.62, .46) - s, vec2(.62, .46) + s, p); return e.x * e.y * mix(1., smoothstep(0., .05, p.x), clamp(1. - s * 7., 0., 1.)) * step(.051, dot(r, d)); }
void main() { vec4 c = texture2D(map, vUv);
  if (uBt.z > 0.) { vec2 b6 = vP.xz - uBt.xy; float a6 = atan(b6.y, b6.x); if (length(b6) < uBt.z * (1. - .10 * abs(sin(a6 * 5. + .6))) + .0011 * sin(vP.y * 520. + a6 * 11.)) discard; }      /* the bite (idea6.js): a round piece is missing, with the marks of teeth */
#ifdef CUT
  if (uK != 0.) { float w6 = max(dot(vC, uC.xy), dot(vC, uC.zw)); if (uK > 0. ? w6 > 0. : w6 <= 0.) discard; }      /* 1: only the slice, -1: all but the slice */
#endif
#ifdef HALF
  if (vH < 0.) discard;
#endif
#ifdef LEAF
  float cv = clamp((c.a - .42) / max(fwidth(c.a), .001) + .5, 0., 1.); if (cv < .02) discard;      /* a soft edge: the part of the dot that the leaf covers */
#endif
  vec3 q = texture2D(nmap, vUv).xyz, t = vec3(q.xy * 2. - 1., 0.); t.z = sqrt(max(.05, 1. - dot(t.xy, t.xy)));
  vec3 N = normalize(vN), v = normalize(uCam - vP); 
#ifdef LEAF
  if (dot(N, v) < 0.) N = -N;
#endif
  vec3 dx = dFdx(vP), dy = dFdy(vP); vec2 ux = dFdx(vUv), uy = dFdy(vUv); vec3 r1 = cross(dy, N), r2 = cross(N, dx); float det = dot(dx, r1); vec3 tu = (r1 * ux.x + r2 * uy.x) * sign(det), tv = (r1 * ux.y + r2 * uy.y) * sign(det); float w = inversesqrt(max(max(dot(tu, tu), dot(tv, tv)), 1e-20)); vec3 n = normalize(tu * w * t.x + tv * w * t.y + N * t.z);
  vec3 a = pow(c.rgb, vec3(2.2)), L = vL * vL * 4.; float lu = dot(L, vec3(.3, .59, .11)), dK = max(dot(n, K), 0.) - max(dot(N, K), 0.), dF = dot(n, F) - dot(N, F), sh = 1. + 1.25 * dK * smoothstep(.15, .9, lu) + .45 * dF + .25 * (n.y - N.y);
#ifdef LEAF
  L = max(L, vec3(.20, .19, .175)); lu = max(lu, .19); L += .16 * vec3(1., .97, .9) * smoothstep(0., .5, lu);      /* a thin leaf or a sheet of cheese is never black: light comes through it */
#endif
  L *= clamp(sh, .25, 2.1) * pow(clamp(lu / .72, .06, 2.2), .42); vec3 o = a * L; o += a * sqrt(a) * uTr * .22 * smoothstep(.02, .5, lu);      /* light that goes through it */
  float ro = clamp(q.z, .06, 1.), al = ro * ro, oc = smoothstep(.02, .75, lu), nv = max(dot(n, v), 0.); vec3 R = reflect(-v, n); float fr = .04 + .96 * pow(1. - nv, 5.) * (1. - ro) * (1. - ro);
  vec3 sky = mix(vec3(.17, .14, .11), vec3(.40, .41, .43), smoothstep(-.6, .8, R.y)) * mix(.75, 1.4, ro); vec3 sp = lamp(n, v, K, al, .085) * vec3(1., .965, .91) * 12. * smoothstep(.25, 1.1, lu) + lamp(n, v, F, al, mix(.10, .22, smoothstep(.1, .5, ro))) * vec3(.94, .97, 1.) * 3.2 + sky * fr; float sm = pow(1. - ro, 4.) * 1.25, es = .03 + ro * .8; sp += fr * sm * (pane(R, K, vec3(-.8990, 0., .4380), vec3(.2964, .7364, .6083), es) * vec3(1., .965, .91) * 14. * smoothstep(.15, .9, lu) + pane(R, F, vec3(.9880, 0., -.1548), vec3(-.0880, .8226, -.5619), es) * vec3(.94, .97, 1.) * 8.);      /* a wet or oiled skin mirrors the window at the back and the pale room in front, with the bar in the middle of each */
  o += sp * oc * uHi * uGl + a * pow(1. - nv, 3.) * max(dot(n, vec3(-.4332, .1485, -.8890)), 0.) * .55; 
#ifdef SUN
  o *= mix(vec3(1.), vec3(1.02, .925, .79), sE * uE6);      /* in the evening the bulbs are warm, on the plate too */
  if (uS.w > 0.) {      /* the sun through the window, at a table in real light (cafe3d.js): past the leaves, and past the dish's own top */
    float f = dot(n, uS.xyz), see = (1. - dish6(vW, .0022)) * texture2D(sC, (sS * vec4(vW, 1.)).xy * .5 + .5).r * (1. - gust6(vW)) * uS.w; vec3 su = vec3(1., .85, .64) * see;
    o *= mix(1., .86, uS.w); o += a * su * (1.45 * max(f, 0.) * smoothstep(-.02, .22, dot(N, uS.xyz)) + uTr * .5 * max(-f, 0.)) + lamp(n, v, uS.xyz, al, .012) * su * 8. * uHi * uGl; }
#endif
  o = mix(vec3(dot(o, vec3(.3, .59, .11))), o, 1.04); o *= uTint; o = mix(o, 1. - exp(-(o - .62) / .38) * .38, step(.62, o)); gl_FragColor = vec4(pow(max(o, 0.), vec3(1. / 2.2)), uA);
#ifdef SUN
  float k7 = max(sE * uE6, uS.w);      /* on its table the living light was harder and more yellow than the photographs of the same dishes: measured on all of them (tools/fac/match.mjs) and brought together, so nothing jumps when the dish moves */
  if (k7 > 0.) gl_FragColor.rgb = mix(gl_FragColor.rgb, (uS.w > 0. ? vec3(1.01, .988, .90) : vec3(.976, .908, .742)) * pow(max(gl_FragColor.rgb, vec3(.0001)), uS.w > 0. ? vec3(.80, .83, .72) : vec3(.87, .92, .76)), k7);
  if (uP.x > 0.) {      /* the photograph of this dish on its own table (blender/seats/dish.py), painted on every point that could be seen from there (pD); by day the moving leaves take the sun away (pB), as on the plate */
    vec2 u = (vR.xy / vR.w * .5 + .5 - uQ.xy) * uQ.zw; float m = uP.x;
    if (uP.z > 0.) { const vec4 F4 = vec4(255. / 256. / 16777216., 255. / 256. / 65536., 255. / 256. / 256., 255. / 256.); vec2 d2 = vec2(uP.w, -uP.w); vec4 d = vec4(dot(texture2D(pD, u + d2.xx), F4), dot(texture2D(pD, u + d2.yy), F4), dot(texture2D(pD, u + d2.xy), F4), dot(texture2D(pD, u + d2.yx), F4)), g = vR.w - 4. / (40. - d * 39.9); m *= uP.z > 1.5 ? 1. - dot(smoothstep(.006, .016, g), vec4(.25)) /* in the open card the eye is close: what lies a little behind keeps the picture too, or every piece would have a dark rim */ : 1. - smoothstep(.0025, .006, max(max(g.x, g.y), max(g.z, g.w))); }
    vec3 f = texture2D(pA, u).rgb; if (uP.y > 0.) f *= mix(vec3(1.), texture2D(pB, u).rgb, 1. - (1. - gust6(vW)) * (1. - near6(vW, .0022)));      /* near6: the shadow of the dishes beside it */ gl_FragColor.rgb = mix(gl_FragColor.rgb, f, m); }
  if (uN5 > 0.) { vec4 r5 = uM5 * vec4(vP, 1.); gl_FragColor.rgb = mix(gl_FragColor.rgb, texture2D(pN, (r5.xy / r5.w + vec2(.30, .13)) / vec2(.60, .41)).rgb, uN5); }      /* in its open card: its photograph from near (blender/seats/near.py), taken from the very place of the eye */
#endif
#ifdef LEAF
  gl_FragColor.a *= cv;
#endif
  if (uBt.z > 0. && !gl_FrontFacing) { float n6 = fract(sin(dot(floor(vP.xyz * 820.), vec3(12.99, 78.23, 37.7))) * 43758.5), m6 = fract(sin(dot(floor(vP.xyz * 330.), vec3(41.3, 17.1, 93.9))) * 24634.6); gl_FragColor.rgb = uGl < .3 ? vec3(.955, .875, .70) * (.85 + .07 * n6 + .07 * m6 + 1.3 * vP.y) : c.rgb * (.70 + .2 * n6); }      /* inside: the crumb of the bread */
}`;
  /* one ingredient: its shape, its two pictures and its material (shared by every sandwich that has it) */
  /* a picture reaches the graphics card when it is first drawn. A dish brings up to sixteen, and all of them in one frame held the phone still for a third of a second, just when the dish came up.
     So they are sent before it is shown, a little in every frame; the shaders are asked for first and get ready meanwhile (measure: tools/fac/jank.mjs, 'table 2' and 'next dish') */
  const send = async (o, ts) => { const c = window.Cafe6; if (!c) return; c.R.compile(o, c.cam); let t = performance.now(); for (const x of ts) { c.R.initTexture(x); if (performance.now() - t > 5) { await new Promise(r => { requestAnimationFrame(r); setTimeout(r, 90); }); t = performance.now(); } } };
  const load = k => kind[k] || (kind[k] = get('k7_' + k).then(async f => { const sk = f.j.sk || '', D = sk && await load(sk), [map, nm] = D ? [D.map, D.nm] : await Promise.all([tex(f.pic(4), 8), tex(f.pic(5), 4)]); return ready[k] = { k, sk, n: f.j.n, V: f.arr(Int16Array, 0), N: f.arr(Int8Array, 1), U: f.arr(Uint16Array, 2), F: f.arr(Uint16Array, 3), leaf: f.j.alp, two: f.j.two, tr: f.j.tr, map, nm }; }).catch(e => { delete kind[k]; throw e; }));
  const E = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
  /* 'a~b' is half and half: the right half of a, the left half of b, layer beside layer. One dough; sauce and cheese are shared when both have the same, else they meet in the middle; what lies on them stays whole on its side */
  const CO = Array.from({ length: 24 }, (_, a) => Math.cos(a * Math.PI / 12)), SI = Array.from({ length: 24 }, (_, a) => Math.sin(a * Math.PI / 12)), CB = Math.cos(.58), SB = Math.sin(.58);
  const FLAT = /^(sauce|chz|dux|crm|honey)/, ONE = /^(dough|sauce|chz|dux|crm)/, build = async name => { const SN = window.SUN6; again6(SN); const T = window.THREE, W = await Promise.all(name.split('~').map(n => get('w7_' + n))), w = W[0], own = loaf(name), O = own !== name ? await get('w7_' + own) : null, half = W.length > 1, P = [], rec = [], one = k => /^dough/.test(k) || W.every(w => w.j.p.some(p => p.k === k)); let shB; W.forEach((w, s) => { let at = 0, b = 0, bt = 0; w.j.p.forEach(p => { const r = { p, A: null, hs: s ? -1 : 1 }; if (half && one(p.k)) r.hs = s ? 2 : 0; if (!p.A) { r.A = w.arr(Int16Array, at++); r.NA = w.arr(Int8Array, at++); } r.LA = w.arr(Uint8Array, at++); r.LB = w.arr(Uint8Array, at++); if (O && BR.test(p.k)) { r.p = p = O.j.p[b++]; r.A = O.arr(Int16Array, bt++); r.NA = O.arr(Int8Array, bt++); r.LA = O.arr(Uint8Array, bt++); r.LB = O.arr(Uint8Array, bt++); } if (!half || (ONE.test(p.k) || /^honey/.test(p.k) ? r.hs < 2 : (p.B[3] * .913 + p.B[11] * .408) * r.hs > .001)) { P.push(p); rec.push(r); } }); if (!s) shB = w.pic(at); });
    const ks = [...new Set(P.map(p => p.k))], lib = {}; await Promise.all(ks.map(async k => { lib[k] = await load(k); })); const [LX, LY] = w.j.r > .12 ? [1, 1] : [1.10, .87];      /* .108 = a sandwich: pack.py writes r for every dish */      /* LONG in show.py: the café's panuozzo is longer and flatter than the bread that was modelled */
    const layers = half ? Array.from({ length: Math.max(...W.map(w => w.j.layers.length)) }, (_, i) => { const [a, b] = W.map(w => w.j.layers[i] || { n: '', h: 0 }); return { n: a.n, m: b.n, h: Math.max(a.h, b.h) }; }) : w.j.layers.map(l => ({ ...l, h: l.h * LY })), n = layers.length, g = new T.Group(), tn = new T.Group(), U = { uE: { value: new Float32Array(14) }, uM: { value: Array.from({ length: 14 }, () => new T.Vector4(0, 0, 0, 1)) }, uCam: { value: new T.Vector3() }, uTint: { value: new T.Color(1.02, .95, .85) }, uA: { value: 1 }, uHi: { value: .75 }, uBt: { value: new T.Vector3() }, ...(SN ? { ...SN.u, uS: { value: new T.Vector4(0, 1, 0, 0) }, uE6: { value: 0 }, uR: { value: new T.Matrix4() }, uP: { value: new T.Vector4(0, 0, 0, 0) }, uQ: { value: new T.Vector4(0, 0, 1, 1) }, pA: { value: SN.none }, pB: { value: SN.none }, pD: { value: SN.none }, pN: { value: SN.none }, uN5: { value: 0 }, uM5: { value: new T.Matrix4() } } : {}) }, mats = [], geo = [], two = [], CUT = ks.some(k => /^dough/.test(k)), UC = CUT ? { uC: { value: new T.Vector4() }, uW: { value: new T.Matrix4() }, uB: { value: new T.Vector2(0, .13) } } : {};
    for (const k of ks) { const L = lib[k], R = rec.filter(r => r.p.k === k), N = L.n * R.length, a = { position: 3, normal: 3, pB: 3, nB: 3, uv: 2, lA: 3, lB: 3, lay: 1, ...(half && FLAT.test(k) ? { hs: 1 } : {}) }, B = {}, I = new (N > 65535 ? Uint32Array : Uint16Array)(L.F.length * R.length); for (const q in a) B[q] = new Float32Array(N * a[q]);
      R.forEach((r, m) => { const o = m * L.n, mb = r.p.B, ma = r.p.A, put = (M, i, vo, no) => { const x = L.V[i * 4] * Q, y = L.V[i * 4 + 1] * Q, z = L.V[i * 4 + 2] * Q, a = L.N[i * 4] / 127, b = L.N[i * 4 + 1] / 127, c = L.N[i * 4 + 2] / 127, j = (o + i) * 3; for (let q = 0; q < 3; q++) { vo[j + q] = M[q * 4] * x + M[q * 4 + 1] * y + M[q * 4 + 2] * z + M[q * 4 + 3]; no[j + q] = M[q * 4] * a + M[q * 4 + 1] * b + M[q * 4 + 2] * c; } };
        const flip = M => M[0] * (M[5] * M[10] - M[6] * M[9]) - M[1] * (M[4] * M[10] - M[6] * M[8]) + M[2] * (M[4] * M[9] - M[5] * M[8]) < 0;
        for (let i = 0; i < L.n; i++) { const j = (o + i) * 3; put(mb, i, B.pB, B.nB); if (ma) { put(ma, i, B.position, B.normal); B.position[j + 1] += w.j.up; } else for (let q = 0; q < 3; q++) { B.position[j + q] = r.A[i * 3 + q] * Q; B.normal[j + q] = r.NA[i * 3 + q] / 127; } B.uv[(o + i) * 2] = L.U[i * 2] / 65535; B.uv[(o + i) * 2 + 1] = L.U[i * 2 + 1] / 65535; for (let q = 0; q < 3; q++) { B.lA[j + q] = r.LA[i * 3 + q] / 255; B.lB[j + q] = r.LB[i * 3 + q] / 255; } B.lay[o + i] = r.p.l; if (B.hs) B.hs[o + i] = r.hs; }
        const f = flip(mb), z = m * L.F.length; for (let i = 0; i < L.F.length; i += 3) { I[z + i] = L.F[i] + o; I[z + i + 1] = L.F[i + (f ? 2 : 1)] + o; I[z + i + 2] = L.F[i + (f ? 1 : 2)] + o; } });
      if (LX !== 1) for (let j = 0; j < N * 3; j += 3) { B.pB[j] *= LX; B.position[j] *= LX; B.pB[j + 1] *= LY; B.position[j + 1] *= LY; B.nB[j] /= LX; B.normal[j] /= LX; B.nB[j + 1] /= LY; B.normal[j + 1] /= LY; }
      const ge = new T.BufferGeometry(); for (const q in a) ge.setAttribute(q, new T.BufferAttribute(B[q], a[q])); ge.setIndex(new T.BufferAttribute(I, 1)); ge.boundingSphere = new T.Sphere(new T.Vector3(0, .2, 0), 1);
      const mt = new T.ShaderMaterial({ uniforms: { ...U, ...UC, ...(CUT ? { uK: { value: 0 } } : {}), map: { value: L.map }, nmap: { value: L.nm }, uTr: { value: L.leaf ? .9 : L.tr }, uGl: { value: /^(br\d|cr\d|dough)/.test(k) ? .25 : .55 } }, vertexShader: VS, fragmentShader: SN ? FS.replace('//SUNF', () => SN.f) : FS, defines: { ...(SN ? { SUN: 1 } : {}), ...(L.leaf || L.two ? { LEAF: 1 } : {}), ...(half && FLAT.test(k) ? { HALF: 1 } : {}), ...(CUT ? { CUT: 1 } : {}) }, side: L.leaf || L.two ? T.DoubleSide : T.FrontSide, extensions: { derivatives: true } }); mt.alphaToCoverage = !!L.leaf;
      const me = new T.Mesh(ge, mt); me.frustumCulled = false; me.userData.k = k; tn.add(me); mats.push(mt); geo.push(ge);
      if (CUT) { const m2 = new T.ShaderMaterial({ uniforms: { ...mt.uniforms, uK: { value: 1 } }, vertexShader: mt.vertexShader, fragmentShader: mt.fragmentShader, defines: mt.defines, side: mt.side, extensions: { derivatives: true } }), e2 = new T.Mesh(ge, m2); m2.alphaToCoverage = mt.alphaToCoverage; e2.frustumCulled = e2.visible = false; mats.push(m2); two.push([me, e2]); } }
    two.forEach(([, e]) => tn.add(e));
    /* the shadow on the plate, closed and open */
    const sm = new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, uniforms: { map: { value: await tex(shB, 1) }, k: { value: 0 }, o: { value: 1 } }, vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'precision highp float; uniform sampler2D map; uniform float k, o; varying vec2 u; void main() { vec2 q = texture2D(map, u).rg; float a = mix(q.x, q.y, k) * smoothstep(' + (w.j.fl ? '.5, .4' : '.29, .17') + ', length(u - .5)); gl_FragColor = vec4(.14, .08, .05, a * ' + (w.j.fl ? '.30' : '.62') + ' * o); }' }), sh = new T.Mesh(new T.PlaneGeometry(.30, .30), sm); sh.rotation.x = -Math.PI / 2; sh.rotation.z = -.4189; sh.position.y = .0009 + (w.j.fl || 0); sh.renderOrder = 1; sm.opacity = .62; sh.onBeforeRender = () => { sm.uniforms.o.value = sm.opacity / .62 * (SN ? (1 - .62 * U.uS.value.w) * (1 - S.lie) : 1); sm.uniforms.k.value = Math.max(0, Math.min(1, U.uE.value[n - 1])); }; const sg = new T.Group(); sg.scale.x = LX; sg.add(sh); tn.add(sg); g.add(tn); tn.rotation.y = .58;
    /* how far a layer reaches to every side (24 of them), and its middle: there its name's line ends */
    const wide = layers.map(() => ({ s: new Float32Array(24).fill(-9), c: [0, 0, 0] })); rec.forEach(r => { const L = lib[r.p.k], M = r.p.B, w = wide[r.p.l]; for (let i = 0; i < L.n; i += 7) { const x = L.V[i * 4] * Q, y = L.V[i * 4 + 1] * Q, z = L.V[i * 4 + 2] * Q, X = (M[0] * x + M[1] * y + M[2] * z + M[3]) * LX, Z = M[8] * x + M[9] * y + M[10] * z + M[11]; for (let a = 0; a < 24; a++) { const d = X * CO[a] + Z * SI[a]; if (d > w.s[a]) w.s[a] = d; } w.c[0] += X; w.c[1] += Z; w.c[2]++; } }); wide.forEach(w => { const n = w.c[2] || 1, x = w.c[0] / n, z = w.c[1] / n; w.c = [x * CB + z * SB, z * CB - x * SB]; });
    const S = { name, n, half, cut: CUT ? { two, u: UC, tn, flat: FLAT } : null, r: LX > 1 ? .108 * LX : w.j.r, kx: LX, wide, layers, U, p: 0, to: 0, t: 0, e: new Float32Array(n), v: new Float32Array(n), gone: new Float32Array(n), out: new Uint8Array(n), y: new Float32Array(n), gap: .017 }, inv = new T.Matrix4();
    const at = new T.Vector3(), at0 = new T.Vector3(); tn.children[0].onBeforeRender = (r, s, cam) => { if (cam.isOrthographicCamera) return; inv.copy(tn.matrixWorld).invert(); if (SN) { at.setFromMatrixPosition(tn.matrixWorld); const w = SN.u.sU.value.w > 0 && SN.near ? SN.near(at) * SN.u.sU.value.w : 0; if (w > 0) at.copy(SN.dir).transformDirection(inv); U.uE6.value = SN.u.sE.value > 0 && SN.near ? SN.near(at0.setFromMatrixPosition(tn.matrixWorld)) : 0; U.uS.value.set(at.x, at.y, at.z, w);
      const f = S.ph && S.ph.ok ? S.ph.born * (S.ph.day ? w : U.uE6.value * SN.u.sE.value) * (1 - sm01(S.turned(), .08, .4)) * (1 - sm01(U.uE.value[n - 1], 0, .4)) : 0; U.uN5.value = S.nb ? S.nb * sm01(S.e5 || 0, .7, 1) * (1 - sm01(S.turned(), .02, .2)) * (1 - sm01(U.uE.value[n - 1], 0, .3)) : 0; U.uP.value.set(f, S.ph && S.ph.day ? 1 : 0, SN.card ? 2 : SN.u.sK.value.y < 9 || U.uE.value[n - 1] > .002 ? 1 : 0, 1.3 / 512); } U.uCam.value.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(inv); };
    /* the photograph of the closed dish on its own table: it waits in the dish's own file and is unpacked when the dish lies there and nothing moves. lies() = how much of its shadow belongs on the plate now (cafe3d.js draws it into the picture of the table) */
    const sm01 = (v, a, b) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); }, PH = O || w, ph = !half && SN ? PH.j.ph : null, wipe = () => { const q = S.ph; S.ph = null; S.lie = 0; if (!SN) return; if (q) SN.drop(q); U.uP.value.x = 0; U.pA.value = U.pB.value = U.pD.value = SN.none; if (q) { q.t.forEach(t => t.dispose()); if (q.rt) q.rt.dispose(); } }; S.lie = 0; S.ph = null; let bad6 = 0;
    S.turned = () => { const a = (S.yaw === undefined ? g.rotation.y - SN.best : S.yaw) / 6.283185;      /* yaw: how far a finger turned it in its open card */ return Math.abs(a - Math.round(a)) * 6.283185; };
    S.lies = (k, day) => S.lie = S.ph && S.ph.ok && S.ph.k === k && S.ph.day === day ? S.ph.born * (1 - sm01(g.position.length() * 40 + S.turned() * 6 + Math.abs(g.scale.y - 1) * 3 + Math.max(0, U.uE.value[n - 1]) * 6 + 1 - U.uA.value, 0, 1)) : 0;
    S.photo = async (k, day) => { if (!ph || !SN.rest || ph.k !== k || S.ph && S.ph.day === day || bad6 > 3) return 0; wipe(); const q = S.ph = { k, day, born: 0, ok: 0, t: [] }, b = ph.box; try { for (const i of day ? [ph.d, ph.b, ph.rd] : [ph.e, ph.re]) { const t = await tex(PH.pic(i), 1, 1); if (S.ph !== q) { t.dispose(); return 0; } q.t.push(t); SN.R.initTexture(t); await new Promise(r => setTimeout(r, 30)); } if (S.ph !== q) return 0; if (U.uE.value[n - 1] > .002) { wipe(); return 0; }      /* opened meanwhile: once more when it is closed */
      U.uQ.value.set(b[0], b[2], 1 / (b[1] - b[0]), 1 / (b[3] - b[2])); const M = SN.rest(k); U.uR.value.multiplyMatrices(SN.aim(k), M); q.rt = SN.deep(tn, M, U.uQ.value); U.pA.value = q.t[0]; U.pB.value = day ? q.t[1] : SN.none; U.pD.value = q.rt.texture; q.r = q.t[q.t.length - 1]; { const s = day ? ph.bs : b; q.Q = new T.Vector4(s[0], s[2], 1 / (s[1] - s[0]), 1 / (s[3] - s[2])); } q.ok = 1; return 1; } catch (e) { bad6++; if (S.ph === q) wipe(); throw e; } }; S.dropPh = wipe;
    /* near5.js: the photograph from near and how the dish lies in it; nb: how far it has come up, e5: how close the eye is. Without a picture: put away */
    S.near = (q, M) => { if (!SN) return; const o = U.pN.value; if (o !== SN.none) o.dispose(); U.pN.value = q || SN.none; S.nb = 0; if (M) U.uM5.value.copy(M); };
    /* where every layer hangs: fit(height) spreads them over it; the ones taken out leave no hole */
    S.fit = H => { const live = S.layers.map((l, i) => S.gone[i] > .5 ? 0 : l.h), sum = live.reduce((a, b) => a + b, 0), m = live.filter((h, i) => i && h).length; S.gap = Math.max(.006, Math.min(S.r > .12 ? .098 : .064, (H - sum) / Math.max(1, m))); let y = w.j.up; S.layers.forEach((l, i) => { S.y[i] = y; if (live[i]) y += l.h + S.gap; }); return S.H = y - S.gap; };
    S.set = (i, x, y, z, s) => U.uM.value[i].set(x, y, z, s); S.bite = (x, z, r) => U.uBt.value.set(x, z, r); S.both = () => mats.forEach(m => { if (m.side !== T.DoubleSide) { m.side = T.DoubleSide; m.needsUpdate = true; } });
    /* one step in time; returns 1 while something still moves. drag = a finger holds it at S.p */
    S.step = (dt, t, calm, drag) => { let mv = 0; S.t += dt; for (let i = 0; i < n; i++) { const top = (n - 1 - i) / n, to = drag ? E(S.p * 1.7 - top * .7) : S.to ? (calm || S.t > top * .55 ? 1 : 0) : (calm || S.t > (1 - top) * .38 ? 0 : 1); if (calm) { S.e[i] = to; S.v[i] = 0; } else { const w0 = S.to || drag ? 9.5 : 12.5, z = S.to || drag ? .74 : .92; for (let q = 0; q < 2; q++) { S.v[i] += ((to - S.e[i]) * w0 * w0 - 2 * z * w0 * S.v[i]) * dt / 2; S.e[i] += S.v[i] * dt / 2; } } if (Math.abs(to - S.e[i]) + Math.abs(S.v[i]) * .1 > .0008) mv = 1; else { S.e[i] = to; S.v[i] = 0; }
        const g0 = S.out[i] ? 1 : 0; if (Math.abs(g0 - S.gone[i]) > .003) { S.gone[i] += (g0 - S.gone[i]) * (calm ? 1 : 1 - Math.exp(-dt * 8)); mv = 1; } else S.gone[i] = g0; const e = S.e[i], q = S.gone[i], sd = i % 2 ? 1 : -1; U.uE.value[i] = e; S.set(i, sd * .22 * q * q * (e > .5 ? 1 : 0), S.y[i] + (calm ? 0 : .0015 * Math.sin(t * 1.15 + i * 1.7) * Math.min(1, Math.max(0, e))), 0, Math.max(.001, 1 - q)); }
      if (!drag) S.p = S.e.reduce((a, b) => a + b, 0) / n; return mv || (!calm && S.p > .05 ? 2 : 0); };
    S.go = to => { S.to = to; S.t = 0; }; S.fit(.30); for (let i = 0; i < n; i++) S.set(i, 0, S.y[i], 0, 1);
    /* the old photo models are one mesh with one material: the same handles here */
    let tr = false; g.material = { get opacity() { return U.uA.value; }, set opacity(v) { U.uA.value = v; }, get transparent() { return tr; }, set transparent(v) { if (v !== tr) { tr = v; mats.forEach(m => { m.transparent = v; }); } } }; g.userData = { sh, S }; g.kinds = [...new Set(ks.flatMap(k => lib[k].sk ? [k, lib[k].sk] : [k]))]; g.dispose = () => { wipe(); sm.uniforms.map.value.dispose(); sm.dispose(); sh.geometry.dispose(); geo.forEach(q => q.dispose()); mats.forEach(m => { if (m.sun6) m.sun6.dispose(); m.dispose(); }); }; await send(tn, [...ks.flatMap(k => [lib[k].map, lib[k].nm]), sm.uniforms.map.value]); return g; };
  const make = {}, done = {}, last = [], again6 = SN => { if (again6.on || !SN || !SN.R) return; again6.on = 1; SN.R.domElement.addEventListener('webglcontextrestored', () => Object.values(done).forEach(g => g.userData.S.dropPh())); }, KEEP = (navigator.deviceMemory || 4) < 4 ? 2 : 4;
  const tidy = () => { for (let i = 0; i < last.length && last.length > KEEP; i++) { const n = last[i], g = done[n]; if (!g || g.parent) continue; g.dispose(); last.splice(i--, 1); delete done[n]; delete make[n]; } const used = new Set(Object.values(done).flatMap(g => g.kinds)); for (const k in ready) if (!used.has(k)) { if (!ready[k].sk) { ready[k].map.dispose(); ready[k].nm.dispose(); } delete ready[k]; delete kind[k]; } };
  /* No bread is like another (we, 25.12): every sandwich also lies in two of the ten new loaves (blender/food/stack.py, VAR; here first the loaf it was modelled with). Whenever the app is opened each one draws its loaf:
     all fourteen different, and none the same as last time (unless the basket holds a loaf). What waits in the basket keeps the loaf it was taken with */
  const BR = /^(br|cr)\d+[tl]$/, VAR = { tuna: [1, 5, 8], avocado: [2, 9, 12], sabich: [3, 6, 11], shakshuka: [2, 7, 10], caprese: [2, 13, 6], salmon: [1, 12, 14], camembert: [4, 11, 5], goat: [1, 8, 13], tunis: [4, 14, 9], omelette: [2, 10, 7], eggsalad: [3, 5, 12], gouda: [4, 9, 8], ijjeh: [3, 6, 13], labneh: [4, 7, 14] }; let drawn = null;
  const draw = () => { const J = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }, was = J('lisha-loaf'), hold = {}, N = Object.keys(VAR), mix = a => a.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]); let best = null, few = 99;
    try { (J('lisha-keep').lines || []).forEach(l => { const n = l.c === 0 && window.A7 ? A7.who(0, l.i, l.o || {}) : ''; if (VAR[n] && VAR[n].includes(was[n])) hold[n] = was[n]; }); } catch (e) {}
    for (let k = 0; k < 40 && few; k++) { const o = {}, used = new Set(), O = N.slice().sort((a, b) => (hold[b] ? 1 : 0) - (hold[a] ? 1 : 0)), go = i => { if (i === O.length) return true; const n = O[i]; for (const v of hold[n] ? [hold[n]] : mix(VAR[n]).sort((a, b) => (a === was[n]) - (b === was[n]))) if (!used.has(v)) { used.add(v); o[n] = v; if (go(i + 1)) return true; used.delete(v); } return false; }; if (!go(0)) break; const same = N.filter(n => !hold[n] && o[n] === was[n]).length; if (same < few) { few = same; best = o; } }
    if (!best) { best = {}; N.forEach(n => { best[n] = hold[n] || mix(VAR[n])[0]; }); }      /* two in the basket that share a loaf from two different days */
    try { localStorage.setItem('lisha-loaf', JSON.stringify(best)); } catch (e) {} return best; };
  const loaf = n => { if (!VAR[n]) return n; const v = (drawn = drawn || draw())[n]; return v === VAR[n][0] ? n : n + '_' + v; };
  window.S7D = (f, t) => { const w = wait[f]; delete wait[f]; if (w) w(t); else more[f] = t; };
  /* one empty material of every kind of dish, so that their shaders are ready before somebody walks to the pizzas (gen/v6.py, paints): the same lines as in build() */
  const paints = () => { const T = window.THREE, SN = window.SUN6; return [[0, 0], [1, 0], [0, 1], [1, 1]].map(([leaf, cut]) => { const m = new T.ShaderMaterial({ uniforms: {}, vertexShader: VS, fragmentShader: SN ? FS.replace('//SUNF', () => SN.f) : FS, defines: { ...(SN ? { SUN: 1 } : {}), ...(leaf ? { LEAF: 1 } : {}), ...(cut ? { CUT: 1 } : {}) }, side: leaf ? T.DoubleSide : T.FrontSide, extensions: { derivatives: true } }); m.alphaToCoverage = !!leaf; return m; }); };
  const S7 = { bin, get, tex, loaf, paints, make: n => { const i = last.indexOf(n); if (i >= 0) last.splice(i, 1); last.push(n); return make[n] || (make[n] = build(n).then(g => { done[n] = g; setTimeout(tidy, 1500); return g; }).catch(e => { delete make[n]; throw e; })); }, now: n => { if (done[n]) S7.make(n); return done[n]; }, warm: n => Promise.all(n.split('~').flatMap(n => { const l = loaf(n), k7 = (f, no) => get('w7_' + f).then(w => Promise.all([...new Set(w.j.p.map(p => p.k))].filter(k => !no || !BR.test(k)).map(k => get('k7_' + k).then(f => f.j.sk && get('k7_' + f.j.sk))))); return l === n ? [k7(n)] : [k7(n, 1), k7(l)]; })).catch(() => 0) };
  return S7;
})();
