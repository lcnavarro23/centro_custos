import { useState } from "react";

function CustosPage({ areasCadastradas = [], contas = [] }) {
  const [dataLancamento, setDataLancamento] = useState("");
  const [descricao, setDescricao] = useState("");
  const [centroCusto, setCentroCusto] = useState("");
  const [conta, setConta] = useState("");
  const [valor, setValor] = useState("");
  const [status, setStatus] = useState("Pago");
  const [lancamentos, setLancamentos] = useState([]);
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

  function handleAdicionar() {
    if (!dataLancamento || !descricao.trim() || !centroCusto || !conta || !valor) return;
    setLancamentos([
      ...lancamentos,
      {
        id: Date.now(),
        data: dataLancamento,
        descricao: descricao.trim(),
        centroCusto,
        conta,
        valor: Number(valor),
        status,
      },
    ]);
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

  function handleEditar() {
    if (!selecionadoId || !dataLancamento || !descricao.trim() || !centroCusto || !conta || !valor) return;
    setLancamentos(
      lancamentos.map((item) =>
        item.id === selecionadoId
          ? {
              ...item,
              data: dataLancamento,
              descricao: descricao.trim(),
              centroCusto,
              conta,
              valor: Number(valor),
              status,
            }
          : item
      )
    );
    limparFormulario();
  }

  function handleAlternarStatus() {
    if (!selecionadoId) return;
    setLancamentos(
      lancamentos.map((item) =>
        item.id === selecionadoId
          ? { ...item, status: item.status === "Pago" ? "Pendente" : "Pago" }
          : item
      )
    );
    limparFormulario();
  }

  function handleExcluir() {
    if (!selecionadoId) return;
    setLancamentos(lancamentos.filter((item) => item.id !== selecionadoId));
    limparFormulario();
  }

  const totalCustos = lancamentos.reduce((acc, item) => acc + item.valor, 0);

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
            {item.data} | {item.descricao} | CC: {item.centroCusto} | Conta: {item.conta} | R$ {item.valor.toFixed(2)} [{item.status}]
          </li>
        ))}
      </ul>
    </div>
  );
}

export default CustosPage;
