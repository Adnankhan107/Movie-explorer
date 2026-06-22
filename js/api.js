/**
 * api.js
 * ─────────────────────────────────────────────
 * All TMDb API calls are centralised here.
 * Every function returns a Promise that resolves
 * to the parsed JSON or throws an Error.
 * ─────────────────────────────────────────────
 */

const API = (() => {
  const ADMIN_MOVIES_KEY = 'movieExplorer_adminMovies';

  function loadLocalMovies() {
    try {
      return JSON.parse(localStorage.getItem(ADMIN_MOVIES_KEY)) || [];
    } catch {
      return [];
    }
  }

  function paginateLocal(results, page = 1) {
    const perPage = CONFIG.PER_PAGE || 20;
    const start = (page - 1) * perPage;
    return {
      page,
      results: results.slice(start, start + perPage),
      total_pages: Math.max(1, Math.ceil(results.length / perPage)),
      total_results: results.length,
    };
  }

  function normalizeLocalMovie(movie) {
    const genreIds = (movie.genre_ids || []).map(Number).filter(Boolean);
    return {
      adult: false,
      backdrop_path: movie.backdrop_path || movie.poster_path || '',
      genre_ids: genreIds,
      genres: (movie.genres || []).map(name => ({ id: genreNameToId(name), name })),
      id: movie.id,
      isLocal: true,
      original_language: movie.original_language || movie.language || 'en',
      overview: movie.overview || movie.description || '',
      popularity: movie.popularity || 0,
      poster_path: movie.poster_path || movie.posterUrl || '',
      release_date: movie.release_date || `${movie.releaseYear || ''}-01-01`,
      runtime: movie.runtime || null,
      status: movie.status || 'Published',
      tagline: movie.tagline || '',
      title: movie.title || 'Untitled movie',
      vote_average: Number(movie.vote_average || movie.rating || 0),
      vote_count: Number(movie.vote_count || 0),
      featured: movie.featured || {},
    };
  }

  function getLocalMovies() {
    return loadLocalMovies().map(normalizeLocalMovie);
  }

  function genreNameToId(name) {
    const map = {
      action: 28,
      adventure: 12,
      animation: 16,
      comedy: 35,
      crime: 80,
      drama: 18,
      fantasy: 14,
      horror: 27,
      mystery: 9648,
      romance: 10749,
      'sci-fi': 878,
      'science fiction': 878,
      thriller: 53,
    };
    return map[String(name || '').trim().toLowerCase()] || 0;
  }

  /** Append the API key to any endpoint URL */
  function buildUrl(endpoint, params = {}) {
    const url = new URL(`${CONFIG.BASE_URL}${endpoint}`);
    url.searchParams.set('api_key', CONFIG.API_KEY);
    for (const [key, val] of Object.entries(params)) {
      url.searchParams.set(key, val);
    }
    return url.toString();
  }

  /** Generic fetch wrapper with error handling */
  async function get(endpoint, params = {}) {
    if (!CONFIG.API_KEY || CONFIG.API_KEY === 'YOUR_TMDB_API_KEY_HERE') {
      throw new Error('⚠️ Please add your TMDb API key in js/config.js');
    }
    const res = await fetch(buildUrl(endpoint, params));
    if (!res.ok) {
      if (res.status === 401) throw new Error('Invalid API key. Check js/config.js');
      if (res.status === 404) throw new Error('Resource not found (404)');
      if (res.status === 429) throw new Error('Rate limit hit — please wait a moment');
      throw new Error(`API error ${res.status}`);
    }
    return res.json();
  }

  /* ── Public API methods ── */

  /** Trending movies this week (paginated) */
  function getTrending(page = 1) {
    return get('/trending/movie/week', { page }).then(data => {
      if (page !== 1) return data;
      const featured = getLocalMovies().filter(movie => movie.featured?.trending || movie.featured?.editorsChoice);
      return {
        ...data,
        results: [...featured, ...data.results],
        total_results: (data.total_results || 0) + featured.length,
      };
    });
  }

  /** Search movies by query string */
  function searchMovies(query, page = 1) {
    return get('/search/movie', { query: encodeURIComponent(query), page }).then(data => {
      const localMatches = getLocalMovies().filter(movie =>
        movie.title.toLowerCase().includes(String(query).toLowerCase())
      );
      return page === 1
        ? { ...data, results: [...localMatches, ...data.results], total_results: (data.total_results || 0) + localMatches.length }
        : data;
    });
  }

  /** Full movie details by id */
  function getMovieDetails(id) {
    const localMovie = getLocalMovies().find(movie => String(movie.id) === String(id));
    if (localMovie) return Promise.resolve(localMovie);
    return get(`/movie/${id}`, { append_to_response: 'genres' });
  }

  /** Top-billed cast for a movie */
  function getCredits(id) {
    if (String(id).startsWith('local-')) return Promise.resolve({ cast: [] });
    return get(`/movie/${id}/credits`);
  }

  /** Official trailers / clips */
  function getVideos(id) {
    if (String(id).startsWith('local-')) return Promise.resolve({ results: [] });
    return get(`/movie/${id}/videos`);
  }

  /** Movies similar to a given id (recommendations) */
  function getRecommendations(id, page = 1) {
    if (String(id).startsWith('local-')) {
      return Promise.resolve(paginateLocal(getLocalMovies().filter(movie => String(movie.id) !== String(id)), page));
    }
    return get(`/movie/${id}/recommendations`, { page });
  }

  /** List of all genres */
  function getGenres() {
    return get('/genre/movie/list');
  }

  /** Discover movies by genre */
  function getByGenre(genreId, page = 1) {
    return get('/discover/movie', {
      with_genres: genreId,
      sort_by: 'popularity.desc',
      page,
    }).then(data => {
      const localMatches = getLocalMovies().filter(movie => (movie.genre_ids || []).includes(Number(genreId)));
      return page === 1
        ? { ...data, results: [...localMatches, ...data.results], total_results: (data.total_results || 0) + localMatches.length }
        : data;
    });
  }

  /** Discover movies with richer filters for the AI recommender */
  function discoverMovies(params = {}) {
    return get('/discover/movie', {
      sort_by: 'popularity.desc',
      include_adult: 'false',
      page: 1,
      ...params,
    });
  }

  /** Helper: full poster URL */
  function posterUrl(path, size = CONFIG.POSTER_SM) {
    if (path && /^https?:\/\//i.test(path)) return path;
    return path
      ? `${CONFIG.IMAGE_BASE}${size}${path}`
      : CONFIG.PLACEHOLDER_POSTER;
  }

  /** Helper: full backdrop URL */
  function backdropUrl(path) {
    if (path && /^https?:\/\//i.test(path)) return path;
    return path
      ? `${CONFIG.IMAGE_BASE}${CONFIG.BACKDROP}${path}`
      : null;
  }

  /** Helper: profile photo URL */
  function profileUrl(path) {
    return path
      ? `${CONFIG.IMAGE_BASE}${CONFIG.PROFILE}${path}`
      : 'https://via.placeholder.com/185x278/1c1c1c/555?text=?';
  }

  return {
    getTrending,
    searchMovies,
    getMovieDetails,
    getCredits,
    getVideos,
    getRecommendations,
    getGenres,
    getByGenre,
    discoverMovies,
    posterUrl,
    backdropUrl,
    profileUrl,
    getLocalMovies,
    normalizeLocalMovie,
  };
})();
