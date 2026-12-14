<p align="center">
  <img src="./marca/logo.svg" alt="Media Downloader" width="320">
</p>

<p align="center">
  <b>Todo lo que ves, descargado.</b><br>
  <i>Imágenes, GIF y vídeos de cualquier web, empezando por lo que tienes abierto en pantalla.</i><br>
  <sub>Versión 1.3.0 · <a href="https://github.com/eyversd/media-downloader/releases/latest">Descargar</a></sub>
</p>

<p align="center">
  <a href="#qué-hace">Qué hace</a> ·
  <a href="#marca">Marca</a> ·
  <a href="#tecnología">Tecnología</a> ·
  <a href="#instalar">Instalar</a>
</p>

<p align="center"><sub><a href="README.md">English</a> · Español · <a href="README-ZH.md">中文</a></sub></p>

<p align="center">
  <img src="./docs/imagenes/portada-es.png" alt="Panel lateral de Media Downloader junto al visor de fotos de Wikipedia y un vídeo de YouTube" width="900">
</p>

## Qué hace

Media Downloader es una extensión de Chrome con **panel lateral**. Se abre con el icono o con `Alt+Shift+A` y lista las imágenes, GIF y vídeos de la pestaña en la que estás, **empezando por lo que está abierto y a la vista ahora mismo**. Los descarga con un clic. Funciona en tu navegador, sin servidor propio, sin cuenta y sin analítica. La interfaz está en español.

<p align="center">
  <img src="./docs/imagenes/pantallas-es.png" alt="Tres casos reales: el visor de fotos de Wikipedia, un vídeo de YouTube y GIF animados en Wikimedia Commons" width="900">
</p>

### Usar

- **En pantalla (por defecto)**: **Lo que estás viendo** muestra lo que tapa el centro de la página: la vista previa de un reel o carrusel de Instagram, el visor de fotos de Wikipedia, el reproductor de YouTube. Llega ya marcado. **También en pantalla** lista el resto de lo visible.
- **Filtros**: En pantalla · Todo · Imágenes · GIF · Vídeo. Lo oculto solo sale en *Todo*.
- **Imágenes, GIF y vídeos directos** se guardan en `Descargas/Media Downloader/<sitio>/`. En las imágenes se usa el candidato más grande del `srcset`. Entre los GIF van los mp4 que X usa como GIF.
- **Vídeos en streaming** (blob, HLS, DASH) y páginas de **YouTube, Instagram, TikTok, X, Facebook, Vimeo, Twitch, Reddit, Pinterest, Threads y Dailymotion**, además de los reproductores incrustados de YouTube y Vimeo en cualquier web: **Bajar vídeo** los envía al motor local de **Descarga** (yt-dlp) en `http://127.0.0.1:5241/api/add`. En YouTube también lista la portada. Los de **Instagram** bajan directos en MP4 con la sesión que ya tienes abierta en la pestaña, sin el motor; si Instagram no responde, se intenta con él.
- **Selección**: marca las miniaturas que quieras y pulsa **Descargar (N)**; la **↓** de una miniatura baja solo esa; **Elegir lo abierto** marca únicamente lo abierto.
- **Actualizar**: el panel se relee solo al cambiar de pestaña, al cambiar la URL y cuando el ratón vuelve al panel. **↻ Leer** lo fuerza.
- **Atajo**: `Alt+Shift+A` (cámbialo en `chrome://extensions/shortcuts`).

### Cómo funciona

