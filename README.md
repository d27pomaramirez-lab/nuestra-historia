# Un mes nuestro 💌

Página web para celebrar su primer mes de relación: hero con foto y contador de días, línea de tiempo de momentos, galería de fotos y una sección de frases especiales.

## 1. Cómo verla y editarla en VS Code

1. Abre la carpeta `pagina-aniversario` en VS Code (`Archivo → Abrir carpeta...`).
2. Instala la extensión **Live Server** (de Ritwick Dey) desde el panel de extensiones si no la tienes.
3. Haz clic derecho sobre `index.html` → **"Open with Live Server"**. Se abrirá en tu navegador y se recargará sola cada vez que guardes un cambio.

No necesitas instalar Node, ni frameworks, ni correr comandos: es HTML, CSS y JavaScript puro.

## 2. Dónde editar el contenido

Todo el texto y las fotos están en `index.html`. Busca los comentarios que dicen `<!-- EDITA AQUÍ -->` (o `// EDITA AQUÍ` en `script.js`):

| Qué quieres cambiar | Dónde |
|---|---|
| Nombre de tu novia | `index.html`, en `<h1 class="hero__title">` |
| Foto de portada | Reemplaza `assets/images/portada.jpg` |
| Fecha de inicio de la relación (para el contador de días) | `script.js`, constante `FECHA_INICIO` |
| Momentos de la línea de tiempo | Cada bloque `<article class="timeline__item">` en `index.html`. Copia y pega el bloque completo para agregar más momentos |
| Fotos de la galería | Reemplaza `galeria1.jpg`, `galeria2.jpg`, etc. Puedes agregar más `<figure class="gallery__item">` si quieres más fotos |
| Frases especiales | Cada `<blockquote class="quote-card">` |
| Mensaje de la carta y del cierre | Secciones `.letter__text` y `.closing__text` |

### Cómo agregar tus fotos

1. Copia tus fotos dentro de la carpeta `assets/images/`.
2. Nómbralas igual que en el código (`portada.jpg`, `momento1.jpg`, `galeria1.jpg`...) o cambia el nombre en el `src="..."` del `index.html` para que coincida con el archivo que subiste.
3. Usa fotos en formato `.jpg`, `.jpeg`, `.png` o `.webp`. Para que la página cargue rápido en el celular, si tus fotos pesan varios MB, puedes comprimirlas antes en una web como [squoosh.app](https://squoosh.app) (gratis, sin subir tus fotos a ningún servidor turbio).

Si una imagen no existe todavía, la página simplemente no la muestra (no se rompe), así puedes ir agregando fotos poco a poco.

## 3. Cómo subirlo a GitHub y publicarlo gratis (GitHub Pages)

### Opción A: usando VS Code (más visual)

1. Crea un repositorio nuevo en [github.com/new](https://github.com/new) (por ejemplo, llámalo `nuestro-mes`). No marques ninguna casilla adicional (ni README, ni .gitignore).
2. En VS Code, abre la terminal integrada (`Terminal → Nueva terminal`) y ejecuta, dentro de la carpeta del proyecto:
   ```bash
   git init
   git add .
   git commit -m "Primera versión de nuestra página"
   git branch -M main
   git remote add origin https://github.com/TU-USUARIO/nuestro-mes.git
   git push -u origin main
   ```
   (reemplaza `TU-USUARIO` y `nuestro-mes` por tu usuario y el nombre real de tu repositorio)
3. Ve a tu repositorio en GitHub → pestaña **Settings** → sección **Pages** (en el menú izquierdo).
4. En **"Build and deployment"**, en **Source**, elige **"Deploy from a branch"**.
5. En **Branch**, selecciona `main` y la carpeta `/ (root)`, luego dale **Save**.
6. Espera uno o dos minutos y recarga la página de Settings → Pages. Ahí te aparecerá el link público, algo como:
   ```
   https://TU-USUARIO.github.io/nuestro-mes/
   ```

Ese es el link que le puedes compartir a tu novia. Funciona en cualquier celular o PC con navegador, sin instalar nada.

### Opción B: sin terminal, arrastrando archivos

1. Crea el repositorio igual que en el paso 1 de arriba.
2. Dentro del repositorio recién creado, haz clic en **"uploading an existing file"** (o **"Add file" → "Upload files"**).
3. Arrastra los archivos `index.html`, `style.css`, `script.js` y la carpeta `assets` completa.
4. Haz commit directamente desde la web.
5. Sigue los pasos 3 a 6 de la Opción A para activar GitHub Pages.

## 4. Actualizar la página después de publicada

Cada vez que quieras agregar más fotos o momentos:
- Si usaste la Opción A: edita los archivos, guarda, y en la terminal corre `git add .`, `git commit -m "Agrego más fotos"`, `git push`. GitHub Pages se actualiza solo en un par de minutos.
- Si usaste la Opción B: sube los archivos nuevos o edita los existentes directamente en la web de GitHub.

---

Hecho con cariño para un mes de relación. 🌹
