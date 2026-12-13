import { useState, useEffect } from "react";

const CATALOGO_EQUIPAMENTOS = {
  Transmissor: [
    "Transmissor Digital ISDB-T",
    "Transmissor Analógico",
    "Excitador / Moduladora",
    "Amplificador de Potência (PA)",
    "Gap Filler",
  ],
  Antena: [
    "Antena Painel UHF (Slot / Dipolo)",
    "Antena Parabólica Banda C",
    "Antena Parabólica Banda Ku",
    "Antena Link / Micro-ondas",
  ],
  "Linha de Transmissão": [
    "Cabo Coaxial Rígido",
    "Cabo Coaxial Flexível (Cellflex/Heliax)",
    "Guia de Onda",
    "Conector / Jumper RF",
  ],
  "LNB / Receptor": [
    "LNB Banda C",
    "LNB Banda Ku",
    "Receptor de Satélite (IRD)",
    "Decoder Profissional",
    "Multiplexador / Remux",
  ],
  "Filtro / Combinador": [
    "Filtro Passa-Banda (Máscara)",
    "Combinador de Canais",
    "Acoplador Direcional",
    "Carga Fantasma",
  ],
  "Ar-Condicionado": [
    "Ar-Condicionado Split",
    "Ar-Condicionado Janela / Parede",
    "Ar-Condicionado de Precisão",
    "Exaustor / Ventilação",
  ],
  "Nobreak / Energia": [
    "Nobreak (UPS)",
    "Banco de Baterias",
    "Retificador / Fonte DC",
    "Grupo Gerador",
    "Transformador / Estabilizador",
    "Quadro Elétrico / DPS",
  ],
  "Torre / Infra": [
    "Torre Estaiada",
    "Torre Autoportante",
    "Abrigo / Container",
    "Sistema de Aterramento / SPDA",
    "Balizamento Noturno",
  ],
  Outros: ["Equipamento de Telemetria", "Switch / Roteador", "Rack 19\"", "Outro Equipamento"],
};

