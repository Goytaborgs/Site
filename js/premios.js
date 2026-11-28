$(function () {
  var nome;
  var data;
  var foto;
  var conquistas;

  var dados;
  var lines;
  var line;
  var t;
  var i;
  var listaConquistas;
  var itemConquista;
  var itensValidos;
  var conquistasWrite = "";
  var todosOsCards = [];
  var htmlSaida = "";

  function extrairRegistrosComChaves(textoBruto) {
    var marcadorQuebra = "@@NL@@";

    var textoProtegido = textoBruto.replace(/\{([\s\S]*?)\}/g, function (_, miolo) {
      var limpo = miolo.replace(/\n/g, marcadorQuebra);
      return "{" + limpo + "}";
    });

    var linhas = textoProtegido.split("\n");
    var registros = [];

    for (var idx = 0; idx < linhas.length; idx++) {
      var linhaAtual = linhas[idx].trim();
      if (!linhaAtual) continue;

      linhaAtual = linhaAtual.replace(new RegExp(marcadorQuebra, "g"), "\n");
      registros.push(linhaAtual);
    }

    return registros;
  }

  // 1. Monta todos os <li> individualmente e guarda no array todosOsCards
  for (t = 0; t < gbl_text.length; t++) {
    lines = extrairRegistrosComChaves(gbl_text[t]);

    for (line = 0; line < lines.length; line++) {
      dados = lines[line].split("|");

      nome = dados ? dados.trim() : "";
      data = dados ? dados.trim() : "";
      foto = dados ? dados.trim() : "";
      conquistas = dados
        ? dados
            .trim()
            .replace(/^\{\s*/, "")
            .replace(/\s*\}$/, "")
            .trim()
        : "";

      conquistasWrite = "";
      if (conquistas !== "") {
        listaConquistas = conquistas.split("\n");
        itensValidos = [];

        for (i = 0; i < listaConquistas.length; i++) {
          itemConquista = listaConquistas[i].trim();

          // Ignora linhas vazias ou que tenham apenas o ponto "."
          if (!itemConquista || itemConquista === ".") continue;

          itensValidos.push(itemConquista);
        }

        // Mantém a quebra de linha (\n) para funcionar com a classe .linebreak do seu CSS
        conquistasWrite = itensValidos.join("\n");
      }

      todosOsCards.push(`
        <li class="list-inline-item text-center tmli w-25 m-0">
          <div class="cardt">
            <div class="imgt2 text-center">
              <img class="img-fluid h-100" src="${foto}" alt="${nome}">
            </div>
            <div class="event-date badge bg-dark ">${data}</div>
            <div class="px-4 items2">
              <div class="items-list2 text-center">
                <div class="timelineball"></div>
              </div>
              <div class="text-card2 text-center">
                <h5 class="pt-2">${nome}</h5>
                <p class="text-muted linebreak">${conquistasWrite}</p>
              </div>
            </div>
          </div>
        </li>`);
    }
  }

  // 2. Agrupa os <li> de 4 em 4 dentro de cada <div class="row"> -> <ul class="list-inline tmul">
  for (i = 0; i < todosOsCards.length; i += 4) {
    var grupoDeQuatro = todosOsCards.slice(i, i + 4).join("");

    htmlSaida += `
      <div class="row">
        <div class="col-lg-12">
          <ul class="list-inline tmul">
            ${grupoDeQuatro}
          </ul>
        </div>
      </div>`;
  }

  document.getElementById("Premiacoes").innerHTML += htmlSaida;
});
