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

  function cancelar(id, art) {
    var msg = art.querySelector(".resena-msg");
    fetch(S.servidor + "/api/resenas/" + id + "/cancelar", { method: "POST", headers: S.cabeceras() })
      .then(function (r) {
        return r.json().then(function (d) {
          if (!r.ok) throw new Error(d.error || "No se pudo cancelar.");
          return d;
        });
      })
      .then(function () { art.remove(); })
      .catch(function (e) { msg.textContent = e.message; });
  }

  function tarjeta(r) {
    var art = document.createElement("article");
    art.className = "resena-card dinamica";
    var h = document.createElement("strong"); h.textContent = r.nombre; art.appendChild(h);
    var p = document.createElement("p"); p.textContent = r.texto; art.appendChild(p);
    var f = document.createElement("small"); f.textContent = new Date(r.creado).toLocaleDateString("es"); art.appendChild(f);
    if (r.propia && Date.now() - new Date(r.creado).getTime() < VENTANA_MS) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "resena-cancelar"; b.textContent = "Cancelar reseña";
      b.addEventListener("click", function () { cancelar(r.id, art); });
      art.appendChild(b);
      var m = document.createElement("p"); m.className = "resena-msg"; art.appendChild(m);
    }
    return art;
  }

  function cargar(reiniciar) {
    if (reiniciar) {
      offset = 0;
      lista.querySelectorAll(".resena-card.dinamica").forEach(function (n) { n.remove(); });
    }
    fetch(S.servidor + "/api/resenas?offset=" + offset + "&limit=" + PAGINA)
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
