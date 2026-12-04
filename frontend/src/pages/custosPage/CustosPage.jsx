import { useState } from "react";

function CustosPage({ areasCadastradas = [], contas = [], lancamentos = [], apiUrl, recarregarDados, usuarioLogado }) {

  const [dataLancamento, setDataLancamento] = useState("");
  const [descricao, setDescricao] = useState("");
  const [centroCusto, setCentroCusto] = useState("");
  const [conta, setConta] = useState("");
  const [valor, setValor] = useState("");
  const [status, setStatus] = useState("Pago");
  const [selecionadoId, setSelecionadoId] = useState(null);
  const [busca, setBusca] = useState("");
  const [limiteExibicao, setLimiteExibicao] = useState(10);
  const [erroValidacao, setErroValidacao] = useState("");

  function formatarData(dataISO) {
    if (!dataISO) return "";
    const [ano, mes, dia] = dataISO.split("-");
    return `${dia}-${mes}-${ano}`;
  }

  const areasDisponiveis = [...areasCadastradas]
    .filter((a) => a.status === "Ativo")
    .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));

  const contasDisponiveis = [...contas]
    .filter((c) => c.status === "Ativo" && c.classe === "Analítica")
    .sort((a, b) => a.descricao.localeCompare(b.descricao, "pt-BR"));

  function limparFormulario() {
    setSelecionadoId(null);
    setDataLancamento("");
    setDescricao("");
    setCentroCusto("");
    setConta("");
    setValor("");
    setStatus("Pago");
    setErroValidacao("");
  }

    function validarCampos() {
    const faltando = [];
    const contaValida = contasDisponiveis.some(
      (c) => `${c.codigo} - ${c.descricao}` === String(conta || "").trim()
    );

    if (!dataLancamento) faltando.push("Data");
    if (!descricao.trim()) faltando.push("Descrição");
    if (!centroCusto) faltando.push("Área / Centro de Custo");
    if (!contaValida) faltando.push("Conta");
    if (!valor) faltando.push("Valor");

    if (faltando.length > 0) {
      setErroValidacao(`Preencha os campos obrigatórios: ${faltando.join(", ")}.`);
      return false;
    }

    setErroValidacao("");
    return true;
  }


  async function handleAdicionar() {
    if (!validarCampos()) return;

    await fetch(`${apiUrl}/lancamentos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        data: dataLancamento,
        descricao: descricao.trim(),
        centroCusto,
        conta,
        valor: Number(valor),
        status,
      }),
    });
    await recarregarDados();
    limparFormulario();
  }

  function handleSelecionar(item) {
    setErroValidacao("");
    setSelecionadoId(item.id);
    setDataLancamento(item.data);
    setDescricao(item.descricao);
    setCentroCusto(item.centroCusto);
    setConta(item.conta);
    setValor(item.valor);
    setStatus(item.status);
  }

  async function handleEditar() {
    if (!selecionadoId) return;
    if (!validarCampos()) return;

    await fetch(`${apiUrl}/lancamentos/${selecionadoId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        data: dataLancamento,
        descricao: descricao.trim(),
        centroCusto,
        conta,
        valor: Number(valor),
        status,
      }),
    });
    await recarregarDados();
    limparFormulario();
  }

  async function handleAlternarStatus() {
    if (!selecionadoId) return;
    const itemAtual = lancamentos.find((item) => item.id === selecionadoId);
    if (!itemAtual) return;
    const novoStatus = itemAtual.status === "Pago" ? "Pendente" : "Pago";
    await fetch(`${apiUrl}/lancamentos/${selecionadoId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...itemAtual,
        status: novoStatus,
      }),
    });
    await recarregarDados();
    limparFormulario();
  }

  async function handleExcluir() {
    if (!selecionadoId) return;
    await fetch(`${apiUrl}/lancamentos/${selecionadoId}`, {
      method: "DELETE",
    });
    await recarregarDados();
    limparFormulario();
  }

  const totalCustos = lancamentos.reduce((acc, item) => acc + Number(item.valor || 0), 0);

  const lancamentosOrdenados = [...lancamentos].sort((a, b) => b.id - a.id);

  const lancamentosFiltrados = lancamentosOrdenados.filter((item) => {
    const termo = busca.toLowerCase();
    return (
      item.descricao.toLowerCase().includes(termo) ||
      item.centroCusto.toLowerCase().includes(termo) ||
      item.conta.toLowerCase().includes(termo) ||
      item.data.includes(termo) ||
      formatarData(item.data).includes(termo) ||
      String(item.valor).includes(termo)
    );
  });

  const lancamentosVisiveis = lancamentosFiltrados.slice(0, limiteExibicao);

  return (
    <div>
      <h2>Lançamento de Custos</h2>

      {erroValidacao && (
        <div
          style={{
            backgroundColor: "#ffe6e6",
            color: "#b30000",
            border: "1px solid #ff9999",
            padding: "8px 12px",
            borderRadius: "4px",
            marginBottom: "10px",
            width: "336px",
            fontWeight: "bold",
            fontSize: "14px",
          }}
        >
          ⚠️ {erroValidacao}
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: "8px", width: "360px" }}>
        <input
          type="date"
          value={dataLancamento}
          onChange={(e) => setDataLancamento(e.target.value)}
        />
        <input
          type="text"
          placeholder="Descrição do gasto / Nota Fiscal *"
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
        />

        <select value={centroCusto} onChange={(e) => setCentroCusto(e.target.value)}>
          <option value="">Selecione a Área / Centro de Custo... *</option>
          {areasDisponiveis.map((area) => (
            <option key={area.id} value={`${area.codigo} - ${area.nome}`}>
              {area.nome} ({area.codigo})
            </option>
          ))}
        </select>

        <select value={conta} onChange={(e) => setConta(e.target.value)}>
          <option value="">Selecione a Conta... *</option>
          {contasDisponiveis.map((c) => (
            <option key={c.id} value={`${c.codigo} - ${c.descricao}`}>
              {c.descricao} ({c.codigo})
            </option>
          ))}
        </select>

        <input
          type="number"
          step="0.01"
          placeholder="Valor (R$) *"
          value={valor}
          onChange={(e) => setValor(e.target.value)}
        />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="Pago">Pago</option>
          <option value="Pendente">Pendente</option>
        </select>

        <div style={{ display: "flex", gap: "5px", marginTop: "5px" }}>
          <button onClick={handleAdicionar}>Adicionar</button>
          <button onClick={handleEditar} disabled={!selecionadoId}>Editar/Salvar</button>
          <button onClick={handleAlternarStatus} disabled={!selecionadoId}>Pago/Pendente</button>
          {usuarioLogado?.perfil === "Administrador" && (
            <button onClick={handleExcluir} disabled={!selecionadoId}>Excluir</button>
          )}
        </div>
      </div>

      <h4 style={{ marginTop: "20px" }}>
        Custos Lançados (Exibindo {lancamentosVisiveis.length} de {lancamentosFiltrados.length} | Total Geral: {totalCustos.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })})
      </h4>

      <input
        type="text"
        placeholder="Pesquisar lançamento (descrição, área, conta, data ou valor)..."
        value={busca}
        onChange={(e) => {
          setBusca(e.target.value);
          setLimiteExibicao(10);
        }}
        style={{ width: "360px", marginBottom: "10px", padding: "6px" }}
      />
      <ul>
        {lancamentosVisiveis.map((item) => (
          <li
            key={item.id}
            onClick={() => handleSelecionar(item)}
            style={{
              cursor: "pointer",
              fontWeight: selecionadoId === item.id ? "bold" : "normal",
            }}
          >
            {formatarData(item.data)} | {item.descricao} | CC: {item.centroCusto} | Conta: {item.conta} | {Number(item.valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })} [{item.status}]
          </li>
        ))}
      </ul>

      {lancamentosVisiveis.length < lancamentosFiltrados.length && (
        <button
          onClick={() => setLimiteExibicao((prev) => prev + 10)}
          style={{ marginTop: "10px", padding: "6px 12px", cursor: "pointer" }}
        >
          Carregar mais 10 ({lancamentosFiltrados.length - lancamentosVisiveis.length} restantes)
        </button>
      )}
    </div>
  );
}

export default CustosPage;
