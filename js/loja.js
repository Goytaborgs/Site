$(function () {
  var dados;
  var botaowrite = "";
  var t;
  var lines;
  var line;

  for (t = 0; t < gbl_text.length; t++) {
    lines = gbl_text[t].split("\n");
    for (line = 0; line < lines.length; line++) {
      // Pula linhas vazias
      if (lines[line].trim() == "") continue;

      dados = lines[line].split("|");

      // Pula se a linha não tiver os 4 campos separados por |
      if (dados.length < 4) continue;

      var nome = dados[0].trim();
      var preco = dados[1].trim();
      var foto = dados[2].trim();
      var link = dados[3].trim();

      /* Botão de encomenda */
      if (link != "") {
        botaowrite = `<button type="button" onclick="window.open('${link}', '_blank', 'noopener,noreferrer')">encomende-já</button>`;
      } else {
        botaowrite = `<button type="button" disabled style="opacity: 0.6; cursor: not-allowed;">indisponível</button>`;
      }

      document.getElementById("vitrine").innerHTML += `
        <div class="produto">
          <div class="foto">
            <img src="${foto}" alt="${nome}" class="exemplar">
          </div>
          <div class="descrive">${nome}</div>
          <div class="custo">${preco}</div>
          ${botaowrite}
        </div>`;
    }
  }
});
