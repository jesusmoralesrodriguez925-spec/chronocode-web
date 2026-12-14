# ChronoCode · Web

Sitio público de ChronoCode, el agente de programación para Termux. Se publica con GitHub Pages desde la rama `master`.

Dirección: https://jesusmoralesrodriguez925-spec.github.io/chronocode-web/

## Estructura

- `index.html`: la página principal (portada, funciones, instalación, evidencias, proveedores, donaciones).
- `assets/`: logo, imágenes y logos de proveedores.
- `legal/`: política de privacidad, términos de uso y política del consumidor.
- `favicon.png`, `apple-touch-icon.png`: iconos del sitio.
- `sitemap.xml`, `robots.txt`: para los buscadores.

## Ver en local

```bash
cd chronocode-web
python3 -m http.server 8080
Y abre http://localhost:8080 en el navegador.

Notas

• Las páginas de legal/ son borradores y deben revisarse antes de darlas por definitivas.
• La dirección de donación en BEP20 debe coincidir con la del README del repo principal.

Licencia

Contenido bajo la licencia MIT del proyecto ChronoCode.
