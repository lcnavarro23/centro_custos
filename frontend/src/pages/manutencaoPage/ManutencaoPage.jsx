import { useState, useEffect } from "react";

function somarMesesNaData(dataIso, meses) {
  if (!dataIso) return "";
  const partes = String(dataIso).split("-");
  if (partes.length !== 3) return "";
  const ano = Number(partes[0]);
  const mes = Number(partes[1]) - 1;
  const dia = Number(partes[2]);
  const data = new Date(ano, mes + Number(meses || 0), dia);
  const yyyy = data.getFullYear();
  const mm = String(data.getMonth() + 1).padStart(2, "0");
  const dd = String(data.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function formatarDataBr(dataIso) {
  if (!dataIso) return "";
  const partes = String(dataIso).split("-");
  if (partes.length !== 3) return dataIso;
  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function situacaoPrazo(proximaData, status) {
  if (status === "Concluída" || status === "Cancelada") return status;
  if (!proximaData) return "Agendada";
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const partes = String(proximaData).split("-");
  if (partes.length !== 3) return status;
  const alvo = new Date(Number(partes[0]), Number(partes[1]) - 1, Number(partes[2]));
  const diffDias = Math.round((alvo - hoje) / (1000 * 60 * 60 * 24));
  if (diffDias < 0) return `Atrasada (${Math.abs(diffDias)}d)`;
  if (diffDias <= 15) return `Vence em ${diffDias}d`;
  return "Em dia";
}

function ManutencaoPage({ apiUrl, usuarioLogado }) {
  const somenteLeitura = usuarioLogado?.perfil === "Visualizador";

  const [manutencoes, setManutencoes] = useState([]);
  const [ativos, setAtivos] = useState([]);
  const [prestadores, setPrestadores] = useState([]);

  const [selecionadoId, setSelecionadoId] = useState(null);
  const [ativoId, setAtivoId] = useState("");
  const [codigoPatrimonial, setCodigoPatrimonial] = useState("");
  const [equipamentoNome, setEquipamentoNome] = useState("");
  const [site, setSite] = useState("");
  const [prestadorId, setPrestadorId] = useState("");
  const [prestadorNome, setPrestadorNome] = useState("");
  const [periodicidadeMeses, setPeriodicidadeMeses] = useState("3");
  const [ultimaData, setUltimaData] = useState("");
  const [proximaData, setProximaData] = useState("");
  const [checklist, setChecklist] = useState("");
  const [valorEstimado, setValorEstimado] = useState("");
  const [observacao, setObservacao] = useState("");
  const [status, setStatus] = useState("Agendada");
  const [filtroStatus, setFiltroStatus] = useState("Todas");
  const [busca, setBusca] = useState("");
  const [mensagem, setMensagem] = useState("");
  async function carregarTudo() {
    try {
      const [respMan, respAtivos, respPrest] = await Promise.all([
        fetch(`${apiUrl}/manutencoes`),
        fetch(`${apiUrl}/ativos`),
        fetch(`${apiUrl}/prestadores`),
      ]);
      if (respMan.ok) setManutencoes(await respMan.json());
      if (respAtivos.ok) setAtivos(await respAtivos.json());
      if (respPrest.ok) setPrestadores(await respPrest.json());
    } catch (err) {
      console.error("Erro ao carregar manutenção preventiva:", err);
    }
  }

  useEffect(() => {
    carregarTudo();
  }, []);

   function formatarRotuloAtivo(a) {
    const titulo = [a.equipamento, a.marca, a.modelo].filter(Boolean).join(" - ") || a.nome || a.descricao || "Equipamento sem nome";
    const codigo = a.codigoPatrimonial || a.codigo || "";
    return `${titulo}${codigo ? ` [${codigo}]` : ""}${a.site ? ` (${a.site})` : ""}`;
  }

  function handleSelecionarAtivo(idStr) {
    setAtivoId(idStr);
    const bem = ativos.find((a) => String(a.id) === String(idStr));
    if (bem) {
      const titulo = [bem.equipamento, bem.marca, bem.modelo].filter(Boolean).join(" - ") || bem.nome || bem.descricao || "";
      setCodigoPatrimonial(bem.codigoPatrimonial || bem.codigo || "");
      setEquipamentoNome(titulo);
      setSite(bem.site || "");
    }
  }


  function handleSelecionarPrestador(idStr) {
    setPrestadorId(idStr);
    const tec = prestadores.find((p) => String(p.id) === String(idStr));
    setPrestadorNome(tec ? tec.nome : "");
  }

  function handleAlterarUltimaData(novaData) {
    setUltimaData(novaData);
    if (novaData && Number(periodicidadeMeses) > 0) {
      setProximaData(somarMesesNaData(novaData, periodicidadeMeses));
    }
  }

  function handleAlterarPeriodicidade(novoValor) {
    setPeriodicidadeMeses(novoValor);
    if (ultimaData && Number(novoValor) > 0) {
      setProximaData(somarMesesNaData(ultimaData, novoValor));
    }
  }

  function montarPayload(statusFinal = status, dataUltimaFinal = ultimaData, dataProximaFinal = proximaData) {
    return {
      ativoId: ativoId ? Number(ativoId) : null,
      codigoPatrimonial,
      equipamentoNome,
      site,
      prestadorId: prestadorId ? Number(prestadorId) : null,
      prestadorNome,
      periodicidadeMeses: Number(periodicidadeMeses) || 3,
      ultimaData: dataUltimaFinal,
      proximaData: dataProximaFinal,
      checklist,
      valorEstimado: Number(valorEstimado) || 0,
      observacao,
      status: statusFinal,
    };
  }

  function limparFormulario() {
    setSelecionadoId(null);
    setAtivoId("");
    setCodigoPatrimonial("");
    setEquipamentoNome("");
    setSite("");
    setPrestadorId("");
    setPrestadorNome("");
    setPeriodicidadeMeses("3");
    setUltimaData("");
    setProximaData("");
    setChecklist("");
    setValorEstimado("");
    setObservacao("");
    setStatus("Agendada");
  }

  function handleSelecionarItem(item) {
    setSelecionadoId(item.id);
    setAtivoId(item.ativoId ? String(item.ativoId) : "");
    setCodigoPatrimonial(item.codigoPatrimonial || "");
    setEquipamentoNome(item.equipamentoNome || "");
    setSite(item.site || "");
    setPrestadorId(item.prestadorId ? String(item.prestadorId) : "");
    setPrestadorNome(item.prestadorNome || "");
    setPeriodicidadeMeses(String(item.periodicidadeMeses || 3));
    setUltimaData(item.ultimaData || "");
    setProximaData(item.proximaData || "");
    setChecklist(item.checklist || "");
    setValorEstimado(item.valorEstimado ? String(item.valorEstimado) : "");
    setObservacao(item.observacao || "");
    setStatus(item.status || "Agendada");
    setMensagem("");
  }

  async function handleAdicionar() {
    if (somenteLeitura) return;
    if (!equipamentoNome.trim()) {
      alert("Selecione ou informe o equipamento.");
      return;
    }
    if (!proximaData) {
      alert("Informe a próxima data prevista.");
      return;
    }
    const resp = await fetch(`${apiUrl}/manutencoes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(montarPayload()),
    });
    const dados = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      alert(dados.erro || "Erro ao agendar manutenção.");
      return;
    }
    await carregarTudo();
    limparFormulario();
    setMensagem("Manutenção preventiva agendada com sucesso!");
  }

  async function handleEditar() {
    if (somenteLeitura || !selecionadoId) return;
    if (!equipamentoNome.trim() || !proximaData) {
      alert("Informe o equipamento e a próxima data prevista.");
      return;
    }
    const resp = await fetch(`${apiUrl}/manutencoes/${selecionadoId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(montarPayload()),
    });
    const dados = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      alert(dados.erro || "Erro ao atualizar manutenção.");
      return;
    }
    await carregarTudo();
    limparFormulario();
    setMensagem("Agendamento atualizado com sucesso!");
  }

  async function handleConcluirEReagendar() {
    if (somenteLeitura || !selecionadoId) return;
    const hojeIso = new Date().toISOString().slice(0, 10);
    const proximaCiclo = somarMesesNaData(hojeIso, periodicidadeMeses);

    const respPut = await fetch(`${apiUrl}/manutencoes/${selecionadoId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(montarPayload("Concluída", hojeIso, proximaData)),
    });
    if (!respPut.ok) {
      alert("Erro ao concluir manutenção.");
      return;
    }

    if (proximaCiclo) {
      await fetch(`${apiUrl}/manutencoes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(montarPayload("Agendada", hojeIso, proximaCiclo)),
      });
    }

    await carregarTudo();
    limparFormulario();
    setMensagem(
      `Manutenção concluída em ${formatarDataBr(hojeIso)} e próximo ciclo agendado para ${formatarDataBr(proximaCiclo)}.`
    );
  }

  async function handleExcluir() {
    if (somenteLeitura || !selecionadoId) return;
    if (!window.confirm("Deseja realmente excluir este agendamento?")) return;
    const resp = await fetch(`${apiUrl}/manutencoes/${selecionadoId}`, {
      method: "DELETE",
    });
    if (!resp.ok) {
      alert("Erro ao excluir agendamento.");
      return;
    }
    await carregarTudo();
    limparFormulario();
    setMensagem("Agendamento excluído com sucesso!");
  }
    function handleEnviarWhatsApp() {
    if (!selecionadoId) return;
    const tec = prestadores.find((p) => String(p.id) === String(prestadorId));
    const telBruto = tec?.telefone || tec?.telefoneEmpresarial || "";
    const digitos = String(telBruto).replace(/\D/g, "");

    if (!digitos) {
      alert("Este técnico não possui telefone/WhatsApp cadastrado em Prestadores.");
      return;
    }

    const numeroComDdi = digitos.startsWith("55") ? digitos : `55${digitos}`;
    const texto = [
      `Olá ${prestadorNome || tec?.nome || ""}, tudo bem?`,
      `Lembrete de *Manutenção Preventiva* - IDTV:`,
      `• Equipamento: ${codigoPatrimonial ? `[${codigoPatrimonial}] ` : ""}${equipamentoNome}`,
      site ? `• Site: ${site}` : "",
      `• Data prevista: ${formatarDataBr(proximaData)}`,
      checklist ? `• Serviços/Checklist: ${checklist}` : "",
      observacao ? `• Obs: ${observacao}` : "",
    ]
      .filter(Boolean)
      .join("\n");

          const urlWhats = "https://wa.me/" + numeroComDdi + "?text=" + encodeURIComponent(texto);
    window.open(urlWhats, "_blank");
  }

  const termo = busca.trim().toLowerCase();
  const listaFiltrada = manutencoes.filter((m) => {
    const sit = situacaoPrazo(m.proximaData, m.status);
    if (filtroStatus === "Atrasadas" && !sit.startsWith("Atrasada")) return false;
    if (filtroStatus === "Proximas" && !sit.startsWith("Vence em") && sit !== "Em dia") return false;
    if (filtroStatus === "Concluidas" && m.status !== "Concluída") return false;

    if (!termo) return true;
    return [m.codigoPatrimonial, m.equipamentoNome, m.site, m.prestadorNome, m.checklist].some(
      (campo) => String(campo || "").toLowerCase().includes(termo)
    );
  });

  return (
    <div style={{ padding: "16px" }}>
           <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          maxWidth: "560px",
          marginBottom: "12px",
        }}
      >
        <h2 style={{ margin: 0 }}>Agenda de Manutenção Preventiva</h2>

        {!somenteLeitura && (
          <button
            type="button"
            onClick={handleEnviarWhatsApp}
            disabled={!selecionadoId}
            title="Avisar técnico por WhatsApp"
            style={{
              width: "38px",
              height: "38px",
              padding: "0",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: selecionadoId ? "#25D366" : "#ccc",
              border: "none",
              borderRadius: "6px",
              cursor: selecionadoId ? "pointer" : "default",
              flexShrink: 0,
            }}
          >
            <svg width="22" height="22" viewBox="0 0 32 32" fill="#ffffff">
              <path d="M16.04 4C9.42 4 4.04 9.38 4.04 16c0 2.12.55 4.19 1.6 6.01L4 28l6.16-1.61A11.94 11.94 0 0 0 16.04 28c6.62 0 12-5.38 12-12s-5.38-12-12-12zm6.99 16.95c-.29.82-1.71 1.57-2.36 1.67-.61.09-1.38.13-2.23-.14-.52-.16-1.18-.38-2.03-.75-3.57-1.54-5.9-5.13-6.08-5.37-.18-.24-1.45-1.93-1.45-3.68s.92-2.61 1.24-2.97c.33-.36.71-.45.95-.45.24 0 .47.01.68.02.22.01.51-.08.8.61.29.71 1 2.45 1.09 2.63.09.18.15.39.03.63-.12.24-.18.39-.36.6-.18.21-.37.47-.53.63-.18.18-.36.37-.16.73.21.36.92 1.51 1.97 2.45 1.35 1.2 2.49 1.58 2.85 1.75.36.18.56.15.77-.09.21-.24.89-1.04 1.13-1.39.24-.36.47-.3.8-.18.33.12 2.08.98 2.43 1.16.36.18.59.27.68.42.09.15.09.86-.2 1.68z" />
            </svg>
          </button>
        )}
      </div>

      {mensagem && (
        <div
          style={{
            marginBottom: "10px",
            padding: "8px",
            backgroundColor: "#e6f4ea",
            color: "#137333",
            borderRadius: "4px",
          }}
        >
          {mensagem}
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: "8px", maxWidth: "560px" }}>
        <select
          value={ativoId}
          onChange={(e) => handleSelecionarAtivo(e.target.value)}
          disabled={somenteLeitura}
        >
          <option value="">Selecionar equipamento do Ativo Imobilizado (opcional)...</option>
             {ativos.map((a) => (
          <option key={a.id} value={a.id}>
             {formatarRotuloAtivo(a)}
          </option>
          ))}
        </select>

        <div style={{ display: "flex", gap: "8px" }}>
          <input
            type="text"
            placeholder="Código patrimonial"
            value={codigoPatrimonial}
            onChange={(e) => setCodigoPatrimonial(e.target.value)}
            disabled={somenteLeitura}
            style={{ width: "145px" }}
          />
          <input
            type="text"
            placeholder="Nome do equipamento *"
            value={equipamentoNome}
            onChange={(e) => setEquipamentoNome(e.target.value)}
            disabled={somenteLeitura}
            style={{ flex: 1 }}
          />
        </div>

        <input
          type="text"
          placeholder="Site / localidade"
          value={site}
          onChange={(e) => setSite(e.target.value)}
          disabled={somenteLeitura}
        />

        <select
          value={prestadorId}
          onChange={(e) => handleSelecionarPrestador(e.target.value)}
          disabled={somenteLeitura}
        >
          <option value="">Selecionar técnico / prestador (opcional)...</option>
          {prestadores
            .filter((p) => p.status !== "Inativo")
            .map((p) => (
              <option key={p.id} value={p.id}>
                {p.nome}
                {p.empresa ? ` (${p.empresa})` : ""}
                {p.especialidade ? ` - ${p.especialidade}` : ""}
              </option>
            ))}
        </select>

        <div style={{ display: "flex", gap: "8px" }}>
          <select
            value={periodicidadeMeses}
            onChange={(e) => handleAlterarPeriodicidade(e.target.value)}
            disabled={somenteLeitura}
            style={{ flex: 1 }}
          >
            <option value="1">A cada 1 mês (Mensal)</option>
            <option value="2">A cada 2 meses (Bimestral)</option>
            <option value="3">A cada 3 meses (Trimestral)</option>
            <option value="6">A cada 6 meses (Semestral)</option>
            <option value="12">A cada 12 meses (Anual)</option>
          </select>

          <input
            type="number"
            step="0.01"
            placeholder="Valor estimado (R$)"
            value={valorEstimado}
            onChange={(e) => setValorEstimado(e.target.value)}
            disabled={somenteLeitura}
            style={{ width: "165px" }}
          />
        </div>

        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <label style={{ flex: 1, fontSize: "13px" }}>
            Última manutenção:
            <input
              type="date"
              value={ultimaData}
              onChange={(e) => handleAlterarUltimaData(e.target.value)}
              disabled={somenteLeitura}
              style={{ width: "100%", marginTop: "2px" }}
            />
          </label>
          <label style={{ flex: 1, fontSize: "13px" }}>
            Próxima prevista *:
            <input
              type="date"
              value={proximaData}
              onChange={(e) => setProximaData(e.target.value)}
              disabled={somenteLeitura}
              style={{ width: "100%", marginTop: "2px" }}
            />
          </label>
        </div>
        <input
          type="text"
          placeholder="Checklist / serviços previstos (ex: limpeza de filtros, gás, elétrica)"
          value={checklist}
          onChange={(e) => setChecklist(e.target.value)}
          disabled={somenteLeitura}
        />

        <input
          type="text"
          placeholder="Observações"
          value={observacao}
          onChange={(e) => setObservacao(e.target.value)}
          disabled={somenteLeitura}
        />

        <select value={status} onChange={(e) => setStatus(e.target.value)} disabled={somenteLeitura}>
          <option value="Agendada">Agendada</option>
          <option value="Em andamento">Em andamento</option>
          <option value="Concluída">Concluída</option>
          <option value="Cancelada">Cancelada</option>
        </select>

      </div>
     {!somenteLeitura && (
        <div style={{ display: "flex", gap: "5px", marginTop: "5px", flexWrap: "wrap" }}>
        <button onClick={handleAdicionar}>Adicionar</button>
        <button onClick={handleEditar} disabled={!selecionadoId}>
            Editar/Salvar
        </button>
        <button onClick={handleConcluirEReagendar} disabled={!selecionadoId}>
            Concluir e Reagendar
        </button>
        <button onClick={handleExcluir} disabled={!selecionadoId}>
            Excluir
        </button>
        </div>
    )}

      <div
        style={{
          marginTop: "20px",
          maxWidth: "560px",
          display: "flex",
          gap: "8px",
        }}
      >
        <input
          type="text"
          placeholder="Buscar por código, equipamento, site ou técnico..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          style={{ flex: 2, padding: "6px" }}
        />
        <select
          value={filtroStatus}
          onChange={(e) => setFiltroStatus(e.target.value)}
          style={{ flex: 1, padding: "6px" }}
        >
          <option value="Todas">Todas</option>
          <option value="Atrasadas">Atrasadas</option>
          <option value="Proximas">Em dia / Próximas</option>
          <option value="Concluidas">Concluídas</option>
        </select>
      </div>

      <h4 style={{ marginTop: "14px" }}>Programação ({listaFiltrada.length})</h4>
      <ul>
        {listaFiltrada.map((item) => {
          const situacao = situacaoPrazo(item.proximaData, item.status);
          const atrasada = situacao.startsWith("Atrasada");
          return (
            <li
              key={item.id}
              onClick={() => handleSelecionarItem(item)}
              style={{
                cursor: "pointer",
                marginBottom: "8px",
                fontWeight: selecionadoId === item.id ? "bold" : "normal",
                color: atrasada ? "#b3261e" : "inherit",
              }}
            >
              <strong>{formatarDataBr(item.proximaData)}</strong> —{" "}
              {item.codigoPatrimonial ? `[${item.codigoPatrimonial}] ` : ""}
              {item.equipamentoNome}
              {item.site ? ` | Site: ${item.site}` : ""}
              {item.prestadorNome ? ` | Técnico: ${item.prestadorNome}` : ""}
              {` | A cada ${item.periodicidadeMeses}m`}
              {item.ultimaData ? ` | Última: ${formatarDataBr(item.ultimaData)}` : ""}
              {` [${situacao}]`}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default ManutencaoPage;
