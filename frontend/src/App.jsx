import { useState, useEffect } from "react";
import DashboardPage from "./pages/dashboardPage/DashboardPage";
import CadastroPage from "./pages/cadastroPage/CadastroPage";
import CustosPage from "./pages/custosPage/CustosPage";
import RelatoriosPage from "./pages/relatoriosPage/RelatoriosPage";

function App() {
  const [moduloAtivo, setModuloAtivo] = useState("dashboard");
  const [areasCadastradas, setAreasCadastradas] = useState([]);
  const [contas, setContas] = useState([]);
  const [lancamentos, setLancamentos] = useState([]);

  const API_URL = `http://${window.location.hostname}:3001/api`;

  async function carregarDados() {
    try {
      const [resAreas, resContas, resLanc] = await Promise.all([
        fetch(`${API_URL}/areas`),
        fetch(`${API_URL}/contas`),
        fetch(`${API_URL}/lancamentos`),
      ]);
      setAreasCadastradas(await resAreas.json());
      setContas(await resContas.json());
      setLancamentos(await resLanc.json());
    } catch (erro) {
      console.error("Erro ao conectar com o banco SQLite:", erro);
    }
  }

  useEffect(() => {
    carregarDados();
  }, []);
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
          Lançamentos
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

        {moduloAtivo === "dashboard" && (
          <DashboardPage
            areasCadastradas={areasCadastradas}
            contas={contas}
            lancamentos={lancamentos}
          />
        )}

        {moduloAtivo === "cadastros" && (
          <CadastroPage
            areasCadastradas={areasCadastradas}
            setAreasCadastradas={setAreasCadastradas}
            contas={contas}
            setContas={setContas}
            apiUrl={API_URL}
            recarregarDados={carregarDados}
          />
        )}
        {moduloAtivo === "orcamento" && <p>Módulo de Orçamento em construção...</p>}
        {moduloAtivo === "custos" && (
          <CustosPage
            areasCadastradas={areasCadastradas}
            contas={contas}
            lancamentos={lancamentos}
            setLancamentos={setLancamentos}
            apiUrl={API_URL}
            recarregarDados={carregarDados}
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
