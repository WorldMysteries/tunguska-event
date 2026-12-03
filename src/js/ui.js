/**
 * Общие UI-модули на чистом JavaScript:
 * — безопасный конструктор DOM-элементов
 * — мобильное меню
 * — доступное всплывающее окно (модальный диалог) с листанием событий
 * — генератор векторных научных схем для архивных карточек
 */

export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, val] of Object.entries(attrs)) {
    if (val === null || val === undefined) continue;
    if (key === 'className') {
      node.className = val;
    } else if (key === 'textContent') {
      node.textContent = val;
    } else if (key.startsWith('on') && typeof val === 'function') {
      node.addEventListener(key.slice(2).toLowerCase(), val);
    } else {
      node.setAttribute(key, String(val));
    }
  }
  const list = Array.isArray(children) ? children : [children];
  for (const child of list) {
    if (child === null || child === undefined) continue;
    if (typeof child === 'string' || typeof child === 'number') {
      node.appendChild(document.createTextNode(String(child)));
    } else {
      node.appendChild(child);
    }
  }
  return node;
}

export function initNavigation() {
  const toggleBtn = document.getElementById('mobile-menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  if (!toggleBtn || !drawer) return;

  toggleBtn.addEventListener('click', () => {
    const isOpen = drawer.classList.toggle('is-open');
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
  });
}

export function createImageWithFallback(src, alt, titleText) {
  const wrapper = el('div', { className: 'archival-image-slot' });
  const img = el('img', {
    src,
    alt: alt || titleText,
    loading: 'lazy',
    referrerpolicy: 'no-referrer',
  });

  const fallback = el('div', { className: 'image-fallback', 'aria-hidden': 'true' }, [
    el('span', { className: 'tabular-nums', textContent: 'АРХИВНАЯ ПЛАСТИНА' }),
    el('strong', { textContent: titleText }),
  ]);

  img.addEventListener('error', () => {
    const parent = wrapper.parentElement;
    if (parent) parent.classList.add('is-broken');
  });

  wrapper.appendChild(img);
  wrapper.appendChild(fallback);
  return wrapper;
}

export function createSvgPlate(type) {
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', '0 0 400 240');
  svg.setAttribute('class', 'card-svg-plate');
  svg.setAttribute('aria-hidden', 'true');

  const bg = document.createElementNS(svgNS, 'rect');
  bg.setAttribute('width', '400');
  bg.setAttribute('height', '240');
  bg.setAttribute('fill', '#EFEAE0');
  svg.appendChild(bg);

  // Subtle coordinate grid
  for (let x = 40; x < 400; x += 40) {
    const line = document.createElementNS(svgNS, 'line');
    line.setAttribute('x1', x);
    line.setAttribute('y1', '0');
    line.setAttribute('x2', x);
    line.setAttribute('y2', '240');
    line.setAttribute('stroke', '#DDD6C8');
    line.setAttribute('stroke-width', '1');
    svg.appendChild(line);
  }
  for (let y = 40; y < 240; y += 40) {
    const line = document.createElementNS(svgNS, 'line');
    line.setAttribute('x1', '0');
    line.setAttribute('y1', y);
    line.setAttribute('x2', '400');
    line.setAttribute('y2', y);
    line.setAttribute('stroke', '#DDD6C8');
    line.setAttribute('stroke-width', '1');
    svg.appendChild(line);
  }

  if (type === 'butterfly') {
    const wing1 = document.createElementNS(svgNS, 'path');
    wing1.setAttribute('d', 'M 200 120 C 150 55, 75 65, 65 120 C 75 175, 150 185, 200 120 Z');
    wing1.setAttribute('fill', 'rgba(154, 52, 18, 0.14)');
    wing1.setAttribute('stroke', '#9A3412');
    wing1.setAttribute('stroke-width', '1.5');
    svg.appendChild(wing1);

    const wing2 = document.createElementNS(svgNS, 'path');
    wing2.setAttribute('d', 'M 200 120 C 250 55, 325 65, 335 120 C 325 175, 250 185, 200 120 Z');
    wing2.setAttribute('fill', 'rgba(154, 52, 18, 0.14)');
    wing2.setAttribute('stroke', '#9A3412');
    wing2.setAttribute('stroke-width', '1.5');
    svg.appendChild(wing2);

    const axis = document.createElementNS(svgNS, 'line');
    axis.setAttribute('x1', '50');
    axis.setAttribute('y1', '120');
    axis.setAttribute('x2', '350');
    axis.setAttribute('y2', '120');
    axis.setAttribute('stroke', '#1C1917');
    axis.setAttribute('stroke-dasharray', '5 4');
    axis.setAttribute('stroke-width', '1.2');
    svg.appendChild(axis);

    const center = document.createElementNS(svgNS, 'circle');
    center.setAttribute('cx', '200');
    center.setAttribute('cy', '120');
    center.setAttribute('r', '5');
    center.setAttribute('fill', '#9A3412');
    svg.appendChild(center);
  } else if (type === 'seismogram') {
    const path = document.createElementNS(svgNS, 'path');
    path.setAttribute(
      'd',
      'M 20 120 L 90 120 L 105 95 L 118 148 L 132 52 L 146 188 L 160 72 L 175 162 L 192 98 L 210 138 L 228 112 L 246 126 L 380 120'
    );
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', '#9A3412');
    path.setAttribute('stroke-width', '2');
    svg.appendChild(path);

    const baseLine = document.createElementNS(svgNS, 'line');
    baseLine.setAttribute('x1', '20');
    baseLine.setAttribute('y1', '120');
    baseLine.setAttribute('x2', '380');
    baseLine.setAttribute('y2', '120');
    baseLine.setAttribute('stroke', '#57534E');
    baseLine.setAttribute('stroke-width', '1');
    baseLine.setAttribute('stroke-dasharray', '3 3');
    svg.appendChild(baseLine);
  } else if (type === 'trajectory') {
    const horizon = document.createElementNS(svgNS, 'path');
    horizon.setAttribute('d', 'M 0 185 Q 200 155 400 185');
    horizon.setAttribute('fill', 'none');
    horizon.setAttribute('stroke', '#1C1917');
    horizon.setAttribute('stroke-width', '1.5');
    svg.appendChild(horizon);

    const arc = document.createElementNS(svgNS, 'path');
    arc.setAttribute('d', 'M 30 45 Q 205 168 370 50');
    arc.setAttribute('fill', 'none');
    arc.setAttribute('stroke', '#9A3412');
    arc.setAttribute('stroke-width', '2.2');
    arc.setAttribute('stroke-dasharray', '6 4');
    svg.appendChild(arc);

    const peri = document.createElementNS(svgNS, 'circle');
    peri.setAttribute('cx', '200');
    peri.setAttribute('cy', '110');
    peri.setAttribute('r', '7');
    peri.setAttribute('fill', '#9A3412');
    svg.appendChild(peri);
  } else if (type === 'core') {
    const profile = document.createElementNS(svgNS, 'path');
    profile.setAttribute('d', 'M 40 70 L 140 70 L 185 185 L 215 185 L 260 70 L 360 70');
    profile.setAttribute('fill', 'none');
    profile.setAttribute('stroke', '#1C1917');
    profile.setAttribute('stroke-width', '2');
    svg.appendChild(profile);

    const water = document.createElementNS(svgNS, 'path');
    water.setAttribute('d', 'M 145 84 L 185 184 L 215 184 L 255 84 Z');
    water.setAttribute('fill', 'rgba(154, 52, 18, 0.15)');
    svg.appendChild(water);

    const drill = document.createElementNS(svgNS, 'line');
    drill.setAttribute('x1', '200');
    drill.setAttribute('y1', '36');
    drill.setAttribute('x2', '200');
    drill.setAttribute('y2', '208');
    drill.setAttribute('stroke', '#9A3412');
    drill.setAttribute('stroke-width', '1.5');
    drill.setAttribute('stroke-dasharray', '4 3');
    svg.appendChild(drill);
  } else {
    // Default concentric shockwave rings
    [22, 46, 70, 94].forEach((r, idx) => {
      const c = document.createElementNS(svgNS, 'circle');
      c.setAttribute('cx', '200');
      c.setAttribute('cy', '120');
      c.setAttribute('r', String(r));
      c.setAttribute('fill', 'none');
      c.setAttribute('stroke', idx === 0 ? '#9A3412' : '#78716C');
      c.setAttribute('stroke-width', idx === 0 ? '2' : '1.2');
      c.setAttribute('stroke-opacity', String(0.9 - idx * 0.18));
      svg.appendChild(c);
    });
    const dot = document.createElementNS(svgNS, 'circle');
    dot.setAttribute('cx', '200');
    dot.setAttribute('cy', '120');
    dot.setAttribute('r', '5');
    dot.setAttribute('fill', '#9A3412');
    svg.appendChild(dot);
  }

  return svg;
}

export class ModalController {
  constructor() {
    this.backdrop = document.getElementById('event-modal');
    if (!this.backdrop) return;

    this.kickerEl = document.getElementById('modal-kicker');
    this.titleEl = document.getElementById('modal-title');
    this.metaEl = document.getElementById('modal-meta');
    this.mediaEl = document.getElementById('modal-media');
    this.bodyTextEl = document.getElementById('modal-text');
    this.quoteWrapEl = document.getElementById('modal-quote-wrap');
    this.specsEl = document.getElementById('modal-specs');
    this.closeBtn = document.getElementById('modal-close-btn');
    this.prevBtn = document.getElementById('modal-prev-btn');
    this.nextBtn = document.getElementById('modal-next-btn');

    this.items = [];
    this.currentIndex = -1;
    this.lastFocusedElement = null;

    this.bindEvents();
  }

  bindEvents() {
    if (!this.backdrop) return;

    this.closeBtn?.addEventListener('click', () => this.close());
    this.backdrop.addEventListener('click', (e) => {
      if (e.target === this.backdrop) this.close();
    });

    document.addEventListener('keydown', (e) => {
      if (!this.backdrop.classList.contains('is-open')) return;
      if (e.key === 'Escape') {
        this.close();
      } else if (e.key === 'ArrowLeft' && this.items.length > 1) {
        this.navigate(-1);
      } else if (e.key === 'ArrowRight' && this.items.length > 1) {
        this.navigate(1);
      }
    });

    this.prevBtn?.addEventListener('click', () => this.navigate(-1));
    this.nextBtn?.addEventListener('click', () => this.navigate(1));
  }

  setCollection(items) {
    this.items = items || [];
  }

  openById(id, triggerEl = null) {
    const idx = this.items.findIndex((item) => item.id === id);
    if (idx === -1) return;
    this.lastFocusedElement = triggerEl || document.activeElement;
    this.renderIndex(idx);
    this.backdrop.classList.add('is-open');
    this.backdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    this.closeBtn?.focus();
  }

  navigate(delta) {
    if (!this.items.length) return;
    const nextIdx = (this.currentIndex + delta + this.items.length) % this.items.length;
    this.renderIndex(nextIdx);
  }

  renderIndex(idx) {
    const item = this.items[idx];
    if (!item) return;
    this.currentIndex = idx;

    if (this.kickerEl) {
      const parts = [item.accession, item.dateLabel].filter(Boolean);
      this.kickerEl.textContent = parts.join(' · ');
    }
    if (this.titleEl) {
      this.titleEl.textContent = item.title;
    }
    if (this.metaEl) {
      const metaParts = [
        item.categoryLabel || item.statusLabel || item.leader,
        item.location || item.zoneName || item.probability,
      ].filter(Boolean);
      this.metaEl.textContent = metaParts.join(' · ');
    }

    if (this.mediaEl) {
      this.mediaEl.innerHTML = '';
      this.mediaEl.classList.remove('is-broken');
      if (item.image) {
        this.mediaEl.style.display = 'block';
        this.mediaEl.appendChild(createImageWithFallback(item.image, item.imageAlt || item.title, item.title));
      } else if (item.svgType) {
        this.mediaEl.style.display = 'block';
        this.mediaEl.appendChild(createSvgPlate(item.svgType));
      } else {
        this.mediaEl.style.display = 'none';
      }
    }

    if (this.bodyTextEl) {
      this.bodyTextEl.textContent = item.details || item.summary || '';
    }

    if (this.quoteWrapEl) {
      this.quoteWrapEl.innerHTML = '';
      if (item.quote) {
        const bq = el('blockquote', { className: 'pull-quote' }, [
          `«${item.quote}»`,
          item.quoteAuthor ? el('cite', { textContent: item.quoteAuthor }) : null,
        ]);
        this.quoteWrapEl.appendChild(bq);
      } else if (item.pros && item.cons) {
        const prosP = el('p', { className: 'modal-text' }, [
          el('strong', { textContent: 'Сильные стороны модели: ' }),
          item.pros,
        ]);
        const consP = el('p', { className: 'modal-text' }, [
          el('strong', { textContent: 'Ограничения и вопросы: ' }),
          item.cons,
        ]);
        this.quoteWrapEl.appendChild(prosP);
        this.quoteWrapEl.appendChild(consP);
      }
    }

    if (this.specsEl) {
      this.specsEl.innerHTML = '';
      const specs = item.specs || [];
      if (specs.length) {
        this.specsEl.style.display = 'grid';
        for (const s of specs) {
          const itemNode = el('div', { className: 'modal-spec-item' }, [
            el('dt', { textContent: s.label }),
            el('dd', { textContent: s.value }),
          ]);
          this.specsEl.appendChild(itemNode);
        }
      } else {
        this.specsEl.style.display = 'none';
      }
    }

    if (this.prevBtn && this.nextBtn) {
      const showNav = this.items.length > 1;
      this.prevBtn.style.display = showNav ? 'inline-flex' : 'none';
      this.nextBtn.style.display = showNav ? 'inline-flex' : 'none';
    }
  }

  close() {
    if (!this.backdrop) return;
    this.backdrop.classList.remove('is-open');
    this.backdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (this.lastFocusedElement && typeof this.lastFocusedElement.focus === 'function') {
      this.lastFocusedElement.focus();
    }
  }
}
