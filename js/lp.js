// 3ページ共通：眉の線画・飾り・固定の予約ボタン
{
  // ---- 眉の線画 ----
  const shapes = {
    arch: t => 66 - 44 * Math.sin(Math.PI * Math.min(1, t * 0.78)) + (t > 0.64 ? (t - 0.64) * 52 : 0),
    natural: t => 62 - 28 * Math.sin(Math.PI * Math.min(1, t * 0.68)) + (t > 0.74 ? (t - 0.74) * 44 : 0),
    up: t => t < 0.7 ? 72 - 50 * Math.pow(t / 0.7, 0.9) : 22 + (t - 0.7) * 95
  };
  const half = t => 15 * Math.pow(1 - t, 0.55) * Math.min(1, 0.55 + t * 2) + 1;
  const f = n => n.toFixed(1);

  // 眉頭から眉尻へ、毛を一本ずつ
  function hairs(spine, { from = 0, to = 1, N = 120, seed = 11, anim = false } = {}) {
    const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    let out = '';
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1);
      const lower = i % 2 === 0;
      const x = 12 + t * 306 + (rnd() - 0.5) * 4;
      const y = spine(t) + (lower ? half(t) : -half(t) * 0.15) + (rnd() - 0.5) * 3;
      const ang = (lower ? -72 + t * 92 : -38 + t * 66) * Math.PI / 180;
      const len = (lower ? 25 : 21) * (1 - t * 0.35) + rnd() * 5;
      const w = 1.1 + rnd() * 0.8;
      if (t < from || t > to) continue;
      const ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len;
      const cx = x + Math.cos(ang - 0.35) * len * 0.55, cy = y + Math.sin(ang - 0.35) * len * 0.55;
      out += `<path${anim ? ` pathLength="1" style="--d:${(t * 1.3).toFixed(2)}s"` : ''} stroke-width="${w.toFixed(2)}" d="M${f(x)} ${f(y)}Q${f(cx)} ${f(cy)} ${f(ex)} ${f(ey)}"/>`;
    }
    return out;
  }

  // 細かい点で、ふんわり色をのせる
  function powder(spine, { from = 0, to = 1, n = 1100, seed = 7 } = {}) {
    const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    let out = '';
    for (let k = 0; k < n; k++) {
      const t = from + rnd() * (to - from);
      const u = rnd(), r = 0.8 + rnd() * 1;
      const top = spine(t) - 13 * (1 - 0.45 * t), bot = spine(t) + half(t) * 0.95;
      const y = top + u * (bot - top);
      const x = 12 + t * 306 + (rnd() - 0.5) * 3;
      const edge = Math.min(1, Math.min(u, 1 - u) * 4);
      const head = Math.min(1, t * 5) * (from > 0 ? Math.min(1, (t - from) / 0.18) : 1);
      const a = (0.12 + 0.6 * Math.pow(t, 0.8)) * edge * head;
      if (a < 0.03) continue;
      out += `<circle cx="${f(x)}" cy="${f(y)}" r="${r.toFixed(2)}" opacity="${a.toFixed(2)}"/>`;
    }
    return out;
  }

  const $ = id => document.getElementById(id);
  if ($('brow')) $('brow').innerHTML = hairs(shapes.arch, { anim: true });
  const orn = hairs(shapes.arch, { N: 46, seed: 5 });
  document.querySelectorAll('.orn').forEach(s => {
    s.innerHTML = orn;
    s.setAttribute('fill', 'none');
    s.style.stroke = 'var(--accent)';
    s.style.strokeLinecap = 'round';
  });
  document.querySelectorAll('.ill[data-brow]').forEach(svg => {
    const [shape, tech, eye] = svg.dataset.brow.split(' ');
    const sp = shapes[shape];
    let out = '';
    if (tech === 'hair') out = hairs(sp);
    if (tech === 'powder') out = powder(sp);
    if (tech === 'mix') out = powder(sp, { from: 0.3, n: 800 }) + hairs(sp, { to: 0.55 });
    if (eye) out += '<path class="eye" d="M58 128Q166 86 280 120"/><path class="eye" d="M58 128Q172 154 280 120" opacity=".55"/>';
    svg.innerHTML = out;
  });

  // アートメイクの良さ：水滴がついても落ちない眉／左右そろった眉
  const drop = (x, y, s) => `<path class="drop" d="M${x} ${y - s * 1.5}C${x + s * .5} ${y - s * .5} ${x + s} ${y} ${x + s} ${y + s * .4}A${s} ${s} 0 0 1 ${x - s} ${y + s * .4}C${x - s} ${y} ${x - s * .5} ${y - s * .5} ${x} ${y - s * 1.5}Z"/>`;
  if ($('m-water')) $('m-water').innerHTML =
    `<g transform="translate(0 34)">${hairs(shapes.arch, { N: 100, seed: 4 })}</g>` +
    drop(70, 30, 8) + drop(150, 12, 10) + drop(232, 24, 7) + drop(302, 46, 9);
  const one = hairs(shapes.arch, { N: 90, seed: 9 });
  if ($('m-pair')) $('m-pair').innerHTML =
    '<path class="guide" d="M0 32H700M350 0V130"/>' +
    `<g transform="translate(330 10) scale(-1 1)">${one}</g><g transform="translate(370 10)">${one}</g>`;

  // ---- 目もと（アイライン）のイラスト：data-eye="natural" / "wing" ----
  let uid = 0;
  const bez = (p0, p1, p2, p3, t) => {
    const u = 1 - t;
    return [0, 1].map(k => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]);
  };
  document.querySelectorAll('.ill[data-eye]').forEach(svg => {
    const id = 'eyeclip' + (++uid);
    const up = [[50, 92], [110, 34], [230, 30], [292, 80]];
    const upD = 'M50 92C110 34 230 30 292 80', loD = 'M292 80C230 128 120 128 50 92';
    let lash = '';
    // まつ毛：目頭は短く、目尻ほど長く外側へカールさせる
    for (let i = 0; i <= 26; i++) {
      const t = 0.12 + i * 0.032;
      const [x, y] = bez(...up, t);
      const len = 7 + 13 * Math.pow(t, 1.4) + (i % 2) * 2.5;
      const lean = -0.35 + t * 1.25;
      const ex = x + lean * len, ey = y - len * (0.95 - Math.abs(lean) * 0.25);
      lash += `<path d="M${f(x)} ${f(y)}Q${f(x + lean * len * 0.1)} ${f(y - len * 0.7)} ${f(ex)} ${f(ey)}"/>`;
    }
    const wing = svg.dataset.eye === 'wing';
    svg.innerHTML =
      `<defs><clipPath id="${id}"><path d="${upD}${loD.replace('M292 80', 'L292 80')}Z"/></clipPath></defs>` +
      `<g clip-path="url(#${id})"><circle cx="172" cy="84" r="31" class="iris"/><circle cx="172" cy="84" r="12" class="pupil"/></g>` +
      `<path class="eye" d="${loD}"/><g class="lash">${lash}</g>` +
      `<path class="liner" d="${upD}" stroke-width="${wing ? 6 : 4}"/>` +
      (wing ? '<path class="liner-tail" d="M281 70Q302 66 322 57Q306 73 292 81Z"/>' : '');
  });

  // ---- 唇（リップ）のイラスト：data-lip="tint" / "line" ----
  document.querySelectorAll('.ill[data-lip]').forEach(svg => {
    const upper = 'M40 84C78 70 112 44 146 46C158 47 164 54 170 56C176 54 182 47 194 46C228 44 262 70 300 84';
    const mouth = 'C240 92 200 90 170 92C140 90 100 92 40 84';
    const lower = 'M40 84C100 92 140 90 170 92C200 90 240 92 300 84C268 120 220 140 170 140C120 140 72 120 40 84Z';
    const line = svg.dataset.lip === 'line';
    svg.innerHTML =
      `<path class="${line ? 'lip-strong' : 'lip-soft'}" d="${upper}${mouth}Z"/>` +
      `<path class="${line ? 'lip-strong' : 'lip-soft'}" d="${lower}"/>` +
      `<path class="lip-mouth" d="M40 84C100 92 140 90 170 92C200 90 240 92 300 84"/>` +
      (line ? `<path class="lip-edge" d="${upper}"/><path class="lip-edge" d="M300 84C268 120 220 140 170 140C120 140 72 120 40 84"/>` : '') +
      '<path class="lip-shine" d="M120 108Q150 120 182 116"/>';
  });

  // 色素を入れる深さ（左：浅い層、右：深い層）
  if ($('dotsA')) {
    let seed = 3;
    const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    let a = '', b = '';
    for (let i = 0; i < 70; i++) {
      a += `<circle cx="${f(150 + rnd() * 80)}" cy="${f(68 + rnd() * 26)}" r="${f(1.6 + rnd() * 1.6)}" opacity="${(0.55 + rnd() * 0.4).toFixed(2)}"/>`;
      b += `<circle cx="${f(390 + rnd() * 80)}" cy="${f(118 + rnd() * 60)}" r="${f(1.6 + rnd() * 1.6)}" opacity="${(0.55 + rnd() * 0.4).toFixed(2)}"/>`;
    }
    document.getElementById('dotsA').innerHTML = a;
    document.getElementById('dotsB').innerHTML = b;
  }

  // ---- ファーストビューと最後の予約欄が見えていないときだけ、予約ボタンを固定表示 ----
  const fl = document.getElementById('float');
  const seen = new Map();
  if (fl && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => {
      es.forEach(e => seen.set(e.target.id, e.isIntersecting));
      const on = !seen.get('fv') && !seen.get('reserve');
      fl.classList.toggle('on', on);
      fl.setAttribute('aria-hidden', String(!on));
      fl.tabIndex = on ? 0 : -1;
    });
    io.observe(document.getElementById('fv'));
    io.observe(document.getElementById('reserve'));
  }
}
