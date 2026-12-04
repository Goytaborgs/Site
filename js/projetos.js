$(function () {
  var container = document.getElementById("Projetos");
  if (!container || typeof gbl_text === "undefined" || !Array.isArray(gbl_text)) return;

  var categoriasValidas = [];
  var tiposValidos = ["aut", "rc"];
  var statusValidos = ["ativo", "inativo"];

  var clipEsquerda = "polygon(0 0, 100% 0, 100% 65%, 70% 100%, 0 100%)";
  var clipDireita = "polygon(0 0, 100% 0, 100% 100%, 30% 100%, 0 65%)";

  function extrairRegistrosComChaves(textoBruto) {
    var marcadorQuebra = "@@NL@@";

    var textoProtegido = String(textoBruto).replace(/\{([\s\S]*?)\}/g, function (_, miolo) {
      var limpo = miolo.replace(/\n/g, marcadorQuebra);
      return "{" + limpo + "}";
    });

    var linhas = textoProtegido.split("\n");
    var registros = [];

    for (var idx = 0; idx < linhas.length; idx++) {
      var linhaAtual = linhas[idx].trim();
      if (!linhaAtual) continue;

      linhaAtual = linhaAtual.replace(new RegExp(marcadorQuebra, "g"), " ");
      registros.push(linhaAtual);
    }

    return registros;
  }

  var htmlSaida = "";
  var secaoAberta = false;
  var indiceSecao = 0;

  function fecharSecao() {
    if (secaoAberta) {
      htmlSaida += `</section>\n`;
      secaoAberta = false;
    }
  }

  function abrirSecao(tituloSecao) {
    fecharSecao();
    indiceSecao++;
    var cabecalhoHtml = tituloSecao
      ? `<div class="row mb-4"><div class="col-12"><h3 class="divisor-secao-projetos">${tituloSecao}</h3></div></div>`
      : "";

    htmlSaida += `<section class="secao-projetos" data-secao="${indiceSecao}">\n${cabecalhoHtml}`;
    secaoAberta = true;
  }

  for (var t = 0; t < gbl_text.length; t++) {
    var lines = extrairRegistrosComChaves(gbl_text[t]);

    for (var line = 0; line < lines.length; line++) {
      var linhaLimpa = lines[line].trim();
      if (!linhaLimpa) continue;

      // A cada ###, inicia uma nova seção
      if (linhaLimpa.startsWith("###")) {
        var tituloDivisor = linhaLimpa.replace(/^###\s*/, "").trim();
        abrirSecao(tituloDivisor);
        continue;
      }

      // Garante uma seção padrão caso haja registros antes do primeiro ###
      if (!secaoAberta) {
        abrirSecao("");
      }

      var dados = linhaLimpa.split("|").map(function (item) {
        return item.trim();
      });

      if (dados.length < 3 || !dados[2]) continue;

      var categoria = (dados[0] || "").toLowerCase();
      var tipo = (dados[1] || "").toLowerCase();
      var nome = dados[2] || "";
      var foto = dados[3] || "";
      var trofeus = dados[4] || "";
      var descricao = (dados[5] || "")
        .replace(/^\{\s*/, "")
        .replace(/\s*\}$/, "")
        .replace(/\s+/g, " ")
        .trim();

      var statusRaw = (dados[dados.length - 1] || "").toLowerCase();

      var classeCategoria = categoriasValidas.indexOf(categoria) !== -1 ? categoria : "";
      var classeTipo = tiposValidos.indexOf(tipo) !== -1 ? tipo : "";
      var classeStatus = statusValidos.indexOf(statusRaw) !== -1 ? statusRaw : "ativo";

      var trofeusWrite = "";
      if (trofeus !== "") {
        var listaTrofeus = trofeus.split("/");
        for (var i = 0; i < listaTrofeus.length; i++) {
          var trofeuCod = listaTrofeus[i].trim();

          if (trofeuCod === "1") {
            trofeusWrite += `<i style="color: #f7d917" class="bi-trophy-fill"></i>\n`;
          } else if (trofeuCod === "2") {
            trofeusWrite += `<i style="color: #7a8386" class="bi-trophy-fill"></i>\n`;
          } else if (trofeuCod === "3") {
            trofeusWrite += `<i style="color: #894218" class="bi-trophy-fill"></i>\n`;
          }
        }
      }

      htmlSaida += `
        <div class="row justify-content-start mb-3 project-box ${classeCategoria} ${classeTipo} ${classeStatus}">
          <div class="card col-lg-8" style="border: 2px solid #135a32">
            <div class="card-body">
              <div class="row row-cols-1 row-cols-lg-2 justify-content-evenly">
                <div class="project-img-col" style="width: 25rem; height: 23rem">
                  <img
                    class="img-fluid h-100 project-img"
                    src="${foto}"
                    style="clip-path: ${clipEsquerda};"
                    alt="${nome}"
                  />
                </div>
                <div class="d-flex align-items-center project-text-col">
                  <div>
                    <h5 class="card-title text-center name-projects">${nome}</h5>
                    <p style="text-align: justify">
                      ${descricao}
                    </p>
                    <div class="d-flex justify-content-center">
                      <div class="justify-content-evenly">
                        ${trofeusWrite}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>`;
    }
  }

  fecharSecao();
  container.innerHTML += htmlSaida;

  window.atualizarAlternanciaCards = function () {
    // Alterna os cards visíveis dentro de CADA <section> separadamente
    $(".secao-projetos").each(function () {
      var $secao = $(this);
      var visiveis = $secao.find(".project-box:visible");

      // Se a seção não tiver nenhum card visível, oculta o cabeçalho da seção também
      if (visiveis.length === 0) {
        $secao.hide();
        return;
      } else {
        $secao.show();
      }

      visiveis.each(function (index) {
        var $box = $(this);
        var $imgCol = $box.find(".project-img-col");
        var $textCol = $box.find(".project-text-col");
        var $img = $box.find(".project-img");

        if (index % 2 === 0) {
          $box.removeClass("justify-content-end").addClass("justify-content-start");
          $imgCol.removeClass("order-xl-1");
          $textCol.removeClass("order-xl-0");
          $img.css("clip-path", clipEsquerda);
        } else {
          $box.removeClass("justify-content-start").addClass("justify-content-end");
          $imgCol.addClass("order-xl-1");
          $textCol.addClass("order-xl-0");
          $img.css("clip-path", clipDireita);
        }
      });
    });
  };

  window.filtrarStatusProjetos = function (statusAlvo) {
    var alvo = (statusAlvo || "todos").toLowerCase();
    $(".project-box").each(function () {
      var $box = $(this);
      if (alvo === "todos" || $box.hasClass(alvo)) {
        $box.show();
      } else {
        $box.hide();
      }
    });
    window.atualizarAlternanciaCards();
  };

  window.atualizarAlternanciaCards();
});
