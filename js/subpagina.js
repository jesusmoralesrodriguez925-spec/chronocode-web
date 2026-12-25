(function () {
  function abrirSeccion(idBoton, idCerrar) {
    var b = document.getElementById(idBoton);
    if (b) b.click();
    var c = document.getElementById(idCerrar);
    if (c) c.addEventListener("click", function () { location.href = "/chronocode-web/"; });
  }
  document.addEventListener("DOMContentLoaded", function () {
    var ruta = location.pathname.replace(/\/+$/, "");
    if (/\/products$/.test(ruta)) abrirSeccion("abrir-tienda", "tienda-cerrar");
    if (/\/docs$/.test(ruta)) abrirSeccion("abrir-doc", "doc-cerrar");
    if (/\/profile$/.test(ruta)) abrirSeccion("abrir-perfil", "perfil-cerrar");
  });
})();
