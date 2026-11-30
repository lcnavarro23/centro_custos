import { useState } from "react";

function CustosPage({ areasCadastradas = [], contas = [], lancamentos = [], apiUrl, recarregarDados }) {
  const [dataLancamento, setDataLancamento] = useState("");
  const [descricao, setDescricao] = useState("");
  const [centroCusto, setCentroCusto] = useState("");
  const [conta, setConta] = useState("");
  const [valor, setValor] = useState("");
  const [status, setStatus] = useState("Pago");
  const [selecionadoId, setSelecionadoId] = useState(null);

  const areasDisponiveis = [...areasCadastradas]
    .filter((a) => a.status === "Ativo")
    .sort((a, b) => a.codigo.localeCompare(b.codigo, "pt-BR", { numeric: true }));

  const contasDisponiveis = [...contas]
    .filter((c) => c.status === "Ativo" && c.classe === "Analítica")
    .sort((a, b) => a.codigo.localeCompare(b.codigo, "pt-BR", { numeric: true }));

  function limparFormulario() {
    setSelecionadoId(null);
    setDataLancamento("");
    setDescricao("");
    setCentroCusto("");
    setConta("");
    setValor("");
    setStatus("Pago");
  }

  async function handleAdicionar() {
    if (!dataLancamento || !descricao.trim() || !centroCusto || !conta || !valor) return;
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
    setSelecionadoId(item.id);
    setDataLancamento(item.data);
    setDescricao(item.descricao);
    setCentroCusto(item.centroCusto);
    setConta(item.conta);
    setValor(item.valor);
    setStatus(item.status);
  }

  async function handleEditar() {
    if (!selecionadoId || !dataLancamento || !descricao.trim() || !centroCusto || !conta || !valor) return;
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

  return (
    <div>
      <h2>Lançamento de Custos</h2>

      <div style={{ display: "flex", flexDirection: "column", gap: "8px", width: "360px" }}>
        <input
          type="date"
          value={dataLancamento}
          onChange={(e) => setDataLancamento(e.target.value)}
        />
        <input
          type="text"
          placeholder="Descrição do gasto / Nota Fiscal"
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
        />

        <select value={centroCusto} onChange={(e) => setCentroCusto(e.target.value)}>
          <option value="">Selecione a Área / Centro de Custo...</option>
          {areasDisponiveis.map((area) => (
            <option key={area.id} value={`${area.codigo} - ${area.nome}`}>
              {area.codigo} - {area.nome}
            </option>
          ))}
        </select>

        <select value={conta} onChange={(e) => setConta(e.target.value)}>
          <option value="">Selecione a Conta...</option>
          {contasDisponiveis.map((c) => (
            <option key={c.id} value={`${c.codigo} - ${c.descricao}`}>
              {c.codigo} - {c.descricao}
            </option>
          ))}
        </select>

        <input
          type="number"
          step="0.01"
          placeholder="Valor (R$)"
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
          <button onClick={handleExcluir} disabled={!selecionadoId}>Excluir</button>
        </div>
      </div>

      <h4 style={{ marginTop: "20px" }}>
        Custos Lançados (Total: R$ {totalCustos.toFixed(2)})
      </h4>
      <ul>
        {lancamentos.map((item) => (
          <li
            key={item.id}
            onClick={() => handleSelecionar(item)}
            style={{
              cursor: "pointer",
              fontWeight: selecionadoId === item.id ? "bold" : "normal",
            }}
          >
            {item.data} | {item.descricao} | CC: {item.centroCusto} | Conta: {item.conta} | R$ {Number(item.valor).toFixed(2)} [{item.status}]
          </li>
        ))}
      </ul>
    </div>
  );
}

export default CustosPage;
