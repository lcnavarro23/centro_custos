const express = require("express");
const cors = require("cors");
const Database = require("better-sqlite3");
const path = require("path");
const fs = require("fs");
const app = express();
app.use(cors());
app.use(express.json({ limit: "15mb" }));
const pastaFotosAtivos = path.join(__dirname, "fotos_ativos");
if (!fs.existsSync(pastaFotosAtivos)) {
  fs.mkdirSync(pastaFotosAtivos, { recursive: true });
}
app.use("/fotos_ativos", express.static(pastaFotosAtivos));

const db = new Database(path.join(__dirname, "banco.db"));
db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS areas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    codigo TEXT NOT NULL,
    nome TEXT NOT NULL,
    superior TEXT,
    status TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS contas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    codigo TEXT NOT NULL,
    descricao TEXT NOT NULL,
    obs TEXT,
    classe TEXT NOT NULL,
    superior TEXT,
    tipo TEXT NOT NULL,
    status TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS lancamentos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    data TEXT NOT NULL,
    descricao TEXT NOT NULL,
    centroCusto TEXT NOT NULL,
    conta TEXT NOT NULL,
    valor REAL NOT NULL,
    status TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    usuario TEXT NOT NULL UNIQUE,
    senha TEXT NOT NULL,
    perfil TEXT NOT NULL,
    status TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS ativos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    codigoPatrimonio TEXT NOT NULL,
    site TEXT NOT NULL,
    cidade TEXT NOT NULL,
    categoria TEXT NOT NULL,
    equipamento TEXT NOT NULL,
    marcaModelo TEXT,
    numeroSerie TEXT,
    estado TEXT NOT NULL,
    observacao TEXT,
    fotoUrl TEXT,
    cadastradoPor TEXT,
    dataRegistro TEXT
  );

  CREATE TABLE IF NOT EXISTS catalogo_equipamentos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    grupo TEXT NOT NULL,
    nome TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Ativo'
  );
    CREATE TABLE IF NOT EXISTS prestadores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    empresa TEXT,
    cnpj TEXT,
    especialidade TEXT,
    telefone TEXT,
    email TEXT,
    enderecoPessoal TEXT,
    enderecoEmpresarial TEXT,
    sitesAtendidos TEXT,
    observacao TEXT,
    status TEXT NOT NULL DEFAULT 'Ativo'
  );
    CREATE TABLE IF NOT EXISTS manutencoes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ativoId INTEGER,
    codigoPatrimonial TEXT,
    equipamentoNome TEXT NOT NULL,
    site TEXT,
    prestadorId INTEGER,
    prestadorNome TEXT,
    periodicidadeMeses INTEGER NOT NULL DEFAULT 3,
    ultimaData TEXT,
    proximaData TEXT NOT NULL,
    checklist TEXT,
    valorEstimado REAL DEFAULT 0,
    observacao TEXT,
    status TEXT NOT NULL DEFAULT 'Agendada'
  );
