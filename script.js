/* ============================================================
   ZAZ Late Binding Wiki - Main JavaScript v2
   Amazon Infrastructure Delivery | June 2026
   ============================================================ */

'use strict';

/* ── Dark / Light Mode (init before DOM) ── */
(function initTheme() {
  const saved = localStorage.getItem('lb-wiki-theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
})();

document.addEventListener('DOMContentLoaded', function () {

  /* ── Theme Toggle ── */
  const themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    const updateToggleLabel = () => {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      themeToggle.innerHTML = isDark
        ? '<span>☀️</span> Light Mode'
        : '<span>🌙</span> Dark Mode';
    };
    updateToggleLabel();
    themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('lb-wiki-theme', next);
      updateToggleLabel();
    });
  }

  /* ── Back to Top ── */
  const backToTop = document.getElementById('backToTop');
  if (backToTop) {
    window.addEventListener('scroll', () => {
      backToTop.classList.toggle('visible', window.scrollY > 300);
    });
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ── Scrollspy Sidebar ── */
  const sidebarLinks = document.querySelectorAll('.sidebar-nav-item a[href^="#"]');
  if (sidebarLinks.length > 0) {
    const sections = [];
    sidebarLinks.forEach(link => {
      const id = link.getAttribute('href').slice(1);
      const el = document.getElementById(id);
      if (el) sections.push({ id, el, link });
    });

    const onScroll = () => {
      const scrollPos = window.scrollY + 120;
      let current = null;
      sections.forEach(({ id, el }) => {
        if (el.offsetTop <= scrollPos) current = id;
      });
      sidebarLinks.forEach(link => link.classList.remove('active'));
      if (current) {
        const activeLink = document.querySelector(`.sidebar-nav-item a[href="#${current}"]`);
        if (activeLink) activeLink.classList.add('active');
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ── Accordion ── */
  document.querySelectorAll('.accordion-header').forEach(header => {
    header.addEventListener('click', () => {
      const body = header.nextElementSibling;
      const isActive = header.classList.contains('active');

      const accordion = header.closest('.accordion');
      if (accordion) {
        accordion.querySelectorAll('.accordion-header').forEach(h => {
          h.classList.remove('active');
          if (h.nextElementSibling) h.nextElementSibling.classList.remove('active');
        });
      }

      if (!isActive) {
        header.classList.add('active');
        if (body) body.classList.add('active');
      }
    });
  });

  /* ── Tabs ── */
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tabGroup = btn.closest('.tabs-wrapper');
      if (!tabGroup) return;
      const target = btn.getAttribute('data-tab');

      tabGroup.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      tabGroup.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      const panel = tabGroup.querySelector(`#${target}`);
      if (panel) panel.classList.add('active');
    });
  });

  /* ── Search ── */
  const searchInput = document.getElementById('searchInput');
  const searchDropdown = document.getElementById('searchDropdown');

  if (searchInput && searchDropdown) {
    const buildIndex = () => {
      const index = [];
      const sections = document.querySelectorAll('.page-section, section[id]');
      sections.forEach(section => {
        const id = section.id;
        const titleEl = section.querySelector('h1, h2, h3, .section-title');
        const title = titleEl ? titleEl.textContent.trim() : id;
        const text = section.textContent.trim().toLowerCase();
        index.push({ id, title, text, section: title });
      });

      document.querySelectorAll('tbody tr').forEach(row => {
        const cells = row.querySelectorAll('td');
        if (cells.length > 0) {
          const text = row.textContent.trim().toLowerCase();
          const tableSection = row.closest('.page-section, section[id]');
          const sectionTitle = tableSection
            ? (tableSection.querySelector('h2, h3, .section-title') || {}).textContent || ''
            : '';
          index.push({
            id: tableSection ? tableSection.id : '',
            title: cells[0].textContent.trim(),
            text,
            section: sectionTitle.trim()
          });
        }
      });

      return index;
    };

    let searchIndex = null;

    searchInput.addEventListener('focus', () => {
      if (!searchIndex) searchIndex = buildIndex();
    });

    searchInput.addEventListener('input', () => {
      const query = searchInput.value.trim().toLowerCase();
      if (!query || query.length < 2) {
        searchDropdown.classList.remove('active');
        searchDropdown.innerHTML = '';
        return;
      }

      if (!searchIndex) searchIndex = buildIndex();

      const results = searchIndex
        .filter(item => item.text.includes(query))
        .slice(0, 8);

      if (results.length === 0) {
        searchDropdown.innerHTML = '<div class="search-result-item"><span class="result-title">No results found</span></div>';
        searchDropdown.classList.add('active');
        return;
      }

      const seen = new Set();
      const unique = results.filter(r => {
        if (seen.has(r.id + r.title)) return false;
        seen.add(r.id + r.title);
        return true;
      });

      searchDropdown.innerHTML = unique.map(item => `
        <div class="search-result-item" data-target="${item.id}">
          <div class="result-title">${highlightText(item.title, query)}</div>
          <div class="result-section">${item.section}</div>
        </div>
      `).join('');

      searchDropdown.classList.add('active');

      searchDropdown.querySelectorAll('.search-result-item').forEach(el => {
        el.addEventListener('click', () => {
          const target = el.getAttribute('data-target');
          if (target) {
            const section = document.getElementById(target);
            if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
          searchDropdown.classList.remove('active');
          searchInput.value = '';
        });
      });
    });

    document.addEventListener('click', (e) => {
      if (!searchInput.contains(e.target) && !searchDropdown.contains(e.target)) {
        searchDropdown.classList.remove('active');
      }
    });

    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        searchDropdown.classList.remove('active');
        searchInput.blur();
      }
    });
  }

  /* ── Animated Counters ── */
  const animateCounter = (el) => {
    const target = el.getAttribute('data-target');
    const suffix = el.getAttribute('data-suffix') || '';
    const prefix = el.getAttribute('data-prefix') || '';
    const isFloat = target && target.includes('.');

    if (!target) return;

    const end = parseFloat(target);
    const duration = 1800;
    const start = performance.now();

    const update = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = end * eased;

      el.textContent = prefix + (isFloat ? current.toFixed(1) : Math.floor(current)) + suffix;

      if (progress < 1) requestAnimationFrame(update);
      else el.textContent = prefix + target + suffix;
    };

    requestAnimationFrame(update);
  };

  const counterEls = document.querySelectorAll('[data-target]');
  if (counterEls.length > 0 && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });

    counterEls.forEach(el => observer.observe(el));
  }

  /* ── Progress Bars Animation ── */
  const progressFills = document.querySelectorAll('.progress-fill');
  if (progressFills.length > 0 && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const width = entry.target.getAttribute('data-width') || '0';
          entry.target.style.width = width + '%';
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });

    progressFills.forEach(el => {
      el.style.width = '0%';
      observer.observe(el);
    });
  }

  /* ── Fade-In Scroll Animation ── */
  if ('IntersectionObserver' in window) {
    // Add fade-in-section class to page sections and cards
    const fadeTargets = document.querySelectorAll(
      '.page-section, .card, .nav-card, .gallery-card, .stat-item, .workflow-step, .timeline-item, .contact-card'
    );

    const fadeObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          fadeObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -40px 0px' });

    fadeTargets.forEach((el, i) => {
      el.classList.add('fade-in-section');
      // Stagger delay for grid items
      const delay = Math.min(i % 6 * 60, 300);
      el.style.transitionDelay = delay + 'ms';
      fadeObserver.observe(el);
    });
  }

  /* ── Mobile Nav ── */
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileNavPanel = document.getElementById('mobileNavPanel');
  const mobileNavOverlay = document.getElementById('mobileNavOverlay');
  const mobileNavClose = document.getElementById('mobileNavClose');

  const openMobileNav = () => {
    mobileNavPanel && mobileNavPanel.classList.add('active');
    mobileNavOverlay && mobileNavOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  const closeMobileNav = () => {
    mobileNavPanel && mobileNavPanel.classList.remove('active');
    mobileNavOverlay && mobileNavOverlay.classList.remove('active');
    document.body.style.overflow = '';
  };

  mobileMenuBtn && mobileMenuBtn.addEventListener('click', openMobileNav);
  mobileNavClose && mobileNavClose.addEventListener('click', closeMobileNav);
  mobileNavOverlay && mobileNavOverlay.addEventListener('click', closeMobileNav);

  // Close mobile nav on link click
  document.querySelectorAll('.mobile-nav-links a').forEach(link => {
    link.addEventListener('click', closeMobileNav);
  });

  /* ── Gallery Filter ── */
  const filterBtns = document.querySelectorAll('.gallery-filter-btn');
  const galleryCards = document.querySelectorAll('.gallery-card[data-category]');

  if (filterBtns.length > 0 && galleryCards.length > 0) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-filter');

        // Update active button
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        // Filter cards with animation
        galleryCards.forEach(card => {
          const category = card.getAttribute('data-category');
          if (filter === 'all' || category === filter) {
            card.style.display = '';
            // Re-trigger fade animation
            card.classList.remove('visible');
            setTimeout(() => card.classList.add('visible'), 50);
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }

  /* ── Highlight helper ── */
  function highlightText(text, query) {
    if (!query) return text;
    const regex = new RegExp(`(${escapeRegex(query)})`, 'gi');
    return text.replace(regex, '<mark>$1</mark>');
  }

  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  /* ── Active nav link ── */
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link, .dropdown-item').forEach(link => {
    const href = link.getAttribute('href');
    if (href && href === currentPage) {
      link.classList.add('active');
    }
  });

  /* ── Smooth scroll for anchor links ── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = 80;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  /* ── Table sort (click header) ── */
  document.querySelectorAll('table thead th').forEach((th, colIndex) => {
    th.style.cursor = 'pointer';
    th.title = 'Click to sort';
    let asc = true;

    th.addEventListener('click', () => {
      const table = th.closest('table');
      const tbody = table.querySelector('tbody');
      if (!tbody) return;

      const rows = Array.from(tbody.querySelectorAll('tr'));
      rows.sort((a, b) => {
        const aText = (a.cells[colIndex] || {}).textContent || '';
        const bText = (b.cells[colIndex] || {}).textContent || '';
        return asc
          ? aText.localeCompare(bText, undefined, { numeric: true })
          : bText.localeCompare(aText, undefined, { numeric: true });
      });

      asc = !asc;
      rows.forEach(row => tbody.appendChild(row));

      table.querySelectorAll('thead th').forEach(h => {
        h.textContent = h.textContent.replace(' ▲', '').replace(' ▼', '');
      });
      th.textContent += asc ? ' ▼' : ' ▲';
    });
  });

  /* ── Navbar scroll effect ── */
  const navbar = document.querySelector('.navbar');
  if (navbar) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 10) {
        navbar.style.boxShadow = '0 4px 32px rgba(0,0,0,0.6)';
      } else {
        navbar.style.boxShadow = '0 2px 20px rgba(0,0,0,0.5)';
      }
    }, { passive: true });
  }

  console.log('%c🔧 ZAZ Late Binding Wiki v2', 'color: #FF9500; font-size: 16px; font-weight: bold;');
  console.log('%cAmazon Infrastructure Delivery | June 2026', 'color: #9aa5c0;');
});
