import { useState, useEffect } from "react";
function DashboardPage({ areasCadastradas = [], contas = [], lancamentos = [], apiUrl, onAbrirManutencao }) {
    const [alertasManutencao, setAlertasManutencao] = useState([]);

  useEffect(() => {
    if (!apiUrl) return;
    fetch(`${apiUrl}/manutencoes`)
      .then((r) => (r.ok ? r.json() : []))
      .then((lista) => {
        const hoje = new Date();
        hoje.setHours(0, 0, 0, 0);
        const pendentes = (lista || [])
          .filter((m) => m.status !== "Concluída" && m.status !== "Cancelada" && m.proximaData)
          .map((m) => {
            const [ano, mes, dia] = String(m.proximaData).split("-").map(Number);
            const alvo = new Date(ano, mes - 1, dia);
            const diffDias = Math.round((alvo - hoje) / (1000 * 60 * 60 * 24));
            return { ...m, diffDias };
          })
          .filter((m) => m.diffDias <= 15);
        setAlertasManutencao(pendentes);
      })
      .catch(() => {});
  }, [apiUrl]);

  function formatarMoeda(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  function formatarMoedaCurta(valor) {
    const num = Number(valor || 0);
    if (num >= 1000000) return `R$ ${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `R$ ${(num / 1000).toFixed(0)}k`;
    return `R$ ${num.toFixed(0)}`;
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

  const anoCorrente = String(new Date().getFullYear());
  const lancamentosAnoCorrente = lancamentos.filter(
    (item) => item.data && item.data.startsWith(anoCorrente)
  );
  const totalGeralAnoCorrente = lancamentosAnoCorrente.reduce(
    (acc, item) => acc + Number(item.valor || 0),
    0
  );

  const gruposContasAnoCorrente = [...contas]
    .filter((c) => c.classe === "Sintética" && c.superior === "" && c.status === "Ativo")
    .sort((a, b) => a.codigo.localeCompare(b.codigo, "pt-BR", { numeric: true }))
    .map((grupo) => {
      const total = lancamentosAnoCorrente
        .filter((item) => {
          const cod = item.conta.split(" - ")[0];
          return cod === grupo.codigo || cod.startsWith(grupo.codigo + ".");
        })
        .reduce((acc, item) => acc + Number(item.valor || 0), 0);
      return { ...grupo, total };
    });

  const mapaMeses = {};
  const nomesMeses = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

  lancamentos.forEach((item) => {
    if (!item.data || !item.data.includes("-")) return;
    const [ano, mes] = item.data.split("-");
    if (!ano || !mes || ano.length !== 4) return;
    const chave = `${ano}-${mes}`;
    if (!mapaMeses[chave]) {
      const indiceMes = parseInt(mes, 10) - 1;
      mapaMeses[chave] = {
        chave,
        rotulo: `${nomesMeses[indiceMes] || mes}/${ano.slice(2)}`,
        pago: 0,
        pendente: 0,
        total: 0,
      };
    }
    const val = Number(item.valor || 0);
    if (item.status === "Pago") {
      mapaMeses[chave].pago += val;
    } else {
      mapaMeses[chave].pendente += val;
    }
    mapaMeses[chave].total += val;
  });

  const evolucaoMensal = Object.values(mapaMeses)
    .sort((a, b) => a.chave.localeCompare(b.chave))
    .slice(-6);

  const maiorValorMensal = Math.max(...evolucaoMensal.map((m) => m.total), 1);

  const gruposOrdenados = [...gruposContasAnoCorrente].sort((a, b) => b.total - a.total);
  const coresProtheus = ["#0056b3", "#17a2b8", "#28a745", "#fd7e14", "#6f42c1", "#e83e8c"];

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

  const estiloPainelGrafico = {
    flex: 1,
    minWidth: "340px",
    padding: "18px",
    borderRadius: "6px",
    backgroundColor: "#ffffff",
    border: "1px solid #dee2e6",
    boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
  };
  return (
    <div>
      <h2>Dashboard Executivo - IDTV</h2>
            {alertasManutencao.length > 0 && (
        <div
          style={{
            marginBottom: "16px",
            padding: "12px 14px",
            borderRadius: "6px",
            backgroundColor: alertasManutencao.some((m) => m.diffDias < 0) ? "#fdecea" : "#fff8e1",
            border: alertasManutencao.some((m) => m.diffDias < 0)
              ? "1px solid #f5c2c7"
              : "1px solid #ffe082",
            color: alertasManutencao.some((m) => m.diffDias < 0) ? "#842029" : "#664d03",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "10px",
              flexWrap: "wrap",
            }}
          >
            <strong>
              Atenção: {alertasManutencao.length} manutenção(ões) preventiva(s) vencendo ou atrasada(s)
            </strong>
            {onAbrirManutencao && (
              <button
                type="button"
                onClick={onAbrirManutencao}
                style={{ padding: "4px 10px", cursor: "pointer" }}
              >
                Abrir Agenda
              </button>
            )}
          </div>
          <ul style={{ margin: "8px 0 0 18px", padding: 0, fontSize: "13px" }}>
            {alertasManutencao.map((m) => (
              <li key={m.id} style={{ marginBottom: "4px" }}>
                <strong>{formatarDataBR(m.proximaData)}</strong> —{" "}
                {m.codigoPatrimonial ? `[${m.codigoPatrimonial}] ` : ""}
                {m.equipamentoNome}
                {m.site ? ` (${m.site})` : ""}
                {m.prestadorNome ? ` | Técnico: ${m.prestadorNome}` : ""}{" "}
                <strong>
                  {m.diffDias < 0
                    ? `(Atrasada há ${Math.abs(m.diffDias)} dia(s))`
                    : m.diffDias === 0
                    ? "(Vence hoje)"
                    : `(Vence em ${m.diffDias} dia(s))`}
                </strong>
              </li>
            ))}
          </ul>
        </div>
      )}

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

      {/* Gráficos Gerenciais Lado a Lado (Estilo TOTVS Protheus) */}
      <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", marginBottom: "25px" }}>
        {/* Gráfico 1: Evolução Mensal */}
        <div style={estiloPainelGrafico}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "15px" }}>
            <div>
              <h3 style={{ margin: 0, fontSize: "16px", color: "#222" }}>
                Evolução Mensal de Custos
              </h3>
              <div style={{ fontSize: "12px", color: "#666", marginTop: "2px" }}>
                Últimos 6 meses
              </div>
            </div>
            <div style={{ display: "flex", gap: "12px", fontSize: "12px" }}>
              <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                <span style={{ width: "10px", height: "10px", backgroundColor: "#28a745", display: "inline-block", borderRadius: "2px" }}></span>
                Pago
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                <span style={{ width: "10px", height: "10px", backgroundColor: "#fd7e14", display: "inline-block", borderRadius: "2px" }}></span>
                Pendente
              </span>
            </div>
          </div>

          {evolucaoMensal.length === 0 ? (
            <p style={{ color: "#777", fontSize: "14px" }}>Sem dados mensais suficientes para exibir.</p>
          ) : (
            <div
              style={{
                display: "flex",
                alignItems: "flex-end",
                justifyContent: "space-around",
                height: "200px",
                paddingTop: "25px",
                borderBottom: "1px solid #ccc",
                gap: "10px",
              }}
            >
              {evolucaoMensal.map((mes) => {
                const alturaPago = Math.round((mes.pago / maiorValorMensal) * 150);
                const alturaPendente = Math.round((mes.pendente / maiorValorMensal) * 150);

                return (
                  <div
                    key={mes.chave}
                    title={`${mes.rotulo}\nTotal: ${formatarMoeda(mes.total)}\nPago: ${formatarMoeda(mes.pago)}\nPendente: ${formatarMoeda(mes.pendente)}`}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      flex: 1,
                      cursor: "pointer",
                    }}
                  >
                    <div style={{ fontSize: "11px", fontWeight: "bold", color: "#333", marginBottom: "4px" }}>
                      {formatarMoedaCurta(mes.total)}
                    </div>
                    <div style={{ width: "36px", display: "flex", flexDirection: "column-reverse" }}>
                      {alturaPago > 0 && (
                        <div
                          style={{
                            height: `${Math.max(alturaPago, 4)}px`,
                            backgroundColor: "#28a745",
                            borderRadius: alturaPendente === 0 ? "4px 4px 0 0" : "0",
                          }}
                        />
                      )}
                      {alturaPendente > 0 && (
                        <div
                          style={{
                            height: `${Math.max(alturaPendente, 4)}px`,
                            backgroundColor: "#fd7e14",
                            borderRadius: "4px 4px 0 0",
                          }}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {evolucaoMensal.length > 0 && (
            <div style={{ display: "flex", justifyContent: "space-around", marginTop: "6px", gap: "10px" }}>
              {evolucaoMensal.map((mes) => (
                <div key={mes.chave} style={{ flex: 1, textAlign: "center", fontSize: "12px", color: "#555", fontWeight: "bold" }}>
                  {mes.rotulo}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Gráfico 2: Distribuição por Grupo de Contas */}
        <div style={estiloPainelGrafico}>
          <div style={{ marginBottom: "15px" }}>
            <h3 style={{ margin: 0, fontSize: "16px", color: "#222" }}>
              Distribuição por Grupo de Contas
            </h3>
            <div style={{ fontSize: "12px", color: "#666", marginTop: "2px" }}>
              Ano corrente ({anoCorrente})
            </div>
          </div>

          {gruposOrdenados.length === 0 || totalGeralAnoCorrente === 0 ? (
            <p style={{ color: "#777", fontSize: "14px" }}>Nenhum lançamento no ano corrente.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              {gruposOrdenados.map((grupo, index) => {
                const percentual = totalGeralAnoCorrente > 0 ? (grupo.total / totalGeralAnoCorrente) * 100 : 0;
                const corBarra = coresProtheus[index % coresProtheus.length];

                return (
                  <div key={grupo.id}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", marginBottom: "4px" }}>
                      <span style={{ fontWeight: "bold", color: "#333" }}>
                        {grupo.codigo} - {grupo.descricao}
                      </span>
                      <span style={{ color: "#555" }}>
                        <strong>{formatarMoeda(grupo.total)}</strong> ({percentual.toFixed(1)}%)
                      </span>
                    </div>
                    <div
                      style={{
                        width: "100%",
                        height: "14px",
                        backgroundColor: "#e9ecef",
                        borderRadius: "7px",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${Math.min(percentual, 100)}%`,
                          height: "100%",
                          backgroundColor: corBarra,
                          borderRadius: "7px",
                          transition: "width 0.4s ease",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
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
