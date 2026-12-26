/* The small screens with real things (we chose them on 29.12.2026 from the concepts 54 to 65):
   60  the number to show at the counter is written with a marker on the paper bag
   61  "was it tasty?" = three plates, and it asks by itself only half an hour after the order, so there was time to finish
   62  "how hungry are you?" = a plate that fills under the thumb
   64  the empty basket = a tray with a few crumbs and one quiet offer that fits the hour (no circles, nothing big: it should sound like an offer)
   65  the waiting game stands on the café's own counter
   Pictures: food7/ (tools/fac/real6_pics.py). Styles: v7.py, "real things". plus6.js, more6.js and the page call what is here; loaded after more6.js, before lang6.js */
(() => {
  'use strict';
  const { h, tick, keep, sheet, shut, pen, RM } = P7, D = document, F = './v6/food/', A = () => P7.app, S = () => P7.S, img = (f, c) => h('img', { src: F + f + '.webp', alt: '', class: c, decoding: 'async', draggable: 'false' }), MIN = 6e4;

  /* ---------- 60: the number, on the bag ---------- */
  P7.bagNo = o => { tick('sel'); const n = String(o.no), nm = String(o.bag && o.bag.gift || o.me && o.me.n || '').trim(), P = window.PEN; return sheet('num', 'להראות בדלפק', s => { const w = !s.nw; s.nw = 1; return [h('div', { class: 'kn9' }, h('i', { class: 'kl9' }, img('logo_r')), h('div', { class: 'kd9' }, P && P(n, { write: w, w: 15, wait: 240, max: 900 }) || h('b', null, n)), nm ? h('div', { class: 'kw9' }, P && P(nm, { write: w, w: 14, wait: 1050, max: 700 }) || h('b', null, nm)) : null, o.mode ? null : h('p', null, 'מראים בדלפק, ולוקחים'))]; }, null, { cls: 'full7 kf9' }); };

  /* ---------- 61: was it tasty ---------- */
  const askAt = o => Math.max(o.at + 30 * MIN, (o.rdy || 0) + (o.mode ? 40 : 20) * MIN), old = P7.ate = o => o.sent && !o.off && Date.now() >= askAt(o), NICE = { 1: 'כיף לשמוע. תודה!', 2: 'תודה שסיפרתם.', '-1': 'סליחה. ספרו לנו, ונתקן.' };
  P7.plates = o => { o.ask = 1; keep(); const L = [['pl_full', 'פחות', -1], ['pl_half', 'בסדר', 2], ['pl_empty', 'לא השארתי כלום', 1]]; tick('sel');
    return sheet('yum', 'היה טעים?', () => { const say = h('div', { class: 'yh9', 'aria-live': 'polite' }), box = h('div', { class: 'ym9' }, L.map(([f, t, v]) => h('button', { class: 'yp9 ' + f, tap: () => pick(v, 1) }, img(f), h('span', null, t))));
      const pick = (v, now) => { box.classList.toggle('on', !!v); [...box.children].forEach((b, k) => { b.classList.toggle('on', L[k][2] === v); b.setAttribute('aria-pressed', String(L[k][2] === v)); }); if (now && o.yum !== v) P7.rate(o, v);
        say.replaceChildren(h('p', null, NICE[v] || 'נוגעים בצלחת שלכם'), ...(!v ? [] : v === 1 ? [h('button', { class: 'yb9 bx', tap: () => { o.thx = 1; keep(); P7.hearts(); } }, 'לשלוח לב לצוות')] : [h('button', { class: 'yb9 bx', tap: () => P7.sorry(o) }, 'לספר לנו')]), ...(v && !S().goog ? [h('a', { class: 'yb9 bx', href: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('לישא יגאל אלון 88 תל אביב'), target: '_blank', rel: 'noopener', tap: () => { tick(); S().goog = 1; keep(); } }, 'לכתוב גם בגוגל')] : [])); };
      pick(o.yum || 0); return [box, say]; }, null, { cls: 'full7 oak61' }); };
  /* it asks once, when nobody is in the middle of something: the tables are on the screen, the basket is empty, nothing moves and nothing was touched for a while */
  let last = Date.now(); addEventListener('pointerdown', () => { last = Date.now(); }, true);
  const free = () => { const a = A(), s = a && a.state; return !!s && s.prt === 2 && !a.st('intro', true) && (s.scr || 'home') === 'home' && !s.bar && !s.fc && !s.gr && !s.bk6 && !P7.SH.length && !(window.A7 && A7.on) && !D.hidden && !(s.lines || []).length && !(window.Cafe6 && Cafe6.moving && Cafe6.moving()) && Date.now() - last > 3500; };
  setInterval(() => { const o = (S().orders || []).find(q => !q.yum && !q.ask && old(q) && Date.now() < askAt(q) + 20 * 60 * MIN); if (o && free()) P7.plates(o); }, 2500);

  /* ---------- 62: how hungry ---------- */
  const HG = ['ביס', 'ארוחה', 'ממש רעבים'], cl = v => Math.max(0, Math.min(1, v)); let hold = 0;
  P7.plate9 = () => { const e = D.querySelector('.hg9'); if (!e) return; const on = A().state.hg || 0; if (!e._r) make(e); const r = e._r; if (hold || r.at === on && r.i.value === String(on || 2)) return; r.at = on; r.set(on); r.go(on || 2); };
  const make = e => { const i = h('input', { type: 'range', min: 1, max: 3, step: 1, value: 2, 'aria-label': 'כמה רעבים?' }), m = img('hg_m'), l = img('hg_l'), bs = HG.map((t, k) => h('button', { tap: () => pick(k + 1) }, t)); let raf = 0, was = 2;
    const show = v => { const b = cl((v - 2.12) / .55); m.style.transform = 'scale(' + (.70 + .30 * cl(v - 1)).toFixed(3) + ')'; m.style.opacity = 1 - b; l.style.opacity = b; l.style.transform = 'scale(' + (.88 + .12 * cl(v - 2)).toFixed(3) + ')'; };
    const go = (to, v0) => { cancelAnimationFrame(raf); let v = v0 == null ? was : v0, t0 = performance.now(), s = 0; i.step = 'any'; const end = () => { was = to; i.step = 1; i.value = to; show(to); }; if (RM() || Math.abs(v - to) < .01) return end(); const f = t => { const d = Math.min(.034, (t - t0) / 1000); t0 = t; s += ((to - v) * 260 - s * 27) * d; v += s * d; if (Math.abs(to - v) < .004 && Math.abs(s) < .05) return end(); i.value = v; show(v); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); };
    const set = n => { bs.forEach((b, k) => { b.classList.toggle('on', k + 1 === n); b.setAttribute('aria-pressed', String(k + 1 === n)); }); i.setAttribute('aria-valuetext', HG[(n || 2) - 1]); e.classList.toggle('on', !!n); };
    const pick = (n, v0) => { const s = A().state, k = v0 == null && s.hg === n ? 0 : n; tick('sel'); e._r.at = k; set(k); go(k || 2, v0); if ((s.hg || 0) !== k) A().setState({ hg: k }); };      /* a second touch on the same word: everything again, as before */
    i.addEventListener('pointerdown', () => { hold = 1; cancelAnimationFrame(raf); i.step = 'any'; }); i.addEventListener('input', () => { const v = +i.value, n = Math.round(v); if (hold) { show(v); if (n !== Math.round(was)) tick(); was = v; set(n); } else pick(n, was); }); const up = () => { if (!hold) return; hold = 0; pick(Math.round(+i.value), +i.value); }; i.addEventListener('pointerup', up); i.addEventListener('pointercancel', up); i.addEventListener('touchend', up);
    e._r = { i, go, set, at: 0 }; e.replaceChildren(h('h2', { class: 'st7' }, pen('כמה רעבים?')), h('div', { class: 'hp9', 'aria-hidden': 'true' }, m, l), i, h('div', { class: 'hl9' }, bs)); show(2); set(0); };

  /* ---------- 64: the empty basket ---------- */
  const OFFER = [[11, 'אולי קפה ומשהו ליד?', ['4-2', '3-3', '0-1', '0-0']], [16, 'אולי משהו חם לצהריים?', ['3-0', '1-0', '2-2', '2-0']], [30, 'אולי משהו קל לערב?', ['3-2', '0-7', '4-4', '3-1']]];
  P7.offer = (t = new Date().getHours()) => { const [, say, l] = OFFER.find(o => (t < 4 ? t + 24 : t) < o[0]); return { say, l: l.filter(k => !P7.out(+k[0], +k.slice(2))).slice(0, 3) }; };
  P7.crumbs = () => { const e = D.querySelector('.ey9'); if (!e || e.firstChild) return; const o = P7.offer(), a = A(); e.append(h('div', { class: 'er9' }, img('crumbs')), h('h2', { class: 'eh9' }, pen('עוד ריק כאן', {})), h('p', null, o.say), h('div', { class: 'eo9' }, o.l.map(k => { const c = +k[0], i = +k.slice(2), d = a.D().DISH[c][i], p = P7.pic(c, i); return h('button', { class: 'bx', tap: () => a.fcOpen(c, i) }, p ? h('img', { src: p, alt: '', draggable: 'false' }) : h('i'), h('span', null, P7.dname(c, i, d.n))); }))); };
  const vals = P7.vals; let q = 0; P7.vals = (...x) => { const r = vals(...x); if (!q) q = requestAnimationFrame(() => { q = 0; P7.plate9(); P7.crumbs(); }); return r; };
})();
