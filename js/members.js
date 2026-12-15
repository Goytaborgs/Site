$(function () {
  var container = document.getElementById("ActiveMembers");
  if (!container || typeof gbl_text === "undefined" || !Array.isArray(gbl_text)) return;

  // Copia as classes do #ActiveMembers (ex: row, row-cols-1, row-cols-md-3, g-4)
  // para que cada bloco de cards tenha exatamente o mesmo grid dinâmico original
  var classesOriginais = container.className;
  container.className = "w-100"; // Faz o container principal apenas empilhar os blocos

  var dados;
  var areaicon;
  var areaiconcolor = "";
  var positions;
  var i;
  var poswrite = "";
  var redes;
  var redeswrite = "";
  var t;
  var lines;
  var line;
  var imgSrc;
  var defaultImg = "images/membros/default.jpg";
  var cardClass = "";

  var finalHtml = "";
  var blocoCards = "";

  function normalizarTexto(texto) {
    return String(texto || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  function fecharBlocoCards() {
    if (blocoCards) {
      finalHtml += `<div class="${classesOriginais}">${blocoCards}</div>`;
      blocoCards = "";
    }
  }

  for (t = 0; t < gbl_text.length; t++) {
    lines = String(gbl_text[t]).split("\n");
    for (line = 1; line < lines.length - 1; line++) {
      if (!lines[line].trim()) continue;

      // Bloco divisor (###): fecha o bloco de cards anterior e ocupa 100% da largura
      if (lines[line].trim().startsWith("###")) {
        fecharBlocoCards();
        var textoDivisor = lines[line].trim().replace(/^###\s*/, "").trim();
        finalHtml += `
          <div class="w-100 my-4">
            <h3 class="divisor-membros">${textoDivisor}</h3>
          </div>`;
        continue;
      }

      dados = lines[line].split("|");
      dados[1] = (dados[1] || "").replace(/\s/g, "");
      areaicon = "";

      /* Diferenciar cada área */
      if (dados[1] == "Gestão") {
        areaicon = `<i style='color:#135A32' class="bi bi-person-lines-fill"></i>`;
      } else if (dados[1] == "Software") {
        areaicon = `<i style='color:red;' class="bi bi-code-slash"></i>`;
      } else if (dados[1] == "Mecânica") {
        areaicon = `<i style='color:#054F77' class="bi bi-gear"></i>`;
      } else if (dados[1] == "Eletrônica") {
        areaicon = `<i style='color:#F7D917;' class="bi bi-cpu"></i>`;
      } else if (dados[1] == "Comunicação") {
        areaicon = `<i style='color:#9400D3' class="bi bi-chat-right-dots"></i>`;
      }

      /* Capitanias e classe do card */
      poswrite = "";
      positions = (dados[2] || "").split("/");
      if (positions.length > 1) {
        for (i = 0; i < positions.length; i++) {
          poswrite = poswrite + "<p class='mb-1'>" + positions[i].trim() + "</p>\n";
        }
      } else {
        poswrite = "<p class='mb-1'>" + (dados[2] || "").trim() + "</p>\n";
      }

      var capitaniaCompletaNorm = normalizarTexto(dados[2] || "");
      var primeiraLinhaCargo = normalizarTexto(((dados[2] || "").split(/[\/\n]/)[0] || "").trim());
      var areaNorm = normalizarTexto(dados[1] || "");

      var saidaTexto = (dados[5] || "").trim().toLowerCase();
      var temSaida =
        saidaTexto !== "" &&
        saidaTexto !== "-" &&
        saidaTexto !== "—" &&
        saidaTexto !== "–" &&
        saidaTexto !== "atual" &&
        saidaTexto !== "null" &&
        saidaTexto !== "undefined";

      var temEx = /\bex\b/.test(primeiraLinhaCargo) || /\bex[-_\s]/.test(primeiraLinhaCargo);
      var ehFundador =
        /\bfundador(?:a|es|as)?\b/.test(capitaniaCompletaNorm) ||
        /\bfundador(?:a|es|as)?\b/.test(areaNorm);
      var ehCapitao =
        primeiraLinhaCargo.includes("orientador") ||
        primeiraLinhaCargo.includes("capita");

      // Da condição mais específica para a mais simples
      cardClass = "card-normal";

      if (ehFundador && temSaida) {
        cardClass = "card-exfundador";
      } else if (ehFundador && !temSaida) {
        cardClass = "card-fundador";
      } else if (temEx && ehCapitao && !temSaida) {
        cardClass = "card-ataxcap";
      } else if (temEx && ehCapitao && temSaida) {
        cardClass = "card-excap";
      } else if (!temEx && ehCapitao && !temSaida) {
        cardClass = "card-capitao";
      } else if (temSaida || temEx) {
        cardClass = "card-excom";
      }

      /* Imagem padrão caso não haja dados */
      imgSrc = dados[6] ? dados[6].trim() : "";
      if (
        imgSrc === "" ||
        imgSrc === "-" ||
        imgSrc.toLowerCase() === "null" ||
        imgSrc.toLowerCase() === "undefined"
      ) {
        imgSrc = defaultImg;
      }

      /* links de redes */
      if ((dados[7] || "").trim() != "") {
        redes = dados[7].split("/");
        redeswrite = "";
        for (i = 0; i < redes.length; i++) {
          redes[i] = redes[i].replace(/\s/g, "");
          switch (redes[i][0]) {
            case "I":
              redeswrite +=
                "<a href='https://instagram.com" +
                redes[i].slice(2) +
                "' target='_blank' rel='noopener noreferrer' class='btn btn-sm has-icon ml-2' style='color:#fff;' type='button'><i class='bi bi-instagram'></i></a>\n";
              break;
            case "T":
              redeswrite +=
                "<a href='https://twitter.com" +
                redes[i].slice(2) +
                "' target='_blank' rel='noopener noreferrer' class='btn btn-sm has-icon ml-2' style='color:#fff;' type='button'><i class='bi bi-twitter'></i></a>\n";
              break;
            case "G":
              redeswrite +=
                "<a href='https://github.com" +
                redes[i].slice(2) +
                "' target='_blank' rel='noopener noreferrer' class='btn btn-sm has-icon ml-2' style='color:#fff;' type='button'><i class='bi bi-github'></i></a>\n";
              break;
            case "L":
              redeswrite +=
                "<a href='https://linkedin.com" +
                redes[i].slice(2) +
                "' target='_blank' rel='noopener noreferrer' class='btn btn-sm has-icon ml-2' style='color:#fff;' type='button'><i class='bi bi-linkedin'></i></a>\n";
              break;
            case "E":
              redeswrite +=
                "<a href='mailto:" +
                redes[i].slice(2) +
                "' target='_blank' rel='noopener noreferrer' class='btn btn-sm has-icon ml-2' style='color:#fff;' type='button'><i class='bi bi-envelope'></i></a>\n";
              break;
            case "B":
              redeswrite +=
                "<a href='https://behance.net" +
                redes[i].slice(2) +
                "' target='_blank' rel='noopener noreferrer' class='btn btn-sm has-icon ml-2' style='color:#fff;' type='button'><i class='bi bi-behance'></i></a>\n";
              break;
            default:
              break;
          }
        }
      } else {
        redeswrite =
          "<button class='btn btn-sm has-icon ml-2' style='color:#135A32; cursor:default' type='button'><i class='bi bi-reception-0'></i></button>";
      }

      blocoCards += `<div class="col mb-3">
                   <div class="card mb-3 h-100 ${cardClass}">
                     <div class="row d-flex justify-content-evenly px-3 pt-1" style="font-size: 30px;">
                       <div class="col text-start ${areaiconcolor}">
                          ${areaicon}
                       </div>
                       <div class="col text-end">
                          <img src="images/svg/logo 1.svg" alt="" style="width:30.68px;height:33.99px;">
                       </div>
                     </div>
                     <div class="card-body text-center">
                      <div class="object-fit-cover" style="margin-bottom: 20px; margin-top:-50px;">
                        <img src="${imgSrc}" onerror="this.onerror=null;this.src='${defaultImg}';" class="img-fluid" alt="..." style="clip-path: polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%); height: 250px; width:250px; object-fit: cover; object-position: center top;"/>
                       </div>
                       <div class="row d-flex justify-content-evenly px-1" style="margin-top: -35px; line-height: 2px;">
                         <div class="col text-start">
                           <p>${(dados[4] || "").trim()}</p>
                           <p>Entrou</p>
                         </div>
                         <div class="col text-end">
                           <p>${(dados[5] || "").trim()}</p>
                           <p>Saiu</p>
                         </div>
                       </div>
                        <h5 class="card-title">${(dados[0] || "").trim()}</h5>
                        ${poswrite}
                        <p class="font-size-sm lh-1">${(dados[3] || "").trim()}</p>
                     </div>
                     <div class="card-footer text-center">
                       ${redeswrite}
                     </div>
                   </div>
                 </div>`;
    }
  }

  fecharBlocoCards();
  container.innerHTML += finalHtml;
});
