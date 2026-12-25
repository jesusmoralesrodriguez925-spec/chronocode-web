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
          item.appendChild(boton("Cancelar compra", function () { window.ChronoPedidos.cancelar(p.id, panel, function () { render(); }); }));
        } else if (p.estado === "pagado") {
          item.appendChild(boton("⬇ Descargar", function () { window.ChronoPedidos.descargar(p.id, panel); }));
          item.appendChild(boton("Borrar compra", function () { borrarCompra(p.id, item); }));
        }
        zona.appendChild(item);
      });
    }).catch(function () {
      zona.textContent = "No se pudieron cargar tus pedidos. Revisa tu conexión.";
    });
  }

  function listaFavoritos(caja) {
    var t = document.createElement("h3"); t.textContent = "Mis favoritos"; caja.appendChild(t);
    var zona = document.createElement("div"); caja.appendChild(zona);
    var ids = [];
    try { ids = JSON.parse(localStorage.getItem("chronocode-favoritos") || "[]"); } catch (e) {}
    if (!ids.length) {
      zona.textContent = "Todavía no tienes favoritos. Toca el corazón de un sticker para guardarlo.";
      return;
    }
    fetch(S.servidor + "/api/productos").then(function (r) { return r.json(); }).then(function (cfg) {
      cfg.productos.filter(function (p) { return ids.indexOf(p.id) !== -1; }).forEach(function (p) {
        var item = document.createElement("div"); item.className = "tienda-card";
        var img = document.createElement("img");
        img.src = S.servidor + p.img; img.alt = p.nombre;
        img.style.width = "64px"; img.style.height = "64px"; img.style.objectFit = "contain";
        var n = document.createElement("p"); n.className = "tienda-desc";
        n.textContent = p.nombre + " · " + p.desc;
        item.appendChild(img); item.appendChild(n); zona.appendChild(item);
      });
    }).catch(function () { zona.textContent = "No se pudieron cargar tus favoritos."; });
  }

  function borrarCompra(id, item) {
    if (!confirm("¿Borrar esta compra? Se elimina por completo y ya no podrás descargarla.")) return;
    fetch(S.servidor + "/api/pedidos/" + id + "/borrar", { method: "POST", headers: S.cabeceras() })
      .then(function (r) { if (!r.ok) throw new Error(String(r.status)); item.remove(); })
      .catch(function () { alert("No se pudo borrar la compra. Inténtalo de nuevo."); });
  }

  function render() {
    cuerpo.textContent = "";
    if (!S.token()) {
      var p = document.createElement("p"); p.className = "tienda-intro";
      p.textContent = "No has iniciado sesión. Inicia sesión para ver tus datos y tus pedidos.";
      cuerpo.appendChild(p);
      cuerpo.appendChild(boton("Iniciar sesión", function () { location.href = "/chronocode-web/login/"; }));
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
      cuerpo.appendChild(boton("Cerrar sesión", function () { S.cerrar(); if (window.ChronoAuth) { ChronoAuth.salir().then(function () { render(); }); } else { render(); } }));
      var caja = document.createElement("div");
      cuerpo.appendChild(caja);
      listaPedidos(caja);
      if (window.ChronoAdminPintar) window.ChronoAdminPintar();
      listaFavoritos(caja);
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
