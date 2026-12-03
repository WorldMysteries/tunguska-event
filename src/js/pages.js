/**
 * Контроллер дополнительных HTML-страниц:
 * — hypotheses.html (Гипотезы и белые пятна)
 * — expeditions.html (Экспедиции и интерактивная карта эпицентра)
 * — archive.html (Первоисточники, поиск и таблица параметров)
 */

import {
  TIMELINE_EVENTS,
  HYPOTHESES_DATA,
  WHITE_SPOTS,
  EXPEDITIONS_DATA,
  MAP_ZONES,
  ARCHIVE_RECORDS,
  PHYSICAL_METRICS_TABLE,
} from './data.js';
import {
  el,
  initNavigation,
  createImageWithFallback,
  createSvgPlate,
  ModalController,
} from './ui.js';

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();

  const pageType = document.body.dataset.page;
  const modal = new ModalController();

  // Общая кнопка в шапке «Хроника 30 июня» открывает главное событие
  const headerCtaBtn = document.getElementById('open-1908-modal-btn');
  const mobileCtaBtn = document.getElementById('mobile-open-1908-btn');
  const openJune30 = (e) => {
    modal.setCollection(TIMELINE_EVENTS);
    modal.openById('evt-1908-june-30-blast', e.currentTarget);
  };
  headerCtaBtn?.addEventListener('click', openJune30);
  mobileCtaBtn?.addEventListener('click', openJune30);

  if (pageType === 'hypotheses') {
    initHypothesesPage(modal);
  } else if (pageType === 'expeditions') {
    initExpeditionsPage(modal);
  } else if (pageType === 'archive') {
    initArchivePage(modal);
  }
});

function initHypothesesPage(modal) {
  const grid = document.getElementById('hypotheses-grid');
  const whiteSpotsGrid = document.getElementById('white-spots-grid');
  const filterTabs = document.querySelectorAll('.filter-tab[data-hyp-filter]');
  let activeFilter = 'all';

  function getFiltered() {
    if (activeFilter === 'cosmic') {
      return HYPOTHESES_DATA.filter((h) =>
        ['hyp-stony-asteroid', 'hyp-icy-comet', 'hyp-ricochet'].includes(h.id)
      );
    }
    if (activeFilter === 'alt') {
      return HYPOTHESES_DATA.filter((h) =>
        ['hyp-tectonic-degassing', 'hyp-exotic-white-spots'].includes(h.id)
      );
    }
    return HYPOTHESES_DATA;
  }

  function renderHypotheses() {
    if (!grid) return;
    const list = getFiltered();
    grid.innerHTML = '';

    list.forEach((hyp) => {
      const mediaWrap = el('div', { className: 'card-media' });
      if (hyp.image) {
        mediaWrap.appendChild(createImageWithFallback(hyp.image, hyp.title, hyp.title));
      } else {
        mediaWrap.appendChild(createSvgPlate(hyp.id === 'hyp-ricochet' ? 'trajectory' : 'shockwave'));
      }

      const btn = el('button', {
        type: 'button',
        className: 'card-action-btn',
        textContent: 'Аргументы и факты →',
        onClick: (e) => {
          modal.setCollection(list);
          modal.openById(hyp.id, e.currentTarget);
        },
      });

      const card = el('article', { className: 'archival-card', 'data-id': hyp.id }, [
        mediaWrap,
        el('div', { className: 'card-body' }, [
          el('div', { className: 'card-meta-line' }, [
            el('span', { className: 'card-meta-date', textContent: hyp.statusLabel }),
            el('span', { 'aria-hidden': 'true', textContent: '·' }),
            el('span', { textContent: hyp.probability }),
          ]),
          el('h3', { className: 'card-title', textContent: hyp.title }),
          el('p', { className: 'card-summary', textContent: hyp.summary }),
          el('div', { className: 'card-footer' }, [
            el('span', { className: 'card-accession', textContent: hyp.accession }),
            btn,
          ]),
        ]),
      ]);
      grid.appendChild(card);
    });
  }

  if (whiteSpotsGrid) {
    whiteSpotsGrid.innerHTML = '';
    WHITE_SPOTS.forEach((ws) => {
      const btn = el('button', {
        type: 'button',
        className: 'card-action-btn',
        textContent: 'Открыть разбор →',
        onClick: (e) => {
          modal.setCollection(WHITE_SPOTS);
          modal.openById(ws.id, e.currentTarget);
        },
      });

      const card = el('article', { className: 'archival-card', 'data-id': ws.id }, [
        el('div', { className: 'card-body' }, [
          el('div', { className: 'card-meta-line' }, [
            el('span', { className: 'card-meta-date', textContent: ws.dateLabel }),
            el('span', { 'aria-hidden': 'true', textContent: '·' }),
            el('span', { textContent: ws.categoryLabel }),
          ]),
          el('h3', { className: 'card-title', textContent: ws.title }),
          el('p', { className: 'card-summary', textContent: ws.summary }),
          el('div', { className: 'card-footer' }, [
            el('span', { className: 'card-accession', textContent: ws.accession }),
            btn,
          ]),
        ]),
      ]);
      whiteSpotsGrid.appendChild(card);
    });
  }

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      activeFilter = tab.dataset.hypFilter || 'all';
      filterTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-pressed', String(active));
      });
      renderHypotheses();
    });
  });

  renderHypotheses();
}

