(function () {
      const html = document.documentElement;
      const themeToggle = document.getElementById('themeToggle');
      const iconSun = document.getElementById('themeIconSun');
      const iconMoon = document.getElementById('themeIconMoon');
      const menuToggle = document.getElementById('menuToggle');
      const navLinks = document.getElementById('navLinks');
      const printBtn = document.getElementById('printBtn');
      const scrollProgress = document.getElementById('scrollProgress');
      const toast = document.getElementById('toast');

      function showToast(msg) {
        toast.textContent = msg;
        toast.classList.add('show');
        clearTimeout(showToast._timer);
        showToast._timer = setTimeout(() => toast.classList.remove('show'), 2400);
      }

      // Wave palette state (initialized before setTheme to avoid TDZ)
      let waveColors = [];
      function drawOceanColors() {
        const isLight = html.getAttribute('data-theme') === 'light';
        waveColors = isLight
          ? ['rgba(15, 118, 110, 0.16)', 'rgba(232, 34, 222, 0.14)', 'rgba(176, 22, 193, 0.12)']
          : ['rgba(45, 212, 191, 0.18)', 'rgba(191, 36, 202, 0.15)', 'rgba(107, 17, 100, 0.18)'];
      }

      // Theme switching
      function setTheme(theme) {
        html.setAttribute('data-theme', theme);
        const isLight = theme === 'light';
        iconSun.style.display = isLight ? 'none' : 'block';
        iconMoon.style.display = isLight ? 'block' : 'none';
        try { localStorage.setItem('ag-portfolio-theme', theme); } catch (_) {}
        drawOceanColors();
      }

      const savedTheme = (() => {
        try { return localStorage.getItem('ag-portfolio-theme'); } catch (_) { return null; }
      })();
      if (savedTheme === 'light' || savedTheme === 'dark') {
        setTheme(savedTheme);
      } else {
        setTheme('dark');
      }

      themeToggle.addEventListener('click', () => {
        setTheme(html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
      });

      // Mobile nav
      menuToggle.addEventListener('click', () => {
        const open = navLinks.classList.toggle('open');
        menuToggle.setAttribute('aria-expanded', String(open));
      });
      navLinks.querySelectorAll('a').forEach(a => {
        a.addEventListener('click', () => {
          navLinks.classList.remove('open');
          menuToggle.setAttribute('aria-expanded', 'false');
        });
      });

      // Print
      printBtn.addEventListener('click', () => window.print());

      // Dynamic year
      document.getElementById('yearNow').textContent = new Date().getFullYear();

      // Scroll progress & active nav link
      const sections = Array.from(document.querySelectorAll('main section[id]'));
      const navItems = Array.from(navLinks.querySelectorAll('a'));

      function onScroll() {
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docH > 0 ? Math.min(100, (window.scrollY / docH) * 100) : 0;
        scrollProgress.style.width = pct + '%';

        const scrollPos = window.scrollY + 140;
        let current = '';
        for (const sec of sections) {
          if (sec.offsetTop <= scrollPos) current = sec.id;
        }
        navItems.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === '#' + current);
        });
      }
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();

      // Typing animation for hero subtitle
      const roles = [
        'Aspiring Software Developer',
        'GenAI & Data Analytics Learner',
        'TY B.Sc. Computer Application Student',
        'Problem Solver & Quick Learner'
      ];
      const typedEl = document.getElementById('typedRole');
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!prefersReduced) {
        let rIdx = 0;
        let cIdx = roles[0].length;
        let deleting = true;

        function tick() {
          const word = roles[rIdx];
          if (deleting) {
            cIdx--;
            typedEl.textContent = word.slice(0, cIdx);
            if (cIdx <= 0) {
              deleting = false;
              rIdx = (rIdx + 1) % roles.length;
              setTimeout(tick, 320);
              return;
            }
            setTimeout(tick, 34);
          } else {
            cIdx++;
            typedEl.textContent = word.slice(0, cIdx);
            if (cIdx >= word.length) {
              deleting = true;
              setTimeout(tick, 1800);
              return;
            }
            setTimeout(tick, 56);
          }
        }
        setTimeout(tick, 1800);
      }

      // Live Ocean Wave Canvas inside Hero visual card
      const canvas = document.getElementById('oceanCanvas');
      const ctx = canvas.getContext('2d');
      let w = 0, h = 0, t = 0;
      drawOceanColors();

      function resizeCanvas() {
        const rect = canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = Math.max(1, rect.width);
        h = Math.max(1, rect.height);
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      resizeCanvas();
      window.addEventListener('resize', resizeCanvas);

      function renderWaves() {
        ctx.clearRect(0, 0, w, h);
        const configs = [
          { amp: 18, freq: 0.011, speed: 0.014, base: 0.62 },
          { amp: 22, freq: 0.0085, speed: -0.011, base: 0.72 },
          { amp: 14, freq: 0.014, speed: 0.018, base: 0.81 }
        ];
        configs.forEach((cfg, idx) => {
          ctx.beginPath();
          ctx.moveTo(0, h);
          for (let x = 0; x <= w; x += 6) {
            const y = h * cfg.base
              + Math.sin(x * cfg.freq + t * cfg.speed * 45) * cfg.amp
              + Math.cos(x * cfg.freq * 0.6 - t * cfg.speed * 30) * (cfg.amp * 0.45);
            ctx.lineTo(x, y);
          }
          ctx.lineTo(w, h);
          ctx.closePath();
          ctx.fillStyle = waveColors[idx];
          ctx.fill();
        });
        t += 0.03;
        if (!prefersReduced) requestAnimationFrame(renderWaves);
      }
      renderWaves();

      // Subtle parallax tilt on hero visual
      const stage = document.getElementById('monogramStage');
      if (!prefersReduced) {
        stage.addEventListener('mousemove', (e) => {
          const r = stage.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          stage.style.transform = `perspective(900px) rotateY(${px * 8}deg) rotateX(${-py * 8}deg)`;
        });
        stage.addEventListener('mouseleave', () => {
          stage.style.transform = 'perspective(900px) rotateY(0deg) rotateX(0deg)';
        });
      }

      // Cursor spotlight effect on cards
      document.querySelectorAll('.spotlight-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
          const r = card.getBoundingClientRect();
          card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
          card.style.setProperty('--my', (e.clientY - r.top) + 'px');
        });
      });

      // Scroll reveal + skill bars + counters + timeline line
      const revealEls = document.querySelectorAll('.reveal');
      const timelineProgress = document.getElementById('timelineProgress');
      const eduTimeline = document.getElementById('eduTimeline');

      function animateCounters(container) {
        container.querySelectorAll('[data-count]').forEach(el => {
          if (el.dataset.counted) return;
          el.dataset.counted = '1';
          const target = Number(el.dataset.count);
          const start = target > 100 ? target - 27 : 0;
          const duration = 1100;
          const t0 = performance.now();
          function step(now) {
            const p = Math.min(1, (now - t0) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = Math.round(start + (target - start) * eased);
            if (p < 1) requestAnimationFrame(step);
          }
          requestAnimationFrame(step);
        });
      }

      function animateBars(container) {
        container.querySelectorAll('.skill-fill').forEach((bar, i) => {
          setTimeout(() => {
            bar.style.width = bar.dataset.level;
          }, i * 35);
        });
      }

      const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('visible');
          if (entry.target.classList.contains('stats-grid')) {
            animateCounters(entry.target);
          }
          if (entry.target.id === 'skillsGrid') {
            animateBars(entry.target);
          }
          if (eduTimeline.contains(entry.target)) {
            timelineProgress.style.height = 'calc(100% - 20px)';
          }
          io.unobserve(entry.target);
        });
      }, { threshold: 0.16 });

      revealEls.forEach(el => io.observe(el));

      // Filter skills
      const filterBtns = document.querySelectorAll('.filter-btn');
      const skillItems = document.querySelectorAll('.skill-item');

      filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          const cat = btn.dataset.filter;
          filterBtns.forEach(b => {
            const active = b === btn;
            b.classList.toggle('active', active);
            b.setAttribute('aria-selected', String(active));
          });
          skillItems.forEach(item => {
            const show = cat === 'all' || item.dataset.category === cat;
            item.classList.toggle('hidden', !show);
            if (show) {
              const fill = item.querySelector('.skill-fill');
              fill.style.width = '0%';
              requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                  fill.style.width = fill.dataset.level;
                });
              });
            }
          });
        });
      });

      // Copy buttons
      document.querySelectorAll('.copy-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          const value = btn.dataset.copy;
          try {
            await navigator.clipboard.writeText(value);
          } catch (_) {
            const temp = document.createElement('textarea');
            temp.value = value;
            document.body.appendChild(temp);
            temp.select();
            document.execCommand('copy');
            temp.remove();
          }
          showToast('Copied: ' + value);
        });
      });

      // Contact form opens mailto client with prefilled fields
      document.getElementById('contactForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('senderName').value.trim();
        const email = document.getElementById('senderEmail').value.trim();
        const subject = document.getElementById('subject').value.trim();
        const msg = document.getElementById('message').value.trim();
        const body = `${msg}\n\n— ${name} (${email})`;
        const href = `mailto:anshikaghogliya@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        showToast('Opening your email app...');
        window.location.href = href;
      });
    })();