`);

try {
  db.exec("ALTER TABLE usuarios ADD COLUMN sites_permitidos TEXT DEFAULT '[]'");
} catch (e) {}

try {
  db.exec("ALTER TABLE lancamentos ADD COLUMN kwh REAL DEFAULT 0");
} catch (e) {}

try {
  db.exec("ALTER TABLE areas ADD COLUMN potencia REAL DEFAULT 0");
} catch (e) {}
try {
  db.exec("ALTER TABLE ativos ADD COLUMN valor REAL DEFAULT 0");
} catch (e) {}
try {
  db.exec("ALTER TABLE ativos ADD COLUMN cep TEXT DEFAULT ''");
} catch (e) {}

try {
  db.exec("ALTER TABLE ativos ADD COLUMN endereco TEXT DEFAULT ''");
} catch (e) {}
const novasColunasPrestadores = [
  "ALTER TABLE prestadores ADD COLUMN cpf TEXT DEFAULT ''",
  "ALTER TABLE prestadores ADD COLUMN bairroPessoal TEXT DEFAULT ''",
  "ALTER TABLE prestadores ADD COLUMN cidadeUfPessoal TEXT DEFAULT ''",
  "ALTER TABLE prestadores ADD COLUMN cepPessoal TEXT DEFAULT ''",
  "ALTER TABLE prestadores ADD COLUMN bairroEmpresarial TEXT DEFAULT ''",
  "ALTER TABLE prestadores ADD COLUMN cidadeUfEmpresarial TEXT DEFAULT ''",
  "ALTER TABLE prestadores ADD COLUMN cepEmpresarial TEXT DEFAULT ''",  "ALTER TABLE prestadores ADD COLUMN telefoneEmpresarial TEXT DEFAULT ''",
  "ALTER TABLE prestadores ADD COLUMN telefoneEmpresarial TEXT DEFAULT ''",
  "ALTER TABLE prestadores ADD COLUMN emailEmpresarial TEXT DEFAULT ''",
  "ALTER TABLE prestadores ADD COLUMN emailEmpresarial TEXT DEFAULT ''",
  "ALTER TABLE prestadores ADD COLUMN telefoneEmpresarial TEXT DEFAULT ''",
  "ALTER TABLE prestadores ADD COLUMN emailEmpresarial TEXT DEFAULT ''",

];
for (const sql of novasColunasPrestadores) {
  try {
    db.exec(sql);
  } catch (e) {}
}

const totalAreas = db.prepare("SELECT COUNT(*) as total FROM areas").get().total;
if (totalAreas === 0) {
  const insertArea = db.prepare("INSERT INTO areas (codigo, nome, superior, status) VALUES (?, ?, ?, ?)");
  const areasIniciais = [
    ["01", "IDTV", "", "Ativo"],
    ["01.01", "Direção Geral", "IDTV", "Ativo"],
    ["01.01.01", "Administração", "Direção Geral", "Ativo"],
    ["01.01.01.01", "Financeiro", "Administração", "Ativo"],
    ["01.01.01.02", "Infraestrutura", "Administração", "Ativo"],
    ["01.01.01.03", "RH", "Administração", "Ativo"],
    ["01.01.01.04", "Suprimentos", "Administração", "Ativo"],
    ["01.01.02", "Comercial", "Direção Geral", "Ativo"],
    ["01.01.02.01", "Executivo de contas", "Comercial", "Ativo"],
    ["01.01.02.02", "Projetos especiais", "Comercial", "Ativo"],
    ["01.01.02.03", "Planejamento", "Comercial", "Ativo"],
    ["01.01.02.04", "OPEC", "Comercial", "Ativo"],
    ["01.01.02.05", "Mídias digitais", "Comercial", "Ativo"],
    ["01.01.03", "Engenharia", "Direção Geral", "Ativo"],
    ["01.01.03.01", "Estúdio", "Engenharia", "Ativo"],
    ["01.01.03.02", "Externa", "Engenharia", "Ativo"],
    ["01.01.03.03", "Jurídico", "Engenharia", "Ativo"],
    ["01.01.03.04", "Manutenção", "Engenharia", "Ativo"],
    ["01.01.03.05", "Projetos", "Engenharia", "Ativo"],
    ["01.01.03.06", "Retransmissão", "Engenharia", "Ativo"],
    ["01.01.03.06.01", "Equipe Técnica", "Retransmissão", "Ativo"],
    ["01.01.03.06.02", "Angra dos Reis", "Retransmissão", "Ativo"],
    ["01.01.03.06.03", "Araçatuba", "Retransmissão", "Ativo"],
    ["01.01.03.06.04", "Bauru", "Retransmissão", "Ativo"],
    ["01.01.03.06.05", "Bebedouro", "Retransmissão", "Ativo"],
    ["01.01.03.06.06", "Caxias do Sul", "Retransmissão", "Ativo"],
    ["01.01.03.06.07", "Pelotas", "Retransmissão", "Ativo"],
    ["01.01.03.06.08", "Porto Alegre", "Retransmissão", "Ativo"],
    ["01.01.03.06.09", "Santa Maria", "Retransmissão", "Ativo"],
    ["01.01.04", "Jornalismo", "Direção Geral", "Ativo"],
    ["01.01.04.01", "Apresentadores", "Jornalismo", "Ativo"],
    ["01.01.04.02", "Edição", "Jornalismo", "Ativo"],
    ["01.01.04.03", "Portal e Redes Sociais", "Jornalismo", "Ativo"],
    ["01.01.04.04", "Produção de Jornalismo", "Jornalismo", "Ativo"],
    ["01.01.04.05", "Reportagem", "Jornalismo", "Ativo"],
    ["01.01.05", "Produção Geral", "Direção Geral", "Ativo"],
    ["01.01.05.01", "Arte", "Produção Geral", "Ativo"],
    ["01.01.05.02", "Operações", "Produção Geral", "Ativo"],
    ["01.01.05.03", "Pós-produção", "Produção Geral", "Ativo"],
  ];
  for (const a of areasIniciais) insertArea.run(...a);
}

const totalContas = db.prepare("SELECT COUNT(*) as total FROM contas").get().total;
if (totalContas === 0) {
  const insertConta = db.prepare("INSERT INTO contas (codigo, descricao, obs, classe, superior, tipo, status) VALUES (?, ?, ?, ?, ?, ?, ?)");
  const contasIniciais = [
    ["01", "Pessoal", "Grupo de despesas com folha", "Sintética", "", "Custo", "Ativo"],
    ["01.01", "Salários", "", "Analítica", "01", "Custo", "Ativo"],
    ["01.02", "Encargos Sociais", "INSS, FGTS, provisões", "Analítica", "01", "Custo", "Ativo"],
    ["02", "Utilidades e Infraestrutura", "Contas de consumo e estrutura", "Sintética", "", "Custo", "Ativo"],
    ["02.01", "Energia Elétrica", "", "Analítica", "02", "Custo", "Ativo"],
    ["02.02", "Aluguéis e Locações", "", "Analítica", "02", "Custo", "Ativo"],
    ["02.03", "Internet", "", "Analítica", "02", "Custo", "Ativo"],
    ["02.04", "Telefonia", "Fixa e móvel", "Analítica", "02", "Custo", "Ativo"],
    ["03", "Manutenção e Operação", "Conservação e equipamentos", "Sintética", "", "Custo", "Ativo"],
    ["03.01", "Manutenção", "", "Analítica", "03", "Custo", "Ativo"],
    ["03.02", "Climatização", "Ar-condicionado e refrigeração", "Analítica", "03", "Custo", "Ativo"],
  ];
  for (const c of contasIniciais) insertConta.run(...c);
}

app.get("/api/areas", (req, res) => {
  res.json(db.prepare("SELECT * FROM areas").all());
});

app.post("/api/areas", (req, res) => {
  const { codigo, nome, superior, potencia, status } = req.body;
  const potNum = Number(potencia || 0);
  const info = db.prepare("INSERT INTO areas (codigo, nome, superior, potencia, status) VALUES (?, ?, ?, ?, ?)").run(codigo, nome, superior || "", potNum, status);
  res.json({ id: info.lastInsertRowid, codigo, nome, superior: superior || "", potencia: potNum, status });
});

app.put("/api/areas/:id", (req, res) => {
  const { codigo, nome, superior, potencia, status } = req.body;
  const potNum = Number(potencia || 0);
  db.prepare("UPDATE areas SET codigo = ?, nome = ?, superior = ?, potencia = ?, status = ? WHERE id = ?").run(codigo, nome, superior || "", potNum, status, req.params.id);
  res.json({ ok: true });
});

app.delete("/api/areas/:id", (req, res) => {
  db.prepare("DELETE FROM areas WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

app.get("/api/contas", (req, res) => {
  res.json(db.prepare("SELECT * FROM contas").all());
});

app.post("/api/contas", (req, res) => {
  const { codigo, descricao, obs, classe, superior, tipo, status } = req.body;
  const info = db.prepare("INSERT INTO contas (codigo, descricao, obs, classe, superior, tipo, status) VALUES (?, ?, ?, ?, ?, ?, ?)").run(codigo, descricao, obs || "", classe, superior || "", tipo, status);
  res.json({ id: info.lastInsertRowid, codigo, descricao, obs: obs || "", classe, superior: superior || "", tipo, status });
});

app.put("/api/contas/:id", (req, res) => {
  const { codigo, descricao, obs, classe, superior, tipo, status } = req.body;
  db.prepare("UPDATE contas SET codigo = ?, descricao = ?, obs = ?, classe = ?, superior = ?, tipo = ?, status = ? WHERE id = ?").run(codigo, descricao, obs || "", classe, superior || "", tipo, status, req.params.id);
  res.json({ ok: true });
});

app.delete("/api/contas/:id", (req, res) => {
  db.prepare("DELETE FROM contas WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

app.get("/api/lancamentos", (req, res) => {
  res.json(db.prepare("SELECT * FROM lancamentos").all());
});
app.post("/api/lancamentos", (req, res) => {
  const { data, descricao, centroCusto, conta, valor, kwh, status } = req.body;
  const info = db
    .prepare("INSERT INTO lancamentos (data, descricao, centroCusto, conta, valor, kwh, status) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .run(data, descricao, centroCusto, conta, valor, Number(kwh || 0), status);
  res.json({ id: info.lastInsertRowid, data, descricao, centroCusto, conta, valor, kwh: Number(kwh || 0), status });
});

app.put("/api/lancamentos/:id", (req, res) => {
  const { data, descricao, centroCusto, conta, valor, kwh, status } = req.body;
  db.prepare("UPDATE lancamentos SET data = ?, descricao = ?, centroCusto = ?, conta = ?, valor = ?, kwh = ?, status = ? WHERE id = ?")
    .run(data, descricao, centroCusto, conta, valor, Number(kwh || 0), status, req.params.id);
  res.json({ ok: true });
});

app.delete("/api/lancamentos/:id", (req, res) => {
  db.prepare("DELETE FROM lancamentos WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

const totalUsuarios = db.prepare("SELECT COUNT(*) as total FROM usuarios").get().total;
if (totalUsuarios === 0) {
  db.prepare("INSERT INTO usuarios (nome, usuario, senha, perfil, status) VALUES (?, ?, ?, ?, ?)").run(
    "Administrador",
    "admin",
    "1234",
    "Administrador",
    "Ativo"
  );
}

app.post("/api/login", (req, res) => {
  const { usuario, senha } = req.body;
  const user = db
    .prepare("SELECT id, nome, usuario, perfil, status, sites_permitidos FROM usuarios WHERE usuario = ? AND senha = ?")
    .get(usuario, senha);
  if (!user) return res.status(401).json({ erro: "Usuário ou senha inválidos." });
  if (user.status !== "Ativo") return res.status(403).json({ erro: "Usuário inativo." });
  res.json({
    ...user,
    sitesPermitidos: JSON.parse(user.sites_permitidos || "[]"),
  });
});

app.get("/api/usuarios", (req, res) => {
  const rows = db.prepare("SELECT id, nome, usuario, perfil, status, sites_permitidos FROM usuarios").all();
  res.json(
    rows.map((r) => ({
      ...r,
      sitesPermitidos: JSON.parse(r.sites_permitidos || "[]"),
    }))
  );
});

app.post("/api/usuarios", (req, res) => {
  const { nome, usuario, senha, perfil, status, sitesPermitidos } = req.body;
  const sitesJson = JSON.stringify(sitesPermitidos || []);
  try {
    const info = db
      .prepare("INSERT INTO usuarios (nome, usuario, senha, perfil, status, sites_permitidos) VALUES (?, ?, ?, ?, ?, ?)")
      .run(nome, usuario, senha, perfil, status || "Ativo", sitesJson);
    res.json({
      id: info.lastInsertRowid,
      nome,
      usuario,
      perfil,
      status: status || "Ativo",
      sitesPermitidos: sitesPermitidos || [],
    });
  } catch (err) {
    res.status(400).json({ erro: "Nome de usuário já existe." });
  }
});

app.put("/api/usuarios/:id", (req, res) => {
  const { nome, usuario, senha, perfil, status, sitesPermitidos } = req.body;
  const sitesJson = JSON.stringify(sitesPermitidos || []);
  if (senha && senha.trim() !== "") {
    db.prepare("UPDATE usuarios SET nome = ?, usuario = ?, senha = ?, perfil = ?, status = ?, sites_permitidos = ? WHERE id = ?").run(
      nome,
      usuario,
      senha,
      perfil,
      status,
      sitesJson,
      req.params.id
    );
  } else {
    db.prepare("UPDATE usuarios SET nome = ?, usuario = ?, perfil = ?, status = ?, sites_permitidos = ? WHERE id = ?").run(
      nome,
      usuario,
      perfil,
      status,
      sitesJson,
      req.params.id
    );
  }
  res.json({ ok: true });
});

app.delete("/api/usuarios/:id", (req, res) => {
  db.prepare("DELETE FROM usuarios WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

app.put("/api/usuarios/:id/senha", (req, res) => {
  const { senhaAtual, novaSenha } = req.body;
  const user = db.prepare("SELECT * FROM usuarios WHERE id = ? AND senha = ?").get(req.params.id, senhaAtual);
  if (!user) {
    return res.status(401).json({ erro: "Senha atual incorreta." });
  }
  db.prepare("UPDATE usuarios SET senha = ? WHERE id = ?").run(novaSenha, req.params.id);
  res.json({ ok: true });
});

const pastaBackups = path.join(__dirname, "backups");
if (!fs.existsSync(pastaBackups)) {
  fs.mkdirSync(pastaBackups, { recursive: true });
}

function executarBackupAutomatico() {
  try {
    const hoje = new Date().toISOString().split("T")[0];
    const arquivoDestino = path.join(pastaBackups, `banco_${hoje}.db`);

    if (fs.existsSync(arquivoDestino)) {
      fs.unlinkSync(arquivoDestino);
    }

    db.exec(`VACUUM INTO '${arquivoDestino.replace(/\\/g, "/")}'`);
    console.log(`Backup SQLite realizado com sucesso: banco_${hoje}.db`);

    const arquivos = fs
      .readdirSync(pastaBackups)
      .filter((f) => f.startsWith("banco_") && f.endsWith(".db"))
      .sort();

    while (arquivos.length > 15) {
      const maisAntigo = arquivos.shift();
      fs.unlinkSync(path.join(pastaBackups, maisAntigo));
    }
  } catch (err) {
    console.error("Erro ao gerar backup automático:", err);
  }
}

executarBackupAutomatico();
setInterval(executarBackupAutomatico, 24 * 60 * 60 * 1000);

app.post("/api/backup", (req, res) => {
  executarBackupAutomatico();
  res.json({ ok: true, mensagem: "Backup gerado com sucesso na pasta backend/backups!" });
});

app.get("/api/ativos", (req, res) => {
  res.json(db.prepare("SELECT * FROM ativos ORDER BY id DESC").all());
});

app.post("/api/ativos", (req, res) => {
  const {
    codigoPatrimonio: codigoManual,
    perfilUsuario,
    site,
    cidade,
    cep,
    endereco,
    categoria,
    equipamento,
    marcaModelo,
    numeroSerie,
    estado,
    valor,
    observacao,
    fotoBase64,
    cadastradoPor,
  } = req.body;
  const hoje = new Date().toISOString().split("T")[0];
  const valorNum = Number(valor || 0);
  const cidadeSalva =
    cidade && cidade.trim() !== ""
      ? cidade.trim()
      : site && site.includes(" - ")
        ? site.split(" - ").slice(1).join(" - ").trim()
        : site || "";

  const codigosSalvos = db.prepare("SELECT codigoPatrimonio FROM ativos").all();
  let maiorNumero = 0;
  for (const row of codigosSalvos) {
    const match = String(row.codigoPatrimonio || "").match(/^ATV-(\d+)$/i);
    if (match) {
      const n = Number(match[1]);
      if (n > maiorNumero) maiorNumero = n;
    }
  }
  const codigoAutomatico = `ATV-${String(maiorNumero + 1).padStart(4, "0")}`;

  const codigoPatrimonio =
    perfilUsuario === "Administrador" && codigoManual && codigoManual.trim() !== ""
      ? codigoManual.trim().toUpperCase()
      : codigoAutomatico;

  const existente = db
    .prepare("SELECT id FROM ativos WHERE codigoPatrimonio = ?")
    .get(codigoPatrimonio);
  if (existente) {
    return res.status(400).json({ erro: `O código ${codigoPatrimonio} já está em uso.` });
  }

  let fotoUrl = "";
  if (fotoBase64 && fotoBase64.startsWith("data:image")) {
    const base64Data = fotoBase64.replace(/^data:image\/\w+;base64,/, "");
    const nomeArquivo = `${codigoPatrimonio}_${Date.now()}.jpg`;
    fs.writeFileSync(path.join(pastaFotosAtivos, nomeArquivo), Buffer.from(base64Data, "base64"));
    fotoUrl = `/fotos_ativos/${nomeArquivo}`;
  }

  const info = db
    .prepare(
      "INSERT INTO ativos (codigoPatrimonio, site, cidade, cep, endereco, categoria, equipamento, marcaModelo, numeroSerie, estado, valor, observacao, fotoUrl, cadastradoPor, dataRegistro) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
    )
    .run(
      codigoPatrimonio,
      site,
      cidadeSalva,
      (cep || "").trim(),
      (endereco || "").trim(),
      categoria,
      equipamento,
      marcaModelo || "",
      numeroSerie || "",
      estado || "Em Operação",
      valorNum,
      observacao || "",
      fotoUrl,
      cadastradoPor || "",
      hoje
    );

  res.json({ id: info.lastInsertRowid, codigoPatrimonio, fotoUrl });
});

app.put("/api/ativos/:id", (req, res) => {
  const {
    codigoPatrimonio: codigoManual,
    perfilUsuario,
    site,
    cidade,
    cep,
    endereco,
    categoria,
    equipamento,
    marcaModelo,
    numeroSerie,
    estado,
    valor,
    observacao,
    fotoBase64,
  } = req.body;
  const atual = db.prepare("SELECT * FROM ativos WHERE id = ?").get(req.params.id);
  if (!atual) return res.status(404).json({ erro: "Ativo não encontrado." });

  const valorNum = Number(valor || 0);
  const cidadeSalva =
    cidade && cidade.trim() !== ""
      ? cidade.trim()
      : site && site.includes(" - ")
        ? site.split(" - ").slice(1).join(" - ").trim()
        : atual.cidade || "";
  const codigoPatrimonio =
    perfilUsuario === "Administrador" && codigoManual && codigoManual.trim() !== ""
      ? codigoManual.trim().toUpperCase()
      : atual.codigoPatrimonio;

  const existente = db
    .prepare("SELECT id FROM ativos WHERE codigoPatrimonio = ? AND id != ?")
    .get(codigoPatrimonio, req.params.id);
  if (existente) {
    return res.status(400).json({ erro: `O código ${codigoPatrimonio} já está em uso.` });
  }

  let fotoUrl = atual.fotoUrl || "";
  if (fotoBase64 && fotoBase64.startsWith("data:image")) {
    const base64Data = fotoBase64.replace(/^data:image\/\w+;base64,/, "");
    const nomeArquivo = `${codigoPatrimonio}_${Date.now()}.jpg`;
    fs.writeFileSync(path.join(pastaFotosAtivos, nomeArquivo), Buffer.from(base64Data, "base64"));
    fotoUrl = `/fotos_ativos/${nomeArquivo}`;
  }

  db.prepare(
    "UPDATE ativos SET codigoPatrimonio = ?, site = ?, cidade = ?, cep = ?, endereco = ?, categoria = ?, equipamento = ?, marcaModelo = ?, numeroSerie = ?, estado = ?, valor = ?, observacao = ?, fotoUrl = ? WHERE id = ?"
  ).run(
    codigoPatrimonio,
    site,
    cidadeSalva,
    (cep || "").trim(),
    (endereco || "").trim(),
    categoria,
    equipamento,
    marcaModelo || "",
    numeroSerie || "",
    estado || "Em Operação",
    valorNum,
    observacao || "",
    fotoUrl,
    req.params.id
  );

  res.json({ ok: true });
});

app.delete("/api/ativos/:id", (req, res) => {
  db.prepare("DELETE FROM ativos WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

app.get("/api/catalogo-equipamentos", (req, res) => {
  res.json(db.prepare("SELECT * FROM catalogo_equipamentos ORDER BY grupo ASC, nome ASC").all());
});

app.post("/api/catalogo-equipamentos", (req, res) => {
  const { grupo, nome, status } = req.body;
  const info = db
    .prepare("INSERT INTO catalogo_equipamentos (grupo, nome, status) VALUES (?, ?, ?)")
    .run(grupo, nome.trim(), status || "Ativo");
  res.json({ id: info.lastInsertRowid, grupo, nome: nome.trim(), status: status || "Ativo" });
});

app.put("/api/catalogo-equipamentos/:id", (req, res) => {
  const { grupo, nome, status } = req.body;
  db.prepare("UPDATE catalogo_equipamentos SET grupo = ?, nome = ?, status = ? WHERE id = ?").run(
    grupo,
    nome.trim(),
    status || "Ativo",
    req.params.id
  );
  res.json({ ok: true });
});

app.delete("/api/catalogo-equipamentos/:id", (req, res) => {
  db.prepare("DELETE FROM catalogo_equipamentos WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});
app.get("/api/prestadores", (req, res) => {
  res.json(db.prepare("SELECT * FROM prestadores ORDER BY nome ASC").all());
});

function limparDigitosDoc(valor) {
  return String(valor || "").replace(/\D/g, "");
}

function verificarDuplicidadePrestador(cpf, cnpj, ignorarId = null) {
  const cpfLimpo = limparDigitosDoc(cpf);
  const cnpjLimpo = limparDigitosDoc(cnpj);
  if (!cpfLimpo && !cnpjLimpo) return null;

  const registros = db.prepare("SELECT id, nome, empresa, cpf, cnpj FROM prestadores").all();
  for (const r of registros) {
    if (ignorarId !== null && String(r.id) === String(ignorarId)) continue;
    if (cpfLimpo && limparDigitosDoc(r.cpf) === cpfLimpo) {
      return `Já existe um cadastro com este CPF (${r.nome}).`;
    }
    if (cnpjLimpo && limparDigitosDoc(r.cnpj) === cnpjLimpo) {
      return `Já existe um cadastro com este CNPJ (${r.empresa || r.nome}).`;
    }
  }
  return null;
}

app.post("/api/prestadores", (req, res) => {
  const {
    nome,
    cpf,
    empresa,
    cnpj,
    especialidade,
    telefone,
    email,
    telefoneEmpresarial,
    emailEmpresarial,
    enderecoPessoal,
    bairroPessoal,
    cidadeUfPessoal,
    cepPessoal,
    enderecoEmpresarial,
    bairroEmpresarial,
    cidadeUfEmpresarial,
    cepEmpresarial,
    sitesAtendidos,
    observacao,
    status,
  } = req.body;

  if (!nome || !nome.trim()) {
    return res.status(400).json({ erro: "Informe o nome do técnico ou prestador." });
  }

  const erroDuplicado = verificarDuplicidadePrestador(cpf, cnpj);
  if (erroDuplicado) {
    return res.status(400).json({ erro: erroDuplicado });
  }

  const info = db
    .prepare(
      `INSERT INTO prestadores
        (nome, cpf, empresa, cnpj, especialidade, telefone, email,
         telefoneEmpresarial, emailEmpresarial,
         enderecoPessoal, bairroPessoal, cidadeUfPessoal, cepPessoal,
         enderecoEmpresarial, bairroEmpresarial, cidadeUfEmpresarial, cepEmpresarial,
         sitesAtendidos, observacao, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      nome.trim(),
      (cpf || "").trim(),
      (empresa || "").trim(),
      (cnpj || "").trim(),
      (especialidade || "").trim(),
      (telefone || "").trim(),
      (email || "").trim(),
      (telefoneEmpresarial || "").trim(),
      (emailEmpresarial || "").trim(),
      (enderecoPessoal || "").trim(),
      (bairroPessoal || "").trim(),
      (cidadeUfPessoal || "").trim(),
      (cepPessoal || "").trim(),
      (enderecoEmpresarial || "").trim(),
      (bairroEmpresarial || "").trim(),
      (cidadeUfEmpresarial || "").trim(),
      (cepEmpresarial || "").trim(),
      (sitesAtendidos || "").trim(),
      (observacao || "").trim(),
      status || "Ativo"
    );

  res.json({ id: info.lastInsertRowid });
});

