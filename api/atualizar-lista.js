import crypto from "node:crypto";

function validarSessao(tokenStr, secret) {
  if (!tokenStr || !secret) return null;
  const partes = String(tokenStr).split(".");
  if (partes.length !== 2) return null;

  const [payloadB64, sigRecebida] = partes;
  const sigEsperada = crypto
    .createHmac("sha256", secret)
    .update(payloadB64)
    .digest("base64url");

  const bufA = Buffer.from(sigRecebida);
  const bufB = Buffer.from(sigEsperada);
  if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8"));
    if (!payload.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, mensagem: "Método não permitido." });
  }

  const secret = process.env.SESSION_SECRET;
  const token = process.env.GITHUB_TOKEN;
  const owner = process.env.GITHUB_OWNER || "Goytaborgs";
  const repo = process.env.GITHUB_REPO || "Site";

  if (!secret || !token) {
    return res.status(500).json({
      ok: false,
      mensagem: "Variáveis de ambiente ausentes no Vercel.",
    });
  }

  const authHeader = req.headers.authorization || "";
  const tokenSessao = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : (req.body?.sessionToken || "");

  const sessao = validarSessao(tokenSessao, secret);
  if (!sessao) {
    return res.status(401).json({
      ok: false,
      mensagem: "Sessão inválida ou expirada. Faça login novamente.",
    });
  }

  const arquivoBruto = req.body?.arquivo ?? req.body?.fileName;
  const conteudoFinal = req.body?.conteudo ?? req.body?.content;

  const nomeArquivo = String(arquivoBruto || "")
    .replace(/^listas\//, "")
    .replace(/[^a-zA-Z0-9._-]/g, "");

  if (!nomeArquivo || !nomeArquivo.endsWith(".js") || typeof conteudoFinal !== "string") {
    return res.status(400).json({
      ok: false,
      mensagem: "Nome de arquivo (.js) e conteúdo são obrigatórios.",
    });
  }

  const caminhoRepo = `listas/${nomeArquivo}`;
  const urlGitHub = `https://api.github.com/repos/${owner}/${repo}/contents/${caminhoRepo}`;
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "Content-Type": "application/json",
    "X-GitHub-Api-Version": "2022-11-28",
  };

  try {
    const getRes = await fetch(urlGitHub, { headers });
    let sha;
    if (getRes.ok) {
      const arquivoAtual = await getRes.json();
      sha = arquivoAtual.sha;
    }

    const contentBase64 = Buffer.from(conteudoFinal, "utf8").toString("base64");
    const putRes = await fetch(urlGitHub, {
      method: "PUT",
      headers,
      body: JSON.stringify({
        message: `Atualiza ${caminhoRepo} (${sessao.githubUser})`,
        content: contentBase64,
        ...(sha ? { sha } : {}),
      }),
    });

    const dados = await putRes.json();
    if (!putRes.ok) {
      return res.status(putRes.status).json({
        ok: false,
        mensagem: dados.message || "Falha ao atualizar o arquivo no GitHub.",
      });
    }

    return res.status(200).json({
      ok: true,
      mensagem: `${caminhoRepo} atualizado com sucesso.`,
      commitSha: dados.commit?.sha,
      path: caminhoRepo,
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      mensagem: "Erro interno ao enviar atualização para o GitHub.",
    });
  }
}
