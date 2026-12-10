import { useState } from "react";

function CustosPage({ areasCadastradas = [], contas = [], lancamentos = [], apiUrl, recarregarDados, usuarioLogado }) {
  const somenteLeitura = usuarioLogado?.perfil === "Visualizador";

  const [dataLancamento, setDataLancamento] = useState("");
  const [descricao, setDescricao] = useState("");
  const [centroCusto, setCentroCusto] = useState("");
  const [conta, setConta] = useState("");
  const [valor, setValor] = useState("");
  const [kwh, setKwh] = useState("");
  const [status, setStatus] = useState("Pago");
  const [selecionadoId, setSelecionadoId] = useState(null);
  const [filtroArea, setFiltroArea] = useState("");
  const [filtroConta, setFiltroConta] = useState("");
  const [limiteExibicao, setLimiteExibicao] = useState(10);
  const [erroValidacao, setErroValidacao] = useState("");

  const ehContaEnergia = conta.startsWith("02.01") || conta.toLowerCase().includes("energia elétrica");

  function formatarMoeda(valorNum) {
    return Number(valorNum || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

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
    setKwh("");
    setStatus("Pago");
    setErroValidacao("");
  }

  async function handleAdicionar() {
    if (somenteLeitura) return;
    if (!dataLancamento || !descricao.trim() || !centroCusto || !conta || !valor) {
      setErroValidacao("Preencha todos os campos antes de adicionar.");
      return;
    }
    setErroValidacao("");
    await fetch(`${apiUrl}/lancamentos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        data: dataLancamento,
        descricao: descricao.trim(),
        centroCusto,
        conta,
        valor: Number(valor),
        kwh: ehContaEnergia ? Number(kwh || 0) : 0,
        status,
      }),
    });
    await recarregarDados();
    limparFormulario();
  }

  function handleSelecionar(item) {
    if (somenteLeitura) return;
    setSelecionadoId(item.id);
    setDataLancamento(item.data);
    setDescricao(item.descricao);
    setCentroCusto(item.centroCusto);
    setConta(item.conta);
    setValor(item.valor);
    setKwh(item.kwh || "");
    setStatus(item.status);
    setErroValidacao("");
  }

  async function handleEditar() {
    if (somenteLeitura) return;
    if (!selecionadoId || !dataLancamento || !descricao.trim() || !centroCusto || !conta || !valor) {
      setErroValidacao("Preencha todos os campos antes de salvar.");
      return;
    }
    setErroValidacao("");
    await fetch(`${apiUrl}/lancamentos/${selecionadoId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        data: dataLancamento,
        descricao: descricao.trim(),
        centroCusto,
        conta,
        valor: Number(valor),
        kwh: ehContaEnergia ? Number(kwh || 0) : 0,
        status,
      }),
    });
    await recarregarDados();
    limparFormulario();
  }

  async function handleAlternarStatus() {
    if (somenteLeitura || !selecionadoId) return;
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
    if (somenteLeitura || !selecionadoId) return;
    await fetch(`${apiUrl}/lancamentos/${selecionadoId}`, {
      method: "DELETE",
    });
    await recarregarDados();
    limparFormulario();
  }
  const totalCustos = lancamentos.reduce((acc, item) => acc + Number(item.valor || 0), 0);
  const temFiltroAtivo = Boolean(filtroArea.trim() || filtroConta.trim());

  const lancamentosFiltrados = lancamentos.filter((item) => {
    if (filtroArea && !item.centroCusto.toLowerCase().includes(filtroArea.toLowerCase())) return false;
    if (filtroConta && !item.conta.toLowerCase().includes(filtroConta.toLowerCase())) return false;
    return true;
  });

  const lancamentosOrdenados = [...lancamentosFiltrados].sort((a, b) => {
    if (!temFiltroAtivo) {
      return b.id - a.id;
    }
    const areaA = a.centroCusto.includes(" - ") ? a.centroCusto.split(" - ").slice(1).join(" - ") : a.centroCusto;
    const areaB = b.centroCusto.includes(" - ") ? b.centroCusto.split(" - ").slice(1).join(" - ") : b.centroCusto;
    const contaA = a.conta.includes(" - ") ? a.conta.split(" - ").slice(1).join(" - ") : a.conta;
    const contaB = b.conta.includes(" - ") ? b.conta.split(" - ").slice(1).join(" - ") : b.conta;

    return (
      areaA.localeCompare(areaB, "pt-BR") ||
      contaA.localeCompare(contaB, "pt-BR") ||
      (a.data || "").localeCompare(b.data || "")
    );
  });

  const totalFiltrado = lancamentosOrdenados.reduce((acc, item) => acc + Number(item.valor || 0), 0);
  const lancamentosVisiveis = lancamentosOrdenados.slice(0, limiteExibicao);

  return (
    <div>
      <h2>Lançamento de Custos</h2>

      {somenteLeitura && (
        <p style={{ color: "#666", fontStyle: "italic" }}>
          Modo de consulta: você tem permissão apenas para visualizar e pesquisar os lançamentos.
        </p>
      )}

      {!somenteLeitura && (
        <>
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
              placeholder="Descrição do gasto / Nota Fiscal"
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
            />

            <select value={centroCusto} onChange={(e) => setCentroCusto(e.target.value)}>
              <option value="">Selecione a Área / Centro de Custo...</option>
              {areasDisponiveis.map((area) => (
                <option key={area.id} value={`${area.codigo} - ${area.nome}`}>
                  {area.nome} ({area.codigo})
                </option>
              ))}
            </select>

            <select
              value={conta}
              onChange={(e) => {
                setConta(e.target.value);
                if (!e.target.value.startsWith("02.01")) {
                  setKwh("");
                }
              }}
            >
              <option value="">Selecione a Conta...</option>
              {contasDisponiveis.map((c) => (
                <option key={c.id} value={`${c.codigo} - ${c.descricao}`}>
                  {c.descricao} ({c.codigo})
                </option>
              ))}
            </select>

            <div style={{ display: "flex", gap: "6px", width: "100%" }}>
              <input
                type="number"
                step="0.01"
                placeholder="Valor (R$)"
                value={valor}
                onChange={(e) => setValor(e.target.value)}
                style={{ flex: 1, minWidth: 0 }}
              />

              <input
                type="number"
                step="1"
                placeholder="Consumo (kWh)"
                value={kwh}
                onChange={(e) => setKwh(e.target.value)}
                disabled={!ehContaEnergia}
                title={ehContaEnergia ? "Informe o consumo em kWh" : "Disponível apenas para Energia Elétrica (02.01)"}
                style={{
                  flex: 1,
                  minWidth: 0,
                  backgroundColor: ehContaEnergia ? "#f0f7ff" : "#eee",
                  borderColor: ehContaEnergia ? "#0056b3" : undefined,
                }}
              />
            </div>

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
        </>
      )}
      <h4 style={{ marginTop: "20px" }}>
        Custos Lançados (Exibindo {lancamentosVisiveis.length} de {lancamentosOrdenados.length} | Total Filtrado: {formatarMoeda(totalFiltrado)} | Total Geral: {formatarMoeda(totalCustos)})
      </h4>

      <div style={{ display: "flex", gap: "6px", width: "360px", marginBottom: "10px" }}>
        <input
          type="text"
          list="lista-areas-filtro"
          placeholder="Filtrar Área / Site..."
          value={filtroArea}
          onChange={(e) => {
            setFiltroArea(e.target.value);
            setLimiteExibicao(10);
          }}
          style={{ flex: 1, minWidth: 0, padding: "6px" }}
        />
        <datalist id="lista-areas-filtro">
          {areasDisponiveis.map((area) => (
            <option key={area.id} value={`${area.codigo} - ${area.nome}`} />
          ))}
        </datalist>

        <input
          type="text"
          list="lista-contas-filtro"
          placeholder="Filtrar Conta..."
          value={filtroConta}
          onChange={(e) => {
            setFiltroConta(e.target.value);
            setLimiteExibicao(10);
          }}
          style={{ flex: 1, minWidth: 0, padding: "6px" }}
        />
        <datalist id="lista-contas-filtro">
          {contasDisponiveis.map((c) => (
            <option key={c.id} value={`${c.codigo} - ${c.descricao}`} />
          ))}
        </datalist>

        {(filtroArea || filtroConta) && (
          <button
            onClick={() => {
              setFiltroArea("");
              setFiltroConta("");
              setLimiteExibicao(10);
            }}
            title="Limpar filtros"
            style={{ padding: "6px 8px", cursor: "pointer" }}
          >
            ✕
          </button>
        )}
      </div>

      <ul>
        {lancamentosVisiveis.map((item) => (
          <li
            key={item.id}
            onClick={() => handleSelecionar(item)}
            style={{
              cursor: somenteLeitura ? "default" : "pointer",
              fontWeight: selecionadoId === item.id ? "bold" : "normal",
            }}
          >
            {formatarData(item.data)} | {item.descricao} | CC: {item.centroCusto} | Conta: {item.conta} | {formatarMoeda(item.valor)}
            {Number(item.kwh) > 0 ? ` (${Number(item.kwh).toLocaleString("pt-BR")} kWh)` : ""} [{item.status}]
          </li>
        ))}
      </ul>

      {lancamentosVisiveis.length < lancamentosOrdenados.length && (
        <button
          onClick={() => setLimiteExibicao((prev) => prev + 10)}
          style={{ marginTop: "10px", padding: "6px 12px", cursor: "pointer" }}
        >
          Carregar mais 10 ({lancamentosOrdenados.length - lancamentosVisiveis.length} restantes)
        </button>
      )}
    </div>
  );
}

export default CustosPage;
