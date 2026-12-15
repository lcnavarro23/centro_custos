import { useState } from "react";

function RelatoriosPage({ areasCadastradas = [], contas = [], lancamentos = [] }) {
  const [tipoRelatorio, setTipoRelatorio] = useState("areas");
  const [dataInicio, setDataInicio] = useState("");
  const [dataFim, setDataFim] = useState("");
  const [filtroArea, setFiltroArea] = useState("");
  const [filtroConta, setFiltroConta] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("Todos");
  const [ordenacao, setOrdenacao] = useState("area_conta_data");
  const [exibirRelatorioPDF, setExibirRelatorioPDF] = useState(false);

  function normalizarData(dataStr) {
    if (!dataStr) return "";
    const limpa = String(dataStr).trim().split("T")[0];
    if (limpa.includes("/")) {
      const [dia, mes, ano] = limpa.split("/");
      return `${ano}-${mes.padStart(2, "0")}-${dia.padStart(2, "0")}`;
    }
    const partes = limpa.split("-");
    if (partes.length === 3 && partes[0].length === 2) {
      return `${partes[2]}-${partes[1]}-${partes[0]}`;
    }
    return limpa;
  }

  function extrairNome(texto) {
    if (!texto) return "";
    return texto.includes(" - ") ? texto.split(" - ").slice(1).join(" - ") : texto;
  }

  const lancamentosFiltrados = lancamentos
    .filter((item) => {
      const dataItem = normalizarData(item.data);
      if (dataInicio && (!dataItem || dataItem < dataInicio)) return false;
      if (dataFim && (!dataItem || dataItem > dataFim)) return false;
      if (filtroArea && !item.centroCusto.startsWith(filtroArea)) return false;
      if (filtroConta && !item.conta.startsWith(filtroConta)) return false;
      if (filtroStatus !== "Todos" && item.status !== filtroStatus) return false;
      return true;
    })
    .sort((a, b) => {
      const dataA = normalizarData(a.data);
      const dataB = normalizarData(b.data);
      const areaA = extrairNome(a.centroCusto);
      const areaB = extrairNome(b.centroCusto);
      const contaA = extrairNome(a.conta);
      const contaB = extrairNome(b.conta);
      const valorA = Number(a.valor || 0);
      const valorB = Number(b.valor || 0);

      if (ordenacao === "area_conta_data") {
        return (
          areaA.localeCompare(areaB, "pt-BR") ||
          contaA.localeCompare(contaB, "pt-BR") ||
          dataA.localeCompare(dataB)
        );
      }

      if (ordenacao === "data_asc") {
        return dataA.localeCompare(dataB) || areaA.localeCompare(areaB, "pt-BR") || a.descricao.localeCompare(b.descricao, "pt-BR");
      }
      if (ordenacao === "data_desc") {
        return dataB.localeCompare(dataA) || areaA.localeCompare(areaB, "pt-BR") || a.descricao.localeCompare(b.descricao, "pt-BR");
      }
      if (ordenacao === "area_asc") {
        return areaA.localeCompare(areaB, "pt-BR") || dataA.localeCompare(dataB);
      }
      if (ordenacao === "conta_asc") {
        return contaA.localeCompare(contaB, "pt-BR") || dataA.localeCompare(dataB);
      }
      if (ordenacao === "valor_desc") {
        return valorB - valorA || dataA.localeCompare(dataB);
      }
      if (ordenacao === "valor_asc") {
        return valorA - valorB || dataA.localeCompare(dataB);
      }
      return 0;
    });

  const totalGeral = lancamentosFiltrados.reduce((acc, item) => acc + Number(item.valor || 0), 0);

  const resumoPorArea = [...areasCadastradas]
    .sort((a, b) => a.codigo.localeCompare(b.codigo, "pt-BR", { numeric: true }))
    .map((area) => {
      const total = lancamentosFiltrados
        .filter((item) => {
          const codLancamento = item.centroCusto.split(" - ")[0];
          return codLancamento === area.codigo || codLancamento.startsWith(area.codigo + ".");
        })
        .reduce((acc, item) => acc + Number(item.valor || 0), 0);
      return { ...area, total };
    })
    .filter((area) => area.total > 0);

  const resumoPorConta = [...contas]
    .sort((a, b) => a.codigo.localeCompare(b.codigo, "pt-BR", { numeric: true }))
    .map((conta) => {
      const total = lancamentosFiltrados
        .filter((item) => {
          const codLancamento = item.conta.split(" - ")[0];
          return codLancamento === conta.codigo || codLancamento.startsWith(conta.codigo + ".");
        })
        .reduce((acc, item) => acc + Number(item.valor || 0), 0);
      return { ...conta, total };
    })
    .filter((conta) => conta.total > 0);

  function formatarMoeda(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

  function formatarDataBR(dataISO) {
    const normalizada = normalizarData(dataISO);
    if (!normalizada) return "";
    const [ano, mes, dia] = normalizada.split("-");
    return `${dia}/${mes}/${ano}`;
  }

  function obterTextoPeriodo() {
    if (dataInicio && dataFim) return `Período: ${formatarDataBR(dataInicio)} a ${formatarDataBR(dataFim)}`;
    if (dataInicio) return `Período: A partir de ${formatarDataBR(dataInicio)}`;
    if (dataFim) return `Período: Até ${formatarDataBR(dataFim)}`;
    return "Período: Todos os lançamentos";
  }

  const titulosRelatorio = {
    areas: "RELATÓRIO DE CUSTOS POR ÁREA / SUBÁREA (HIERÁRQUICO)",
    contas: "RELATÓRIO DE CUSTOS POR CONTA / GRUPO (HIERÁRQUICO)",
    detalhado: "RELATÓRIO DE LANÇAMENTOS DETALHADOS",
  };
  return (
    <div>
      <h2>Relatórios de Custos</h2>

      <div style={{ marginBottom: "15px", display: "flex", gap: "8px", flexWrap: "wrap" }}>
        <button
          onClick={() => setTipoRelatorio("areas")}
          style={{ fontWeight: tipoRelatorio === "areas" ? "bold" : "normal" }}
        >
          Por Área / Subárea (Hierárquico)
        </button>
        <button
          onClick={() => setTipoRelatorio("contas")}
          style={{ fontWeight: tipoRelatorio === "contas" ? "bold" : "normal" }}
        >
          Por Conta / Grupo (Hierárquico)
        </button>
        <button
          onClick={() => setTipoRelatorio("detalhado")}
          style={{ fontWeight: tipoRelatorio === "detalhado" ? "bold" : "normal" }}
        >
          Lançamentos Detalhados
        </button>
        <button
          onClick={() => setExibirRelatorioPDF(true)}
          style={{
            marginLeft: "auto",
            backgroundColor: "#198754",
            color: "#fff",
            border: "none",
            padding: "8px 14px",
            borderRadius: "4px",
            cursor: "pointer",
            fontWeight: "bold",
          }}
        >
          📄 Relatório PDF
        </button>
      </div>

      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "15px", padding: "10px", backgroundColor: "#f4f6f8", borderRadius: "4px" }}>
        <div>
          <label style={{ display: "block", fontSize: "12px" }}>Data Inicial</label>
          <input type="date" value={dataInicio} onChange={(e) => setDataInicio(e.target.value)} />
        </div>
        <div>
          <label style={{ display: "block", fontSize: "12px" }}>Data Final</label>
          <input type="date" value={dataFim} onChange={(e) => setDataFim(e.target.value)} />
        </div>
        <div>
          <label style={{ display: "block", fontSize: "12px" }}>Filtrar Área</label>
          <select value={filtroArea} onChange={(e) => setFiltroArea(e.target.value)}>
            <option value="">Todas as Áreas</option>
            {[...areasCadastradas]
              .sort((a, b) => a.codigo.localeCompare(b.codigo, "pt-BR", { numeric: true }))
              .map((a) => (
                <option key={a.id} value={a.codigo}>
                  {a.codigo} - {a.nome}
                </option>
              ))}
          </select>
        </div>
        <div>
          <label style={{ display: "block", fontSize: "12px" }}>Filtrar Conta</label>
          <select value={filtroConta} onChange={(e) => setFiltroConta(e.target.value)}>
            <option value="">Todas as Contas</option>
            {[...contas]
              .sort((a, b) => a.codigo.localeCompare(b.codigo, "pt-BR", { numeric: true }))
              .map((c) => (
                <option key={c.id} value={c.codigo}>
                  {c.codigo} - {c.descricao}
                </option>
              ))}
          </select>
        </div>
        <div>
          <label style={{ display: "block", fontSize: "12px" }}>Status</label>
          <select value={filtroStatus} onChange={(e) => setFiltroStatus(e.target.value)}>
            <option value="Todos">Todos</option>
            <option value="Pago">Pago</option>
            <option value="Pendente">Pendente</option>
          </select>
        </div>
        {tipoRelatorio === "detalhado" && (
          <div>
            <label style={{ display: "block", fontSize: "12px" }}>Ordenar por</label>
            <select value={ordenacao} onChange={(e) => setOrdenacao(e.target.value)}>
              <option value="area_conta_data">Área → Conta → Data (Padrão)</option>
              <option value="data_asc">Data (Mais antiga → Recente)</option>
              <option value="data_desc">Data (Mais recente → Antiga)</option>
              <option value="area_asc">Área (A → Z)</option>
              <option value="conta_asc">Conta (A → Z)</option>
              <option value="valor_desc">Valor (Maior → Menor)</option>
              <option value="valor_asc">Valor (Menor → Maior)</option>
            </select>
          </div>
        )}
      </div>

      <h4>Total no Período / Filtro: {formatarMoeda(totalGeral)}</h4>

      {tipoRelatorio === "areas" && (
        <table border="1" cellPadding="8" style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
          <thead>
            <tr style={{ backgroundColor: "#eee" }}>
              <th>Código</th>
              <th>Área / Subárea</th>
              <th style={{ textAlign: "right" }}>Total Acumulado</th>
            </tr>
          </thead>
          <tbody>
            {resumoPorArea.length === 0 ? (
              <tr><td colSpan="3">Nenhum lançamento encontrado para os filtros selecionados.</td></tr>
            ) : (
              resumoPorArea.map((a) => (
                <tr key={a.id} style={{ fontWeight: a.codigo.split(".").length <= 3 ? "bold" : "normal" }}>
                  <td>{a.codigo}</td>
                  <td>{a.nome}</td>
                  <td style={{ textAlign: "right" }}>{formatarMoeda(a.total)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}

      {tipoRelatorio === "contas" && (
        <table border="1" cellPadding="8" style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
          <thead>
            <tr style={{ backgroundColor: "#eee" }}>
              <th>Código</th>
              <th>Conta / Grupo</th>
              <th>Classe</th>
              <th style={{ textAlign: "right" }}>Total Acumulado</th>
            </tr>
          </thead>
          <tbody>
            {resumoPorConta.length === 0 ? (
              <tr><td colSpan="4">Nenhum lançamento encontrado para os filtros selecionados.</td></tr>
            ) : (
              resumoPorConta.map((c) => (
                <tr key={c.id} style={{ fontWeight: c.classe === "Sintética" ? "bold" : "normal" }}>
                  <td>{c.codigo}</td>
                  <td>{c.descricao}</td>
                  <td>{c.classe}</td>
                  <td style={{ textAlign: "right" }}>{formatarMoeda(c.total)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}

      {tipoRelatorio === "detalhado" && (
        <table border="1" cellPadding="8" style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
          <thead>
            <tr style={{ backgroundColor: "#eee" }}>
              <th>Data</th>
              <th>Descrição</th>
              <th>Área</th>
              <th>Conta</th>
              <th>Status</th>
              <th style={{ textAlign: "right" }}>Valor</th>
            </tr>
          </thead>
          <tbody>
            {lancamentosFiltrados.length === 0 ? (
              <tr><td colSpan="6">Nenhum lançamento encontrado para os filtros selecionados.</td></tr>
            ) : (
              lancamentosFiltrados.map((l) => (
                <tr key={l.id}>
                  <td>{formatarDataBR(l.data)}</td>
                  <td>{l.descricao}</td>
                  <td>{extrairNome(l.centroCusto)}</td>
                  <td>{extrairNome(l.conta)}</td>
                  <td>{l.status}</td>
                  <td style={{ textAlign: "right" }}>{formatarMoeda(l.valor)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
      {exibirRelatorioPDF && (
        <div
          id="area-impressao-relatorio"
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "#525659",
            zIndex: 10000,
            overflowY: "auto",
            padding: "20px",
          }}
        >
          <style>{`
            @media print {
              @page { size: A4 portrait; margin: 10mm; }
              html, body, #root { height: auto !important; overflow: visible !important; margin: 0 !important; padding: 0 !important; }
              #root > div > *:not(#area-impressao-relatorio) { display: none !important; }
              #area-impressao-relatorio {
                position: static !important;
                width: 100% !important;
                height: auto !important;
                background: #fff !important;
                padding: 0 !important;
                margin: 0 !important;
                overflow: visible !important;
              }
              .barra-acoes-pdf-rel { display: none !important; }
              .folha-a4-relatorio {
                box-shadow: none !important;
                margin: 0 !important;
                width: 100% !important;
                max-width: 100% !important;
                min-height: auto !important;
                padding: 0 !important;
              }
              table { page-break-inside: auto; width: 100%; border-collapse: collapse; }
              thead { display: table-header-group; }
              tr { page-break-inside: avoid; page-break-after: auto; }
            }
          `}</style>

          <div
            className="barra-acoes-pdf-rel"
            style={{
              maxWidth: "210mm",
              margin: "0 auto 14px auto",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              backgroundColor: "#222",
              color: "#fff",
              padding: "10px 16px",
              borderRadius: "6px",
            }}
          >
            <span style={{ fontSize: "14px" }}>
              Pré-visualização do Relatório Financeiro (Formato A4)
            </span>
            <div style={{ display: "flex", gap: "10px" }}>
              <button
                type="button"
                              onClick={() => {
                  const conteudo = document.querySelector(".folha-a4-relatorio").innerHTML;
                  const janela = window.open("", "_blank", "width=900,height=700");
                  janela.document.write(`
                    <html>
                      <head>
                        <title>Relatório IDTV</title>
                        <style>
                          @page { size: A4 portrait; margin: 10mm; }
                          @media screen { body { display: none; } }
                          @media print { body { display: block; } }
                          body { font-family: Arial, sans-serif; color: #000; margin: 0; padding: 0; }
                          table { width: 100%; border-collapse: collapse; page-break-inside: auto; }
                          thead { display: table-header-group; }
                          tr { page-break-inside: avoid; page-break-after: auto; }
                        </style>
                      </head>
                      <body>${conteudo}</body>
                    </html>
                  `);
                  janela.document.close();
                  janela.focus();
                  setTimeout(() => { janela.print(); janela.close(); }, 300);
                }}

                style={{
                  padding: "8px 16px",
                  backgroundColor: "#0d6efd",
                  color: "#fff",
                  border: "none",
                  borderRadius: "4px",
                  fontWeight: "bold",
                  cursor: "pointer",
                }}
              >
                🖨️ Salvar em PDF / Imprimir
              </button>
              <button
                type="button"
                onClick={() => setExibirRelatorioPDF(false)}
                style={{
                  padding: "8px 14px",
                  backgroundColor: "#dc3545",
                  color: "#fff",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                }}
              >
                Fechar
              </button>
            </div>
          </div>

          <div
            className="folha-a4-relatorio"
            style={{
              width: "210mm",
              minHeight: "297mm",
              margin: "0 auto",
              backgroundColor: "#fff",
              padding: "15mm",
              boxShadow: "0 4px 20px rgba(0,0,0,0.4)",
              boxSizing: "border-box",
              color: "#000",
              fontFamily: "Arial, sans-serif",
            }}
          >
            {tipoRelatorio === "areas" && (
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "11px" }}>
                <thead>
                  <tr>
                    <th colSpan="3" style={{ border: "none", paddingBottom: "12px", textAlign: "left", fontWeight: "normal" }}>
                      <div style={{ borderBottom: "2px solid #003366", paddingBottom: "8px", display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                        <div>
                          <div style={{ color: "#003366", fontSize: "16px", fontWeight: "bold" }}>IDTV — {titulosRelatorio[tipoRelatorio]}</div>
                          <div style={{ fontSize: "11px", color: "#444", marginTop: "3px" }}>
                            <strong>{obterTextoPeriodo()}</strong> | <strong>Status:</strong> {filtroStatus}
                          </div>
                        </div>
                        <div style={{ textAlign: "right", fontSize: "11px", color: "#555" }}>
                          <div><strong>Emissão:</strong> {new Date().toLocaleDateString("pt-BR")}</div>
                          <div style={{ fontSize: "12px", color: "#003366", fontWeight: "bold" }}>Total Geral: {formatarMoeda(totalGeral)}</div>
                        </div>
                      </div>
                    </th>
                  </tr>
                  <tr style={{ backgroundColor: "#003366", color: "#fff" }}>
                    <th style={{ border: "1px solid #ccc", padding: "6px", textAlign: "left" }}>Código</th>
                    <th style={{ border: "1px solid #ccc", padding: "6px", textAlign: "left" }}>Área / Subárea</th>
                    <th style={{ border: "1px solid #ccc", padding: "6px", textAlign: "right" }}>Total Acumulado</th>
                  </tr>
                </thead>
                <tbody>
                  {resumoPorArea.map((a, idx) => (
                    <tr
                      key={a.id}
                      style={{
                        backgroundColor: idx % 2 === 0 ? "#fff" : "#f8f9fa",
                        fontWeight: a.codigo.split(".").length <= 3 ? "bold" : "normal",
                      }}
                    >
                      <td style={{ border: "1px solid #ccc", padding: "6px" }}>{a.codigo}</td>
                      <td style={{ border: "1px solid #ccc", padding: "6px" }}>{a.nome}</td>
                      <td style={{ border: "1px solid #ccc", padding: "6px", textAlign: "right" }}>{formatarMoeda(a.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {tipoRelatorio === "contas" && (
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "11px" }}>
                <thead>
                  <tr>
                    <th colSpan="4" style={{ border: "none", paddingBottom: "12px", textAlign: "left", fontWeight: "normal" }}>
                      <div style={{ borderBottom: "2px solid #003366", paddingBottom: "8px", display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                        <div>
                          <div style={{ color: "#003366", fontSize: "16px", fontWeight: "bold" }}>IDTV — {titulosRelatorio[tipoRelatorio]}</div>
                          <div style={{ fontSize: "11px", color: "#444", marginTop: "3px" }}>
                            <strong>{obterTextoPeriodo()}</strong> | <strong>Status:</strong> {filtroStatus}
                          </div>
                        </div>
                        <div style={{ textAlign: "right", fontSize: "11px", color: "#555" }}>
                          <div><strong>Emissão:</strong> {new Date().toLocaleDateString("pt-BR")}</div>
                          <div style={{ fontSize: "12px", color: "#003366", fontWeight: "bold" }}>Total Geral: {formatarMoeda(totalGeral)}</div>
                        </div>
                      </div>
                    </th>
                  </tr>
                  <tr style={{ backgroundColor: "#003366", color: "#fff" }}>
                    <th style={{ border: "1px solid #ccc", padding: "6px", textAlign: "left" }}>Código</th>
                    <th style={{ border: "1px solid #ccc", padding: "6px", textAlign: "left" }}>Conta / Grupo</th>
                    <th style={{ border: "1px solid #ccc", padding: "6px", textAlign: "left" }}>Classe</th>
                    <th style={{ border: "1px solid #ccc", padding: "6px", textAlign: "right" }}>Total Acumulado</th>
                  </tr>
                </thead>
                <tbody>
                  {resumoPorConta.map((c, idx) => (
                    <tr
                      key={c.id}
                      style={{
                        backgroundColor: idx % 2 === 0 ? "#fff" : "#f8f9fa",
                        fontWeight: c.classe === "Sintética" ? "bold" : "normal",
                      }}
                    >
                      <td style={{ border: "1px solid #ccc", padding: "6px" }}>{c.codigo}</td>
                      <td style={{ border: "1px solid #ccc", padding: "6px" }}>{c.descricao}</td>
                      <td style={{ border: "1px solid #ccc", padding: "6px" }}>{c.classe}</td>
                      <td style={{ border: "1px solid #ccc", padding: "6px", textAlign: "right" }}>{formatarMoeda(c.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {tipoRelatorio === "detalhado" && (
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "11px" }}>
                <thead>
                  <tr>
                    <th colSpan="6" style={{ border: "none", paddingBottom: "12px", textAlign: "left", fontWeight: "normal" }}>
                      <div style={{ borderBottom: "2px solid #003366", paddingBottom: "8px", display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                        <div>
                          <div style={{ color: "#003366", fontSize: "16px", fontWeight: "bold" }}>IDTV — {titulosRelatorio[tipoRelatorio]}</div>
                          <div style={{ fontSize: "11px", color: "#444", marginTop: "3px" }}>
                            <strong>{obterTextoPeriodo()}</strong> | <strong>Status:</strong> {filtroStatus}
                          </div>
                        </div>
                        <div style={{ textAlign: "right", fontSize: "11px", color: "#555" }}>
                          <div><strong>Emissão:</strong> {new Date().toLocaleDateString("pt-BR")}</div>
                          <div style={{ fontSize: "12px", color: "#003366", fontWeight: "bold" }}>Total Geral: {formatarMoeda(totalGeral)}</div>
                        </div>
                      </div>
                    </th>
                  </tr>
                  <tr style={{ backgroundColor: "#003366", color: "#fff" }}>
                    <th style={{ border: "1px solid #ccc", padding: "6px", textAlign: "left" }}>Data</th>
                    <th style={{ border: "1px solid #ccc", padding: "6px", textAlign: "left" }}>Descrição</th>
                    <th style={{ border: "1px solid #ccc", padding: "6px", textAlign: "left" }}>Área</th>
                    <th style={{ border: "1px solid #ccc", padding: "6px", textAlign: "left" }}>Conta</th>
                    <th style={{ border: "1px solid #ccc", padding: "6px", textAlign: "left" }}>Status</th>
                    <th style={{ border: "1px solid #ccc", padding: "6px", textAlign: "right" }}>Valor</th>
                  </tr>
                </thead>
                <tbody>
                  {lancamentosFiltrados.map((l, idx) => (
                    <tr key={l.id} style={{ backgroundColor: idx % 2 === 0 ? "#fff" : "#f8f9fa" }}>
                      <td style={{ border: "1px solid #ccc", padding: "6px" }}>{formatarDataBR(l.data)}</td>
                      <td style={{ border: "1px solid #ccc", padding: "6px" }}>{l.descricao}</td>
                      <td style={{ border: "1px solid #ccc", padding: "6px" }}>{extrairNome(l.centroCusto)}</td>
                      <td style={{ border: "1px solid #ccc", padding: "6px" }}>{extrairNome(l.conta)}</td>
                      <td style={{ border: "1px solid #ccc", padding: "6px" }}>{l.status}</td>
                      <td style={{ border: "1px solid #ccc", padding: "6px", textAlign: "right" }}>{formatarMoeda(l.valor)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            <div
              style={{
                marginTop: "24px",
                paddingTop: "10px",
                borderTop: "1px solid #ccc",
                display: "flex",
                justifyContent: "space-between",
                fontSize: "11px",
                color: "#555",
              }}
            >
              <span>Documento gerado eletronicamente pelo Sistema de Gestão IDTV</span>
              <span>Total Geral: {formatarMoeda(totalGeral)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default RelatoriosPage;
