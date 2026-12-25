(function () {
  var A = window.ChronoAuth;
  if (!A) return;

  var msg = document.getElementById("auth-status");
  var fuera = document.getElementById("auth-signed-out");
  var dentro = document.getElementById("auth-signed-in");
  var correoTxt = document.getElementById("auth-email");
  var formLogin = document.getElementById("form-login");
  var formRegistro = document.getElementById("form-register");
  var formRecuperar = document.getElementById("form-recover");
  var formNueva = document.getElementById("form-newpass");
  var btnSalir = document.getElementById("btn-signout");
  var btnOlvido = document.getElementById("btn-recover-open");
  if (!msg || !fuera || !dentro) return;

  function mostrar(texto) { msg.textContent = texto; }

  function traducir(err) {
    var t = (err && err.message) || "";
    if (/invalid login/i.test(t)) return "Wrong email or password.";
    if (/not confirmed/i.test(t)) return "Confirm your email first. Check your inbox.";
    if (/already registered|already exists/i.test(t)) return "That email already has an account. Sign in or reset your password.";
    if (/password/i.test(t) && /(short|least|weak)/i.test(t)) return "Your password must have at least 10 characters.";
    if (/rate limit|too many/i.test(t)) return "Too many attempts. Wait a few minutes and try again.";
    return "Something went wrong. Try again in a moment.";
  }

  function pintar() {
    A.sesionFresca().then(function (s) {
      if (s) {
        fuera.hidden = true;
        dentro.hidden = false;
        correoTxt.textContent = s.user.email;
      } else {
        dentro.hidden = true;
        fuera.hidden = false;
      }
    });
  }

  function mostrarFormulario(nombre) {
    [formLogin, formRegistro, formRecuperar, formNueva].forEach(function (f) {
      if (f) f.hidden = (f.id !== nombre);
    });
  }

  function correoDe(form) {
    return form.querySelector('input[type="email"]').value.trim().toLowerCase();
  }

  if (formLogin) formLogin.addEventListener("submit", function (e) {
    e.preventDefault();
    var pass = formLogin.querySelector('input[type="password"]').value;
    mostrar("Signing in…");
    A.entrar(correoDe(formLogin), pass).then(function () {
      formLogin.reset();
      mostrar("Signed in.");
      pintar();
    }).catch(function (err) { mostrar(traducir(err)); });
  });

  if (formRegistro) formRegistro.addEventListener("submit", function (e) {
    e.preventDefault();
    var pass = formRegistro.querySelectorAll('input[type="password"]');
    if (pass[0].value.length < 10) { mostrar("Your password must have at least 10 characters."); return; }
    if (pass[0].value !== pass[1].value) { mostrar("The passwords do not match."); return; }
    mostrar("Creating your account…");
    A.registrar(correoDe(formRegistro), pass[0].value).then(function () {
      formRegistro.reset();
      mostrar("Account created. Check your inbox and confirm your email, then sign in here.");
    }).catch(function (err) { mostrar(traducir(err)); });
  });

  if (btnOlvido) btnOlvido.addEventListener("click", function () {
    mostrarFormulario("form-recover");
    mostrar("Enter your email and we will send you a link to set a new password.");
  });

  if (formRecuperar) formRecuperar.addEventListener("submit", function (e) {
    e.preventDefault();
    mostrar("Sending…");
    A.recuperar(correoDe(formRecuperar)).then(function () {
      mostrar("If that email has an account, we sent you a link to reset your password.");
    }).catch(function (err) { mostrar(traducir(err)); });
  });

  if (formNueva) formNueva.addEventListener("submit", function (e) {
    e.preventDefault();
    var pass = formNueva.querySelectorAll('input[type="password"]');
    if (pass[0].value.length < 10) { mostrar("Your password must have at least 10 characters."); return; }
    if (pass[0].value !== pass[1].value) { mostrar("The passwords do not match."); return; }
    A.nuevaContrasena(pass[0].value).then(function () {
      formNueva.reset();
      mostrarFormulario("");
      mostrar("Password updated. You are signed in.");
      pintar();
    }).catch(function (err) { mostrar(traducir(err)); });
  });

  if (btnSalir) btnSalir.addEventListener("click", function () {
    A.salir().then(function () {
      mostrar("Signed out.");
      pintar();
    });
  });

  A.procesarHash().then(function (r) {
    if (r && r.tipo === "recovery") {
      mostrarFormulario("form-newpass");
      mostrar("Choose your new password.");
    } else if (r && (r.tipo === "signup" || r.tipo === "email_change")) {
      mostrar("Your email is confirmed. You are signed in.");
    }
    pintar();
  });
})();
