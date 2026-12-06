(function () {
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Intro dismissal
  var intro = document.getElementById('intro-overlay');
  if (intro) {
    if (reduceMotion) {
      intro.remove();
    } else {
      window.setTimeout(function () {
        intro.classList.add('is-hidden');
        window.setTimeout(function () {
          intro.remove();
        }, 450);
      }, 1150);
    }
  }

  // 2. Dark / Light theme toggle
  var root = document.documentElement;
  var heroToggle = document.getElementById('theme-toggle-hero');
  var heroLabel = document.getElementById('theme-label-hero');
  var fabToggle = document.getElementById('theme-toggle-fab');

  function syncThemeLabel() {
    var dark = root.classList.contains('dark');
    if (heroLabel) heroLabel.textContent = dark ? 'Light Mode' : 'Dark Mode';
  }

  function toggleTheme() {
    var nextDark = !root.classList.contains('dark');
    function applyTheme() {
      root.classList.toggle('dark', nextDark);
      try {
        localStorage.setItem('theme', nextDark ? 'dark' : 'light');
      } catch (e) {}
      syncThemeLabel();
    }

    if (reduceMotion) {
      applyTheme();
      return;
    }

    if (typeof document.startViewTransition === 'function') {
      root.classList.add('theme-switching');
      var vt = document.startViewTransition(applyTheme);
      vt.finished.finally(function () {
        root.classList.remove('theme-switching');
      });
      return;
    }

    root.classList.add('theme-transition');
    applyTheme();
    window.setTimeout(function () {
      root.classList.remove('theme-transition');
    }, 460);
  }

  if (heroToggle) heroToggle.addEventListener('click', toggleTheme);
  if (fabToggle) fabToggle.addEventListener('click', toggleTheme);
  syncThemeLabel();

  // 3. Typing animation
  var roles = [
    'AI / ML Developer',
    'Co-founder & Technical Head, 12codes',
    'Deep Learning & TinyML Engineer',
    'IEEE Xplore Published Researcher',
  ];
  var typedEl = document.getElementById('typed-role');
  if (typedEl) {
    if (reduceMotion) {
      typedEl.textContent = roles[0];
    } else {
      var rIdx = 0;
      var cIdx = 0;
      var deleting = false;
      function typeStep() {
        var current = roles[rIdx];
        typedEl.textContent = current.slice(0, cIdx);
        var wait = deleting ? 28 : 58;
        if (!deleting && cIdx === current.length) {
          deleting = true;
          wait = 1800;
        } else if (deleting && cIdx === 0) {
          deleting = false;
          rIdx = (rIdx + 1) % roles.length;
          wait = 320;
        } else {
          cIdx += deleting ? -1 : 1;
        }
        window.setTimeout(typeStep, wait);
      }
      typeStep();
    }
  }

  // 4. Scroll progress bar & timeline progress
  var scrollBar = document.getElementById('scroll-progress-bar');
  var tlWrapper = document.getElementById('timeline-wrapper');
  var tlProgress = document.getElementById('timeline-progress');
  var ticking = false;

  function onScrollFrame() {
    ticking = false;
    var doc = document.documentElement;
    var maxScroll = doc.scrollHeight - window.innerHeight;
    var ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    if (scrollBar) scrollBar.style.transform = 'scaleX(' + ratio + ')';

    if (tlWrapper && tlProgress && !reduceMotion) {
      var rect = tlWrapper.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (window.innerHeight * 0.65 - rect.top) / rect.height));
      tlProgress.style.transform = 'scaleY(' + p + ')';
    }
  }

  window.addEventListener(
    'scroll',
    function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(onScrollFrame);
      }
    },
    { passive: true }
  );
  onScrollFrame();

  // 5. IntersectionObserver reveal & count-up metrics
  var revealNodes = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealNodes.forEach(function (el) {
      el.classList.add('is-visible');
    });
  } else {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealNodes.forEach(function (el) {
      io.observe(el);
    });
  }

  document.querySelectorAll('[data-count]').forEach(function (el) {
    var target = parseFloat(el.getAttribute('data-count') || '0');
    var dec = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var prefix = el.getAttribute('data-prefix') || '';
    var suffix = el.getAttribute('data-suffix') || '';

    if (reduceMotion || !('IntersectionObserver' in window)) {
      el.textContent = prefix + target.toFixed(dec) + suffix;
      return;
    }

    var co = new IntersectionObserver(
      function (entries) {
        if (!entries[0].isIntersecting) return;
        co.unobserve(el);
        var start = performance.now();
        function step(now) {
          var t = Math.min(1, (now - start) / 1300);
          var eased = 1 - Math.pow(1 - t, 3);
          el.textContent = prefix + (target * eased).toFixed(dec) + suffix;
          if (t < 1) window.requestAnimationFrame(step);
          else el.textContent = prefix + target.toFixed(dec) + suffix;
        }
        window.requestAnimationFrame(step);
      },
      { threshold: 0.25 }
    );
    co.observe(el);
  });

  // 6. 3D card tilt & desktop cursor glow
  if (!reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    var glow = document.getElementById('cursor-glow');
    window.addEventListener(
      'pointermove',
      function (e) {
        if (!glow) return;
        var dark = root.classList.contains('dark');
        glow.style.background = dark
          ? 'radial-gradient(420px circle at ' + e.clientX + 'px ' + e.clientY + 'px, rgba(212,175,55,0.085), transparent 70%)'
          : 'radial-gradient(380px circle at ' + e.clientX + 'px ' + e.clientY + 'px, rgba(158,120,14,0.08), transparent 68%)';
      },
      { passive: true }
    );

    document.querySelectorAll('.tilt-card').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        var r = card.getBoundingClientRect();
        var dx = (e.clientX - r.left) / r.width - 0.5;
        var dy = (e.clientY - r.top) / r.height - 0.5;
        var ry = dx * 7;
        var rx = -dy * 7;
        var isProject = card.classList.contains('project-card');
        var mx = isProject ? dx * 14 : 0;
        var my = isProject ? dy * 12 - 3 : -3;
        card.style.transform =
          'perspective(1000px) translate3d(' +
          mx.toFixed(2) +
          'px, ' +
          my.toFixed(2) +
          'px, 0) rotateX(' +
          rx.toFixed(2) +
          'deg) rotateY(' +
          ry.toFixed(2) +
          'deg)';
      });
      card.addEventListener('pointerleave', function () {
        card.style.transform = '';
      });
    });
  }

  // 7. Project & skill filters
  var projectsGridEl = document.querySelector('.projects-grid');
  var skillsGridEl = document.querySelector('.skills-grid');
  var activeCategoryFilter = 'all';
  var activeTechFilter = null;
  var activeTechBar = document.getElementById('active-tech-bar');
  var activeTechLabel = document.getElementById('active-tech-label');
  var clearTechBtn = document.getElementById('clear-tech-filter');

  function applyProjectFilters() {
    var visibleCount = 0;
    document.querySelectorAll('.project-card').forEach(function (card) {
      var catMatch =
        activeCategoryFilter === 'all' ||
        card.getAttribute('data-category') === activeCategoryFilter;
      var techMatch = true;
      if (activeTechFilter) {
        var data = JSON.parse(card.getAttribute('data-project-json') || '{}');
        var stack = Array.isArray(data.techStack) ? data.techStack : [];
        techMatch = stack.some(function (t) {
          return String(t).toLowerCase() === activeTechFilter.toLowerCase();
        });
      }
      var hide = !(catMatch && techMatch);
      card.hidden = hide;
      if (!hide) visibleCount += 1;
    });
    if (projectsGridEl) projectsGridEl.classList.toggle('is-single', visibleCount === 1);

    document.querySelectorAll('.tech-pill[data-tech-filter]').forEach(function (pill) {
      var val = pill.getAttribute('data-tech-filter') || '';
      var isSelected = Boolean(
        activeTechFilter && val.toLowerCase() === activeTechFilter.toLowerCase()
      );
      pill.classList.toggle('active', isSelected);
      pill.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
    });

    if (activeTechBar) {
      activeTechBar.hidden = !activeTechFilter;
      if (activeTechLabel && activeTechFilter) {
        activeTechLabel.textContent = activeTechFilter;
      }
    }
  }

  document.querySelectorAll('[data-project-filter]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('[data-project-filter]').forEach(function (b) {
        b.classList.toggle('active', b === btn);
      });
      activeCategoryFilter = btn.getAttribute('data-project-filter') || 'all';
      applyProjectFilters();
    });
  });

  document.querySelectorAll('.tech-pill[data-tech-filter]').forEach(function (pill) {
    pill.addEventListener('click', function (e) {
      e.stopPropagation();
      var val = pill.getAttribute('data-tech-filter') || '';
      if (activeTechFilter && activeTechFilter.toLowerCase() === val.toLowerCase()) {
        activeTechFilter = null;
      } else {
        activeTechFilter = val;
      }
      applyProjectFilters();
    });
  });

  if (clearTechBtn) {
    clearTechBtn.addEventListener('click', function () {
      activeTechFilter = null;
      applyProjectFilters();
    });
  }

  var activeSkillView = 'heads';
  var skillContainer = document.getElementById('loaded-skills-container');

  function applySkillView(nextView) {
    activeSkillView = nextView;
    document.querySelectorAll('[data-skill-filter]').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-skill-filter') === activeSkillView);
    });
    document.querySelectorAll('[data-skill-head]').forEach(function (head) {
      var id = head.getAttribute('data-skill-head');
      var active = activeSkillView === id || activeSkillView === 'all';
      head.classList.toggle('glass-gold', active);
      head.classList.toggle('glass', !active);
      head.setAttribute('aria-expanded', active ? 'true' : 'false');
    });
    if (skillContainer) {
      skillContainer.hidden = activeSkillView === 'heads';
      document.querySelectorAll('[data-skill-panel]').forEach(function (panel) {
        var pid = panel.getAttribute('data-skill-panel');
        panel.hidden = activeSkillView !== 'all' && activeSkillView !== pid;
      });
    }
  }

  document.querySelectorAll('[data-skill-filter]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      applySkillView(btn.getAttribute('data-skill-filter') || 'heads');
    });
  });

  document.querySelectorAll('[data-skill-head]').forEach(function (head) {
    head.addEventListener('click', function () {
      var id = head.getAttribute('data-skill-head');
      applySkillView(activeSkillView === id ? 'heads' : id);
    });
  });

  // 8. Modal viewer for Projects & Certificates (safe DOM creation, no innerHTML)
  var modal = document.getElementById('detail-modal');
  var modalBody = document.getElementById('modal-body');
  var modalClose = document.getElementById('modal-close');

  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = '';
  }

  function makeEl(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  }

  document.querySelectorAll('.stop-prop').forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.stopPropagation();
    });
  });

  document.querySelectorAll('.project-card').forEach(function (card) {
    card.addEventListener('click', function () {
      if (!modal || !modalBody) return;
      var data = JSON.parse(card.getAttribute('data-project-json') || '{}');
      modalBody.replaceChildren();
      modalBody.appendChild(
        makeEl('p', 'eyebrow', data.categoryLabel + (data.readingTime ? ' · ' + data.readingTime : ''))
      );
      modalBody.appendChild(makeEl('h3', 'research-title', data.title));
      modalBody.appendChild(makeEl('p', 'card-subtitle', data.subtitle));
      modalBody.appendChild(makeEl('p', 'body-copy', 'Problem: ' + data.problem));
      modalBody.appendChild(makeEl('p', 'body-copy', 'Approach: ' + data.approach));
      modalBody.appendChild(makeEl('p', 'body-copy', 'Outcome: ' + data.outcome));
      modalBody.appendChild(makeEl('p', 'tech-meta', (data.techStack || []).join(' · ')));
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
    });
  });

  document.querySelectorAll('.cert-card').forEach(function (card) {
    card.addEventListener('click', function () {
      if (!modal || !modalBody) return;
      var cert = JSON.parse(card.getAttribute('data-cert-json') || '{}');
      var fileUrl = card.getAttribute('data-cert-url') || '';
      modalBody.replaceChildren();
      modalBody.appendChild(makeEl('p', 'eyebrow', cert.category + ' · ' + cert.date));
      modalBody.appendChild(makeEl('h3', 'research-title', cert.title));
      modalBody.appendChild(makeEl('p', 'card-subtitle', cert.issuer));

      if (cert.fileType === 'image') {
        var img = document.createElement('img');
        img.src = fileUrl;
        img.alt = cert.title;
        img.style.width = '100%';
        img.style.maxHeight = '55vh';
        img.style.objectFit = 'contain';
        img.style.borderRadius = '10px';
        modalBody.appendChild(img);
      } else {
        var frame = document.createElement('iframe');
        frame.src = fileUrl + '#toolbar=0';
        frame.title = cert.title;
        frame.style.width = '100%';
        frame.style.height = '55vh';
        frame.style.border = '0';
        frame.style.borderRadius = '10px';
        modalBody.appendChild(frame);
      }

      modalBody.appendChild(makeEl('p', 'body-copy', cert.description));
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
    });
  });

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeModal();
    });
  }
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeModal();
  });

  // 9. Copy email & Flask contact form submission
  var copyBtn = document.getElementById('copy-email-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      navigator.clipboard.writeText('aadithyan758@gmail.com').then(function () {
        copyBtn.textContent = 'Copied';
        window.setTimeout(function () {
          copyBtn.textContent = 'Copy email';
        }, 1800);
      });
    });
  }

  var form = document.getElementById('contact-form');
  var feedback = document.getElementById('form-feedback');
  if (form && feedback) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var payload = {
        name: document.getElementById('c-name').value,
        email: document.getElementById('c-email').value,
        subject: document.getElementById('c-subject').value,
        message: document.getElementById('c-message').value,
      };
      fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
        .then(function (res) {
          return res.json().then(function (body) {
            return { ok: res.ok, body: body };
          });
        })
        .then(function (result) {
          feedback.textContent = result.ok ? 'Inquiry sent successfully.' : result.body.error;
          if (result.ok) form.reset();
        })
        .catch(function () {
          feedback.textContent = 'Unable to send right now. Please email aadithyan758@gmail.com.';
        });
    });
  }

  // 10. Neural network particle canvas with synaptic pulses
  var canvas = document.getElementById('particle-canvas');
  if (canvas) {
    var ctx = canvas.getContext('2d');
    var parent = canvas.parentElement;
    var W = 0;
    var H = 0;
    var pts = [];
    var pulses = [];
    var tick = 0;

    function spawnPulse(originIdx) {
      if (pts.length < 2 || pulses.length >= 22) return;
      var from = typeof originIdx === 'number' ? originIdx : Math.floor(Math.random() * pts.length);
      var p = pts[from];
      if (!p) return;
      for (var j = 0; j < pts.length; j++) {
        if (j === from) continue;
        var d = Math.hypot(pts[j].x - p.x, pts[j].y - p.y);
        if (d < 155 && Math.random() > 0.35) {
          p.act = 1;
          pulses.push({ from: from, to: j, t: 0, speed: 0.02 + Math.random() * 0.015 });
          break;
        }
      }
    }

    function resizeCanvas() {
      var r = parent.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width;
      H = r.height;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.min(64, Math.max(22, Math.floor((W * H) / 17000)));
      pts = [];
      for (var i = 0; i < count; i++) {
        pts.push({
          x: Math.random() * W,
          y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.35,
          vy: (Math.random() - 0.5) * 0.35,
          act: i % 6 === 0 ? 0.6 : 0,
        });
      }
      pulses = [];
      for (var k = 0; k < 6; k++) spawnPulse();
    }

    function drawParticles() {
      ctx.clearRect(0, 0, W, H);
      tick += 1;
      var dark = root.classList.contains('dark');
      var strokeRgb = dark ? '212, 175, 55' : '158, 120, 14';
      if (!reduceMotion && tick % 18 === 0) spawnPulse();

      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        if (!reduceMotion) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > W) p.vx *= -1;
          if (p.y < 0 || p.y > H) p.vy *= -1;
          p.act = Math.max(0, p.act - 0.018);
        }
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j];
          var d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 140) {
            var boost = Math.max(p.act, q.act) * 0.16;
            ctx.strokeStyle = 'rgba(' + strokeRgb + ',' + Math.min(0.58, (1 - d / 140) * 0.22 + boost).toFixed(3) + ')';
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }
        if (p.act > 0.08) {
          ctx.strokeStyle = 'rgba(' + strokeRgb + ',' + (p.act * 0.45).toFixed(3) + ')';
          ctx.beginPath();
          ctx.arc(p.x, p.y, (1 - p.act) * 12 + 4, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = dark ? '#E7C86E' : '#9E780E';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.8 + p.act * 1.2, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reduceMotion) {
        var nextPulses = [];
        for (var m = 0; m < pulses.length; m++) {
          var s = pulses[m];
          var a = pts[s.from];
          var b = pts[s.to];
          if (!a || !b) continue;
          s.t += s.speed;
          if (s.t >= 1) {
            b.act = 1;
            continue;
          }
          var px = a.x + (b.x - a.x) * s.t;
          var py = a.y + (b.y - a.y) * s.t;
          ctx.fillStyle = dark ? '#FFF7D6' : '#9E780E';
          ctx.beginPath();
          ctx.arc(px, py, 2.2, 0, Math.PI * 2);
          ctx.fill();
          nextPulses.push(s);
        }
        pulses = nextPulses;
        window.requestAnimationFrame(drawParticles);
      }
    }

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    drawParticles();
  }

  // Dynamic GitHub Actions status beside repository links
  var ghSlots = document.querySelectorAll('.gh-action-slot[data-github-url]');
  if (ghSlots.length) {
    function extractRepoSlug(rawUrl) {
      try {
        var parsed = new URL(rawUrl);
        if (parsed.hostname !== 'github.com' && parsed.hostname !== 'www.github.com') return null;
        var segs = parsed.pathname.split('/').filter(Boolean);
        if (segs.length < 2) return null;
        var owner = segs[0];
        var repo = segs[1].replace(/\.git$/i, '');
        if (!/^[A-Za-z0-9_.-]{1,100}$/.test(owner) || !/^[A-Za-z0-9_.-]{1,100}$/.test(repo)) return null;
        if (owner === 'orgs' || owner === 'users') return null;
        return owner + '/' + repo;
      } catch (e) {
        return null;
      }
    }

    var slugList = [];
    ghSlots.forEach(function (slot) {
      var slug = extractRepoSlug(slot.getAttribute('data-github-url'));
      if (slug) {
        slot.setAttribute('data-repo-slug', slug);
        if (slugList.indexOf(slug) === -1) slugList.push(slug);
      }
    });

    if (slugList.length) {
      fetch('/api/github/actions-status?repos=' + encodeURIComponent(slugList.join(',')))
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (data) {
          if (!data || !data.statuses) return;
          ghSlots.forEach(function (slot) {
            var slug = slot.getAttribute('data-repo-slug');
            var st = slug && data.statuses[slug];
            if (!st) return;
            var sep = document.createElement('span');
            sep.setAttribute('aria-hidden', 'true');
            sep.className = 'gh-action-sep';
            sep.textContent = '·';
            var link = document.createElement('a');
            link.href = st.runUrl;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            link.className = 'stop-prop gh-action-status gh-state-' + st.state;
            link.textContent = st.label;
            if (st.workflowName) link.title = 'Workflow: ' + st.workflowName;
            link.addEventListener('click', function (e) {
              e.stopPropagation();
            });
            slot.textContent = '';
            slot.appendChild(sep);
            slot.appendChild(link);
            if (typeof st.stars === 'number' && isFinite(st.stars)) {
              var starLink = document.createElement('a');
              var repoBase = st.repoUrl || ('https://github.com/' + slug);
              starLink.href = repoBase + '/stargazers';
              starLink.target = '_blank';
              starLink.rel = 'noopener noreferrer';
              starLink.className = 'stop-prop gh-star-count';
              var formattedStars = st.stars >= 1000
                ? (st.stars / 1000).toFixed(st.stars >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'k'
                : String(st.stars);
              starLink.textContent = '★ ' + formattedStars + (st.stars === 1 ? ' star' : ' stars');
              starLink.title = st.stars.toLocaleString() + ' GitHub stars on ' + slug;
              starLink.setAttribute('aria-label', st.stars + ' stars on GitHub for ' + slug);
              starLink.addEventListener('click', function (e) {
                e.stopPropagation();
              });
              slot.appendChild(starLink);
            }
          });
        })
        .catch(function () {});
    }
  }
})();
