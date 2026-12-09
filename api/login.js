import crypto from "node:crypto";

const NIVEIS_ESCRITA = new Set(["admin", "maintain", "write", "push"]);

function assinarSessao(payloadObj, secret) {
  const payloadB64 = Buffer.from(JSON.stringify(payloadObj)).toString("base64url");
  const assinatura = crypto
    .createHmac("sha256", secret)
    .update(payloadB64)
    .digest("base64url");
  return `${payloadB64}.${assinatura}`;
}

async function verificarAcessoEscritaGitHub(usuarioGitHub, token) {
  const owner = process.env.GITHUB_OWNER || "Goytaborgs";
  const repo = process.env.GITHUB_REPO || "Site";
  const usuarioLimpo = encodeURIComponent(String(usuarioGitHub || "").trim());

  if (!usuarioLimpo) return false;

  const url = `https://api.github.com/repos/${owner}/${repo}/collaborators/${usuarioLimpo}/permission`;
  const resp = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
  });

  if (!resp.ok) return false;
  const dados = await resp.json();
  return NIVEIS_ESCRITA.has(String(dados.permission || "").toLowerCase());
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ autorizado: false, mensagem: "Método não permitido." });
  }

  const secret = process.env.SESSION_SECRET;
  const ghToken = process.env.GITHUB_TOKEN;
  if (!secret || !ghToken) {
    return res.status(500).json({
      autorizado: false,
      mensagem: "Variáveis de ambiente ausentes no Vercel (SESSION_SECRET / GITHUB_TOKEN).",
    });
  }

  const { email, senha, githubUser, editorId } = req.body || {};
  const identificador = String(email || githubUser || "").trim();
  const senhaInformada = String(senha || "");

  if (!identificador || !senhaInformada) {
    return res.status(400).json({
      autorizado: false,
      mensagem: "Preencha usuário/e-mail e senha.",
    });
  }

  let usuarioGitHubAlvo = "";

  if ((process.env.AUTH_MODE || "").toLowerCase() === "local-users") {
    let contas = {};
    try {
      contas = JSON.parse(process.env.LOCAL_USERS_JSON || "{}");
    } catch {
      return res.status(500).json({
        autorizado: false,
        mensagem: "LOCAL_USERS_JSON inválido nas variáveis do Vercel.",
      });
    }

    const conta = contas[identificador.toLowerCase()];
    const hashRecebido = crypto.createHash("sha256").update(senhaInformada).digest("hex");
    if (!conta || conta.passwordHash !== hashRecebido) {
      return res.status(401).json({
        autorizado: false,
        mensagem: "Login negado: e-mail ou senha inválidos.",
      });
    }
    usuarioGitHubAlvo = conta.githubUser;
  } else {
    const senhaEsperada = process.env.ADMIN_ACCESS_KEY || "";
    if (!senhaEsperada || senhaInformada !== senhaEsperada) {
      return res.status(401).json({
        autorizado: false,
        mensagem: "Login negado: senha incorreta.",
      });
    }
    usuarioGitHubAlvo = String(githubUser || identificador).trim();
  }

  const temAcesso = await verificarAcessoEscritaGitHub(usuarioGitHubAlvo, ghToken);
  if (!temAcesso) {
    return res.status(403).json({
      autorizado: false,
      mensagem: `Login negado: "${usuarioGitHubAlvo}" não tem acesso de escrita em Goytaborgs/Site.`,
    });
  }

  const exp = Date.now() + 1000 * 60 * 60 * 8;
  const sessionToken = assinarSessao(
    {
      email: identificador,
      githubUser: usuarioGitHubAlvo,
      editorId: editorId || "editor",
      exp,
    },
    secret
  );

  return res.status(200).json({
    autorizado: true,
    mensagem: "Login aceito.",
    githubUser: usuarioGitHubAlvo,
    sessionToken,
  });
}
