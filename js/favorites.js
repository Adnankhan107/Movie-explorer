/**
 * favorites.js
 * ─────────────────────────────────────────────
 * Manages the user's watchlist / favorites list.
 * Data is persisted in localStorage under the
 * key 'movieExplorer_favorites'.
 *
 * Exposes a FAVORITES singleton with:
 *   has(id)         → boolean
 *   toggle(movie)   → boolean (true = added)
 *   add(movie)      → void
 *   remove(id)      → void
 *   getAll()        → array of movie objects
 *   clear()         → void
 * ─────────────────────────────────────────────
 */

const FAVORITES = (() => {
  const STORAGE_KEY = 'movieExplorer_favorites';

  /** Read from localStorage */
  function load() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch {
      return {};
    }
  }

  /** Write back to localStorage */
  function save(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn('LocalStorage not available', e);
    }
  }

  /** Check if a movie id is in favorites */
  function has(id) {
    const data = load();
    return Boolean(data[id]);
  }

  /**
   * Toggle a movie in/out of favorites.
   * @param {Object} movie  - Must include at minimum: id, title, poster_path, release_date, vote_average
   * @returns {boolean} true if added, false if removed
   */
  function toggle(movie) {
    const data = load();
    if (data[movie.id]) {
      delete data[movie.id];
      save(data);
      return false;
    } else {
      // Store a slim snapshot of the movie object
      data[movie.id] = {
        id:            movie.id,
        title:         movie.title,
        poster_path:   movie.poster_path,
        release_date:  movie.release_date,
        vote_average:  movie.vote_average,
        overview:      movie.overview,
      };
      save(data);
      return true;
    }
  }

  /** Add a movie unconditionally */
  function add(movie) {
    const data = load();
    data[movie.id] = {
      id:           movie.id,
      title:        movie.title,
      poster_path:  movie.poster_path,
      release_date: movie.release_date,
      vote_average: movie.vote_average,
      overview:     movie.overview,
    };
    save(data);
  }

  /** Remove a movie by id */
  function remove(id) {
    const data = load();
    delete data[id];
    save(data);
  }

  /** Return all saved movies as an array */
  function getAll() {
    const data = load();
    return Object.values(data);
  }

  /** Clear every saved movie */
  function clear() {
    save({});
  }

  return { has, toggle, add, remove, getAll, clear };
})();
