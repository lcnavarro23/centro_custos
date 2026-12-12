import { useState, useEffect } from "react";

function AdminPage({ apiUrl }) {
  const [usuarios, setUsuarios] = useState([]);
  const [nome, setNome] = useState("");
  const [usuario, setUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [perfil, setPerfil] = useState("Operador");
  const [status, setStatus] = useState("Ativo");
  const [selecionadoId, setSelecionadoId] = useState(null);
  const [mensagem, setMensagem] = useState("");

  async function carregarUsuarios() {
    const resp = await fetch(`${apiUrl}/usuarios`);
    setUsuarios(await resp.json());
  }

  useEffect(() => {
    carregarUsuarios();
  }, []);

  function limparFormulario() {
    setSelecionadoId(null);
    setNome("");
    setUsuario("");
    setSenha("");
    setPerfil("Operador");
    setStatus("Ativo");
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
      }),
    });
    const dados = await resp.json();
    if (!resp.ok) {
      setMensagem(dados.erro || "Erro ao cadastrar.");
      return;
    }
    await carregarUsuarios();
    limparFormulario();
  }

  function handleSelecionar(u) {
    setSelecionadoId(u.id);
    setNome(u.nome);
    setUsuario(u.usuario);
    setSenha("");
    setPerfil(u.perfil);
    setStatus(u.status);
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
      }),
    });
    await carregarUsuarios();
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
    await carregarUsuarios();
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
        {usuarios.map((u) => (
          <li
            key={u.id}
            onClick={() => handleSelecionar(u)}
            style={{
              cursor: "pointer",
              fontWeight: selecionadoId === u.id ? "bold" : "normal",
              marginBottom: "4px",
            }}
          >
            {u.nome} | Login: <strong>{u.usuario}</strong> | Perfil: {u.perfil} [{u.status}]
          </li>
        ))}
      </ul>
    </div>
  );
}

export default AdminPage;
