// Everything that moves on the front page. No library, no video, nothing sent anywhere. Without it the page still reads in full.
'use strict';
const $ = (s, of = document) => of.querySelector(s), $$ = (s, of = document) => [...of.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
root.classList.add('js');

const rupees = n => (n < 0 ? '−₹' : '₹') + Math.abs(Math.round(n)).toLocaleString('en-IN');
const wait = ms => new Promise(r => setTimeout(r, still ? 0 : ms));

/** Runs `draw` with 0 to 1 over some time. A newer run on the same thing stops the older one. */
const runs = new WeakMap();
function run(key, ms, draw) {
  const id = {};
  runs.set(key, id);
  if (still) return draw(1);
  let from;
  requestAnimationFrame(function step(t) {
    if (runs.get(key) !== id) return;
    from ??= t;
    const x = Math.min((t - from) / ms, 1);
    draw(1 - (1 - x) ** 3);
    if (x < 1) requestAnimationFrame(step);
  });
}
const count = (el, from, to, ms, write = rupees) => run(el, ms, x => { el.textContent = write(from + (to - from) * x); });

/** Calls `then` once each time something comes into view, or only the first time. */
function seen(els, then, { share = 0.35, once = true } = {}) {
  const eye = new IntersectionObserver(all => all.forEach(e => {
    if (once) { if (e.isIntersecting) { eye.unobserve(e.target); then(e.target, true); } } else then(e.target, e.isIntersecting);
  }), { threshold: share });
  els.forEach(el => eye.observe(el));
}

// ---- Engraving: closed curves laid over each other, as on a banknote. The same words always give the same pattern. ----
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); return h >>> 0; };
const dice = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
function engrave(canvas, seed, colour, shown = 1) {
  const pen = canvas.getContext('2d'), size = canvas.width, half = size / 2, die = dice(seed);
  pen.clearRect(0, 0, size, size);
  pen.strokeStyle = colour;
  pen.lineWidth = size / 640;
  const bands = 4 + Math.floor(die() * 2);
  for (let b = 0; b < bands; b++) {
    const petals = 5 + Math.floor(die() * 9), twist = 2 + Math.floor(die() * 5), lines = 9 + Math.floor(die() * 5);
    const middle = half * (0.94 - b * 0.17), deep = half * (0.05 + die() * 0.075), fine = half * 0.02;
    pen.globalAlpha = 0.34 + 0.12 * b;
    for (let l = 0; l < lines; l++) {
      const shift = l / lines * Math.PI * 2 / petals;
      pen.beginPath();
      for (let i = 0; i <= 420 * shown; i++) {
        const a = i / 420 * Math.PI * 2;
        const r = middle - deep + deep * Math.cos(petals * (a + shift)) + fine * Math.cos(petals * twist * a - shift);
        pen.lineTo(half + r * Math.cos(a), half + r * Math.sin(a));
      }
      pen.stroke();
    }
  }
}
const hue = name => getComputedStyle(root).getPropertyValue(name).trim();

// ---- The phone that adds everything up ----
const sum = $('#sum');
function backdrop(shown = 1) { engrave($('#lines'), 20261229, hue('--accent'), shown); }
if (still) backdrop(); else {
  const chips = $$('.chips span'), rows = $$('#things li'), worth = $('#worth'), own = $('#own'), owe = $('#owe');
  [worth, own, owe].forEach(el => { el.textContent = '₹0'; });
  seen([sum], async () => {
    run(sum, 2600, backdrop);
    await wait(900);
    let has = 0, owes = 0;
    for (const [i, row] of rows.entries()) {
      const v = +row.dataset.v, chip = chips[i].getBoundingClientRect(), to = worth.getBoundingClientRect();
      chips[i].style.transform = `translate(${to.left + to.width / 2 - chip.left - chip.width / 2}px,${to.top + to.height / 2 - chip.top - chip.height / 2}px) scale(.5)`;
      chips[i].classList.add('in');
      await wait(560);
      row.classList.add('in');
      count(worth, has - owes, has - owes + v, 620);
      if (v > 0) { count(own, has, has + v, 620); has += v; } else { count(owe, owes, owes - v, 620); owes -= v; }
      await wait(430);
    }
  }, { share: 0.25 });
}

