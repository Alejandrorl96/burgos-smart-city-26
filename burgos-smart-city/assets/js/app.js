// ==============================
// Config
// ==============================
const CENTRO_BURGOS = [42.34399, -3.69691];
const ZOOM_INICIAL = 14;

// Catálogo de categorías Smart City — colores saturados/oscuros para mapa OSM claro
const CATEGORIAS = {
  "Medio Ambiente":  { color: "#16a34a", icon: "🌱" },
  "Energía":         { color: "#d97706", icon: "⚡" },
  "Movilidad":       { color: "#0369a1", icon: "🚲" },
  "Espacio Público": { color: "#c2410c", icon: "🏛️" },
  "Educación":       { color: "#7c3aed", icon: "📚" },
  "Agua":            { color: "#0891b2", icon: "💧" },
  "Inclusión":       { color: "#db2777", icon: "🤝" },
  "Tecnología":      { color: "#dc2626", icon: "🔧" },
};
const COLOR_DEFAULT = "#0369a1";

// ==============================
// UI refs
// ==============================
const panel = document.getElementById("panel");
const btnTogglePanel = document.getElementById("btnTogglePanel");
const btnClosePanel = document.getElementById("btnClosePanel");
const btnCenter = document.getElementById("btnCenter");
const searchInput = document.getElementById("searchInput");
const searchHint = document.getElementById("searchHint");
const listEl = document.getElementById("list");
const emptyState = document.getElementById("emptyState");
const countPill = document.getElementById("countPill");
const statusCount = document.getElementById("statusCount");
const filtersEl = document.getElementById("filters");

// ==============================
// Map init
// ==============================
const map = L.map("map", { zoomControl: true, attributionControl: true })
  .setView(CENTRO_BURGOS, ZOOM_INICIAL);

L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
}).addTo(map);

// ==============================
// State
// ==============================
let allFeatures = [];
let activeId = null;
let activeCategory = "*";

const markerById = new Map();
const cardById = new Map();
let layerGroup = null;

// ==============================
// Helpers
// ==============================
function escapeHtml(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function makeId(feature) {
  const p = feature.properties || {};
  if (p.id) return String(p.id);
  if (p.titulo) {
    return String(p.titulo).toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9\-]/g, "");
  }
  return "p-" + Math.random().toString(16).slice(2);
}

function colorForCategory(cat){
  return (CATEGORIAS[cat] && CATEGORIAS[cat].color) || COLOR_DEFAULT;
}

