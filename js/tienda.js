(function () {
  var btnTienda = document.getElementById("abrir-tienda");
  var modal = document.getElementById("tienda-modal");
  var cuerpo = document.getElementById("tienda-cuerpo");
  var cerrar = document.getElementById("tienda-cerrar");
  var menu = document.getElementById("menu-panel");
  var btnMenu = document.querySelector(".menu-btn");
  if (!btnTienda || !modal || !cuerpo || !window.ChronoSesion) return;

  var S = window.ChronoSesion;
  var TELEGRAM = "https://t.me/Jes_Dev";
  var FAV_KEY = "chronocode-favoritos";
  var CORAZON_VACIO = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-4.35-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.65-9.5 9-9.5 9z"/></svg>';
  var CORAZON_LLENO = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-4.35-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.65-9.5 9-9.5 9z"/></svg>';

  function favs() { try { return JSON.parse(localStorage.getItem(FAV_KEY) || "[]"); } catch (e) { return []; } }
  function guardarFavs(l) { try { localStorage.setItem(FAV_KEY, JSON.stringify(l)); } catch (e) {} }

  function total(qty, cfg) {
    var bruto = Number(cfg.unidad) * qty;
    if (qty >= cfg.desde) bruto = bruto * (1 - Number(cfg.descuento));
    return bruto.toFixed(2);
  }

  function boton(texto, clase, onclick) {
    var b = document.createElement("button");
    b.type = "button"; b.className = clase; b.textContent = texto;
    b.addEventListener("click", onclick);
    return b;
  }

  function errorDe(r) {
    if (r.status === 401) return "Tu sesión caducó. Vuelve a entrar con GitHub.";
    return "El servidor no respondió bien (" + r.status + "). Inténtalo en unos minutos.";
  }

  function pintarPedido(panel, p) {
    panel.textContent = "";
    if (p.estado === "pendiente") { vigilarPago(p, panel); }
    var est = p.estado;
    var titulo = document.createElement("p");
    if (est === "pagado") {
      titulo.textContent = "Pago verificado. Ya puedes descargar tu pedido.";
    } else if (est === "expirado") {
      titulo.textContent = "Este pedido expiró. Crea uno nuevo desde la tienda.";
    } else {
      titulo.appendChild(document.createTextNode("Envía exactamente "));
      var monto = document.createElement("strong");
      monto.textContent = p.monto + " USDT";
      titulo.appendChild(monto);
      titulo.appendChild(document.createTextNode(" por la red BNB Smart Chain (BEP20) a:"));
    }
    panel.appendChild(titulo);

    if (est === "pendiente") {
      var dir = document.createElement("code");
      dir.className = "tienda-dir"; dir.textContent = p.direccion;
      panel.appendChild(dir);
      var aviso = document.createElement("p");
      aviso.className = "tienda-aviso";
      aviso.textContent = "Envía solo USDT por BEP20. Otras redes pueden provocar la pérdida de los fondos. El monto exacto es el que ves arriba: si envías otro, no se verifica.";
      panel.appendChild(aviso);
      panel.appendChild(boton("Verificar pago", "tienda-comprar", function () { verificar(p.id, panel); }));
      panel.appendChild(boton("Cancelar compra", "tienda-descargar", function () { cancelar(p.id, panel); }));
    }
    if (est === "pagado") {
      panel.appendChild(boton("⬇ Descargar", "tienda-comprar", function () { descargar(p.id, panel); }));
    }
    var tg = document.createElement("a");
    tg.href = TELEGRAM; tg.target = "_blank"; tg.rel = "noopener";
    tg.className = "tienda-contacto"; tg.textContent = "Hablar conmigo por Telegram";
    panel.appendChild(tg);
  }

  var MENSAJE_PAGO = "Tu pago se verificará lo antes posible y tu producto quedará listo para descargar. " +
    "Vuelve a esta sección en unos minutos y pulsa Verificar pago de nuevo.";

  function cancelar(id, panel, alTerminar) {
    panel.textContent = "Cancelando…";
    fetch(S.servidor + "/api/pedidos/" + id + "/cancelar", { method: "POST", headers: S.cabeceras() })
      .then(function (r) {
        if (r.ok) return r.json();
        return r.json().then(function (d) { throw new Error(d.error || errorDe(r)); }, function () { throw new Error(errorDe(r)); });
      })
      .then(function () {
        if (alTerminar) { alTerminar(); return; }
        panel.textContent = "Compra cancelada. No se cobró nada.";
      })
      .catch(function (e) { panel.textContent = e.message || "No se pudo cancelar la compra."; });
  }

  var timerPago = null;
  function mostrarDescarga(panel, url) {
    var a = document.createElement("a");
    a.href = url; a.className = "tienda-comprar"; a.textContent = "⬇ Descargar sticker";
    a.style.display = "block"; a.style.textAlign = "center"; a.style.textDecoration = "none";
    a.style.marginTop = "8px"; a.setAttribute("download", "");
    panel.appendChild(a);
  }
  function vigilarPago(p, panel) {
    if (timerPago) clearInterval(timerPago);
    timerPago = setInterval(function () {
      fetch(S.servidor + "/api/stickers/status/" + p.id, { headers: S.cabeceras() })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) {
          if (d && d.estado === "pagado") {
            clearInterval(timerPago); timerPago = null;
            panel.textContent = "Pago verificado. Descarga tu sticker:";
            mostrarDescarga(panel, d.descarga);
          }
        }).catch(function () {});
    }, 10000);
  }

  function verificar(id, panel) {
    panel.textContent = "Verificando tu pago…";
    fetch(S.servidor + "/api/pedidos/" + id + "/verificar", { method: "POST", headers: S.cabeceras() })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (p) {
        if (p && p.estado === "pagado") { pintarPedido(panel, p); return; }
        mostrarEnProceso(id, panel);
      })
      .catch(function () { mostrarEnProceso(id, panel); });
  }

  function mostrarEnProceso(id, panel) {
    panel.textContent = "";
    var t = document.createElement("p");
    t.textContent = MENSAJE_PAGO;
    panel.appendChild(t);
    panel.appendChild(boton("Verificar pago de nuevo", "tienda-comprar", function () { verificar(id, panel); }));
  }

  function descargar(id, panel) {
    fetch(S.servidor + "/api/pedidos/" + id + "/descargar", { headers: S.cabeceras() })
      .then(function (r) {
        if (!r.ok) throw new Error(errorDe(r));
        var cd = r.headers.get("Content-Disposition") || "";
        var m = cd.match(/filename="?([^";]+)"?/);
        var nombre = m ? m[1] : "chronocode-pedido";
        return r.blob().then(function (b) { return { blob: b, nombre: nombre }; });
      })
      .then(function (d) {
        var url = URL.createObjectURL(d.blob);
        var a = document.createElement("a");
        a.href = url; a.download = d.nombre;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
      })
      .catch(function (e) { panel.appendChild(document.createTextNode(" " + (e.message || "No se pudo descargar."))); });
  }

  function comprar(producto, cantidad, panel) {
    panel.hidden = false;
    panel.textContent = "Creando tu pedido…";
    fetch(S.servidor + "/api/pedidos", {
      method: "POST",
      headers: Object.assign({ "Content-Type": "application/json" }, S.cabeceras()),
      body: JSON.stringify({ producto: producto, cantidad: Number(cantidad) })
    }).then(function (r) {
      if (!r.ok) throw new Error(errorDe(r));
      return r.json();
    }).then(function (p) { pintarPedido(panel, p); })
      .catch(function (e) { panel.textContent = e.message || "No se pudo crear el pedido."; });
  }

  function tarjeta(p, cfg, sesionActiva) {
    var art = document.createElement("article");
    art.className = "tienda-card";
    var zona = document.createElement("div");
    zona.className = "tienda-img";
    var img = document.createElement("img");
    img.src = S.servidor + p.img; img.alt = p.nombre; img.loading = "lazy";
    zona.appendChild(img);

    var fav = document.createElement("button");
    fav.type = "button"; fav.className = "tienda-fav";
    var marcado = favs().indexOf(p.id) !== -1;
    fav.setAttribute("aria-pressed", String(marcado));
    fav.setAttribute("aria-label", "Guardar en favoritos");
    fav.innerHTML = marcado ? CORAZON_LLENO : CORAZON_VACIO;
    fav.addEventListener("click", function () {
      var l = favs(); var pos = l.indexOf(p.id);
      if (pos === -1) l.push(p.id); else l.splice(pos, 1);
      guardarFavs(l);
      var ahora = pos === -1;
      fav.setAttribute("aria-pressed", String(ahora));
      fav.innerHTML = ahora ? CORAZON_LLENO : CORAZON_VACIO;
    });
    zona.appendChild(fav);
    art.appendChild(zona);

    var h = document.createElement("h3"); h.textContent = p.nombre; art.appendChild(h);
    var d = document.createElement("p"); d.className = "tienda-desc"; d.textContent = p.desc; art.appendChild(d);

    var resumen = document.createElement("p"); resumen.className = "tienda-resumen";
    resumen.textContent = "1 sticker · " + Number(cfg.unidad).toFixed(2) + " USDT";
    art.appendChild(resumen);

    var panel = document.createElement("div");
    panel.className = "tienda-pago"; panel.hidden = true;

    var btnComprar = document.createElement("button");
    btnComprar.type = "button"; btnComprar.className = "tienda-comprar";
    btnComprar.textContent = sesionActiva ? "Comprar" : "Inicia sesión para comprar";
    btnComprar.addEventListener("click", function () {
      if (!sesionActiva) { location.href = S.urlLogin(); return; }
      comprar(p.id, 1, panel);
    });
    art.appendChild(btnComprar);
    art.appendChild(panel);
    return art;
  }

  function cargarCatalogo(intro, grid, sesionActiva, intento) {
    var ctl = new AbortController();
    var timer = setTimeout(function () { ctl.abort(); }, 25000);
    fetch(S.servidor + "/api/productos", { signal: ctl.signal }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    }).then(function (cfg) {
      clearTimeout(timer);
      intro.textContent = "Stickers originales de ChronoCode, a " + Number(cfg.unidad).toFixed(2) +
        " USDT la unidad. Desde " + cfg.desde + " stickers, un " + (Number(cfg.descuento) * 100) + " % menos.";
      cfg.productos.forEach(function (p) { grid.appendChild(tarjeta(p, cfg, sesionActiva)); });
      grid.querySelectorAll("input[type=range]").forEach(function (r) { r.value = "1"; r.dispatchEvent(new Event("input")); });
    }).catch(function () {
      clearTimeout(timer);
      if (intento < 3) {
        intro.textContent = "El servidor está despertando, espera un momento… (intento " + (intento + 1) + " de 3)";
        setTimeout(function () { cargarCatalogo(intro, grid, sesionActiva, intento + 1); }, 4000);
        return;
      }
      intro.textContent = "No se pudo cargar el catálogo. Comprueba tu conexión y toca Productos de nuevo.";
    });
  }

  function render() {
    cuerpo.textContent = "";
    var sesionActiva = !!S.token();
    var intro = document.createElement("p"); intro.className = "tienda-intro";
    intro.textContent = "Cargando productos…";
    cuerpo.appendChild(intro);
    var grid = document.createElement("div"); grid.className = "tienda-grid";
    cuerpo.appendChild(grid);
    cargarCatalogo(intro, grid, sesionActiva, 1);
  }

  function abrirTienda() {
    if (menu) menu.hidden = true;
    if (btnMenu) btnMenu.setAttribute("aria-expanded", "false");
    render();
    modal.hidden = false;
    document.body.classList.add("bloqueado");
    cerrar.focus();
  }

  function cerrarTienda() {
    modal.hidden = true;
    document.body.classList.remove("bloqueado");
    if (btnMenu) btnMenu.focus();
  }

  btnTienda.addEventListener("click", abrirTienda);
  cerrar.addEventListener("click", cerrarTienda);
  document.addEventListener("keydown", function (e) { if (!modal.hidden && e.key === "Escape") cerrarTienda(); });

  window.ChronoPedidos = { verificar: verificar, descargar: descargar, pintar: pintarPedido, errorDe: errorDe, cancelar: cancelar };
})();
