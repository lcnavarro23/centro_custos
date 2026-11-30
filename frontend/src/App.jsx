import { useState } from "react";
import DashboardPage from "./pages/dashboardPage/DashboardPage";
import CadastroPage from "./pages/cadastroPage/CadastroPage";
import CustosPage from "./pages/custosPage/CustosPage";
import RelatoriosPage from "./pages/relatoriosPage/RelatoriosPage";

function App() {
  const [moduloAtivo, setModuloAtivo] = useState("dashboard");

  const [areasCadastradas, setAreasCadastradas] = useState([
    { id: 1, codigo: "01", nome: "IDTV", superior: "", status: "Ativo" },
    { id: 2, codigo: "01.01", nome: "Direção Geral", superior: "IDTV", status: "Ativo" },
    { id: 3, codigo: "01.01.01", nome: "Administração", superior: "Direção Geral", status: "Ativo" },
    { id: 4, codigo: "01.01.01.01", nome: "Financeiro", superior: "Administração", status: "Ativo" },
    { id: 5, codigo: "01.01.01.02", nome: "Infraestrutura", superior: "Administração", status: "Ativo" },
    { id: 6, codigo: "01.01.01.03", nome: "RH", superior: "Administração", status: "Ativo" },
    { id: 7, codigo: "01.01.01.04", nome: "Suprimentos", superior: "Administração", status: "Ativo" },
    { id: 8, codigo: "01.01.02", nome: "Comercial", superior: "Direção Geral", status: "Ativo" },
    { id: 9, codigo: "01.01.02.01", nome: "Executivo de contas", superior: "Comercial", status: "Ativo" },
    { id: 10, codigo: "01.01.02.02", nome: "Projetos especiais", superior: "Comercial", status: "Ativo" },
    { id: 11, codigo: "01.01.02.03", nome: "Planejamento", superior: "Comercial", status: "Ativo" },
    { id: 12, codigo: "01.01.02.04", nome: "OPEC", superior: "Comercial", status: "Ativo" },
    { id: 13, codigo: "01.01.02.05", nome: "Mídias digitais", superior: "Comercial", status: "Ativo" },
    { id: 14, codigo: "01.01.03", nome: "Engenharia", superior: "Direção Geral", status: "Ativo" },
    { id: 15, codigo: "01.01.03.01", nome: "Estúdio", superior: "Engenharia", status: "Ativo" },
    { id: 16, codigo: "01.01.03.02", nome: "Externa", superior: "Engenharia", status: "Ativo" },
    { id: 17, codigo: "01.01.03.03", nome: "Jurídico", superior: "Engenharia", status: "Ativo" },
    { id: 18, codigo: "01.01.03.04", nome: "Manutenção", superior: "Engenharia", status: "Ativo" },
    { id: 19, codigo: "01.01.03.05", nome: "Projetos", superior: "Engenharia", status: "Ativo" },
    { id: 20, codigo: "01.01.03.06", nome: "Retransmissão", superior: "Engenharia", status: "Ativo" },
    { id: 21, codigo: "01.01.03.06.01", nome: "Equipe Técnica", superior: "Retransmissão", status: "Ativo" },
    { id: 32, codigo: "01.01.03.06.02", nome: "Angra dos Reis", superior: "Retransmissão", status: "Ativo" },
    { id: 33, codigo: "01.01.03.06.03", nome: "Araçatuba", superior: "Retransmissão", status: "Ativo" },
    { id: 34, codigo: "01.01.03.06.04", nome: "Bauru", superior: "Retransmissão", status: "Ativo" },
    { id: 35, codigo: "01.01.03.06.05", nome: "Bebedouro", superior: "Retransmissão", status: "Ativo" },
    { id: 36, codigo: "01.01.03.06.06", nome: "Caxias do Sul", superior: "Retransmissão", status: "Ativo" },
    { id: 37, codigo: "01.01.03.06.07", nome: "Pelotas", superior: "Retransmissão", status: "Ativo" },
    { id: 38, codigo: "01.01.03.06.08", nome: "Porto Alegre", superior: "Retransmissão", status: "Ativo" },
    { id: 39, codigo: "01.01.03.06.09", nome: "Santa Maria", superior: "Retransmissão", status: "Ativo" },
    { id: 22, codigo: "01.01.04", nome: "Jornalismo", superior: "Direção Geral", status: "Ativo" },
    { id: 23, codigo: "01.01.04.01", nome: "Apresentadores", superior: "Jornalismo", status: "Ativo" },
    { id: 24, codigo: "01.01.04.02", nome: "Edição", superior: "Jornalismo", status: "Ativo" },
    { id: 25, codigo: "01.01.04.03", nome: "Portal e Redes Sociais", superior: "Jornalismo", status: "Ativo" },
    { id: 40, codigo: "01.01.04.04", nome: "Produção de Jornalismo", superior: "Jornalismo", status: "Ativo" },
    { id: 41, codigo: "01.01.04.05", nome: "Reportagem", superior: "Jornalismo", status: "Ativo" },
    { id: 42, codigo: "01.01.05", nome: "Produção Geral", superior: "Direção Geral", status: "Ativo" },
    { id: 29, codigo: "01.01.05.01", nome: "Arte", superior: "Produção Geral", status: "Ativo" },
    { id: 30, codigo: "01.01.05.02", nome: "Operações", superior: "Produção Geral", status: "Ativo" },
    { id: 31, codigo: "01.01.05.03", nome: "Pós-produção", superior: "Produção Geral", status: "Ativo" },
  ]);

  const [contas, setContas] = useState([
    { id: 1, codigo: "01", descricao: "Pessoal", obs: "Grupo de despesas com folha", classe: "Sintética", superior: "", tipo: "Custo", status: "Ativo" },
    { id: 2, codigo: "01.01", descricao: "Salários", obs: "", classe: "Analítica", superior: "01", tipo: "Custo", status: "Ativo" },
    { id: 3, codigo: "01.02", descricao: "Encargos Sociais", obs: "INSS, FGTS, provisões", classe: "Analítica", superior: "01", tipo: "Custo", status: "Ativo" },
    { id: 4, codigo: "02", descricao: "Utilidades e Infraestrutura", obs: "Contas de consumo e estrutura", classe: "Sintética", superior: "", tipo: "Custo", status: "Ativo" },
    { id: 5, codigo: "02.01", descricao: "Energia Elétrica", obs: "", classe: "Analítica", superior: "02", tipo: "Custo", status: "Ativo" },
    { id: 6, codigo: "02.02", descricao: "Aluguéis e Locações", obs: "", classe: "Analítica", superior: "02", tipo: "Custo", status: "Ativo" },
    { id: 7, codigo: "02.03", descricao: "Internet", obs: "", classe: "Analítica", superior: "02", tipo: "Custo", status: "Ativo" },
    { id: 8, codigo: "02.04", descricao: "Telefonia", obs: "Fixa e móvel", classe: "Analítica", superior: "02", tipo: "Custo", status: "Ativo" },
    { id: 9, codigo: "03", descricao: "Manutenção e Operação", obs: "Conservação e equipamentos", classe: "Sintética", superior: "", tipo: "Custo", status: "Ativo" },
    { id: 10, codigo: "03.01", descricao: "Manutenção", obs: "", classe: "Analítica", superior: "03", tipo: "Custo", status: "Ativo" },
    { id: 11, codigo: "03.02", descricao: "Climatização", obs: "Ar-condicionado e refrigeração", classe: "Analítica", superior: "03", tipo: "Custo", status: "Ativo" },
  ]);

  const [lancamentos, setLancamentos] = useState([]);
  const estiloBotaoMenu = (nomeModulo) => ({
    display: "block",
    width: "100%",
    textAlign: "left",
    padding: "10px 12px",
    marginBottom: "6px",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    backgroundColor: moduloAtivo === nomeModulo ? "#0056b3" : "transparent",
    color: moduloAtivo === nomeModulo ? "#fff" : "#222",
    fontWeight: moduloAtivo === nomeModulo ? "bold" : "normal",
  });

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "sans-serif" }}>
      {/* Menu Principal Fixo à Esquerda */}
      <aside
        style={{
          width: "240px",
          backgroundColor: "#f4f6f8",
          borderRight: "1px solid #ddd",
          padding: "20px 15px",
          position: "fixed",
          top: 0,
          left: 0,
          bottom: 0,
          overflowY: "auto",
        }}
      >
        <h3 style={{ marginTop: 0, marginBottom: "20px", fontSize: "18px" }}>
          Gestão IDTV
        </h3>

        <button
          style={estiloBotaoMenu("dashboard")}
          onClick={() => setModuloAtivo("dashboard")}
        >
          Dashboard
        </button>

        <button
          style={estiloBotaoMenu("cadastros")}
          onClick={() => setModuloAtivo("cadastros")}
        >
          Cadastros
        </button>

        <button
          style={estiloBotaoMenu("orcamento")}
          onClick={() => setModuloAtivo("orcamento")}
        >
          Orçamento
        </button>

        <button
          style={estiloBotaoMenu("custos")}
          onClick={() => setModuloAtivo("custos")}
        >
          Custos
        </button>

        <button
          style={estiloBotaoMenu("relatorios")}
          onClick={() => setModuloAtivo("relatorios")}
        >
          Relatórios
        </button>

        <button
          style={estiloBotaoMenu("administracao")}
          onClick={() => setModuloAtivo("administracao")}
        >
          Administração
        </button>
      </aside>

      {/* Área Principal à Direita */}
      <main style={{ marginLeft: "260px", padding: "20px", flex: 1 }}>
        <h1 style={{ marginTop: 0 }}>Sistema Gestão de Custos e Orçamento</h1>

        {moduloAtivo === "dashboard" && <DashboardPage />}
        {moduloAtivo === "cadastros" && (
          <CadastroPage
            areasCadastradas={areasCadastradas}
            setAreasCadastradas={setAreasCadastradas}
            contas={contas}
            setContas={setContas}
          />
        )}
        {moduloAtivo === "orcamento" && <p>Módulo de Orçamento em construção...</p>}
        {moduloAtivo === "custos" && (
          <CustosPage
            areasCadastradas={areasCadastradas}
            contas={contas}
            lancamentos={lancamentos}
            setLancamentos={setLancamentos}
          />
        )}
        {moduloAtivo === "relatorios" && (
          <RelatoriosPage
            areasCadastradas={areasCadastradas}
            contas={contas}
            lancamentos={lancamentos}
          />
        )}
        {moduloAtivo === "administracao" && <p>Módulo de Administração em construção...</p>}
      </main>
    </div>
  );
}

export default App;
