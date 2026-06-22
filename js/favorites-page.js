/**
 * favorites-page.js
 * ─────────────────────────────────────────────
 * Renders the saved watchlist on favorites.html.
 * Movies are read from localStorage via FAVORITES.
 * ─────────────────────────────────────────────
 */

document.addEventListener('DOMContentLoaded', () => {

  const grid        = document.getElementById('favoritesGrid');
  const emptyState  = document.getElementById('emptyState');
  const clearAllBtn = document.getElementById('clearAllBtn');

  renderFavorites();

  /* ── Render all saved movies ─────────────────── */
  function renderFavorites() {
    const movies = FAVORITES.getAll();
    grid.innerHTML = '';

    if (!movies.length) {
      emptyState.style.display  = 'flex';
      emptyState.style.flexDirection = 'column';
      emptyState.style.alignItems = 'center';
      clearAllBtn.style.display = 'none';
      return;
    }

    emptyState.style.display  = 'none';
    clearAllBtn.style.display = 'inline-flex';

    movies.forEach((m, i) => {
      const card = UI.createMovieCard(m, i);

      // Override fav button behaviour to re-render the page after removal
      const favBtn = card.querySelector('.btn-icon:first-child');
      favBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        FAVORITES.remove(m.id);
        UI.showToast(`Removed "${m.title}" from watchlist`);
        // Fade out card then re-render
        card.style.transition = 'opacity 0.3s';
        card.style.opacity    = '0';
        setTimeout(renderFavorites, 300);
      }, { once: true });

      grid.appendChild(card);
    });
  }

  /* ── Clear all ───────────────────────────────── */
  clearAllBtn.addEventListener('click', () => {
    if (confirm('Clear your entire watchlist?')) {
      FAVORITES.clear();
      renderFavorites();
      UI.showToast('Watchlist cleared');
    }
  });
});
