$(function () {
  var dias = [];
  var diaAtual = null;

  for (var t = 0; t < gbl_text.length; t++) {
    var linhas = gbl_text[t].split(/\r?\n/);

    for (var i = 0; i < linhas.length; i++) {
      var linha = linhas[i].trim();
      if (!linha) continue;

      if (linha.startsWith("###")) {
        diaAtual = {
          titulo: linha.replace(/^###\s*/, "").trim(),
          itens: []
        };
        dias.push(diaAtual);
      } else if (linha.startsWith("|") && diaAtual) {
        var colunas = linha
          .split("|")
          .map(function (c) { return c.trim(); })
          .filter(Boolean);

        // Só aceita a linha se houver 2 colunas e a primeira começar com número (ignora qualquer cabeçalho/ruído)
        if (colunas.length >= 2 && /^\d/.test(colunas[0])) {
          var horario = colunas[0].replace(/\s*-\s*/g, "-");
          var atividade = colunas[1];

          diaAtual.itens.push(
            `<li><strong class="text-white">${horario}</strong> - ${atividade}</li>`
          );
        }
      }
    }
  }

  var htmlSaida = "";

  for (var d = 0; d < dias.length; d++) {
    var classesColuna = "flex flex-col text-white ";

    if (d === 0) {
      classesColuna += "md:pr-8";
    } else if (d === 1) {
      classesColuna += "md:px-8 mt-8 md:mt-0 pt-8 md:pt-0 border-t-2 md:border-t-0 md:border-x-2 border-white/30";
    } else {
      classesColuna += "md:pl-8 mt-8 md:mt-0 pt-8 md:pt-0 border-t-2 md:border-t-0 border-white/30";
    }

    htmlSaida += `
      <div class="${classesColuna}">
        <h3 class="text-lg font-bold mb-8 text-center md:text-left">${dias[d].titulo}</h3>
        <ul class="space-y-6 text-sm text-gray-300">
          ${dias[d].itens.join("\n          ")}
        </ul>
      </div>
    `;
  }

  document.getElementById("Cronograma").innerHTML = htmlSaida;
});
