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
      titulo: "Introducción",
      bloques: [
        ["p", "ChronoCode es un agente de programación de código abierto que funciona en Termux, en Android. Está pensado para resolver tareas concretas desde el teléfono: corregir un error, revisar un registro, crear un archivo pequeño o preparar un texto cuando no hay una computadora disponible."],
        ["p", "Funciona con tu propia clave de un proveedor de inteligencia artificial. No hay cuentas, no hay servidores propios y tu código solo se envía al proveedor que tú eliges."],
        ["p", "La característica principal es el control. El agente propone, tú confirmas. Cada cambio en un archivo y cada comando se muestran antes de ejecutarse, y se pueden deshacer."]
      ]
    },
    {
      titulo: "Cómo funciona",
      bloques: [
        ["p", "Cuando escribes una petición, ChronoCode sigue estos pasos:"],
        ["ul", [
          "Envía tu petición al modelo que elegiste, junto con la memoria del agente y, si existe, el mapa del proyecto.",
          "El modelo decide qué necesita: leer un archivo, buscar texto, crear o editar un archivo, borrar, o ejecutar un comando.",
          "Las acciones que cambian algo te piden confirmación. Ves el cambio exacto y solo se aplica con tu s.",
          "Cada archivo Python que se escribe se revisa de inmediato. Si tiene un error, el agente intenta corregirlo, hasta tres veces.",
          "Al terminar la petición, se revisan otra vez los archivos que cambiaron.",
          "Si pediste renombrar algo, comprueba que el nombre viejo ya no aparece en los archivos editados. Si queda alguno, pide al modelo que lo termine una vez y, si sigue, te avisa con el archivo y la línea.",
          "Si el texto final afirma un cambio que ninguna herramienta confirmó, el agente lo señala al final.",
          "Cada acción queda anotada con fecha, y puedes deshacerla con /rewind."
        ]]
      ]
    },
    {
      titulo: "Instalación",
      bloques: [
        ["p", "Requisitos: Termux instalado (la versión de F-Droid es la recomendada) y conexión a internet."],
        ["p", "Escribe estas líneas en Termux, una por una:"],
        ["pre", "pkg install -y python git\ngit clone --depth 1 https://github.com/jesusmoralesrodriguez925-spec/chronocode.git\ncd chronocode && bash install.sh"],
        ["p", "El instalador pide confirmación antes de instalar paquetes con pkg, descarga las dependencias de Python y crea el comando chronocode. Cuando termine, cierra Termux, vuelve a abrirlo y escribe:"],
        ["pre", "chronocode"]
      ]
    },
    {
      titulo: "Claves y modelos",
      bloques: [
        ["p", "La primera vez, ChronoCode te pide tu clave y la guarda en un archivo .env local, con permisos solo para tu usuario. También puedes añadirla o quitarla en cualquier momento:"],
        ["pre", "/key add GEMINI_API_KEY TU_CLAVE\n/key del GEMINI_API_KEY"],
        ["p", "Para ver los modelos que tu clave puede usar, consulta la lista oficial de cada proveedor:"],
        ["pre", "/modelo lista gemini"],
        ["p", "Para elegir otro modelo de ese proveedor, usa /modelo usar. La elección se guarda en ~/.chronocode/config.json y se mantiene en las siguientes sesiones. Con predeterminado vuelves al modelo de fábrica:"],
        ["pre", "/modelo usar groq openai/gpt-oss-20b\n/modelo usar groq predeterminado"],
        ["p", "Un modelo más grande suele dar mejores resultados, pero consume más cuota de tu clave. Si el proveedor pide esperar por el límite de uso (error 429) un minuto o menos, ChronoCode espera y reintenta. Si el modelo genera mal una llamada a herramienta (error tool_use_failed de Groq), repite la petición hasta 2 veces. Si aun así no responde, pasa al siguiente proveedor que tengas configurado y te dice el motivo, con el código HTTP del error."],
        ["ul", [
          "Probados con clave real: Gemini, Groq, OpenAI y Meta AI.",
          "Soportados y pendientes de prueba: Anthropic, OpenRouter, Mistral AI, Perplexity, Grok (xAI), DeepSeek y Hugging Face."
        ]]
      ]
    },
    {
      titulo: "Escribir peticiones",
      bloques: [
        ["p", "El agente responde mejor cuando la petición indica el archivo, la función y el resultado esperado. Compara:"],
        ["ul", [
          "Poco útil: arregla mi proyecto.",
          "Útil: en main.py, la función saludo() falla si el nombre está vacío; haz que pida el nombre hasta que no esté vacío."
        ]],
        ["p", "Para tareas grandes, usa /plan. Propone los pasos sin tocar nada, y tú decides si seguirlos."],
        ["p", "Pide una cosa a la vez. Las peticiones cortas y concretas son más fáciles de revisar y de deshacer."]
      ]
    },
    {
      titulo: "Confirmación y verificación",
      bloques: [
        ["p", "Antes de crear, cambiar o borrar un archivo, ChronoCode te muestra el contenido o el cambio exacto y pregunta:"],
        ["pre", "¿Guardar saludo.py? [s/N]:"],
        ["p", "s aplica el cambio. N o Enter lo cancela, y no se modifica nada. Si tu petición toca varios archivos y activaste la confirmación agrupada (variable CHRONO_CONFIRMAR_AGRUPADA=1), verás un resumen de todos los cambios y una sola pregunta."],
        ["p", "La verificación revisa la sintaxis de cada archivo Python que se escribe. Si el archivo está bien, aparece ✓. Si tiene un error, aparece ✗, y el agente intenta corregirlo hasta tres veces. La verificación no sustituye tu revisión: detecta errores de sintaxis, no errores de lógica."]
      ]
    },
    {
      titulo: "Herramientas del agente",
      bloques: [
        ["p", "El agente puede usar estas herramientas durante una petición. Las que cambian algo siempre piden confirmación."],
        ["ul", [
          "Leer: abre archivos del proyecto. No pide confirmación.",
          "Buscar: encuentra archivos por nombre y texto dentro del proyecto. No pide confirmación.",
          "Crear y editar: escribe o cambia archivos dentro del proyecto. Pide confirmación.",
          "Borrar: elimina archivos o carpetas dentro del proyecto. Pide confirmación.",
          "Comandos y pruebas: ejecuta comandos de Termux y las pruebas del proyecto. Pide confirmación. Si una prueba falla, el agente intenta corregir y volver a probar, hasta tres veces.",
          "Lista de tareas: en peticiones largas, el agente anota los pasos y los marca cuando los completa. La lista se ve en pantalla.",
          "Instalar paquetes: instala herramientas que falten con pkg. Pide confirmación.",
          "Skills: carga las instrucciones de un skill cuando la tarea coincide con su descripción."
        ]]
      ]
    },
    {
      titulo: "Referencia de comandos",
      bloques: [
        ["p", "Escribe / para ver el menú. Los comandos son estos:"],
        ["ul", [
          "/help: muestra los comandos disponibles.",
          "/clear: borra el chat actual.",
          "/exit: sale de ChronoCode.",
          "/key add NOMBRE CLAVE y /key del NOMBRE: añade o borra una clave.",
          "/modelo lista PROVEEDOR: muestra los modelos disponibles para tu clave.",
          "/modelo usar PROVEEDOR MODELO: elige el modelo de ese proveedor y lo guarda. /modelo usar PROVEEDOR predeterminado vuelve al de fábrica.",
          "/plan TAREA: propone un plan sin ejecutarlo.",
          "/rewind y /rewind N: deshace el último cambio, o los últimos N de la sesión actual.",
          "/tokens y /tokens limite N: consumo de tokens y tope por sesión.",
          "/mapa: genera el mapa de clases y funciones del proyecto.",
          "/memory: muestra tu memoria con su ruta y la fecha del último cambio. /remember TEXTO guarda una línea nueva.",
          "/remember TEXTO: guarda algo en la memoria del agente.",
          "/memory borrar: lista tus recuerdos. /memory borrar N borra el número N, pidiendo tu s.",
          "/init: crea CHRONO.md en la carpeta del proyecto, con un resumen de su estructura. Pide tu s.",
          "/skills: lista tus skills. /skills nuevo NOMBRE y /skills editar NOMBRE los crean o los cambian dentro del chat.",
          "/skills borrar NOMBRE: borra un skill. Antes pide tu s, y solo borra skills de su carpeta.",
          "/comando lista, /comando nuevo NOMBRE y /comando borrar NOMBRE: gestiona tus comandos personalizados.",
          "/mcp: muestra los servicios y su estado. /mcp iniciar NOMBRE los conecta; /mcp desconectar NOMBRE los desconecta.",
          "/diff: muestra los cambios de git del proyecto.",
          "/file RUTA: carga un archivo en la conversación.",
          "!COMANDO: ejecuta un comando directamente en Termux, sin pasar por el modelo. Por ejemplo !git status o !tail -20 registro.log. Con !cd RUTA cambias la carpeta donde se ejecutan los comandos con !."
        ]]
      ]
    },
    {
      titulo: "Memoria y acceso a archivos",
      bloques: [
        ["p", "El agente tiene dos memorias que se usan juntas en cada petición. La personal, ~/Chrono.md, guarda tus preferencias y datos que debe recordar siempre. La del proyecto, CHRONO.md, es un resumen de la carpeta de trabajo que se crea con /init."],
        ["ul", [
          "/remember TEXTO guarda un recuerdo; /memory lo muestra con su ruta y la fecha del último cambio.",
          "/memory borrar lista los recuerdos; /memory borrar N borra uno, pidiendo tu s.",
          "/init revisa la estructura, los tipos de archivo, si hay pruebas y el inicio del README. No copia contenido de otros sitios.",
          "El agente puede leer cualquier carpeta de tu teléfono. Escribir o borrar también, pero cada cambio pide tu s y queda copia para deshacerlo con /rewind.",
          "Siempre quedan bloqueados los archivos con claves (.env, claves privadas), .ssh, los repositorios .git y los comandos peligrosos."
        ]]
      ]
    },
    {
      titulo: "Comandos personalizados y skills",
      bloques: [
        ["p", "Un comando personalizado es una petición que guardas con un nombre. Al escribirlo, el agente recibe esas instrucciones como si las hubieras escrito tú. El comando no ejecuta código por sí mismo: sigue usando las mismas herramientas y confirmaciones."],
        ["pre", "/comando nuevo revisar-log\nDescripción (una línea): revisa el último registro y resume los errores\nEscribe las instrucciones. Cuando termines, escribe FIN en una línea sola.\nLee logs/app.log, muestra las últimas 50 líneas y resume solo los errores.\nFIN"],
        ["p", "Después, escribe /revisar-log en el chat, o selecciónalo en el menú de /. Si escribes un texto después del nombre, se añade como argumento. Por ejemplo, /revisar-log app.py."],
        ["p", "Un skill es un conjunto de instrucciones que el agente carga cuando la tarea coincide con su descripción. Se crean igual, dentro del chat:"],
        ["pre", "/skills nuevo estilo-py"],
        ["p", "Para cambiar un skill existente, usa /skills editar NOMBRE. Los skills son texto: nunca ejecutan código."],
        ["p", "Los comandos se guardan en ~/.chronocode/comandos.json y los skills en ~/.chronocode/skills/. Puedes revisarlos o borrarlos desde ahí."]
      ]
    },
    {
      titulo: "Importar skills desde YouSkills",
      bloques: [
        ["p", "Puedes crear skills en la app YouSkills y usarlas en ChronoCode. Descarga el skill en formato .md o .txt y guárdalo en tu carpeta de descargas."],
        ["pre", "/skills importar ~/storage/downloads/revisar-log-android.md"],
        ["p", "Para borrar un skill, usa /skills borrar NOMBRE. Antes de borrarlo, ChronoCode pide tu s."],
        ["p", "ChronoCode muestra el nombre, la descripción y el contenido completo, y pide tu s antes de guardarlo. Con N, no se guarda nada."]
      ]
    },
    {
      titulo: "Servicios MCP de lectura y escritura",
      bloques: [
        ["p", "ChronoCode conecta servicios externos mediante el estándar MCP. Los servicios pueden leer y también escribir."],
        ["ul", [
          "Lectura (listar, buscar, consultar): se ejecuta directamente, sin preguntar.",
          "Escritura (crear, modificar, borrar o enviar algo): ChronoCode muestra el nombre de la acción y todos sus datos, y se ejecuta solo si respondes s. Con N no pasa nada.",
          "github: repositorios, issues, pull requests. Necesita tu token de GitHub.",
          "filesystem: leer y escribir archivos de la carpeta actual. No necesita clave.",
          "web-search: búsqueda en internet con Brave Search. Necesita BRAVE_API_KEY."
        ]],
        ["p", "Para conectar un servicio:"],
        ["p", "Al conectar un servicio por primera vez, ChronoCode te pide lo necesario y lo guarda en .env sin que edites nada. Para web-search te muestra cómo conseguir una API key de Brave Search, la pides sin mostrarla y la guardas en el momento."],
        ["pre", "/mcp iniciar web-search\n/mcp desconectar web-search"],
        ["p", "Una vez conectado, el servicio se conecta solo cada vez que abres ChronoCode. filesystem y web-search se instalan una sola vez en tu carpeta de ChronoCode."],
        ["p", "Después, menciónalo con @ en tu petición:"],
        ["pre", "@github lista mis repositorios\n@github crea un issue de prueba en chronocode"],
        ["p", "La primera es de lectura y se ejecuta sin preguntar. La segunda es de escritura: ChronoCode te muestra la acción y espera tu s."]
      ]
    },
    {
      titulo: "Consumo de tokens",
      bloques: [
        ["p", "ChronoCode registra el consumo real de cada petición que devuelve el proveedor, en un archivo local de tu teléfono. No se envía a ningún servidor."],
        ["ul", [
          "/tokens: muestra el consumo de la sesión actual y el total guardado, por proveedor.",
          "/tokens limite N: fija un tope de tokens por sesión. Al superarlo, la siguiente petición se bloquea con un aviso.",
          "/tokens limite 0: quita el tope.",
          "La barra inferior muestra el contador de la sesión y se actualiza al terminar cada petición."
        ]],
        ["p", "El límite se comprueba después de cada respuesta: una petición en curso siempre termina."]
      ]
    },
    {
      titulo: "Modo no interactivo",
      bloques: [
        ["p", "Para una sola petición, sin entrar al chat:"],
        ["pre", "chronocode -p \"lee chronocode.py y dime cuántas funciones tiene\""],
        ["p", "Las confirmaciones de cambios siguen pidiendo tu s. Ninguna respuesta se aplica sin tu permiso."]
      ]
    },
    {
      titulo: "Benchmark reproducible",
      bloques: [
        ["p", "El repositorio incluye un benchmark con 5 tareas típicas de Termux, que cualquiera puede repetir. Cada tarea se ejecuta 5 veces y tiene una comprobación automática, así que el acierto no depende de opiniones."],
        ["ul", [
          "T1: corregir un error de sintaxis en una función.",
          "T2: contar errores en un log y guardar el número.",
          "T3: crear un script que sume dos números.",
          "T4: renombrar una variable en dos archivos.",
          "T5: convertir un CSV a JSON."
        ]],
        ["pre", "python3 benchmark/benchmark.py"],
        ["p", "Resultado de referencia (diciembre de 2026, Gemini, 5 tareas × 5 repeticiones): 24 de 25 aciertos, con 0 fallos del agente. El único fallo fue de cuota del proveedor. Es una sola ejecución con un solo proveedor: repítelo en tu teléfono para comprobarlo."],
        ["p", "El resultado se guarda en benchmark/resultados.csv. Los fallos se separan en dos tipos: del agente, o de proveedor (cuota o conexión). El benchmark consume cuota de tu proveedor."]
      ]
    },
    {
      titulo: "Seguridad",
      bloques: [
        ["p", "ChronoCode reduce el riesgo de varias formas. Ninguna sustituye tu revisión de cada cambio."],
        ["ul", [
          "Confirmación: ningún archivo se crea, cambia o borra sin tu s.",
          "Carpeta de trabajo: solo se escribe o borra dentro de la carpeta desde la que abriste el agente.",
          "Archivos sensibles: no se leen, escriben ni borran archivos como .env, .ssh, .git, .netrc, .aws, .gnupg, ni las claves y los tokens guardados.",
          "Comandos peligrosos: una lista bloquea comandos como rm -rf /, mkfs, sudo o curl que se ejecuta con sh.",
          "Claves en el chat: si tu mensaje parece contener una clave de un proveedor, el agente pregunta antes de enviarlo al modelo.",
          "Claves en los resultados: las claves que aparezcan en la salida de un comando o de un archivo se ocultan antes de enviarlas al modelo.",
          "Registro: cada acción queda anotada con fecha en ~/.chronocode/acciones.log."
        ]],
        ["p", "Recomendación: abre ChronoCode siempre dentro de la carpeta de un proyecto, no desde tu carpeta personal. Así las reglas de escritura se aplican sobre un espacio más pequeño."]
      ]
    },
    {
      titulo: "Deshacer y registro",
      bloques: [
        ["p", "Si un cambio no te convence, /rewind deshace el último. /rewind N deshace los últimos N cambios de la sesión actual."],
        ["p", "Cada acción queda anotada con fecha en ~/.chronocode/acciones.log, para que puedas revisar qué hizo el agente, incluso en sesiones anteriores."],
        ["p", "/rewind solo deshace lo que hizo el agente en la sesión actual. Los cambios de sesiones anteriores quedan en el registro, pero no se revierten con el comando."]
      ]
    },
    {
      titulo: "Generador de skills (YouSkills)",
      bloques: [
        ["p", "YouSkills es el generador de skills de ChronoCode. Describes una tarea en lenguaje natural y te devuelve las instrucciones listas para usar, en formato .md o .txt."],
        ["ul", [
          "Inicia sesión con tu correo y guarda los skills en tu cuenta.",
          "Descárgalos en .md o .txt, o elimínalos cuando quieras.",
          "Para usarlos en el agente, impórtalos con /skills importar."
        ]],
        ["p", "Abre el generador desde el menú [5] de esta web."]
      ]
    },
    {
      titulo: "Cuenta, planes y pagos",
      bloques: [
        ["p", "El plan Free permite 3 skills generadas al día y hasta 5 guardadas. El plan Pro quita esos límites."],
        ["ul", [
          "Pro cuesta 5 USDT al mes, pagados por la red BNB Smart Chain (BEP20) a la dirección que muestra la app.",
          "El monto es exacto: incluye centésimas que identifican tu pago. Envía ese monto, no otro.",
          "Pulsa Verificar pago para revisar la blockchain. Si aún no has enviado el pago, la app te lo indica.",
          "Mientras el pago está pendiente, puedes pulsar Cancelar pago y tu cuenta vuelve a Free sin cobros.",
          "Tres días antes del vencimiento aparece el aviso de renovación."
        ]],
        ["p", "Los términos completos, con renovación, cancelación y reembolsos, están en la web antes de pagar."]
      ]
    },    {
      titulo: "Límites conocidos",
      bloques: [
        ["ul", [
          "Los modelos pueden equivocarse. Por eso cada cambio pasa por tu confirmación y se puede deshacer.",
          "ChronoCode solo funciona en Termux, en Android. No hay versión para Windows, macOS ni Linux de escritorio.",
          "La verificación de sintaxis es solo para Python. Otros lenguajes están en desarrollo.",
          "La red móvil puede cortar una petición a medias. ChronoCode reintenta las conexiones que fallan, pero si la tarea no termina, repítela.",
          "Los planes gratuitos de los proveedores tienen límites por minuto o por día.",
          "No inicia sesión en servicios que requieren redirección por navegador, como Notion o Gmail.",
          "Para proyectos grandes, con muchos archivos y dependencias, un agente de escritorio es la mejor opción."
        ]]
      ]
    },
    {
      titulo: "Preguntas frecuentes",
      bloques: [
        ["p", "¿Mis datos salen del teléfono? Tu código y tus peticiones se envían al proveedor de inteligencia artificial que elegiste, porque ese es el modelo que procesa la petición. ChronoCode no envía nada a servidores propios."],
        ["p", "¿Puedo usar cualquier proveedor? Sí, siempre que tengas una clave válida. Los proveedores probados con clave real están indicados en la sección de claves y modelos."],
        ["p", "¿Qué pasa si el agente cambia algo que no quería? Escribe /rewind. Si ya cerraste la sesión, revisa ~/.chronocode/acciones.log para ver qué se hizo."],
        ["p", "¿Por qué pide confirmación en todo? Porque un cambio en un archivo puede ser difícil de revertir fuera del agente. La confirmación es la forma de que tú decidas, no el modelo."],
        ["p", "¿Cómo reporto un problema? En el repositorio de GitHub, en la sección de issues, con los pasos para reproducirlo."]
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