// ===== Pin con pulso =====
function pinIcon(color) {
  return L.divIcon({
    className: "",
    html: `
      <div class="pin-wrap" style="--pin:${color}">
        <div class="pin-pulse"></div>
        <div class="pin-drop"></div>
      </div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 30],
    popupAnchor: [0, -28],
  });
}

function setActive(id) {
  if (activeId && cardById.get(activeId)) cardById.get(activeId).classList.remove("active");
  activeId = id;
  if (activeId && cardById.get(activeId)) {
    cardById.get(activeId).classList.add("active");
    cardById.get(activeId).scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
}

function openProject(id) {
  const marker = markerById.get(id);
  if (!marker) return;
  setActive(id);
  map.setView(marker.getLatLng(), Math.max(map.getZoom(), 16), { animate: true });
  marker.openPopup();
}

// ==============================
// Filtros (chips)
// ==============================
function renderFilters(features){
  // Categorías presentes en los datos
  const used = new Set();
  features.forEach(f => {
    const cat = (f.properties || {}).categoria;
    if (cat) used.add(cat);
  });

  // Mantener chip "Todos" y añadir el resto
  filtersEl.querySelectorAll(".chip:not(.chip-all)").forEach(el => el.remove());

  [...used].sort().forEach(cat => {
    const info = CATEGORIAS[cat] || { color: COLOR_DEFAULT, icon: "•" };
    const chip = document.createElement("button");
    chip.className = "chip";
    chip.type = "button";
    chip.dataset.cat = cat;
    chip.innerHTML = `<span class="chip-dot" style="--c:${info.color}"></span>${info.icon} ${escapeHtml(cat)}`;
    chip.addEventListener("click", () => setCategory(cat));
    filtersEl.appendChild(chip);
  });
}

function setCategory(cat){
  activeCategory = cat;
  filtersEl.querySelectorAll(".chip").forEach(el => {
    el.classList.toggle("active", el.dataset.cat === cat);
  });
  applyFilters();
}

// ==============================
// Listado
// ==============================
function renderList(features) {
  listEl.innerHTML = "";
  cardById.clear();

  countPill.textContent = String(features.length);

  if (!features.length) {
    emptyState.hidden = false;
    return;
  }
  emptyState.hidden = true;

  features.forEach((f) => {
    const p = f.properties || {};
    const id = p._id;
    const titulo = p.titulo || "Proyecto sin título";
    const equipo = p.equipo || "";
    const desc = p.resumen || p.descripcion || "";
    const cat = p.categoria || "Proyecto";
    const color = p._color || COLOR_DEFAULT;
    const url = p.url || "#";
    const catInfo = CATEGORIAS[cat] || { icon: "•" };

    const card = document.createElement("article");
    card.className = "card";
    card.tabIndex = 0;
    card.style.setProperty("--cardColor", color);

    card.innerHTML = `
      <h3>${escapeHtml(titulo)}</h3>
      ${equipo ? `<div class="team">${escapeHtml(equipo)}</div>` : ""}
      ${desc ? `<p>${escapeHtml(desc)}</p>` : ""}
      <div class="card-foot">
        <span class="tag"><span class="tag-dot"></span>${catInfo.icon} ${escapeHtml(cat)}</span>
        <a class="card-link" href="${escapeHtml(url)}">
          Ver proyecto
          <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12h14M13 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </a>
      </div>
    `;

    // Click en la tarjeta (no en el link) → centrar y abrir popup
    card.addEventListener("click", (e) => {
      if (e.target.closest("a")) return;
      openProject(id);
    });
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openProject(id);
      }
    });

    listEl.appendChild(card);
    cardById.set(id, card);
  });

  if (activeId && cardById.get(activeId)) cardById.get(activeId).classList.add("active");
}

// ==============================
// Filtro combinado: categoría + búsqueda
// ==============================
function applyFilters(){
  const q = (searchInput.value || "").trim().toLowerCase();

  const filtered = allFeatures.filter((f) => {
    const p = f.properties || {};
    const catOk = activeCategory === "*" || p.categoria === activeCategory;
    if (!catOk) return false;
    if (!q) return true;
    const hay = `${p.titulo || ""} ${p.resumen || ""} ${p.descripcion || ""} ${p.categoria || ""} ${p.equipo || ""}`.toLowerCase();
    return hay.includes(q);
  });

  // Mostrar/ocultar markers en el mapa
  if (layerGroup) {
    layerGroup.eachLayer((layer) => {
      const id = layer.feature?.properties?._id;
      const visible = filtered.some(f => f.properties._id === id);
      if (visible) {
        if (!map.hasLayer(layer)) layer.addTo(map);
      } else {
        if (map.hasLayer(layer)) map.removeLayer(layer);
      }
    });
  }

  searchHint.textContent = q ? `${filtered.length} resultado(s)` : "";
  renderList(filtered);
}

// ==============================
// Popup HTML
// ==============================
function buildPopupHTML(p){
  const cat = p.categoria || "Proyecto";
  const catInfo = CATEGORIAS[cat] || { color: COLOR_DEFAULT, icon: "•" };
  const color = p._color || catInfo.color;
  const url = p.url || "#";
  const equipo = p.equipo ? `<div class="popup-team">${escapeHtml(p.equipo)}</div>` : "";
  const desc = p.resumen || p.descripcion;

  return `
    <div style="--popColor:${color}">
      <span class="popup-cat">${catInfo.icon} ${escapeHtml(cat)}</span>
      <h3>${escapeHtml(p.titulo || "Proyecto")}</h3>
      ${equipo}
      ${desc ? `<p>${escapeHtml(desc)}</p>` : ""}
      <a class="popup-cta" href="${escapeHtml(url)}">
        Ver proyecto
        <svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 12h14M13 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </a>
    </div>
  `;
}

// ==============================
// Carga GeoJSON
// ==============================
fetch("data/proyectos.geojson")
  .then((r) => {
    if (!r.ok) throw new Error(`No se pudo cargar data/proyectos.geojson (HTTP ${r.status})`);
    return r.json();
  })
  .then((geojson) => {
    (geojson.features || []).forEach((f) => {
      if (!f.properties) f.properties = {};
      f.properties._id = makeId(f);
      f.properties._color = f.properties.color || colorForCategory(f.properties.categoria);
    });

    allFeatures = geojson.features || [];
    statusCount.textContent = String(allFeatures.length);

    layerGroup = L.geoJSON(geojson, {
      pointToLayer: (feature, latlng) => {
        const color = feature.properties._color || COLOR_DEFAULT;
        return L.marker(latlng, { icon: pinIcon(color), riseOnHover: true });
      },
      onEachFeature: (feature, layer) => {
        const p = feature.properties || {};
        const id = p._id;
        layer.bindPopup(buildPopupHTML(p), { closeButton: false, maxWidth: 300 });
        markerById.set(id, layer);
        layer.on("click", () => setActive(id));
      },
    }).addTo(map);

    const bounds = layerGroup.getBounds();
    if (bounds.isValid()) map.fitBounds(bounds.pad(0.25));

    renderFilters(allFeatures);
    renderList(allFeatures);
  })
  .catch((err) => {
    console.error(err);
    listEl.innerHTML = `
      <div class="empty-state" style="display:block">
        <div class="empty-icon">⚠️</div>
        <p>No se pudieron cargar los proyectos.<br><small>${escapeHtml(err.message)}</small></p>
      </div>
    `;
  });

// ==============================
// Coords debug
// ==============================
map.on("click", (e) => {
  console.log(`[${e.latlng.lat.toFixed(5)}, ${e.latlng.lng.toFixed(5)}]`);
});

// ==============================
// UI actions
// ==============================
btnCenter.addEventListener("click", () => {
  map.setView(CENTRO_BURGOS, ZOOM_INICIAL, { animate: true });
});

btnTogglePanel.addEventListener("click", () => {
  panel.classList.toggle("closed");
});

btnClosePanel.addEventListener("click", () => {
  panel.classList.add("closed");
});

// Chip "Todos"
filtersEl.querySelector(".chip-all").addEventListener("click", () => setCategory("*"));

let searchTimer;
searchInput.addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(applyFilters, 120);
});

// Cerrar panel con ESC en móvil
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") panel.classList.add("closed");
});
