/**
 * ui.js
 * ─────────────────────────────────────────────
 * Reusable UI helpers:
 *   - Movie card builder
 *   - Skeleton grids
 *   - Toast notifications
 *   - Back-to-top button
 *   - Header scroll behaviour
 *   - Hamburger menu
 *   - Debounce utility
 *   - Lazy image loading
 * ─────────────────────────────────────────────
 */

const UI = (() => {

  /* ── Utility: debounce ─────────────────────── */
  /**
   * Returns a debounced version of fn that waits `delay` ms
   * after the last call before executing.
   */
  function debounce(fn, delay = 300) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  }

  /* ── Determine page base path (for links) ──── */
  function isSubpage() {
    return window.location.pathname.includes('/pages/');
  }
  function detailPath(id) {
    return isSubpage()
      ? `movie.html?id=${id}`
      : `pages/movie.html?id=${id}`;
  }

  /* ── Movie Card ─────────────────────────────── */
  /**
   * Builds and returns a movie card DOM element.
   * @param {Object} movie  - TMDb movie object
   * @param {number} index  - position in grid (for stagger animation)
   */
  function createMovieCard(movie, index = 0) {
    const isFav = FAVORITES.has(movie.id);
    const year  = movie.release_date ? movie.release_date.slice(0, 4) : 'N/A';
    const rating = movie.vote_average ? movie.vote_average.toFixed(1) : '—';

    const card = document.createElement('article');
    card.className = 'movie-card';
    card.style.animationDelay = `${Math.min(index * 50, 400)}ms`;
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', `View ${movie.title}`);

    card.innerHTML = `
      <div class="movie-card__poster-wrap">
        <img
          class="movie-card__poster"
          src="${API.posterUrl(movie.poster_path)}"
          alt="${movie.title} poster"
          loading="lazy"
        />
        <div class="rating-badge">★ ${rating}</div>

        <div class="movie-card__overlay">
          <div class="movie-card__overlay-actions">
            <button
              class="btn-icon ${isFav ? 'is-fav' : ''}"
              data-id="${movie.id}"
              aria-label="${isFav ? 'Remove from watchlist' : 'Add to watchlist'}"
              title="${isFav ? 'Remove from watchlist' : 'Add to watchlist'}"
            >
              ${isFav ? '♥' : '♡'}
            </button>
            <button
              class="btn-icon btn-icon--play"
              data-id="${movie.id}"
              aria-label="View details"
              title="View details"
            >▶</button>
          </div>
        </div>
      </div>
      <div class="movie-card__body">
        <p class="movie-card__title">${movie.title}</p>
        <p class="movie-card__year">${year}</p>
      </div>
    `;

    /* Navigate to details on card click (but not on action buttons) */
    card.addEventListener('click', (e) => {
      if (e.target.closest('.btn-icon')) return;
      window.location.href = detailPath(movie.id);
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') window.location.href = detailPath(movie.id);
    });

    /* Favourite toggle */
    const favBtn = card.querySelector('[data-id].btn-icon:first-child');
    favBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const added = FAVORITES.toggle(movie);
      favBtn.classList.toggle('is-fav', added);
      favBtn.textContent = added ? '♥' : '♡';
      favBtn.title = added ? 'Remove from watchlist' : 'Add to watchlist';
      showToast(added ? `Added "${movie.title}" to watchlist` : `Removed "${movie.title}" from watchlist`);
    });

    /* Play button */
    card.querySelector('.btn-icon--play').addEventListener('click', (e) => {
      e.stopPropagation();
      window.location.href = detailPath(movie.id);
    });

    return card;
  }

  /* ── Skeleton Card ──────────────────────────── */
  function createSkeletonCard() {
    const el = document.createElement('div');
    el.className = 'skeleton-card';
    el.innerHTML = `
      <div class="skeleton-card__poster"></div>
      <div class="skeleton-card__body">
        <div class="skeleton-card__line"></div>
        <div class="skeleton-card__line"></div>
      </div>
    `;
    return el;
  }

  /** Inject N skeleton cards into a grid */
  function showSkeletons(gridEl, count = 10) {
    gridEl.innerHTML = '';
    for (let i = 0; i < count; i++) {
      gridEl.appendChild(createSkeletonCard());
    }
  }

  /* ── Error State ────────────────────────────── */
  function showError(gridEl, message = 'Something went wrong.') {
    gridEl.innerHTML = `
      <div class="error-state" style="grid-column:1/-1">
        <div class="error-state__icon">⚠️</div>
        <h3>${message}</h3>
        <p>Please try again later.</p>
      </div>
    `;
  }

  /** Empty search result state */
  function showNoResults(gridEl, query = '') {
    gridEl.innerHTML = `
      <div class="error-state" style="grid-column:1/-1">
        <div class="error-state__icon">🎬</div>
        <h3>No results found${query ? ` for "${query}"` : ''}</h3>
        <p>Try a different search term.</p>
      </div>
    `;
  }

  /* ── Toast ──────────────────────────────────── */
  let toastTimer;
  function showToast(message, duration = 2500) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add('show');
    toastTimer = setTimeout(() => toast.classList.remove('show'), duration);
  }

  /* ── Pagination ─────────────────────────────── */
  /**
   * Renders pagination controls into paginationEl.
   * @param {HTMLElement} paginationEl
   * @param {number} currentPage
   * @param {number} totalPages
   * @param {Function} onPageChange  - called with new page number
   */
  function renderPagination(paginationEl, currentPage, totalPages, onPageChange) {
    paginationEl.innerHTML = '';
    if (totalPages <= 1) return;

    const maxVisible = 5;
    let start = Math.max(1, currentPage - 2);
    let end   = Math.min(totalPages, start + maxVisible - 1);
    if (end - start < maxVisible - 1) start = Math.max(1, end - maxVisible + 1);

    /* Prev button */
    const prev = makePageBtn('←', currentPage <= 1);
    prev.addEventListener('click', () => onPageChange(currentPage - 1));
    paginationEl.appendChild(prev);

    /* First page + ellipsis */
    if (start > 1) {
      paginationEl.appendChild(makePageBtn(1, false, currentPage === 1, () => onPageChange(1)));
      if (start > 2) paginationEl.appendChild(makeEllipsis());
    }

    /* Page numbers */
    for (let p = start; p <= end; p++) {
      const btn = makePageBtn(p, false, p === currentPage, () => onPageChange(p));
      paginationEl.appendChild(btn);
    }

    /* Last page + ellipsis */
    if (end < totalPages) {
      if (end < totalPages - 1) paginationEl.appendChild(makeEllipsis());
      paginationEl.appendChild(makePageBtn(totalPages, false, currentPage === totalPages, () => onPageChange(totalPages)));
    }

    /* Next button */
    const next = makePageBtn('→', currentPage >= totalPages);
    next.addEventListener('click', () => onPageChange(currentPage + 1));
    paginationEl.appendChild(next);
  }

  function makePageBtn(label, disabled, active = false, onClick = null) {
    const btn = document.createElement('button');
    btn.className = `pagination__btn${active ? ' active' : ''}`;
    btn.textContent = label;
    btn.disabled = disabled;
    if (onClick && !disabled) btn.addEventListener('click', onClick);
    return btn;
  }
  function makeEllipsis() {
    const span = document.createElement('span');
    span.textContent = '…';
    span.style.cssText = 'color:var(--text-muted);padding:0 0.25rem;';
    return span;
  }

  /* ── Header scroll effect ───────────────────── */
  function initHeader() {
    const header = document.getElementById('header');
    if (!header) return;
    window.addEventListener('scroll', () => {
      header.classList.toggle('scrolled', window.scrollY > 60);
    }, { passive: true });
  }

  /* ── Back-to-top ────────────────────────────── */
  function initBackToTop() {
    const btn = document.getElementById('backToTop');
    if (!btn) return;
    window.addEventListener('scroll', () => {
      btn.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* ── Hamburger menu ─────────────────────────── */
  function initHamburger() {
    const btn = document.getElementById('hamburger');
    const nav = document.querySelector('.nav');
    if (!btn || !nav) return;
    btn.addEventListener('click', () => {
      btn.classList.toggle('open');
      nav.classList.toggle('open');
    });
  }

  /* ── Search bar (shared) ────────────────────── */
  function initSearchBar() {
    const input    = document.getElementById('searchInput');
    const btn      = document.getElementById('searchBtn');
    const dropdown = document.getElementById('searchDropdown');
    if (!input) return;

    /* Navigate on button click / enter */
    function doSearch() {
      const q = input.value.trim();
      if (!q) return;
      const base = isSubpage() ? '../index.html' : 'index.html';
      window.location.href = `${base}?q=${encodeURIComponent(q)}`;
    }
    btn?.addEventListener('click', doSearch);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') doSearch(); });

    /* Autocomplete suggestions */
    const suggest = debounce(async (q) => {
      if (!q || q.length < 2) { closeDropdown(); return; }
      try {
        const data = await API.searchMovies(q, 1);
        renderDropdown(data.results.slice(0, 6));
      } catch { closeDropdown(); }
    }, 300);

    input.addEventListener('input', () => suggest(input.value.trim()));
    input.addEventListener('focus', () => { if (input.value.trim().length > 1) suggest(input.value.trim()); });
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.search-bar')) closeDropdown();
    });

    function renderDropdown(movies) {
      if (!movies.length) { closeDropdown(); return; }
      dropdown.innerHTML = '';
      movies.forEach(m => {
        const li = document.createElement('li');
        const year = m.release_date ? m.release_date.slice(0,4) : '';
        li.innerHTML = `
          <img src="${API.posterUrl(m.poster_path, 'w92')}" alt="${m.title}" />
          <span>${m.title}</span>
          <small>${year}</small>
        `;
        li.addEventListener('click', () => {
          window.location.href = isSubpage()
            ? `movie.html?id=${m.id}`
            : `pages/movie.html?id=${m.id}`;
        });
        dropdown.appendChild(li);
      });
      dropdown.classList.add('open');
    }
    function closeDropdown() {
      dropdown.classList.remove('open');
      dropdown.innerHTML = '';
    }
  }

  /* ── Init all shared behaviours ─────────────── */
  function init() {
    initHeader();
    initBackToTop();
    initHamburger();
    initSearchBar();
  }

  document.addEventListener('DOMContentLoaded', init);

  return {
    createMovieCard,
    showSkeletons,
    showError,
    showNoResults,
    showToast,
    renderPagination,
    debounce,
    detailPath,
    isSubpage,
  };
})();
