/**
 * detail.js
 * ─────────────────────────────────────────────
 * Fetches and renders everything on movie.html:
 *   - Movie details (poster, info, meta)
 *   - Cast grid
 *   - YouTube trailer embed
 *   - Recommendations grid
 * ─────────────────────────────────────────────
 */

document.addEventListener('DOMContentLoaded', async () => {

  /* ── Get movie id from URL ───────────────────── */
  const params  = new URLSearchParams(window.location.search);
  const movieId = params.get('id');

  if (!movieId) {
    document.getElementById('detailContent').innerHTML =
      '<p style="padding:2rem;color:var(--text-muted)">No movie selected.</p>';
    document.getElementById('detailSkeleton').style.display = 'none';
    document.getElementById('detailContent').style.display  = 'block';
    return;
  }

  /* ── Fetch all data in parallel ─────────────── */
  try {
    const [movie, credits, videos, recommendations] = await Promise.all([
      API.getMovieDetails(movieId),
      API.getCredits(movieId),
      API.getVideos(movieId),
      API.getRecommendations(movieId),
    ]);

    /* Set page title */
    document.title = `${movie.title} — Movie Explorer`;

    /* Backdrop blur overlay */
    const backdrop = API.backdropUrl(movie.backdrop_path);
    if (backdrop) {
      const div = document.createElement('div');
      div.className = 'detail-backdrop';
      div.style.backgroundImage = `url(${backdrop})`;
      document.body.prepend(div);
    }

    renderDetail(movie);
    renderCast(credits.cast);
    renderTrailer(videos.results);
    renderRecommendations(recommendations.results);

  } catch (err) {
    document.getElementById('detailSkeleton').style.display = 'none';
    document.getElementById('detailContent').style.display  = 'block';
    document.getElementById('detailContent').innerHTML = `
      <div class="error-state" style="padding:3rem 0;">
        <div class="error-state__icon">⚠️</div>
        <h3>${err.message}</h3>
        <p>Could not load movie details.</p>
      </div>
    `;
  }

  /* ── Detail info panel ──────────────────────── */
  function renderDetail(movie) {

    const backdrop = API.backdropUrl(movie.backdrop_path);

    
    const isFav  = FAVORITES.has(movie.id);
    const year   = movie.release_date ? movie.release_date.slice(0,4) : 'N/A';
    const rating = movie.vote_average ? movie.vote_average.toFixed(1) : '—';
    const genres = (movie.genres || []).map(g => g.name);
    const runtime = movie.runtime
      ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m`
      : null;

    const genreChips = genres.map(g =>
      `<span class="meta-chip meta-chip--genre">${g}</span>`
    ).join('');

    const runtimeChip = runtime
      ? `<span class="meta-chip">${runtime}</span>`
      : '';
    const langChip = movie.original_language
      ? `<span class="meta-chip">${movie.original_language.toUpperCase()}</span>`
      : '';

    document.getElementById('detailSkeleton').style.display = 'none';
    const detailContent = document.getElementById('detailContent');
    detailContent.style.display = 'block';

    detailContent.innerHTML = `
      <div class="detail-layout">
        <!-- Poster -->
        <div>
          <img
            class="detail-poster"
            src="${API.posterUrl(movie.poster_path, CONFIG.POSTER_LG)}"
            alt="${movie.title} poster"
          />
        </div>

        <!-- Info -->
        <div>
          <h1 class="detail-info__title">${movie.title}</h1>
          ${movie.tagline ? `<p class="detail-info__tagline">"${movie.tagline}"</p>` : ''}

          <div class="detail-info__meta">
            <span class="meta-chip meta-chip--rating">★ ${rating} / 10</span>
            <span class="meta-chip">${year}</span>
            ${runtimeChip}
            ${langChip}
            ${genreChips}
          </div>

          ${movie.overview ? `<p class="detail-info__overview">${movie.overview}</p>` : ''}

          <div class="detail-info__actions">
            <button class="btn-primary" id="detailFavBtn">
              ${isFav ? '♥ In Watchlist' : '♡ Add to Watchlist'}
            </button>
            ${backdrop ? `<a href="${backdrop}" target="_blank" class="btn-secondary">🖼 View Backdrop</a>` : ''}
          </div>

          <!-- Extra info -->
          ${movie.vote_count ? `<p style="margin-top:1.5rem;font-size:0.82rem;color:var(--text-muted)">Based on ${movie.vote_count.toLocaleString()} votes</p>` : ''}
          ${movie.status ? `<p style="font-size:0.82rem;color:var(--text-muted)">Status: ${movie.status}</p>` : ''}
        </div>
      </div>
    `;

    /* Watchlist button */
    document.getElementById('detailFavBtn').addEventListener('click', () => {
      const added = FAVORITES.toggle(movie);
      document.getElementById('detailFavBtn').textContent = added
        ? '♥ In Watchlist'
        : '♡ Add to Watchlist';
      UI.showToast(added ? `Added to watchlist` : `Removed from watchlist`);
    });
  }

  /* ── Cast ───────────────────────────────────── */
  function renderCast(cast) {
    if (!cast || !cast.length) return;

    const section  = document.getElementById('castSection');
    const castGrid = document.getElementById('castGrid');
    section.style.display = 'block';

    // Show top 12 billed cast members
    cast.slice(0, 12).forEach(person => {
      const card = document.createElement('div');
      card.className = 'cast-card';
      card.innerHTML = `
        <img
          class="cast-card__photo"
          src="${API.profileUrl(person.profile_path)}"
          alt="${person.name}"
          loading="lazy"
        />
        <div class="cast-card__body">
          <p class="cast-card__name">${person.name}</p>
          <p class="cast-card__character">${person.character || ''}</p>
        </div>
      `;
      castGrid.appendChild(card);
    });
  }

  /* ── Trailer ────────────────────────────────── */
  function renderTrailer(videos) {
    if (!videos || !videos.length) return;

    // Find the first official YouTube trailer, fall back to any YouTube video
    const trailer = videos.find(v => v.site === 'YouTube' && v.type === 'Trailer')
                 || videos.find(v => v.site === 'YouTube');

    if (!trailer) return;

    const section     = document.getElementById('trailerSection');
    const trailerWrap = document.getElementById('trailerWrap');
    section.style.display = 'block';

  trailerWrap.innerHTML = `
  <a
    href="https://www.youtube.com/watch?v=${trailer.key}"
    target="_blank"
    class="trailer-card"
  >
    <img
      src="https://img.youtube.com/vi/${trailer.key}/maxresdefault.jpg"
      alt="${trailer.name}"
      class="trailer-thumb"
    >

    <div class="trailer-overlay">
      ▶️ Watch Trailer
    </div>
  </a>
`;
  }

  /* ── Recommendations ────────────────────────── */
  function renderRecommendations(movies) {
    if (!movies || !movies.length) return;

    const section  = document.getElementById('recoSection');
    const recoGrid = document.getElementById('recoGrid');
    section.style.display = 'block';

    movies.slice(0, 8).forEach((m, i) => {
      recoGrid.appendChild(UI.createMovieCard(m, i));
    });
  }
});