// ---- The tour ----
const tourTokens = new WeakMap();
function play(scene, on) {
  if (scene.classList.contains('on') === on) return;
  scene.classList.toggle('on', on);
  if (!on) { tourTokens.delete(scene); return; }
  const token = {};
  tourTokens.set(scene, token);
  $$('[data-to]', scene).forEach(async el => {
    const { from, to, wait: ms, sign = '', plain } = el.dataset, write = n => plain === undefined ? sign + rupees(n) : Math.round(n).toLocaleString('en-IN');
    if (!still) el.textContent = write(+from);
    await wait(+ms);
    if (tourTokens.get(scene) === token && scene.classList.contains('on')) count(el, +from, +to, 1100, write);
  });
}
const walk = $('.walk'), chapters = $$('.chapter'), scenes = chapters.map(c => $('.scene', c));
const held = document.createElement('div');
held.className = 'held';
held.innerHTML = '<div class="phone"></div>';
const wide = matchMedia('(min-width: 901px) and (min-height: 800px)');
function arrange() {
  walk.classList.toggle('held-on', wide.matches);
  if (wide.matches) { walk.append(held); held.firstChild.append(...scenes); } else { held.remove(); scenes.forEach((s, i) => $('.phone', chapters[i]).append(s)); }
  scenes.forEach((s, i) => play(s, wide.matches ? chapters[i].classList.contains('now') : still));
}
const eye = new IntersectionObserver(all => {
  all.forEach(e => e.target.classList.toggle('now', e.isIntersecting));
  if (!wide.matches) return;
  const now = chapters.findIndex(c => c.classList.contains('now'));
  if (now >= 0) scenes.forEach((s, i) => play(s, i === now));
}, { rootMargin: '-50% 0px -50% 0px' });
chapters.forEach(c => eye.observe(c));
seen($$('.chapter .phone'), (phone, on) => { const s = $('.scene', phone); if (!wide.matches && s && !still) play(s, on); }, { share: 0.45, once: false });
wide.addEventListener('change', arrange);
arrange();
seen([held.firstChild], () => { if (wide.matches && !scenes.some(s => s.classList.contains('on'))) play(scenes[0], true); }, { share: 0.3 });

