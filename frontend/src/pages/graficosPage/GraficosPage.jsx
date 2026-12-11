import { useState } from "react";

function GraficosPage({ areasCadastradas = [], contas = [], lancamentos = [] }) {
  const anoCorrente = String(new Date().getFullYear());
  const [subAba, setSubAba] = useState("energia"); // "energia" | "custos_sites" | "eficiencia" | "outros"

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
  const [metrica, setMetrica] = useState("kwh");

  const ehEnergia = contaSelecionada.startsWith("02.01");

  function handleTrocarConta(novaConta) {
    setContaSelecionada(novaConta);
    if (novaConta.startsWith("02.01")) {
      setMetrica("kwh");
    } else {
      setMetrica("valor");
    }
  }

  function formatarMoeda(num) {
    return Number(num || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  function formatarValor(num) {
    if (metrica === "kwh") {
      return `${Number(num || 0).toLocaleString("pt-BR")} kWh`;
    }
    return formatarMoeda(num);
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

  // --- DADOS SUB-ABA 1: ENERGIA ELÉTRICA (LINHAS) ---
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

  const maiorValor = Math.max(...dadosMensais.map((m) => Math.max(m.valorSite1, m.valorSite2)), 1);

  const corSite1 = "#0056b3";
  const corSite2 = "#fd7e14";

  const larguraSvg = 840;
  const alturaSvg = 285;
  const margemEsq = 45;
  const margemDir = 45;
  const margemTopo = 38;
  const margemBase = 40;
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

  // Calcula deslocamento vertical inteligente para os textos nunca encavalarem
  const offsetsRotulos = dadosMensais.map((item, idx) => {
    if (!site1 || !site2 || item.valorSite1 === 0 || item.valorSite2 === 0) {
      return { offset1: -12, offset2: -12 };
    }
    const y1 = pontosSite1[idx].y;
    const y2 = pontosSite2[idx].y;
    const distanciaPx = Math.abs(y1 - y2);

    // Se os pontos estiverem muito próximos (< 30px), joga o maior bem para cima e o menor bem para baixo
    if (distanciaPx < 30) {
      if (item.valorSite1 >= item.valorSite2) {
        return { offset1: -14, offset2: 22 };
      } else {
        return { offset1: 22, offset2: -14 };
      }
    }
    // Se estiverem bem separados, ambos ficam acima da própria bolinha
    return { offset1: -12, offset2: -12 };
  });

  // --- DADOS SUB-ABAS 2 E 3: CUSTO TOTAL DOS SITES E EFICIÊNCIA (%) ---
  const lancamentosAno = lancamentos.filter((l) => l.data && l.data.startsWith(anoCorrente));

  const sitesComPotencia = areasAtivas
    .filter((a) => Number(a.potencia) > 0)
    .map((area) => {
      const chaveCC = `${area.codigo} - ${area.nome}`;
      const potenciaW = Number(area.potencia);
      const potenciaKW = potenciaW / 1000;

      const lancsSite = lancamentosAno.filter((l) => l.centroCusto === chaveCC);
      const custoTotal = lancsSite.reduce((acc, l) => acc + Number(l.valor || 0), 0);

      const mesesAtivos = new Set(
        lancsSite.filter((l) => l.data).map((l) => l.data.slice(0, 7))
      ).size;

      const custoMedioMensal = mesesAtivos > 0 ? custoTotal / mesesAtivos : 0;
      const custoMensalPorKw = potenciaKW > 0 ? custoMedioMensal / potenciaKW : 0;
      const custoAnualPorKw = potenciaKW > 0 ? custoTotal / potenciaKW : 0;

      return {
        id: area.id,
        nome: area.nome,
        codigo: area.codigo,
        potenciaW,
        potenciaKW,
        custoTotal,
        mesesAtivos,
        custoMedioMensal,
        custoMensalPorKw,
        custoAnualPorKw,
      };
    });

  // Sub-aba 2: Custo Total dos Sites (do mais econômico para o mais caro)
  const rankingCustoTotal = sitesComPotencia
    .filter((s) => s.custoTotal > 0)
    .sort((a, b) => a.custoTotal - b.custoTotal);

  const maiorCustoTotal = Math.max(...rankingCustoTotal.map((s) => s.custoTotal), 1);
  const mediaCustoTotal =
    rankingCustoTotal.length > 0
      ? rankingCustoTotal.reduce((acc, s) => acc + s.custoTotal, 0) / rankingCustoTotal.length
      : 0;

  // Sub-aba 3: Eficiência dos Sites (%) = (Custo Mensal / Potência) relativo à média da rede (100%)
  const mediaRedeCustoPorKw =
    rankingCustoTotal.length > 0
      ? rankingCustoTotal.reduce((acc, s) => acc + s.custoMensalPorKw, 0) / rankingCustoTotal.length
      : 0;

  const rankingEficienciaPct = rankingCustoTotal
    .map((s) => ({
      ...s,
      percentualMedia: mediaRedeCustoPorKw > 0 ? (s.custoMensalPorKw / mediaRedeCustoPorKw) * 100 : 0,
    }))
    .sort((a, b) => a.percentualMedia - b.percentualMedia);

  const maiorPctEficiencia = Math.max(...rankingEficienciaPct.map((r) => r.percentualMedia), 100);

  // --- DADOS SUB-ABA 4: OUTROS GRÁFICOS ---
  const custosPorDiretoria = [...areasCadastradas]
    .filter((a) => a.codigo.split(".").length === 2 && a.status === "Ativo")
    .map((dir) => {
      const total = lancamentosAno
        .filter((item) => {
          const cod = item.centroCusto.split(" - ")[0];
          return cod === dir.codigo || cod.startsWith(dir.codigo + ".");
        })
        .reduce((acc, item) => acc + Number(item.valor || 0), 0);
      return { id: dir.id, codigo: dir.codigo, nome: dir.nome, total };
    })
    .filter((d) => d.total > 0)
    .sort((a, b) => b.total - a.total);

  const totalAnoGeral = custosPorDiretoria.reduce((acc, d) => acc + d.total, 0);

  const estiloSubAba = (chave) => ({
    padding: "8px 14px",
    border: "1px solid #ccc",
    borderRadius: "4px",
    cursor: "pointer",
    backgroundColor: subAba === chave ? "#0056b3" : "#f8f9fa",
    color: subAba === chave ? "#fff" : "#222",
    fontWeight: subAba === chave ? "bold" : "normal",
  });
  return (
    <div>
      <h2>Gráficos Gerenciais ({anoCorrente})</h2>

      {/* Menu Superior de Sub-Abas */}
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "20px" }}>
        <button style={estiloSubAba("energia")} onClick={() => setSubAba("energia")}>
          1. Energia Elétrica
        </button>
        <button style={estiloSubAba("custos_sites")} onClick={() => setSubAba("custos_sites")}>
          2. Custo Total dos Sites (R$)
        </button>
        <button style={estiloSubAba("eficiencia")} onClick={() => setSubAba("eficiencia")}>
          3. Eficiência dos Sites (%)
        </button>
        <button style={estiloSubAba("outros")} onClick={() => setSubAba("outros")}>
          4. Análise Geral de Custos
        </button>
      </div>

      {/* SUB-ABA 1: ENERGIA ELÉTRICA (GRÁFICO DE LINHAS) */}
      {subAba === "energia" && (
        <div>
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
              <label style={{ fontSize: "12px", fontWeight: "bold", color: "#444" }}>Conta Contábil:</label>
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
              <label style={{ fontSize: "12px", fontWeight: "bold", color: corSite1 }}>● Área / Site 1:</label>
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
              <label style={{ fontSize: "12px", fontWeight: "bold", color: corSite2 }}>● Área / Site 2 (Comparar com):</label>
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
                <label style={{ fontSize: "12px", fontWeight: "bold", color: "#444" }}>Unidade do Gráfico:</label>
                <select
                  value={metrica}
                  onChange={(e) => setMetrica(e.target.value)}
                  style={{ padding: "8px", borderRadius: "4px", border: "1px solid #ccc", fontWeight: "bold" }}
                >
                  <option value="kwh">Consumo Elétrico (kWh)</option>
                  <option value="valor">Valor Financeiro (R$)</option>
                </select>
              </div>
            )}
          </div>

          {(site1 || site2) && (
            <div style={{ display: "flex", gap: "15px", flexWrap: "wrap", marginBottom: "20px" }}>
              {site1 && (
                <div style={{ flex: 1, minWidth: "220px", padding: "14px", borderRadius: "6px", backgroundColor: "#f8f9fa", borderLeft: `5px solid ${corSite1}`, boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
                  <div style={{ fontSize: "13px", color: "#555" }}>Acumulado {anoCorrente} — {site1}</div>
                  <div style={{ fontSize: "20px", fontWeight: "bold", color: corSite1, marginTop: "4px" }}>{formatarValor(totalSite1)}</div>
                </div>
              )}
              {site2 && (
                <div style={{ flex: 1, minWidth: "220px", padding: "14px", borderRadius: "6px", backgroundColor: "#f8f9fa", borderLeft: `5px solid ${corSite2}`, boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
                  <div style={{ fontSize: "13px", color: "#555" }}>Acumulado {anoCorrente} — {site2}</div>
                  <div style={{ fontSize: "20px", fontWeight: "bold", color: corSite2, marginTop: "4px" }}>{formatarValor(totalSite2)}</div>
                </div>
              )}
            </div>
          )}

          <div style={{ padding: "20px", borderRadius: "6px", backgroundColor: "#ffffff", border: "1px solid #dee2e6", boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px", flexWrap: "wrap", gap: "10px" }}>
              <div>
                <h3 style={{ margin: 0, fontSize: "16px", color: "#222" }}>
                  Evolução Mensal — {contaSelecionada} ({metrica === "kwh" ? "kWh" : "R$"})
                </h3>
                <div style={{ fontSize: "12px", color: "#666" }}>Passe o mouse sobre os pontos da linha para ver os valores exatos</div>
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
                  {[0, 0.25, 0.5, 0.75, 1].map((fator, idx) => {
                    const y = margemTopo + areaUtilAltura * (1 - fator);
                    return <line key={idx} x1={margemEsq} y1={y} x2={larguraSvg - margemDir} y2={y} stroke={fator === 0 ? "#bbb" : "#eee"} strokeWidth="1" />;
                  })}
                  {pontosSite1.map((p, idx) => (
                    <text key={idx} x={p.x} y={alturaSvg - 10} textAnchor="middle" fontSize="12" fontWeight="bold" fill="#555">{p.mes}</text>
                  ))}
                  {site1 && (
                    <>
                      <polyline fill="none" stroke={corSite1} strokeWidth="3" points={linhaSite1} />
                      {pontosSite1.map((p, idx) => (
                        <g key={idx} style={{ cursor: "pointer" }}>
                          <title>{`${p.mes}/${anoCorrente} - ${site1}: ${formatarValor(p.valor)}`}</title>
                          <circle cx={p.x} cy={p.y} r="5" fill={corSite1} stroke="#fff" strokeWidth="2" />
                          {p.valor > 0 && (
                            <text x={p.x} y={p.y + offsetsRotulos[idx].offset1} textAnchor="middle" fontSize="11" fontWeight="bold" fill={corSite1} stroke="#ffffff" strokeWidth="3" paintOrder="stroke">
                              {formatarCurto(p.valor)}
                            </text>
                          )}
                        </g>
                      ))}
                    </>
                  )}
                  {site2 && (
                    <>
                      <polyline fill="none" stroke={corSite2} strokeWidth="3" points={linhaSite2} />
                      {pontosSite2.map((p, idx) => (
                        <g key={idx} style={{ cursor: "pointer" }}>
                          <title>{`${p.mes}/${anoCorrente} - ${site2}: ${formatarValor(p.valor)}`}</title>
                          <circle cx={p.x} cy={p.y} r="5" fill={corSite2} stroke="#fff" strokeWidth="2" />
                          {p.valor > 0 && (
                            <text x={p.x} y={p.y + offsetsRotulos[idx].offset2} textAnchor="middle" fontSize="11" fontWeight="bold" fill={corSite2} stroke="#ffffff" strokeWidth="3" paintOrder="stroke">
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
      )}
      {/* SUB-ABA 2: CUSTO TOTAL DOS SITES (R$) - DO MAIS ECONÔMICO PARA O MAIS CARO */}
      {subAba === "custos_sites" && (
        <div style={{ padding: "20px", borderRadius: "6px", backgroundColor: "#ffffff", border: "1px solid #dee2e6", boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }}>
          <div style={{ marginBottom: "15px" }}>
            <h3 style={{ margin: 0, fontSize: "16px", color: "#222" }}>
              Custo Total Acumulado por Site ({anoCorrente}) — Do mais econômico para o mais caro
            </h3>
            <div style={{ fontSize: "12px", color: "#666", marginTop: "4px" }}>
              Soma todas as despesas lançadas no site (Energia, Aluguel, Técnico, Internet, etc.) • Média por site:{" "}
              <strong>{formatarMoeda(mediaCustoTotal)}</strong>
            </div>
          </div>

          {rankingCustoTotal.length === 0 ? (
            <p style={{ color: "#777", fontSize: "14px", padding: "15px 0" }}>
              Cadastre a <strong>Potência (W)</strong> dos transmissores em <strong>Cadastros → Áreas</strong> para listar os sites aqui.
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {rankingCustoTotal.map((site) => {
                const larguraBarra = (site.custoTotal / maiorCustoTotal) * 100;
                const acimaDaMedia = site.custoTotal > mediaCustoTotal;
                const corBarra = acimaDaMedia ? "#fd7e14" : "#0056b3";

                return (
                  <div
                    key={site.id}
                    title={`${site.nome} (${site.potenciaW.toLocaleString("pt-BR")} W)\nCusto Total ${anoCorrente}: ${formatarMoeda(site.custoTotal)}\nMeses com lançamento: ${site.mesesAtivos}\nMédia Mensal: ${formatarMoeda(site.custoMedioMensal)}/mês`}
                    style={{ cursor: "pointer" }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", marginBottom: "4px" }}>
                      <span>
                        <strong>{site.nome}</strong>{" "}
                        <span style={{ color: "#666", fontSize: "12px" }}>
                          ({site.potenciaW.toLocaleString("pt-BR")} W)
                        </span>
                      </span>
                      <span style={{ fontWeight: "bold", color: corBarra }}>
                        {formatarMoeda(site.custoTotal)}
                      </span>
                    </div>
                    <div style={{ width: "100%", height: "15px", backgroundColor: "#e9ecef", borderRadius: "7px", overflow: "hidden" }}>
                      <div
                        style={{
                          width: `${Math.min(larguraBarra, 100)}%`,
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

              <div style={{ display: "flex", gap: "16px", fontSize: "12px", color: "#555", marginTop: "8px" }}>
                <span style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                  <span style={{ width: "10px", height: "10px", backgroundColor: "#0056b3", display: "inline-block", borderRadius: "2px" }}></span>
                  Abaixo ou na média de gasto ({formatarMoeda(mediaCustoTotal)})
                </span>
                <span style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                  <span style={{ width: "10px", height: "10px", backgroundColor: "#fd7e14", display: "inline-block", borderRadius: "2px" }}></span>
                  Acima da média de gasto
                </span>
              </div>
            </div>
          )}
        </div>
      )}
      {/* SUB-ABA 3: EFICIÊNCIA DOS SITES (%) - CUSTO TOTAL / POTÊNCIA DO TRANSMISSOR */}
      {subAba === "eficiencia" && (
        <div style={{ padding: "20px", borderRadius: "6px", backgroundColor: "#ffffff", border: "1px solid #dee2e6", boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }}>
          <div style={{ marginBottom: "15px" }}>
            <h3 style={{ margin: 0, fontSize: "16px", color: "#222" }}>
              Eficiência Operacional dos Sites (% relativo à Média da Rede — {anoCorrente})
            </h3>
            <div style={{ fontSize: "12px", color: "#666", marginTop: "4px" }}>
              Baseado no <strong>Custo Mensal Total ÷ Potência do Transmissor</strong> (<strong>100% = média da rede</strong>) • Passe o mouse sobre a barra para ver detalhes
            </div>
          </div>

          {rankingEficienciaPct.length === 0 ? (
            <p style={{ color: "#777", fontSize: "14px", padding: "15px 0" }}>
              Cadastre a <strong>Potência (W)</strong> dos transmissores em <strong>Cadastros → Áreas</strong> para visualizar a eficiência dos sites.
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {rankingEficienciaPct.map((site) => {
                const larguraBarra = (site.percentualMedia / maiorPctEficiencia) * 100;
                const acimaDaMedia = site.percentualMedia > 100;
                const corBarra = acimaDaMedia ? "#fd7e14" : "#28a745";

                return (
                  <div
                    key={site.id}
                    title={`${site.nome} (${site.potenciaW.toLocaleString("pt-BR")} W)\nCusto Total ${anoCorrente}: ${formatarMoeda(site.custoTotal)} (${site.mesesAtivos} meses)\nCusto Médio Mensal: ${formatarMoeda(site.custoMedioMensal)}/mês\nCusto por Potência: ${formatarMoeda(site.custoMensalPorKw)}/kW ao mês\nÍndice: ${site.percentualMedia.toFixed(1)}% da média`}
                    style={{ cursor: "pointer" }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", marginBottom: "4px" }}>
                      <span>
                        <strong>{site.nome}</strong>{" "}
                        <span style={{ color: "#666", fontSize: "12px" }}>
                          ({site.potenciaW.toLocaleString("pt-BR")} W)
                        </span>
                      </span>
                      <span style={{ fontWeight: "bold", color: corBarra }}>
                        {site.percentualMedia.toFixed(1)}% {acimaDaMedia ? "(Acima da média)" : "(Eficiente)"}
                      </span>
                    </div>
                    <div style={{ width: "100%", height: "15px", backgroundColor: "#e9ecef", borderRadius: "7px", overflow: "hidden" }}>
                      <div
                        style={{
                          width: `${Math.min(larguraBarra, 100)}%`,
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

              <div style={{ display: "flex", gap: "16px", fontSize: "12px", color: "#555", marginTop: "8px" }}>
                <span style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                  <span style={{ width: "10px", height: "10px", backgroundColor: "#28a745", display: "inline-block", borderRadius: "2px" }}></span>
                  Abaixo de 100% (Menor custo por Watt que a média da rede)
                </span>
                <span style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                  <span style={{ width: "10px", height: "10px", backgroundColor: "#fd7e14", display: "inline-block", borderRadius: "2px" }}></span>
                  Acima de 100% (Maior custo por Watt que a média da rede)
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUB-ABA 4: ANÁLISE GERAL DE CUSTOS */}
      {subAba === "outros" && (
        <div style={{ padding: "20px", borderRadius: "6px", backgroundColor: "#ffffff", border: "1px solid #dee2e6", boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }}>
          <div style={{ marginBottom: "15px" }}>
            <h3 style={{ margin: 0, fontSize: "16px", color: "#222" }}>
              Participação por Área Principal no Orçamento ({anoCorrente})
            </h3>
            <div style={{ fontSize: "12px", color: "#666", marginTop: "4px" }}>
              Total lançado no ano corrente: <strong>{formatarMoeda(totalAnoGeral)}</strong>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            {custosPorDiretoria.map((dir) => {
              const pct = totalAnoGeral > 0 ? (dir.total / totalAnoGeral) * 100 : 0;
              return (
                <div key={dir.id}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", marginBottom: "4px" }}>
                    <strong>{dir.codigo} - {dir.nome}</strong>
                    <span>
                      <strong>{formatarMoeda(dir.total)}</strong> ({pct.toFixed(1)}%)
                    </span>
                  </div>
                  <div style={{ width: "100%", height: "14px", backgroundColor: "#e9ecef", borderRadius: "7px", overflow: "hidden" }}>
                    <div
                      style={{
                        width: `${Math.min(pct, 100)}%`,
                        height: "100%",
                        backgroundColor: "#17a2b8",
                        borderRadius: "7px",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default GraficosPage;