- **Lectura**: en cada lectura, `panel.js` inyecta `medios.js` y `recolector.js` en la pestaña activa. El recolector reúne `<img>` (con `srcset` y `<picture>`), `<video>` y su póster, reproductores incrustados, fondos CSS, enlaces a archivos de medios y las etiquetas `og:image`/`og:video`. Descarta iconos y avatares de menos de 64 px y las URL repetidas.
- **Lo abierto**: un diálogo visible que tapa el centro de la pantalla (vista previa de Instagram, lightbox) o, si no, el bloque con medios que está en el centro. Dentro de él solo cuenta como visible lo que cae en su recuadro, así que las otras fotos de un carrusel quedan fuera. Un aviso de cookies no cuenta como abierto.
- **Orden**: primero lo abierto, luego lo visible, después lo más cercano al centro y lo más grande. Hasta 800 elementos por página.
- **Nombres de archivo**: salen de la URL, sin caracteres especiales ni de control. Solo se respeta una extensión de medio (`jpg`, `png`, `gif`, `webp`, `avif`, `bmp`, `mp4`, `webm`, `mov`, `m4v`, `ogv`); cualquier otra, como `.exe`, recibe la extensión de su tipo.
- **Streaming**: la extensión no puede reconstruir un blob ni una lista HLS, así que pasa el enlace de la página a Descarga, que usa yt-dlp.
- **Seguridad**: el recolector descarta las URL que apuntan a la red interna (`localhost`, `127.*`, `10.*`, `192.168.*`, `172.16-31.*`, `169.254.*` y hosts sin punto) salvo que sean el mismo host de la página, y las URL enormes (más de 8.192 caracteres, 2 MB en imágenes `data:`). Una web no puede hacer que Media Downloader pida cosas a tu router o a un servicio de metadatos en la nube. Solo se aceptan URL `http`, `https` y `data:image`.
- **Permisos**:
  - `sidePanel`: el panel.
  - `scripting`: inyectar el recolector en la pestaña activa.
  - `downloads`: guardar los archivos en `Descargas/Media Downloader/`.
  - `<all_urls>` (acceso a sitios): hace falta para releer la pestaña activa cuando cambia, sin que hagas clic. El precio es que Media Downloader puede leer cualquier página que visites mientras esté instalado; solo lee la pestaña activa, solo para listar medios, y no envía nada a ningún sitio salvo al motor Descarga de tu propio equipo y, para un vídeo de Instagram, su número al propio Instagram; y solo cuando pulsas el botón.
  - El permiso `tabs` no se pide.

### Límites

- Sin el motor **Descarga** encendido, Media Downloader solo baja lo directo (imágenes, GIF y archivos mp4/webm). Los vídeos en streaming y las páginas de plataformas lo necesitan; si está apagado, el panel lo avisa. Lo que yt-dlp no pueda bajar, Media Downloader tampoco.
- Chrome no deja leer algunas páginas: ajustes, la tienda, PDF y la pestaña nueva. El panel lo dice.
- Media Downloader lista lo que la página ya cargó. Lo que se carga solo al desplazarse o al hacer clic aparece al leer de nuevo (**↻ Leer**).
- En Instagram hace falta tener la sesión abierta: sin ella responde 401. La prueba automática usa una página simulada; el sitio real se comprobó a mano con dos reels y puede cambiar sin aviso.
- Panel lateral y Edge: las pruebas de punta a punta y las capturas se hicieron con la extensión cargada en Edge.

### Archivos

| Archivo | Qué hace |
| --- | --- |
| `manifest.json` | Manifest V3: panel lateral, atajo `Alt+Shift+A` y permisos |
| `background.js` | hace que el icono abra el panel lateral |
| `panel.html/css/js` | el panel: filtros, miniaturas, selección, descargas y llamadas al motor |
| `medios.js` | funciones puras: plataformas, mejor `srcset`, tipo, streaming, red interna, orden y nombres de archivo |
| `recolector.js` | se inyecta en la página: localiza lo abierto y reúne todos los medios |
| `ui.css` | estilo base ui |
| `fonts/` | Archivo 800 y Chivo Mono |
| `iconos/` | `media-downloader.svg` y los iconos PNG |
| `marca/` | logo y símbolo |
| `test/` | pruebas unitarias, de punta a punta y capturas |
| `docs/` | imágenes del README (`docs/imagenes/`) y las fuentes que las generan (`docs/fuente/`) |

## Marca

