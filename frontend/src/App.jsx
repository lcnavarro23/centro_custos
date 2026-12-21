import { useState, useEffect } from "react";
import DashboardPage from "./pages/dashboardPage/DashboardPage";
import CadastroPage from "./pages/cadastroPage/CadastroPage";
import CustosPage from "./pages/custosPage/CustosPage";
import RelatoriosPage from "./pages/relatoriosPage/RelatoriosPage";
import GraficosPage from "./pages/graficosPage/GraficosPage";
import AtivoPage from "./pages/ativoPage/AtivoPage";
import LoginPage from "./pages/loginPage/LoginPage";
import AdminPage from "./pages/adminPage/AdminPage";
import ManutencaoPage from "./pages/manutencaoPage/ManutencaoPage";

function App() {
  const [usuarioLogado, setUsuarioLogado] = useState(() => {
    const salvo = sessionStorage.getItem("usuario_idtv");
    return salvo ? JSON.parse(salvo) : null;
  });

  const [moduloAtivo, setModuloAtivo] = useState("dashboard");
  const [areasCadastradas, setAreasCadastradas] = useState([]);
  const [contas, setContas] = useState([]);
  const [lancamentos, setLancamentos] = useState([]);
  const [mostrandoTrocaSenha, setMostrandoTrocaSenha] = useState(false);
  const [senhaAtual, setSenhaAtual] = useState("");
  const [novaSenha, setNovaSenha] = useState("");

  // Se acessar por domínio externo (túnel 4G/5G), usa o próprio domínio; localmente usa porta 3001
  const API_URL =
    window.location.hostname === "localhost" || window.location.hostname.startsWith("192.168.") || window.location.hostname.startsWith("10.")
      ? `http://${window.location.hostname}:3001/api`
      : `${window.location.origin}/api`;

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
    if (usuarioLogado) {
      carregarDados();
      if (usuarioLogado.perfil === "Técnico") {
        setModuloAtivo("ativos");
      }
    }
  }, [usuarioLogado]);

  function handleLoginSuccess(dadosUsuario) {
    sessionStorage.setItem("usuario_idtv", JSON.stringify(dadosUsuario));
    setUsuarioLogado(dadosUsuario);
    setModuloAtivo(dadosUsuario.perfil === "Técnico" ? "ativos" : "dashboard");
  }

  function handleLogout() {
    sessionStorage.removeItem("usuario_idtv");
    setUsuarioLogado(null);
  }

  async function handleAlterarSenha(e) {
    e.preventDefault();
    if (!senhaAtual || !novaSenha.trim()) return;

    const resp = await fetch(`${API_URL}/usuarios/${usuarioLogado.id}/senha`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ senhaAtual, novaSenha: novaSenha.trim() }),
    });
    const dados = await resp.json();
    if (!resp.ok) {
      alert(dados.erro || "Erro ao alterar senha.");
    } else {
      alert("Senha alterada com sucesso!");
      setSenhaAtual("");
      setNovaSenha("");
      setMostrandoTrocaSenha(false);
    }
  }

  if (!usuarioLogado) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} apiUrl={API_URL} />;
  }

  // Modo exclusivo para Técnico de Campo (otimizado para tela de celular)
  if (usuarioLogado.perfil === "Técnico") {
    return (
      <div style={{ fontFamily: "sans-serif", padding: "12px", backgroundColor: "#f4f6f8", minHeight: "100vh" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            backgroundColor: "#0056b3",
            color: "#fff",
            padding: "12px 14px",
            borderRadius: "8px",
            marginBottom: "14px",
          }}
        >
          <div>
            <div style={{ fontWeight: "bold", fontSize: "16px" }}>Gestão IDTV — Campo</div>
            <div style={{ fontSize: "12px", opacity: 0.9 }}>Técnico: {usuarioLogado.nome}</div>
          </div>
          <button
            onClick={handleLogout}
            style={{
              padding: "8px 12px",
              backgroundColor: "#dc3545",
              color: "#fff",
              border: "none",
              borderRadius: "6px",
              fontWeight: "bold",
              cursor: "pointer",
            }}
          >
            Sair
          </button>
        </div>

        <AtivoPage
          areasCadastradas={areasCadastradas}
          apiUrl={API_URL}
          usuarioLogado={usuarioLogado}
        />
      </div>
    );
  }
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
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div>
          <h3 style={{ marginTop: 0, marginBottom: "20px", fontSize: "18px" }}>
            Gestão IDTV
          </h3>

          <button style={estiloBotaoMenu("dashboard")} onClick={() => setModuloAtivo("dashboard")}>
            Dashboard
          </button>

          <button style={estiloBotaoMenu("cadastros")} onClick={() => setModuloAtivo("cadastros")}>
            Cadastros
          </button>

          <button style={estiloBotaoMenu("orcamento")} onClick={() => setModuloAtivo("orcamento")}>
            Orçamento
          </button>

          <button style={estiloBotaoMenu("custos")} onClick={() => setModuloAtivo("custos")}>
            Lançamentos
          </button>

          <button style={estiloBotaoMenu("relatorios")} onClick={() => setModuloAtivo("relatorios")}>
            Relatórios
          </button>

          <button style={estiloBotaoMenu("graficos")} onClick={() => setModuloAtivo("graficos")}>
            Gráficos
          </button>

          <button style={estiloBotaoMenu("ativos")} onClick={() => setModuloAtivo("ativos")}>
            Ativo Imobilizado
          </button>
          <button style={estiloBotaoMenu("manutencao")} onClick={() => setModuloAtivo("manutencao")}>
            Manutenção Preventiva
          </button>

          {usuarioLogado.perfil === "Administrador" && (
            <button style={estiloBotaoMenu("administracao")} onClick={() => setModuloAtivo("administracao")}>
              Administração
            </button>
          )}
        </div>

        <div style={{ marginTop: "auto", paddingTop: "15px", borderTop: "1px solid #ddd" }}>
          <div style={{ fontSize: "13px", color: "#333", marginBottom: "4px" }}>
            <strong>{usuarioLogado.nome}</strong>
          </div>
          <div style={{ fontSize: "12px", color: "#666", marginBottom: "10px" }}>
            Perfil: {usuarioLogado.perfil}
          </div>

          {!mostrandoTrocaSenha ? (
            <button
              onClick={() => setMostrandoTrocaSenha(true)}
              style={{
                width: "100%",
                padding: "8px",
                marginBottom: "6px",
                backgroundColor: "#6c757d",
                color: "#fff",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              Alterar Senha
            </button>
          ) : (
            <form onSubmit={handleAlterarSenha} style={{ marginBottom: "10px", display: "flex", flexDirection: "column", gap: "5px" }}>
              <input
                type="password"
                placeholder="Senha atual"
                value={senhaAtual}
                onChange={(e) => setSenhaAtual(e.target.value)}
                style={{ padding: "6px", fontSize: "12px", borderRadius: "4px", border: "1px solid #ccc" }}
              />
              <input
                type="password"
                placeholder="Nova senha"
                value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
                style={{ padding: "6px", fontSize: "12px", borderRadius: "4px", border: "1px solid #ccc" }}
              />
              <div style={{ display: "flex", gap: "4px" }}>
                <button type="submit" style={{ flex: 1, padding: "6px", backgroundColor: "#28a745", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "12px" }}>
                  Salvar
                </button>
                <button type="button" onClick={() => setMostrandoTrocaSenha(false)} style={{ flex: 1, padding: "6px", backgroundColor: "#aaa", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "12px" }}>
                  Cancelar
                </button>
              </div>
            </form>
          )}

          <button
            onClick={handleLogout}
            style={{
              width: "100%",
              padding: "8px",
              backgroundColor: "#dc3545",
              color: "#fff",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
              fontWeight: "bold",
            }}
          >
            Sair
          </button>
        </div>
      </aside>

      <main style={{ marginLeft: "260px", padding: "20px", flex: 1 }}>
        <h1 style={{ marginTop: 0 }}>Sistema Gestão de Custos e Orçamento</h1>

        {moduloAtivo === "dashboard" && (
          <DashboardPage
            areasCadastradas={areasCadastradas}
            contas={contas}
            lancamentos={lancamentos}
            apiUrl={API_URL}
            onAbrirManutencao={() => setModuloAtivo("manutencao")}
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
            usuarioLogado={usuarioLogado}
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
            usuarioLogado={usuarioLogado}
          />
        )}
        {moduloAtivo === "relatorios" && (
          <RelatoriosPage
            areasCadastradas={areasCadastradas}
            contas={contas}
            lancamentos={lancamentos}
          />
        )}
        {moduloAtivo === "graficos" && (
          <GraficosPage
            areasCadastradas={areasCadastradas}
            contas={contas}
            lancamentos={lancamentos}
          />
        )}
        {moduloAtivo === "ativos" && (
          <AtivoPage
            areasCadastradas={areasCadastradas}
            apiUrl={API_URL}
            usuarioLogado={usuarioLogado}
          />
        )}
                {moduloAtivo === "manutencao" && (
            <ManutencaoPage
              apiUrl={API_URL}
              usuarioLogado={usuarioLogado}
            />
          )}

        {moduloAtivo === "administracao" && usuarioLogado.perfil === "Administrador" && (
          <AdminPage apiUrl={API_URL} />
        )}
      </main>
    </div>
  );
}

export default App;
