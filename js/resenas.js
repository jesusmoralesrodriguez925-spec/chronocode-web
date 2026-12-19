(function () {
  var S = window.ChronoSesion;
  var lista = document.getElementById("resenas-lista");
  var btnEnviar = document.getElementById("btn-enviar-resena");
  var form = document.getElementById("resena-form");
  var btnVerMas = document.getElementById("btn-ver-mas");
  if (!S || !lista || !btnEnviar || !form || !btnVerMas) return;

  var PAGINA = 3;
  var offset = 0;
  var VENTANA_MS = 60000;

  function cancelar(id, art, x) {
    var msg = art.querySelector(".resena-msg");
    fetch(S.servidor + "/api/resenas/" + id + "/cancelar", { method: "POST", headers: S.cabeceras() })
      .then(function (r) {
        return r.json().then(function (d) {
          if (!r.ok) throw new Error(d.error || "No se pudo cancelar.");
          return d;
        });
      })
      .then(function () { art.remove(); })
      .catch(function (e) { if (msg) msg.textContent = e.message; if (x) x.remove(); });
  }

  function tarjeta(r) {
    var art = document.createElement("article");
    art.className = "resena-card dinamica";
    art.style.position = "relative";

    var h = document.createElement("strong"); h.textContent = r.nombre; art.appendChild(h);
    var p = document.createElement("p"); p.textContent = r.texto; art.appendChild(p);
    var f = document.createElement("small"); f.textContent = new Date(r.creado).toLocaleDateString("es"); art.appendChild(f);

    if (r.propia) {
      var restante = VENTANA_MS - (Date.now() - new Date(r.creado).getTime());
      if (restante > 0) {
        var x = document.createElement("button");
        x.type = "button";
        x.className = "resena-x";
        x.textContent = "✕";
        x.setAttribute("aria-label", "Cancelar reseña");
        x.title = "Cancelar reseña (solo durante el primer minuto)";
        x.addEventListener("click", function () { cancelar(r.id, art, x); });
        art.appendChild(x);
        var msg = document.createElement("p"); msg.className = "resena-msg"; art.appendChild(msg);
        setTimeout(function () { if (x.parentNode) x.remove(); }, restante);
      }
    }
    return art;
  }

  function cargar(reiniciar) {
    if (reiniciar) {
      offset = 0;
      lista.querySelectorAll(".resena-card.dinamica").forEach(function (n) { n.remove(); });
    }
    fetch(S.servidor + "/api/resenas?offset=" + offset + "&limit=" + PAGINA, { headers: S.cabeceras() })
      .then(function (r) { return r.json(); })
      .then(function (filas) {
        filas.forEach(function (r) { lista.appendChild(tarjeta(r)); });
        offset += filas.length;
        btnVerMas.hidden = filas.length < PAGINA;
      })
      .catch(function () { btnVerMas.hidden = true; });
  }

  btnEnviar.addEventListener("click", function () {
    if (!S.token()) { location.href = S.urlLogin(); return; }
    form.hidden = !form.hidden;
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var nombre = form.querySelector("input").value.trim();
    var texto = form.querySelector("textarea").value.trim();
    var msg = form.querySelector(".resena-msg");
    fetch(S.servidor + "/api/resenas", {
      method: "POST",
      headers: Object.assign({ "Content-Type": "application/json" }, S.cabeceras()),
      body: JSON.stringify({ nombre: nombre, texto: texto })
    }).then(function (r) {
      return r.json().then(function (d) {
        if (!r.ok) throw new Error(d.error || "No se pudo enviar la reseña.");
        return d;
      });
    }).then(function () {
      form.reset(); form.hidden = true; msg.textContent = ""; cargar(true);
    }).catch(function (err) { msg.textContent = err.message; });
  });

  form.querySelector(".resena-cancelar-form").addEventListener("click", function () {
    form.reset(); form.hidden = true;
  });

  btnVerMas.addEventListener("click", function () { cargar(false); });
  cargar(true);
})();
