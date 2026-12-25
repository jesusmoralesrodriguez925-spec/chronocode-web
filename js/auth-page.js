(function () {
  var A = window.ChronoAuth;
  if (!A) return;
  var HOME = "/chronocode-web/";

  function el(id) { return document.getElementById(id); }
  function valor(id) { var i = el(id); return i ? i.value.trim() : ""; }
  function estado(texto) { var s = el("auth-status"); if (s) s.textContent = texto; }

  document.querySelectorAll(".eye").forEach(function (b) {
    b.addEventListener("click", function () {
      var input = el(b.getAttribute("data-target"));
      if (!input) return;
      var ver = input.type === "password";
      input.type = ver ? "text" : "password";
      b.setAttribute("aria-label", ver ? "Ocultar contraseña" : "Mostrar contraseña");
      b.setAttribute("aria-pressed", ver ? "true" : "false");
    });
  });

  function errorLogin(err) {
    var c = (err && err.codigo) || "", t = (err && err.message) || "";
    if (c === "invalid_credentials" || /invalid login credentials/i.test(t)) return "Correo o contraseña incorrectos.";
    if (c === "email_not_confirmed" || /email not confirmed/i.test(t)) return "Confirma tu correo antes de iniciar sesión. Revisa tu bandeja de entrada.";
    if (/rate limit|too many/i.test(t)) return "Demasiados intentos. Espera unos minutos.";
    return "No se pudo iniciar sesión. Inténtalo de nuevo.";
  }

  function errorRegistro(err) {
    var c = (err && err.codigo) || "", t = (err && err.message) || "";
    if (c === "user_already_exists" || /already registered|already exists/i.test(t)) return "Esa cuenta ya existe. Inicia sesión.";
    if (/password/i.test(t) && /(short|least|weak|characters)/i.test(t)) return "La contraseña debe tener al menos 10 caracteres.";
    if (/rate limit|too many/i.test(t)) return "Demasiados intentos. Espera unos minutos.";
    return "No se pudo crear la cuenta. Inténtalo de nuevo.";
  }

  var formLogin = el("form-login");
  if (formLogin) {
    var bloqueEntrar = el("bloque-entrar");
    var bloqueSesion = el("bloque-sesion");
    var quien = el("sesion-quien");
    var formNueva = el("form-newpass");
    var btnGH = el("btn-github");
    if (btnGH && window.ChronoSesion) btnGH.href = ChronoSesion.urlLogin();

    function pintarSesion() {
      A.sesionFresca().then(function (s) {
        var gh = window.ChronoSesion && ChronoSesion.token();
        var dentro = !!(s || gh);
        if (bloqueEntrar) bloqueEntrar.hidden = dentro;
        if (bloqueSesion) bloqueSesion.hidden = !dentro;
        if (quien) quien.textContent = s ? s.user.email : "GitHub";
      });
    }

    formLogin.addEventListener("submit", function (e) {
      e.preventDefault();
      var correo = valor("login-email").toLowerCase();
      var pass = valor("login-pass");
      if (!correo || !pass) { estado("Escribe tu correo y tu contraseña."); return; }
      estado("Iniciando sesión…");
      A.entrar(correo, pass).then(function () {
        formLogin.reset();
        estado("Sesión iniciada. Te llevamos al inicio…");
        setTimeout(function () { location.href = HOME; }, 800);
      }).catch(function (err) { estado(errorLogin(err)); });
    });

    var btnSalir = el("btn-salir");
    if (btnSalir) btnSalir.addEventListener("click", function () {
      A.salir().then(function () {
        if (window.ChronoSesion) ChronoSesion.cerrar();
        estado("Sesión cerrada.");
        pintarSesion();
      });
    });

    if (formNueva) formNueva.addEventListener("submit", function (e) {
      e.preventDefault();
      var p1 = valor("new-pass"), p2 = valor("new-pass2");
      if (p1.length < 10) { estado("La contraseña debe tener al menos 10 caracteres."); return; }
      if (p1 !== p2) { estado("Las contraseñas no coinciden."); return; }
      A.nuevaContrasena(p1).then(function () {
        formNueva.reset();
        formNueva.hidden = true;
        if (bloqueEntrar) bloqueEntrar.hidden = true;
        estado("Contraseña actualizada. Ya tienes sesión iniciada.");
        pintarSesion();
      }).catch(function (err) { estado((err && err.message) || "No se pudo cambiar la contraseña."); });
    });

    A.procesarHash().then(function (r) {
      if (r && r.tipo === "recovery") {
        if (bloqueEntrar) bloqueEntrar.hidden = true;
        if (bloqueSesion) bloqueSesion.hidden = true;
        if (formNueva) formNueva.hidden = false;
        estado("Escribe tu nueva contraseña.");
        return;
      }
      if (r && (r.tipo === "signup" || r.tipo === "email_change")) {
        estado("Correo confirmado. Ya iniciaste sesión.");
      }
      pintarSesion();
    });
    pintarSesion();
  }

  var formSignup = el("form-signup");
  if (formSignup) formSignup.addEventListener("submit", function (e) {
    e.preventDefault();
    var correo = valor("signup-email").toLowerCase();
    var p1 = valor("signup-pass"), p2 = valor("signup-pass2");
    if (p1.length < 10) { estado("La contraseña debe tener al menos 10 caracteres."); return; }
    if (p1 !== p2) { estado("Las contraseñas no coinciden."); return; }
    estado("Creando tu cuenta…");
    A.registrar(correo, p1).then(function () {
      formSignup.reset();
      estado("Cuenta creada. Te enviamos un correo: confírmalo y luego inicia sesión.");
    }).catch(function (err) { estado(errorRegistro(err)); });
  });

  var formForgot = el("form-forgot");
  if (formForgot) formForgot.addEventListener("submit", function (e) {
    e.preventDefault();
    var correo = valor("forgot-email").toLowerCase();
    if (!correo) { estado("Escribe tu correo."); return; }
    estado("Enviando…");
    A.recuperar(correo).then(function () {
      formForgot.reset();
      estado("Revisa tu correo (también Spam). Si tienes una cuenta con ese correo, recibirás un enlace en unos minutos.");
    }).catch(function () {
      estado("No se pudo enviar el enlace. Inténtalo en unos minutos.");
    });
  });

  var formReset = el("form-newpass");
  if (formReset && !formLogin) {
    A.procesarHash().then(function (r) {
      if (r && r.tipo === "recovery") {
        estado("Escribe tu nueva contraseña.");
      } else if (!A.sesionValida()) {
        estado("Este enlace ya no es válido. Pide uno nuevo desde ¿Olvidaste tu contraseña?");
        formReset.hidden = true;
      }
    });
    formReset.addEventListener("submit", function (e) {
      e.preventDefault();
      var p1 = valor("new-pass"), p2 = valor("new-pass2");
      if (p1.length < 10) { estado("La contraseña debe tener al menos 10 caracteres."); return; }
      if (p1 !== p2) { estado("Las contraseñas no coinciden."); return; }
      A.nuevaContrasena(p1).then(function () {
        formReset.reset();
        estado("Contraseña actualizada. Te llevamos al inicio…");
        setTimeout(function () { location.href = HOME; }, 1000);
      }).catch(function (err) { estado((err && err.message) || "No se pudo cambiar la contraseña."); });
    });
  }
})();
