(function () {
  var el = document.getElementById("term");
  if (!el) return;
  var escenas = [
    { pre: "> ", t: "crea index.html con un título y un botón", lineas: [
      '<span class="dim">  → Write</span>',
      '<span class="dim">  Escribir: index.html</span>',
      '<span class="dim">  1  </span><span class="tag">&lt;title&gt;</span><span class="str">Prueba</span><span class="tag">&lt;/title&gt;</span>',
      '<span class="dim">  2  </span><span class="tag">&lt;button&gt;</span><span class="str">Pulsame</span><span class="tag">&lt;/button&gt;</span>',
      '<span class="ask">¿Guardar index.html? [s/N]: s</span>',
      '<span class="ok">  ✓ Verificación de sintaxis: OK</span>',
      'ChronoCode: he creado index.html con el título «Prueba» y un botón «Pulsame».'
    ]},
    { pre: "> ", t: "corrige el error de sintaxis en calc.py", lineas: [
      '<span class="dim">  → Read</span>',
      '<span class="dim">  → Edit</span>',
      '<span class="err">  - def suma(a, b)</span>',
      '<span class="ok">  + def suma(a, b):</span>',
      '<span class="ask">¿Aplicar el cambio en calc.py? [s/N]: s</span>',
      '<span class="ok">  ✓ Verificación de sintaxis: OK</span>',
      'ChronoCode: corregí los dos puntos que faltaban en la función suma.'
    ]},
    { pre: "> ", t: "/mapa", lineas: [
      'Mapa generado: 4 archivos, 6 clases y funciones. Guardado en .chronocode_mapa.json'
    ]},
    { pre: "$ ", t: "git status", lineas: [
      '<span class="kw">On branch</span> <span class="fn">main</span>',
      '<span class="dim">Changes not staged for commit:</span>',
      '<span class="err">  modified:   calc.py</span>'
    ]},
    { pre: "> ", t: "/rewind 1", lineas: [
      'Eliminado el archivo creado: index.html'
    ]}
  ];
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var lineas = [];
  var MAX = 9;

  function pintar(cursor) {
    el.innerHTML = lineas.join("\n") + (cursor ? '\n<span class="cur"></span>' : "");
  }
  function esperar(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function empujar(html) {
    lineas.push(html);
    if (lineas.length > MAX) lineas = lineas.slice(lineas.length - MAX);
    pintar(true);
  }
  function escribirPrompt(pre, texto) {
    return new Promise(function (resolve) {
      var k = 0;
      (function letra() {
        if (k <= texto.length) {
          var previo = lineas.length ? lineas.join("\n") + "\n" : "";
          el.innerHTML = previo + '<span class="ask">' + pre + texto.slice(0, k) + '</span><span class="cur"></span>';
          k++;
          setTimeout(letra, 32 + Math.random() * 40);
        } else {
          empujar('<span class="ask">' + pre + texto + "</span>");
          resolve();
        }
      })();
    });
  }
  async function correr() {
    while (true) {
      for (var n = 0; n < escenas.length; n++) {
        var e = escenas[n];
        await escribirPrompt(e.pre, e.t);
        for (var j = 0; j < e.lineas.length; j++) {
          await esperar(380);
          empujar(e.lineas[j]);
        }
        await esperar(2200);
      }
      await esperar(1200);
      lineas = [];
    }
  }

  if (reduce) {
    var primera = escenas[0];
    lineas = ['<span class="ask">' + primera.pre + primera.t + "</span>"].concat(primera.lineas);
    pintar(false);
  } else {
    correr();
  }
})();
