(function () {
  var btn = document.getElementById("abrir-perfil");
  var modal = document.getElementById("perfil-modal");
  var cuerpo = document.getElementById("perfil-cuerpo");
  var cerrar = document.getElementById("perfil-cerrar");
  var menu = document.getElementById("menu-panel");
  var btnMenu = document.querySelector(".menu-btn");
  if (!btn || !modal || !cuerpo || !window.ChronoSesion) return;

  var S = window.ChronoSesion;

  function boton(texto, onclick) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "tienda-comprar"; b.textContent = texto;
    b.addEventListener("click", onclick);
    return b;
  }

  function linea(etiqueta, valor) {
    var p = document.createElement("p");
    p.className = "tienda-desc";
    var s = document.createElement("strong"); s.textContent = etiqueta + ": ";
    p.appendChild(s);
    p.appendChild(document.createTextNode(valor));
    return p;
  }

  function render() {
    cuerpo.textContent = "";
    var cargando = document.createElement("p"); cargando.className = "tienda-intro"; cargando.textContent = "Cargando…";
    cuerpo.appendChild(cargando);

    if (!S.token()) {
      cuerpo.textContent = "";
      var p = document.createElement("p"); p.className = "tienda-intro";
      p.textContent = "No has iniciado sesión. Con tu cuenta de GitHub verás aquí tus datos y tus pedidos.";
      cuerpo.appendChild(p);
      cuerpo.appendChild(boton("Entrar con GitHub", function () { location.href = S.urlLogin(); }));
      return;
    }

    fetch(S.servidor + "/api/yo", { headers: S.cabeceras() }).then(function (r) { return r.json(); }).then(function (d) {
      cuerpo.textContent = "";
      if (!d.login) {
        S.cerrar();
        render();
        return;
      }
      var t = document.createElement("h3"); t.textContent = "Tu cuenta"; cuerpo.appendChild(t);
      cuerpo.appendChild(linea("Proveedor", "GitHub"));
      cuerpo.appendChild(linea("Usuario", d.login));
      cuerpo.appendChild(linea("ID", String(d.id)));
      cuerpo.appendChild(boton("Cerrar sesión", function () { S.cerrar(); render(); }));
    }).catch(function () {
      cuerpo.textContent = "No se pudo comprobar tu sesión. Revisa tu conexión.";
    });
  }

  function abrirPerfil() {
    if (menu) menu.hidden = true;
    if (btnMenu) btnMenu.setAttribute("aria-expanded", "false");
    render();
    modal.hidden = false;
    document.body.classList.add("bloqueado");
    cerrar.focus();
  }

  function cerrarPerfil() {
    modal.hidden = true;
    document.body.classList.remove("bloqueado");
    if (btnMenu) btnMenu.focus();
  }

  btn.addEventListener("click", abrirPerfil);
  cerrar.addEventListener("click", cerrarPerfil);
  document.addEventListener("keydown", function (e) { if (!modal.hidden && e.key === "Escape") cerrarPerfil(); });
  if (S.recibioSesion) abrirPerfil();
})();
