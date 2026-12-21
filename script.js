(() => {
  'use strict';

  const $ = s => document.querySelector(s);
  const body = document.body;
  const intro = $('#intro'), letter = $('#letter'), ambient = $('#ambient');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width: 700px)').matches;
  const COLORS = ['#FFF9F5', '#E8B8C0', '#ff8fa8', '#ffd59e', '#c9d19f', '#ff6f91'];
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = list => list[Math.random() * list.length | 0];

  /* ---------- Split text for the reveal animations ---------- */
  let letters = 0, words = 0;
  const span = (text, i) => {
    const el = document.createElement('span');
    el.textContent = text;
    if (i !== undefined) el.style.setProperty('--i', i);
    return el;
  };
  document.querySelectorAll('[data-split]').forEach(el => {
    const parts = el.textContent.split(' ');
    el.textContent = '';
    parts.forEach((part, n) => {
      const word = span('');
      word.className = 'word';
      for (const ch of part) word.append(span(ch, letters++));
      el.append(n ? ' ' : '', word);
    });
  });
  document.querySelectorAll('[data-words]').forEach(el => {
    const parts = el.textContent.split(' ');
    el.textContent = '';
    parts.forEach((part, n) => el.append(n ? ' ' : '', span(part, words++)));
  });
  letter.style.setProperty('--end', words);

  /* ---------- Petals, hearts, confetti, sparkles ---------- */
  function spawn(type, x, y, vars, parent = ambient) {
    const el = document.createElement('i');
    el.className = 'p ' + type;
    el.textContent = /heart|love/.test(type) ? '♥' : /spark/.test(type) ? '✦' : '';
    el.style.left = x;
    el.style.top = y;
    for (const key in vars) el.style.setProperty('--' + key, vars[key]);
    el.addEventListener('animationend', () => el.remove());
    parent.append(el);
  }

  function drift(type, quick) {
    const rises = type === 'heart' || type === 'glowdot';
    spawn(type, rand(0, 95) + '%', rises ? '100%' : '-30px', {
      s: rand(10, 20) + 'px',
      t: (quick ? rand(1.6, 2.8) : rand(7, 12)) + 's',
      dx: rand(-90, 90) + 'px',
      r: rand(-360, 360) + 'deg',
      c: pick(COLORS)
    });
  }

  function pop(type, x, y, count) {
    if (calm) return;
    for (let i = 0; i < count; i++) {
      spawn('pop ' + type, x + 'px', y + 'px', {
        s: rand(12, 22) + 'px', dx: rand(-45, 45) + 'px', dy: rand(-70, -10) + 'px'
      }, body);
    }
  }
  addEventListener('pointerup', e => pop('love', e.clientX, e.clientY, 3));

  document.querySelectorAll('button').forEach(button => {
    let last = 0;
    const sparkle = () => {
      if (Date.now() - last < 500) return;
      last = Date.now();
      const box = button.getBoundingClientRect();
      for (let i = 0; i < 7; i++) pop('spark', rand(box.left, box.right), rand(box.top, box.bottom), 1);
    };
    ['pointerenter', 'focus', 'click'].forEach(type => button.addEventListener(type, sparkle));
  });

  /* ---------- Fireworks (the loop sleeps when the sky is empty) ---------- */
  const canvas = $('#fx'), ctx = canvas.getContext('2d');
  let W, H, rockets = [], sparks = [], timers = [], raf = 0, then = 0;

  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight;
    canvas.width = W * ratio; canvas.height = H * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  addEventListener('resize', resize);
  resize();

  function dot(x, y, radius, color, alpha) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function launch(heart) {
    rockets.push({ x: rand(.15, .85) * W, y: H, top: rand(.12, .42) * H, color: pick(COLORS), heart });
    if (!raf) { then = performance.now(); raf = requestAnimationFrame(frame); }
  }

  function burst({ x, y, color, heart }) {
    if (sparks.length > 450) return;
    const count = small ? 48 : 80;
    for (let i = 0; i < count; i++) {
      const a = i / count * Math.PI * 2;
      const speed = rand(1.5, 6);
      const vx = heart ? 16 * Math.sin(a) ** 3 * .25 : Math.cos(a) * speed;
      const vy = heart
        ? -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * .25
        : Math.sin(a) * speed;
      sparks.push({ x, y, vx, vy, gravity: heart ? .012 : .045, life: 1, fade: rand(.01, .018), color });
    }
  }

  function frame(now) {
    const step = Math.max(0, Math.min((now - then) / 16.7, 3));
    then = now;
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0,0,0,.22)';
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';

    rockets = rockets.filter(r => {
      r.y -= H / 60 * step;
      dot(r.x, r.y, 2.5, r.color, 1);
      if (r.y > r.top) return true;
      burst(r);
      return false;
    });
    const drag = .96 ** step;
    sparks = sparks.filter(p => {
      p.vx *= drag;
      p.vy = p.vy * drag + p.gravity * step;
      p.x += p.vx * step;
      p.y += p.vy * step;
      p.life -= p.fade * step;
      if (p.life <= 0) return false;
      dot(p.x, p.y, 2.3, p.color, p.life);
      return true;
    });

    if (rockets.length || sparks.length) raf = requestAnimationFrame(frame);
    else { raf = 0; ctx.clearRect(0, 0, W, H); }
  }

  function stopFireworks() {
    timers.forEach(clearTimeout);
    timers = []; rockets = []; sparks = [];
    ctx.clearRect(0, 0, W, H);
  }

  // Reduced motion: still starbursts instead of moving ones
  function stillFireworks() {
    ctx.globalCompositeOperation = 'source-over';
    [[.18, .2], [.82, .17], [.5, .84], [.14, .76], [.86, .72]].forEach(([fx, fy], n) => {
      for (let i = 0; i < 20; i++) {
        const a = i / 20 * Math.PI * 2;
        [22, 36, 50].forEach(d => dot(fx * W + Math.cos(a) * d, fy * H + Math.sin(a) * d, 2, COLORS[n], d / 50));
      }
    });
  }

  function show(count) {
    stopFireworks();
    if (calm) return stillFireworks();
    for (let i = 0; i < count; i++) timers.push(setTimeout(launch, i * 420, i % 4 === 2));
  }

  /* ---------- Screens ---------- */
  let idle = 0, partyTimer = 0;

  $('#open').addEventListener('click', () => {
    if (body.classList.contains('leaving')) return;
    clearInterval(idle);
    timers.forEach(clearTimeout);
    body.classList.add('leaving');
    if (!calm) for (let i = 0; i < 30; i++) setTimeout(drift, i * 25, i % 2 ? 'petal' : 'heart', true);

    setTimeout(() => {
      stopFireworks();
      intro.hidden = true;
      letter.hidden = false;
      body.classList.remove('leaving');
      body.classList.add('reading');
      scrollTo(0, 0);
      letter.classList.add('open');
      $('h2').focus({ preventScroll: true });
    }, calm ? 0 : 900);
  });

  function endParty() {
    if (!body.classList.contains('party')) return;
    clearTimeout(partyTimer);
    body.classList.remove('party');
    stopFireworks();
  }
  $('#replay').addEventListener('click', () => {
    clearTimeout(partyTimer);
    body.classList.add('party');
    show(12);
    partyTimer = setTimeout(endParty, 7500);
  });
  $('#veil').addEventListener('click', endParty);
  addEventListener('keydown', e => { if (e.key === 'Escape') endParty(); });

  /* ---------- Music box (made in the browser, off by default) ---------- */
  // "Happy Birthday to You" melody as [frequency, beats]
  const TUNE = [
    [392, .75], [392, .25], [440, 1], [392, 1], [523, 1], [494, 2],
    [392, .75], [392, .25], [440, 1], [392, 1], [587, 1], [523, 2],
    [392, .75], [392, .25], [784, 1], [659, 1], [523, 1], [494, 1], [440, 2],
    [698, .75], [698, .25], [659, 1], [523, 1], [587, 1], [523, 3]
  ];
  let audio = null, loop = 0;

  function playTune() {
    let at = audio.currentTime + .1;
    TUNE.forEach(([freq, beats]) => {
      [[freq, .14], [freq * 2, .04]].forEach(([f, volume]) => {
        const osc = audio.createOscillator(), gain = audio.createGain();
        osc.frequency.value = f;
        gain.gain.setValueAtTime(0, at);
        gain.gain.linearRampToValueAtTime(volume, at + .01);
        gain.gain.exponentialRampToValueAtTime(.001, at + 1.4);
        osc.connect(gain).connect(audio.destination);
        osc.start(at);
        osc.stop(at + 1.4);
      });
      at += beats * .5;
    });
    loop = setTimeout(playTune, (at - audio.currentTime + 1.5) * 1000);
  }

  $('#music').addEventListener('click', e => {
    if (audio) {
      clearTimeout(loop);
      audio.close();
      audio = null;
    } else {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      audio = new Audio();
      audio.resume();
      playTune();
    }
    e.currentTarget.setAttribute('aria-pressed', String(!!audio));
    e.currentTarget.textContent = audio ? '♫ Music on' : '♫ Music off';
  });

  /* ---------- Start the party ---------- */
  show(8);
  if (!calm) {
    idle = setInterval(() => { if (!document.hidden) launch(Math.random() < .3); }, 2200);
    for (let i = 0; i < 14; i++) setTimeout(drift, i * 150, 'confetti');
    setInterval(() => {
      if (document.hidden || ambient.childElementCount >= (small ? 16 : 28)) return;
      drift(intro.hidden ? pick(['petal', 'petal', 'heart']) : pick(['petal', 'heart', 'confetti', 'glowdot']));
    }, 450);
  }
})();