<p align="center">
  <img src="./marca/imagenes/marca-portada-es.png" alt="Media Downloader" width="900">
</p>

<p align="center">
  <img src="./marca/imagenes/marca-paleta-es.png" alt="Media Downloader: Marca" width="900">
</p>

<p align="center">
  <a href="./marca/manual/manual-es.pdf"><b>Manual de marca (PDF)</b></a> · <a href="./marca/logo">Logotipo, isotipo, imagotipo e isologo</a> · <a href="./marca">iconos, ilustraciones, patrones y aplicaciones</a>
</p>

<p align="center">
  <a href="./marca/video/media-downloader-es.mp4"><img src="./marca/video/media-downloader-es.webp" alt="Ver el video" width="900"></a>
  <br><a href="./marca/video/media-downloader-es.mp4">▶ Ver el video</a>
</p>


**Media Downloader** toma su nombre de Media Downloader Panoptes, el gigante de los cien ojos, cuyos ojos acabaron en la cola del pavo real. El símbolo es un ojo abierto con el iris color pavo real sobre una baldosa oscura (`iconos/media-downloader.svg`, radio de esquina 28 sobre 128). Interfaz con el sistema ui: blanco, tinta, filetes y un solo color de acento.

<p align="center">
  <img src="./docs/imagenes/paleta-es.png" alt="Paleta de Media Downloader: Noche, Tinta, Pavo real, Iris, Gris, Filete y Panel" width="760">
</p>

- **Paleta**: baldosa del logo `#14161F`, iris `#19B3A6`. Logo y símbolo en [`marca/`](marca/).
- **Interfaz**: fondo `#FFFFFF`, texto `#2E2E30` (13,6:1), titulares `#1D1D1F`, acento **pavo real** `#0B7A75` (5,2:1 sobre blanco), bloques `#F5F5F5`, filetes `#E6E6E6`. El gris `#8A8A8E` (3,4:1) solo va en etiquetas secundarias.
- **Tipografía**: Archivo 800 condensada para titulares y logo; Chivo Mono para el texto. Ambas en [`fonts/`](fonts/).

## Tecnología

| Capa | Elección |
| --- | --- |
| Extensión | Chrome Manifest V3, JavaScript sin framework ni build |
| Interfaz | Panel lateral, CSS ui, Archivo y Chivo Mono |
| Descargas | `chrome.downloads` a `Descargas/Media Downloader/<sitio>/`; streaming por el motor Descarga (yt-dlp) |
| Pruebas unitarias | `node --test test/`, sin dependencias |
| De punta a punta | Playwright con la extensión real cargada en Edge |

## Instalar

1. Descarga `media-downloader-1.3.0.zip` de [Releases](https://github.com/eyversd/media-downloader/releases/latest) y descomprímelo (o clona este repositorio).
2. Abre `chrome://extensions` y activa **Modo de desarrollador**.
3. **Cargar descomprimida** → elige la carpeta descomprimida.
4. Pulsa el icono de Media Downloader o `Alt+Shift+A` para abrir el panel. Para bajar vídeos en streaming, enciende antes **Descarga**.

Pruebas de las funciones puras: `node --test test/`. De punta a punta, con la extensión real en Edge y descargas reales: `PLAYWRIGHT_DIR=<carpeta con playwright> node test/e2e.mjs`. Capturas: `PLAYWRIGHT_DIR=<carpeta con playwright> node test/capturas.mjs`. Las imágenes del README se regeneran con `node docs/fuente/generar.mjs`.

No hay claves ni cuentas en este repositorio: la extensión no usa servidor propio.

## Créditos y licencia

Hecho por **eyversd** ([@eyversd](https://github.com/eyversd)). Archivo y Chivo Mono son fuentes abiertas (SIL OFL). Las capturas son reales, de páginas públicas: Wikipedia (foto de un pavo real de Wilfredo Rodríguez, CC0), YouTube (*Big Buck Bunny*, Blender Foundation) y Wikimedia Commons.
