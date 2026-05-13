# Burgos Smart City 🗺️

Mapa interactivo de los proyectos Smart City creados por el alumnado de Burgos. Web estática, sin backend, lista para GitHub Pages.

---

## 📁 Estructura del proyecto

```
burgos-smart-city/
├── index.html                       ← Mapa principal
├── README.md
│
├── assets/
│   ├── css/
│   │   ├── style.css                ← Estilos del mapa
│   │   └── project.css              ← Estilos de las páginas de proyecto
│   ├── js/
│   │   ├── app.js                   ← Lógica del mapa
│   │   └── project.js               ← Lógica de páginas de proyecto (mini-mapa)
│   └── img/
│       └── [slug-proyecto]/         ← Fotos de cada proyecto
│
├── data/
│   └── proyectos.geojson            ← BBDD de proyectos (chinchetas)
│
└── proyectos/
    ├── _plantilla/
    │   └── index.html               ← Plantilla en blanco con comentarios
    ├── videojuego-en-accion/
    │   └── index.html               ← Proyecto cumplimentado (ejemplo)
    └── [slug-de-cada-proyecto]/
        └── index.html
```

---

## 🚀 Desplegar en GitHub Pages

1. Crea un repositorio nuevo en GitHub (por ejemplo `burgos-smart-city`).
2. Sube **todo el contenido de esta carpeta** a la raíz del repositorio.
3. En el repo, ve a **Settings → Pages**.
4. En *Source*, elige la rama `main` y la carpeta `/ (root)`. Guarda.
5. Espera 1-2 minutos: tu web estará en `https://tu-usuario.github.io/burgos-smart-city/`.

---

## ➕ Cómo añadir un nuevo proyecto

### Paso 1 · Crear la carpeta del proyecto
Dentro de `proyectos/`, duplica `_plantilla/` y renómbrala con el *slug* del proyecto (en minúsculas, con guiones, sin acentos). Ejemplo:

```
proyectos/arboles-que-hablan/index.html
```

### Paso 2 · Rellenar la plantilla
Abre el `index.html` recién copiado y busca los comentarios `🔧 EDITAR`. Sustituye:

- Título y meta-descripción
- **Color de categoría** (en el `<style>` del head, según la tabla de abajo)
- Icono y nombre de categoría en el badge
- Equipo y curso
- Resumen / lead
- Problema, solución, pasos, materiales
- Galería (sustituir `.img-placeholder` por `<img src="../../assets/img/slug-proyecto/foto1.jpg" alt="...">`)
- Vídeo (sustituir `.embed-placeholder` por un `<iframe>`)
- Ubicación y coordenadas (deben coincidir con el GeoJSON)

### Paso 3 · Añadir la chincheta al mapa
Edita `data/proyectos.geojson` y añade un nuevo *feature* siguiendo este formato:

```json
{
  "type": "Feature",
  "properties": {
    "id": "arboles-que-hablan",
    "titulo": "Árboles que hablan",
    "categoria": "Medio Ambiente",
    "equipo": "Equipo Verde · 5º Primaria",
    "resumen": "Sensores en los árboles del Espolón que miden el CO₂ absorbido.",
    "url": "proyectos/arboles-que-hablan/"
  },
  "geometry": {
    "type": "Point",
    "coordinates": [-3.70090, 42.34160]
  }
}
```

> 💡 Para obtener las coordenadas exactas: abre el mapa, haz clic en el lugar y mira la consola del navegador (F12 → Consola).

### Paso 4 · Subir las imágenes
Crea la carpeta `assets/img/arboles-que-hablan/` y mete ahí las fotos del proyecto. Referencia desde la página del proyecto con rutas relativas `../../assets/img/...`.

---

## 🎨 Sistema de categorías y colores

| Categoría         | Color    | Icono |
|-------------------|----------|-------|
| Medio Ambiente    | `#34d399`| 🌱    |
| Energía           | `#fbbf24`| ⚡    |
| Movilidad         | `#38bdf8`| 🚲    |
| Espacio Público   | `#fb923c`| 🏛️    |
| Educación         | `#a78bfa`| 📚    |
| Agua              | `#22d3ee`| 💧    |
| Inclusión         | `#f472b6`| 🤝    |
| Tecnología        | `#f87171`| 🔧    |

Si necesitas añadir una nueva categoría, edítala en dos sitios:
1. `assets/js/app.js` → objeto `CATEGORIAS`
2. `assets/css/project.css` → variable `--cat` correspondiente

---

## 🧪 Probar en local

Por motivos de seguridad del navegador, no puedes abrir `index.html` directamente con doble clic (el `fetch` del GeoJSON fallará). Usa un servidor local:

```bash
# Opción 1: Python (ya viene instalado en Mac/Linux)
python3 -m http.server 8000

# Opción 2: Node
npx serve

# Opción 3: VS Code → extensión "Live Server"
```

Abre luego `http://localhost:8000`.

---

**Burgos Smart City** · RUN-EU FILS · Una ciudad imaginada por su alumnado.
