$(function () {
  var dataEvento = "";
  var datasInscricao = [];
  var imagemAnterior = "";

  for (var t = 0; t < gbl_text.length; t++) {
    var linhas = gbl_text[t].split(/\r?\n/);

    for (var i = 0; i < linhas.length; i++) {
      var linha = linhas[i].trim();
      if (!linha) continue;

      // 1. Data principal do evento (###20 21 e 22 de Novembro)
      if (linha.startsWith("###")) {
        dataEvento = linha.replace(/^###\s*/, "").trim();
      }
      // 2. Caminho da imagem (##images/GRC2026.jpeg)
      else if (linha.startsWith("##")) {
        imagemAnterior = linha.replace(/^##\s*/, "").trim();
      }
      // 3. Datas de inscrição (#19 de maio / #10 de outubro)
      else if (linha.startsWith("#")) {
        datasInscricao.push(linha.replace(/^#\s*/, "").trim());
      }
    }
  }

  // Formata "20 21 e 22 de Novembro" -> "20, 21 e 22<br>DE NOVEMBRO"
  if (dataEvento) {
    var elData = document.getElementById("grc-data-evento");
    if (elData) {
      var match = dataEvento.match(/^(.*?)\s+(de\s+.+)$/i);
      if (match) {
        var dias = match[1].trim().replace(/^(\d+)\s+(\d+)/, "$1, $2");
        var mes = match[2].trim().toUpperCase();
        elData.innerHTML = `${dias}<br>${mes}`;
      } else {
        elData.textContent = dataEvento.toUpperCase();
      }
    }
  }

  // Formata ["19 de maio", "10 de outubro"] -> "de 19 de maio<br>até 10 de outubro."
  if (datasInscricao.length >= 2) {
    var elInscricao = document.getElementById("grc-periodo-inscricao");
    if (elInscricao) {
      elInscricao.innerHTML = `de ${datasInscricao[0]}<br>até ${datasInscricao[1]}.`;
    }
  }

  // Atualiza a foto da edição anterior
  if (imagemAnterior) {
    var elFoto = document.getElementById("grc-foto-anterior");
    if (elFoto) {
      elFoto.src = imagemAnterior;
    }
  }
});
