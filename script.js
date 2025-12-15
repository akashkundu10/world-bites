// AOS
AOS.init({ duration: 900, once: true });

const searchBtn = document.getElementById("searchBtn");
const searchInput = document.getElementById("searchInput");
const resultsContainer = document.getElementById("results");
const chipButtons = document.querySelectorAll(".chip");
const countryCards = document.querySelectorAll(".country-card");

/**
 * Fetch recipes by search text (dish / ingredient)
 */
async function fetchRecipes(query) {
  const encoded = encodeURIComponent(query);
  const url = `https://www.themealdb.com/api/json/v1/1/search.php?s=${encoded}`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`API returned ${res.status}`);
    const data = await res.json();
    return data.meals || [];
  } catch (err) {
    console.error("Fetch error:", err);
    return null;
  }
}

/**
 * Fetch meals by area (cuisine: Indian, American, Mexican, Chinese, etc.)
 * Uses TheMealDB filter endpoint: filter.php?a=AreaName
 */
async function fetchByArea(area) {
  const encoded = encodeURIComponent(area);
  const url = `https://www.themealdb.com/api/json/v1/1/filter.php?a=${encoded}`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`API returned ${res.status}`);
    const data = await res.json();
    // filter.php gives only id, name, thumb, so this is enough for cards
    return data.meals || [];
  } catch (err) {
    console.error("Fetch area error:", err);
    return null;
  }
}

/**
 * Render cards
 */
function renderRecipes(meals) {
  resultsContainer.innerHTML = "";

  if (meals === null) {
    resultsContainer.innerHTML =
      `<p class="text-center text-danger">There was an error retrieving recipes. Please try again later.</p>`;
    return;
  }
  if (meals.length === 0) {
    resultsContainer.innerHTML =
      `<p class="text-center text-muted">No recipes found for your selection.</p>`;
    return;
  }

  meals.forEach((meal) => {
    const col = document.createElement("div");
    col.className = "col-md-4";
    col.innerHTML = `
      <div class="card" data-aos="fade-up">
        <img src="${meal.strMealThumb}" class="card-img-top" alt="${escapeHtml(meal.strMeal)}" />
        <div class="card-body">
          <h5 class="card-title">${escapeHtml(meal.strMeal)}</h5>
          <p class="card-text mb-1">
            🌍 ${meal.strArea ? escapeHtml(meal.strArea) : "Cuisine"}
          </p>
          <p class="card-text mb-2">
            🧾 ${meal.strCategory ? escapeHtml(meal.strCategory) : "Category"}
          </p>
          <a
            href="${meal.strSource || `https://www.google.com/search?q=${encodeURIComponent(meal.strMeal)}`}"
            target="_blank" rel="noopener"
            class="btn btn-sm btn-outline-primary"
          >
            View recipe
          </a>
        </div>
      </div>
    `;
    resultsContainer.appendChild(col);
  });

  AOS.refresh();
}

/**
 * Escape HTML
 */
function escapeHtml(text) {
  return String(text).replace(/[&<>"'`]/g, (s) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
    "`": "&#96;",
  }[s]));
}

/**
 * Handle text search (search bar / chips)
 */
async function handleSearch(query) {
  query = (query || "").trim();
  if (!query) {
    alert("Please enter a dish or ingredient.");
    return;
  }
  resultsContainer.innerHTML =
    `<p class="text-center text-muted">Loading…</p>`;
  const meals = await fetchRecipes(query);
  renderRecipes(meals);
}

/**
 * Handle country click (Indian, American, Mexican, Chinese, etc.)
 */
async function handleAreaClick(area) {
  resultsContainer.innerHTML =
    `<p class="text-center text-muted">Loading ${area} cuisine…</p>`;
  const meals = await fetchByArea(area);
  // For area-only results, strArea/strCategory may be missing; set area manually
  if (Array.isArray(meals)) {
    meals.forEach((m) => {
      if (!m.strArea) m.strArea = area;
    });
  }
  renderRecipes(meals);

  const resultsSection = document.getElementById("results-section");
  if (resultsSection) {
    resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

/* Events */
searchBtn.addEventListener("click", () => handleSearch(searchInput.value));

searchInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") handleSearch(searchInput.value);
});

chipButtons.forEach((chip) => {
  chip.addEventListener("click", () => {
    const q = chip.getAttribute("data-query");
    searchInput.value = q;
    handleSearch(q);
  });
});

/* country cards: Indian, American/USA, Mexican, Chinese, etc. */
countryCards.forEach((card) => {
  card.addEventListener("click", () => {
    const area = card.getAttribute("data-area"); // e.g. "Indian", "American", "Mexican", "Chinese"
    if (!area) return;
    handleAreaClick(area);
  });
});
