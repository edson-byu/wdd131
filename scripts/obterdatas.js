const elementoAno = document.querySelector("#anoatual");
const elementoUltimaModificacao = document.querySelector("#ultimaModificacao");

if (elementoAno) {
  elementoAno.textContent = `${new Date().getFullYear()}`;
}

if (elementoUltimaModificacao) {
  elementoUltimaModificacao.textContent = `Última modificação: ${document.lastModified}`;
}