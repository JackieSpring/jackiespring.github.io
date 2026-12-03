/* Homework 8: correlation and regression.
   Interactive part: both regression lines of an editable dataset (presets, random generator, free text),
   with live checks that r = sgn(b_yx) * sqrt(b_yx * b_xy) and b_yx * b_xy = r^2. */
const $ = id => document.getElementById(id);
const f = (v, d = 6) => String(+v.toFixed(d));
const PRE = {
  pos: '1 2.3\n2 3.1\n3 5.4\n4 4.8\n5 7.2\n6 8.9\n7 8.1\n8 10.4\n9 11.8\n10 11.1',
  neg: '1 14.2\n2 12.9\n3 13.1\n4 10.8\n5 9.5\n6 9.9\n7 7.2\n8 6.1\n9 5.4\n10 3.8',
  sq: '-3 9\n-2 4\n-1 1\n0 0\n1 1\n2 4\n3 9'
};
function parse(t) {
  const P = [];
  for (const line of t.split('\n')) {
    const v = line.split(/[\s,;]+/).filter(s => s !== '').map(Number);
    if (v.length >= 2 && isFinite(v[0]) && isFinite(v[1])) P.push([v[0], v[1]]);
    if (P.length >= 500) break;
  }
  return P;
}
function analyse(P) {
  const n = P.length;
  if (n < 2) return { n, ok: false };
  const mx = P.reduce((s, p) => s + p[0], 0) / n, my = P.reduce((s, p) => s + p[1], 0) / n;
  let sxx = 0, syy = 0, sxy = 0;
  for (const [x, y] of P) { sxx += (x - mx) ** 2; syy += (y - my) ** 2; sxy += (x - mx) * (y - my); }
  if (!(sxx > 0) || !(syy > 0)) return { n, ok: false };
  const byx = sxy / sxx, bxy = sxy / syy, ayx = my - byx * mx, axy = mx - bxy * my, r = sxy / Math.sqrt(sxx * syy);
  const gm = Math.sign(sxy) * Math.sqrt(byx * bxy);
  let sse = 0; for (const [x, y] of P) sse += (y - ayx - byx * x) ** 2;
  return { n, ok: true, mx, my, sxx, syy, sxy, byx, bxy, ayx, axy, r, gm, r2: 1 - sse / syy };
}
function niceTicks(lo, hi, n) {
  const raw = (hi - lo) / n, mag = 10 ** Math.floor(Math.log10(raw)), q = raw / mag, step = (q < 1.5 ? 1 : q < 3 ? 2 : q < 7 ? 5 : 10) * mag, t = [];
  for (let v = Math.ceil(lo / step - 1e-9) * step; v <= hi + 1e-9; v += step) t.push(+v.toPrecision(12));
  return t;
}
const tk = v => f(v, 4);
function plot(P, A) {
  const W = 560, H = 380, M = { l: 48, r: 14, t: 12, b: 42 }, iw = W - M.l - M.r, ih = H - M.t - M.b;
  let x0 = Math.min(...P.map(p => p[0])), x1 = Math.max(...P.map(p => p[0])), y0 = Math.min(...P.map(p => p[1])), y1 = Math.max(...P.map(p => p[1]));
  const dx = (x1 - x0) * 0.08 || 1, dy = (y1 - y0) * 0.08 || 1; x0 -= dx; x1 += dx; y0 -= dy; y1 += dy;
  const X = v => M.l + iw * (v - x0) / (x1 - x0), Y = v => M.t + ih * (1 - (v - y0) / (y1 - y0));
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Scatter plot with the two regression lines"><defs><clipPath id="clip8"><rect x="${M.l}" y="${M.t}" width="${iw}" height="${ih}"/></clipPath></defs>`;
  niceTicks(y0, y1, 5).forEach(v => { const y = Y(v); s += `<line x1="${M.l}" x2="${W - M.r}" y1="${y}" y2="${y}" class="gr"/><text class="lbl" x="${M.l - 6}" y="${y + 3.5}" text-anchor="end">${tk(v)}</text>`; });
  niceTicks(x0, x1, 6).forEach(v => { const x = X(v); s += `<line x1="${x}" x2="${x}" y1="${M.t}" y2="${M.t + ih}" class="gr"/><text class="lbl" x="${x}" y="${M.t + ih + 16}" text-anchor="middle">${tk(v)}</text>`; });
  s += `<line class="ax" x1="${M.l}" x2="${W - M.r}" y1="${M.t + ih}" y2="${M.t + ih}"/><line class="ax" x1="${M.l}" x2="${M.l}" y1="${M.t}" y2="${M.t + ih}"/>`;
  s += `<text x="${M.l + iw / 2}" y="${H - 6}" text-anchor="middle">x</text><text x="12" y="${M.t + ih / 2}" text-anchor="middle" transform="rotate(-90 12 ${M.t + ih / 2})">y</text>`;
  s += `<g clip-path="url(#clip8)">`;
  s += `<line x1="${X(x0)}" y1="${Y(A.ayx + A.byx * x0)}" x2="${X(x1)}" y2="${Y(A.ayx + A.byx * x1)}" style="stroke:var(--s1);stroke-width:2.2"/>`;
  s += `<line x1="${X(A.axy + A.bxy * y0)}" y1="${Y(y0)}" x2="${X(A.axy + A.bxy * y1)}" y2="${Y(y1)}" style="stroke:var(--s2);stroke-width:2.2;stroke-dasharray:6 4"/>`;
  P.forEach(p => { s += `<circle cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="3.6" style="fill:var(--ink2);opacity:.75;stroke:var(--panel);stroke-width:1.2"/><circle cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="9" fill="transparent" data-tip="(${f(p[0], 4)}, ${f(p[1], 4)})"/>`; });
  s += `<circle cx="${X(A.mx)}" cy="${Y(A.my)}" r="6" style="fill:none;stroke:var(--ink);stroke-width:2" data-tip="mean (${f(A.mx, 4)}, ${f(A.my, 4)})"/>`;
  s += `</g></svg>`;
  $('plot').innerHTML = s;
}
const sg = (a, b, v) => `${f(a, 4)} ${b < 0 ? '−' : '+'} ${f(Math.abs(b), 4)}·${v}`;
function render() {
  const P = parse($('data').value), A = analyse(P);
  if (!A.ok) {
    $('plot').innerHTML = '<div class="panel sub">Enter at least two pairs in which x is not constant and y is not constant.</div>';
    $('res').innerHTML = ''; $('chk').innerHTML = '';
    ['t-r', 't-byx', 't-bxy', 't-chk'].forEach(id => $(id).textContent = '–');
    return;
  }
  plot(P, A);
  const rows = [
    ['n, x̄, ȳ', `${A.n}, ${f(A.mx, 4)}, ${f(A.my, 4)}`],
    ['S<sub>xx</sub>, S<sub>yy</sub>, S<sub>xy</sub>', `${f(A.sxx, 4)}, ${f(A.syy, 4)}, ${f(A.sxy, 4)}`],
    ['y on x', `y = ${sg(A.ayx, A.byx, 'x')}`],
    ['x on y', `x = ${sg(A.axy, A.bxy, 'y')}`],
    ['b<sub>yx</sub> = S<sub>xy</sub>/S<sub>xx</sub>', f(A.byx)],
    ['b<sub>xy</sub> = S<sub>xy</sub>/S<sub>yy</sub>', f(A.bxy)],
    ['r = S<sub>xy</sub>/√(S<sub>xx</sub>S<sub>yy</sub>)', f(A.r)],
    ['sgn · √(b<sub>yx</sub>·b<sub>xy</sub>)', f(A.gm)],
    ['b<sub>yx</sub>·b<sub>xy</sub>', f(A.byx * A.bxy)],
    ['r²', f(A.r * A.r)],
    ['1 − SSE/S<sub>yy</sub> (y on x)', f(A.r2)]
  ];
  $('res').innerHTML = rows.map(r => `<tr><td>${r[0]}</td><td class="num">${r[1]}</td></tr>`).join('');
  const d1 = Math.abs(A.r - A.gm), d2 = Math.abs(A.byx * A.bxy - A.r * A.r), e = d => d === 0 ? '0' : d.toExponential(1);
  $('chk').innerHTML = `<span class="pill ${d1 < 1e-12 ? 'ok' : 'no'}">r = sgn·√(b<sub>yx</sub>·b<sub>xy</sub>), |difference| = ${e(d1)}</span><span class="pill ${d2 < 1e-12 ? 'ok' : 'no'}">b<sub>yx</sub>·b<sub>xy</sub> = r², |difference| = ${e(d2)}</span>`;
  $('t-r').textContent = f(A.r, 4);
  $('t-byx').textContent = f(A.byx, 4);
  $('t-bxy').textContent = f(A.bxy, 4);
  $('t-chk').textContent = d1 < 1e-12 && d2 < 1e-12 ? 'both hold' : 'mismatch';
}
/* random dataset generator: random location and scale for x and y at every draw */
function gauss() { let u = 0; while (u === 0) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random()); }
function generate() {
  const shape = $('shape').value, n = +$('gn').value, rho = +$('grho').value;
  const mx = Math.round(Math.random() * 60 - 10), my = Math.round(Math.random() * 60 - 10), sx = 1 + Math.random() * 14, sy = 1 + Math.random() * 14;
  const L = []; let last = 0;
  for (let i = 0; i < n; i++) {
    const z1 = gauss(), z2 = gauss();
    let u = (shape === 'quad' && i % 2 === 1) ? -last : z1;  /* quadratic: x values come in mirrored pairs, so r stays near 0 */
    last = u;
    let v = shape === 'quad' ? u * u + 0.25 * z2 : rho * z1 + Math.sqrt(1 - rho * rho) * z2;
    if (shape === 'out' && i === n - 1) { u = 3; v = -3 * (Math.sign(rho) || 1); }
    L.push(`${(mx + sx * u).toFixed(2)} ${(my + sy * v).toFixed(2)}`);
  }
  $('data').value = L.join('\n');
  [...$('pre').children].forEach(x => x.setAttribute('aria-pressed', 'false'));
  render();
}
$('genBtn').onclick = generate;
$('grho').oninput = e => { $('grhoOut').textContent = (+e.target.value).toFixed(2); };
$('shape').onchange = e => { $('grho').disabled = e.target.value === 'quad'; };
$('data').value = PRE.pos;
$('pre').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  $('data').value = PRE[b.dataset.k];
  [...$('pre').children].forEach(x => x.setAttribute('aria-pressed', x === b));
  render();
});
$('data').addEventListener('input', () => { [...$('pre').children].forEach(x => x.setAttribute('aria-pressed', 'false')); render(); });

// tooltip (event delegation on [data-tip])
(function () {
  const tip = $('tip');
  document.addEventListener('pointermove', e => {
    const t = e.target.closest && e.target.closest('[data-tip]');
    if (!t || !t.getAttribute('data-tip')) { tip.style.display = 'none'; return; }
    tip.textContent = t.getAttribute('data-tip'); tip.style.display = 'block';
    const w = tip.offsetWidth; let x = e.clientX + 14; if (x + w > innerWidth - 8) x = e.clientX - w - 14;
    tip.style.left = Math.max(8, x) + 'px'; tip.style.top = (e.clientY + 14) + 'px';
  });
  document.addEventListener('pointerleave', () => { tip.style.display = 'none'; });
})();
render();
