/* the delivery on its way (we, 30.12.2026: "a timer as before, and our animations"). A film fills the screen and goes round; over it stand the part it is at, how long it still takes, three lines for the three parts, and one button:
   the order hangs on the string, the pizza or the sandwich is made, the town of food. Only for deliveries. All the rest of the order (WhatsApp, games, the stamps) stays in its own sheet, P7.track (plus6.js), behind the button.
   The films: v6/film/<name>.mp4 and their first pictures .webp, made by v6/blender/seats/<name>.py. With "less motion" and in the light version the picture stands still. Loaded after idea6.js. Test: t_film.mjs */
(() => {
  'use strict';
  const { h, tick, sheet, shut, go, draw } = P7, S = () => P7.S, REEL = { fix: 'clips', wait: 'clips', cook: 'pizza', sand: 'panuozzo' /* 'panuozzo' as soon as that film is in */, ready: 'town' }, RIDE = 90e3 /* in the sample the ride takes as long as the kitchen */, urls = {};
  const meal = o => { const has = c => (o.lines || []).some(l => l.c === c); return has(0) && !has(1) ? REEL.sand : REEL.cook; };
  const clock = q => { q = Math.ceil(q / 1000); return q <= 0 ? '' : q > 3599 ? P7.hm(Date.now() + q * 1000) : Math.floor(q / 60) + ':' + String(q % 60).padStart(2, '0'); };
  /* when it is at the door: with a real counter nobody knows it before a courier has it (0) */
  const end = o => o.cr ? o.cr.at + o.cr.m * 6e4 : o.dk ? 0 : o.rdy + RIDE;
  const say = o => { const t = P7.stageOf(o), n = Date.now(), e = o.sent ? end(o) : 0, part = (a, b) => Math.max(.04, Math.min(1, (n - a) / Math.max(1, b - a)));
    if (t === 'fix') return { t, a: 'יש דקה לתקן', n: clock(o.at + 6e4 - n), b: 'אחר כך היא יוצאת למטבח', p: [part(o.at, o.at + 6e4), 0, 0] };
    if (t === 'wait') return o.dk ? { t, a: o.ok ? 'ההזמנה אושרה' : 'מחכים למטבח', n: '', b: o.ok ? 'נתחיל להכין בזמן, כדי שיהיה חם' : 'עוד רגע מישהו מהצוות מקבל אותה', p: [.7, 0, 0] } : { t, a: 'ההזמנה נשמרה', n: clock(o.go - n), b: 'נתחיל להכין בזמן, כדי שיהיה חם', p: [1, 0, 0] };
    if (t === 'cook') return { t, a: 'מכינים לכם', n: clock((e || o.rdy) - n), b: e ? 'בערך, עד שזה אצלכם' : 'בערך, עד שזה יוצא אליכם', p: [1, part(o.go || o.sent, o.rdy), 0] };
    const l = clock(e - n); return { t, a: 'בדרך אליכם', n: l, b: l ? 'בערך, עד שזה אצלכם' : 'עוד רגע אצלכם', p: [1, 1, e ? part(Math.min(o.rdy, e - RIDE), e) : .5] }; };
  const load = n => urls[n] || (urls[n] = fetch('./v6/film/' + n + '.mp4').then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => URL.createObjectURL(new Blob([b], { type: 'video/mp4' }))).catch(() => { delete urls[n]; return ''; }));      /* as one piece out of the package: so it goes round in every phone */
  let on = null, reel = null;
  const roll = (box, u, loop) => { const v = reel = h('video', { src: u, muted: true, loop: loop || null, playsinline: true, disablepictureinpicture: true, tabindex: '-1' }); v.muted = true; v.addEventListener('playing', () => v.classList.add('on'), { once: true }); box.append(v); v.play().catch(() => 0); return v; };
  /* the next film lies down on the one before; cut: at once (both are white with flour just then) */
  const lay = (s, box, cut) => { const old = [...s.fm.children], off = () => old.forEach(e => e.remove()); s.fm.append(box); if (!old.length) return; if (cut || P7.RM()) off(); else box.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: 'ease-in-out' }).onfinish = off; };
  const show = (s, n) => { if (s.reel === n) return; const was = s.reel; s.reel = n; const still = P7.RM() || S().lite, scene = cut => { const im = h('img', { src: './v6/film/' + n + '.webp', alt: '' }), box = h('div', { class: 'fm9r' }, im); reel = null; if (cut) im.style.opacity = 0; /* from white to white: the picture from the middle of the film may not flash up between them */ lay(s, box, cut); if (!still) load(n).then(u => { if (s.reel !== n || !box.isConnected) return; if (u) return void roll(box, u, true); im.style.opacity = ''; box.classList.add('fs9');      /* no film came: the picture itself moves a little */ }); };
    if (still || was !== 'clips' || n === REEL.ready) return scene();
    /* the kitchen begins: the order is torn off the string, once, and a cloud of flour leads into the dough */
    load(n); load('take').then(u => { if (s.reel !== n) return; if (!u) return scene(); const old = [...s.fm.children], box = h('div', { class: 'fm9r' }); let q = 0; s.fm.append(box); const v = roll(box, u, false), next = cut => { if (!q++ && s.reel === n && box.isConnected) scene(cut); };
      v.addEventListener('playing', () => { clearTimeout(t); setTimeout(() => old.forEach(e => e.remove()), 500); setTimeout(() => next(false), 6000); }, { once: true }); v.addEventListener('ended', () => next(true)); const t = setTimeout(() => next(false), 1800); }); };
  const fill = (s, o) => { const w = say(o), n = s.body.querySelector('.fm9n'); if (!n) return; if (n.textContent !== w.n) n.textContent = w.n; const b = s.body.querySelector('.fm9t p'); if (b.dataset.t !== w.b) { b.dataset.t = w.b; b.textContent = w.b; } s.body.querySelectorAll('.fm9b i').forEach((e, i) => e.style.setProperty('--p', w.p[i].toFixed(3))); };
  const film = P7.film9 = first => { const o0 = P7.cur(); if (!o0) return; if (!o0.mode || S().simple || P7.stageOf(o0) === 'got') return P7.track(first); const now = () => P7.cur() || o0;
    on = sheet('film', 'הזמנה ' + o0.no, s => { const o = now(), w = say(o); if (!s.fm) s.pan.prepend(s.fm = h('div', { class: 'fm9', 'aria-hidden': 'true' })); show(s, w.t === 'cook' ? meal(o) : REEL[w.t] || 'town'); setTimeout(() => fill(s, now()), 0);
      return [h('p', { class: 'dm9', role: 'note' }, 'זאת הדגמה. ההזמנה עוד לא נשלחת לבית הקפה.'), h('div', { class: 'fm9t' }, h('h3', { role: 'status' }, w.a), h('b', { class: 'fm9n', role: 'timer' }), h('p'), h('div', { class: 'fm9b', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'))),
        w.t === 'fix' ? h('div', { class: 'fm9g' }, h('button', { tap: () => { tick(); P7.undo(o, 1); } }, 'לשנות'), h('button', { tap: () => { tick(); P7.undo(o, 0); } }, 'לבטל')) : w.t === 'ready' ? h('div', { class: 'fm9g one' }, h('button', { tap: () => { tick('sel'); P7.track(); } }, 'מה הזמנתם')) : null]; },
      s => { const o = now(), t = P7.stageOf(o); return t === 'fix' ? go('לשלוח עכשיו', '', () => { P7.sendNow(o); tick('ok', 'done'); P7.beat(); draw(s); }) : t === 'ready' ? go('הגיע אליי', '', () => { P7.arrived(o); shut(s); P7.track(); }) : go('מה הזמנתם', '', () => { tick('sel'); P7.track(); }, 'soft7'); },
      { cls: 'full7 film9', end: () => { on = reel = null; Object.keys(urls).forEach(n => { urls[n].then(u => u && URL.revokeObjectURL(u)); delete urls[n]; }); } }); };
  film.tick = o => { if (!on || !on.fm) return; const t = P7.stageOf(o); if (t === 'got' || t === 'off') return; fill(on, o); };
  document.addEventListener('visibilitychange', () => { if (reel) document.hidden ? reel.pause() : reel.play().catch(() => 0); });
})();
