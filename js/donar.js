function copiarDireccion() {
  var texto = document.getElementById("dir-donar").textContent;
  navigator.clipboard.writeText(texto).then(function () {
    document.getElementById("copiado").textContent = "Copiado";
  }).catch(function () {
    document.getElementById("copiado").textContent = "No se pudo copiar; selecciona la dirección";
  });
}
document.getElementById("btn-copiar").addEventListener("click", copiarDireccion);
