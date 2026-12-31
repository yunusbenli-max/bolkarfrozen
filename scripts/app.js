/* ==========================================================================
   BOLKAR FROZEN (www.bolkarfrozen.com) — Interactive Application Controller
   Implements Modern Web Guidance:
   - Instant 4-language switcher (TR / EN / RU / AR) with automatic RTL flip
   - Native <dialog> modals with closedby="any" progressive enhancement fallback
   - Accessible filter tablist (arrow-key navigation + aria-selected)
   - Accessible B2B form validation (blur validate, input clear, focus first invalid)
   - Scroll-driven animations fallback via IntersectionObserver + scroll listener
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'bolkar_lang';
  const SUPPORTED_LANGS = ['tr', 'en', 'ru', 'ar'];

  let currentLang = detectInitialLang();
  let activeCategory = 'all';

  function detectInitialLang() {
    const params = new URLSearchParams(window.location.search);
    const paramLang = params.get('lang');
    if (paramLang && SUPPORTED_LANGS.includes(paramLang)) return paramLang;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && SUPPORTED_LANGS.includes(saved)) return saved;
    } catch (_) {
      /* ignore storage access errors in sandboxed iframes */
    }
    return 'tr';
  }

  function getNested(obj, path) {
    return path.split('.').reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined), obj);
  }

  /* ------------------------------------------------------------------------
     1. Language Rendering & RTL Synchronization
     ------------------------------------------------------------------------ */
  function setLanguage(lang) {
    if (!SUPPORTED_LANGS.includes(lang)) return;
    currentLang = lang;
    const dict = window.BOLKAR_I18N[lang];

    document.documentElement.lang = lang;
    document.documentElement.dir = dict.dir;
    document.title = dict.pageTitle;

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', dict.metaDesc);

    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (_) {
      /* ignore */
    }

    // Update all language buttons (header + mobile drawer)
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      const isSelected = btn.dataset.lang === lang;
      btn.setAttribute('aria-pressed', String(isSelected));
    });

    // Update simple text bindings
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const val = getNested(dict, el.dataset.i18n);
      if (typeof val === 'string') el.textContent = val;
    });

    // Update aria-label bindings
    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      const val = getNested(dict, el.dataset.i18nAria);
      if (typeof val === 'string') el.setAttribute('aria-label', val);
    });

    // Render dynamic lists
    renderHeroMetrics(dict);
    renderSolutions(dict);
    renderProducts(dict);
    renderProcessSteps(dict);
    renderCertificates(dict);
    renderExportRegions(dict);
    renderFaqs(dict);
    renderFormOptions(dict);
  }

  function renderHeroMetrics(dict) {
    const container = document.getElementById('hero-metrics-grid');
    if (!container) return;
    container.innerHTML = dict.hero.metrics
      .map(
        (m) => `
        <div class="metric-item">
          <div class="metric-value ltr-isolate" dir="ltr">${escapeHtml(m.val)}</div>
          <div class="metric-label">${escapeHtml(m.label)}</div>
        </div>`
      )
      .join('');
  }

  function renderSolutions(dict) {
    const container = document.getElementById('channels-grid');
    if (!container) return;
    container.innerHTML = dict.solutions.items
      .map(
        (item) => `
        <article class="channel-card reveal">
          <span class="channel-num">${escapeHtml(item.num)}</span>
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.desc)}</p>
          <ul class="channel-list">
            ${item.points.map((pt) => `<li>${escapeHtml(pt)}</li>`).join('')}
          </ul>
        </article>`
      )
      .join('');
  }

  function renderProducts(dict) {
    const grid = document.getElementById('products-grid');
    if (!grid) return;

    grid.innerHTML = window.BOLKAR_PRODUCTS.map((prod) => {
      const copy = dict.products.items[prod.id];
      const skinVal = dict.products.skinValues[prod.skinOptionsKey];
      const isHidden = activeCategory !== 'all' && prod.category !== activeCategory;
      return `
        <article class="product-card reveal" data-category="${prod.category}" ${isHidden ? 'hidden' : ''}>
          <div class="product-stage">
            <span class="product-cut-badge ltr-isolate" dir="ltr">${escapeHtml(prod.cutBadge)}</span>
            <img src="${prod.image}" alt="${escapeHtml(copy.name)}" width="400" height="340" loading="lazy">
          </div>
          <div class="product-body">
            <h3>${escapeHtml(copy.name)}</h3>
            <p class="product-desc">${escapeHtml(copy.short)}</p>
            <div class="product-specs-row">
              <span>${escapeHtml(dict.products.fryLabel)}: <strong>${escapeHtml(prod.fryTime)} ${escapeHtml(dict.products.minUnit)}</strong></span>
              <span>${escapeHtml(dict.products.skinLabel)}: <strong>${escapeHtml(skinVal)}</strong></span>
            </div>
            <div class="product-actions">
              <button type="button" class="btn btn--outline-dark btn--sm" data-open-product="${prod.id}">
                ${escapeHtml(dict.products.specBtn)}
              </button>
              <button type="button" class="btn btn--primary btn--sm" data-quote-product="${prod.id}">
                ${escapeHtml(dict.products.quoteBtn)}
              </button>
            </div>
          </div>
        </article>`;
    }).join('');
  }

  function renderProcessSteps(dict) {
    const list = document.getElementById('process-steps');
    if (!list) return;
    list.innerHTML = dict.production.steps
      .map(
        (step) => `
        <li class="process-step reveal">
          <span class="step-index">${escapeHtml(step.num)}</span>
          <h3>${escapeHtml(step.title)}</h3>
          <p>${escapeHtml(step.desc)}</p>
        </li>`
      )
      .join('');
  }

  function renderCertificates(dict) {
    const grid = document.getElementById('certs-grid');
    if (!grid) return;
    grid.innerHTML = window.BOLKAR_CERTS.map((cert) => {
      const copy = dict.certs.items[cert.id];
      return `
        <article class="cert-card reveal">
          <button type="button" class="cert-thumb-btn" data-open-cert="${cert.id}" aria-label="${escapeHtml(copy.title)} — ${escapeHtml(dict.certs.zoomHint)}">
            <img src="${cert.image}" alt="${escapeHtml(copy.title)}" width="300" height="400" loading="lazy">
          </button>
          <div class="cert-info">
            <span class="cert-badge ltr-isolate" dir="ltr">${escapeHtml(cert.code)} • ${escapeHtml(cert.validUntil)}</span>
            <h3>${escapeHtml(copy.title)}</h3>
            <p>${escapeHtml(copy.desc)}</p>
            <div class="cert-footer">
              <button type="button" class="footer-link-btn cert-link" data-open-cert="${cert.id}">${escapeHtml(dict.certs.zoomHint)} ↗</button>
              <a class="cert-link" href="${cert.pdf}" target="_blank" rel="noopener noreferrer">${escapeHtml(dict.certs.pdfLink)}</a>
            </div>
          </div>
        </article>`;
    }).join('');
  }

  function renderExportRegions(dict) {
    const container = document.getElementById('export-regions');
    if (!container) return;
    container.innerHTML = dict.exportFaq.regions
      .map((r) => `<span class="region-tag">${escapeHtml(r)}</span>`)
      .join('');
  }

  function renderFaqs(dict) {
    const container = document.getElementById('faq-list');
    if (!container) return;
    container.innerHTML = dict.exportFaq.faqs
      .map(
        (faq, idx) => `
        <details class="faq-item" ${idx === 0 ? 'open' : ''}>
          <summary>${escapeHtml(faq.q)}</summary>
          <div class="faq-answer">${escapeHtml(faq.a)}</div>
        </details>`
      )
      .join('');
  }

  function renderFormOptions(dict) {
    document.querySelectorAll('select[data-options="channels"]').forEach((select) => {
      const prevIdx = select.selectedIndex >= 0 ? select.selectedIndex : 0;
      select.innerHTML = dict.contact.channels
        .map((label, i) => `<option value="${escapeHtml(label)}" ${i === prevIdx ? 'selected' : ''}>${escapeHtml(label)}</option>`)
        .join('');
    });

    document.querySelectorAll('select[data-options="products"]').forEach((select) => {
      const prevIdx = select.selectedIndex >= 0 ? select.selectedIndex : 0;
      select.innerHTML = dict.contact.productOptions
        .map((label, i) => `<option value="${escapeHtml(label)}" ${i === prevIdx ? 'selected' : ''}>${escapeHtml(label)}</option>`)
        .join('');
    });
  }

  /* ------------------------------------------------------------------------
     2. Accessible Product Filter Tablist
     ------------------------------------------------------------------------ */
  function initProductTabs() {
    const tablist = document.getElementById('product-tablist');
    if (!tablist) return;
    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));

    function selectTab(targetTab) {
      activeCategory = targetTab.dataset.filter;
      tabs.forEach((t) => {
        const selected = t === targetTab;
        t.setAttribute('aria-selected', String(selected));
        t.tabIndex = selected ? 0 : -1;
      });

      document.querySelectorAll('#products-grid .product-card').forEach((card) => {
        const match = activeCategory === 'all' || card.dataset.category === activeCategory;
        card.hidden = !match;
      });

      targetTab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => selectTab(tab));
      tab.addEventListener('keydown', (e) => {
        const isRtl = document.documentElement.dir === 'rtl';
        const nextKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
        const prevKey = isRtl ? 'ArrowRight' : 'ArrowLeft';
        let nextIndex = null;

        if (e.key === nextKey) nextIndex = (index + 1) % tabs.length;
        else if (e.key === prevKey) nextIndex = (index - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') nextIndex = 0;
        else if (e.key === 'End') nextIndex = tabs.length - 1;

        if (nextIndex !== null) {
          e.preventDefault();
          tabs[nextIndex].focus();
          selectTab(tabs[nextIndex]);
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. Native <dialog> Modals + closedby="any" Fallback
     ------------------------------------------------------------------------ */
  function initDialogLightDismissFallback() {
    if ('closedBy' in HTMLDialogElement.prototype) return;

    const outside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => {
        pressedOutside = outside(e, dialog);
      });
      dialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && outside(e, dialog)) dialog.close();
      });
    });
  }

  function openProductModal(productId) {
    const dialog = document.getElementById('product-modal');
    const prod = window.BOLKAR_PRODUCTS.find((p) => p.id === productId);
    if (!dialog || !prod) return;

    const dict = window.BOLKAR_I18N[currentLang];
    const copy = dict.products.items[prod.id];
    const modal = dict.products.modal;
    const min = dict.products.minUnit;

    document.getElementById('product-modal-title').textContent = `${copy.name} (${prod.cutBadge})`;
    document.getElementById('product-modal-body').innerHTML = `
      <div class="product-modal-grid">
        <div class="product-modal-media">
          <img src="${prod.image}" alt="${escapeHtml(copy.name)}" width="400" height="340" fetchpriority="low">
        </div>
        <div>
          <h2 style="font-size:1.05rem; margin-bottom:0.65rem; color:var(--pine-700);">${escapeHtml(modal.advantagesTitle)}</h2>
          <ul class="channel-list" style="border-top:0; padding-top:0; margin-bottom:1.25rem;">
            ${copy.full.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}
          </ul>
          <h2 style="font-size:1.05rem; margin-bottom:0.5rem; color:var(--pine-700);">${escapeHtml(modal.cookingTitle)}</h2>
          <div class="cooking-cards">
            <div class="cooking-card">
              <strong>${escapeHtml(modal.fryer)}</strong>
              <span>${escapeHtml(prod.fryTime)} ${escapeHtml(min)}</span>
            </div>
            <div class="cooking-card">
              <strong>${escapeHtml(modal.airfryer)}</strong>
              <span>${escapeHtml(prod.airfryerTime)} ${escapeHtml(min)}</span>
            </div>
            <div class="cooking-card">
              <strong>${escapeHtml(modal.oven)}</strong>
              <span>${escapeHtml(prod.ovenTime)} ${escapeHtml(min)}</span>
            </div>
          </div>
          <p style="font-size:0.84375rem; color:var(--text-secondary); margin:0 0 0.5rem;">${escapeHtml(modal.storageNote)}</p>
          <p style="font-size:0.8125rem; color:var(--text-muted); margin:0 0 1.25rem;">${escapeHtml(modal.extraSizesNote)}</p>
          <button type="button" class="btn btn--primary" data-modal-quote-for="${prod.id}">
            ${escapeHtml(modal.requestQuote)}
          </button>
        </div>
      </div>`;

    dialog.showModal();
  }

  function openCertModal(certId) {
    const dialog = document.getElementById('cert-modal');
    const cert = window.BOLKAR_CERTS.find((c) => c.id === certId);
    if (!dialog || !cert) return;

    const dict = window.BOLKAR_I18N[currentLang];
    const copy = dict.certs.items[cert.id];

    document.getElementById('cert-modal-title').textContent = `${copy.title} (${cert.code})`;
    document.getElementById('cert-modal-body').innerHTML = `
      <img class="cert-lightbox-img" src="${cert.image}" alt="${escapeHtml(copy.title)}" fetchpriority="low">
      <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:1rem; margin-top:1.25rem;">
        <p style="margin:0; font-size:0.9375rem; color:var(--text-secondary);">${escapeHtml(copy.desc)}</p>
        <a class="btn btn--primary btn--sm" href="${cert.pdf}" target="_blank" rel="noopener noreferrer">
          ${escapeHtml(dict.certs.pdfLink)} ↗
        </a>
      </div>`;

    dialog.showModal();
  }

  function openLegalModal(type) {
    const dialog = document.getElementById('legal-modal');
    if (!dialog) return;
    const dict = window.BOLKAR_I18N[currentLang].legalModals;
    const title = type === 'food' ? dict.foodTitle : dict.kvkkTitle;
    const paragraphs = type === 'food' ? dict.foodBody : dict.kvkkBody;

    document.getElementById('legal-modal-title').textContent = title;
    document.getElementById('legal-modal-body').innerHTML = paragraphs
      .map((p) => `<p style="margin:0 0 1rem; color:var(--text-secondary);">${escapeHtml(p)}</p>`)
      .join('');
    dialog.showModal();
  }

  function openQuoteModal(preselectedProductId) {
    const dialog = document.getElementById('quote-modal');
    if (!dialog) return;
    const select = dialog.querySelector('select[name="product"]');
    if (select && preselectedProductId) {
      const idxMap = {
        'groove-kesim': 0,
        'parmak-7x7': 1,
        'parmak-9x9': 2,
        'parmak-9x18': 3,
        'kup-patates': 5,
        'elma-dilim': 6
      };
      if (idxMap[preselectedProductId] !== undefined) {
        select.selectedIndex = idxMap[preselectedProductId];
      }
    }
    const status = dialog.querySelector('.form-status');
    if (status) status.hidden = true;
    dialog.showModal();
  }

  /* ------------------------------------------------------------------------
     4. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  function initMobileDrawer() {
    const drawer = document.getElementById('mobile-drawer');
    const openBtn = document.getElementById('mobile-menu-btn');
    const closeBtn = document.getElementById('drawer-close-btn');
    if (!drawer || !openBtn || !closeBtn) return;

    const closeDrawer = () => {
      drawer.close();
      openBtn.setAttribute('aria-expanded', 'false');
    };

    openBtn.addEventListener('click', () => {
      drawer.showModal();
      openBtn.setAttribute('aria-expanded', 'true');
    });

    closeBtn.addEventListener('click', closeDrawer);

    drawer.addEventListener('click', (e) => {
      const sheet = drawer.querySelector('.nav-drawer-sheet');
      if (sheet && !sheet.contains(e.target)) closeDrawer();
    });

    drawer.addEventListener('close', () => {
      openBtn.setAttribute('aria-expanded', 'false');
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });
  }

  /* ------------------------------------------------------------------------
     5. Accessible Form Validation (Blur Validate, Input Clear, Focus First Error)
     ------------------------------------------------------------------------ */
  function initAccessibleForm(form) {
    if (!form) return;

    const getErrorEl = (input) => form.querySelector(`[data-error-for="${input.name}"]`);

    function validateField(input) {
      const dict = window.BOLKAR_I18N[currentLang].contact.errors;
      const errEl = getErrorEl(input);
      const val = input.value.trim();
      let msg = '';

      if (input.required && !val) {
        msg = dict[input.name] || dict.name;
      } else if (input.type === 'email' && val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        msg = dict.email;
      } else if (input.type === 'tel' && val && val.replace(/\D/g, '').length < 7) {
        msg = dict.phone;
      }

      if (msg) {
        input.setAttribute('aria-invalid', 'true');
        if (errEl) errEl.textContent = msg;
        return false;
      }

      input.removeAttribute('aria-invalid');
      if (errEl) errEl.textContent = '';
      return true;
    }

    const tracked = form.querySelectorAll('input[required], input[type="email"], input[type="tel"]');
    tracked.forEach((input) => {
      let touched = false;
      input.addEventListener('input', () => {
        touched = true;
        if (input.getAttribute('aria-invalid') === 'true') {
          validateField(input);
        }
      });
      input.addEventListener('blur', () => {
        if (touched || input.value.trim() !== '') {
          validateField(input);
        }
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let firstInvalid = null;

      tracked.forEach((input) => {
        const ok = validateField(input);
        if (!ok && !firstInvalid) firstInvalid = input;
      });

      const status = form.querySelector('.form-status');
      if (firstInvalid) {
        firstInvalid.focus();
        if (status) status.hidden = true;
        return;
      }

      if (status) {
        status.textContent = window.BOLKAR_I18N[currentLang].contact.successMsg;
        status.className = 'form-status form-status--success';
        status.hidden = false;
      }
      form.reset();
      renderFormOptions(window.BOLKAR_I18N[currentLang]);
    });
  }

  /* ------------------------------------------------------------------------
     6. Scroll-Driven Animations Fallbacks
     ------------------------------------------------------------------------ */
  function initScrollFallbacks() {
    const header = document.getElementById('site-header');
    if (header && !CSS.supports('(animation-timeline: scroll()) and (animation-range: 0% 100%)')) {
      const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 36);
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    const fab = document.querySelector('.whatsapp-fab');
    if (fab) {
      const toggleFab = () => fab.classList.toggle('is-visible', window.scrollY > 280);
      window.addEventListener('scroll', toggleFab, { passive: true });
      toggleFab();
    }

    if (
      !CSS.supports('(animation-timeline: view()) and (animation-range: entry)') &&
      window.matchMedia('(prefers-reduced-motion: no-preference)').matches &&
      'IntersectionObserver' in window
    ) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('reveal-fallback-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );

      document.querySelectorAll('.reveal').forEach((el) => {
        el.classList.add('reveal-fallback-hidden');
        observer.observe(el);
      });
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* ------------------------------------------------------------------------
     7. Global Event Delegation & Bootstrap
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    setLanguage(currentLang);
    initProductTabs();
    initMobileDrawer();
    initDialogLightDismissFallback();
    initAccessibleForm(document.getElementById('contact-quote-form'));
    initAccessibleForm(document.getElementById('modal-quote-form'));
    initScrollFallbacks();

    document.addEventListener('click', (e) => {
      const langBtn = e.target.closest('.lang-btn');
      if (langBtn) {
        setLanguage(langBtn.dataset.lang);
        return;
      }

      const prodBtn = e.target.closest('[data-open-product]');
      if (prodBtn) {
        openProductModal(prodBtn.dataset.openProduct);
        return;
      }

      const quoteProdBtn = e.target.closest('[data-quote-product]');
      if (quoteProdBtn) {
        openQuoteModal(quoteProdBtn.dataset.quoteProduct);
        return;
      }

      const modalQuoteBtn = e.target.closest('[data-modal-quote-for]');
      if (modalQuoteBtn) {
        const prodDialog = document.getElementById('product-modal');
        if (prodDialog && prodDialog.open) prodDialog.close();
        openQuoteModal(modalQuoteBtn.dataset.modalQuoteFor);
        return;
      }

      const openQuoteGeneric = e.target.closest('[data-open-quote]');
      if (openQuoteGeneric) {
        const drawer = document.getElementById('mobile-drawer');
        if (drawer && drawer.open) drawer.close();
        openQuoteModal();
        return;
      }

      const certBtn = e.target.closest('[data-open-cert]');
      if (certBtn) {
        openCertModal(certBtn.dataset.openCert);
        return;
      }

      const legalBtn = e.target.closest('[data-open-legal]');
      if (legalBtn) {
        openLegalModal(legalBtn.dataset.openLegal);
        return;
      }

      const closeModalBtn = e.target.closest('[data-close-modal]');
      if (closeModalBtn) {
        const dialog = closeModalBtn.closest('dialog');
        if (dialog) dialog.close();
      }
    });
  });
})();