app.put("/api/prestadores/:id", (req, res) => {
  const {
    nome,
    cpf,
    empresa,
    cnpj,
    especialidade,
    telefone,
    email,
    telefoneEmpresarial,
    emailEmpresarial,
    enderecoPessoal,
    bairroPessoal,
    cidadeUfPessoal,
    cepPessoal,
    enderecoEmpresarial,
    bairroEmpresarial,
    cidadeUfEmpresarial,
    cepEmpresarial,
    sitesAtendidos,
    observacao,
    status,
  } = req.body;

  if (!nome || !nome.trim()) {
    return res.status(400).json({ erro: "Informe o nome do técnico ou prestador." });
  }

  const erroDuplicado = verificarDuplicidadePrestador(cpf, cnpj, req.params.id);
  if (erroDuplicado) {
    return res.status(400).json({ erro: erroDuplicado });
  }

  db.prepare(
    `UPDATE prestadores
     SET nome = ?, cpf = ?, empresa = ?, cnpj = ?, especialidade = ?, telefone = ?, email = ?,
         telefoneEmpresarial = ?, emailEmpresarial = ?,
         enderecoPessoal = ?, bairroPessoal = ?, cidadeUfPessoal = ?, cepPessoal = ?,
         enderecoEmpresarial = ?, bairroEmpresarial = ?, cidadeUfEmpresarial = ?, cepEmpresarial = ?,
         sitesAtendidos = ?, observacao = ?, status = ?
     WHERE id = ?`
  ).run(
    nome.trim(),
    (cpf || "").trim(),
    (empresa || "").trim(),
    (cnpj || "").trim(),
    (especialidade || "").trim(),
    (telefone || "").trim(),
    (email || "").trim(),
    (telefoneEmpresarial || "").trim(),
    (emailEmpresarial || "").trim(),
    (enderecoPessoal || "").trim(),
    (bairroPessoal || "").trim(),
    (cidadeUfPessoal || "").trim(),
    (cepPessoal || "").trim(),
    (enderecoEmpresarial || "").trim(),
    (bairroEmpresarial || "").trim(),
    (cidadeUfEmpresarial || "").trim(),
    (cepEmpresarial || "").trim(),
    (sitesAtendidos || "").trim(),
    (observacao || "").trim(),
    status || "Ativo",
    req.params.id
  );

  res.json({ ok: true });
});

