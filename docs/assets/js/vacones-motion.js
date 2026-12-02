/* Vacones: the motion layer (v4). GSAP + ScrollTrigger + SplitText, smooth scrolling with Lenis.
   Progressive: the page reads complete without it, and under prefers-reduced-motion nothing moves. */
(() => {
  const root = document.documentElement;
  const release = () => root.classList.remove('vm-wait');
  if (!window.gsap || !window.ScrollTrigger) { release(); return; }
  gsap.registerPlugin(ScrollTrigger, window.SplitText);

  const ease = 'power3.out';
  const mm = gsap.matchMedia();

  const start = () => mm.add({ motion: '(prefers-reduced-motion: no-preference)', desk: '(min-width: 1024px)', phone: '(max-width: 639px)' }, (ctx) => {
    const { motion, desk, phone } = ctx.conditions;
    if (!motion) { release(); return; }

    /* smooth scrolling (Butter), driven by GSAP's ticker so ScrollTrigger stays in step */
    if (window.Lenis && !phone) {
      const lenis = new Lenis({ lerp: 0.1 });
      lenis.on('scroll', ScrollTrigger.update);
      const raf = (t) => lenis.raf(t * 1000);
      gsap.ticker.add(raf); gsap.ticker.lagSmoothing(0);
      const onClick = (e) => {
        const a = e.target.closest('a[href^="#"]'); if (!a) return;
        const id = a.getAttribute('href'); if (id.length < 2) return;
        const el = document.querySelector(id); if (!el) return;
        e.preventDefault(); lenis.scrollTo(el, { offset: id === '#top' ? 0 : -8, duration: 1.3 });
        history.replaceState(null, '', id);
      };
      document.addEventListener('click', onClick);
      ctx.add(() => () => { document.removeEventListener('click', onClick); gsap.ticker.remove(raf); lenis.destroy(); });
    }

    /* the nav becomes a floating pill once the hero is left behind (Butter) */
    const nav = document.querySelector('header.nav');
    if (nav) ScrollTrigger.create({ start: 120, end: 'max', toggleClass: { targets: nav, className: 'is-pill' } });

    const bar = document.querySelector('.scroll-progress i');
    if (bar) gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

    /* ---------- the hero: a phone in 3D that runs the app ---------- */
    const hero = document.querySelector('.hero3d');
    if (hero) {
      const body = hero.querySelector('.phone3d__body'), stage = hero.querySelector('.hero3d__stage');
      const chips = hero.querySelectorAll('.chip3d');
      const split = SplitText.create(hero.querySelector('h1'), { type: 'lines', mask: 'lines', linesClass: 'vm-line' });
      const base = { rotateY: -22, rotateX: 8, rotateZ: 2 };
      const intro = gsap.timeline({ defaults: { ease }, onStart: release });
      intro.from(hero.querySelector('.hero3d__pill'), { y: 16, autoAlpha: 0, duration: 0.6 })
        .from(split.lines, { yPercent: 110, duration: 1.1, stagger: 0.1 }, 0.1)
        .from(hero.querySelector('.hero__lead'), { y: 24, autoAlpha: 0, duration: 0.8 }, 0.45)
        .from(hero.querySelectorAll('.hero3d__copy .btn'), { y: 20, autoAlpha: 0, duration: 0.7, stagger: 0.08 }, 0.6)
        .from(hero.querySelectorAll('.hero3d__facts > div'), { y: 20, autoAlpha: 0, duration: 0.7, stagger: 0.08 }, 0.75)
        .fromTo(body, { rotateY: -75, rotateX: 18, rotateZ: -6, y: 160, autoAlpha: 0 }, { ...base, y: 0, autoAlpha: 1, duration: 1.8, ease: 'expo.out' }, 0.1)
        .from(chips, { y: 30, scale: 0.7, autoAlpha: 0, duration: 0.9, stagger: 0.14, ease: 'back.out(1.7)' }, 1.0)
        .from(hero.querySelector('.hero3d__shadow'), { scale: 0.4, autoAlpha: 0, duration: 1.4 }, 0.3);

      /* a slow float that never stops */
      gsap.to(stage.querySelector('.phone3d'), { y: -14, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      chips.forEach((c, i) => gsap.to(c, { yPercent: i % 2 ? 14 : -14, duration: 2.4 + i * 0.4, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.6 }));

      /* the phone turns with the pointer */
      if (desk) {
        const ry = gsap.quickTo(body, 'rotateY', { duration: 1.1, ease: 'power3' }), rx = gsap.quickTo(body, 'rotateX', { duration: 1.1, ease: 'power3' });
        const depth = [...chips].map((c, i) => ({ x: gsap.quickTo(c, 'x', { duration: 1, ease: 'power3' }), y: gsap.quickTo(c, 'y', { duration: 1, ease: 'power3' }), d: [26, 44, 20, 34][i] || 24 }));
        const onMove = (e) => {
          const r = stage.getBoundingClientRect();
          const dx = (e.clientX - (r.left + r.width / 2)) / r.width, dy = (e.clientY - (r.top + r.height / 2)) / r.height;
          ry(base.rotateY + dx * 34); rx(base.rotateX - dy * 18);
          depth.forEach((m) => { m.x(dx * m.d); m.y(dy * m.d); });
        };
        const onLeave = () => { ry(base.rotateY); rx(base.rotateX); depth.forEach((m) => { m.x(0); m.y(0); }); };
        intro.eventCallback('onComplete', () => { hero.addEventListener('pointermove', onMove); hero.addEventListener('pointerleave', onLeave); });
        ctx.add(() => () => { hero.removeEventListener('pointermove', onMove); hero.removeEventListener('pointerleave', onLeave); });
        /* and swings away as the page leaves the hero */
        gsap.to(stage.querySelector('.phone3d'), { yPercent: 18, rotateZ: -6, scale: 0.92, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
        gsap.to(hero.querySelector('.hero3d__copy'), { yPercent: -14, autoAlpha: 0.2, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
      }

      /* the screen runs the app: scan, the rump is found, three shots, the BCS */
      const scr = hero.querySelector('.phone3d__screen');
      const scan = scr.querySelector('.ps-scan'), box = scr.querySelector('.ps-box'), thumbs = scr.querySelectorAll('.ps-thumb img'), sheet = scr.querySelector('.ps-sheet');
      const val = scr.querySelector('.ps-val b'), marker = scr.querySelector('.ps-scale i'), n = { v: 1 };
      const loop = gsap.timeline({ repeat: -1, repeatDelay: 0.4, delay: 1.4, defaults: { ease: 'power2.out' } })
        .set([box, sheet], { autoAlpha: 0 }).set(thumbs, { autoAlpha: 0, scale: 1.4 }).set(scan, { top: '0%', autoAlpha: 0 })
        .to(scan, { autoAlpha: 1, duration: 0.2 })
        .to(scan, { top: '100%', duration: 1.4, ease: 'power1.inOut' }, '<')
        .to(scan, { autoAlpha: 0, duration: 0.2 })
        .fromTo(box, { scale: 1.2, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.5, ease: 'back.out(1.8)' }, '-=0.7')
        .to(thumbs, { autoAlpha: 1, scale: 1, duration: 0.4, stagger: 0.35 }, '+=0.1')
        .fromTo(sheet, { y: 80, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, ease: 'expo.out' }, '+=0.2')
        .fromTo(n, { v: 1 }, { v: 3.25, duration: 1, onUpdate: () => { val.textContent = n.v.toFixed(2); } }, '<')
        .fromTo(marker, { left: '0%' }, { left: '56.25%', duration: 1 }, '<')
        .to({}, { duration: 2.4 });
      ScrollTrigger.create({ trigger: hero, start: 'top top', end: 'bottom top', onToggle: (self) => self.isActive ? loop.play() : loop.pause() });
    } else release();

    /* the facts ticker runs on its own and speeds up with the scroll */
    const track = document.querySelector('.ticker__track');
    if (track) {
      track.innerHTML += track.innerHTML;
      const loop = gsap.to(track, { xPercent: -50, duration: 40, ease: 'none', repeat: -1 });
      ScrollTrigger.create({
        start: 0, end: 'max',
        onUpdate: (self) => {
          const v = Math.abs(self.getVelocity());
          gsap.to(loop, { timeScale: self.direction * (1 + Math.min(v / 350, 7)), duration: 0.2, overwrite: true });
          gsap.to(loop, { timeScale: self.direction, duration: 1.4, delay: 0.25, ease: 'power2.out' });
        }
      });
    }

    /* the problem: one sentence whose words light up as you scroll through it (Opal) */
    const stmt = document.querySelector('.statement__text');
    if (stmt) {
      const s = SplitText.create(stmt, { type: 'words', wordsClass: 'w' });
      gsap.set(s.words, { opacity: 0.14 });
      gsap.to(s.words, {
        opacity: 1, stagger: 0.1, ease: 'none',
        scrollTrigger: { trigger: '.statement-sec', start: phone ? 'top 70%' : 'top top', end: phone ? 'bottom 60%' : '+=110%', pin: !phone, scrub: 0.5 }
      });
    }

    /* the herd as the app sees it: no pin; the frame widens while it passes, then the rumps are boxed once (Halter) */
    const reveal = document.querySelector('.reveal-sec');
    if (reveal) {
      const frame = reveal.querySelector('.reveal__frame'), media = reveal.querySelector('.reveal__media');
      const boxes = reveal.querySelectorAll('.reveal__box'), scan = reveal.querySelector('.reveal__scan'), chip = reveal.querySelector('.reveal__chip');
      gsap.set(boxes, { autoAlpha: 0, scale: 1.25 }); gsap.set(chip, { autoAlpha: 0, y: 24 });
      if (!phone) {
        const side = () => `max(${getComputedStyle(root).getPropertyValue('--gut').trim() || '80px'}, calc((100% - 1280px) / 2))`;
        gsap.fromTo(frame, { clipPath: () => `inset(0 ${side()} 0 ${side()} round 28px)` }, { clipPath: 'inset(0 0px 0 0px round 0px)', ease: 'none', scrollTrigger: { trigger: frame, start: 'top 90%', end: 'top 10%', scrub: 0.5, invalidateOnRefresh: true } });
        gsap.fromTo(media, { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: 0.5 } });
      }
      const show = gsap.timeline({ paused: true })
        .fromTo(scan, { top: '0%', autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15 })
        .to(scan, { top: '100%', duration: 1.1, ease: 'power1.inOut' }, '<')
        .to(scan, { autoAlpha: 0, duration: 0.15 })
        .to(boxes, { autoAlpha: 1, scale: 1, duration: 0.55, stagger: 0.22, ease: 'back.out(1.7)' }, 0.35)
        .to(chip, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'expo.out' }, 1.1);
      ScrollTrigger.create({ trigger: frame, start: phone ? 'top 70%' : 'top 35%', once: true, onEnter: () => show.play() });
    }

    /* every section heading rises line by line as it comes on screen */
    document.querySelectorAll('main section:not(.hero):not(.statement-sec) h2').forEach((h) => {
      const s = SplitText.create(h, { type: 'lines', mask: 'lines', linesClass: 'vm-line' });
      gsap.from(s.lines, { yPercent: 105, duration: 1, stagger: 0.08, ease, scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
      const next = h.parentElement.querySelector(':scope > .t-lead');
      if (next) gsap.from(next, { y: 20, autoAlpha: 0, duration: 0.8, ease, scrollTrigger: { trigger: h, start: 'top 85%', once: true } });
    });

    /* the BCS scale sweeps from thin to full and settles on the herd's usual 3.00, then hands the slider over */
    const range = document.getElementById('bcs-range');
    if (range && window.vcDrawBCS) {
      const o = { v: 2.25 };
      const draw = () => { range.value = o.v; window.vcDrawBCS(o.v); };
      ScrollTrigger.create({
        trigger: '#bcs', start: 'top 55%', once: true,
        onEnter: () => {
          if (range.dataset.touched) return;
          gsap.timeline().to(o, { v: 3.75, duration: 1.8, ease: 'power2.inOut', onUpdate: draw })
            .to(o, { v: 3.0, duration: 1.2, ease: 'power3.out', onUpdate: draw, onComplete: () => { range.value = 3; window.vcDrawBCS(3); } });
        }
      });
      range.addEventListener('input', () => { range.dataset.touched = '1'; }, { once: true });
    }

    /* how it works: no pin; it plays by itself when it comes on screen, and each step can be clicked */
    const pipe = document.getElementById('pipe');
    if (pipe) {
      const steps = [...document.querySelectorAll('#flow li')];
      const fill = document.querySelector('.flow__bar i');
      const dots = pipe.querySelectorAll('.pipe__dots i');
      const out = pipe.querySelector('.pipe__out b');
      const setStep = (k) => steps.forEach((li, i) => { li.classList.toggle('is-on', i === k); li.classList.toggle('is-done', i < k); });
      const counter = { v: 1 };
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut' } });
      tl.addLabel('s0')
        .from(pipe.querySelectorAll('.pipe__shot'), { y: 140, autoAlpha: 0, rotate: (i) => [-10, 2, 12][i], stagger: 0.15, duration: 0.6, ease: 'back.out(1.4)' })
        .to(pipe.querySelectorAll('.pipe__shot'), { x: (i) => [60, 0, -60][i], y: -40, scale: 0.4, autoAlpha: 0, stagger: 0.08, duration: 0.6 }, '+=0.5')
        .from(pipe.querySelector('.pipe__photo'), { autoAlpha: 0, scale: 1.08, duration: 0.6 }, '<0.2')
        .addLabel('s1')
        .fromTo(pipe.querySelector('.pipe__dim'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 })
        .fromTo(pipe.querySelector('.pipe__box'), { clipPath: 'inset(50% 50% 50% 50% round 12px)' }, { clipPath: 'inset(0% 0% 0% 0% round 12px)', duration: 0.7, ease: 'expo.out' }, '<')
        .from(pipe.querySelector('.pipe__box span'), { y: 10, autoAlpha: 0, duration: 0.3 })
        .addLabel('s2', '+=0.6')
        .to(pipe.querySelector('.pipe__photo img'), { scale: 1.55, yPercent: 6, duration: 0.9 }, 's2')
        .to([pipe.querySelector('.pipe__box'), pipe.querySelector('.pipe__dim')], { autoAlpha: 0, duration: 0.4 }, 's2')
        .fromTo(dots, { autoAlpha: 0, scale: 0 }, { autoAlpha: (i) => 0.25 + ((i * 37) % 75) / 100, scale: 1, duration: 0.5, stagger: { each: 0.0012, from: 'random' } }, 's2+=0.4')
        .fromTo(pipe.querySelector('.pipe__tag'), { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.3 }, '<0.2')
        .addLabel('s3', '+=0.6')
        .to(dots, { scale: 0, autoAlpha: 0, duration: 0.5, stagger: { each: 0.0008, from: 'center' } }, 's3')
        .to(pipe.querySelector('.pipe__tag'), { autoAlpha: 0, duration: 0.2 }, 's3')
        .to(pipe.querySelector('.pipe__photo'), { autoAlpha: 0.18, duration: 0.5 }, 's3')
        .fromTo(pipe.querySelector('.pipe__out'), { y: 60, autoAlpha: 0, scale: 0.94 }, { y: 0, autoAlpha: 1, scale: 1, duration: 0.6, ease: 'expo.out' }, 's3+=0.25')
        .fromTo(counter, { v: 1 }, { v: 3.25, duration: 0.7, ease: 'power2.out', onUpdate: () => { out.textContent = counter.v.toFixed(2); } }, '<')
        .from(pipe.querySelector('.pipe__marker'), { left: '0%', duration: 0.7, ease: 'power2.out' }, '<');
      const labels = ['s0', 's1', 's2', 's3'].map((l) => tl.labels[l]);
      tl.eventCallback('onUpdate', () => {
        const t = tl.time(); let k = 0; labels.forEach((v, i) => { if (t >= v - 0.01) k = i; });
        setStep(k); if (fill) fill.style.transform = `scaleY(${tl.progress()})`;
      });
      tl.timeScale(0.85);
      ScrollTrigger.create({ trigger: pipe, start: 'top 65%', once: true, onEnter: () => tl.play(0) });
      const goTo = (i) => { tl.pause(); tl.seek(labels[i]); setStep(i); tl.play(); };
      steps.forEach((li, i) => {
        li.addEventListener('click', () => goTo(i));
        li.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goTo(i); } });
      });
      const replay = document.getElementById('flow-replay');
      if (replay) replay.addEventListener('click', () => tl.play(0));
      setStep(0);
    }

    /* results: every figure rolls like an odometer, the bars grow (Opal) */
    const res = document.getElementById('resultados');
    if (res) {
      const odo = (el) => {
        const txt = el.textContent; el.setAttribute('aria-label', txt.replace(/ /g, ' ').trim()); el.textContent = '';
        const cols = [];
        for (const ch of txt) {
          if (/\d/.test(ch)) {
            const w = document.createElement('span'); w.className = 'odo'; w.setAttribute('aria-hidden', 'true');
            const c = document.createElement('span'); c.className = 'odo__col';
            for (let k = 0; k < 20; k++) { const d = document.createElement('span'); d.textContent = k % 10; c.append(d); }
            w.append(c); el.append(w); cols.push([c, +ch]);
          } else { const t = document.createElement('span'); t.setAttribute('aria-hidden', 'true'); t.textContent = ch; el.append(t); }
        }
        return cols;
      };
      const all = [...res.querySelectorAll('.t-stat')].map(odo);
      all.forEach((cols) => cols.forEach(([c, d]) => gsap.set(c, { yPercent: -((10 + d) / 20) * 100 })));
      ScrollTrigger.create({
        trigger: res.querySelector('.figs'), start: 'top 82%', once: true,
        onEnter: () => {
          all.forEach((cols, i) => cols.forEach(([c, d], j) => gsap.fromTo(c, { yPercent: 0 }, { yPercent: -((10 + d) / 20) * 100, duration: 1.6 + j * 0.25, delay: i * 0.12, ease: 'power4.out' })));
          gsap.from(res.querySelectorAll('.figs > div'), { y: 50, autoAlpha: 0, duration: 1, stagger: 0.12, ease });
        }
      });
      gsap.from(res.querySelector('.res__note'), { y: 16, autoAlpha: 0, duration: 0.8, ease, scrollTrigger: { trigger: res.querySelector('.res__note'), start: 'top 92%', once: true } });
    }

    /* the demo phone rises; the herd window slides in from the side as you scroll (Butter) */
    gsap.from('#demo .device', { y: 100, rotate: 4, autoAlpha: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '#demo', start: 'top 70%', once: true } });
    gsap.from('#demo .steps li', { x: -24, autoAlpha: 0, duration: 0.7, stagger: 0.1, ease, scrollTrigger: { trigger: '#demo .steps', start: 'top 88%', once: true } });
    if (!phone) {
      gsap.fromTo('#hato .app', { xPercent: 28, rotateY: -8, transformPerspective: 1400, autoAlpha: 0.3 }, { xPercent: 0, rotateY: 0, autoAlpha: 1, ease: 'none', scrollTrigger: { trigger: '#hato', start: 'top bottom', end: 'top 15%', scrub: 0.6 } });
    }
    gsap.from('#herd li', { x: -20, autoAlpha: 0, duration: 0.5, stagger: 0.05, ease, scrollTrigger: { trigger: '#hato .app', start: 'top 75%', once: true } });

    gsap.from('#faq .faq__item', { y: 28, autoAlpha: 0, duration: 0.7, stagger: 0.08, ease, scrollTrigger: { trigger: '#faq .faq', start: 'top 82%', once: true } });

    /* the team: each portrait opens from the bottom */
    document.querySelectorAll('#equipo .team').forEach((t) => {
      gsap.fromTo(t.querySelectorAll('figure'), { clipPath: 'inset(100% 0% 0% 0% round 20px)' }, { clipPath: 'inset(0% 0% 0% 0% round 20px)', duration: 1.3, stagger: 0.12, ease: 'expo.inOut', scrollTrigger: { trigger: t, start: 'top 88%', once: true } });
      gsap.from(t.querySelectorAll('figure img'), { scale: 1.3, duration: 1.8, stagger: 0.12, ease: 'expo.out', scrollTrigger: { trigger: t, start: 'top 88%', once: true } });
      gsap.from(t.querySelectorAll('.person-card > :not(figure)'), { y: 16, autoAlpha: 0, duration: 0.6, stagger: 0.04, delay: 0.4, ease, scrollTrigger: { trigger: t, start: 'top 88%', once: true } });
    });

    /* contact: the form card rises, its fields follow */
    const cform = document.getElementById('cform');
    if (cform) {
      gsap.from(cform, { y: 80, autoAlpha: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: cform, start: 'top 85%', once: true } });
      gsap.from(cform.querySelectorAll('.ctopic, .cfield, .cform__send'), { y: 18, autoAlpha: 0, duration: 0.6, stagger: 0.05, delay: 0.25, ease, scrollTrigger: { trigger: cform, start: 'top 85%', once: true } });
      gsap.from('.contact__faces img', { x: -20, autoAlpha: 0, duration: 0.6, stagger: 0.07, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.contact__team', start: 'top 90%', once: true } });
    }

    /* the download: the copy steps in, the QR card rises and is scanned again and again */
    const dl = document.querySelector('.dl-sec');
    if (dl) {
      gsap.from(dl.querySelectorAll('.dl__label, .dl__lead, .dl__btn, .dl__steps li, .dl__ios'), { y: 24, autoAlpha: 0, duration: 0.8, stagger: 0.08, ease, scrollTrigger: { trigger: dl, start: 'top 70%', once: true } });
      const card = dl.querySelector('.dl__qr');
      if (card && !phone) {
        gsap.from(card, { y: 90, rotateY: -35, autoAlpha: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: dl, start: 'top 70%', once: true } });
        const line = card.querySelector('.dl__qr-scan');
        const loop = gsap.timeline({ repeat: -1, repeatDelay: 1.4, paused: true })
          .set(line, { top: 28, autoAlpha: 0 })
          .to(line, { autoAlpha: 1, duration: 0.2 })
          .to(line, { top: () => card.querySelector('.dl__qr-code').offsetHeight + 28, duration: 1.6, ease: 'power1.inOut' }, '<')
          .to(line, { autoAlpha: 0, duration: 0.2 });
        ScrollTrigger.create({ trigger: dl, start: 'top bottom', end: 'bottom top', onToggle: (self) => self.isActive ? loop.play() : loop.pause() });
        if (desk) {
          const ry = gsap.quickTo(card, 'rotateY', { duration: 0.9, ease: 'power3' }), rx = gsap.quickTo(card, 'rotateX', { duration: 0.9, ease: 'power3' });
          const mv = (e) => { const r = dl.getBoundingClientRect(); ry(-10 + ((e.clientX - r.left) / r.width - 0.5) * 24); rx(6 - ((e.clientY - r.top) / r.height - 0.5) * 14); };
          dl.addEventListener('pointermove', mv);
          ctx.add(() => () => dl.removeEventListener('pointermove', mv));
        }
      }
    }

    /* the footer's name rises letter by letter as the page ends */
    const word = document.querySelector('.vfoot__word span');
    if (word) {
      const s = SplitText.create(word, { type: 'chars', mask: 'chars' });
      gsap.from(s.chars, { yPercent: 110, stagger: 0.05, ease: 'power2.out', scrollTrigger: { trigger: '.vfoot__word', start: 'top 98%', end: 'bottom bottom', scrub: 0.6 } });
    }

    if (desk) {
      /* the main buttons pull toward the pointer */
      document.querySelectorAll('[data-magnetic]').forEach((b) => {
        const x = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3' }), y = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3' });
        const mv = (e) => { const r = b.getBoundingClientRect(); x((e.clientX - (r.left + r.width / 2)) * 0.3); y((e.clientY - (r.top + r.height / 2)) * 0.4); };
        const lv = () => { x(0); y(0); };
        b.addEventListener('pointermove', mv); b.addEventListener('pointerleave', lv);
        ctx.add(() => () => { b.removeEventListener('pointermove', mv); b.removeEventListener('pointerleave', lv); });
      });
      /* a light that follows the pointer over cards (Reflect) */
      document.querySelectorAll('#bcs .frame, #resultados .figs > div, .person-card figure, .faq__item, .device').forEach((el) => {
        el.classList.add('spot');
        const mv = (e) => { const r = el.getBoundingClientRect(); el.style.setProperty('--mx', `${e.clientX - r.left}px`); el.style.setProperty('--my', `${e.clientY - r.top}px`); };
        el.addEventListener('pointermove', mv);
        ctx.add(() => () => { el.removeEventListener('pointermove', mv); el.classList.remove('spot'); });
      });
    }

    ScrollTrigger.refresh();
  });

  const go = () => start();
  if (document.fonts && document.fonts.status !== 'loaded') Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]).then(go); else go();
  setTimeout(release, 1800);
})();

