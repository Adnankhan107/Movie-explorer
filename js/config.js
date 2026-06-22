/**
 * config.js
 * ─────────────────────────────────────────────
 * Central configuration for the Movie Explorer app.
 *
 * 🔑 HOW TO ADD YOUR TMDb API KEY:
 *   1. Go to https://www.themoviedb.org/settings/api
 *   2. Register / log in, then create an API key (v3 auth)
 *   3. Paste it below as the value of API_KEY
 * ─────────────────────────────────────────────
 */

const CONFIG = {
  // ✏️  Paste your TMDb v3 API key here
  API_KEY: 'f801f0c84e963e52206bcdd4a96d3524',

  BASE_URL:   'https://api.themoviedb.org/3',
  IMAGE_BASE: 'https://image.tmdb.org/t/p/',

  // Poster sizes: w185 | w342 | w500 | w780 | original
  POSTER_SM:  'w342',
  POSTER_LG:  'w500',
  BACKDROP:   'w1280',

  // Profile photo size for cast
  PROFILE:    'w185',

  // Placeholder image when no poster is available
  PLACEHOLDER_POSTER: 'https://via.placeholder.com/342x513/1c1c1c/555?text=No+Image',

  // Results per grid page
  PER_PAGE: 20,
};
