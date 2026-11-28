import { useState } from "react";

function App() {
  const [adminAberto, setAdminAberto] = useState(true);
  const [comerAberto, setComerAberto] = useState(true);
  const [engenAberto, setEngenAberto] = useState(true);
  const [jornaAberto, setJornaAberto] = useState(true);
  const [produAberto, setProduAberto] = useState(true);
  const [retransAberto, setRetransAberto] = useState(false);

  const [codigo, setCodigo] = useState("");
  const [nome, setNome] = useState("");
  const [superior, setSuperior] = useState("");
  const [responsavel, setResponsavel] = useState("");
  const [status, setStatus] = useState("Ativo");
  const [centrosCusto, setCentrosCusto] = useState([]);
  const [selecionadoId, setSelecionadoId] = useState(null);

  const sitesRetransmissao = [
    "Santa Maria",
    "Porto Alegre",
    "Pelotas",
    "Caxias do Sul",
    "Angra dos Reis",
    "Araçatuba",
    "Bauru",
    "Bebedouro",
  ];

  const sitesOrdenados = [...sitesRetransmissao].sort((a, b) =>
    a.localeCompare(b, "pt-BR")
  );

  const opcoesSuperior = [
    "ID TV",
    "Direção Geral",
    "Administração",
    "Comercial",
    "Engenharia",
    "Jornalismo",
    "Produção",
    "Retransmissão",
    "Equipe Técnica",
    ...sitesOrdenados,
  ].sort((a, b) => a.localeCompare(b, "pt-BR"));

  function limparFormulario() {
    setSelecionadoId(null);
    setCodigo("");
    setNome("");
    setSuperior("");
    setResponsavel("");
    setStatus("Ativo");
  }

  function handleAdicionar() {
    if (!codigo.trim() || !nome.trim() || !superior) {
      return;
    }

    const novoCentro = {
      id: Date.now(),
      codigo: codigo.trim(),
      nome: nome.trim(),
      superior,
      responsavel: responsavel.trim(),
      status,
    };

    setCentrosCusto([...centrosCusto, novoCentro]);
    limparFormulario();
  }

  function handleSelecionarCentro(centro) {
    setSelecionadoId(centro.id);
    setCodigo(centro.codigo);
    setNome(centro.nome);
    setSuperior(centro.superior);
    setResponsavel(centro.responsavel);
    setStatus(centro.status);
  }

  function handleEditar() {
    if (!selecionadoId || !codigo.trim() || !nome.trim() || !superior) {
      return;
    }

    const listaAtualizada = centrosCusto.map((centro) =>
      centro.id === selecionadoId
        ? {
            ...centro,
            codigo: codigo.trim(),
            nome: nome.trim(),
            superior,
            responsavel: responsavel.trim(),
            status,
          }
        : centro
    );

    setCentrosCusto(listaAtualizada);
    limparFormulario();
  }

  function handleDesativar() {
    if (!selecionadoId) {
      return;
    }

    const listaAtualizada = centrosCusto.map((centro) =>
      centro.id === selecionadoId
        ? {
            ...centro,
            status: centro.status === "Ativo" ? "Inativo" : "Ativo",
          }
        : centro
    );

    setCentrosCusto(listaAtualizada);
    limparFormulario();
  }

  function handleExcluir() {
    if (!selecionadoId) {
      return;
    }

    const listaFiltrada = centrosCusto.filter(
      (centro) => centro.id !== selecionadoId
    );
    setCentrosCusto(listaFiltrada);
    limparFormulario();
  }

  return (
    <div>
      <h1>Sistema Gestão de Custos e Orçamento</h1>

      <div style={{ display: "flex" }}>
        <div
          style={{
            width: "220px",
            borderRight: "1px solid #ccc",
            padding: "10px",
          }}
        >
          <h3>Menu</h3>

          <p>Dashboard</p>

          <h4>Cadastros</h4>

          <div style={{ marginLeft: "15px" }}>
            <p>Estrutura Organizacional</p>
            <p>Plano de Contas</p>
            <p>Usuários</p>
          </div>

          <h4>Orçamento</h4>
          <h4>Custos</h4>
          <h4>Relatórios</h4>
          <h4>Administração</h4>
        </div>

        <div style={{ padding: "20px" }}>
          <div
            style={{
              textAlign: "left",
              marginTop: "20px",
              border: "1px solid #ccc",
              padding: "10px",
              width: "400px",
            }}
          >
            <h3>Estrutura Organizacional da IDTV</h3>

            <ul>
              <li>
                IDTV
                <ul>
                  <li>
                    Direção Geral
                    <ul>
                      <li>
                        <span
                          onClick={() => setAdminAberto(!adminAberto)}
                          style={{ cursor: "pointer" }}
                        >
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
                        <span
                          onClick={() => setComerAberto(!comerAberto)}
                          style={{ cursor: "pointer" }}
                        >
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
                        <span
                          onClick={() => setEngenAberto(!engenAberto)}
                          style={{ cursor: "pointer" }}
                        >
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
                              <span
                                onClick={() => setRetransAberto(!retransAberto)}
                                style={{ cursor: "pointer" }}
                              >
                                {retransAberto
                                  ? "▼ Retransmissão"
                                  : "▶ Retransmissão"}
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
                        <span
                          onClick={() => setJornaAberto(!jornaAberto)}
                          style={{ cursor: "pointer" }}
                        >
                          {jornaAberto ? "▼ Jornalismo" : "▶ Jornalismo"}
                        </span>
                        {jornaAberto && (
                          <ul>
                            <li>Apresentadores</li>
                            <li>Edição</li>
                            <li>Porta e Rede Sociais</li>
                            <li>Produção</li>
                            <li>Reportagem</li>
                          </ul>
                        )}
                      </li>

                      <li>
                        <span
                          onClick={() => setProduAberto(!produAberto)}
                          style={{ cursor: "pointer" }}
                        >
                          {produAberto ? "▼ Produção" : "▶ Produção"}
                        </span>
                        {produAberto && (
                          <ul>
                            <li>Apresentadores</li>
                            <li>Arte e Cenografia</li>
                            <li>Edição</li>
                            <li>Figurino</li>
                            <li>Promoções</li>
                          </ul>
                        )}
                      </li>
                    </ul>
                  </li>
                </ul>
              </li>
            </ul>
          </div>

          <h3>Cadastro de Centro de Custo</h3>

          <p>Código:</p>
          <input
            type="text"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
          />

          <p>Nome:</p>
          <input
            type="text"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
          />

          <p>Superior:</p>
          <select
            value={superior}
            onChange={(e) => setSuperior(e.target.value)}
          >
            <option value="">Selecione</option>
            {opcoesSuperior.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <p>Responsável:</p>
          <input
            type="text"
            value={responsavel}
            onChange={(e) => setResponsavel(e.target.value)}
          />

          <p>Status:</p>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="Ativo">Ativo</option>
            <option value="Inativo">Inativo</option>
          </select>

          <br />
          <br />

          <button onClick={handleAdicionar}>Adicionar</button>
          <button style={{ marginLeft: "10px" }} onClick={handleEditar}>
            Editar
          </button>
          <button style={{ marginLeft: "10px" }} onClick={handleDesativar}>
            Desativar
          </button>
          <button style={{ marginLeft: "10px" }} onClick={handleExcluir}>
            Excluir
          </button>

          <hr />

          <h3>Centros de Custo Cadastrados</h3>

          {centrosCusto.length === 0 ? (
            <p>Nenhum centro de custo cadastrado ainda.</p>
          ) : (
            <ul>
              {centrosCusto.map((item) => (
                <li
                  key={item.id}
                  onClick={() => handleSelecionarCentro(item)}
                  style={{
                    cursor: "pointer",
                    fontWeight: selecionadoId === item.id ? "bold" : "normal",
                    marginBottom: "6px",
                  }}
                >
                  <strong>{item.codigo}</strong> - {item.nome} | Superior:{" "}
                  {item.superior} | Responsável:{" "}
                  {item.responsavel || "Não informado"} | Status: {item.status}
                </li>
              ))}
            </ul>
          )}

          <br />
          <br />
        </div>
      </div>
    </div>
  );
}

export default App;