/* hooks the page's own scripts call when GSAP is there */
window.vcMotion = {
  flyThumb(img, from) {
    if (!window.gsap || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const a = from.getBoundingClientRect(), b = img.getBoundingClientRect();
    gsap.from(img, { x: a.left + a.width / 2 - (b.left + b.width / 2), y: a.top + a.height / 2 - (b.top + b.height / 2), scale: a.width / b.width, duration: 0.7, ease: 'expo.out' });
  },
  countResult(el, marker) {
    if (!window.gsap || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const small = el.querySelector('small').outerHTML, o = { v: 1 };
    gsap.to(o, { v: 3.25, duration: 1.2, ease: 'power3.out', onUpdate: () => { el.innerHTML = o.v.toFixed(2) + ' ' + small; } });
    if (marker) gsap.from(marker, { left: '0%', duration: 1.2, ease: 'power3.out' });
    gsap.from(el.closest('.res'), { y: 30, autoAlpha: 0, duration: 0.6, ease: 'power3.out' });
  },
  drawLine(path) {
    if (!window.gsap || !path.getTotalLength || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const len = path.getTotalLength(); if (!len) return;
    gsap.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1, ease: 'power2.inOut', onComplete: () => gsap.set(path, { clearProps: 'strokeDasharray,strokeDashoffset' }) });
  }
};