function initExpeditionsPage(modal) {
  const grid = document.getElementById('expeditions-grid');
  const hotspots = document.querySelectorAll('.map-hotspot[data-zone]');
  const readoutTitle = document.getElementById('map-zone-title');
  const readoutCoords = document.getElementById('map-zone-coords');
  const readoutDesc = document.getElementById('map-zone-desc');

  function selectMapZone(zoneId) {
    const zone = MAP_ZONES.find((z) => z.id === zoneId) || MAP_ZONES[0];
    hotspots.forEach((hs) => {
      hs.classList.toggle('is-active', hs.dataset.zone === zone.id);
    });
    if (readoutTitle) readoutTitle.textContent = zone.label;
    if (readoutCoords) readoutCoords.textContent = zone.coords;
    if (readoutDesc) readoutDesc.textContent = zone.description;

    document.querySelectorAll('#expeditions-grid .archival-card').forEach((card) => {
      card.classList.toggle('is-highlighted', card.dataset.zone === zone.id);
    });
  }

  hotspots.forEach((hs) => {
    hs.addEventListener('click', () => {
      selectMapZone(hs.dataset.zone);
    });
    hs.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectMapZone(hs.dataset.zone);
      }
    });
  });

  if (grid) {
    grid.innerHTML = '';
    EXPEDITIONS_DATA.forEach((exp) => {
      const mediaWrap = el('div', { className: 'card-media' });
      if (exp.image) {
        mediaWrap.appendChild(createImageWithFallback(exp.image, exp.title, exp.title));
      } else {
        mediaWrap.appendChild(createSvgPlate(exp.zoneId === 'cheko' ? 'core' : 'butterfly'));
      }

      const openBtn = el('button', {
        type: 'button',
        className: 'card-action-btn',
        textContent: 'Полевой отчёт →',
        onClick: (e) => {
          selectMapZone(exp.zoneId);
          modal.setCollection(EXPEDITIONS_DATA);
          modal.openById(exp.id, e.currentTarget);
        },
      });

      const card = el(
        'article',
        {
          className: 'archival-card',
          'data-id': exp.id,
          'data-zone': exp.zoneId,
        },
        [
          mediaWrap,
          el('div', { className: 'card-body' }, [
            el('div', { className: 'card-meta-line' }, [
              el('span', { className: 'card-meta-date', textContent: exp.dateLabel }),
              el('span', { 'aria-hidden': 'true', textContent: '·' }),
              el('span', { textContent: exp.leader }),
            ]),
            el('h3', { className: 'card-title', textContent: exp.title }),
            el('p', { className: 'card-summary', textContent: exp.summary }),
            el('div', { className: 'card-footer' }, [
              el('span', { className: 'card-accession', textContent: exp.accession }),
              openBtn,
            ]),
          ]),
        ]
      );
      grid.appendChild(card);
    });
  }

  selectMapZone('epicenter');
}

function initArchivePage(modal) {
  const grid = document.getElementById('archive-grid');
  const searchInput = document.getElementById('archive-search');
  const filterTabs = document.querySelectorAll('.filter-tab[data-doc-filter]');
  const metricsBody = document.getElementById('metrics-table-body');

  let activeCategory = 'all';
  let queryText = '';

  function getFilteredDocs() {
    return ARCHIVE_RECORDS.filter((doc) => {
      const matchesCat = activeCategory === 'all' || doc.category === activeCategory;
      const q = queryText.trim().toLowerCase();
      const matchesText =
        !q ||
        doc.title.toLowerCase().includes(q) ||
        doc.summary.toLowerCase().includes(q) ||
        doc.location.toLowerCase().includes(q);
      return matchesCat && matchesText;
    });
  }

  function renderDocs() {
    if (!grid) return;
    const docs = getFilteredDocs();
    grid.innerHTML = '';

    if (!docs.length) {
      grid.appendChild(
        el('div', {
          className: 'empty-state',
          textContent: 'По вашему запросу архивных документов не найдено.',
        })
      );
      return;
    }

    docs.forEach((doc) => {
      const btn = el('button', {
        type: 'button',
        className: 'card-action-btn',
        textContent: 'Читать документ →',
        onClick: (e) => {
          modal.setCollection(docs);
          modal.openById(doc.id, e.currentTarget);
        },
      });

      const card = el('article', { className: 'archival-card', 'data-id': doc.id }, [
        el('div', { className: 'card-body' }, [
          el('div', { className: 'card-meta-line' }, [
            el('span', { className: 'card-meta-date', textContent: doc.dateLabel }),
            el('span', { 'aria-hidden': 'true', textContent: '·' }),
            el('span', { textContent: doc.categoryLabel }),
            el('span', { 'aria-hidden': 'true', textContent: '·' }),
            el('span', { textContent: doc.location }),
          ]),
          el('h3', { className: 'card-title', textContent: doc.title }),
          el('p', { className: 'card-summary', textContent: doc.summary }),
          el('div', { className: 'card-footer' }, [
            el('span', { className: 'card-accession', textContent: doc.accession }),
            btn,
          ]),
        ]),
      ]);
      grid.appendChild(card);
    });
  }

  if (metricsBody) {
    metricsBody.innerHTML = '';
    PHYSICAL_METRICS_TABLE.forEach((row) => {
      metricsBody.appendChild(
        el('tr', {}, [
          el('td', { textContent: row.param }),
          el('td', { className: 'tabular-nums', textContent: row.value }),
          el('td', { textContent: row.source }),
        ])
      );
    });
  }

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      activeCategory = tab.dataset.docFilter || 'all';
      filterTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-pressed', String(active));
      });
      renderDocs();
    });
  });

  searchInput?.addEventListener('input', (e) => {
    queryText = e.target.value || '';
    renderDocs();
  });

  renderDocs();
}
