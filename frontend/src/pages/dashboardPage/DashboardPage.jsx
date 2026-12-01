function DashboardPage({ areasCadastradas = [], contas = [], lancamentos = [] }) {
  function formatarMoeda(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  function formatarDataBR(dataISO) {
    if (!dataISO) return "";
    const [ano, mes, dia] = dataISO.split("-");
    return `${dia}/${mes}/${ano}`;
  }

  const totalGeral = lancamentos.reduce((acc, item) => acc + Number(item.valor || 0), 0);
  const totalPago = lancamentos
    .filter((item) => item.status === "Pago")
    .reduce((acc, item) => acc + Number(item.valor || 0), 0);
  const totalPendente = lancamentos
    .filter((item) => item.status === "Pendente")
    .reduce((acc, item) => acc + Number(item.valor || 0), 0);

  const diretorias = [...areasCadastradas]
    .filter((a) => a.codigo.split(".").length === 2 && a.status === "Ativo")
    .sort((a, b) => a.codigo.localeCompare(b.codigo, "pt-BR", { numeric: true }))
    .map((dir) => {
      const total = lancamentos
        .filter((item) => {
          const cod = item.centroCusto.split(" - ")[0];
          return cod === dir.codigo || cod.startsWith(dir.codigo + ".");
        })
        .reduce((acc, item) => acc + Number(item.valor || 0), 0);
      return { ...dir, total };
    });

  const gruposContas = [...contas]
    .filter((c) => c.classe === "Sintética" && c.superior === "" && c.status === "Ativo")
    .sort((a, b) => a.codigo.localeCompare(b.codigo, "pt-BR", { numeric: true }))
    .map((grupo) => {
      const total = lancamentos
        .filter((item) => {
          const cod = item.conta.split(" - ")[0];
          return cod === grupo.codigo || cod.startsWith(grupo.codigo + ".");
        })
        .reduce((acc, item) => acc + Number(item.valor || 0), 0);
      return { ...grupo, total };
    });

  const ultimosLancamentos = [...lancamentos]
    .sort((a, b) => b.id - a.id)
    .slice(0, 5);

  const estiloCard = (corBorda) => ({
    flex: 1,
    minWidth: "200px",
    padding: "16px",
    borderRadius: "6px",
    backgroundColor: "#f8f9fa",
    borderLeft: `5px solid ${corBorda}`,
    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
  });

  return (
    <div>
      <h2>Dashboard Executivo - IDTV</h2>

      {/* Cartões de Resumo */}
      <div style={{ display: "flex", gap: "15px", flexWrap: "wrap", marginBottom: "25px" }}>
        <div style={estiloCard("#0056b3")}>
          <div style={{ fontSize: "13px", color: "#555" }}>Total Geral Lançado</div>
          <div style={{ fontSize: "22px", fontWeight: "bold", marginTop: "5px" }}>
            {formatarMoeda(totalGeral)}
          </div>
          <div style={{ fontSize: "12px", color: "#777", marginTop: "4px" }}>
            {lancamentos.length} lançamento(s) registrado(s)
          </div>
        </div>

        <div style={estiloCard("#28a745")}>
          <div style={{ fontSize: "13px", color: "#555" }}>Total Pago</div>
          <div style={{ fontSize: "22px", fontWeight: "bold", color: "#28a745", marginTop: "5px" }}>
            {formatarMoeda(totalPago)}
          </div>
        </div>

        <div style={estiloCard("#fd7e14")}>
          <div style={{ fontSize: "13px", color: "#555" }}>Total Pendente</div>
          <div style={{ fontSize: "22px", fontWeight: "bold", color: "#fd7e14", marginTop: "5px" }}>
            {formatarMoeda(totalPendente)}
          </div>
        </div>
      </div>

      {/* Tabelas Lado a Lado: Por Diretoria e Por Grupo de Contas */}
      <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", marginBottom: "25px" }}>
        <div style={{ flex: 1, minWidth: "300px" }}>
          <h3>Custos por Área Principal</h3>
          <table border="1" cellPadding="8" style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
            <thead>
              <tr style={{ backgroundColor: "#eee" }}>
                <th>Código</th>
                <th>Área</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {diretorias.map((dir) => (
                <tr key={dir.id}>
                  <td>{dir.codigo}</td>
                  <td>{dir.nome}</td>
                  <td style={{ fontWeight: dir.total > 0 ? "bold" : "normal" }}>
                    {formatarMoeda(dir.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ flex: 1, minWidth: "300px" }}>
          <h3>Custos por Grupo de Contas</h3>
          <table border="1" cellPadding="8" style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
            <thead>
              <tr style={{ backgroundColor: "#eee" }}>
                <th>Código</th>
                <th>Grupo</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {gruposContas.map((grupo) => (
                <tr key={grupo.id}>
                  <td>{grupo.codigo}</td>
                  <td>{grupo.descricao}</td>
                  <td style={{ fontWeight: grupo.total > 0 ? "bold" : "normal" }}>
                    {formatarMoeda(grupo.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Últimos 5 Lançamentos */}
      <div>
        <h3>Últimos Lançamentos</h3>
        {ultimosLancamentos.length === 0 ? (
          <p>Nenhum lançamento registrado até o momento.</p>
        ) : (
          <table border="1" cellPadding="8" style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
            <thead>
              <tr style={{ backgroundColor: "#eee" }}>
                <th>Data</th>
                <th>Descrição</th>
                <th>Área</th>
                <th>Conta</th>
                <th>Status</th>
                <th>Valor</th>
              </tr>
            </thead>
            <tbody>
              {ultimosLancamentos.map((item) => (
                <tr key={item.id}>
                  <td>{formatarDataBR(item.data)}</td>
                  <td>{item.descricao}</td>
                  <td>{item.centroCusto}</td>
                  <td>{item.conta}</td>
                  <td>{item.status}</td>
                  <td>{formatarMoeda(item.valor)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default DashboardPage;