app.delete("/api/prestadores/:id", (req, res) => {
  db.prepare("DELETE FROM prestadores WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});
app.get("/api/manutencoes", (req, res) => {
  res.json(
    db.prepare("SELECT * FROM manutencoes ORDER BY proximaData ASC, id DESC").all()
  );
});

app.post("/api/manutencoes", (req, res) => {
  const {
    ativoId,
    codigoPatrimonial,
    equipamentoNome,
    site,
    prestadorId,
    prestadorNome,
    periodicidadeMeses,
    ultimaData,
    proximaData,
    checklist,
    valorEstimado,
    observacao,
    status,
  } = req.body;

  if (!equipamentoNome || !equipamentoNome.trim()) {
    return res.status(400).json({ erro: "Informe ou selecione o equipamento." });
  }
  if (!proximaData || !proximaData.trim()) {
    return res.status(400).json({ erro: "Informe a próxima data prevista da manutenção." });
  }

  const info = db
    .prepare(
      `INSERT INTO manutencoes
        (ativoId, codigoPatrimonial, equipamentoNome, site, prestadorId, prestadorNome,
         periodicidadeMeses, ultimaData, proximaData, checklist, valorEstimado, observacao, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      ativoId || null,
      (codigoPatrimonial || "").trim(),
      equipamentoNome.trim(),
      (site || "").trim(),
      prestadorId || null,
      (prestadorNome || "").trim(),
      Number(periodicidadeMeses) || 3,
      (ultimaData || "").trim(),
      proximaData.trim(),
      (checklist || "").trim(),
      Number(valorEstimado) || 0,
      (observacao || "").trim(),
      status || "Agendada"
    );

  res.json({ id: info.lastInsertRowid });
});

app.put("/api/manutencoes/:id", (req, res) => {
  const {
    ativoId,
    codigoPatrimonial,
    equipamentoNome,
    site,
    prestadorId,
    prestadorNome,
    periodicidadeMeses,
    ultimaData,
    proximaData,
    checklist,
    valorEstimado,
    observacao,
    status,
  } = req.body;

  if (!equipamentoNome || !equipamentoNome.trim()) {
    return res.status(400).json({ erro: "Informe ou selecione o equipamento." });
  }
  if (!proximaData || !proximaData.trim()) {
    return res.status(400).json({ erro: "Informe a próxima data prevista da manutenção." });
  }

  db.prepare(
    `UPDATE manutencoes
     SET ativoId = ?, codigoPatrimonial = ?, equipamentoNome = ?, site = ?,
         prestadorId = ?, prestadorNome = ?, periodicidadeMeses = ?,
         ultimaData = ?, proximaData = ?, checklist = ?, valorEstimado = ?,
         observacao = ?, status = ?
     WHERE id = ?`
  ).run(
    ativoId || null,
    (codigoPatrimonial || "").trim(),
    equipamentoNome.trim(),
    (site || "").trim(),
    prestadorId || null,
    (prestadorNome || "").trim(),
    Number(periodicidadeMeses) || 3,
    (ultimaData || "").trim(),
    proximaData.trim(),
    (checklist || "").trim(),
    Number(valorEstimado) || 0,
    (observacao || "").trim(),
    status || "Agendada",
    req.params.id
  );

  res.json({ ok: true });
});

app.delete("/api/manutencoes/:id", (req, res) => {
  db.prepare("DELETE FROM manutencoes WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

const pastaDistFrontend = path.join(__dirname, "..", "frontend", "dist");
if (fs.existsSync(pastaDistFrontend)) {
  app.use(express.static(pastaDistFrontend));
  app.get(/.*/, (req, res) => {
    res.sendFile(path.join(pastaDistFrontend, "index.html"));
  });
}

const PORT = 3001;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Servidor e Banco SQLite rodando na porta ${PORT}`);
});
