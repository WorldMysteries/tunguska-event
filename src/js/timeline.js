/**
 * Логика главной страницы (index.html):
 * — горизонтальная прокручиваемая шкала таймлайна (колесо мыши, перетаскивание, кнопки)
 * — фильтрация ключевых событий по категориям
 * — динамическая генерация архивных карточек событий
 * — всплывающие окна для каждой даты
 */

import { TIMELINE_EVENTS } from './data.js';
import {
  el,
  initNavigation,
  createImageWithFallback,
  createSvgPlate,
  ModalController,
} from './ui.js';

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();

  const modal = new ModalController();
  modal.setCollection(TIMELINE_EVENTS);

  const railTrack = document.getElementById('timeline-scroll-track');
  const cardsGrid = document.getElementById('timeline-cards-grid');
  const statusEl = document.getElementById('rail-status-text');
  const progressFill = document.getElementById('rail-progress-fill');
  const prevRailBtn = document.getElementById('rail-prev-btn');
  const nextRailBtn = document.getElementById('rail-next-btn');
  const filterButtons = document.querySelectorAll('.filter-tab[data-filter]');
  const headerCtaBtn = document.getElementById('open-1908-modal-btn');
  const mobileCtaBtn = document.getElementById('mobile-open-1908-btn');
  const heroExploreBtn = document.getElementById('hero-explore-btn');

  let activeFilter = 'all';
  let selectedId = TIMELINE_EVENTS[0].id;

  function getFilteredEvents() {
    if (activeFilter === 'all') return TIMELINE_EVENTS;
    return TIMELINE_EVENTS.filter((evt) => evt.category === activeFilter);
  }

  function updateRailProgress() {
    if (!railTrack || !progressFill) return;
    const maxScroll = railTrack.scrollWidth - railTrack.clientWidth;
    if (maxScroll <= 0) {
      progressFill.style.width = '100%';
      return;
    }
    const pct = Math.min(100, Math.max(12, ((railTrack.scrollLeft / maxScroll) * 88) + 12));
    progressFill.style.width = `${pct}%`;
  }

  function selectEvent(id, openModal = false, triggerEl = null) {
    selectedId = id;
    document.querySelectorAll('.timeline-node').forEach((node) => {
      node.classList.toggle('is-selected', node.dataset.id === id);
    });
    document.querySelectorAll('.archival-card').forEach((card) => {
      card.classList.toggle('is-highlighted', card.dataset.id === id);
    });
    if (openModal) {
      modal.openById(id, triggerEl);
    }
  }

  function renderTimeline() {
    const events = getFilteredEvents();
    modal.setCollection(events);

    if (statusEl) {
      statusEl.textContent = `Событий в ленте: ${events.length} · 1908–2024`;
    }

    if (railTrack) {
      railTrack.innerHTML = '';
      events.forEach((evt) => {
        const nodeBtn = el(
          'button',
          {
            type: 'button',
            className: `timeline-node${evt.id === selectedId ? ' is-selected' : ''}`,
            'data-id': evt.id,
            onClick: (e) => {
              selectEvent(evt.id, true, e.currentTarget);
            },
          },
          [
            el('span', { className: 'timeline-node-date', textContent: evt.shortDate }),
            el('h3', { className: 'timeline-node-title', textContent: evt.title }),
            el('span', { className: 'timeline-node-meta', textContent: evt.categoryLabel }),
          ]
        );
        railTrack.appendChild(nodeBtn);
      });
      railTrack.scrollLeft = 0;
      requestAnimationFrame(updateRailProgress);
    }

    if (cardsGrid) {
      cardsGrid.innerHTML = '';
      if (!events.length) {
        cardsGrid.appendChild(
          el('div', { className: 'empty-state', textContent: 'По выбранному фильтру событий не найдено.' })
        );
        return;
      }

      events.forEach((evt) => {
        const mediaWrap = el('div', { className: 'card-media' });
        if (evt.image) {
          mediaWrap.appendChild(createImageWithFallback(evt.image, evt.imageAlt, evt.title));
        } else {
          mediaWrap.appendChild(createSvgPlate(evt.svgType || 'shockwave'));
        }

        const openCardBtn = el('button', {
          type: 'button',
          className: 'card-action-btn',
          textContent: 'Открыть дату →',
          onClick: (e) => {
            selectEvent(evt.id, true, e.currentTarget);
          },
        });

        const card = el(
          'article',
          {
            className: `archival-card${evt.id === selectedId ? ' is-highlighted' : ''}`,
            'data-id': evt.id,
          },
          [
            mediaWrap,
            el('div', { className: 'card-body' }, [
              el('div', { className: 'card-meta-line' }, [
                el('span', { className: 'card-meta-date', textContent: evt.dateLabel }),
                el('span', { 'aria-hidden': 'true', textContent: '·' }),
                el('span', { textContent: evt.categoryLabel }),
              ]),
              el('h3', { className: 'card-title', textContent: evt.title }),
              el('p', { className: 'card-summary', textContent: evt.summary }),
              el('div', { className: 'card-footer' }, [
                el('span', { className: 'card-accession', textContent: evt.accession }),
                openCardBtn,
              ]),
            ]),
          ]
        );

        cardsGrid.appendChild(card);
      });
    }
  }

  // Filter tabs
  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.filter || 'all';
      filterButtons.forEach((b) => {
        const isCurrent = b === btn;
        b.classList.toggle('is-active', isCurrent);
        b.setAttribute('aria-pressed', String(isCurrent));
      });
      renderTimeline();
    });
  });

  // Rail scroll controls (buttons + drag + horizontal wheel)
  if (railTrack) {
    railTrack.addEventListener('scroll', updateRailProgress, { passive: true });

    prevRailBtn?.addEventListener('click', () => {
      railTrack.scrollBy({ left: -320, behavior: 'smooth' });
    });

    nextRailBtn?.addEventListener('click', () => {
      railTrack.scrollBy({ left: 320, behavior: 'smooth' });
    });

    let isDown = false;
    let startX = 0;
    let scrollLeftStart = 0;

    railTrack.addEventListener('mousedown', (e) => {
      if (e.target.closest('button')) return;
      isDown = true;
      startX = e.pageX - railTrack.offsetLeft;
      scrollLeftStart = railTrack.scrollLeft;
    });

    window.addEventListener('mouseup', () => {
      isDown = false;
    });

    railTrack.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - railTrack.offsetLeft;
      const walk = (x - startX) * 1.3;
      railTrack.scrollLeft = scrollLeftStart - walk;
    });
  }

  // Direct modal shortcuts
  const openFlagship = (e) => {
    modal.setCollection(TIMELINE_EVENTS);
    modal.openById('evt-1908-june-30-blast', e.currentTarget);
  };
  headerCtaBtn?.addEventListener('click', openFlagship);
  mobileCtaBtn?.addEventListener('click', openFlagship);
  heroExploreBtn?.addEventListener('click', () => {
    document.getElementById('timeline-section')?.scrollIntoView({ behavior: 'smooth' });
  });

  renderTimeline();
});