// ---- The card ----
const TRAITS = ['Patient', 'Steadfast', 'Enduring', 'Disciplined', 'Consistent', 'Prudent', 'Versatile', 'Worldly', 'Bold', 'Pioneering'];
const NOUNS = ['Navigator', 'Strategist', 'Architect', 'Virtuoso', 'Luminary', 'Titan', 'Regent'];
const SHADES = ['Amber', 'Ivory', 'Silver', 'Golden', 'Sapphire', 'Cobalt', 'Pearl', 'Velvet', 'Saffron', 'Indigo', 'Jade', 'Opal', 'Midnight', 'Moonlit', 'Monsoon', 'Northern', 'Royal', 'Highland'];
const CRESTS = ['Falcon', 'Banyan', 'Lotus', 'Stag', 'Heron', 'Lion', 'Peacock', 'Tiger', 'Elephant', 'Kingfisher', 'Hawk', 'Owl', 'Sandalwood', 'Teak', 'Ibex', 'Tamarind'];
const SIGNS = ['Comet', 'Compass', 'Harbour', 'Citadel', 'Lantern', 'Anchor', 'Fountain', 'Summit', 'River', 'Star', 'Key', 'Bell', 'Crown', 'Bridge', 'Quill', 'Moon'];
const metal = $('#metal'), stage = $('#turn'), who = $('#who'), sig = $('#sig');
const blank = ['#title', '#owner', '#house', '#number'].map(s => $(s)).map(el => [el, el.textContent]);
let turned = 0;
const pattern = ms => run(sig, ms, x => engrave(sig, hash((who.value.trim() || 'Meera Rao').toLowerCase()), hue('--ink'), x));
function make() {
  const name = who.value.trim();
  if (!name) blank.forEach(([el, text]) => { el.textContent = text; }); else {
    const die = dice(hash(name.toLowerCase())), pick = l => l[Math.floor(die() * l.length)];
    $('#title').textContent = `The ${pick(TRAITS)} ${pick(NOUNS)}`;
    $('#house').textContent = `House of the ${pick(SHADES)} ${pick(CRESTS)} and ${pick(SIGNS)}`;
    $('#number').textContent = String(Math.floor(die() * 1e8)).padStart(8, '0').replace(/(....)/, '$1 ');
    $('#owner').textContent = name;
  }
  pattern(700);
}
who.addEventListener('input', make);
$$('.dot').forEach(b => b.addEventListener('click', () => {
  try { localStorage.setItem('look', b.dataset.look); } catch { /* Storage is blocked: the look lasts for this page only. */ }
  wear(b.dataset.look);
  pattern(900);
  runs.set(sum, {});
  wait(650).then(() => backdrop()); // Once the fade is over: drawing it in every frame is too much for a phone
}));
wear(root.dataset.look);
/** The mark as the card on the page shows it, in the colours of the finish. */
function tinted(mark) {
  if (!root.dataset.look) return mark;
  const c = document.createElement('canvas'), p = c.getContext('2d'), size = c.width = c.height = 156;
  p.drawImage(mark, 0, 0, size, size);
  const tint = getComputedStyle(mark.parentNode, '::before');
  p.save();
  if (tint.mixBlendMode === 'color') {
    p.moveTo(size, 0); p.lineTo(size, size); p.lineTo(0, size); p.clip();
    p.globalCompositeOperation = 'color';
  }
  p.fillStyle = tint.backgroundColor;
  p.fillRect(0, 0, size, size);
  p.restore();
  p.globalCompositeOperation = 'destination-in';
  p.drawImage(mark, 0, 0, size, size);
  return c;
}
// The card as a picture, drawn on the visitor's own device: to keep, or to send to someone.
$('#keep').addEventListener('click', async () => {
  try {
    if (document.fonts?.ready) await document.fonts.ready;
    const mark = $('.face .brand img');
    if (mark && !mark.complete) await new Promise(res => { mark.onload = mark.onerror = res; });
    const c = document.createElement('canvas'), p = c.getContext('2d'), W = c.width = 1600, H = c.height = 1009;
    const metalFill = p.createLinearGradient(0, 0, W, H * 0.7), art = document.createElement('canvas');
    [['--m1', 0], ['--m2', 0.34], ['--m3', 0.5], ['--m2', 0.63], ['--m1', 1]].forEach(([n, at]) => metalFill.addColorStop(at, hue(n)));
    p.fillStyle = metalFill;
    p.fillRect(0, 0, W, H);
    art.width = art.height = 1240;
    engrave(art, hash((who.value.trim() || 'Meera Rao').toLowerCase()), hue('--ink'));
    p.drawImage(art, 640, -115);
    p.fillStyle = hue('--ink2');
    p.font = '650 58px Inter';
    if (mark?.complete && mark.naturalWidth > 0) p.drawImage(tinted(mark), 105, 95, 78, 78);
    p.fillText('zavlo', 205, 153, W - 260);
    p.font = '400 38px "JetBrains Mono"';
    p.fillText($('#owner').textContent.toUpperCase(), 110, 890, W - 220);
    p.font = '400 26px "JetBrains Mono"';
    p.fillText('zavlo.aryanrh.in', 110, 945, W - 220);
    p.fillStyle = hue('--ink');
    p.font = 'italic 400 86px "Noto Serif",Georgia,serif';
    p.fillText($('#title').textContent, 105, 815, W - 210);
    const blob = await new Promise(r => c.toBlob(r, 'image/png'));
    if (!blob) return;
    const picture = new File([blob], 'my-zavlo-card.png', { type: 'image/png' });
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [picture] })) return navigator.share({ files: [picture] }).catch(() => {});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(picture);
    a.download = picture.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  } catch { /* Browser blocked canvas export; leave page intact. */ }
});
const lean = (x, y) => { metal.style.setProperty('--ry', `${x * 34}deg`); metal.style.setProperty('--rx', `${y * -20}deg`); metal.style.setProperty('--shine', `${50 + x * 90}%`); };
const faces = $$('.face');
const turn = by => {
  turned += by;
  metal.style.setProperty('--turn', `${turned}deg`);
  faces.forEach((f, i) => f.setAttribute('aria-hidden', turned / 180 % 2 !== i)); // Only the side that is up is read out
};
turn(0);
stage.addEventListener('click', () => { metal.classList.remove('live'); turn(180); });
if (!still) {
  stage.addEventListener('pointermove', e => { const r = stage.getBoundingClientRect(); metal.classList.add('live'); lean((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5); });
  stage.addEventListener('pointerleave', () => { metal.classList.remove('live'); lean(-0.35, -0.1); });
}
if (still) pattern(0); else seen([stage], () => { turn(360); pattern(2200); });

// ---- When could you stop? The same sum as in the app (util/Planner.kt). ----
const GROWS = 1.10, PRICES = 1.06, YEARS = 30;
const steps = {
  have: i => (i <= 20 ? i : i <= 30 ? 20 + (i - 20) * 8 : 100 + (i - 30) * 40) * 1e5,
  save: i => i <= 20 ? i * 2500 : 50000 + (i - 20) * 12500,
  spend: i => i <= 20 ? 20000 + i * 2500 : 70000 + (i - 20) * 11500
};
const tidy = v => String(+v.toFixed(2));
const short = v => v >= 1e7 ? `₹${tidy(v / 1e7)} crore` : v >= 1e5 ? `₹${tidy(v / 1e5)} lakh` : rupees(v);
const span = m => [[Math.floor(m / 12), 'year'], [m % 12, 'month']].filter(([n]) => n).map(([n, w]) => `${n} ${w}${n > 1 ? 's' : ''}`).join(' ');
const real = (GROWS / PRICES) ** (1 / 12);
const after = (m, have, save) => have * real ** m + save * (real ** m - 1) / (real - 1);
const until = (have, save, need) => { for (let m = 0; m <= 720; m++) if (after(m, have, save) >= need) return m; return null; };
function answer() {
  const [have, save, spend] = ['have', 'save', 'spend'].map(id => { const v = steps[id](+$('#' + id).value); $(`#${id}-out`).textContent = short(v); $('#' + id).setAttribute('aria-valuetext', short(v)); return v; });
  const need = spend * 12 * YEARS, m = until(have, save, need), more = until(have, save + 10000, need);
  const day = new Date();
  day.setDate(1);
  day.setMonth(day.getMonth() + (m ?? 0));
  $('#lead').textContent = m === null ? 'On these figures' : m ? `In ${span(m)} you could stop. That is` : 'You have enough';
  $('#when').textContent = m === null ? 'Not yet' : m ? day.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) : 'Today';
  $('#sooner').textContent = m === 0 ? 'Work because you want to.' : m === null ? 'Save a little more, or spend a little less, and watch a date appear.' : `₹10,000 more a month brings it ${span(m - more) || 'no'} closer. You would have ${short(need)} in today's money.`;
  const end = m || 360, top = need / 0.87 || 1;
  let line = '';
  for (let i = 0; i <= 60; i++) line += `${i ? 'L' : 'M'}${(i / 60 * 520).toFixed(1)} ${Math.max(0, 200 - after(end * i / 60, have, save) / top * 200).toFixed(1)}`;
  $('#road').setAttribute('aria-label', m === null ? 'Savings curve over 30 years; goal not reached yet' : 'Your money growing until it is enough');
  $('#over').setAttribute('d', line);
  $('#under').setAttribute('d', `${line}L520 200L0 200Z`);
}
$$('.slides input').forEach(i => i.addEventListener('input', answer));
answer();