function AtivoPage({ areasCadastradas = [], apiUrl, usuarioLogado }) {
  const somenteLeitura = usuarioLogado?.perfil === "Visualizador";
  const ehTecnico = usuarioLogado?.perfil === "Técnico";

  const [ativos, setAtivos] = useState([]);
  const [site, setSite] = useState("");
  const [cidade, setCidade] = useState("");
  const [categoria, setCategoria] = useState("Transmissor");
  const [equipamento, setEquipamento] = useState(CATALOGO_EQUIPAMENTOS["Transmissor"][0]);
  const [marcaModelo, setMarcaModelo] = useState("");
  const [numeroSerie, setNumeroSerie] = useState("");
  const [estado, setEstado] = useState("Em Operação");
  const [observacao, setObservacao] = useState("");
  const [fotoBase64, setFotoBase64] = useState("");
  const [fotoPreview, setFotoPreview] = useState("");
  const [selecionadoId, setSelecionadoId] = useState(null);
  const [manterLocalFixo, setManterLocalFixo] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState("");

  const [filtroSite, setFiltroSite] = useState("");
  const [filtroCidade, setFiltroCidade] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState("");
  const [fotoAmpliada, setFotoAmpliada] = useState("");

  const servidorBase = apiUrl.replace(/\/api$/, "");

  const areaRetransmissao = areasCadastradas.find(
    (a) => a.nome.toLowerCase() === "retransmissão"
  );
  const codigoRetransmissao = areaRetransmissao ? areaRetransmissao.codigo : "01.01.03.06";

  const areasDisponiveis = [...areasCadastradas]
    .filter((a) => {
      if (a.status !== "Ativo") return false;
      if (ehTecnico) {
        return (
          a.codigo === codigoRetransmissao ||
          a.codigo.startsWith(`${codigoRetransmissao}.`) ||
          a.superior?.toLowerCase() === "retransmissão"
        );
      }
      return true;
    })
    .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));

  async function carregarAtivos() {
    try {
      const resp = await fetch(`${apiUrl}/ativos`);
      if (resp.ok) {
        setAtivos(await resp.json());
      }
    } catch (err) {
      console.error("Erro ao carregar ativos:", err);
    }
  }

  useEffect(() => {
    carregarAtivos();
  }, []);

  function handleTrocarSite(novoSite) {
    setSite(novoSite);
    if (novoSite && novoSite.includes(" - ")) {
      const nomeExtraido = novoSite.split(" - ").slice(1).join(" - ").trim();
      setCidade(nomeExtraido);
    }
  }

  function handleTrocarCategoria(novaCat) {
    setCategoria(novaCat);
    const lista = CATALOGO_EQUIPAMENTOS[novaCat] || [];
    setEquipamento(lista[0] || "");
  }

  function handleSelecionarFoto(e) {
    const arquivo = e.target.files?.[0];
    if (!arquivo) return;

    const leitor = new FileReader();
    leitor.onload = (evento) => {
      const img = new Image();
      img.onload = () => {
        const maxLado = 900;
        let largura = img.width;
        let altura = img.height;
        if (largura > maxLado || altura > maxLado) {
          if (largura > altura) {
            altura = Math.round((altura * maxLado) / largura);
            largura = maxLado;
          } else {
            largura = Math.round((largura * maxLado) / altura);
            altura = maxLado;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = largura;
        canvas.height = altura;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, largura, altura);
        const comprimida = canvas.toDataURL("image/jpeg", 0.75);
        setFotoBase64(comprimida);
        setFotoPreview(comprimida);
      };
      img.src = evento.target.result;
    };
    leitor.readAsDataURL(arquivo);
  }

  function limparFormulario(forcarTudo = false) {
    setSelecionadoId(null);
    if (forcarTudo || !manterLocalFixo) {
      setSite("");
      setCidade("");
    }
    setMarcaModelo("");
    setNumeroSerie("");
    setEstado("Em Operação");
    setObservacao("");
    setFotoBase64("");
    setFotoPreview("");
  }

  async function handleSalvar(e) {
    e.preventDefault();
    if (somenteLeitura || salvando) return;
    if (!site || !cidade.trim() || !categoria || !equipamento.trim()) {
      alert("Preencha os campos obrigatórios: Site, Cidade, Categoria e Equipamento.");
      return;
    }

    setSalvando(true);
    setMensagem("");
    try {
      const payload = {
        site,
        cidade: cidade.trim(),
        categoria,
        equipamento: equipamento.trim(),
        marcaModelo: marcaModelo.trim(),
        numeroSerie: numeroSerie.trim(),
        estado,
        observacao: observacao.trim(),
        fotoBase64,
        cadastradoPor: usuarioLogado?.nome || "",
      };

      if (selecionadoId) {
        await fetch(`${apiUrl}/ativos/${selecionadoId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        setMensagem("Equipamento atualizado com sucesso!");
      } else {
        const resp = await fetch(`${apiUrl}/ativos`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const criado = await resp.json();
        setMensagem(`Equipamento cadastrado! Código gerado: ${criado.codigoPatrimonio}`);
      }

      await carregarAtivos();
      limparFormulario(false);
    } catch (err) {
      alert("Erro ao salvar equipamento. Verifique sua conexão.");
    } finally {
      setSalvando(false);
    }
  }

  function handleSelecionarItem(item) {
    if (somenteLeitura) return;
    setSelecionadoId(item.id);
    setSite(item.site);
    setCidade(item.cidade);
    setCategoria(item.categoria);
    setEquipamento(item.equipamento);
    setMarcaModelo(item.marcaModelo || "");
    setNumeroSerie(item.numeroSerie || "");
    setEstado(item.estado || "Em Operação");
    setObservacao(item.observacao || "");
    setFotoBase64("");
    setFotoPreview(item.fotoUrl ? `${servidorBase}${item.fotoUrl}` : "");
    setMensagem("");
  }

  async function handleExcluir(id) {
    if (usuarioLogado?.perfil !== "Administrador") return;
    if (!window.confirm("Deseja realmente excluir este item do patrimônio?")) return;
    await fetch(`${apiUrl}/ativos/${id}`, { method: "DELETE" });
    await carregarAtivos();
    if (selecionadoId === id) limparFormulario(true);
  }

  const ativosFiltrados = ativos.filter((item) => {
    if (filtroSite && !item.site.toLowerCase().includes(filtroSite.toLowerCase())) return false;
    if (filtroCidade && !item.cidade.toLowerCase().includes(filtroCidade.toLowerCase())) return false;
    if (filtroCategoria && item.categoria !== filtroCategoria) return false;
    return true;
  });

  const estiloInput = {
    width: "100%",
    padding: "10px",
    fontSize: "15px",
    borderRadius: "6px",
    border: "1px solid #ccc",
    boxSizing: "border-box",
  };
  return (
    <div style={{ maxWidth: "1100px" }}>
      <h2 style={{ marginTop: 0 }}>Ativo Imobilizado — Inventário de Campo</h2>

      {mensagem && (
        <div
          style={{
            backgroundColor: "#d4edda",
            color: "#155724",
            border: "1px solid #c3e6cb",
            padding: "10px 14px",
            borderRadius: "6px",
            marginBottom: "15px",
            fontWeight: "bold",
          }}
        >
          ✓ {mensagem}
        </div>
      )}

      <div style={{ display: "flex", gap: "24px", flexWrap: "wrap", alignItems: "flex-start" }}>
        {!somenteLeitura && (
          <form
            onSubmit={handleSalvar}
            style={{
              flex: "1 1 360px",
              maxWidth: "460px",
              backgroundColor: "#f8f9fa",
              padding: "18px",
              borderRadius: "8px",
              border: "1px solid #dee2e6",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ margin: 0, fontSize: "16px" }}>
                {selecionadoId ? "Editar Equipamento" : "Catalogar Equipamento"}
              </h3>
              <label style={{ fontSize: "12px", display: "flex", alignItems: "center", gap: "4px", cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={manterLocalFixo}
                  onChange={(e) => setManterLocalFixo(e.target.checked)}
                />
                Fixar Site/Cidade
              </label>
            </div>

            <div>
              <label style={{ fontSize: "12px", fontWeight: "bold", display: "block", marginBottom: "4px" }}>
                Site / Área *
              </label>
              <select value={site} onChange={(e) => handleTrocarSite(e.target.value)} style={estiloInput} required>
                <option value="">Selecione o Site...</option>
                {areasDisponiveis.map((area) => (
                  <option key={area.id} value={`${area.codigo} - ${area.nome}`}>
                    {area.nome} ({area.codigo})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ fontSize: "12px", fontWeight: "bold", display: "block", marginBottom: "4px" }}>
                Cidade *
              </label>
              <input
                type="text"
                placeholder="Nome da cidade do site"
                value={cidade}
                onChange={(e) => setCidade(e.target.value)}
                style={estiloInput}
                required
              />
            </div>

            <div>
              <label style={{ fontSize: "12px", fontWeight: "bold", display: "block", marginBottom: "4px" }}>
                Categoria *
              </label>
              <select value={categoria} onChange={(e) => handleTrocarCategoria(e.target.value)} style={estiloInput}>
                {Object.keys(CATALOGO_EQUIPAMENTOS).map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ fontSize: "12px", fontWeight: "bold", display: "block", marginBottom: "4px" }}>
                Equipamento Padronizado *
              </label>
              <input
                type="text"
                list="lista-equipamentos-padrao"
                placeholder="Escolha ou digite o equipamento..."
                value={equipamento}
                onChange={(e) => setEquipamento(e.target.value)}
                style={estiloInput}
                required
              />
              <datalist id="lista-equipamentos-padrao">
                {(CATALOGO_EQUIPAMENTOS[categoria] || []).map((eq) => (
                  <option key={eq} value={eq} />
                ))}
              </datalist>
            </div>

            <div style={{ display: "flex", gap: "8px" }}>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: "12px", fontWeight: "bold", display: "block", marginBottom: "4px" }}>
                  Marca / Modelo
                </label>
                <input
                  type="text"
                  placeholder="Ex: Hitachi, Linear..."
                  value={marcaModelo}
                  onChange={(e) => setMarcaModelo(e.target.value)}
                  style={estiloInput}
                />
              </div>

              <div style={{ flex: 1 }}>
                <label style={{ fontSize: "12px", fontWeight: "bold", display: "block", marginBottom: "4px" }}>
                  Nº de Série (opcional)
                </label>
                <input
                  type="text"
                  placeholder="Se houver etiqueta"
                  value={numeroSerie}
                  onChange={(e) => setNumeroSerie(e.target.value)}
                  style={estiloInput}
                />
              </div>
            </div>

            <div>
              <label style={{ fontSize: "12px", fontWeight: "bold", display: "block", marginBottom: "4px" }}>
                Estado de Conservação
              </label>
              <select value={estado} onChange={(e) => setEstado(e.target.value)} style={estiloInput}>
                <option value="Em Operação">Em Operação</option>
                <option value="Reserva / Backup">Reserva / Backup</option>
                <option value="Com Defeito">Com Defeito</option>
              </select>
            </div>

            <div>
              <label
                style={{
                  display: "block",
                  textAlign: "center",
                  padding: "12px",
                  backgroundColor: "#e9ecef",
                  border: "2px dashed #6c757d",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontWeight: "bold",
                  fontSize: "14px",
                  color: "#333",
                }}
              >
                📷 {fotoPreview ? "Trocar Foto do Equipamento" : "Tirar / Anexar Foto (Opcional)"}
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleSelecionarFoto}
                  style={{ display: "none" }}
                />
              </label>

              {fotoPreview && (
                <div style={{ marginTop: "8px", textAlign: "center" }}>
                  <img
                    src={fotoPreview}
                    alt="Prévia"
                    style={{ maxHeight: "140px", borderRadius: "6px", border: "1px solid #ccc" }}
                  />
                </div>
              )}
            </div>

            <input
              type="text"
              placeholder="Observações (opcional)"
              value={observacao}
              onChange={(e) => setObservacao(e.target.value)}
              style={estiloInput}
            />

            <div style={{ display: "flex", gap: "8px", marginTop: "4px" }}>
              <button
                type="submit"
                disabled={salvando}
                style={{
                  flex: 2,
                  padding: "12px",
                  backgroundColor: "#0056b3",
                  color: "#fff",
                  border: "none",
                  borderRadius: "6px",
                  fontWeight: "bold",
                  fontSize: "15px",
                  cursor: "pointer",
                }}
              >
                {salvando ? "Salvando..." : selecionadoId ? "Salvar Alterações" : "Cadastrar Equipamento"}
              </button>

              {selecionadoId && (
                <button
                  type="button"
                  onClick={() => limparFormulario(true)}
                  style={{
                    flex: 1,
                    padding: "12px",
                    backgroundColor: "#6c757d",
                    color: "#fff",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                  }}
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>
        )}
        <div style={{ flex: "2 1 420px" }}>
          <h3 style={{ marginTop: 0, fontSize: "16px" }}>
            Bens Catalogados ({ativosFiltrados.length} de {ativos.length})
          </h3>

          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "12px" }}>
            <input
              type="text"
              placeholder="Filtrar por Site..."
              value={filtroSite}
              onChange={(e) => setFiltroSite(e.target.value)}
              style={{ flex: 1, minWidth: "140px", padding: "8px", borderRadius: "4px", border: "1px solid #ccc" }}
            />
            <input
              type="text"
              placeholder="Filtrar por Cidade..."
              value={filtroCidade}
              onChange={(e) => setFiltroCidade(e.target.value)}
              style={{ flex: 1, minWidth: "140px", padding: "8px", borderRadius: "4px", border: "1px solid #ccc" }}
            />
            <select
              value={filtroCategoria}
              onChange={(e) => setFiltroCategoria(e.target.value)}
              style={{ flex: 1, minWidth: "140px", padding: "8px", borderRadius: "4px", border: "1px solid #ccc" }}
            >
              <option value="">Todas Categorias</option>
              {Object.keys(CATALOGO_EQUIPAMENTOS).map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {ativosFiltrados.length === 0 ? (
            <p style={{ color: "#777" }}>Nenhum equipamento encontrado com esses filtros.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {ativosFiltrados.map((item) => (
                <div
                  key={item.id}
                  onClick={() => handleSelecionarItem(item)}
                  style={{
                    display: "flex",
                    gap: "12px",
                    alignItems: "center",
                    padding: "12px",
                    borderRadius: "6px",
                    border: selecionadoId === item.id ? "2px solid #0056b3" : "1px solid #dee2e6",
                    backgroundColor: "#fff",
                    cursor: somenteLeitura ? "default" : "pointer",
                  }}
                >
                  {item.fotoUrl ? (
                    <img
                      src={`${servidorBase}${item.fotoUrl}`}
                      alt={item.equipamento}
                      onClick={(e) => {
                        e.stopPropagation();
                        setFotoAmpliada(`${servidorBase}${item.fotoUrl}`);
                      }}
                      title="Clique para ampliar a foto"
                      style={{ width: "64px", height: "64px", objectFit: "cover", borderRadius: "4px", border: "1px solid #ccc" }}
                    />
                  ) : (
                    <div
                      style={{
                        width: "64px",
                        height: "64px",
                        backgroundColor: "#f1f3f5",
                        borderRadius: "4px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "11px",
                        color: "#888",
                        textAlign: "center",
                      }}
                    >
                      Sem foto
                    </div>
                  )}

                  <div style={{ flex: 1, fontSize: "13px" }}>
                    <div>
                      <strong style={{ color: "#0056b3" }}>{item.codigoPatrimonio}</strong> —{" "}
                      <strong>{item.equipamento}</strong>{" "}
                      {item.marcaModelo && <span>({item.marcaModelo})</span>}
                    </div>
                    <div style={{ color: "#555", marginTop: "3px" }}>
                      <strong>Site:</strong> {item.site} | <strong>Cidade:</strong> {item.cidade}
                    </div>
                    <div style={{ color: "#666", fontSize: "12px", marginTop: "2px" }}>
                      Cat: {item.categoria} | Série: {item.numeroSerie || "S/N"} | Status:{" "}
                      <strong style={{ color: item.estado === "Com Defeito" ? "#dc3545" : "#28a745" }}>
                        {item.estado}
                      </strong>
                    </div>
                  </div>

                  {usuarioLogado?.perfil === "Administrador" && !ehTecnico && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleExcluir(item.id);
                      }}
                      style={{
                        padding: "6px 10px",
                        backgroundColor: "#dc3545",
                        color: "#fff",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer",
                        fontSize: "12px",
                      }}
                    >
                      Excluir
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {fotoAmpliada && (
        <div
          onClick={() => setFotoAmpliada("")}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.8)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            padding: "20px",
            cursor: "pointer",
          }}
        >
          <img src={fotoAmpliada} alt="Foto ampliada" style={{ maxWidth: "95%", maxHeight: "90%", borderRadius: "8px" }} />
        </div>
      )}
    </div>
  );
}

export default AtivoPage;
