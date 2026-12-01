const Database = require("better-sqlite3");
const path = require("path");

const db = new Database(path.join(__dirname, "banco.db"));

const planoDeContasTV = [
  // 01 - Pessoal
  ["01", "Despesas com Pessoal", "Grupo principal de folha e encargos", "Sintética", "", "Custo", "Ativo"],
  ["01.01", "Salários", "Folha de pagamento CLT mensal por área", "Analítica", "01", "Custo", "Ativo"],
  ["01.02", "Encargos Sociais", "Guias de FGTS, INSS patronal e provisões", "Analítica", "01", "Custo", "Ativo"],
  ["01.03", "Benefícios", "VR, VA, VT, plano de saúde e odonto", "Analítica", "01", "Custo", "Ativo"],
  ["01.04", "Viagens e Diárias", "Passagens, hospedagem e alimentação externa", "Analítica", "01", "Custo", "Ativo"],

  // 02 - Infraestrutura e Transmissão
  ["02", "Infraestrutura e Transmissão", "Custos técnicos de operação e estações", "Sintética", "", "Custo", "Ativo"],
  ["02.01", "Energia Elétrica", "Contas de luz da sede e retransmissoras", "Analítica", "02", "Custo", "Ativo"],
  ["02.02", "Aluguéis de Sites", "Locação de espaço em torres e imóveis", "Analítica", "02", "Custo", "Ativo"],
  ["02.03", "Satélite e Fibra", "Segmento espacial, links e internet", "Analítica", "02", "Custo", "Ativo"],
  ["02.04", "Manutenção RF", "Transmissores, antenas, cabos, MUX/LNB", "Analítica", "02", "Custo", "Ativo"],
  ["02.05", "Manutenção Predial", "Ar-condicionado, geradores e nobreaks", "Analítica", "02", "Custo", "Ativo"],

  // 03 - Produção e Programação
  ["03", "Produção e Programação", "Custos ligados à geração de conteúdo", "Sintética", "", "Custo", "Ativo"],
  ["03.01", "Aquisição de Conteúdo", "Filmes, séries, direitos esportivos/jornalismo", "Analítica", "03", "Custo", "Ativo"],
  ["03.02", "Cenografia e Figurino", "Materiais de estúdio, iluminação e maquiagem", "Analítica", "03", "Custo", "Ativo"],
  ["03.03", "Equipamentos Estúdio", "Peças e manutenção de câmeras e ilhas", "Analítica", "03", "Custo", "Ativo"],

  // 04 - Serviços Terceirizados
  ["04", "Serviços Terceirizados", "Contratos de prestação de serviço (PJ)", "Sintética", "", "Custo", "Ativo"],
  ["04.01", "Projetos Técnicos", "Laudos estruturais, elétricos, Anatel/CREA", "Analítica", "04", "Custo", "Ativo"],
  ["04.02", "Manutenção de Campo", "Montagem de antenas e torres (PJ)", "Analítica", "04", "Custo", "Ativo"],
  ["04.03", "Contábil e Jurídico", "Honorários contábeis, advocacia e consultoria", "Analítica", "04", "Despesa", "Ativo"],
  ["04.04", "TI e Softwares", "Licenças, sistemas, servidores e suporte", "Analítica", "04", "Despesa", "Ativo"],

  // 05 - Administrativo e Frota
  ["05", "Administrativo e Frota", "Operação diária da sede e veículos", "Sintética", "", "Despesa", "Ativo"],
  ["05.01", "Frota e Combustível", "Abastecimento, pedágios e manutenção", "Analítica", "05", "Despesa", "Ativo"],
  ["05.02", "Seguros", "Seguro patrimonial, frota e torres", "Analítica", "05", "Despesa", "Ativo"],
  ["05.03", "Escritório e Limpeza", "Papelaria, copa, insumos e limpeza", "Analítica", "05", "Despesa", "Ativo"],
  ["05.04", "Telefonia", "Planos corporativos de celular e fixo", "Analítica", "05", "Despesa", "Ativo"],

  // 06 - Comercial e Marketing
  ["06", "Comercial e Marketing", "Vendas, divulgação e eventos", "Sintética", "", "Despesa", "Ativo"],
  ["06.01", "Comissões", "Comissões de executivos e agências", "Analítica", "06", "Despesa", "Ativo"],
  ["06.02", "Marketing e Eventos", "Divulgação, brindes e eventos institucionais", "Analítica", "06", "Despesa", "Ativo"],

  // 07 - Tributos e Financeiro
  ["07", "Tributos e Financeiro", "Obrigações legais, regulatórias e bancárias", "Sintética", "", "Despesa", "Ativo"],
  ["07.01", "Taxas Regulatórias", "Anatel, Fistel, TFF/TFI e ECAD", "Analítica", "07", "Despesa", "Ativo"],
  ["07.02", "Impostos Gerais", "PIS, COFINS, ISS, IRPJ/CSLL", "Analítica", "07", "Despesa", "Ativo"],
  ["07.03", "Tarifas Bancárias", "Boletos, manutenção de conta e IOF", "Analítica", "07", "Despesa", "Ativo"],
];

const executarImportacao = db.transaction(() => {
  db.prepare("DELETE FROM contas").run();
  db.prepare("DELETE FROM sqlite_sequence WHERE name = 'contas'").run();

  const insert = db.prepare(
    "INSERT INTO contas (codigo, descricao, obs, classe, superior, tipo, status) VALUES (?, ?, ?, ?, ?, ?, ?)"
  );

  for (const conta of planoDeContasTV) {
    insert.run(...conta);
  }
});

executarImportacao();
console.log("Sucesso! Plano de Contas enxuto (32 registros) implantado no banco.db!");
