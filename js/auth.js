(function () {
  var SB_URL = "https://fzjjzdfivdlbnhqpwgln.supabase.co";
  var SB_KEY = "sb_publishable_2NF_F21t3zy66DFYlKtmwQ_ZuPOWA9t";
  var KEY = "chronocode-auth";
  var LOGIN_URL = "https://jesusmoralesrodriguez925-spec.github.io/chronocode-web/login/";

  function leer() {
    try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { return null; }
  }
  function guardar(s) {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
  }
  function borrar() {
    try { localStorage.removeItem(KEY); } catch (e) {}
  }

  function peticion(ruta, metodo, cuerpo, token) {
    var cab = { "apikey": SB_KEY, "Content-Type": "application/json" };
    if (token) cab["Authorization"] = "Bearer " + token;
    return fetch(SB_URL + ruta, {
      method: metodo,
      headers: cab,
      body: cuerpo ? JSON.stringify(cuerpo) : undefined
    }).then(function (r) {
      return r.text().then(function (t) {
        var d = {};
        try { d = t ? JSON.parse(t) : {}; } catch (e) { d = {}; }
        if (!r.ok) {
          var err = new Error(d.msg || d.error_description || d.message || ("Error " + r.status));
          err.codigo = d.error_code || "";
          throw err;
        }
        return d;
      });
    });
  }

  function guardarSesion(d) {
    var s = {
      access_token: d.access_token,
      refresh_token: d.refresh_token,
      expires_at: Math.floor(Date.now() / 1000) + Number(d.expires_in || 3600),
      user: { id: d.user.id, email: d.user.email }
    };
    guardar(s);
    return s;
  }

  function sesionValida() {
    var s = leer();
    return (s && s.access_token) ? s : null;
  }

  function refrescar(s) {
    return peticion("/auth/v1/token?grant_type=refresh_token", "POST", { refresh_token: s.refresh_token })
      .then(function (d) { return guardarSesion(d); })
      .catch(function () { borrar(); return null; });
  }

  function sesionFresca() {
    var s = sesionValida();
    if (!s) return Promise.resolve(null);
    if (s.expires_at - 60 > Math.floor(Date.now() / 1000)) return Promise.resolve(s);
    return refrescar(s);
  }

  function registrar(email, password) {
    return peticion("/auth/v1/signup?redirect_to=" + encodeURIComponent(LOGIN_URL), "POST", { email: email, password: password })
      .then(function (d) {
        if (d && Array.isArray(d.identities) && d.identities.length === 0) {
          var e = new Error("user_already_exists");
          e.codigo = "user_already_exists";
          throw e;
        }
        return d;
      });
  }

  function entrar(email, password) {
    return peticion("/auth/v1/token?grant_type=password", "POST", { email: email, password: password })
      .then(function (d) { return guardarSesion(d); });
  }

  function salir() {
    var s = sesionValida();
    var p = s ? peticion("/auth/v1/logout", "POST", null, s.access_token).catch(function () {}) : Promise.resolve();
    borrar();
    return p;
  }

  function recuperar(email) {
    return peticion("/auth/v1/recover?redirect_to=" + encodeURIComponent("https://jesusmoralesrodriguez925-spec.github.io/chronocode-web/reset/"), "POST", { email: email });
  }

  function nuevaContrasena(password) {
    return sesionFresca().then(function (s) {
      if (!s) throw new Error("Your reset link expired. Request a new one.");
      return peticion("/auth/v1/user", "PUT", { password: password }, s.access_token);
    });
  }

  function procesarHash() {
    var h = location.hash.replace(/^#/, "");
    if (!h || h.indexOf("access_token=") === -1) return Promise.resolve(null);
    var p = new URLSearchParams(h);
    var access = p.get("access_token");
    var refresh = p.get("refresh_token");
    var tipo = p.get("type") || "";
    if (!access || !refresh) return Promise.resolve(null);
    return peticion("/auth/v1/user", "GET", null, access).then(function (u) {
      var s = guardarSesion({
        access_token: access,
        refresh_token: refresh,
        expires_in: Number(p.get("expires_in") || 3600),
        user: u
      });
      history.replaceState(null, "", location.pathname + location.search);
      return { tipo: tipo, sesion: s };
    }).catch(function () {
      history.replaceState(null, "", location.pathname + location.search);
      return null;
    });
  }

  window.ChronoAuth = {
    registrar: registrar,
    entrar: entrar,
    salir: salir,
    recuperar: recuperar,
    nuevaContrasena: nuevaContrasena,
    sesionFresca: sesionFresca,
    sesionValida: sesionValida,
    procesarHash: procesarHash
  };
  sesionFresca();
})();
