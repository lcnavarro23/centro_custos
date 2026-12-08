import { useState } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

function RelatoriosPage({ areasCadastradas = [], contas = [], lancamentos = [] }) {
  const [tipoRelatorio, setTipoRelatorio] = useState("areas");
  const [dataInicio, setDataInicio] = useState("");
  const [dataFim, setDataFim] = useState("");
  const [filtroArea, setFiltroArea] = useState("");
  const [filtroConta, setFiltroConta] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("Todos");
  const [ordenacao, setOrdenacao] = useState("area_conta_data");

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
    if (dataInicio && dataFim) {
      return `Período: ${formatarDataBR(dataInicio)} a ${formatarDataBR(dataFim)}`;
    }
    if (dataInicio) {
      return `Período: A partir de ${formatarDataBR(dataInicio)}`;
    }
    if (dataFim) {
      return `Período: Até ${formatarDataBR(dataFim)}`;
    }
    return "Período: Todos os lançamentos";
  }

  function exportarPDF() {
    const doc = new jsPDF();
    const titulosRelatorio = {
      areas: "Relatório por Área / Subárea (Hierárquico)",
      contas: "Relatório por Conta / Grupo (Hierárquico)",
      detalhado: "Relatório de Lançamentos Detalhados",
    };

    doc.setFontSize(14);
    doc.text(`Gestão IDTV - ${titulosRelatorio[tipoRelatorio]}`, 14, 15);
    doc.setFontSize(10);
    doc.text(obterTextoPeriodo(), 14, 22);
    doc.text(`Total Geral: ${formatarMoeda(totalGeral)}`, 14, 28);

    if (tipoRelatorio === "areas") {
      autoTable(doc, {
        startY: 34,
        styles: { fontSize: 9, cellPadding: 2.5 },
        headStyles: { fillColor: [22, 119, 179] },
        columnStyles: {
          0: { cellWidth: 32 },
          2: { halign: "right", cellWidth: 42 },
        },
        head: [["Código", "Área / Subárea", "Total Acumulado"]],
        body: resumoPorArea.map((a) => [a.codigo, a.nome, formatarMoeda(a.total)]),
        foot: [["", "TOTAL GERAL", formatarMoeda(totalGeral)]],
        footStyles: { fillColor: "#e6e6e6", textColor: "#000000", fontStyle: "bold" },

        didParseCell: (data) => {
          if (data.section === "body") {
            const area = resumoPorArea[data.row.index];
            if (area && area.codigo.split(".").length <= 3) {
              data.cell.styles.fontStyle = "bold";
            }
          }
        },
      });
    } else if (tipoRelatorio === "contas") {
      autoTable(doc, {
        startY: 34,
        styles: { fontSize: 9, cellPadding: 2.5 },
        headStyles: { fillColor: [22, 119, 179] },
        columnStyles: {
          0: { cellWidth: 28 },
          2: { cellWidth: 28 },
          3: { halign: "right", cellWidth: 42 },
        },
        head: [["Código", "Conta / Grupo", "Classe", "Total Acumulado"]],
        body: resumoPorConta.map((c) => [c.codigo, c.descricao, c.classe, formatarMoeda(c.total)]),
        foot: [["", "", "TOTAL GERAL", formatarMoeda(totalGeral)]],
        footStyles: { fillColor: "#e6e6e6", textColor: "#000000", fontStyle: "bold" },

        didParseCell: (data) => {
          if (data.section === "body") {
            const conta = resumoPorConta[data.row.index];
            if (conta && conta.classe === "Sintética") {
              data.cell.styles.fontStyle = "bold";
            }
          }
        },
      });
    } else {
      autoTable(doc, {
        startY: 34,
        styles: { fontSize: 8.5, cellPadding: 2 },
        headStyles: { fillColor: [22, 119, 179] },
        columnStyles: {
          0: { cellWidth: 22 },
          4: { cellWidth: 18 },
          5: { halign: "right", cellWidth: 28 },
        },
        head: [["Data", "Descrição", "Área", "Conta", "Status", "Valor"]],
        body: lancamentosFiltrados.map((l) => [
          formatarDataBR(l.data),
          l.descricao,
          extrairNome(l.centroCusto),
          extrairNome(l.conta),
          l.status,
          formatarMoeda(l.valor),
        ]),
        foot: [["", "", "", "", "TOTAL", formatarMoeda(totalGeral)]],
        footStyles: { fillColor: "#e6e6e6", textColor: "#000000", fontStyle: "bold" },

      });
    }

    doc.save(`relatorio-custos-${tipoRelatorio}.pdf`);
  }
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
          onClick={exportarPDF}
          style={{ marginLeft: "auto", backgroundColor: "#0056b3", color: "#fff", border: "none", padding: "6px 12px", borderRadius: "4px", cursor: "pointer" }}
        >
          Exportar PDF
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
    </div>
  );
}

export default RelatoriosPage;
