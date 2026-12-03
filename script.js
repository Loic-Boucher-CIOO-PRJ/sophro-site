(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  $('#year').textContent = new Date().getFullYear();

  /* nav */
  var nav = $('#nav'), burger = $('#burger'), menu = $('#menu');
  function onScroll() { nav.classList.toggle('solid', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  burger.addEventListener('click', function () {
    var open = menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });
  $$('#menu a').forEach(function (a) {
    a.addEventListener('click', function () { menu.classList.remove('open'); burger.setAttribute('aria-expanded', false); });
  });

  /* reveal on scroll */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  } else { $$('.reveal').forEach(function (el) { el.classList.add('in'); }); }

  /* ocean waves */
  var cv = $('#ocean'), cx = cv.getContext('2d'), W, H, t = 0;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function size() { var d = window.devicePixelRatio || 1; W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); }
  window.addEventListener('resize', size); size();
  var layers = [
    { c: 'rgba(167,211,201,.16)', a: 26, f: .006, s: .6, y: .62 },
    { c: 'rgba(232,244,243,.14)', a: 34, f: .0045, s: -.45, y: .72 },
    { c: 'rgba(251,247,241,.96)', a: 22, f: .008, s: .35, y: .92 }
  ];
  var bubbles = []; for (var i = 0; i < 18; i++) bubbles.push({ x: Math.random(), y: Math.random(), r: 2 + Math.random() * 5, v: .0004 + Math.random() * .001 });
  function draw() {
    cx.clearRect(0, 0, W, H);
    bubbles.forEach(function (b) {
      b.y -= b.v; if (b.y < -0.05) { b.y = 1.05; b.x = Math.random(); }
      cx.beginPath(); cx.arc(b.x * W + Math.sin(t + b.x * 9) * 8, b.y * H, b.r, 0, 6.283);
      cx.fillStyle = 'rgba(255,255,255,.18)'; cx.fill();
    });
    layers.forEach(function (l) {
      cx.beginPath(); cx.moveTo(0, H);
      for (var x = 0; x <= W; x += 8) {
        cx.lineTo(x, H * l.y + Math.sin(x * l.f + t * l.s) * l.a + Math.sin(x * l.f * 2.3 + t * l.s * 1.4) * l.a * .35);
      }
      cx.lineTo(W, H); cx.closePath(); cx.fillStyle = l.c; cx.fill();
    });
    t += .02;
    if (!reduce) requestAnimationFrame(draw);
  }
  draw();

  /* breathing exercise */
  var bubble = $('#bubble'), txt = $('#bubbleText'), clock = $('#clock');
  var mode = { in: 5, hold: 0, out: 5 }, running = false, timers = [], tick = null, secs = 0;
  $$('.chip').forEach(function (c) {
    c.addEventListener('click', function () {
      $$('.chip').forEach(function (x) { x.classList.remove('active'); });
      c.classList.add('active');
      mode = { in: +c.dataset.in, hold: +c.dataset.hold, out: +c.dataset.out };
      if (running) { stop(); start(); }
    });
  });
  function setPhase(label, dur, scale) {
    txt.textContent = label;
    bubble.style.transitionDuration = dur + 's';
    bubble.style.transform = 'scale(' + scale + ')';
  }
  function cycle() {
    if (!running) return;
    setPhase('Inspirez', mode.in, 1.55);
    var d = mode.in * 1000;
    if (mode.hold) {
      timers.push(setTimeout(function () { if (running) setPhase('Retenez', mode.hold, 1.55); }, d));
      d += mode.hold * 1000;
    }
    timers.push(setTimeout(function () { if (running) setPhase('Expirez', mode.out, 1); }, d));
    d += mode.out * 1000;
    timers.push(setTimeout(cycle, d));
  }
  function start() {
    running = true; secs = 0; clock.textContent = '0:00';
    tick = setInterval(function () { secs++; clock.textContent = Math.floor(secs / 60) + ':' + ('0' + (secs % 60)).slice(-2); }, 1000);
    cycle();
  }
  function stop() {
    running = false; timers.forEach(clearTimeout); timers = []; clearInterval(tick);
    bubble.style.transitionDuration = '1s'; bubble.style.transform = 'scale(1)';
    txt.textContent = secs > 20 ? 'Bravo 🌿' : 'Commencer';
  }
  function toggle() { running ? stop() : start(); }
  bubble.addEventListener('click', toggle);
  bubble.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });

  /* quiz */
  var questions = [
    { q: 'Qu\'est-ce qui vous pèse le plus en ce moment ?', o: [['Un mental qui ne s\'arrête jamais', 'stress'], ['Des nuits trop courtes ou agitées', 'sommeil'], ['Un événement important à venir', 'examens'], ['Un grand changement de vie', 'naissance']] },
    { q: 'Quand tout s\'accélère, votre corps réagit comment ?', o: [['Ventre noué, gorge serrée', 'stress'], ['Fatigue, yeux lourds mais impossible de dormir', 'sommeil'], ['Mains moites, cœur qui bat vite', 'examens'], ['Besoin d\'énergie et de confiance', 'sport']] },
    { q: 'Votre moment idéal pour souffler ?', o: [['Le matin, avant que la journée démarre', 'stress'], ['Le soir, une fois au lit', 'sommeil'], ['Juste avant l\'épreuve', 'examens'], ['Après l\'effort, pour récupérer', 'sport']] },
    { q: 'Votre souhait numéro un ?', o: [['Retrouver du calme', 'stress'], ['Enfin bien dormir', 'sommeil'], ['Être serein(e) le jour J', 'naissance'], ['Gagner en confiance et en focus', 'examens']] }
  ];
  var results = {
    stress: ['🌊', 'Séance « Gestion du stress »', 'Respiration abdominale, relâchement des tensions et ancrage : vos outils anti-tempête.'],
    sommeil: ['🌙', 'Séance « Sommeil réparateur »', 'Un rituel de coucher pour ralentir, lâcher prise et retrouver des nuits douces.'],
    naissance: ['🤰', 'Parcours « Naissance & parentalité »', 'Visualiser, respirer, faire confiance : se préparer sereinement, seul(e) ou à deux.'],
    examens: ['🎯', 'Séance « Confiance & concentration »', 'Gérer le trac, mobiliser sa concentration et visualiser la réussite.'],
    sport: ['🏃', 'Séance « Préparation mentale »', 'Énergie, focus et récupération pour donner le meilleur au bon moment.']
  };
  var qi = 0, score = {}, box = $('#quizBox');
  function renderQ() {
    var q = questions[qi];
    box.innerHTML = '<div class="q-progress"><i style="width:' + (qi / questions.length * 100) + '%"></i></div><h3></h3><div class="opts"></div>';
    $('h3', box).textContent = q.q;
    q.o.forEach(function (o) {
      var b = document.createElement('button'); b.className = 'opt'; b.type = 'button'; b.textContent = o[0];
      b.addEventListener('click', function () { score[o[1]] = (score[o[1]] || 0) + 1; qi++; qi < questions.length ? renderQ() : renderR(); });
      $('.opts', box).appendChild(b);
    });
  }
  function renderR() {
    var best = Object.keys(score).sort(function (a, b) { return score[b] - score[a]; })[0], r = results[best];
    box.innerHTML = '<div class="result"><div class="big">' + r[0] + '</div><p class="eyebrow">Votre séance idéale</p><h3>' + r[1] + '</h3><p>' + r[2] + '</p><a class="btn" href="#rdv" id="quizCta">Réserver cette séance</a><button class="link" type="button" id="again">Refaire le quiz</button></div>';
    $('#quizCta').addEventListener('click', function () {
      var sel = $('#rdvForm select[name=theme]');
      var map = { stress: 'Stress', sommeil: 'Sommeil', naissance: 'Naissance', examens: 'Examens', sport: 'Sport' };
      sel.value = map[best];
    });
    $('#again').addEventListener('click', function () { qi = 0; score = {}; renderQ(); });
  }
  renderQ();

  /* form (démo : ouvre le client mail ; à remplacer par un vrai service) */
  $('#rdvForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target, d = new FormData(f);
    var body = 'Prénom : ' + d.get('nom') + '\nE-mail : ' + d.get('mail') + '\nThème : ' + d.get('theme') + '\nFormat : ' + d.get('format') + '\n\n' + (d.get('msg') || '');
    window.location.href = 'mailto:contact@exemple.fr?subject=' + encodeURIComponent('Demande de séance - ' + d.get('theme')) + '&body=' + encodeURIComponent(body);
    $('#formMsg').textContent = 'Merci ' + d.get('nom') + ' ! Votre demande est prête à partir, à très vite 🌿';
  });
})();
