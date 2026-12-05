# ZEST — portfolio

Portfolio personal de **Zest**: builder, desarrollo web, lógica de eventos con ConditionalEvents, roleplay y moderación. Buenos Aires, Argentina ✦ under 011.

**Web:** https://zestdeaura.github.io/zest-portfolio/ (si GitHub Pages está activado)

Estética dark Y2K / retro-digital con onda under argento: cromado, letras góticas, estrellas, alambre de púas, ruido tipo CRT y bastante 3D.

---

## Qué tiene

- **Hero en 3D:** un cristal cromado que se deforma, con anillos, partículas y "ZEST" en letras cromadas (Three.js).
- **Avatar** en una ventana estilo sistema operativo viejo, con glitch y un sello que gira.
- **Sobre mí:** el texto se ilumina palabra por palabra, más un cubo 3D con las 6 mascotas que se puede girar.
- **Roles** en tarjetas con inclinación 3D, borde que brilla siguiendo el mouse y una construcción de bloques animada.
- **Mi skin de Minecraft en 3D:** el personaje armado en 3D sobre un podio, con nametag. Se gira arrastrando, la cabeza sigue al mouse, saluda si lo tocás y tiene botones para caminar, desarmarlo en piezas, sacar o poner la 2ª capa y ponerlo de frente. Está hecho con CSS 3D, así que no necesita WebGL.
- **Mixtape:** una caja de CD en 3D. El disco sale solo, la caja se da vuelta y atrás está el tracklist, que navega por la página.
- **skills.cfg:** ventana con pestañas y una config de ConditionalEvents que se escribe sola.
- **Frase "TAMO CHELO"** (El Noba) en letras 3D extruidas.
- **Moodboard:** stickers que se arrastran (con flash de cámara) y la playlist de Spotify.
- **Contacto:** botones que copian el Discord y el mail.
- **Extras:** cursor propio con estela de estrellas, títulos que se "decodifican" al aparecer, barra de progreso, reloj en vivo de Buenos Aires, pantalla de inicio y un easter egg (escribí `chelo` en cualquier parte de la página).

Todo es HTML, CSS y JavaScript sin frameworks. Funciona en compu y en celular, y respeta la opción del sistema de "reducir movimiento".

## Estructura

```
index.html        la página
css/style.css     todos los estilos
js/main.js        interacciones, animaciones y la playlist
js/gl.js          la escena 3D del hero
assets/           fotos (img1 a img6), la skin (skin.png) e imagen para compartir el link (og.jpg)
```

## Cómo cambiar cosas

| Qué | Dónde |
| --- | --- |
| **Fotos** | Reemplazá el archivo en `assets/` dejando el mismo nombre. `img1` auriculares · `img2` lentes · `img3` sheriff · `img4` vaquero en el pasto · `img5` gato con hélice · `img6` gatito (avatar, tapa del mixtape e ícono de la pestaña). |
| **Skin de Minecraft** | Reemplazá `assets/skin.png` por tu skin (64×64). Si tu skin usa brazos de 4 píxeles (modelo clásico/Steve), en `index.html` buscá `data-model="slim"` y cambialo por `data-model="classic"`. |
| **Playlist de Spotify** | En `js/main.js`, cambiá `SPOTIFY_ID` por el código que va después de `open.spotify.com/playlist/` en el link de tu playlist. |
| **Discord y mail** | En `index.html`, sección `contact` (buscá `zest_16` y `zkcat17@gmail.com`). Cambiá el texto y también el `data-copy`. |
| **Frase** | En `index.html`, sección `quote` (buscá `TAMO` y `CHELO`). |
| **Tracklist del mixtape** | En `index.html`, buscá `tracklist`. |
| **Colores** | Al principio de `css/style.css`, en `:root` (`--ice` es el celeste, `--red` el rojo). |
| **Imagen al compartir el link** | `assets/og.jpg` (1200×630). Si publicás la página en otra dirección, cambiá la URL de `og:image` en el `<head>` de `index.html`. |

## Publicarla gratis con GitHub Pages

1. En este repositorio andá a **Settings → Pages**.
2. En **Build and deployment**, elegí **Deploy from a branch**, branch **main** y carpeta **/ (root)**. Guardá.
3. En uno o dos minutos la página queda online en `https://zestdeaura.github.io/zest-portfolio/`.

GitHub Pages gratis funciona solo con repositorios **públicos**.

## Probarla en tu compu

Abrí `index.html` en el navegador, o mejor levantá un servidor local en la carpeta:

```bash
python3 -m http.server 8000
```

y entrá a http://localhost:8000.

## Notas

- La playlist usa el reproductor oficial de Spotify. Quien no tenga la sesión de Spotify iniciada escucha 30 segundos por tema; siempre está el botón verde para abrirla en Spotify.
- Si Three.js no carga o el dispositivo no tiene WebGL, la página se ve igual, solo que sin el cristal 3D.
- La escena 3D y el reproductor se pausan o cargan solo cuando están en pantalla, para que la página vaya fluida.

## Créditos

- [Three.js](https://threejs.org/) r128 (MIT) para la escena 3D.
- [Lenis](https://github.com/darkroomengineering/lenis) (MIT) para el scroll suave.
- Ruido simplex de Ashima Arts / Stefan Gustavson (MIT).
- Fuentes de Google Fonts: Unbounded, JetBrains Mono, Instrument Serif, Pirata One y Permanent Marker (SIL Open Font License).
- "Tamo chelo": frase de El Noba, como homenaje.

Hecho a mano en Buenos Aires ✦ tamo chelo.
