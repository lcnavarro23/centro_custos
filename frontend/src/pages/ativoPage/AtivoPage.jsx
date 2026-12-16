import { useState, useEffect } from "react";

const GRUPOS_EQUIPAMENTOS = [
  "Transmissão",
  "Recepção",
  "Infraestrutura e Energia",
  "Telemetria, TI e Outros",
];

function AtivoPage({ areasCadastradas = [], apiUrl, usuarioLogado }) {
  const somenteLeitura = usuarioLogado?.perfil === "Visualizador";
  const ehTecnico = usuarioLogado?.perfil === "Técnico";
  const ehAdmin = usuarioLogado?.perfil === "Administrador";
  const [codigoPatrimonio, setCodigoPatrimonio] = useState("");
  const [ativos, setAtivos] = useState([]);
  const [catalogo, setCatalogo] = useState([]);
  const [site, setSite] = useState("");
  const [cidade, setCidade] = useState("");
  const [cep, setCep] = useState("");
  const [endereco, setEndereco] = useState("");
  const [categoria, setCategoria] = useState("Transmissão");
  const [equipamento, setEquipamento] = useState("");
  const [marcaModelo, setMarcaModelo] = useState("");
  const [numeroSerie, setNumeroSerie] = useState("");
  const [estado, setEstado] = useState("Em Operação");
  const [valor, setValor] = useState("");
  const [observacao, setObservacao] = useState("");
  const [fotoBase64, setFotoBase64] = useState("");
  const [fotoPreview, setFotoPreview] = useState("");
  const [selecionadoId, setSelecionadoId] = useState(null);
  const [manterLocalFixo, setManterLocalFixo] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState("");
  const [exibirRelatorioSeguro, setExibirRelatorioSeguro] = useState(false);
  const [filtroSite, setFiltroSite] = useState("");
  const [filtroCidade, setFiltroCidade] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState("");
  const [fotoAmpliada, setFotoAmpliada] = useState("");

  const servidorBase = apiUrl.replace(/\/api$/, "");

  const areaRetransmissao = areasCadastradas.find(
    (a) => a.nome.toLowerCase() === "retransmissão"
  );
  const codigoRetransmissao = areaRetransmissao ? areaRetransmissao.codigo : "01.01.03.06";

    const sitesPermitidosTecnico = usuarioLogado?.sitesPermitidos || [];

  const areasDisponiveis = [...areasCadastradas]
    .filter((a) => {
      if (a.status !== "Ativo") return false;
      if (ehTecnico) {
        return sitesPermitidosTecnico.includes(a.codigo);
      }
      return true;
    })
    .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));

  async function carregarDadosAtivos() {
    try {
      const [respAtivos, respCat] = await Promise.all([
        fetch(`${apiUrl}/ativos`),
        fetch(`${apiUrl}/catalogo-equipamentos`),
      ]);
      if (respAtivos.ok) setAtivos(await respAtivos.json());
      if (respCat.ok) {
        const listaCat = await respCat.json();
        setCatalogo(listaCat);
        const ativosDoGrupo = listaCat.filter((c) => c.status === "Ativo" && c.grupo === categoria);
        if (ativosDoGrupo.length > 0 && !equipamento) {
          setEquipamento(ativosDoGrupo[0].nome);
        }
      }
    } catch (err) {
      console.error("Erro ao carregar ativos:", err);
    }
  }

  useEffect(() => {
    carregarDadosAtivos();
  }, []);

  const equipamentosDoGrupo = catalogo.filter(
    (c) => c.status === "Ativo" && c.grupo === categoria
  );

  function handleTrocarSite(novoSite) {
    setSite(novoSite);
    if (novoSite && novoSite.includes(" - ")) {
      const nomeExtraido = novoSite.split(" - ").slice(1).join(" - ").trim();
      setCidade(nomeExtraido);
    }
  }

  function handleTrocarCategoria(novaCat) {
    setCategoria(novaCat);
    const lista = catalogo.filter((c) => c.status === "Ativo" && c.grupo === novaCat);
    setEquipamento(lista.length > 0 ? lista[0].nome : "");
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
    setCodigoPatrimonio("");
    if (forcarTudo || !manterLocalFixo) {
      setSite("");
      setCidade("");
      setCep("");
      setEndereco("");
    }
    setMarcaModelo("");
    setNumeroSerie("");
    setEstado("Em Operação");
    setValor("");
    setObservacao("");
    setFotoBase64("");
    setFotoPreview("");
  }

  async function handleSalvar(e) {
    e.preventDefault();
    if (somenteLeitura || salvando) return;
    if (!site || !categoria || !equipamento) {
      alert("Selecione Site, Grupo e um Equipamento cadastrado.");
      return;
    }

    const cidadeFinal =
      cidade.trim() ||
      (site.includes(" - ") ? site.split(" - ").slice(1).join(" - ").trim() : site);

    setSalvando(true);
    setMensagem("");
    try {
      const payload = {
        codigoPatrimonio: ehAdmin ? codigoPatrimonio.trim().toUpperCase() : "",
        perfilUsuario: usuarioLogado?.perfil || "",
        site,
        cidade: cidadeFinal,
        cep: cep.trim(),
        endereco: endereco.trim(),
        categoria,
        equipamento,
        marcaModelo: marcaModelo.trim(),
        numeroSerie: numeroSerie.trim(),
        estado,
        valor: valor !== "" ? Number(valor) : 0,
        observacao: observacao.trim(),
        fotoBase64,
        cadastradoPor: usuarioLogado?.nome || "",
      };

      if (selecionadoId) {
        const resp = await fetch(`${apiUrl}/ativos/${selecionadoId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const resultado = await resp.json();
        if (!resp.ok) {
          alert(resultado.erro || "Erro ao atualizar equipamento.");
          return;
        }
        setMensagem("Equipamento atualizado com sucesso!");
      } else {
        const resp = await fetch(`${apiUrl}/ativos`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const criado = await resp.json();
        if (!resp.ok) {
          alert(criado.erro || "Erro ao cadastrar equipamento.");
          return;
        }
        setMensagem(`Equipamento cadastrado! Código gerado: ${criado.codigoPatrimonio}`);
      }

      await carregarDadosAtivos();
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
    setCodigoPatrimonio(item.codigoPatrimonio || "");
    setSite(item.site);
    setCidade(item.cidade || "");
    setCep(item.cep || "");
    setEndereco(item.endereco || "");
    setCategoria(item.categoria);
    setEquipamento(item.equipamento);
    setMarcaModelo(item.marcaModelo || "");
    setNumeroSerie(item.numeroSerie || "");
    setEstado(item.estado || "Em Operação");
    setValor(item.valor ? String(item.valor) : "");
    setObservacao(item.observacao || "");
    setFotoBase64("");
    setFotoPreview(item.fotoUrl ? `${servidorBase}${item.fotoUrl}` : "");
    setMensagem("");
  }

  async function handleExcluir(id) {
    if (usuarioLogado?.perfil !== "Administrador") return;
    if (!window.confirm("Deseja realmente excluir este item do patrimônio?")) return;
    try {
      const resp = await fetch(`${apiUrl}/ativos/${id}`, { method: "DELETE" });
      if (!resp.ok) {
        const erro = await resp.json().catch(() => ({}));
        alert(erro.erro || `Erro ao excluir (código ${resp.status}).`);
        return;
      }
      await carregarDadosAtivos();
      if (selecionadoId === id) limparFormulario(true);
      setMensagem("Equipamento excluído com sucesso!");
    } catch (err) {
      alert("Erro de conexão ao tentar excluir o equipamento.");
    }
  }

   const ativosFiltrados = ativos.filter((item) => {
    if (ehTecnico) {
      const codigoSiteItem = item.site?.split(" - ")[0]?.trim();
      if (!sitesPermitidosTecnico.includes(codigoSiteItem)) return false;
    }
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
           {ehAdmin && (
            <div style={{ marginBottom: "8px" }}>
              <label style={{ display: "block", fontSize: "12px", fontWeight: "bold" }}>
                Código Patrimonial (opcional — deixe vazio para gerar automático)
              </label>
              <input
                type="text"
                placeholder="Ex: ATV-0003"
                value={codigoPatrimonio}
                onChange={(e) => setCodigoPatrimonio(e.target.value.toUpperCase())}
              />
            </div>
          )}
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

           <div style={{ display: "flex", gap: "10px" }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>
                CEP
              </label>
              <input
                type="text"
                placeholder="Ex: 01310-100"
                value={cep}
                onChange={(e) => setCep(e.target.value)}
                style={{ width: "100%", padding: "8px", boxSizing: "border-box" }}
              />
            </div>
            <div style={{ flex: 2 }}>
              <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>
                Endereço
              </label>
              <input
                type="text"
                placeholder="Ex: Av. Paulista, 1000"
                value={endereco}
                onChange={(e) => setEndereco(e.target.value)}
                style={{ width: "100%", padding: "8px", boxSizing: "border-box" }}
              />
            </div>
          </div>
          <div style={{ marginBottom: "8px" }}>
            <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>
              Grupo *
            </label>
            <select
              value={categoria}
              onChange={(e) => handleTrocarCategoria(e.target.value)}
              style={{ width: "100%", padding: "8px", boxSizing: "border-box" }}
            >
              {GRUPOS_EQUIPAMENTOS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

            <div>
              <label style={{ fontSize: "12px", fontWeight: "bold", display: "block", marginBottom: "4px" }}>
                Equipamento Padronizado *
              </label>
              <select
                value={equipamento}
                onChange={(e) => setEquipamento(e.target.value)}
                style={estiloInput}
                required
              >
                <option value="">
                  {equipamentosDoGrupo.length === 0
                    ? "Nenhum equipamento cadastrado neste grupo..."
                    : "Selecione o Equipamento..."}
                </option>
                {equipamentosDoGrupo.map((eq) => (
                  <option key={eq.id} value={eq.nome}>
                    {eq.nome}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: "flex", gap: "8px" }}>
                            <div style={{ flex: 1 }}>
                <label style={{ fontSize: "12px", fontWeight: "bold", display: "block", marginBottom: "4px" }}>
                  Modelo
                </label>
                <input
                  type="text"
                  placeholder="Informe o modelo..."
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

                      <div style={{ display: "flex", gap: "10px" }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>
                Estado de Conservação
              </label>
              <select
                value={estado}
                onChange={(e) => setEstado(e.target.value)}
                style={{ width: "100%", padding: "8px", boxSizing: "border-box" }}
              >
                <option value="Em Operação">Em Operação</option>
                <option value="Reserva / Backup">Reserva / Backup</option>
                <option value="Em Manutenção">Em Manutenção</option>
                <option value="Inativo / Sucata">Inativo / Sucata</option>
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>
                Valor (R$)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder="Ex: 15000.00"
                value={valor}
                onChange={(e) => setValor(e.target.value)}
                style={{ width: "100%", padding: "8px", boxSizing: "border-box" }}
              />
            </div>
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
              <option value="">Todos os Grupos</option>
              {GRUPOS_EQUIPAMENTOS.map((grp) => (
                <option key={grp} value={grp}>
                  {grp}
                </option>
              ))}
            </select>
                        {!ehTecnico && (
              <button
                type="button"
                onClick={() => setExibirRelatorioSeguro(true)}
                style={{
                  padding: "8px 14px",
                  backgroundColor: "#198754",
                  color: "#fff",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                  fontWeight: "bold",
                  fontSize: "13px",
                }}
              >
                📄 Relatório PDF (Seguro)
              </button>
            )}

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
                      Grupo: {item.categoria} | Série: {item.numeroSerie || "S/N"} | Status:{" "}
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
            {exibirRelatorioSeguro && (
        <div
          id="area-impressao-seguro"
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "#525659",
            zIndex: 10000,
            overflowY: "auto",
            padding: "20px",
          }}
        >
          <style>{`
            @media print {
              body * { visibility: hidden; }
              #area-impressao-seguro, #area-impressao-seguro * { visibility: visible; }
              #area-impressao-seguro {
                position: static !important;
                background: #fff !important;
                padding: 0 !important;
                overflow: visible !important;
              }
              .barra-acoes-pdf { display: none !important; }
              .folha-a4-seguro {
                box-shadow: none !important;
                margin: 0 !important;
                width: 100% !important;
                max-width: 100% !important;
                padding: 10mm !important;
              }
            }
          `}</style>

          <div
            className="barra-acoes-pdf"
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
              Pré-visualização do Laudo de Inventário Patrimonial (Formato A4)
            </span>
            <div style={{ display: "flex", gap: "10px" }}>
              <button
                type="button"
                                onClick={() => {
                  const conteudo = document.querySelector(".folha-a4-seguro").innerHTML;
                  const janela = window.open("", "_blank", "width=900,height=700");
                  janela.document.write(`
                    <html>
                      <head>
                        <title>Laudo de Inventário Patrimonial - IDTV</title>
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
                onClick={() => setExibirRelatorioSeguro(false)}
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
            className="folha-a4-seguro"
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
            <div
              style={{
                borderBottom: "2px solid #003366",
                paddingBottom: "10px",
                marginBottom: "16px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-end",
              }}
            >
              <div>
                <h2 style={{ margin: 0, color: "#003366", fontSize: "18px" }}>
                  IDTV — INVENTÁRIO DE ATIVO IMOBILIZADO (SEGURO PATRIMONIAL)
                </h2>
                <div style={{ fontSize: "12px", color: "#444", marginTop: "4px" }}>
                  <strong>Filtro Site:</strong> {filtroSite || "Todos"} |{" "}
                  <strong>Cidade:</strong> {filtroCidade || "Todas"} |{" "}
                  <strong>Grupo:</strong> {filtroCategoria || "Todos"}
                </div>
              </div>
              <div style={{ textAlign: "right", fontSize: "11px", color: "#555" }}>
                <div><strong>Emissão:</strong> {new Date().toLocaleDateString("pt-BR")}</div>
                <div><strong>Responsável:</strong> {usuarioLogado?.nome || "Administração"}</div>
                <div style={{ whiteSpace: "nowrap" }}><strong>Total de Bens:</strong> {ativosFiltrados.length}</div>
                <div>
                  <strong>Valor Total:</strong>{" "}
                  {ativosFiltrados
                    .reduce((acc, item) => acc + Number(item.valor || 0), 0)
                    .toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                </div>

              </div>
            </div>

            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: "11px",
              }}
            >
              <thead>
                <tr style={{ backgroundColor: "#003366", color: "#fff" }}>
                  <th style={{ border: "1px solid #ccc", padding: "6px", textAlign: "left" }}>Patrimônio</th>
                  <th style={{ border: "1px solid #ccc", padding: "6px", textAlign: "left" }}>Site / Cidade</th>
                  <th style={{ border: "1px solid #ccc", padding: "6px", textAlign: "left" }}>Grupo</th>
                  <th style={{ border: "1px solid #ccc", padding: "6px", textAlign: "left" }}>Equipamento / Modelo</th>
                  <th style={{ border: "1px solid #ccc", padding: "6px", textAlign: "left" }}>Nº Série</th>
                  <th style={{ border: "1px solid #ccc", padding: "6px", textAlign: "left" }}>Estado</th>
                  <th style={{ border: "1px solid #ccc", padding: "6px", textAlign: "right" }}>Valor (R$)</th>
                  <th style={{ border: "1px solid #ccc", padding: "6px", textAlign: "center" }}>Foto</th>
                </tr>
              </thead>
              <tbody>
                {ativosFiltrados.map((item, idx) => (
                  <tr
                    key={item.id}
                    style={{
                      backgroundColor: idx % 2 === 0 ? "#fff" : "#f8f9fa",
                      pageBreakInside: "avoid",
                    }}
                  >
                    <td style={{ border: "1px solid #ccc", padding: "6px", fontWeight: "bold" }}>
                      {item.codigoPatrimonio}
                    </td>
                    <td style={{ border: "1px solid #ccc", padding: "6px" }}>
                      <div>{item.site}</div>
                                            <div style={{ color: "#555" }}>
                        {item.endereco || item.cidade}
                        {item.cep ? ` — CEP: ${item.cep}` : ""}
                      </div>

                    </td>
                    <td style={{ border: "1px solid #ccc", padding: "6px" }}>{item.categoria}</td>
                    <td style={{ border: "1px solid #ccc", padding: "6px" }}>
                      <strong>{item.equipamento}</strong>
                      {item.marcaModelo && <div style={{ color: "#444" }}>Mod: {item.marcaModelo}</div>}
                    </td>
                    <td style={{ border: "1px solid #ccc", padding: "6px" }}>{item.numeroSerie || "S/N"}</td>
                    <td style={{ border: "1px solid #ccc", padding: "6px" }}>{item.estado}</td>
                    <td style={{ border: "1px solid #ccc", padding: "6px", textAlign: "right", whiteSpace: "nowrap" }}>
                      {Number(item.valor || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                    </td>

                    <td style={{ border: "1px solid #ccc", padding: "4px", textAlign: "center", width: "56px" }}>
                      {item.fotoUrl ? (
                        <img
                          src={`${servidorBase}${item.fotoUrl}`}
                          alt={item.codigoPatrimonio}
                          style={{ width: "48px", height: "48px", objectFit: "cover", borderRadius: "2px" }}
                        />
                      ) : (
                        <span style={{ color: "#999", fontSize: "10px" }}>—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div
              style={{
                marginTop: "24px",
                paddingTop: "12px",
                borderTop: "1px solid #ccc",
                display: "flex",
                justifyContent: "space-between",
                fontSize: "11px",
                color: "#555",
              }}
            >
              <span>Documento gerado eletronicamente pelo Sistema de Gestão IDTV</span>
              <span>Assinatura Responsável Técnico: ______________________________________</span>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default AtivoPage;
