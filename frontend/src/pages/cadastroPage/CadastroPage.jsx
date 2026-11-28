import { useState } from "react";

function CadastroPage() {
  const [abaAtiva, setAbaAtiva] = useState("areas");

  const [adminAberto, setAdminAberto] = useState(true);
  const [comerAberto, setComerAberto] = useState(true);
  const [engenAberto, setEngenAberto] = useState(true);
  const [jornaAberto, setJornaAberto] = useState(true);
  const [produAberto, setProduAberto] = useState(true);
  const [retransAberto, setRetransAberto] = useState(false);

  const [codigoArea, setCodigoArea] = useState("");
  const [nomeArea, setNomeArea] = useState("");
  const [superiorArea, setSuperiorArea] = useState("Engenharia");
  const [statusArea, setStatusArea] = useState("Ativo");
  const [areasCadastradas, setAreasCadastradas] = useState([
    { id: 1, codigo: "01.01", nome: "Direção Geral", superior: "IDTV", status: "Ativo" },
    { id: 2, codigo: "01.01.04", nome: "Engenharia", superior: "Direção Geral", status: "Ativo" },
    { id: 3, codigo: "01.01.04.06", nome: "Retransmissão", superior: "Engenharia", status: "Ativo" },
  ]);

  const sitesRetransmissao = [
    "Santa Maria", "Porto Alegre", "Pelotas", "Caxias do Sul",
    "Angra dos Reis", "Araçatuba", "Bauru", "Bebedouro",
  ];

  const sitesOrdenados = [...sitesRetransmissao].sort((a, b) => a.localeCompare(b, "pt-BR"));

  const opcoesSuperior = [
    "IDTV", "Direção Geral", "Administração", "Comercial",
    "Engenharia", "Jornalismo", "Produção", "Retransmissão",
    "Equipe Técnica", ...sitesOrdenados,
  ].sort((a, b) => a.localeCompare(b, "pt-BR"));

  const [codigo, setCodigo] = useState("");
  const [nome, setNome] = useState("");
  const [superior, setSuperior] = useState("");
  const [responsavel, setResponsavel] = useState("");
  const [status, setStatus] = useState("Ativo");
  const [centrosCusto, setCentrosCusto] = useState([]);
  const [selecionadoId, setSelecionadoId] = useState(null);

  const [codigoConta, setCodigoConta] = useState("");
  const [descricaoConta, setDescricaoConta] = useState("");
  const [tipoConta, setTipoConta] = useState("Custo");
  const [statusConta, setStatusConta] = useState("Ativo");
  const [contas, setContas] = useState([]);

  function handleAdicionarArea() {
    if (!codigoArea.trim() || !nomeArea.trim() || !superiorArea) return;
    setAreasCadastradas([
      ...areasCadastradas,
      { id: Date.now(), codigo: codigoArea.trim(), nome: nomeArea.trim(), superior: superiorArea, status: statusArea },
    ]);
    setCodigoArea("");
    setNomeArea("");
    setSuperiorArea("Engenharia");
    setStatusArea("Ativo");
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

  function handleAdicionarConta() {
    if (!codigoConta.trim() || !descricaoConta.trim()) return;
    setContas([
      ...contas,
      { id: Date.now(), codigo: codigoConta.trim(), descricao: descricaoConta.trim(), tipo: tipoConta, status: statusConta },
    ]);
    setCodigoConta("");
    setDescricaoConta("");
    setTipoConta("Custo");
    setStatusConta("Ativo");
  }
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
            <ul>
              <li>
                IDTV
                <ul>
                  <li>
                    Direção Geral
                    <ul>
                      <li>
                        <span onClick={() => setAdminAberto(!adminAberto)} style={{ cursor: "pointer" }}>
                          {adminAberto ? "▼ Administração" : "▶ Administração"}
                        </span>
                        {adminAberto && (
                          <ul>
                            <li>Financeiro</li>
                            <li>Infraestrutura</li>
                            <li>RH</li>
                            <li>Suprimentos</li>
                          </ul>
                        )}
                      </li>
                      <li>
                        <span onClick={() => setComerAberto(!comerAberto)} style={{ cursor: "pointer" }}>
                          {comerAberto ? "▼ Comercial" : "▶ Comercial"}
                        </span>
                        {comerAberto && (
                          <ul>
                            <li>Executivo de contas</li>
                            <li>Projetos especiais</li>
                            <li>Planejamento</li>
                            <li>OPEC</li>
                            <li>Mídias digitais</li>
                          </ul>
                        )}
                      </li>
                      <li>
                        <span onClick={() => setEngenAberto(!engenAberto)} style={{ cursor: "pointer" }}>
                          {engenAberto ? "▼ Engenharia" : "▶ Engenharia"}
                        </span>
                        {engenAberto && (
                          <ul>
                            <li>Estúdio</li>
                            <li>Externa</li>
                            <li>Jurídico</li>
                            <li>Manutenção</li>
                            <li>Projetos</li>
                            <li>
                              <span onClick={() => setRetransAberto(!retransAberto)} style={{ cursor: "pointer" }}>
                                {retransAberto ? "▼ Retransmissão" : "▶ Retransmissão"}
                              </span>
                              {retransAberto && (
                                <ul>
                                  <li>Equipe Técnica</li>
                                  {sitesOrdenados.map((site) => (
                                    <li key={site}>{site}</li>
                                  ))}
                                </ul>
                              )}
                            </li>
                          </ul>
                        )}
                      </li>
                      <li>
                        <span onClick={() => setJornaAberto(!jornaAberto)} style={{ cursor: "pointer" }}>
                          {jornaAberto ? "▼ Jornalismo" : "▶ Jornalismo"}
                        </span>
                        {jornaAberto && (
                          <ul>
                            <li>Apresentadores</li>
                            <li>Edição</li>
                            <li>Portal e Redes Sociais</li>
                            <li>Produção</li>
                            <li>Reportagem</li>
                          </ul>
                        )}
                      </li>
                      <li>
                        <span onClick={() => setProduAberto(!produAberto)} style={{ cursor: "pointer" }}>
                          {produAberto ? "▼ Produção" : "▶ Produção"}
                        </span>
                        {produAberto && (
                          <ul>
                            <li>Arte</li>
                            <li>Operações</li>
                            <li>Pós-produção</li>
                          </ul>
                        )}
                      </li>
                    </ul>
                  </li>
                </ul>
              </li>
            </ul>
          </div>

          <div>
            <h3>Cadastrar Nova Área / Subdivisão</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", width: "300px" }}>
              <input type="text" placeholder="Código (ex: 01.01.04.07)" value={codigoArea} onChange={(e) => setCodigoArea(e.target.value)} />
              <input type="text" placeholder="Nome da Área" value={nomeArea} onChange={(e) => setNomeArea(e.target.value)} />
              <select value={superiorArea} onChange={(e) => setSuperiorArea(e.target.value)}>
                {opcoesSuperior.map((op) => (
                  <option key={op} value={op}>{op}</option>
                ))}
              </select>
              <select value={statusArea} onChange={(e) => setStatusArea(e.target.value)}>
                <option value="Ativo">Ativo</option>
                <option value="Inativo">Inativo</option>
              </select>
              <button onClick={handleAdicionarArea}>Adicionar Área</button>
            </div>

            <h4 style={{ marginTop: "20px" }}>Áreas Cadastradas</h4>
            <ul>
              {areasCadastradas.map((area) => (
                <li key={area.id}>
                  <strong>{area.codigo}</strong> - {area.nome} (Superior: {area.superior}) [{area.status}]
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
              <button onClick={handleEditarCentro} disabled={!selecionadoId}>Salvar Edição</button>
              <button onClick={handleDesativarCentro} disabled={!selecionadoId}>Ativar/Inativar</button>
              <button onClick={handleExcluirCentro} disabled={!selecionadoId}>Excluir</button>
            </div>
          </div>

          <h4 style={{ marginTop: "20px" }}>Lista de Centros de Custo</h4>
          <ul>
            {centrosCusto.map((centro) => (
              <li
                key={centro.id}
                onClick={() => handleSelecionarCentro(centro)}
                style={{ cursor: "pointer", fontWeight: selecionadoId === centro.id ? "bold" : "normal" }}
              >
                {centro.codigo} - {centro.nome} | Superior: {centro.superior} | Resp: {centro.responsavel} [{centro.status}]
              </li>
            ))}
          </ul>
        </div>
      )}

      {abaAtiva === "contas" && (
        <div>
          <h3>Cadastro de Contas (Plano de Contas)</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px", width: "300px" }}>
            <input type="text" placeholder="Código da Conta" value={codigoConta} onChange={(e) => setCodigoConta(e.target.value)} />
            <input type="text" placeholder="Descrição da Conta" value={descricaoConta} onChange={(e) => setDescricaoConta(e.target.value)} />
            <select value={tipoConta} onChange={(e) => setTipoConta(e.target.value)}>
              <option value="Custo">Custo</option>
              <option value="Despesa">Despesa</option>
              <option value="Investimento">Investimento</option>
            </select>
            <select value={statusConta} onChange={(e) => setStatusConta(e.target.value)}>
              <option value="Ativo">Ativo</option>
              <option value="Inativo">Inativo</option>
            </select>
            <button onClick={handleAdicionarConta}>Adicionar Conta</button>
          </div>

          <h4 style={{ marginTop: "20px" }}>Contas Cadastradas</h4>
          <ul>
            {contas.map((conta) => (
              <li key={conta.id}>
                {conta.codigo} - {conta.descricao} ({conta.tipo}) [{conta.status}]
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default CadastroPage;
