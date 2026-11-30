const express = require("express");
const cors = require("cors");
const Database = require("better-sqlite3");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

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
`);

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
  const { codigo, nome, superior, status } = req.body;
  const info = db.prepare("INSERT INTO areas (codigo, nome, superior, status) VALUES (?, ?, ?, ?)").run(codigo, nome, superior || "", status);
  res.json({ id: info.lastInsertRowid, codigo, nome, superior: superior || "", status });
});

app.put("/api/areas/:id", (req, res) => {
  const { codigo, nome, superior, status } = req.body;
  db.prepare("UPDATE areas SET codigo = ?, nome = ?, superior = ?, status = ? WHERE id = ?").run(codigo, nome, superior || "", status, req.params.id);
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
  const { data, descricao, centroCusto, conta, valor, status } = req.body;
  const info = db.prepare("INSERT INTO lancamentos (data, descricao, centroCusto, conta, valor, status) VALUES (?, ?, ?, ?, ?, ?)").run(data, descricao, centroCusto, conta, valor, status);
  res.json({ id: info.lastInsertRowid, data, descricao, centroCusto, conta, valor, status });
});

app.put("/api/lancamentos/:id", (req, res) => {
  const { data, descricao, centroCusto, conta, valor, status } = req.body;
  db.prepare("UPDATE lancamentos SET data = ?, descricao = ?, centroCusto = ?, conta = ?, valor = ?, status = ? WHERE id = ?").run(data, descricao, centroCusto, conta, valor, status, req.params.id);
  res.json({ ok: true });
});

app.delete("/api/lancamentos/:id", (req, res) => {
  db.prepare("DELETE FROM lancamentos WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

const PORT = 3001;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Servidor e Banco SQLite rodando na porta ${PORT}`);
});
