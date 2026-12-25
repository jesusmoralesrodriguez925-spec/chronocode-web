(function () {
  var SERVIDOR = "https://chronocode-tienda.onrender.com";
  var KEY = "chronocode-sesion";

  function guardarDesdeHash() {
    var m = location.hash.match(/sesion=([^&]+)/);
    if (!m) return false;
    try { localStorage.setItem(KEY, m[1]); } catch (e) {}
    history.replaceState(null, "", location.pathname + location.search);
    return true;
  }

  window.ChronoSesion = {
    servidor: SERVIDOR,
    token: function () {
      try {
        var t = localStorage.getItem(KEY);
        if (t) return t;
        var a = JSON.parse(localStorage.getItem("chronocode-auth") || "null");
        return (a && a.access_token) ? a.access_token : null;
      } catch (e) { return null; }
    },
    cerrar: function () { try { localStorage.removeItem(KEY); } catch (e) {} },
    cabeceras: function () {
      var t = this.token();
      return t ? { Authorization: "Bearer " + t } : {};
    },
    urlLogin: function () {
      return SERVIDOR + "/auth/github?volver=" + encodeURIComponent(location.href.split("#")[0]);
    },
    recibioSesion: guardarDesdeHash()
  };
})();
