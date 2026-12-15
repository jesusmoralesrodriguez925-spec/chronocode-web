(function () {
  var btn = document.querySelector(".menu-btn");
  var menu = document.getElementById("menu-panel");
  var abrir = document.getElementById("abrir-doc");
  var modal = document.getElementById("doc-modal");
  var cuerpo = document.getElementById("doc-cuerpo");
  var titulo = document.getElementById("doc-titulo");
  var contador = document.getElementById("doc-contador");
  var prev = document.getElementById("doc-prev");
  var next = document.getElementById("doc-next");
  var cerrar = document.getElementById("doc-cerrar");
  if (!btn || !menu || !abrir || !modal) return;

  var SECCIONES = [
    {
      titulo: "¿Qué es ChronoCode?",
      bloques: [
        ["p", "ChronoCode es un agente de programación para Termux, en Android. Le escribes lo que necesitas en lenguaje natural y él lee tu proyecto, propone cambios y ejecuta comandos."],
        ["p", "Siempre te pide confirmación antes de cambiar un archivo. Usas tu propia API Key y no hay cuentas."]
      ]
    },
    {
      titulo: "Instalación",
      bloques: [
        ["p", "Escribe estas líneas en Termux, una por una:"],
        ["pre", "pkg install -y python git\ngit clone --depth 1 https://github.com/jesusmoralesrodriguez925-spec/chronocode.git\ncd chronocode && bash install.sh"],
        ["p", "Cuando termine, cierra Termux, vuelve a abrirlo y escribe chronocode."]
      ]
    },
    {
      titulo: "Primer uso",
      bloques: [
        ["p", "La primera vez te pide tu clave y la guarda en tu teléfono. También puedes añadirla así:"],
        ["pre", "/key add GEMINI_API_KEY TU_CLAVE"],
        ["p", "Para ver los modelos que tiene tu clave:"],
        ["pre", "/modelo lista gemini"]
      ]
    },
    {
      titulo: "Cómo pedir las cosas",
      bloques: [
        ["p", "Háblale como a un compañero. Cuanto más concreto seas, mejor resultado."],
        ["ul", [
          "Mal: arregla mi proyecto",
          "Bien: en main.py, la función saludo() falla si el nombre está vacío; haz que pida el nombre hasta que no esté vacío"
        ]],
        ["p", "Si la tarea es grande, pide primero un plan con /plan. No toca nada."]
      ]
    },
    {
      titulo: "Confirmación y verificación",
      bloques: [
        ["p", "Antes de crear, cambiar o borrar un archivo, ChronoCode te muestra el cambio y pregunta:"],
        ["pre", "¿Guardar saludo.py? [s/N]:"],
        ["p", "s aplica el cambio. N o Enter lo cancela. Cuando escribe un archivo Python, lo revisa de inmediato: ✓ si está bien, ✗ si tiene un error, y lo intenta corregir hasta 3 veces."]
      ]
    },
    {
      titulo: "Comandos",
      bloques: [
        ["ul", [
          "/help: muestra los comandos",
          "/key add NOMBRE CLAVE y /key del NOMBRE: gestiona tus claves",
          "/modelo lista PROVEEDOR: muestra los modelos disponibles",
          "/rewind [N]: deshace el último cambio o los últimos N",
          "/plan TAREA: propone un plan sin ejecutarlo",
          "/mapa: mapa de clases y funciones del proyecto",
          "/memory y /remember TEXTO: ver y guardar lo que recuerda",
          "/skills y /comando: crea y usa tus skills y comandos propios",
          "/mcp: servicios externos (GitHub, filesystem y búsqueda web)",
          "!COMANDO: ejecuta algo directo en Termux, por ejemplo !git status"
        ]]
      ]
    },
    {
      titulo: "Servicios externos (MCP)",
      bloques: [
        ["p", "Para ver los servicios y su estado:"],
        ["pre", "/mcp"],
        ["p", "Para conectar uno, por ejemplo búsqueda en internet:"],
        ["pre", "/mcp iniciar web-search"],
        ["p", "Después, menciónalo con @ en tu petición: @web-search ¿qué cambió en la última versión de Python?"]
      ]
    },
    {
      titulo: "Límites",
      bloques: [
        ["ul", [
          "Los modelos pueden equivocarse. Por eso cada cambio pasa por tu confirmación.",
          "Solo funciona en Termux, en Android. No hay versión para Windows, macOS ni Linux de escritorio.",
          "La verificación de sintaxis es solo para Python.",
          "La red móvil puede cortar una tarea a medias. Repite la petición.",
          "Para proyectos grandes, usa un agente de escritorio."
        ]]
      ]
    }
  ];

  var actual = 0;

  function render(bloques) {
    cuerpo.textContent = "";
    bloques.forEach(function (b) {
      if (b[0] === "p") {
        var p = document.createElement("p");
        p.textContent = b[1];
        cuerpo.appendChild(p);
      } else if (b[0] === "pre") {
        var pre = document.createElement("pre");
        var code = document.createElement("code");
        code.textContent = b[1];
        pre.appendChild(code);
        cuerpo.appendChild(pre);
      } else if (b[0] === "ul") {
        var ul = document.createElement("ul");
        b[1].forEach(function (t) {
          var li = document.createElement("li");
          li.textContent = t;
          ul.appendChild(li);
        });
        cuerpo.appendChild(ul);
      }
    });
  }

  function mostrar(i) {
    actual = i;
    titulo.textContent = SECCIONES[i].titulo;
    render(SECCIONES[i].bloques);
    contador.textContent = (i + 1) + " / " + SECCIONES.length;
    prev.disabled = i === 0;
    next.disabled = i === SECCIONES.length - 1;
    cuerpo.scrollTop = 0;
  }

  function abrirVentana() {
    menu.hidden = true;
    btn.setAttribute("aria-expanded", "false");
    modal.hidden = false;
    document.body.classList.add("bloqueado");
    mostrar(0);
    cerrar.focus();
  }

  function cerrarVentana() {
    modal.hidden = true;
    document.body.classList.remove("bloqueado");
    btn.focus();
  }

  btn.addEventListener("click", function () {
    var abierto = menu.hidden;
    menu.hidden = !abierto;
    btn.setAttribute("aria-expanded", String(abierto));
  });
  abrir.addEventListener("click", abrirVentana);
  var cerrarMenu = document.querySelector(".menu-cerrar");
  if (cerrarMenu) {
    cerrarMenu.addEventListener("click", function () {
      menu.hidden = true;
      btn.setAttribute("aria-expanded", "false");
    });
  }
  cerrar.addEventListener("click", cerrarVentana);
  prev.addEventListener("click", function () { if (actual > 0) mostrar(actual - 1); });
  next.addEventListener("click", function () { if (actual < SECCIONES.length - 1) mostrar(actual + 1); });

  document.addEventListener("keydown", function (e) {
    if (modal.hidden) return;
    if (e.key === "Escape") cerrarVentana();
    if (e.key === "ArrowRight" && actual < SECCIONES.length - 1) mostrar(actual + 1);
    if (e.key === "ArrowLeft" && actual > 0) mostrar(actual - 1);
  });
})();
