# ChronoCode · Web

Sitio oficial de ChronoCode, el agente de programación para Termux. Se publica con GitHub Pages desde la rama `master`.

Dirección: https://jesusmoralesrodriguez925-spec.github.io/chronocode-web/

## Qué tiene

- **Portada:** qué es ChronoCode, para qué sirve y cómo instalarlo.
- **Menú:** Documentación, Productos y Perfil.
- **Productos:** stickers sueltos de ChronoCode a 1,50 USDT. Pagas por USDT en BEP20, confirmas el pago y descargas el PNG de 2400 px, listo para imprimir en casa.
- **Perfil:** tus datos de GitHub, tus pedidos y tus favoritos.

## Estructura

- `index.html`: la página principal.
- `css/estilos.css` y `js/`: estilos y scripts (tienda, perfil, documentación y sesión).
- `assets/`: logos, proveedores y stickers.
- `legal/`: privacidad, términos y política del consumidor (borradores pendientes de revisión legal).
- `favicon.png`, `apple-touch-icon.png`, `sitemap.xml`, `robots.txt`: para los buscadores.

## Ver en local

```
cd chronocode-web
python3 -m http.server 8080
La tienda y el perfil necesitan el servidor de la tienda publicado, así que su prueba completa se hace desde la web publicada.
```
## Licencia

Contenido bajo la licencia MIT del proyecto ChronoCode.
