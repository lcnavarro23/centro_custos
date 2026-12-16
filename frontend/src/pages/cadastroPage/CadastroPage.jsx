import PrestadoresPage from "../prestadoresPage/PrestadoresPage";
import { useState, useEffect } from "react";

function CadastroPage({ areasCadastradas = [], contas = [], apiUrl, recarregarDados, usuarioLogado }) {
  const somenteLeitura = usuarioLogado?.perfil === "Visualizador";
  const [abaAtiva, setAbaAtiva] = useState("areas");
    const ehAdmin = usuarioLogado?.perfil === "Administrador";
  const GRUPOS_EQUIPAMENTOS = [
    "Transmissão",
    "Recepção",
    "Infraestrutura e Energia",
    "Telemetria, TI e Outros",
  ];
  const [catalogoEquipamentos, setCatalogoEquipamentos] = useState([]);
  const [grupoEquip, setGrupoEquip] = useState("Transmissão");
  const [nomeEquip, setNomeEquip] = useState("");
  const [statusEquip, setStatusEquip] = useState("Ativo");
  const [equipSelecionadoId, setEquipSelecionadoId] = useState(null);

  async function carregarCatalogoEquipamentos() {
    try {
      const resp = await fetch(`${apiUrl}/catalogo-equipamentos`);
      if (resp.ok) setCatalogoEquipamentos(await resp.json());
    } catch (e) {
      console.error(e);
    }
  }

  useEffect(() => {
    carregarCatalogoEquipamentos();
  }, []);

  function limparFormEquip() {
    setEquipSelecionadoId(null);
    setNomeEquip("");
    setStatusEquip("Ativo");
  }

  async function handleAdicionarEquip() {
    if (!ehAdmin || !nomeEquip.trim()) return;
    const duplicado = catalogoEquipamentos.some(
      (eq) => eq.grupo === grupoEquip && eq.nome.trim().toLowerCase() === nomeEquip.trim().toLowerCase()
    );
    if (duplicado) {
      alert(`O equipamento "${nomeEquip.trim()}" já está cadastrado no grupo ${grupoEquip}!`);
      return;
    }
    await fetch(`${apiUrl}/catalogo-equipamentos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ grupo: grupoEquip, nome: nomeEquip.trim(), status: statusEquip }),
    });
    await carregarCatalogoEquipamentos();
    limparFormEquip();
  }

  function handleSelecionarEquip(eq) {
    if (!ehAdmin) return;
    setEquipSelecionadoId(eq.id);
    setGrupoEquip(eq.grupo);
    setNomeEquip(eq.nome);
    setStatusEquip(eq.status);
  }

  async function handleEditarEquip() {
    if (!ehAdmin || !equipSelecionadoId || !nomeEquip.trim()) return;
    await fetch(`${apiUrl}/catalogo-equipamentos/${equipSelecionadoId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ grupo: grupoEquip, nome: nomeEquip.trim(), status: statusEquip }),
    });
    await carregarCatalogoEquipamentos();
    limparFormEquip();
  }

  async function handleAlternarStatusEquip() {
    if (!ehAdmin || !equipSelecionadoId) return;
    const atual = catalogoEquipamentos.find((eq) => eq.id === equipSelecionadoId);
    if (!atual) return;
    await fetch(`${apiUrl}/catalogo-equipamentos/${equipSelecionadoId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...atual,
        status: atual.status === "Ativo" ? "Inativo" : "Ativo",
      }),
    });
    await carregarCatalogoEquipamentos();
    limparFormEquip();
  }

  async function handleExcluirEquip() {
    if (!ehAdmin || !equipSelecionadoId) return;
    await fetch(`${apiUrl}/catalogo-equipamentos/${equipSelecionadoId}`, { method: "DELETE" });
    await carregarCatalogoEquipamentos();
    limparFormEquip();
  }


  const [nosAbertos, setNosAbertos] = useState({
    IDTV: true,
    "Direção Geral": true,
    Administração: true,
    Comercial: true,
    Engenharia: true,
    Jornalismo: true,
    "Produção Geral": true,
    Retransmissão: false,
  });

  const [codigoArea, setCodigoArea] = useState("");
  const [nomeArea, setNomeArea] = useState("");
  const [potenciaArea, setPotenciaArea] = useState("");
  const [superiorArea, setSuperiorArea] = useState("Direção Geral");
  const [statusArea, setStatusArea] = useState("Ativo");
  const [areaSelecionadaId, setAreaSelecionadaId] = useState(null);

  const opcoesSuperior = [...areasCadastradas]
    .filter((a) => a.status === "Ativo")
    .map((a) => a.nome)
    .sort((a, b) => a.localeCompare(b, "pt-BR"));

  const [codigo, setCodigo] = useState("");
  const [nome, setNome] = useState("");
  const [superior, setSuperior] = useState("");
  const [responsavel, setResponsavel] = useState("");
  const [status, setStatus] = useState("Ativo");
  const [centrosCusto, setCentrosCusto] = useState([]);
  const [selecionadoId, setSelecionadoId] = useState(null);

  const [nosContasAbertos, setNosContasAbertos] = useState({
    "01": true,
    "02": true,
    "03": true,
  });

  const [codigoConta, setCodigoConta] = useState("");
  const [descricaoConta, setDescricaoConta] = useState("");
  const [obsConta, setObsConta] = useState("");
  const [classeConta, setClasseConta] = useState("Analítica");
  const [superiorConta, setSuperiorConta] = useState("01");
  const [tipoConta, setTipoConta] = useState("Custo");
  const [statusConta, setStatusConta] = useState("Ativo");
  const [contaSelecionadaId, setContaSelecionadaId] = useState(null);

  function alternarNo(nomeNo) {
    setNosAbertos((prev) => ({ ...prev, [nomeNo]: !prev[nomeNo] }));
  }

  function gerarProximoCodigoArea(nomeSuperior, listaAreas = areasCadastradas) {
    if (!nomeSuperior) return "";
    const pai = listaAreas.find((a) => a.nome === nomeSuperior);
    if (!pai || !pai.codigo) return "";

    const prefixo = `${pai.codigo}.`;
    const codigosExistentes = new Set(listaAreas.map((a) => a.codigo.trim()));

    const filhosRelacionados = listaAreas.filter(
      (a) => a.superior === nomeSuperior || a.codigo.startsWith(prefixo)
    );

    let maiorNumero = 0;
    filhosRelacionados.forEach((f) => {
      if (f.codigo.startsWith(prefixo)) {
        const resto = f.codigo.slice(prefixo.length);
        const primeiroNivel = resto.split(".")[0];
        const num = parseInt(primeiroNivel, 10);
        if (!isNaN(num) && num > maiorNumero) {
          maiorNumero = num;
        }
      } else {
        const partes = f.codigo.split(".");
        const num = parseInt(partes[partes.length - 1], 10);
        if (!isNaN(num) && num > maiorNumero) {
          maiorNumero = num;
        }
      }
    });

    let proximoNumero = maiorNumero + 1;
    let candidato = `${prefixo}${String(proximoNumero).padStart(2, "0")}`;

    while (codigosExistentes.has(candidato)) {
      proximoNumero += 1;
      candidato = `${prefixo}${String(proximoNumero).padStart(2, "0")}`;
    }

    return candidato;
  }

  useEffect(() => {
    if (!areaSelecionadaId && superiorArea && areasCadastradas.length > 0) {
      setCodigoArea(gerarProximoCodigoArea(superiorArea, areasCadastradas));
    }
  }, [areasCadastradas, superiorArea, areaSelecionadaId]);

  function handleMudarSuperiorArea(novoSuperior) {
    setSuperiorArea(novoSuperior);
    if (!areaSelecionadaId) {
      setCodigoArea(gerarProximoCodigoArea(novoSuperior, areasCadastradas));
    }
  }

  function limparFormularioArea() {
    setAreaSelecionadaId(null);
    setNomeArea("");
    setPotenciaArea("");
    setCodigoArea(gerarProximoCodigoArea(superiorArea, areasCadastradas));
    setStatusArea("Ativo");
  }

  async function handleAdicionarArea() {
    if (somenteLeitura) return;
    const codigoLimpo = codigoArea.trim();
    const nomeLimpo = nomeArea.trim();
    if (!codigoLimpo || !nomeLimpo) return;

    const codigoDuplicado = areasCadastradas.some(
      (a) => a.codigo.trim().toLowerCase() === codigoLimpo.toLowerCase()
    );
    if (codigoDuplicado) {
      alert(`O código "${codigoLimpo}" já está cadastrado em outra área!`);
      return;
    }

        const nomeDuplicado = areasCadastradas.some(
      (a) => a.nome.trim().toLowerCase() === nomeLimpo.toLowerCase()
    );
    if (nomeDuplicado) {
      alert(`Já existe uma área com o nome "${nomeLimpo}"! Use um nome diferente (ex: "${nomeLimpo} Xsports").`);
      return;
    }

    if (superiorArea.trim().toLowerCase() === nomeLimpo.toLowerCase()) {
      alert("Uma área não pode ser superior a ela mesma!");
      return;
    }

    await fetch(`${apiUrl}/areas`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        codigo: codigoLimpo,
        nome: nomeLimpo,
        superior: superiorArea,
        potencia: Number(potenciaArea || 0),
        status: statusArea,
      }),
    });
    if (superiorArea) {
      setNosAbertos((prev) => ({ ...prev, [superiorArea]: true }));
    }
    await recarregarDados();
    limparFormularioArea();
  }

  function handleSelecionarArea(area) {
    if (somenteLeitura) return;
    setAreaSelecionadaId(area.id);
    setCodigoArea(area.codigo);
    setNomeArea(area.nome);
    setPotenciaArea(area.potencia || "");
    setSuperiorArea(area.superior);
    setStatusArea(area.status);
  }

  async function handleEditarArea() {
    if (somenteLeitura) return;
    const codigoLimpo = codigoArea.trim();
    const nomeLimpo = nomeArea.trim();
    if (!areaSelecionadaId || !codigoLimpo || !nomeLimpo) return;

    const codigoDuplicado = areasCadastradas.some(
      (a) =>
        a.id !== areaSelecionadaId &&
        a.codigo.trim().toLowerCase() === codigoLimpo.toLowerCase()
    );
    if (codigoDuplicado) {
      alert(`O código "${codigoLimpo}" já está em uso por outra área!`);
      return;
    }

    await fetch(`${apiUrl}/areas/${areaSelecionadaId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        codigo: codigoLimpo,
        nome: nomeLimpo,
        superior: superiorArea,
        potencia: Number(potenciaArea || 0),
        status: statusArea,
      }),
    });
    await recarregarDados();
    limparFormularioArea();
  }

  async function handleDesativarArea() {
    if (somenteLeitura || !areaSelecionadaId) return;
    const areaAtual = areasCadastradas.find((a) => a.id === areaSelecionadaId);
    if (!areaAtual) return;
    await fetch(`${apiUrl}/areas/${areaSelecionadaId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...areaAtual,
        status: areaAtual.status === "Ativo" ? "Inativo" : "Ativo",
      }),
    });
    await recarregarDados();
    limparFormularioArea();
  }

  async function handleExcluirArea() {
    if (somenteLeitura || !areaSelecionadaId) return;
    await fetch(`${apiUrl}/areas/${areaSelecionadaId}`, {
      method: "DELETE",
    });
    await recarregarDados();
    limparFormularioArea();
  }
    function renderizarArvore(superiorAtual = "", visitados = new Set()) {
    if (visitados.has(superiorAtual)) return null;
    const novosVisitados = new Set(visitados).add(superiorAtual);

    const filhos = [...areasCadastradas]
      .filter((area) => area.superior === superiorAtual)
      .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));

    if (filhos.length === 0) return null;

    return (
      <ul>
        {filhos.map((area) => {
          const temFilhos = areasCadastradas.some((item) => item.superior === area.nome);
          const aberto = !!nosAbertos[area.nome];

          return (
            <li key={area.id}>
              {temFilhos ? (
                <span onClick={() => alternarNo(area.nome)} style={{ cursor: "pointer" }}>
                  {aberto ? `▼ ${area.nome}` : `▶ ${area.nome}`}
                </span>
              ) : (
                <span>{area.nome}</span>
              )}
              {temFilhos && aberto && renderizarArvore(area.nome, novosVisitados)}

            </li>
          );
        })}
      </ul>
    );
  }

  function limparFormularioCentro() {
    setSelecionadoId(null);
    setCodigo("");
    setNome("");
    setSuperior("");
    setResponsavel("");
    setStatus("Ativo");
  }

  function handleAdicionarCentro() {
    if (somenteLeitura || !codigo.trim() || !nome.trim() || !superior) return;
    setCentrosCusto([
      ...centrosCusto,
      { id: Date.now(), codigo: codigo.trim(), nome: nome.trim(), superior, responsavel: responsavel.trim(), status },
    ]);
    limparFormularioCentro();
  }

  function handleSelecionarCentro(centro) {
    if (somenteLeitura) return;
    setSelecionadoId(centro.id);
    setCodigo(centro.codigo);
    setNome(centro.nome);
    setSuperior(centro.superior);
    setResponsavel(centro.responsavel);
    setStatus(centro.status);
  }

  function handleEditarCentro() {
    if (somenteLeitura || !selecionadoId || !codigo.trim() || !nome.trim() || !superior) return;
    setCentrosCusto(
      centrosCusto.map((c) =>
        c.id === selecionadoId
          ? { ...c, codigo: codigo.trim(), nome: nome.trim(), superior, responsavel: responsavel.trim(), status }
          : c
      )
    );
    limparFormularioCentro();
  }

  function handleDesativarCentro() {
    if (somenteLeitura || !selecionadoId) return;
    setCentrosCusto(
      centrosCusto.map((c) =>
        c.id === selecionadoId ? { ...c, status: c.status === "Ativo" ? "Inativo" : "Ativo" } : c
      )
    );
    limparFormularioCentro();
  }

  function handleExcluirCentro() {
    if (somenteLeitura || !selecionadoId) return;
    setCentrosCusto(centrosCusto.filter((c) => c.id !== selecionadoId));
    limparFormularioCentro();
  }

  function alternarNoConta(codigoNo) {
    setNosContasAbertos((prev) => ({ ...prev, [codigoNo]: !prev[codigoNo] }));
  }

  function limparFormularioConta() {
    setContaSelecionadaId(null);
    setCodigoConta("");
    setDescricaoConta("");
    setObsConta("");
    setClasseConta("Analítica");
    setSuperiorConta("01");
    setTipoConta("Custo");
    setStatusConta("Ativo");
  }

  async function handleAdicionarConta() {
    if (somenteLeitura || !codigoConta.trim() || !descricaoConta.trim()) return;
        const codigoLimpo = codigoConta.trim();
    const codigoDuplicado = contas.some(
      (c) => c.codigo.trim().toLowerCase() === codigoLimpo.toLowerCase()
    );
    if (codigoDuplicado) {
      alert(`O código de conta "${codigoLimpo}" já existe no Plano de Contas!`);
      return;
    }

    const supFinal = classeConta === "Sintética" && !superiorConta ? "" : superiorConta;
    await fetch(`${apiUrl}/contas`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        codigo: codigoConta.trim(),
        descricao: descricaoConta.trim(),
        obs: obsConta.trim(),
        classe: classeConta,
        superior: supFinal,
        tipo: tipoConta,
        status: statusConta,
      }),
    });
    if (supFinal) {
      setNosContasAbertos((prev) => ({ ...prev, [supFinal]: true }));
    }
    await recarregarDados();
    limparFormularioConta();
  }

  function handleSelecionarConta(conta) {
    if (somenteLeitura) return;
    setContaSelecionadaId(conta.id);
    setCodigoConta(conta.codigo);
    setDescricaoConta(conta.descricao);
    setObsConta(conta.obs || "");
    setClasseConta(conta.classe || "Analítica");
    setSuperiorConta(conta.superior || "");
    setTipoConta(conta.tipo);
    setStatusConta(conta.status);
  }

  async function handleEditarConta() {
    if (somenteLeitura || !contaSelecionadaId || !codigoConta.trim() || !descricaoConta.trim()) return;
        const codigoLimpo = codigoConta.trim();
    const codigoDuplicado = contas.some(
      (c) => c.id !== contaSelecionadaId && c.codigo.trim().toLowerCase() === codigoLimpo.toLowerCase()
    );
    if (codigoDuplicado) {
      alert(`O código de conta "${codigoLimpo}" já está em uso por outra conta!`);
      return;
    }

    await fetch(`${apiUrl}/contas/${contaSelecionadaId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        codigo: codigoConta.trim(),
        descricao: descricaoConta.trim(),
        obs: obsConta.trim(),
        classe: classeConta,
        superior: superiorConta,
        tipo: tipoConta,
        status: statusConta,
      }),
    });
    await recarregarDados();
    limparFormularioConta();
  }

  async function handleDesativarConta() {
    if (somenteLeitura || !contaSelecionadaId) return;
    const contaAtual = contas.find((c) => c.id === contaSelecionadaId);
    if (!contaAtual) return;
    await fetch(`${apiUrl}/contas/${contaSelecionadaId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...contaAtual,
        status: contaAtual.status === "Ativo" ? "Inativo" : "Ativo",
      }),
    });
    await recarregarDados();
    limparFormularioConta();
  }

  async function handleExcluirConta() {
    if (somenteLeitura || !contaSelecionadaId) return;
    await fetch(`${apiUrl}/contas/${contaSelecionadaId}`, {
      method: "DELETE",
    });
    await recarregarDados();
    limparFormularioConta();
  }

  function renderizarArvoreContas(superiorAtual = "") {
    const filhos = [...contas]
      .filter((conta) => conta.superior === superiorAtual)
      .sort((a, b) => a.codigo.localeCompare(b.codigo, "pt-BR", { numeric: true }));

    if (filhos.length === 0) return null;

    return (
      <ul>
        {filhos.map((conta) => {
          const temFilhos = contas.some((item) => item.superior === conta.codigo);
          const aberto = !!nosContasAbertos[conta.codigo];

          return (
            <li key={conta.id}>
              {temFilhos ? (
                <span onClick={() => alternarNoConta(conta.codigo)} style={{ cursor: "pointer", fontWeight: "bold" }}>
                  {aberto ? `▼ ${conta.codigo} - ${conta.descricao}` : `▶ ${conta.codigo} - ${conta.descricao}`}
                </span>
              ) : (
                <span>{conta.codigo} - {conta.descricao}</span>
              )}
              {temFilhos && aberto && renderizarArvoreContas(conta.codigo)}
            </li>
          );
        })}
      </ul>
    );
  }

  const gruposSinteticos = contas
    .filter((c) => c.classe === "Sintética")
    .sort((a, b) => a.codigo.localeCompare(b.codigo, "pt-BR", { numeric: true }));
  return (
    <div>
      <h2>Cadastros</h2>

      {somenteLeitura && (
        <p style={{ color: "#666", fontStyle: "italic" }}>
          Modo de consulta: você tem permissão apenas para visualizar os cadastros.
        </p>
      )}

      <div style={{ marginBottom: "20px" }}>
        <button onClick={() => setAbaAtiva("areas")}>Áreas, Subdivisões e Códigos</button>
        <button style={{ marginLeft: "10px" }} onClick={() => setAbaAtiva("centros")}>Centros de Custo</button>
        <button style={{ marginLeft: "10px" }} onClick={() => setAbaAtiva("contas")}>Contas</button>
                {ehAdmin && (
        <button style={{ marginLeft: "10px" }} onClick={() => setAbaAtiva("equipamentos")}>
           Equipamentos (Ativo)
        </button>
        )}
        <button style={{ marginLeft: "10px" }} onClick={() => setAbaAtiva("prestadores")}>
          Prestadores / Técnicos
        </button>

      </div>
      {abaAtiva === "prestadores" && (
        <PrestadoresPage apiUrl={apiUrl} usuarioLogado={usuarioLogado} />
      )}

      {abaAtiva === "areas" && (
        <div style={{ display: "flex", gap: "20px", alignItems: "flex-start" }}>
          <div style={{ textAlign: "left", border: "1px solid #ccc", padding: "10px", width: "350px" }}>
            <h3>Estrutura Organizacional da IDTV</h3>
            {renderizarArvore("")}
          </div>

          <div>
            {!somenteLeitura && (
              <>
                                <h3>Cadastrar Nova Área / Subdivisão</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", width: "332px" }}>
                  <input type="text" placeholder="Código (ex: 01.01.04.07)" value={codigoArea} onChange={(e) => setCodigoArea(e.target.value)} />
                  <div style={{ display: "flex", gap: "6px", width: "100%" }}>
                    <input
                      type="text"
                      placeholder="Nome da Área / Site"
                      value={nomeArea}
                      onChange={(e) => setNomeArea(e.target.value)}
                      style={{ flex: 3, minWidth: 0 }}
                    />
                    <input
                      type="number"
                      step="1"
                      placeholder="Pot. (W)"
                      title="Potência do transmissor em Watts (W)"
                      value={potenciaArea}
                      onChange={(e) => setPotenciaArea(e.target.value)}
                      style={{ flex: 1, minWidth: 0 }}
                    />
                  </div>

                  <select value={superiorArea} onChange={(e) => handleMudarSuperiorArea(e.target.value)}>
                    <option value="">Nenhum (Raiz)</option>
                    {opcoesSuperior.map((op) => (
                      <option key={op} value={op}>
                        {op}
                      </option>
                    ))}
                  </select>
                  <select value={statusArea} onChange={(e) => setStatusArea(e.target.value)}>
                    <option value="Ativo">Ativo</option>
                    <option value="Inativo">Inativo</option>
                  </select>

                  <div style={{ display: "flex", gap: "5px", marginTop: "5px" }}>
                    <button onClick={handleAdicionarArea}>Adicionar</button>
                    <button onClick={handleEditarArea} disabled={!areaSelecionadaId}>Editar/Salvar</button>
                    <button onClick={handleDesativarArea} disabled={!areaSelecionadaId}>Ativar/Inativar</button>
                    <button onClick={handleExcluirArea} disabled={!areaSelecionadaId}>Excluir</button>
                  </div>
                </div>
              </>
            )}

            <h4 style={{ marginTop: "20px" }}>Áreas Cadastradas</h4>
            <ul>
              {[...areasCadastradas]
                .sort((a, b) => a.codigo.localeCompare(b.codigo, "pt-BR", { numeric: true }))
                .map((area) => (
                  <li
                    key={area.id}
                    onClick={() => handleSelecionarArea(area)}
                    style={{
                      cursor: somenteLeitura ? "default" : "pointer",
                      fontWeight: areaSelecionadaId === area.id ? "bold" : "normal",
                    }}
                  >
                    <strong>{area.codigo}</strong> - {area.nome}
                    {Number(area.potencia) > 0 ? ` [${Number(area.potencia).toLocaleString("pt-BR")} W]` : ""} (Superior: {area.superior || "Nenhum"}) [{area.status}]

                  </li>
                ))}
            </ul>
          </div>
        </div>
      )}
      {abaAtiva === "centros" && (
        <div>
          {!somenteLeitura && (
            <>
              <h3>Cadastro de Centros de Custo</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", width: "300px" }}>
                <input type="text" placeholder="Código" value={codigo} onChange={(e) => setCodigo(e.target.value)} />
                <input type="text" placeholder="Nome do Centro de Custo" value={nome} onChange={(e) => setNome(e.target.value)} />
                <select value={superior} onChange={(e) => setSuperior(e.target.value)}>
                  <option value="">Selecione a área superior...</option>
                  {opcoesSuperior.map((op) => (
                    <option key={op} value={op}>{op}</option>
                  ))}
                </select>
                <input type="text" placeholder="Responsável" value={responsavel} onChange={(e) => setResponsavel(e.target.value)} />
                <select value={status} onChange={(e) => setStatus(e.target.value)}>
                  <option value="Ativo">Ativo</option>
                  <option value="Inativo">Inativo</option>
                </select>

                <div style={{ display: "flex", gap: "5px", marginTop: "5px" }}>
                  <button onClick={handleAdicionarCentro}>Adicionar</button>
                  <button onClick={handleEditarCentro} disabled={!selecionadoId}>Editar/Salvar</button>
                  <button onClick={handleDesativarCentro} disabled={!selecionadoId}>Ativar/Inativar</button>
                  <button onClick={handleExcluirCentro} disabled={!selecionadoId}>Excluir</button>
                </div>
              </div>
            </>
          )}

          <h4 style={{ marginTop: "20px" }}>Centros de Custo Cadastrados</h4>
          <ul>
            {centrosCusto.map((centro) => (
              <li
                key={centro.id}
                onClick={() => handleSelecionarCentro(centro)}
                style={{ cursor: somenteLeitura ? "default" : "pointer", fontWeight: selecionadoId === centro.id ? "bold" : "normal" }}
              >
                {centro.codigo} - {centro.nome} (Superior: {centro.superior}) - Resp: {centro.responsavel || "Não informado"} [{centro.status}]
              </li>
            ))}
          </ul>
        </div>
      )}

      {abaAtiva === "contas" && (
        <div style={{ display: "flex", gap: "20px", alignItems: "flex-start" }}>
          <div style={{ textAlign: "left", border: "1px solid #ccc", padding: "10px", width: "350px" }}>
            <h3>Plano de Contas (Hierarquia)</h3>
            {renderizarArvoreContas("")}
          </div>

          <div>
            {!somenteLeitura && (
              <>
                <h3>Cadastro de Contas (Padrão Protheus)</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", width: "460px" }}>
                  <input
                    type="text"
                    placeholder="Código da Conta (ex: 01.03)"
                    value={codigoConta}
                    onChange={(e) => setCodigoConta(e.target.value)}
                  />

                  <div style={{ display: "flex", gap: "8px" }}>
                    <input
                      type="text"
                      placeholder="Descrição da Conta"
                      value={descricaoConta}
                      onChange={(e) => setDescricaoConta(e.target.value)}
                      style={{ flex: 1 }}
                    />
                    <input
                      type="text"
                      placeholder="OBS"
                      value={obsConta}
                      onChange={(e) => setObsConta(e.target.value)}
                      style={{ flex: 1 }}
                    />
                  </div>

                  <select value={classeConta} onChange={(e) => setClasseConta(e.target.value)}>
                    <option value="Analítica">Analítica (Conta de Lançamento)</option>
                    <option value="Sintética">Sintética (Grupo / Totalizador)</option>
                  </select>

                  <select value={superiorConta} onChange={(e) => setSuperiorConta(e.target.value)}>
                    <option value="">Nenhum (Grupo Raiz)</option>
                    {gruposSinteticos.map((grupo) => (
                      <option key={grupo.id} value={grupo.codigo}>
                        {grupo.codigo} - {grupo.descricao}
                      </option>
                    ))}
                  </select>

                  <select value={tipoConta} onChange={(e) => setTipoConta(e.target.value)}>
                    <option value="Custo">Custo</option>
                    <option value="Despesa">Despesa</option>
                    <option value="Investimento">Investimento</option>
                  </select>

                  <select value={statusConta} onChange={(e) => setStatusConta(e.target.value)}>
                    <option value="Ativo">Ativo</option>
                    <option value="Inativo">Inativo</option>
                  </select>

                  <div style={{ display: "flex", gap: "5px", marginTop: "5px" }}>
                    <button onClick={handleAdicionarConta}>Adicionar</button>
                    <button onClick={handleEditarConta} disabled={!contaSelecionadaId}>Editar/Salvar</button>
                    <button onClick={handleDesativarConta} disabled={!contaSelecionadaId}>Ativar/Inativar</button>
                    <button onClick={handleExcluirConta} disabled={!contaSelecionadaId}>Excluir</button>
                  </div>
                </div>
              </>
            )}

            <h4 style={{ marginTop: "20px" }}>Contas Cadastradas</h4>
            <ul>
              {[...contas]
                .sort((a, b) => a.codigo.localeCompare(b.codigo, "pt-BR", { numeric: true }))
                .map((conta) => (
                  <li
                    key={conta.id}
                    onClick={() => handleSelecionarConta(conta)}
                    style={{
                      cursor: somenteLeitura ? "default" : "pointer",
                      fontWeight: contaSelecionadaId === conta.id ? "bold" : "normal",
                    }}
                  >
                    <strong>{conta.codigo}</strong> - {conta.descricao} ({conta.classe} | {conta.tipo}) [{conta.status}]
                    {conta.obs ? ` — OBS: ${conta.obs}` : ""}
                  </li>
                ))}
            </ul>
          </div>
        </div>
      )}
            {abaAtiva === "equipamentos" && ehAdmin && (
        <div>
          <h3>Cadastro de Equipamentos Padronizados (Ativo Imobilizado)</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px", width: "332px" }}>
            <select value={grupoEquip} onChange={(e) => setGrupoEquip(e.target.value)}>
              {GRUPOS_EQUIPAMENTOS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>

            <input
              type="text"
              placeholder="Nome padronizado do equipamento"
              value={nomeEquip}
              onChange={(e) => setNomeEquip(e.target.value)}
            />

            <select value={statusEquip} onChange={(e) => setStatusEquip(e.target.value)}>
              <option value="Ativo">Ativo</option>
              <option value="Inativo">Inativo</option>
            </select>

            <div style={{ display: "flex", gap: "5px", marginTop: "5px" }}>
              <button onClick={handleAdicionarEquip}>Adicionar</button>
              <button onClick={handleEditarEquip} disabled={!equipSelecionadoId}>Editar/Salvar</button>
              <button onClick={handleAlternarStatusEquip} disabled={!equipSelecionadoId}>Ativar/Inativar</button>
              <button onClick={handleExcluirEquip} disabled={!equipSelecionadoId}>Excluir</button>
            </div>
          </div>

          <h4 style={{ marginTop: "20px" }}>Equipamentos Cadastrados por Grupo</h4>
          {GRUPOS_EQUIPAMENTOS.map((grupo) => {
            const itensGrupo = catalogoEquipamentos.filter((eq) => eq.grupo === grupo);
            return (
              <div key={grupo} style={{ marginBottom: "14px" }}>
                <strong>{grupo} ({itensGrupo.length})</strong>
                {itensGrupo.length === 0 ? (
                  <div style={{ fontSize: "13px", color: "#777", marginLeft: "15px" }}>
                    Nenhum equipamento cadastrado neste grupo.
                  </div>
                ) : (
                  <ul>
                    {itensGrupo.map((eq) => (
                      <li
                        key={eq.id}
                        onClick={() => handleSelecionarEquip(eq)}
                        style={{
                          cursor: "pointer",
                          fontWeight: equipSelecionadoId === eq.id ? "bold" : "normal",
                          color: eq.status === "Inativo" ? "#888" : "#000",
                        }}
                      >
                        {eq.nome} [{eq.status}]
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default CadastroPage;
