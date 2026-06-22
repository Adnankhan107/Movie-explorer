# 🎬 Movie Explorer

A fully responsive, Netflix-style movie information website built with vanilla HTML, CSS, and JavaScript — powered by **The Movie Database (TMDb) API**.

---

## ✨ Features

- 🔥 **Trending movies** carousel with auto-rotating hero banner
- 🔍 **Debounced search** with autocomplete dropdown
- 🎭 **Genre filter pills** to browse by category
- 🎞 **Movie detail pages** with poster, overview, cast, trailer, and recommendations
- ❤️  **Watchlist** (favorites) persisted in LocalStorage
- 📱 **Fully responsive** — mobile-first with smooth breakpoints
- 💀 **Skeleton loaders** while content fetches
- ⚠️  **Error handling** for API failures and empty results
- 🔢 **Pagination** on all grids
- ↑  **Back-to-top** button

---

## 🚀 Getting Started

### 1. Get a TMDb API Key

1. Create a free account at [https://www.themoviedb.org](https://www.themoviedb.org)
2. Go to **Settings → API → Create** and request a **v3 auth** key
3. Copy the key (it looks like: `a1b2c3d4e5f6...`)

### 2. Add Your API Key

Open `js/config.js` and replace the placeholder:

```js
API_KEY: 'YOUR_TMDB_API_KEY_HERE',
//  ↑ paste your key here
```

### 3. Run the Project

**Option A — VSCode Live Server (recommended)**
1. Install the [Live Server extension](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer)
2. Right-click `index.html` → **Open with Live Server**

**Option B — Python HTTP server**
```bash
cd movie-explorer
python3 -m http.server 8000
# then open http://localhost:8000
```

**Option C — Node.js serve**
```bash
npx serve movie-explorer
```

> ⚠️ Do **not** open `index.html` directly from the filesystem (`file://`) — the browser will block API requests due to CORS/mixed-content rules.

---

## 📁 Project Structure

```
movie-explorer/
├── index.html              ← Homepage
├── pages/
│   ├── movie.html          ← Movie detail page
│   └── favorites.html      ← Watchlist page
├── css/
│   └── style.css           ← All styles (dark theme)
├── js/
│   ├── config.js           ← 🔑 API key & constants
│   ├── api.js              ← TMDb API wrapper
│   ├── ui.js               ← Reusable UI components
│   ├── favorites.js        ← LocalStorage watchlist
│   ├── home.js             ← Homepage logic
│   ├── detail.js           ← Movie detail logic
│   └── favorites-page.js   ← Favorites page logic
└── README.md
```

---

## 🎨 Design System

| Token | Value |
|---|---|
| Background | `#0a0a0a` |
| Card | `#141414` |
| Accent | `#e50914` |
| Text | `#f0f0f0` |
| Muted | `#8a8a8a` |
| Display font | Bebas Neue |
| Body font | DM Sans |

---

## 🌐 TMDb Endpoints Used

| Feature | Endpoint |
|---|---|
| Trending | `GET /trending/movie/week` |
| Search | `GET /search/movie?query=…` |
| Details | `GET /movie/{id}` |
| Credits | `GET /movie/{id}/credits` |
| Videos | `GET /movie/{id}/videos` |
| Recommendations | `GET /movie/{id}/recommendations` |
| Genres | `GET /genre/movie/list` |
| By Genre | `GET /discover/movie?with_genres=…` |

---

## 📜 License

This project is for educational purposes. Movie data is provided by TMDb.

> This product uses the TMDb API but is not endorsed or certified by TMDb.
