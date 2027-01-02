/* ==========================================================================
   BOLKAR FROZEN (www.bolkarfrozen.com) — Interactive Application Controller
   Upgraded with:
   - Browser locale auto-detection (navigator.languages) + URL state sync (?lang=&cut=)
   - Consistent authored 1.75px stroke SVG icons (no raw Unicode arrows/symbols)
   - Accessible filter tablist with keyboard navigation + RTL arrow flipping
   - Native <dialog> modals with light-dismiss fallback
   - Accessible form validation + loading feedback state + unsaved-changes guard
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'bolkar_lang';
  const SUPPORTED_LANGS = ['tr', 'en', 'ru', 'ar'];
  const SUPPORTED_CUTS = ['all', 'fries', 'specialty', 'kitchen'];

  const ICONS = {
    channels: [
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11h18"/><path d="M5 11v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/><path d="M12 4a6 6 0 0 1 6 7H6a6 6 0 0 1 6-7z"/></svg>',
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>',
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>'
    ],
    chevron: '<svg class="faq-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    ext: '<svg class="icon-inline icon-flip" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7"/><path d="M8 7h9v9"/></svg>',
    zoom: '<svg class="icon-inline" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/><path d="M11 8v6"/><path d="M8 11h6"/></svg>'
  };

  const PLACEHOLDERS = {
    tr: { name: 'Ahmet Yılmaz…', company: 'Anadolu Gıda A.Ş.…', email: 'ornek@firma.com…', phone: '+90 532 000 00 00…', message: 'Örn. 1 konteyner 9×9 mm, 2.5 kg ambalaj, teslimat limanı…', sending: 'Gönderiliyor…' },
    en: { name: 'Alex Morgan…', company: 'EuroFood Distribution…', email: 'procurement@company.com…', phone: '+44 20 7946 0000…', message: 'e.g. 1× 40’ HC reefer, 9×9 mm fries, 2.5 kg packs…', sending: 'Sending…' },
    ru: { name: 'Иван Петров…', company: 'ООО ФудЛогистик…', email: 'zakupki@company.ru…', phone: '+7 495 000 00 00…', message: 'Напр. 1 фура 9×9 мм, фасовка 2,5 кг, город доставки…', sending: 'Отправка…' },
    ar: { name: 'أحمد المنصور…', company: 'شركة الخليج للأغذية…', email: 'orders@company.com…', phone: '+964 770 000 0000…', message: 'مثال: حاوية مبردة 40 قدم، أصابع 9×9 مم، عبوات 2.5 كجم…', sending: 'جارٍ الإرسال…' }
  };

  let currentLang = detectInitialLang();
  let activeCategory = detectInitialCut();
  let hasUnsavedFormInput = false;

  function detectInitialLang() {
    const params = new URLSearchParams(window.location.search);
    const paramLang = params.get('lang');
    if (paramLang && SUPPORTED_LANGS.includes(paramLang)) return paramLang;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && SUPPORTED_LANGS.includes(saved)) return saved;
    } catch (_) {
      /* ignore sandbox storage restrictions */
    }
    const navLangs = Array.isArray(navigator.languages) ? navigator.languages : [navigator.language || 'tr'];
    for (const raw of navLangs) {
      const code = String(raw || '').toLowerCase().slice(0, 2);
      if (SUPPORTED_LANGS.includes(code)) return code;
    }
    return 'tr';
  }

  function detectInitialCut() {
    const params = new URLSearchParams(window.location.search);
    const cut = params.get('cut');
    return cut && SUPPORTED_CUTS.includes(cut) ? cut : 'all';
  }

  function syncUrlState() {
    try {
      const url = new URL(window.location.href);
      if (currentLang === 'tr') url.searchParams.delete('lang');
      else url.searchParams.set('lang', currentLang);
      if (activeCategory === 'all') url.searchParams.delete('cut');
      else url.searchParams.set('cut', activeCategory);
      window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    } catch (_) {
      /* ignore in file:// or sandboxed preview contexts */
    }
  }

  function getNested(obj, path) {
    return path.split('.').reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined), obj);
  }

  const LOCALIZED_EXTRAS = {
    tr: {
      heroOrigin: 'Bolu, Türkiye • 1994’ten Beri Dondurulmuş Patates Üreticisi',
      tablistLabel: 'Ürün kategorileri',
      imageAlts: {
        hero: 'Bolkar Frozen altın sarısı çıtır dondurulmuş patates çeşitleri',
        factory: 'Bolkar Frozen modern dondurulmuş patates üretim tesisi ve soğuk zincir yükleme rampaları',
        qualityLine: 'Paslanmaz çelik hijyenik dondurulmuş patates işleme hattı ve kalite kontrol uzmanı',
        harvest: 'Taze hasat edilmiş seçkin sanayi patatesleri'
      },
      badges: {
        'groove-kesim': 'GROOVE • +20%',
        'parmak-7x7': '7 × 7 mm',
        'parmak-9x9': '9 × 9 mm',
        'parmak-9x18': '9 × 18 mm',
        'kup-patates': 'KÜP KESİM',
        'elma-dilim': 'ELMA DİLİM'
      }
    },
    en: {
      heroOrigin: 'Bolu, Turkey • Frozen Potato Manufacturer Since 1994',
      tablistLabel: 'Product categories',
      imageAlts: {
        hero: 'Bolkar Frozen golden crispy frozen french fries and potato wedges on dark slate',
        factory: 'Bolkar Frozen modern frozen potato processing plant and refrigerated loading bays',
        qualityLine: 'Hygienic stainless-steel frozen potato processing conveyor and quality control specialist',
        harvest: 'Freshly harvested processing potatoes from Anatolian farms'
      },
      badges: {
        'groove-kesim': 'GROOVE • +20%',
        'parmak-7x7': '7 × 7 mm',
        'parmak-9x9': '9 × 9 mm',
        'parmak-9x18': '9 × 18 mm',
        'kup-patates': 'DICED CUT',
        'elma-dilim': '8-CUT WEDGES'
      }
    },
    ru: {
      heroOrigin: 'Болу, Турция • Производитель замороженного картофеля с 1994 года',
      tablistLabel: 'Категории продукции',
      imageAlts: {
        hero: 'Золотистый хрустящий замороженный картофель фри и дольки Bolkar Frozen',
        factory: 'Современный завод Bolkar Frozen по переработке картофеля и рефрижераторные доки',
        qualityLine: 'Гигиеническая линия переработки картофеля из нержавеющей стали и контроль качества',
        harvest: 'Свежесобранный отборный промышленный картофель Анатолии'
      },
      badges: {
        'groove-kesim': 'GROOVE • +20%',
        'parmak-7x7': '7 × 7 мм',
        'parmak-9x9': '9 × 9 мм',
        'parmak-9x18': '9 × 18 мм',
        'kup-patates': 'КУБИК',
        'elma-dilim': '8 ДОЛЕК'
      }
    },
    ar: {
      heroOrigin: 'بولو، تركيا • مصنع البطاطس المجمدة منذ عام 1994',
      tablistLabel: 'فئات المنتجات',
      imageAlts: {
        hero: 'بطاطس بولكار فروزن الذهبية المقرمشة وشرائح الودجز',
        factory: 'مصنع بولكار فروزن الحديث لتصنيع البطاطس المجمدة وأرصفة الشحن المبرد',
        qualityLine: 'خط إنتاج صحي من الفولاذ المقاوم للصدأ مع مراقبة الجودة للبطاطس المجمدة',
        harvest: 'محصول بطاطس صناعية مختار وطازج من مزارع الأناضول'
      },
      badges: {
        'groove-kesim': 'جروف • +20%',
        'parmak-7x7': '7 × 7 mm',
        'parmak-9x9': '9 × 9 mm',
        'parmak-9x18': '9 × 18 mm',
        'kup-patates': 'مكعبات',
        'elma-dilim': 'ودجز 8 شرائح'
      }
    }
  };

  function getProductBadge(prodId, fallback) {
    return (LOCALIZED_EXTRAS[currentLang] && LOCALIZED_EXTRAS[currentLang].badges[prodId]) || fallback;
  }

  /* ------------------------------------------------------------------------
     1. Language Rendering & RTL Synchronization
     ------------------------------------------------------------------------ */
  function setLanguage(lang, updateUrl = true) {
    if (!SUPPORTED_LANGS.includes(lang)) return;
    currentLang = lang;
    const dict = window.BOLKAR_I18N[lang];
    const extras = LOCALIZED_EXTRAS[lang] || LOCALIZED_EXTRAS.tr;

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
    if (updateUrl) syncUrlState();

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang));
    });

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      if (el.dataset.i18n === 'hero.origin') {
        el.textContent = extras.heroOrigin;
        return;
      }
      const val = getNested(dict, el.dataset.i18n);
      if (typeof val === 'string') el.textContent = val;
    });

    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      if (el.dataset.i18nAria === 'products.tablistLabel') {
        el.setAttribute('aria-label', extras.tablistLabel);
        return;
      }
      const val = getNested(dict, el.dataset.i18nAria);
      if (typeof val === 'string') el.setAttribute('aria-label', val);
    });

    document.querySelectorAll('[data-i18n-alt]').forEach((el) => {
      const key = el.dataset.i18nAlt.replace(/^imageAlts\./, '');
      if (extras.imageAlts[key]) el.setAttribute('alt', extras.imageAlts[key]);
    });

    const ph = PLACEHOLDERS[lang] || PLACEHOLDERS.tr;
    ['name', 'company', 'email', 'phone', 'message'].forEach((field) => {
      document.querySelectorAll(`[name="${field}"]`).forEach((input) => {
        input.setAttribute('placeholder', ph[field]);
      });
    });

    renderHeroMetrics(dict);
    renderSolutions(dict);
    renderProducts(dict);
    renderProcessSteps(dict);
    renderCertificates(dict);
    renderExportRegions(dict);
    renderFaqs(dict);
    renderFormOptions(dict);
    syncActiveTabVisual();
  }

  function renderHeroMetrics(dict) {
    const container = document.getElementById('hero-metrics-grid');
    if (!container) return;
    container.innerHTML = dict.hero.metrics
      .map(
        (m) => `
        <div class="metric-item">
          <div class="metric-value ltr-isolate tabular" dir="ltr" translate="no">${escapeHtml(m.val)}</div>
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
        (item, idx) => `
        <article class="channel-col">
          <span class="channel-icon">${ICONS.channels[idx] || ICONS.channels[0]}</span>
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
      const badge = getProductBadge(prod.id, prod.cutBadge);
      const isHidden = activeCategory !== 'all' && prod.category !== activeCategory;
      const isNumericBadge = /\d/.test(badge) && !/[\u0600-\u06FF]/.test(badge);
      return `
        <article class="product-card" data-category="${prod.category}" ${isHidden ? 'hidden' : ''}>
          <div class="product-stage">
            <span class="product-cut-badge tabular ${isNumericBadge ? 'ltr-isolate' : ''}" ${isNumericBadge ? 'dir="ltr"' : ''}>${escapeHtml(badge)}</span>
            <img src="${prod.image}" alt="${escapeHtml(copy.name)}" width="400" height="340" loading="lazy">
          </div>
          <div class="product-body">
            <h3>${escapeHtml(copy.name)}</h3>
            <p class="product-desc">${escapeHtml(copy.short)}</p>
            <div class="product-specs-row">
              <span>${escapeHtml(dict.products.fryLabel)}: <strong>${escapeHtml(prod.fryTime)}&nbsp;${escapeHtml(dict.products.minUnit)}</strong></span>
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
        <li class="process-step">
          <span class="step-index tabular">${escapeHtml(step.num)}</span>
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
        <article class="cert-card">
          <button type="button" class="cert-thumb-btn" data-open-cert="${cert.id}" aria-label="${escapeHtml(copy.title)} — ${escapeHtml(dict.certs.zoomHint)}">
            <img src="${cert.image}" alt="${escapeHtml(copy.title)}" width="300" height="400" loading="lazy">
          </button>
          <div class="cert-info">
            <span class="cert-badge ltr-isolate tabular" dir="ltr" translate="no">${escapeHtml(cert.code)} • ${escapeHtml(cert.validUntil)}</span>
            <h3>${escapeHtml(copy.title)}</h3>
            <p>${escapeHtml(copy.desc)}</p>
            <div class="cert-footer">
              <button type="button" class="footer-link-btn cert-link" data-open-cert="${cert.id}">
                ${ICONS.zoom}
                <span>${escapeHtml(dict.certs.zoomHint)}</span>
              </button>
              <a class="cert-link" href="${cert.pdf}" target="_blank" rel="noopener noreferrer">
                <span>${escapeHtml(dict.certs.pdfLink)}</span>
                ${ICONS.ext}
              </a>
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
          <summary><span>${escapeHtml(faq.q)}</span>${ICONS.chevron}</summary>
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
     2. Accessible Product Filter Tablist (URL Synced + RTL Keyboard Nav)
     ------------------------------------------------------------------------ */
  function syncActiveTabVisual() {
    const tablist = document.getElementById('product-tablist');
    if (!tablist) return;
    tablist.querySelectorAll('[role="tab"]').forEach((t) => {
      const selected = t.dataset.filter === activeCategory;
      t.setAttribute('aria-selected', String(selected));
      t.tabIndex = selected ? 0 : -1;
    });
  }

  function initProductTabs() {
    const tablist = document.getElementById('product-tablist');
    if (!tablist) return;
    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));

    function selectTab(targetTab) {
      activeCategory = targetTab.dataset.filter;
      syncActiveTabVisual();
      syncUrlState();

      document.querySelectorAll('#products-grid .product-card').forEach((card) => {
        card.hidden = activeCategory !== 'all' && card.dataset.category !== activeCategory;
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

    document.getElementById('product-modal-title').textContent = `${copy.name} (${getProductBadge(prod.id, prod.cutBadge)})`;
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
              <span>${escapeHtml(prod.fryTime)}&nbsp;${escapeHtml(min)}</span>
            </div>
            <div class="cooking-card">
              <strong>${escapeHtml(modal.airfryer)}</strong>
              <span>${escapeHtml(prod.airfryerTime)}&nbsp;${escapeHtml(min)}</span>
            </div>
            <div class="cooking-card">
              <strong>${escapeHtml(modal.oven)}</strong>
              <span>${escapeHtml(prod.ovenTime)}&nbsp;${escapeHtml(min)}</span>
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
          <span>${escapeHtml(dict.certs.pdfLink)}</span>
          ${ICONS.ext}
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
    // Focus primary field on fine-pointer desktop only (avoids sudden mobile keyboard jump)
    if (window.matchMedia('(pointer: fine)').matches) {
      const firstInput = dialog.querySelector('input[name="name"]');
      if (firstInput) firstInput.focus();
    }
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
      closeBtn.focus();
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
     5. Accessible Form Validation + Submit State + Unsaved-Changes Guard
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
        hasUnsavedFormInput = true;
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

    const msgBox = form.querySelector('textarea[name="message"]');
    if (msgBox) {
      msgBox.addEventListener('input', () => {
        if (msgBox.value.trim()) hasUnsavedFormInput = true;
      });
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let firstInvalid = null;

      tracked.forEach((input) => {
        const ok = validateField(input);
        if (!ok && !firstInvalid) firstInvalid = input;
      });

      const status = form.querySelector('.form-status');
      const submitBtn = form.querySelector('button[type="submit"]');
      if (firstInvalid) {
        firstInvalid.focus();
        if (status) status.hidden = true;
        return;
      }

      const defaultLabel = window.BOLKAR_I18N[currentLang].contact.fields.submit;
      const sendingLabel = (PLACEHOLDERS[currentLang] || PLACEHOLDERS.tr).sending;

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = sendingLabel;
      }

      window.setTimeout(() => {
        hasUnsavedFormInput = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = defaultLabel;
        }
        if (status) {
          status.textContent = window.BOLKAR_I18N[currentLang].contact.successMsg;
          status.className = 'form-status form-status--success';
          status.hidden = false;
        }
        form.reset();
        renderFormOptions(window.BOLKAR_I18N[currentLang]);
      }, 320);
    });
  }

  /* ------------------------------------------------------------------------
     6. Header Shrink Fallback & WhatsApp FAB Scroll Reveal
     ------------------------------------------------------------------------ */
  function initScrollHandlers() {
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

      const dockTargets = [document.getElementById('contact'), document.querySelector('.site-footer')].filter(Boolean);
      if (dockTargets.length && 'IntersectionObserver' in window) {
        const visibleDockTargets = new Set();
        const dockObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) visibleDockTargets.add(entry.target);
              else visibleDockTargets.delete(entry.target);
            });
            fab.classList.toggle('is-docked-hidden', visibleDockTargets.size > 0);
          },
          { threshold: 0.08 }
        );
        dockTargets.forEach((el) => dockObserver.observe(el));
      }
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
    setLanguage(currentLang, false);
    initProductTabs();
    initMobileDrawer();
    initDialogLightDismissFallback();
    initAccessibleForm(document.getElementById('contact-quote-form'));
    initAccessibleForm(document.getElementById('modal-quote-form'));
    initScrollHandlers();

    window.addEventListener('beforeunload', (e) => {
      if (hasUnsavedFormInput) {
        e.preventDefault();
        e.returnValue = '';
      }
    });

    document.addEventListener('click', (e) => {
      const langBtn = e.target.closest('.lang-btn');
      if (langBtn) {
        setLanguage(langBtn.dataset.lang, true);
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
