import { useState } from "react";

function CadastroPage() {
  const [abaAtiva, setAbaAtiva] = useState("areas");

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
  const [superiorArea, setSuperiorArea] = useState("Direção Geral");
  const [statusArea, setStatusArea] = useState("Ativo");
  const [areaSelecionadaId, setAreaSelecionadaId] = useState(null);
  const [areasCadastradas, setAreasCadastradas] = useState([
    { id: 1, codigo: "01", nome: "IDTV", superior: "", status: "Ativo" },
    { id: 2, codigo: "01.01", nome: "Direção Geral", superior: "IDTV", status: "Ativo" },
    { id: 3, codigo: "01.01.01", nome: "Administração", superior: "Direção Geral", status: "Ativo" },
    { id: 4, codigo: "01.01.01.01", nome: "Financeiro", superior: "Administração", status: "Ativo" },
    { id: 5, codigo: "01.01.01.02", nome: "Infraestrutura", superior: "Administração", status: "Ativo" },
    { id: 6, codigo: "01.01.01.03", nome: "RH", superior: "Administração", status: "Ativo" },
    { id: 7, codigo: "01.01.01.04", nome: "Suprimentos", superior: "Administração", status: "Ativo" },
    { id: 8, codigo: "01.01.02", nome: "Comercial", superior: "Direção Geral", status: "Ativo" },
    { id: 9, codigo: "01.01.02.01", nome: "Executivo de contas", superior: "Comercial", status: "Ativo" },
    { id: 10, codigo: "01.01.02.02", nome: "Projetos especiais", superior: "Comercial", status: "Ativo" },
    { id: 11, codigo: "01.01.02.03", nome: "Planejamento", superior: "Comercial", status: "Ativo" },
    { id: 12, codigo: "01.01.02.04", nome: "OPEC", superior: "Comercial", status: "Ativo" },
    { id: 13, codigo: "01.01.02.05", nome: "Mídias digitais", superior: "Comercial", status: "Ativo" },
    { id: 14, codigo: "01.01.03", nome: "Engenharia", superior: "Direção Geral", status: "Ativo" },
    { id: 15, codigo: "01.01.03.01", nome: "Estúdio", superior: "Engenharia", status: "Ativo" },
    { id: 16, codigo: "01.01.03.02", nome: "Externa", superior: "Engenharia", status: "Ativo" },
    { id: 17, codigo: "01.01.03.03", nome: "Jurídico", superior: "Engenharia", status: "Ativo" },
    { id: 18, codigo: "01.01.03.04", nome: "Manutenção", superior: "Engenharia", status: "Ativo" },
    { id: 19, codigo: "01.01.03.05", nome: "Projetos", superior: "Engenharia", status: "Ativo" },
    { id: 20, codigo: "01.01.03.06", nome: "Retransmissão", superior: "Engenharia", status: "Ativo" },
    { id: 21, codigo: "01.01.03.06.01", nome: "Equipe Técnica", superior: "Retransmissão", status: "Ativo" },
    { id: 32, codigo: "01.01.03.06.02", nome: "Angra dos Reis", superior: "Retransmissão", status: "Ativo" },
    { id: 33, codigo: "01.01.03.06.03", nome: "Araçatuba", superior: "Retransmissão", status: "Ativo" },
    { id: 34, codigo: "01.01.03.06.04", nome: "Bauru", superior: "Retransmissão", status: "Ativo" },
    { id: 35, codigo: "01.01.03.06.05", nome: "Bebedouro", superior: "Retransmissão", status: "Ativo" },
    { id: 36, codigo: "01.01.03.06.06", nome: "Caxias do Sul", superior: "Retransmissão", status: "Ativo" },
    { id: 37, codigo: "01.01.03.06.07", nome: "Pelotas", superior: "Retransmissão", status: "Ativo" },
    { id: 38, codigo: "01.01.03.06.08", nome: "Porto Alegre", superior: "Retransmissão", status: "Ativo" },
    { id: 39, codigo: "01.01.03.06.09", nome: "Santa Maria", superior: "Retransmissão", status: "Ativo" },
    { id: 22, codigo: "01.01.04", nome: "Jornalismo", superior: "Direção Geral", status: "Ativo" },
    { id: 23, codigo: "01.01.04.01", nome: "Apresentadores", superior: "Jornalismo", status: "Ativo" },
    { id: 24, codigo: "01.01.04.02", nome: "Edição", superior: "Jornalismo", status: "Ativo" },
    { id: 25, codigo: "01.01.04.03", nome: "Portal e Redes Sociais", superior: "Jornalismo", status: "Ativo" },
    { id: 40, codigo: "01.01.04.04", nome: "Produção de Jornalismo", superior: "Jornalismo", status: "Ativo" },
    { id: 41, codigo: "01.01.04.05", nome: "Reportagem", superior: "Jornalismo", status: "Ativo" },
    { id: 42, codigo: "01.01.05", nome: "Produção Geral", superior: "Direção Geral", status: "Ativo" },
    { id: 29, codigo: "01.01.05.01", nome: "Arte", superior: "Produção Geral", status: "Ativo" },
    { id: 30, codigo: "01.01.05.02", nome: "Operações", superior: "Produção Geral", status: "Ativo" },
    { id: 31, codigo: "01.01.05.03", nome: "Pós-produção", superior: "Produção Geral", status: "Ativo" },
  ]);

  const opcoesSuperior = [
    "IDTV", "Direção Geral", "Administração", "Comercial",
    "Engenharia", "Jornalismo", "Produção Geral", "Retransmissão",
    "Equipe Técnica",
  ].sort((a, b) => a.localeCompare(b, "pt-BR"));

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

  const [contas, setContas] = useState([
    { id: 1, codigo: "01", descricao: "Pessoal", obs: "Grupo de despesas com folha", classe: "Sintética", superior: "", tipo: "Custo", status: "Ativo" },
    { id: 2, codigo: "01.01", descricao: "Salários", obs: "", classe: "Analítica", superior: "01", tipo: "Custo", status: "Ativo" },
    { id: 3, codigo: "01.02", descricao: "Encargos Sociais", obs: "INSS, FGTS, provisões", classe: "Analítica", superior: "01", tipo: "Custo", status: "Ativo" },
    { id: 4, codigo: "02", descricao: "Utilidades e Infraestrutura", obs: "Contas de consumo e estrutura", classe: "Sintética", superior: "", tipo: "Custo", status: "Ativo" },
    { id: 5, codigo: "02.01", descricao: "Energia Elétrica", obs: "", classe: "Analítica", superior: "02", tipo: "Custo", status: "Ativo" },
    { id: 6, codigo: "02.02", descricao: "Aluguéis e Locações", obs: "", classe: "Analítica", superior: "02", tipo: "Custo", status: "Ativo" },
    { id: 7, codigo: "02.03", descricao: "Internet", obs: "", classe: "Analítica", superior: "02", tipo: "Custo", status: "Ativo" },
    { id: 8, codigo: "02.04", descricao: "Telefonia", obs: "Fixa e móvel", classe: "Analítica", superior: "02", tipo: "Custo", status: "Ativo" },
    { id: 9, codigo: "03", descricao: "Manutenção e Operação", obs: "Conservação e equipamentos", classe: "Sintética", superior: "", tipo: "Custo", status: "Ativo" },
    { id: 10, codigo: "03.01", descricao: "Manutenção", obs: "", classe: "Analítica", superior: "03", tipo: "Custo", status: "Ativo" },
    { id: 11, codigo: "03.02", descricao: "Climatização", obs: "Ar-condicionado e refrigeração", classe: "Analítica", superior: "03", tipo: "Custo", status: "Ativo" },
  ]);
  function alternarNo(nomeNo) {
    setNosAbertos((prev) => ({ ...prev, [nomeNo]: !prev[nomeNo] }));
  }

  function limparFormularioArea() {
    setAreaSelecionadaId(null);
    setCodigoArea("");
    setNomeArea("");
    setSuperiorArea("Direção Geral");
    setStatusArea("Ativo");
  }

  function handleAdicionarArea() {
    if (!codigoArea.trim() || !nomeArea.trim()) return;
    setAreasCadastradas([
      ...areasCadastradas,
      { id: Date.now(), codigo: codigoArea.trim(), nome: nomeArea.trim(), superior: superiorArea, status: statusArea },
    ]);
    if (superiorArea) {
      setNosAbertos((prev) => ({ ...prev, [superiorArea]: true }));
    }
    limparFormularioArea();
  }

  function handleSelecionarArea(area) {
    setAreaSelecionadaId(area.id);
    setCodigoArea(area.codigo);
    setNomeArea(area.nome);
    setSuperiorArea(area.superior);
    setStatusArea(area.status);
  }

  function handleEditarArea() {
    if (!areaSelecionadaId || !codigoArea.trim() || !nomeArea.trim()) return;
    setAreasCadastradas(
      areasCadastradas.map((a) =>
        a.id === areaSelecionadaId
          ? { ...a, codigo: codigoArea.trim(), nome: nomeArea.trim(), superior: superiorArea, status: statusArea }
          : a
      )
    );
    limparFormularioArea();
  }

  function handleDesativarArea() {
    if (!areaSelecionadaId) return;
    setAreasCadastradas(
      areasCadastradas.map((a) =>
        a.id === areaSelecionadaId ? { ...a, status: a.status === "Ativo" ? "Inativo" : "Ativo" } : a
      )
    );
    limparFormularioArea();
  }

  function handleExcluirArea() {
    if (!areaSelecionadaId) return;
    setAreasCadastradas(areasCadastradas.filter((a) => a.id !== areaSelecionadaId));
    limparFormularioArea();
  }

  function renderizarArvore(superiorAtual = "") {
    const filhos = [...areasCadastradas]
      .filter((area) => area.superior === superiorAtual)
      .sort((a, b) => a.codigo.localeCompare(b.codigo, "pt-BR", { numeric: true }));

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
              {temFilhos && aberto && renderizarArvore(area.nome)}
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
    if (!codigo.trim() || !nome.trim() || !superior) return;
    setCentrosCusto([
      ...centrosCusto,
      { id: Date.now(), codigo: codigo.trim(), nome: nome.trim(), superior, responsavel: responsavel.trim(), status },
    ]);
    limparFormularioCentro();
  }

  function handleSelecionarCentro(centro) {
    setSelecionadoId(centro.id);
    setCodigo(centro.codigo);
    setNome(centro.nome);
    setSuperior(centro.superior);
    setResponsavel(centro.responsavel);
    setStatus(centro.status);
  }

  function handleEditarCentro() {
    if (!selecionadoId || !codigo.trim() || !nome.trim() || !superior) return;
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
    if (!selecionadoId) return;
    setCentrosCusto(
      centrosCusto.map((c) =>
        c.id === selecionadoId ? { ...c, status: c.status === "Ativo" ? "Inativo" : "Ativo" } : c
      )
    );
    limparFormularioCentro();
  }

  function handleExcluirCentro() {
    if (!selecionadoId) return;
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

  function handleAdicionarConta() {
    if (!codigoConta.trim() || !descricaoConta.trim()) return;
    setContas([
      ...contas,
      {
        id: Date.now(),
        codigo: codigoConta.trim(),
        descricao: descricaoConta.trim(),
        obs: obsConta.trim(),
        classe: classeConta,
        superior: classeConta === "Sintética" && !superiorConta ? "" : superiorConta,
        tipo: tipoConta,
        status: statusConta,
      },
    ]);
    if (superiorConta) {
      setNosContasAbertos((prev) => ({ ...prev, [superiorConta]: true }));
    }
    limparFormularioConta();
  }

  function handleSelecionarConta(conta) {
    setContaSelecionadaId(conta.id);
    setCodigoConta(conta.codigo);
    setDescricaoConta(conta.descricao);
    setObsConta(conta.obs || "");
    setClasseConta(conta.classe || "Analítica");
    setSuperiorConta(conta.superior || "");
    setTipoConta(conta.tipo);
    setStatusConta(conta.status);
  }

  function handleEditarConta() {
    if (!contaSelecionadaId || !codigoConta.trim() || !descricaoConta.trim()) return;
    setContas(
      contas.map((c) =>
        c.id === contaSelecionadaId
          ? {
              ...c,
              codigo: codigoConta.trim(),
              descricao: descricaoConta.trim(),
              obs: obsConta.trim(),
              classe: classeConta,
              superior: superiorConta,
              tipo: tipoConta,
              status: statusConta,
            }
          : c
      )
    );
    limparFormularioConta();
  }

  function handleDesativarConta() {
    if (!contaSelecionadaId) return;
    setContas(
      contas.map((c) =>
        c.id === contaSelecionadaId ? { ...c, status: c.status === "Ativo" ? "Inativo" : "Ativo" } : c
      )
    );
    limparFormularioConta();
  }

  function handleExcluirConta() {
    if (!contaSelecionadaId) return;
    setContas(contas.filter((c) => c.id !== contaSelecionadaId));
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

      <div style={{ marginBottom: "20px" }}>
        <button onClick={() => setAbaAtiva("areas")}>Áreas, Subdivisões e Códigos</button>
        <button style={{ marginLeft: "10px" }} onClick={() => setAbaAtiva("centros")}>Centros de Custo</button>
        <button style={{ marginLeft: "10px" }} onClick={() => setAbaAtiva("contas")}>Contas</button>
      </div>

      {abaAtiva === "areas" && (
        <div style={{ display: "flex", gap: "20px", alignItems: "flex-start" }}>
          <div style={{ textAlign: "left", border: "1px solid #ccc", padding: "10px", width: "350px" }}>
            <h3>Estrutura Organizacional da IDTV</h3>
            {renderizarArvore("")}
          </div>

          <div>
            <h3>Cadastrar Nova Área / Subdivisão</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", width: "300px" }}>
              <input type="text" placeholder="Código (ex: 01.01.04.07)" value={codigoArea} onChange={(e) => setCodigoArea(e.target.value)} />
              <input type="text" placeholder="Nome da Área" value={nomeArea} onChange={(e) => setNomeArea(e.target.value)} />
              <select value={superiorArea} onChange={(e) => setSuperiorArea(e.target.value)}>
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

            <h4 style={{ marginTop: "20px" }}>Áreas Cadastradas</h4>
            <ul>
              {[...areasCadastradas]
                .sort((a, b) => a.codigo.localeCompare(b.codigo, "pt-BR", { numeric: true }))
                .map((area) => (
                  <li
                    key={area.id}
                    onClick={() => handleSelecionarArea(area)}
                    style={{
                      cursor: "pointer",
                      fontWeight: areaSelecionadaId === area.id ? "bold" : "normal",
                    }}
                  >
                    <strong>{area.codigo}</strong> - {area.nome} (Superior: {area.superior || "Nenhum"}) [{area.status}]
                  </li>
                ))}
            </ul>
          </div>
        </div>
      )}

      {abaAtiva === "centros" && (
        <div>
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

          <h4 style={{ marginTop: "20px" }}>Centros de Custo Cadastrados</h4>
          <ul>
            {centrosCusto.map((centro) => (
              <li
                key={centro.id}
                onClick={() => handleSelecionarCentro(centro)}
                style={{ cursor: "pointer", fontWeight: selecionadoId === centro.id ? "bold" : "normal" }}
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

            <h4 style={{ marginTop: "20px" }}>Contas Cadastradas</h4>
            <ul>
              {[...contas]
                .sort((a, b) => a.codigo.localeCompare(b.codigo, "pt-BR", { numeric: true }))
                .map((conta) => (
                  <li
                    key={conta.id}
                    onClick={() => handleSelecionarConta(conta)}
                    style={{
                      cursor: "pointer",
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
    </div>
  );
}

export default CadastroPage;
