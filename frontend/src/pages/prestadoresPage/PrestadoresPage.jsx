import { useState, useEffect } from "react";

function PrestadoresPage({ apiUrl, usuarioLogado }) {
  const somenteLeitura = usuarioLogado?.perfil === "Visualizador";

  const [prestadores, setPrestadores] = useState([]);
  const [selecionadoId, setSelecionadoId] = useState(null);
  const [nome, setNome] = useState("");
  const [empresa, setEmpresa] = useState("");
  const [cnpj, setCnpj] = useState("");
  const [especialidade, setEspecialidade] = useState("Ar-condicionado / Climatização");
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");
  const [enderecoPessoal, setEnderecoPessoal] = useState("");
  const [enderecoEmpresarial, setEnderecoEmpresarial] = useState("");
  const [sitesAtendidos, setSitesAtendidos] = useState("");
  const [observacao, setObservacao] = useState("");
  const [status, setStatus] = useState("Ativo");
  const [busca, setBusca] = useState("");
  const [mensagem, setMensagem] = useState("");

  async function carregarPrestadores() {
    try {
      const resp = await fetch(`${apiUrl}/prestadores`);
      if (resp.ok) setPrestadores(await resp.json());
    } catch (err) {
      console.error("Erro ao carregar prestadores:", err);
    }
  }

  useEffect(() => {
    carregarPrestadores();
  }, []);

  function limparFormulario() {
    setSelecionadoId(null);
    setNome("");
    setEmpresa("");
    setCnpj("");
    setEspecialidade("Ar-condicionado / Climatização");
    setTelefone("");
    setEmail("");
    setEnderecoPessoal("");
    setEnderecoEmpresarial("");
    setSitesAtendidos("");
    setObservacao("");
    setStatus("Ativo");
  }

  function handleSelecionar(item) {
    setSelecionadoId(item.id);
    setNome(item.nome || "");
    setEmpresa(item.empresa || "");
    setCnpj(item.cnpj || "");
    setEspecialidade(item.especialidade || "");
    setTelefone(item.telefone || "");
    setEmail(item.email || "");
    setEnderecoPessoal(item.enderecoPessoal || "");
    setEnderecoEmpresarial(item.enderecoEmpresarial || "");
    setSitesAtendidos(item.sitesAtendidos || "");
    setObservacao(item.observacao || "");
    setStatus(item.status || "Ativo");
    setMensagem("");
  }

  async function handleAdicionar() {
    if (somenteLeitura) return;
    if (!nome.trim()) {
      alert("Informe o nome do técnico ou prestador.");
      return;
    }
    const resp = await fetch(`${apiUrl}/prestadores`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nome,
        empresa,
        cnpj,
        especialidade,
        telefone,
        email,
        enderecoPessoal,
        enderecoEmpresarial,
        sitesAtendidos,
        observacao,
        status,
      }),
    });
    const dados = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      alert(dados.erro || "Erro ao cadastrar prestador.");
      return;
    }
    await carregarPrestadores();
    limparFormulario();
    setMensagem("Prestador cadastrado com sucesso!");
  }

  async function handleEditar() {
    if (somenteLeitura || !selecionadoId) return;
    if (!nome.trim()) {
      alert("Informe o nome do técnico ou prestador.");
      return;
    }
    const resp = await fetch(`${apiUrl}/prestadores/${selecionadoId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nome,
        empresa,
        cnpj,
        especialidade,
        telefone,
        email,
        enderecoPessoal,
        enderecoEmpresarial,
        sitesAtendidos,
        observacao,
        status,
      }),
    });
    const dados = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      alert(dados.erro || "Erro ao atualizar prestador.");
      return;
    }
    await carregarPrestadores();
    limparFormulario();
    setMensagem("Prestador atualizado com sucesso!");
  }

  async function handleAlternarStatus() {
    if (somenteLeitura || !selecionadoId) return;
    const novoStatus = status === "Ativo" ? "Inativo" : "Ativo";
    const resp = await fetch(`${apiUrl}/prestadores/${selecionadoId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nome,
        empresa,
        cnpj,
        especialidade,
        telefone,
        email,
        enderecoPessoal,
        enderecoEmpresarial,
        sitesAtendidos,
        observacao,
        status: novoStatus,
      }),
    });
    if (!resp.ok) {
      alert("Erro ao alterar status.");
      return;
    }
    await carregarPrestadores();
    limparFormulario();
    setMensagem(`Status alterado para ${novoStatus}.`);
  }

  async function handleExcluir() {
    if (somenteLeitura || !selecionadoId) return;
    if (!window.confirm("Deseja realmente excluir este técnico/prestador?")) return;
    const resp = await fetch(`${apiUrl}/prestadores/${selecionadoId}`, {
      method: "DELETE",
    });
    if (!resp.ok) {
      alert("Erro ao excluir prestador.");
      return;
    }
    await carregarPrestadores();
    limparFormulario();
    setMensagem("Prestador excluído com sucesso!");
  }

  const termo = busca.trim().toLowerCase();
  const listaFiltrada = prestadores.filter((p) => {
    if (!termo) return true;
    return [p.nome, p.empresa, p.cnpj, p.especialidade, p.telefone, p.email, p.sitesAtendidos]
      .some((campo) => String(campo || "").toLowerCase().includes(termo));
  });
  return (
    <div style={{ padding: "16px" }}>
      <h2>Catálogo de Técnicos e Prestadores</h2>

      {mensagem && (
        <div style={{ marginBottom: "10px", padding: "8px", backgroundColor: "#e6f4ea", color: "#137333", borderRadius: "4px" }}>
          {mensagem}
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: "8px", maxWidth: "520px" }}>
        <input
          type="text"
          placeholder="Nome do técnico / contato *"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          disabled={somenteLeitura}
        />

        <div style={{ display: "flex", gap: "8px" }}>
          <input
            type="text"
            placeholder="Empresa / Razão Social"
            value={empresa}
            onChange={(e) => setEmpresa(e.target.value)}
            disabled={somenteLeitura}
            style={{ flex: 2 }}
          />
          <input
            type="text"
            placeholder="CNPJ"
            value={cnpj}
            onChange={(e) => setCnpj(e.target.value)}
            disabled={somenteLeitura}
            style={{ flex: 1 }}
          />
        </div>

        <input
          type="text"
          placeholder="Especialidade (ex: Ar-condicionado / Climatização)"
          value={especialidade}
          onChange={(e) => setEspecialidade(e.target.value)}
          disabled={somenteLeitura}
        />

        <div style={{ display: "flex", gap: "8px" }}>
          <input
            type="text"
            placeholder="Telefone / WhatsApp"
            value={telefone}
            onChange={(e) => setTelefone(e.target.value)}
            disabled={somenteLeitura}
            style={{ flex: 1 }}
          />
          <input
            type="email"
            placeholder="E-mail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={somenteLeitura}
            style={{ flex: 1 }}
          />
        </div>

        <input
          type="text"
          placeholder="Endereço pessoal"
          value={enderecoPessoal}
          onChange={(e) => setEnderecoPessoal(e.target.value)}
          disabled={somenteLeitura}
        />

        <input
          type="text"
          placeholder="Endereço empresarial"
          value={enderecoEmpresarial}
          onChange={(e) => setEnderecoEmpresarial(e.target.value)}
          disabled={somenteLeitura}
        />

        <input
          type="text"
          placeholder="Sites / cidades atendidas (ex: Bauru, Araçatuba)"
          value={sitesAtendidos}
          onChange={(e) => setSitesAtendidos(e.target.value)}
          disabled={somenteLeitura}
        />

        <input
          type="text"
          placeholder="Observações"
          value={observacao}
          onChange={(e) => setObservacao(e.target.value)}
          disabled={somenteLeitura}
        />

        <select value={status} onChange={(e) => setStatus(e.target.value)} disabled={somenteLeitura}>
          <option value="Ativo">Ativo</option>
          <option value="Inativo">Inativo</option>
        </select>

        {!somenteLeitura && (
          <div style={{ display: "flex", gap: "5px", marginTop: "5px", flexWrap: "wrap" }}>
            <button onClick={handleAdicionar}>Adicionar</button>
            <button onClick={handleEditar} disabled={!selecionadoId}>Editar/Salvar</button>
            <button onClick={handleAlternarStatus} disabled={!selecionadoId}>Ativo/Inativo</button>
            <button onClick={handleExcluir} disabled={!selecionadoId}>Excluir</button>
          </div>
        )}
      </div>

      <div style={{ marginTop: "20px", maxWidth: "520px" }}>
        <input
          type="text"
          placeholder="Buscar por nome, empresa, CNPJ, telefone ou site..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          style={{ width: "100%", padding: "6px", boxSizing: "border-box" }}
        />
      </div>

      <h4 style={{ marginTop: "14px" }}>
        Cadastrados ({listaFiltrada.length})
      </h4>
      <ul>
        {listaFiltrada.map((item) => (
          <li
            key={item.id}
            onClick={() => handleSelecionar(item)}
            style={{
              cursor: "pointer",
              marginBottom: "8px",
              fontWeight: selecionadoId === item.id ? "bold" : "normal",
            }}
          >
            {item.nome}
            {item.empresa ? ` | ${item.empresa}` : ""}
            {item.cnpj ? ` | CNPJ: ${item.cnpj}` : ""}
            {item.telefone ? ` | Tel: ${item.telefone}` : ""}
            {item.email ? ` | ${item.email}` : ""}
            {item.sitesAtendidos ? ` | Sites: ${item.sitesAtendidos}` : ""}
            {" "}[{item.status}]
          </li>
        ))}
      </ul>
    </div>
  );
}

export default PrestadoresPage;
