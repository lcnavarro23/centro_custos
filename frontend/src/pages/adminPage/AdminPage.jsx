import { useState, useEffect } from "react";

function AdminPage({ apiUrl }) {
  const [usuarios, setUsuarios] = useState([]);
  const [areasRetransmissao, setAreasRetransmissao] = useState([]);
  const [nome, setNome] = useState("");
  const [usuario, setUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [perfil, setPerfil] = useState("Operador");
  const [status, setStatus] = useState("Ativo");
  const [sitesPermitidos, setSitesPermitidos] = useState([]);
  const [selecionadoId, setSelecionadoId] = useState(null);
  const [mensagem, setMensagem] = useState("");

  async function carregarDados() {
    const [respUsers, respAreas] = await Promise.all([
      fetch(`${apiUrl}/usuarios`),
      fetch(`${apiUrl}/areas`),
    ]);
    if (respUsers.ok) setUsuarios(await respUsers.json());
    if (respAreas.ok) {
      const todas = await respAreas.json();
      const areaRet = todas.find((a) => a.nome.toLowerCase() === "retransmissão");
      const codRet = areaRet ? areaRet.codigo : "01.01.03.06";
      const filtradas = todas
        .filter(
          (a) =>
            a.status === "Ativo" &&
            (a.codigo.startsWith(`${codRet}.`) || a.superior?.toLowerCase() === "retransmissão")
        )
        .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
      setAreasRetransmissao(filtradas);
    }
  }

  useEffect(() => {
    carregarDados();
  }, []);

  function alternarSite(codigo) {
    setSitesPermitidos((prev) =>
      prev.includes(codigo) ? prev.filter((c) => c !== codigo) : [...prev, codigo]
    );
  }

  function limparFormulario() {
    setSelecionadoId(null);
    setNome("");
    setUsuario("");
    setSenha("");
    setPerfil("Operador");
    setStatus("Ativo");
    setSitesPermitidos([]);
  }

  async function handleAdicionar() {
    setMensagem("");
    if (!nome.trim() || !usuario.trim() || !senha.trim()) {
      setMensagem("Preencha Nome, Usuário e Senha.");
      return;
    }
    const resp = await fetch(`${apiUrl}/usuarios`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nome: nome.trim(),
        usuario: usuario.trim(),
        senha: senha.trim(),
        perfil,
        status,
        sitesPermitidos: perfil === "Técnico" ? sitesPermitidos : [],
      }),
    });
    const dados = await resp.json();
    if (!resp.ok) {
      setMensagem(dados.erro || "Erro ao cadastrar.");
      return;
    }
    await carregarDados();
    limparFormulario();
  }

  function handleSelecionar(u) {
    setSelecionadoId(u.id);
    setNome(u.nome);
    setUsuario(u.usuario);
    setSenha("");
    setPerfil(u.perfil);
    setStatus(u.status);
    setSitesPermitidos(u.sitesPermitidos || []);
    setMensagem("");
  }

  async function handleEditar() {
    if (!selecionadoId || !nome.trim() || !usuario.trim()) return;
    await fetch(`${apiUrl}/usuarios/${selecionadoId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nome: nome.trim(),
        usuario: usuario.trim(),
        senha: senha.trim(),
        perfil,
        status,
        sitesPermitidos: perfil === "Técnico" ? sitesPermitidos : [],
      }),
    });
    await carregarDados();
    limparFormulario();
  }

  async function handleExcluir() {
    if (!selecionadoId) return;
    if (selecionadoId === 1) {
      setMensagem("Não é possível excluir o Administrador principal.");
      return;
    }
    await fetch(`${apiUrl}/usuarios/${selecionadoId}`, {
      method: "DELETE",
    });
    await carregarDados();
    limparFormulario();
  }

  async function handleFazerBackup() {
    setMensagem("");
    try {
      const resp = await fetch(`${apiUrl}/backup`, { method: "POST" });
      const dados = await resp.json();
      alert(dados.mensagem || "Backup realizado com sucesso!");
    } catch (err) {
      alert("Erro ao realizar backup.");
    }
  }

  return (
    <div>
      <h2>Administração de Usuários</h2>

      <div style={{ marginBottom: "20px", padding: "12px", backgroundColor: "#f8f9fa", border: "1px solid #ddd", borderRadius: "6px", width: "360px" }}>
        <div style={{ fontSize: "13px", fontWeight: "bold", marginBottom: "6px", color: "#333" }}>
          Segurança do Banco de Dados
        </div>
        <button
          onClick={handleFazerBackup}
          style={{
            padding: "8px 14px",
            backgroundColor: "#198754",
            color: "#fff",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
            fontWeight: "bold",
          }}
        >
          Fazer Backup Agora
        </button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "8px", width: "360px" }}>
        <input
          type="text"
          placeholder="Nome Completo (ex: Luis Silva)"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
        />
        <input
          type="text"
          placeholder="Login / Usuário (ex: luis)"
          value={usuario}
          onChange={(e) => setUsuario(e.target.value)}
        />
        <input
          type="password"
          placeholder={selecionadoId ? "Nova senha (deixe vazio para manter)" : "Senha"}
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
        />
        <select value={perfil} onChange={(e) => setPerfil(e.target.value)}>
          <option value="Visualizador">Visualizador (Somente Consulta)</option>
          <option value="Técnico">Técnico (Apenas Ativo Imobilizado - Celular)</option>
          <option value="Operador">Operador (Lança e Consulta)</option>
          <option value="Administrador">Administrador (Acesso Total)</option>
        </select>

        {perfil === "Técnico" && (
          <div
            style={{
              border: "1px solid #ccc",
              borderRadius: "6px",
              padding: "10px",
              backgroundColor: "#f8f9fa",
              maxHeight: "200px",
              overflowY: "auto",
            }}
          >
            <div style={{ fontSize: "12px", fontWeight: "bold", marginBottom: "6px", color: "#0056b3" }}>
              Sites Permitidos para este Técnico ({sitesPermitidos.length}):
            </div>
            {areasRetransmissao.length === 0 ? (
              <div style={{ fontSize: "12px", color: "#777" }}>Nenhum site cadastrado em Retransmissão.</div>
            ) : (
              areasRetransmissao.map((area) => (
                <label
                  key={area.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    fontSize: "13px",
                    marginBottom: "4px",
                    cursor: "pointer",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={sitesPermitidos.includes(area.codigo)}
                    onChange={() => alternarSite(area.codigo)}
                  />
                  {area.nome} ({area.codigo})
                </label>
              ))
            )}
          </div>
        )}

        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="Ativo">Ativo</option>
          <option value="Inativo">Inativo</option>
        </select>

        {mensagem && <div style={{ color: "#d93025", fontSize: "13px" }}>{mensagem}</div>}

        <div style={{ display: "flex", gap: "5px", marginTop: "5px" }}>
          <button onClick={handleAdicionar}>Adicionar</button>
          <button onClick={handleEditar} disabled={!selecionadoId}>Editar/Salvar</button>
          <button onClick={handleExcluir} disabled={!selecionadoId}>Excluir</button>
          {selecionadoId && <button onClick={limparFormulario}>Cancelar</button>}
        </div>
      </div>

      <h4 style={{ marginTop: "20px" }}>Usuários Cadastrados</h4>
      <ul>
         {[...usuarios]
          .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"))
          .map((u) => (

          <li
            key={u.id}
            onClick={() => handleSelecionar(u)}
            style={{
              cursor: "pointer",
              fontWeight: selecionadoId === u.id ? "bold" : "normal",
              marginBottom: "4px",
           }}
          >
            {u.nome} | Login: <strong>{u.usuario}</strong> | Perfil: {u.perfil}
            {u.perfil === "Técnico" && ` (${(u.sitesPermitidos || []).length} site(s))`} [{u.status}]
          </li>
        ))}
      </ul>
    </div>
  );
}

export default AdminPage;
