$(function () {
  var dados;
  var botaowrite = "";
  var t;
  var lines;
  var line;

  for (t = 0; t < gbl_text.length; t++) {
    lines = gbl_text[t].split("\n");
    for (line = 1; line < lines.length - 1; line++) {
      dados = lines[line].split("|");

      var nome = dados.trim();
      var preco = dados.trim();
      var foto = dados.trim();
      var link = dados.trim();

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
