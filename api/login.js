import crypto from "node:crypto";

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

function hashSenha(senha, salt) {
  return crypto.createHash("sha256").update(`${salt}:${senha}`).digest("hex");
}

function assinarToken(payload, secret) {
  const dados = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const assinatura = crypto
    .createHmac("sha256", secret)
    .update(dados)
    .digest("base64url");
  return `${dados}.${assinatura}`;
}

export default async function handler(req, res) {
  aplicarCors(req, res);

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ autorizado: false, mensagem: "Método não permitido." });
  }

  const { email, senha, editorId } = req.body || {};
  if (!email || !senha) {
    return res.status(400).json({ autorizado: false, mensagem: "E-mail e senha são obrigatórios." });
  }

  let usuarios = [];
  try {
    usuarios = JSON.parse(process.env.USERS_JSON || "[]");
  } catch {
    return res.status(500).json({ autorizado: false, mensagem: "USERS_JSON inválido no servidor." });
  }

  const emailNormalizado = String(email).trim().toLowerCase();
  const usuario = usuarios.find(
    (u) => String(u.email || "").trim().toLowerCase() === emailNormalizado
  );

  if (!usuario) {
    return res.status(401).json({ autorizado: false, mensagem: "E-mail ou senha inválidos." });
  }

  const hashDigitado = hashSenha(String(senha), usuario.salt || "");
  if (hashDigitado !== usuario.hash) {
    return res.status(401).json({ autorizado: false, mensagem: "E-mail ou senha inválidos." });
  }

  const editoresPermitidos = Array.isArray(usuario.editores) ? usuario.editores : [];
  if (editorId && !editoresPermitidos.includes("*") && !editoresPermitidos.includes(editorId)) {
    return res.status(403).json({
      autorizado: false,
      mensagem: "Conta sem permissão para este editor."
    });
  }

  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    return res.status(500).json({ autorizado: false, mensagem: "SESSION_SECRET não configurado." });
  }

  const sessionToken = assinarToken(
    {
      email: emailNormalizado,
      editores: editoresPermitidos,
      exp: Date.now() + 8 * 60 * 60 * 1000
    },
    secret
  );

  return res.status(200).json({
    autorizado: true,
    sessionToken
  });
}





