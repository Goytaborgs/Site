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
  var j;
  var listaConquistas;
  var itemConquista;
  var ultimaBarra;
  var parteTrofeus;
  var parteCategoria;
  var listaTrofeus;
  var trofeuCod;
  var iconesLinha;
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

  for (t = 0; t < gbl_text.length; t++) {
    lines = extrairRegistrosComChaves(gbl_text[t]);

    for (line = 0; line < lines.length; line++) {
      dados = lines[line].split("|");

      nome = dados[0] ? dados[0].trim() : "";
      data = dados[1] ? dados[1].trim() : "";
      foto = dados[2] ? dados[2].trim() : "";
      conquistas = dados[3]
        ? dados[3]
            .trim()
            .replace(/^\{\s*/, "")
            .replace(/\s*\}$/, "")
            .trim()
        : "";

      conquistasWrite = "";
      if (conquistas !== "") {
        listaConquistas = conquistas.split("\n");

        for (i = 0; i < listaConquistas.length; i++) {
          itemConquista = listaConquistas[i].trim();
          if (!itemConquista) continue;

          // Procura a última barra "/" que separa os troféus da categoria
          ultimaBarra = itemConquista.lastIndexOf("/");

          if (ultimaBarra !== -1) {
            parteTrofeus = itemConquista.substring(0, ultimaBarra).trim();
            parteCategoria = itemConquista.substring(ultimaBarra + 1).trim();

            listaTrofeus = parteTrofeus.split("/");
            iconesLinha = "";

            for (j = 0; j < listaTrofeus.length; j++) {
              trofeuCod = listaTrofeus[j].trim();

              if (trofeuCod === "1") {
                iconesLinha += `<i style="color: #f7d917" class="bi-trophy-fill me-1"></i>`;
              } else if (trofeuCod === "2") {
                iconesLinha += `<i style="color: #7a8386" class="bi-trophy-fill me-1"></i>`;
              } else if (trofeuCod === "3") {
                iconesLinha += `<i style="color: #894218" class="bi-trophy-fill me-1"></i>`;
              }
            }

            conquistasWrite += `${iconesLinha} ${parteCategoria}\n`;
          } else {
            // Caso não tenha barra (ex: "Surgimento da equipe"), escreve só o texto
            conquistasWrite += `${itemConquista}\n`;
          }
        }
      }

      todosOsCards.push(`
        <li class="list-inline-item text-center tmli w-25 m-0">
          <div class="cardt">
            <div class="imgt2 text-center">
              <img class ="premiocard" class="img-fluid h-100" src="${foto}" alt="${nome}">
            </div>
            <div class="event-date badge bg-dark ">${data}</div>
            <div class="px-4 items2">
              <div class="items-list2 text-center">
                <div class="timelineball"></div>
              </div>
              <div class="text-card2 text-center">
                <h5 class="pt-2">${nome}</h5>
                <p class="text-muted linebreak">${conquistasWrite.trim()}</p>
              </div>
            </div>
          </div>
        </li>`);
    }
  }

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
