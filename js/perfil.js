(function () {
  var btn = document.getElementById("abrir-perfil");
  var modal = document.getElementById("perfil-modal");
  var cuerpo = document.getElementById("perfil-cuerpo");
  var cerrar = document.getElementById("perfil-cerrar");
  var menu = document.getElementById("menu-panel");
  var btnMenu = document.querySelector(".menu-btn");
  if (!btn || !modal || !cuerpo || !window.ChronoSesion) return;

  var S = window.ChronoSesion;
  var NOMBRES = { chronocode: "ChronoCode", termux: "Termux", confirmar: "¿Guardar? [s/N]", mapa: "/mapa" };

  function boton(texto, onclick) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "tienda-comprar"; b.textContent = texto;
    b.addEventListener("click", onclick);
    return b;
  }

  function linea(etiqueta, valor) {
    var p = document.createElement("p"); p.className = "tienda-desc";
    var s = document.createElement("strong"); s.textContent = etiqueta + ": ";
    p.appendChild(s); p.appendChild(document.createTextNode(valor));
    return p;
  }

  function listaPedidos(caja) {
    var t = document.createElement("h3"); t.textContent = "Mis pedidos"; caja.appendChild(t);
    var zona = document.createElement("div"); caja.appendChild(zona);
    zona.textContent = "Cargando pedidos…";
    fetch(S.servidor + "/api/pedidos", { headers: S.cabeceras() }).then(function (r) {
      if (!r.ok) throw new Error(String(r.status));
      return r.json();
    }).then(function (lista) {
      zona.textContent = "";
      if (!lista.length) { zona.textContent = "Todavía no tienes pedidos."; return; }
      lista.forEach(function (p) {
        var item = document.createElement("div");
        item.className = "tienda-card";
        var titulo = document.createElement("p"); titulo.className = "tienda-desc";
        titulo.textContent = "Pedido #" + p.id + " · " + (NOMBRES[p.producto] || p.producto) +
          " × " + p.cantidad + " · " + p.monto + " USDT · " + p.estado;
        item.appendChild(titulo);
        var panel = document.createElement("div"); panel.className = "tienda-pago";
        item.appendChild(panel);
        if (p.estado === "pendiente") {
          item.appendChild(boton("Verificar pago", function () { window.ChronoPedidos.verificar(p.id, panel); }));
        } else if (p.estado === "pagado") {
          item.appendChild(boton("⬇ Descargar", function () { window.ChronoPedidos.descargar(p.id, panel); }));
        }
        zona.appendChild(item);
      });
    }).catch(function () {
      zona.textContent = "No se pudieron cargar tus pedidos. Revisa tu conexión.";
    });
  }

  function render() {
    cuerpo.textContent = "";
    if (!S.token()) {
      var p = document.createElement("p"); p.className = "tienda-intro";
      p.textContent = "No has iniciado sesión. Con tu cuenta de GitHub verás aquí tus datos y tus pedidos.";
      cuerpo.appendChild(p);
      cuerpo.appendChild(boton("Entrar con GitHub", function () { location.href = S.urlLogin(); }));
      return;
    }
    var cargando = document.createElement("p"); cargando.className = "tienda-intro";
    cargando.textContent = "Cargando…"; cuerpo.appendChild(cargando);
    fetch(S.servidor + "/api/yo", { headers: S.cabeceras() }).then(function (r) { return r.json(); }).then(function (d) {
      cuerpo.textContent = "";
      if (!d.login) { S.cerrar(); render(); return; }
      var t = document.createElement("h3"); t.textContent = "Tu cuenta"; cuerpo.appendChild(t);
      cuerpo.appendChild(linea("Proveedor", "GitHub"));
      cuerpo.appendChild(linea("Usuario", d.login));
      cuerpo.appendChild(linea("ID", String(d.id)));
      cuerpo.appendChild(boton("Cerrar sesión", function () { S.cerrar(); render(); }));
      var caja = document.createElement("div");
      cuerpo.appendChild(caja);
      listaPedidos(caja);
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
