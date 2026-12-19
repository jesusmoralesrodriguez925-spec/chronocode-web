(function () {
  var S = window.ChronoSesion;
  var btn = document.getElementById("abrir-perfil");
  if (!S || !btn) return;

  function boton(texto, onclick) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "tienda-comprar"; b.textContent = texto;
    b.addEventListener("click", onclick);
    return b;
  }

  function pintar() {
    var cuerpo = document.getElementById("perfil-cuerpo");
    if (!cuerpo || !S.token() || cuerpo.querySelector(".admin-caja")) return;
    fetch(S.servidor + "/api/admin/pedidos", { headers: S.cabeceras() }).then(function (r) {
      if (!r.ok) throw new Error("no admin");
      return r.json();
    }).then(function (lista) {
      if (cuerpo.querySelector(".admin-caja")) return;
      var caja = document.createElement("div"); caja.className = "admin-caja";
      var t = document.createElement("h3"); t.textContent = "Pagos por confirmar";
      caja.appendChild(t);
      if (!lista.length) {
        var vacio = document.createElement("p"); vacio.className = "tienda-desc";
        vacio.textContent = "No hay pedidos pendientes.";
        caja.appendChild(vacio);
      }
      lista.forEach(function (p) {
        var item = document.createElement("div"); item.className = "tienda-card";
        var info = document.createElement("p"); info.className = "tienda-desc";
        info.textContent = "#" + p.id + " · " + p.producto + " × " + p.cantidad + " · " + p.monto + " USDT · " + p.usuario;
        item.appendChild(info);
        var tx = document.createElement("input");
        tx.type = "text"; tx.placeholder = "Hash de la transacción (opcional)";
        tx.style.width = "100%"; tx.style.margin = "6px 0";
        item.appendChild(tx);
        var msg = document.createElement("p"); msg.className = "tienda-aviso";
        item.appendChild(msg);
        item.appendChild(boton("Confirmar pago", function () {
          fetch(S.servidor + "/api/admin/pedidos/" + p.id + "/pagar", {
            method: "POST",
            headers: Object.assign({ "Content-Type": "application/json" }, S.cabeceras()),
            body: JSON.stringify({ tx: tx.value })
          }).then(function (r) {
            return r.json().then(function (d) { if (!r.ok) throw new Error(d.error || "error"); return d; });
          }).then(function () {
            item.remove();
            msg.textContent = "Pago confirmado.";
          }).catch(function (e) { msg.textContent = e.message; });
        }));
        caja.appendChild(item);
      });
      cuerpo.appendChild(caja);
    }).catch(function () {});
  }

  btn.addEventListener("click", function () { setTimeout(pintar, 1500); });
  setTimeout(pintar, 2500);
  window.ChronoAdminPintar = pintar;
})();