// ---- Words lighting up, and sections rising as they arrive ----
if (!still) {
  const words = $$('#wall li');
  seen([$('#wall')], async () => { for (const w of words) { w.classList.add('lit'); await wait(70); } }, { share: 0.2 });
  const rising = $$('.ask h2,.ask p,.said>h2,.said>p,.also>h2,.also dl div,.tour>h2,.engrave>div,.when>*,.kinds>h2,.kinds>p,.move,.real>h2,.strip,#private>*,.versus>*,#price>*,.faq details,.last>*');
  rising.forEach(el => el.classList.add('up'));
  seen(rising, el => el.classList.add('seen'), { share: 0.12 });
}

// ---- The lines the app greets people with, one at a time while they are on screen. ----
const saysList = $('#says'), says = $$('#says li');
let line = 0, talking, saysHere = false, saysPaused = false;
says[0].classList.add('on');
function syncSays() {
  clearInterval(talking);
  if (!still && saysHere && !saysPaused) talking = setInterval(() => {
    says[line].classList.remove('on');
    line = (line + 1) % says.length;
    says[line].classList.add('on');
  }, 4200);
}
if (!still) {
  saysList.addEventListener('mouseenter', () => { saysPaused = true; syncSays(); });
  saysList.addEventListener('mouseleave', () => { saysPaused = false; syncSays(); });
  saysList.addEventListener('focusin', () => { saysPaused = true; syncSays(); });
  saysList.addEventListener('focusout', () => { saysPaused = false; syncSays(); });
  seen([saysList], (_, here) => { saysHere = here; syncSays(); }, { share: 0.2, once: false });
}
