$(function () {
  var dados;
  var nome;
  var preco;
  var foto;
  var link;
  var linkwrite = "";
  var t;
  var lines;
  var line;

  for (t = 0; t < gbl_text.length; t++) {
    lines = gbl_text[t].split("\n");
    for (line = 1; line < lines.length - 1; line++) {
      // Ignora linhas em branco caso existam
      if (!lines[line].trim()) continue;

      dados = lines[line].split("|");
      nome = dados[0].trim();
      preco = dados[1].trim();
      foto = dados[2].trim();
      link = dados[3].trim();

      /* Botão de compra */
        if (link != "") {
            linkwrite =
            "<button type='button' class='btn-comprar' onclick=\"window.location.href='" +
            link +
            "'\">comprar</button>";
        } else {
            linkwrite =
            "<button type='button' class='btn-indisponivel' disabled>indisponível</button>";
        }

      document.getElementById(
        "vitrine"
      ).innerHTML += `<div class="produto">
        <div class="foto">
          <img src="${foto}" alt="${nome}" class="exemplar">
        </div>
        <div class="descrive">${nome}</div>
        <div class="custo">${preco}</div>
        ${linkwrite}
      </div>`;
    }
  }
});
