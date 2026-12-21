/* Gift box, butterflies and bows. Load after script.js */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const body = document.body;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.random() * a.length | 0];

  const BOW = '<path d="M-4 0C-20-28-54-30-50-6C-50 16-22 14-4 0ZM4 0C20-28 54-30 50-6C50 16 22 14 4 0Z" fill="#ff6f9f"/><path d="M-6 5L-30 38L-18 35L-12 45L2 7ZM6 5L30 38L18 35L12 45L-2 7Z" fill="#e0457b"/><path d="M-14-5Q-30-20-42-10M14-5Q30-20 42-10" fill="none" stroke="#ffd1e0" stroke-width="3" stroke-linecap="round"/><rect x="-9" y="-10" width="18" height="19" rx="8" fill="#d6336c"/>';
  const bow = c => `<svg class="${c}" viewBox="-55 -32 110 80" aria-hidden="true">${BOW}</svg>`;
  const butterfly = c => `<svg class="${c}" viewBox="-26 -20 52 40" aria-hidden="true"><g><path d="M0 0C-8-24-30-18-20-3C-28 10-8 22 0 2C8 22 28 10 20-3C30-18 8-24 0 0Z" fill="#ff94bb" stroke="#d6336c"/><path d="M0-7V11M0-7L-6-16M0-7L6-16" stroke="#a3305f" stroke-width="1.5" fill="none"/></g></svg>`;

  /* Gift box */
  $('#intro h1').insertAdjacentHTML('beforebegin', `<div class="gift" aria-hidden="true"><svg viewBox="0 0 200 180">
    <defs><radialGradient id="giftGlow"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
    <ellipse class="glow" cx="100" cy="80" rx="100" ry="55" fill="url(#giftGlow)"/>
    <rect x="38" y="84" width="124" height="90" rx="9" fill="#ffb3cd"/>
    <path d="M58 104h.1M140 112h.1M62 150h.1M134 156h.1M52 128h.1M150 138h.1M76 126h.1M122 136h.1" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
    <rect x="89" y="84" width="22" height="90" fill="#e0457b"/>
    <g class="lid">
      <rect x="30" y="62" width="140" height="28" rx="8" fill="#ff94bb"/>
      <rect x="89" y="62" width="22" height="28" fill="#d6336c"/>
      <g transform="translate(100 50)"><g class="wig">${BOW}</g></g>
    </g>
    <g class="tw" font-size="18"><text x="22" y="48">✦</text><text x="164" y="40">✦</text><text x="176" y="120">✦</text><text x="8" y="130">✦</text></g>
  </svg></div><p class="tease">A LITTLE SURPRISE FOR YOU...</p>`);
  $('#intro').insertAdjacentHTML('beforeend', bow('deco') + butterfly('bfly b3') + butterfly('bfly b4'));

  /* Wording */
  const heart = [...document.querySelectorAll('.name .word span')].pop();
  if (heart) heart.textContent = '🎀';
  $('#open').textContent = 'Open your surprise ♡';
  $('#replay').textContent = '🎀 Replay the celebration';
  $('meta[name="theme-color"]').content = '#ffd1e1';

  /* Letter decorations */
  $('.paper').insertAdjacentHTML('beforeend', bow('topbow') + butterfly('bfly b1') + butterfly('bfly b2') +
    '<svg class="corner bl" viewBox="-46 -46 150 150" aria-hidden="true"><use href="#cluster"/></svg>');
  $('.paper .divider').textContent = '♡ ❀ ♡';
  $('.message').insertAdjacentHTML('beforeend', '<p class="divider" aria-hidden="true">♡ ✿ ♡</p>');

  /* Pink and rose-gold fireworks */
  const colors = { '#fff9f5': '#ff4f8b', '#e8b8c0': '#c57b86', '#ff8fa8': '#ff6fa0', '#ffd59e': '#e8a25c', '#c9d19f': '#d6336c', '#ff6f91': '#f0307a' };
  const ctx = $('#fx').getContext('2d');
  const remap = (key, change) => {
    const d = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, key);
    Object.defineProperty(ctx, key, { get: () => d.get.call(ctx), set: v => d.set.call(ctx, change(v)) });
  };
  remap('fillStyle', v => colors[String(v).toLowerCase()] || v);
  remap('globalCompositeOperation', v => v === 'lighter' ? 'source-over' : v);

  /* Particles */
  const icons = { heart: '♥', flower: '✿', spark: '✦' };
  function piece(type, x, y, vars, parent = body) {
    const el = document.createElement('i');
    const kind = type.split(' ')[0];
    el.className = 'p ' + type;
    if (kind === 'fly') el.innerHTML = butterfly('');
    else el.textContent = icons[kind] || '';
    el.style.left = x;
    el.style.top = y;
    for (const key in vars) el.style.setProperty('--' + key, vars[key]);
    el.addEventListener('animationend', e => { if (e.target === el) el.remove(); });
    parent.append(el);
  }

  function burst(x, y, count, types = ['heart', 'flower', 'petal', 'confetti', 'fly', 'spark'], reach = Math.min(innerWidth, 500) * .55) {
    if (calm) return;
    for (let i = 0; i < count; i++) {
      const a = rand(0, Math.PI * 2), d = rand(.35, 1) * reach;
      piece(pick(types) + ' burst', x + 'px', y + 'px', {
        s: rand(12, 22) + 'px', dx: Math.cos(a) * d + 'px', dy: Math.sin(a) * d - reach * .3 + 'px',
        r: rand(-200, 200) + 'deg', t: rand(1.3, 2.4) + 's'
      });
    }
  }

  /* Choreography: glowing dust, gift, then the burst */
  const openBox = () => {
    body.classList.add('opened');
    const box = $('.gift').getBoundingClientRect();
    if (box.width) burst(box.left + box.width / 2, box.top + box.height / 2, 38);
  };
  if (calm) openBox();
  else {
    for (let i = 0; i < 14; i++) piece('glowdot', rand(2, 96) + '%', '100%', { t: rand(3, 6) + 's', dx: rand(-30, 30) + 'px' }, $('#ambient'));
    setTimeout(openBox, 2750);
    setInterval(() => {
      const sky = $('#ambient');
      if (document.hidden || !body.classList.contains('opened') || sky.childElementCount > 18) return;
      const flying = Math.random() < .4;
      piece(flying ? 'fly rise' : 'flower drop', rand(0, 92) + '%', flying ? '100%' : '-30px',
        { s: rand(12, 20) + 'px', t: rand(8, 13) + 's', dx: rand(-90, 90) + 'px', r: rand(-300, 300) + 'deg' }, sky);
    }, 1300);
  }

  $('#open').addEventListener('click', () => {
    if (calm || body.classList.contains('wiping')) return;
    body.classList.add('wiping');
    burst(innerWidth / 2, innerHeight * .6, 30, ['heart', 'petal']);
    setTimeout(() => body.classList.remove('wiping'), 1900);
  });
  $('#replay').addEventListener('click', () => burst(innerWidth / 2, innerHeight / 2, 36));
  addEventListener('pointerup', e => burst(e.clientX, e.clientY, 4, ['spark'], 45));
})();
