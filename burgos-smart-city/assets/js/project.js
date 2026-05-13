// Mini-mapa de ubicación en la página de proyecto
// Espera 2 atributos data-* en el #miniMap: data-lat, data-lng
(function(){
  const el = document.getElementById("miniMap");
  if (!el || typeof L === "undefined") return;

  const lat = parseFloat(el.dataset.lat);
  const lng = parseFloat(el.dataset.lng);
  const color = getComputedStyle(document.documentElement).getPropertyValue("--cat").trim() || "#ffc46b";

  if (isNaN(lat) || isNaN(lng)) return;

  const m = L.map(el, {
    zoomControl: false,
    scrollWheelZoom: false,
    dragging: false,
    attributionControl: false,
  }).setView([lat, lng], 15);

  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap contributors',
  }).addTo(m);

  const icon = L.divIcon({
    className: "",
    html: `<div class="pin-wrap" style="--pin:${color};position:relative;width:32px;height:32px">
            <div class="pin-pulse" style="position:absolute;inset:0;border-radius:50%;background:${color};opacity:.35;animation:ping 2.2s cubic-bezier(0,0,0.2,1) infinite"></div>
            <div style="position:relative;width:28px;height:28px;margin:2px;background:${color};border-radius:50% 50% 50% 0;transform:rotate(-45deg);box-shadow:0 0 0 2px rgba(255,255,255,.92),0 14px 24px rgba(0,0,0,.5)"></div>
          </div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 30],
  });

  L.marker([lat, lng], { icon }).addTo(m);
})();

// Reveal on scroll
(function(){
  const els = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    els.forEach(el => el.classList.add("visible"));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  els.forEach(el => io.observe(el));
})();

// CSS de animación ping inyectado (por si no está)
if (!document.getElementById("ping-keyframes")){
  const s = document.createElement("style");
  s.id = "ping-keyframes";
  s.textContent = `@keyframes ping{0%{transform:scale(.6);opacity:.55}80%{transform:scale(1.7);opacity:0}100%{transform:scale(1.7);opacity:0}}`;
  document.head.appendChild(s);
}
