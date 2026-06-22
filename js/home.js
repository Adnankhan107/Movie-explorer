/**
 * home.js
 * ─────────────────────────────────────────────
 * Logic for the homepage (index.html):
 *   1. Reads ?q= param → shows search results
 *   2. Otherwise → loads hero + trending movies
 *   3. Genre filter pills
 *   4. Pagination for both views
 * ─────────────────────────────────────────────
 */

document.addEventListener('DOMContentLoaded', async () => {

  /* ── State ──────────────────────────────────── */
  let currentPage   = 1;
  let totalPages    = 1;
  let activeGenreId = 0;     // 0 = All
  let activeQuery   = '';    // non-empty = search mode
  let heroMovies    = [];    // first page of trending, used for hero carousel

  /* ── DOM refs ───────────────────────────────── */
  const trendingSection      = document.getElementById('trendingSection');
  const searchResultsSection = document.getElementById('searchResultsSection');
  const trendingGrid         = document.getElementById('trendingGrid');
  const searchResultsGrid    = document.getElementById('searchResultsGrid');
  const searchQueryLabel     = document.getElementById('searchQueryLabel');
  const trendingPagination   = document.getElementById('trendingPagination');
  const searchPagination     = document.getElementById('searchPagination');
  const genrePills           = document.getElementById('genrePills');
  const heroBg               = document.getElementById('heroBg');
  const heroContent          = document.getElementById('heroContent');
  const searchInput          = document.getElementById('searchInput');

  /* ── Check URL for search query ─────────────── */
  const params = new URLSearchParams(window.location.search);
  activeQuery = params.get('q') || '';
  if (activeQuery && searchInput) searchInput.value = activeQuery;

  /* ── Entry point ────────────────────────────── */
  if (activeQuery) {
    showSearchResults(activeQuery, 1);
  } else {
    loadGenres();
    loadTrending(1);
  }

  /* ── GENRES ─────────────────────────────────── */
  async function loadGenres() {
    try {
      const data = await API.getGenres();
      data.genres.forEach(g => {
        const btn = document.createElement('button');
        btn.className = 'pill';
        btn.textContent = g.name;
        btn.dataset.genre = g.id;
        btn.addEventListener('click', () => selectGenre(g.id, btn));
        genrePills.appendChild(btn);
      });
    } catch {
      // Genre pills are decorative — fail silently
    }
  }

  function selectGenre(genreId, clickedBtn) {
    // Update active pill
    genrePills.querySelectorAll('.pill').forEach(p => p.classList.remove('pill--active'));
    clickedBtn.classList.add('pill--active');
    activeGenreId = genreId;
    currentPage   = 1;

    if (genreId === 0) {
      loadTrending(1);
    } else {
      loadByGenre(genreId, 1);
    }
  }

  /* ── TRENDING ───────────────────────────────── */
  async function loadTrending(page) {
    UI.showSkeletons(trendingGrid, 12);
    try {
      const data = await API.getTrending(page);
      totalPages  = Math.min(data.total_pages, 500); // TMDb caps at 500
      currentPage = page;

      // Render hero from first page
      if (page === 1) {
        heroMovies = data.results;
        renderHero(heroMovies[0]);
        startHeroCarousel();
      }

      renderMovieGrid(trendingGrid, data.results);
      UI.renderPagination(trendingPagination, currentPage, totalPages, (p) => {
        loadTrending(p);
        window.scrollTo({ top: trendingSection.offsetTop - 90, behavior: 'smooth' });
      });
    } catch (err) {
      UI.showError(trendingGrid, err.message);
    }
  }

  /* ── GENRE BROWSE ───────────────────────────── */
  async function loadByGenre(genreId, page) {
    UI.showSkeletons(trendingGrid, 12);
    try {
      const data = await API.getByGenre(genreId, page);
      totalPages  = Math.min(data.total_pages, 500);
      currentPage = page;
      renderMovieGrid(trendingGrid, data.results);
      UI.renderPagination(trendingPagination, currentPage, totalPages, (p) => {
        loadByGenre(genreId, p);
        window.scrollTo({ top: trendingSection.offsetTop - 90, behavior: 'smooth' });
      });
    } catch (err) {
      UI.showError(trendingGrid, err.message);
    }
  }

  /* ── SEARCH ─────────────────────────────────── */
  async function showSearchResults(query, page) {
    // Show search section, hide trending
    trendingSection.style.display      = 'none';
    searchResultsSection.style.display = 'block';
    document.getElementById('genreSection').style.display = 'none';
    document.getElementById('hero').style.display = 'none';

    searchQueryLabel.textContent = `for "${query}"`;
    UI.showSkeletons(searchResultsGrid, 12);

    try {
      const data = await API.searchMovies(query, page);
      totalPages  = Math.min(data.total_pages, 500);
      currentPage = page;

      if (!data.results.length) {
        UI.showNoResults(searchResultsGrid, query);
        searchPagination.innerHTML = '';
        return;
      }

      renderMovieGrid(searchResultsGrid, data.results);
      UI.renderPagination(searchPagination, currentPage, totalPages, (p) => {
        showSearchResults(query, p);
        window.scrollTo({ top: searchResultsSection.offsetTop - 90, behavior: 'smooth' });
      });
    } catch (err) {
      UI.showError(searchResultsGrid, err.message);
    }
  }

  /* ── HERO ───────────────────────────────────── */
  let heroIndex    = 0;
  let heroInterval = null;

  function renderHero(movie) {
    if (!movie) return;
    const backdrop = API.backdropUrl(movie.backdrop_path);
    if (backdrop) heroBg.style.backgroundImage = `url(${backdrop})`;

    const year   = movie.release_date ? movie.release_date.slice(0,4) : '';
    const rating = movie.vote_average ? movie.vote_average.toFixed(1) : '';

    heroContent.innerHTML = `
      <div class="hero__badge">🔥 Trending</div>
      <h1 class="hero__title">${movie.title}</h1>
      <div class="hero__meta">
        ${year ? `<span>${year}</span>` : ''}
        ${rating ? `<span class="hero__rating">★ ${rating}</span>` : ''}
        ${movie.adult === false ? '<span>PG</span>' : ''}
      </div>
      <p class="hero__overview">${movie.overview || ''}</p>
      <div class="hero__actions">
        <a href="pages/movie.html?id=${movie.id}" class="btn-primary">▶ View Details</a>
        <button class="btn-secondary" id="heroFavBtn">
          ${FAVORITES.has(movie.id) ? '♥ In Watchlist' : '♡ Add to Watchlist'}
        </button>
      </div>
    `;

    // Watchlist toggle on hero
    document.getElementById('heroFavBtn')?.addEventListener('click', () => {
      const added = FAVORITES.toggle(movie);
      document.getElementById('heroFavBtn').textContent = added ? '♥ In Watchlist' : '♡ Add to Watchlist';
      UI.showToast(added ? `Added "${movie.title}" to watchlist` : `Removed from watchlist`);
    });
  }

  /** Auto-advance hero every 6 seconds */
  function startHeroCarousel() {
    clearInterval(heroInterval);
    heroInterval = setInterval(() => {
      heroIndex = (heroIndex + 1) % Math.min(heroMovies.length, 8);
      renderHero(heroMovies[heroIndex]);
    }, 6000);
  }

  /* ── Render grid helper ─────────────────────── */
  function renderMovieGrid(gridEl, movies) {
    gridEl.innerHTML = '';
    movies.forEach((m, i) => {
      gridEl.appendChild(UI.createMovieCard(m, i));
    });
  }
});
