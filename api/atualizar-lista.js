import crypto from "node:crypto";

const EDITORES = {
  editor1: {
    owner: "SEU_USUARIO_GITHUB",
    repo: "SEU_REPOSITORIO",
    branch: "main",
    pasta: "listas",
    arquivos: ["cronogramalista.js", "eventolista.js"]
  },
  editor2: {
    owner: "SEU_USUARIO_GITHUB",
    repo: "SEU_REPOSITORIO",
    branch: "main",
    pasta: "listas",
    arquivos: ["cronogramalista.js", "eventolista.js"]
  },
  editor3: {
    owner: "SEU_USUARIO_GITHUB",
    repo: "SEU_REPOSITORIO",
    branch: "main",
    pasta: "listas",
    arquivos: ["cronogramalista.js", "eventolista.js"]
  }
};

function aplicarCors(req, res) {
  const permitidas = (process.env.ALLOWED_ORIGIN || "*")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const origemReq = req.headers.origin;
  if (permitidas.includes("*")) {
    res.setHeader("Access-Control-Allow-Origin", "*");
  } else if (origemReq && permitidas.includes(origemReq)) {
    res.setHeader("Access-Control-Allow-Origin", origemReq);
    res.setHeader("Vary", "Origin");
  } else if (permitidas[0]) {
    res.setHeader("Access-Control-Allow-Origin", permitidas[0]);
  }

  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
}

function verificarToken(token, secret) {
  if (!token || !secret) return null;
  const partes = String(token).split(".");
  if (partes.length !== 2) return null;

  const [dados, assinatura] = partes;
  const esperada = crypto
    .createHmac("sha256", secret)
    .update(dados)
    .digest("base64url");

  if (assinatura !== esperada) return null;

  try {
    const payload = JSON.parse(Buffer.from(dados, "base64url").toString("utf8"));
    if (!payload.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

export default async function handler(req, res) {
  aplicarCors(req, res);

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, mensagem: "Método não permitido." });
  }

  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  const sessao = verificarToken(token, process.env.SESSION_SECRET);

  if (!sessao) {
    return res.status(401).json({
      ok: false,
      mensagem: "Sessão inválida ou expirada. Faça login novamente."
    });
  }

  const { editorId = "editor1", arquivo, conteudo } = req.body || {};
  const configEditor = EDITORES[editorId];

  if (!configEditor) {
    return res.status(400).json({ ok: false, mensagem: "Editor não configurado no servidor." });
  }

  const editoresPermitidos = Array.isArray(sessao.editores) ? sessao.editores : [];
  if (!editoresPermitidos.includes("*") && !editoresPermitidos.includes(editorId)) {
    return res.status(403).json({
      ok: false,
      mensagem: "Usuário autenticado não tem permissão para este editor."
    });
  }

  if (!configEditor.arquivos.includes(arquivo)) {
    return res.status(400).json({
      ok: false,
      mensagem: `Arquivo "${arquivo}" não permitido para ${editorId}.`
    });
  }

  if (typeof conteudo !== "string") {
    return res.status(400).json({ ok: false, mensagem: "Conteúdo inválido." });
  }

  const githubToken = process.env.GITHUB_TOKEN;
  if (!githubToken) {
    return res.status(500).json({ ok: false, mensagem: "GITHUB_TOKEN não configurado na Vercel." });
  }

  const pastaLimpa = String(configEditor.pasta || "").replace(/^\/+|\/+$/g, "");
  const caminhoArquivo = pastaLimpa ? `${pastaLimpa}/${arquivo}` : arquivo;
  const apiUrl = `https://api.github.com/repos/${encodeURIComponent(configEditor.owner)}/${encodeURIComponent(configEditor.repo)}/contents/${caminhoArquivo
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;

  const headersGitHub = {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${githubToken}`,
    "X-GitHub-Api-Version": "2022-11-28",
    "Content-Type": "application/json"
  };

  try {
    let shaAtual;
    const respGet = await fetch(`${apiUrl}?ref=${encodeURIComponent(configEditor.branch)}`, {
      headers: headersGitHub
    });

    if (respGet.ok) {
      const dadosGet = await respGet.json();
      shaAtual = dadosGet.sha;
    }

    const bodyPut = {
      message: `Atualiza ${caminhoArquivo} via Gerenciador GRC (${sessao.email})`,
      content: Buffer.from(conteudo, "utf8").toString("base64"),
      branch: configEditor.branch
    };

    if (shaAtual) {
      bodyPut.sha = shaAtual;
    }

    const respPut = await fetch(apiUrl, {
      method: "PUT",
      headers: headersGitHub,
      body: JSON.stringify(bodyPut)
    });

    const dadosPut = await respPut.json().catch(() => ({}));
    if (!respPut.ok) {
      return res.status(respPut.status).json({
        ok: false,
        mensagem: dadosPut.message || "Falha ao atualizar arquivo no GitHub."
      });
    }

    return res.status(200).json({
      ok: true,
      caminho: caminhoArquivo,
      commit: dadosPut.commit?.sha || null
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      mensagem: err.message || "Erro interno ao gravar no GitHub."
    });
  }
}
