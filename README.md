# Bocado Rush: app instalable

Bocado Rush como app web instalable (PWA). Se instala en el móvil, la tablet o el ordenador con su propio icono, abre en su propia ventana y funciona sin conexión después de abrirla una vez.

## Qué hay en la carpeta

| Archivo | Para qué sirve |
|---|---|
| `index.html` | La app. Se genera desde `../bocado-rush.html`, no la edites a mano. |
| `app.js` | Botón de instalar, enlaces de reto (`?reto=CÓDIGO`), compartir y aviso de versión nueva. |
| `sw.js` | Guarda la app en el dispositivo para que funcione sin conexión. |
| `manifest.webmanifest` | Nombre, colores, iconos y accesos directos (por ejemplo, «Modo OBS»). |
| `icons/` | Iconos de la app. |
| `tools/build.py` | Regenera `index.html` y la versión de `sw.js`. |
| `tools/make_icons.py` | Vuelve a dibujar los iconos (necesita Pillow). |

## Publicarla gratis

La app tiene que estar en una dirección **https** para poder instalarse y usar la cámara. Cualquiera de estas opciones vale.

**Netlify Drop (la más fácil, sin cuenta de programador)**
1. Entra en https://app.netlify.com/drop
2. Arrastra la carpeta `bocado-rush-app` entera.
3. Netlify te da una dirección del tipo `https://nombre.netlify.app`. Puedes cambiar el nombre en la configuración del sitio.

**GitHub Pages**
1. Crea un repositorio y sube el contenido de esta carpeta.
2. En *Settings → Pages*, elige la rama `main` y la carpeta raíz.

**Vercel**
1. Ejecuta `npx vercel` dentro de esta carpeta, o importa el repositorio en vercel.com.

## Instalarla

- **Android / Chrome / Edge:** botón «Instalar app» arriba a la derecha, o el icono de instalar en la barra de direcciones.
- **iPhone / iPad:** en Safari, pulsa Compartir y luego «Añadir a pantalla de inicio». El botón «Instalar app» de la página lo explica.
- **Mac / Windows:** Chrome o Edge muestran «Instalar Bocado Rush» en la barra de direcciones.

## Usarla en directo

- **Enlaces de reto:** «Copiar enlace» da una dirección como `https://tu-sitio/?reto=BR-3A-K7QXM`. Quien la abre entra con el reto ya cargado. Funciona también con los códigos `BRX-` de platos propios y nivel a medida.
- **OBS:** añade una *Fuente de navegador* con `https://tu-sitio/#overlay-green` (o `#overlay`, con fondo transparente, o `#overlay-magenta`) y activa «Controlar audio mediante OBS» si quieres la música en el directo. Para manejar el reto dentro de OBS, usa *Interactuar* sobre la fuente: Espacio pausa, A pide agua, S salta un paso, Esc termina.
- **Grabar:** en la app publicada, la opción «Cámara y micro» sí funciona. El vídeo se descarga en MP4 o WebM según el navegador.

## Cambiar algo

Edita `../bocado-rush.html` y ejecuta:

```bash
python3 tools/build.py
```

Vuelve a subir la carpeta. Quien ya tenga la app instalada verá el aviso «Hay una versión nueva» y se actualiza con un toque.

## Probarla en tu ordenador

```bash
python3 -m http.server 8765
```

Abre http://localhost:8765. En `localhost` el modo sin conexión y la instalación funcionan igual que en https.
