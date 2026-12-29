# Bibliatron

Diario bíblico digital, minimalista y táctil (Web/PWA) orientado a lectura móvil (*Mobile-First*), 100% offline.

## Características principales

- **Saludo personal editorial**: Bienvenida *“Bienvenido, Isaac”* (personalizable desde *Temas*) acompañada de una frase motivadora serena cada día.
- **Notas que rasgan el papel sobre el versículo**: Al pulsar el indicador cuadrado de `8×8 px` en el margen derecho, una nota de papel algodón con bordes rasgados superiores e inferiores (pulpa clara expuesta, textura de fibra, renglones suaves, cinta washi y sombra realista) **se abre horizontalmente sobre el versículo**, dividiéndolo en la lectura sin perder el contexto.
- **Subrayado suave tipo *Mildliner***: Lavado pastel translúcido detrás de los versículos anotados.
- **4 temas dinámicos**: **Papel** (`#FAF8F5`), **Sepia** (`#F4ECD8`), **Rosa** (`#FDF4F6` pastel algodón) y **Noche** (`#181816`).
- **Dos estilos de letra en tus notas**: *Editorial (Lora cursiva)* o *Manuscrita (Caveat)*.
- **Sonido sutil de papel**: Micro-roce sintetizado offline con Web Audio API y háptica opcional al abrir/cerrar notas.
- **Guía *“¿Qué necesitas leer hoy?”***: Sugerencias por estado de ánimo (*Paz, Ánimo, Consuelo, Gratitud, Sabiduría, Esperanza*) conectadas al texto real.
- **Offline First**: Textos empaquetados localmente (Reina-Valera 1909 de dominio público, 66 libros, 31,102 versículos, ~1.19 MB gzip), persistencia en **IndexedDB (Dexie.js)** con exportación/importación `.json` y opción para cargar traducciones personales en JSON.
- **PWA instalable**: Fuentes locales (`@fontsource/lora`, `@fontsource/inter`, `@fontsource/caveat`), `manifest.webmanifest`, íconos adaptativos y Service Worker con estrategia `CacheFirst`.

## Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4
- Framer Motion & Lucide React
- Dexie.js (IndexedDB)
- `vite-plugin-pwa` (Workbox)

## Desarrollo local

```bash
npm install
npm run dev
```

Compilación de producción:

```bash
npm run build
npm run preview
```

## Galería 9:16 (1080×1920)

Las capturas y videos verticales más recientes están guardados en [`media/v4/`](./media/v4/).
- `media/v4/images/` — capturas 9:16 de bienvenida, rasgado sobre versículo en *Papel*, *Rosa pastel*, *Sepia* y *Noche*.
- `media/v4/videos/bibliatron_rasgado_sobre_versiculo_9x16.mp4` — recorrido vertical mostrando la animación de rasgado sobre los versículos.

## Nota sobre traducciones

Este repositorio incluye **Reina-Valera 1909** por ser de dominio público. Desde **Temas → Traducción bíblica activa → Cargar traducción JSON** puedes importar de forma local cualquier otra edición personal en formato JSON (por ejemplo, RV1960 para uso privado).
