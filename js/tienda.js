(function () {
  var btnTienda = document.getElementById("abrir-tienda");
  var modal = document.getElementById("tienda-modal");
  var cuerpo = document.getElementById("tienda-cuerpo");
  var cerrar = document.getElementById("tienda-cerrar");
  var menu = document.getElementById("menu-panel");
  var btnMenu = document.querySelector(".menu-btn");
  if (!btnTienda || !modal || !cuerpo || !window.ChronoSesion) return;

  var S = window.ChronoSesion;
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

    var etiqueta = document.createElement("label"); etiqueta.textContent = "Cantidad: ";
    var rango = document.createElement("input");
    rango.type = "range"; rango.min = "1"; rango.max = String(cfg.maximo); rango.step = "1"; rango.value = "1";
    rango.setAttribute("aria-label", "Cantidad de " + p.nombre);
    etiqueta.appendChild(rango);
    art.appendChild(etiqueta);

    var resumen = document.createElement("p"); resumen.className = "tienda-resumen"; art.appendChild(resumen);
    function refrescar() {
      var qty = Number(rango.value);
      var suelto = qty === 1 ? "1 sticker suelto" : qty + " stickers en paquete";
      resumen.textContent = suelto + " · " + total(qty, cfg) + " USDT";
    }
    rango.addEventListener("input", refrescar);
    refrescar();

    var comprar = document.createElement("button");
    comprar.type = "button"; comprar.className = "tienda-comprar";
    comprar.textContent = sesionActiva ? "Comprar" : "Inicia sesión para comprar";
    var aviso = document.createElement("p"); aviso.className = "tienda-aviso";
    comprar.addEventListener("click", function () {
      if (!sesionActiva) { location.href = S.urlLogin(); return; }
      aviso.textContent = "Los pedidos se activan en el siguiente paso. Todavía no se cobra nada.";
    });
    art.appendChild(comprar);
    art.appendChild(aviso);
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
  window.abrirTiendaSesion = abrirTienda;
  if (location.hash === "#productos") abrirTienda();
})();
