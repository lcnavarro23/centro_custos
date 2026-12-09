import { useState } from "react";

function GraficosPage({ areasCadastradas = [], contas = [], lancamentos = [] }) {
  const anoCorrente = String(new Date().getFullYear());

  const contasAnaliticas = [...contas]
    .filter((c) => c.status === "Ativo" && c.classe === "Analítica")
    .sort((a, b) => a.codigo.localeCompare(b.codigo, "pt-BR", { numeric: true }));

  const areasAtivas = [...areasCadastradas]
    .filter((a) => a.status === "Ativo")
    .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));

  const contaPadrao = contasAnaliticas.find((c) => c.codigo === "02.01");
  const valorInicialConta = contaPadrao
    ? `${contaPadrao.codigo} - ${contaPadrao.descricao}`
    : contasAnaliticas[0]
    ? `${contasAnaliticas[0].codigo} - ${contasAnaliticas[0].descricao}`
    : "02.01 - Energia Elétrica";

  const [contaSelecionada, setContaSelecionada] = useState(valorInicialConta);
  const [site1, setSite1] = useState("");
  const [site2, setSite2] = useState("");
  const [metrica, setMetrica] = useState("valor");

  const ehEnergia = contaSelecionada.startsWith("02.01");

  function handleTrocarConta(novaConta) {
    setContaSelecionada(novaConta);
    if (!novaConta.startsWith("02.01")) {
      setMetrica("valor");
    }
  }

  function formatarValor(num) {
    if (metrica === "kwh") {
      return `${Number(num || 0).toLocaleString("pt-BR")} kWh`;
    }
    return Number(num || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  function formatarCurto(num) {
    const val = Number(num || 0);
    if (val === 0) return "";
    if (metrica === "kwh") {
      return val >= 1000 ? `${(val / 1000).toFixed(1)}k` : `${val.toFixed(0)}`;
    }
    if (val >= 1000) return `R$${(val / 1000).toFixed(1)}k`;
    return `R$${val.toFixed(0)}`;
  }

  const nomesMeses = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

  const dadosMensais = nomesMeses.map((nomeMes, index) => {
    const mesNumero = String(index + 1).padStart(2, "0");
    const prefixoData = `${anoCorrente}-${mesNumero}`;

    const lancamentosDoMes = lancamentos.filter(
      (item) =>
        item.data &&
        item.data.startsWith(prefixoData) &&
        item.conta === contaSelecionada
    );

    const somarSite = (site) => {
      if (!site) return 0;
      return lancamentosDoMes
        .filter((item) => item.centroCusto === site)
        .reduce((acc, item) => acc + Number(metrica === "kwh" ? item.kwh || 0 : item.valor || 0), 0);
    };

    return {
      mes: nomeMes,
      valorSite1: somarSite(site1),
      valorSite2: somarSite(site2),
    };
  });

  const totalSite1 = dadosMensais.reduce((acc, m) => acc + m.valorSite1, 0);
  const totalSite2 = dadosMensais.reduce((acc, m) => acc + m.valorSite2, 0);

  const maiorValor = Math.max(
    ...dadosMensais.map((m) => Math.max(m.valorSite1, m.valorSite2)),
    1
  );

  const corSite1 = "#0056b3";
  const corSite2 = "#fd7e14";
  // Medidas do gráfico de linhas SVG
  const larguraSvg = 840;
  const alturaSvg = 260;
  const margemEsq = 45;
  const margemDir = 45;
  const margemTopo = 30;
  const margemBase = 35;
  const areaUtilLargura = larguraSvg - margemEsq - margemDir;
  const areaUtilAltura = alturaSvg - margemTopo - margemBase;

  const pontosSite1 = dadosMensais.map((item, idx) => {
    const x = margemEsq + (idx / 11) * areaUtilLargura;
    const y = margemTopo + areaUtilAltura - (item.valorSite1 / maiorValor) * areaUtilAltura;
    return { x, y, valor: item.valorSite1, mes: item.mes };
  });

  const pontosSite2 = dadosMensais.map((item, idx) => {
    const x = margemEsq + (idx / 11) * areaUtilLargura;
    const y = margemTopo + areaUtilAltura - (item.valorSite2 / maiorValor) * areaUtilAltura;
    return { x, y, valor: item.valorSite2, mes: item.mes };
  });

  const linhaSite1 = pontosSite1.map((p) => `${p.x},${p.y}`).join(" ");
  const linhaSite2 = pontosSite2.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <div>
      <h2>Análise Comparativa por Área / Site ({anoCorrente})</h2>

      <div
        style={{
          display: "flex",
          gap: "15px",
          flexWrap: "wrap",
          backgroundColor: "#f8f9fa",
          padding: "16px",
          borderRadius: "6px",
          border: "1px solid #dee2e6",
          marginBottom: "20px",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "4px", minWidth: "240px" }}>
          <label style={{ fontSize: "12px", fontWeight: "bold", color: "#444" }}>
            Conta Contábil:
          </label>
          <select
            value={contaSelecionada}
            onChange={(e) => handleTrocarConta(e.target.value)}
            style={{ padding: "8px", borderRadius: "4px", border: "1px solid #ccc" }}
          >
            {contasAnaliticas.map((c) => (
              <option key={c.id} value={`${c.codigo} - ${c.descricao}`}>
                {c.codigo} - {c.descricao}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "4px", minWidth: "240px" }}>
          <label style={{ fontSize: "12px", fontWeight: "bold", color: corSite1 }}>
            ● Área / Site 1:
          </label>
          <select
            value={site1}
            onChange={(e) => setSite1(e.target.value)}
            style={{ padding: "8px", borderRadius: "4px", border: `1px solid ${corSite1}` }}
          >
            <option value="">Selecione o 1º Site...</option>
            {areasAtivas.map((a) => (
              <option key={a.id} value={`${a.codigo} - ${a.nome}`}>
                {a.nome} ({a.codigo})
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "4px", minWidth: "240px" }}>
          <label style={{ fontSize: "12px", fontWeight: "bold", color: corSite2 }}>
            ● Área / Site 2 (Comparar com):
          </label>
          <select
            value={site2}
            onChange={(e) => setSite2(e.target.value)}
            style={{ padding: "8px", borderRadius: "4px", border: `1px solid ${corSite2}` }}
          >
            <option value="">Nenhum (apenas Site 1)</option>
            {areasAtivas.map((a) => (
              <option key={a.id} value={`${a.codigo} - ${a.nome}`}>
                {a.nome} ({a.codigo})
              </option>
            ))}
          </select>
        </div>

        {ehEnergia && (
          <div style={{ display: "flex", flexDirection: "column", gap: "4px", minWidth: "180px" }}>
            <label style={{ fontSize: "12px", fontWeight: "bold", color: "#444" }}>
              Unidade do Gráfico:
            </label>
            <select
              value={metrica}
              onChange={(e) => setMetrica(e.target.value)}
              style={{ padding: "8px", borderRadius: "4px", border: "1px solid #ccc", fontWeight: "bold" }}
            >
              <option value="valor">Valor Financeiro (R$)</option>
              <option value="kwh">Consumo Elétrico (kWh)</option>
            </select>
          </div>
        )}
      </div>

      {(site1 || site2) && (
        <div style={{ display: "flex", gap: "15px", flexWrap: "wrap", marginBottom: "20px" }}>
          {site1 && (
            <div
              style={{
                flex: 1,
                minWidth: "220px",
                padding: "14px",
                borderRadius: "6px",
                backgroundColor: "#f8f9fa",
                borderLeft: `5px solid ${corSite1}`,
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
              }}
            >
              <div style={{ fontSize: "13px", color: "#555" }}>Acumulado {anoCorrente} — {site1}</div>
              <div style={{ fontSize: "20px", fontWeight: "bold", color: corSite1, marginTop: "4px" }}>
                {formatarValor(totalSite1)}
              </div>
            </div>
          )}

          {site2 && (
            <div
              style={{
                flex: 1,
                minWidth: "220px",
                padding: "14px",
                borderRadius: "6px",
                backgroundColor: "#f8f9fa",
                borderLeft: `5px solid ${corSite2}`,
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
              }}
            >
              <div style={{ fontSize: "13px", color: "#555" }}>Acumulado {anoCorrente} — {site2}</div>
              <div style={{ fontSize: "20px", fontWeight: "bold", color: corSite2, marginTop: "4px" }}>
                {formatarValor(totalSite2)}
              </div>
            </div>
          )}
        </div>
      )}
      <div
        style={{
          padding: "20px",
          borderRadius: "6px",
          backgroundColor: "#ffffff",
          border: "1px solid #dee2e6",
          boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px", flexWrap: "wrap", gap: "10px" }}>
          <div>
            <h3 style={{ margin: 0, fontSize: "16px", color: "#222" }}>
              Evolução Mensal — {contaSelecionada} ({metrica === "kwh" ? "kWh" : "R$"})
            </h3>
            <div style={{ fontSize: "12px", color: "#666" }}>
              Passe o mouse sobre os pontos da linha para ver os valores exatos
            </div>
          </div>

          <div style={{ display: "flex", gap: "16px", fontSize: "13px" }}>
            {site1 && (
              <span style={{ display: "flex", alignItems: "center", gap: "6px", fontWeight: "bold" }}>
                <span style={{ width: "12px", height: "12px", backgroundColor: corSite1, display: "inline-block", borderRadius: "50%" }}></span>
                {site1.split(" - ").slice(1).join(" - ") || site1}
              </span>
            )}
            {site2 && (
              <span style={{ display: "flex", alignItems: "center", gap: "6px", fontWeight: "bold" }}>
                <span style={{ width: "12px", height: "12px", backgroundColor: corSite2, display: "inline-block", borderRadius: "50%" }}></span>
                {site2.split(" - ").slice(1).join(" - ") || site2}
              </span>
            )}
          </div>
        </div>

        {!site1 && !site2 ? (
          <p style={{ color: "#777", padding: "30px 0", textAlign: "center" }}>
            Selecione pelo menos uma Área / Site acima para visualizar o gráfico de linhas.
          </p>
        ) : (
          <div style={{ width: "100%", overflowX: "auto" }}>
            <svg viewBox={`0 0 ${larguraSvg} ${alturaSvg}`} style={{ width: "100%", height: "auto", display: "block" }}>
              {/* Linhas horizontais de grade */}
              {[0, 0.25, 0.5, 0.75, 1].map((fator, idx) => {
                const y = margemTopo + areaUtilAltura * (1 - fator);
                return (
                  <line
                    key={idx}
                    x1={margemEsq}
                    y1={y}
                    x2={larguraSvg - margemDir}
                    y2={y}
                    stroke={fator === 0 ? "#bbb" : "#eee"}
                    strokeWidth="1"
                  />
                );
              })}

              {/* Rótulos dos meses no eixo X */}
              {pontosSite1.map((p, idx) => (
                <text
                  key={idx}
                  x={p.x}
                  y={alturaSvg - 10}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="bold"
                  fill="#555"
                >
                  {p.mes}
                </text>
              ))}

              {/* Linha e Pontos do Site 1 */}
              {site1 && (
                <>
                  <polyline
                    fill="none"
                    stroke={corSite1}
                    strokeWidth="3"
                    points={linhaSite1}
                  />
                  {pontosSite1.map((p, idx) => (
                    <g key={idx} style={{ cursor: "pointer" }}>
                      <title>{`${p.mes}/${anoCorrente} - ${site1}: ${formatarValor(p.valor)}`}</title>
                      <circle cx={p.x} cy={p.y} r="5" fill={corSite1} stroke="#fff" strokeWidth="2" />
                      {p.valor > 0 && (
                        <text
                          x={p.x}
                          y={p.y - 10}
                          textAnchor="middle"
                          fontSize="11"
                          fontWeight="bold"
                          fill={corSite1}
                        >
                          {formatarCurto(p.valor)}
                        </text>
                      )}
                    </g>
                  ))}
                </>
              )}

              {/* Linha e Pontos do Site 2 */}
              {site2 && (
                <>
                  <polyline
                    fill="none"
                    stroke={corSite2}
                    strokeWidth="3"
                    points={linhaSite2}
                  />
                  {pontosSite2.map((p, idx) => (
                    <g key={idx} style={{ cursor: "pointer" }}>
                      <title>{`${p.mes}/${anoCorrente} - ${site2}: ${formatarValor(p.valor)}`}</title>
                      <circle cx={p.x} cy={p.y} r="5" fill={corSite2} stroke="#fff" strokeWidth="2" />
                      {p.valor > 0 && (
                        <text
                          x={p.x}
                          y={p.y + 18}
                          textAnchor="middle"
                          fontSize="11"
                          fontWeight="bold"
                          fill={corSite2}
                        >
                          {formatarCurto(p.valor)}
                        </text>
                      )}
                    </g>
                  ))}
                </>
              )}
            </svg>
          </div>
        )}
      </div>
    </div>
  );
}

export default GraficosPage;
