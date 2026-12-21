import { useState, useEffect } from "react";
function formatarCep(valor) {
  const digitos = String(valor || "").replace(/\D/g, "").slice(0, 8);
  if (digitos.length <= 5) return digitos;
  return `${digitos.slice(0, 5)}-${digitos.slice(5)}`;
}

function formatarTelefone(valor) {
  const digitos = String(valor || "").replace(/\D/g, "").slice(0, 11);
  if (digitos.length === 0) return "";
  if (digitos.length <= 2) return `(${digitos}`;
  if (digitos.length <= 6) return `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`;
  if (digitos.length <= 10) {
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
  }
  return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
}

function formatarCpf(valor) {
  const digitos = String(valor || "").replace(/\D/g, "").slice(0, 11);
  if (digitos.length <= 3) return digitos;
  if (digitos.length <= 6) return `${digitos.slice(0, 3)}.${digitos.slice(3)}`;
  if (digitos.length <= 9) {
    return `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6)}`;
  }
  return `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6, 9)}-${digitos.slice(9)}`;
}

function formatarCnpj(valor) {
  const digitos = String(valor || "").replace(/\D/g, "").slice(0, 14);
  if (digitos.length <= 2) return digitos;
  if (digitos.length <= 5) return `${digitos.slice(0, 2)}.${digitos.slice(2)}`;
  if (digitos.length <= 8) {
    return `${digitos.slice(0, 2)}.${digitos.slice(2, 5)}.${digitos.slice(5)}`;
  }
  if (digitos.length <= 12) {
    return `${digitos.slice(0, 2)}.${digitos.slice(2, 5)}.${digitos.slice(5, 8)}/${digitos.slice(8)}`;
  }
  return `${digitos.slice(0, 2)}.${digitos.slice(2, 5)}.${digitos.slice(5, 8)}/${digitos.slice(8, 12)}-${digitos.slice(12)}`;
}

function normalizarEmail(valor) {
  return String(valor || "").replace(/\s+/g, "").toLowerCase();
}

function PrestadoresPage({ apiUrl, usuarioLogado }) {
  const somenteLeitura = usuarioLogado?.perfil === "Visualizador";
  const [prestadores, setPrestadores] = useState([]);
  const [selecionadoId, setSelecionadoId] = useState(null);
  const [nome, setNome] = useState("");
  const [cpf, setCpf] = useState("");
  const [empresa, setEmpresa] = useState("");
  const [cnpj, setCnpj] = useState("");
  const [especialidade, setEspecialidade] = useState("");
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");
  const [telefoneEmpresarial, setTelefoneEmpresarial] = useState("");
  const [emailEmpresarial, setEmailEmpresarial] = useState("");
  const [enderecoPessoal, setEnderecoPessoal] = useState("");
  const [bairroPessoal, setBairroPessoal] = useState("");
  const [cidadeUfPessoal, setCidadeUfPessoal] = useState("");
  const [cepPessoal, setCepPessoal] = useState("");
  const [enderecoEmpresarial, setEnderecoEmpresarial] = useState("");
  const [bairroEmpresarial, setBairroEmpresarial] = useState("");
  const [cidadeUfEmpresarial, setCidadeUfEmpresarial] = useState("");
  const [cepEmpresarial, setCepEmpresarial] = useState("");
  const [sitesAtendidos, setSitesAtendidos] = useState("");
  const [observacao, setObservacao] = useState("");
  const [status, setStatus] = useState("Ativo");
  const [busca, setBusca] = useState("");
  const [remetenteId, setRemetenteId] = useState("");
  const [tipoRemetente, setTipoRemetente] = useState("empresarial");
  const [destinatarioId, setDestinatarioId] = useState("");
  const [tipoDestinatario, setTipoDestinatario] = useState("pessoal");
  const [mensagem, setMensagem] = useState("");
  const cpfLimpoAtual = String(cpf || "").replace(/\D/g, "");
  const cnpjLimpoAtual = String(cnpj || "").replace(/\D/g, "");
  const duplicadoCpf =
    cpfLimpoAtual.length === 11
      ? prestadores.find(
          (p) =>
            String(p.id) !== String(selecionadoId) &&
            String(p.cpf || "").replace(/\D/g, "") === cpfLimpoAtual
        )
      : null;

  const duplicadoCnpj =
    cnpjLimpoAtual.length === 14
      ? prestadores.find(
          (p) =>
            String(p.id) !== String(selecionadoId) &&
            String(p.cnpj || "").replace(/\D/g, "") === cnpjLimpoAtual
        )
      : null;

  async function carregarPrestadores() {
    try {
      const resp = await fetch(`${apiUrl}/prestadores`);
      if (resp.ok) setPrestadores(await resp.json());
    } catch (err) {
      console.error("Erro ao carregar prestadores:", err);
    }
  }

  useEffect(() => {
    carregarPrestadores();
  }, []);

  function montarPayload(statusFinal = status) {
    return {
      nome,
      cpf,
      empresa,
      cnpj,
      especialidade,
      telefone,
      email,
      telefoneEmpresarial,
      emailEmpresarial,
      enderecoPessoal,
      bairroPessoal,
      cidadeUfPessoal,
      cepPessoal,
      enderecoEmpresarial,
      bairroEmpresarial,
      cidadeUfEmpresarial,
      cepEmpresarial,
      sitesAtendidos,
      observacao,
      status: statusFinal,
    };
  }

  function limparFormulario() {
    setSelecionadoId(null);
    setNome("");
    setCpf("");
    setEmpresa("");
    setCnpj("");
    setEspecialidade("");
    setTelefone("");
    setEmail("");
    setTelefoneEmpresarial("");
    setEmailEmpresarial("");
    setEnderecoPessoal("");
    setBairroPessoal("");
    setCidadeUfPessoal("");
    setCepPessoal("");
    setEnderecoEmpresarial("");
    setBairroEmpresarial("");
    setCidadeUfEmpresarial("");
    setCepEmpresarial("");
    setSitesAtendidos("");
    setObservacao("");
    setStatus("Ativo");
  }

  function handleSelecionar(item) {
    setSelecionadoId(item.id);
    setNome(item.nome || "");
    setCpf(formatarCpf(item.cpf || ""));
    setEmpresa(item.empresa || "");
    setCnpj(formatarCnpj(item.cnpj || ""));
    setEspecialidade(item.especialidade || "");
    setTelefone(item.telefone || "");
    setEmail(item.email || "");
    setTelefoneEmpresarial(item.telefoneEmpresarial || "");
    setEmailEmpresarial(item.emailEmpresarial || "");
    setEnderecoPessoal(item.enderecoPessoal || "");
    setBairroPessoal(item.bairroPessoal || "");
    setCidadeUfPessoal(item.cidadeUfPessoal || "");
    setCepPessoal(item.cepPessoal || "");
    setEnderecoEmpresarial(item.enderecoEmpresarial || "");
    setBairroEmpresarial(item.bairroEmpresarial || "");
    setCidadeUfEmpresarial(item.cidadeUfEmpresarial || "");
    setCepEmpresarial(item.cepEmpresarial || "");
    setSitesAtendidos(item.sitesAtendidos || "");
    setObservacao(item.observacao || "");
    setStatus(item.status || "Ativo");
    setMensagem("");
  }
  function validarEmails() {
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      alert("Informe um e-mail pessoal válido (ex: nome@dominio.com).");
      return false;
    }
    if (
      emailEmpresarial.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEmpresarial.trim())
    ) {
      alert("Informe um e-mail empresarial válido (ex: contato@empresa.com.br).");
      return false;
    }
    return true;
  }

  async function handleAdicionar() {
    if (somenteLeitura) return;
    if (!nome.trim()) {
      alert("Informe o nome do técnico ou prestador.");
      return;
    }
    if (!validarEmails()) return;
    const resp = await fetch(`${apiUrl}/prestadores`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(montarPayload()),
    });
    const dados = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      alert(dados.erro || "Erro ao cadastrar prestador.");
      return;
    }
    await carregarPrestadores();
    limparFormulario();
    setMensagem("Prestador cadastrado com sucesso!");
  }

  async function handleEditar() {
    if (somenteLeitura || !selecionadoId) return;
    if (!nome.trim()) {
      alert("Informe o nome do técnico ou prestador.");
      return;
    }
    if (!validarEmails()) return;
    const resp = await fetch(`${apiUrl}/prestadores/${selecionadoId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(montarPayload()),
    });
    const dados = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      alert(dados.erro || "Erro ao atualizar prestador.");
      return;
    }
    await carregarPrestadores();
    limparFormulario();
    setMensagem("Prestador atualizado com sucesso!");
  }

  async function handleAlternarStatus() {
    if (somenteLeitura || !selecionadoId) return;
    const novoStatus = status === "Ativo" ? "Inativo" : "Ativo";
    const resp = await fetch(`${apiUrl}/prestadores/${selecionadoId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(montarPayload(novoStatus)),
    });
    if (!resp.ok) {
      alert("Erro ao alterar status.");
      return;
    }
    await carregarPrestadores();
    limparFormulario();
    setMensagem(`Status alterado para ${novoStatus}.`);
  }

  async function handleExcluir() {
    if (somenteLeitura || !selecionadoId) return;
    if (!window.confirm("Deseja realmente excluir este técnico/prestador?")) return;
    const resp = await fetch(`${apiUrl}/prestadores/${selecionadoId}`, {
      method: "DELETE",
    });
    if (!resp.ok) {
      alert("Erro ao excluir prestador.");
      return;
    }
    await carregarPrestadores();
    limparFormulario();
    setMensagem("Prestador excluído com sucesso!");
  }

  function montarBlocoEtiqueta(titulo, item, tipo) {
    const ehEmpresarial = tipo === "empresarial";
    const nomeExibido = ehEmpresarial ? item.empresa || item.nome : item.nome;
    const rotuloDoc = ehEmpresarial ? "CNPJ" : "CPF";
    const documento = ehEmpresarial ? item.cnpj : item.cpf;
    const logradouro = ehEmpresarial ? item.enderecoEmpresarial : item.enderecoPessoal;
    const bairro = ehEmpresarial ? item.bairroEmpresarial : item.bairroPessoal;
    const cidadeUf = ehEmpresarial ? item.cidadeUfEmpresarial : item.cidadeUfPessoal;
    const cep = ehEmpresarial ? item.cepEmpresarial : item.cepPessoal;

    const escapar = (txt) =>
      String(txt || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

    return `
      <div class="etiqueta">
        <div><span class="titulo">${titulo}</span>: ${escapar(nomeExibido)}</div>
        <div>${rotuloDoc}: ${escapar(documento)}</div>
        <div>Endereço: ${escapar(logradouro)}</div>
        <div>Bairro: ${escapar(bairro)}</div>
        <div>Cidade-UF: ${escapar(cidadeUf)}</div>
        <div>CEP: ${escapar(cep)}</div>
      </div>
    `;
  }

  function handleImprimirEtiquetaCompleta() {
    const remetente = prestadores.find((p) => String(p.id) === String(remetenteId));
    const destinatario = prestadores.find((p) => String(p.id) === String(destinatarioId));

    if (!remetente && !destinatario) {
      alert("Selecione pelo menos um Remetente ou Destinatário.");
      return;
    }

    const blocoDest = destinatario
      ? montarBlocoEtiqueta("DESTINATÁRIO", destinatario, tipoDestinatario)
      : "";
    const blocoRem = remetente
      ? montarBlocoEtiqueta("REMETENTE", remetente, tipoRemetente)
      : "";

    const janela = window.open("", "_blank", "width=760,height=560");
    janela.document.write(`
      <html>
        <head>
          <title>Etiqueta de Despacho</title>
          <style>
            @page { size: A4 portrait; margin: 10mm; }
            @media screen { body { display: none; } }
            @media print { body { display: block; } }
            body { font-family: Arial, sans-serif; color: #000; margin: 0; padding: 0; }
            .area-corte {
              display: inline-block;
              padding-right: 10mm;
              border-right: 1px dashed #666;
            }
            .etiqueta {
              border: 1.5px solid #000;
              padding: 12px 16px;
              width: 125mm;
              box-sizing: border-box;
              font-size: 13pt;
              line-height: 1.45;
            }
            .linha-corte {
              width: 125mm;
              border-top: 1px dashed #666;
              margin: 10mm 0;
            }
            .titulo {
              font-weight: bold;
              text-decoration: underline;
            }
          </style>
        </head>
        <body>
          <div class="area-corte">
            ${blocoRem}
            ${blocoRem && blocoDest ? '<div class="linha-corte"></div>' : ""}
            ${blocoDest}
            ${blocoDest ? '<div class="linha-corte"></div>' : ""}
          </div>
        </body>

      </html>
    `);
    janela.document.close();
    janela.focus();
    setTimeout(() => {
      janela.print();
      janela.close();
    }, 300);
  }

  const termo = busca.trim().toLowerCase();
  const listaFiltrada = prestadores.filter((p) => {
    if (!termo) return true;
    return [
      p.nome,
      p.cpf,
      p.empresa,
      p.cnpj,
      p.especialidade,
      p.telefone,
      p.email,
      p.telefoneEmpresarial,
      p.emailEmpresarial,
      p.sitesAtendidos,
    ].some((campo) => String(campo || "").toLowerCase().includes(termo));
  });
  return (
    <div style={{ padding: "16px" }}>
      <h2>Catálogo de Técnicos e Prestadores</h2>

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
        <strong>Dados Pessoais / Residenciais (despacho de pequeno porte)</strong>

        <div style={{ display: "flex", gap: "8px" }}>
          <input
            type="text"
            placeholder="Nome do técnico / contato *"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            disabled={somenteLeitura}
            style={{ flex: 2 }}
          />
          <input
            type="text"
            placeholder="CPF"
            value={cpf}
            onChange={(e) => setCpf(formatarCpf(e.target.value))}
            disabled={somenteLeitura}
            style={{ flex: 1 }}
          />
        </div>
              {duplicadoCpf && (
          <div style={{ color: "#b3261e", fontSize: "13px", fontWeight: "bold" }}>
            Atenção: CPF já cadastrado para {duplicadoCpf.nome}.
          </div>
        )}

        <input
          type="text"
          placeholder="Endereço pessoal (rua, número, complemento)"
          value={enderecoPessoal}
          onChange={(e) => setEnderecoPessoal(e.target.value)}
          disabled={somenteLeitura}
        />

        <div style={{ display: "flex", gap: "8px" }}>
          <input
            type="text"
            placeholder="Bairro (pessoal)"
            value={bairroPessoal}
            onChange={(e) => setBairroPessoal(e.target.value)}
            disabled={somenteLeitura}
            style={{ flex: 1 }}
          />
          <input
            type="text"
            placeholder="Cidade-UF (ex: Curitiba-PR)"
            value={cidadeUfPessoal}
            onChange={(e) => setCidadeUfPessoal(e.target.value)}
            disabled={somenteLeitura}
            style={{ flex: 1 }}
          />
          <input
            type="text"
            placeholder="CEP"
            value={cepPessoal}
            onChange={(e) => setCepPessoal(formatarCep(e.target.value))}
            disabled={somenteLeitura}
            style={{ width: "115px" }}
          />
        </div>

        <div style={{ display: "flex", gap: "8px" }}>
          <input
            type="text"
            placeholder="Telefone / WhatsApp pessoal"
            value={telefone}
            onChange={(e) => setTelefone(formatarTelefone(e.target.value))}
            disabled={somenteLeitura}
            style={{ flex: 1 }}
          />
          <input
            type="email"
            placeholder="E-mail pessoal"
            value={email}
            onChange={(e) => setEmail(normalizarEmail(e.target.value))}
            disabled={somenteLeitura}
            style={{ flex: 1 }}
          />
        </div>

        <strong style={{ marginTop: "6px" }}>Dados Empresariais (NF e despacho maior)</strong>

        <div style={{ display: "flex", gap: "8px" }}>
          <input
            type="text"
            placeholder="Empresa / Razão Social"
            value={empresa}
            onChange={(e) => setEmpresa(e.target.value)}
            disabled={somenteLeitura}
            style={{ flex: 2 }}
          />
          <input
            type="text"
            placeholder="CNPJ"
            value={cnpj}
            onChange={(e) => setCnpj(formatarCnpj(e.target.value))}
            disabled={somenteLeitura}
            style={{ flex: 1 }}
          />
        </div>
         {duplicadoCnpj && (
          <div style={{ color: "#b3261e", fontSize: "13px", fontWeight: "bold" }}>
            Atenção: CNPJ já cadastrado para {duplicadoCnpj.empresa || duplicadoCnpj.nome}.
          </div>
        )}

        <input
          type="text"
          placeholder="Endereço empresarial (rua, número, complemento)"
          value={enderecoEmpresarial}
          onChange={(e) => setEnderecoEmpresarial(e.target.value)}
          disabled={somenteLeitura}
        />

        <div style={{ display: "flex", gap: "8px" }}>
          <input
            type="text"
            placeholder="Bairro (empresarial)"
            value={bairroEmpresarial}
            onChange={(e) => setBairroEmpresarial(e.target.value)}
            disabled={somenteLeitura}
            style={{ flex: 1 }}
          />
          <input
            type="text"
            placeholder="Cidade-UF (ex: São Paulo-SP)"
            value={cidadeUfEmpresarial}
            onChange={(e) => setCidadeUfEmpresarial(e.target.value)}
            disabled={somenteLeitura}
            style={{ flex: 1 }}
          />
          <input
            type="text"
            placeholder="CEP"
            value={cepEmpresarial}
            onChange={(e) => setCepEmpresarial(formatarCep(e.target.value))}
            disabled={somenteLeitura}
            style={{ width: "115px" }}
          />
        </div>

        <div style={{ display: "flex", gap: "8px" }}>
          <input
            type="text"
            placeholder="Telefone empresarial"
            value={telefoneEmpresarial}
            onChange={(e) => setTelefoneEmpresarial(formatarTelefone(e.target.value))}
            disabled={somenteLeitura}
            style={{ flex: 1 }}
          />
          <input
            type="email"
            placeholder="E-mail empresarial / fiscal"
            value={emailEmpresarial}
            onChange={(e) => setEmailEmpresarial(normalizarEmail(e.target.value))}
            disabled={somenteLeitura}
            style={{ flex: 1 }}
          />
        </div>

        <strong style={{ marginTop: "6px" }}>Atendimento</strong>

        <input
          type="text"
          placeholder="Especialidade (ex: Climatização, Elétrica, Transmissor)"
          value={especialidade}
          onChange={(e) => setEspecialidade(e.target.value)}
          disabled={somenteLeitura}
        />

        <input
          type="text"
          placeholder="Sites / cidades atendidas (ex: Bauru, Araçatuba)"
          value={sitesAtendidos}
          onChange={(e) => setSitesAtendidos(e.target.value)}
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
          <option value="Ativo">Ativo</option>
          <option value="Inativo">Inativo</option>
        </select>

        {!somenteLeitura && (
          <div style={{ display: "flex", gap: "5px", marginTop: "5px", flexWrap: "wrap" }}>
            <button onClick={handleAdicionar}>Adicionar</button>
            <button onClick={handleEditar} disabled={!selecionadoId}>
              Editar/Salvar
            </button>
            <button onClick={handleAlternarStatus} disabled={!selecionadoId}>
              Ativo/Inativo
            </button>
            <button onClick={handleExcluir} disabled={!selecionadoId}>
              Excluir
            </button>
          </div>
        )}
        <div
          style={{
            marginTop: "12px",
            display: "flex",
            flexDirection: "column",
            gap: "8px",
          }}
        >
          <strong>Imprimir Etiqueta (Remetente + Destinatário na mesma folha)</strong>

          <div style={{ display: "flex", gap: "8px" }}>
            <select
              value={remetenteId}
              onChange={(e) => setRemetenteId(e.target.value)}
              style={{ width: "260px" }}
            >
              <option value="">Selecione o Remetente...</option>
              {prestadores.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome}
                </option>
              ))}
            </select>
            <select
              value={tipoRemetente}
              onChange={(e) => setTipoRemetente(e.target.value)}
              style={{ width: "130px" }}
            >
              <option value="empresarial">Empresarial</option>
              <option value="pessoal">Pessoal</option>
            </select>
          </div>

          <div style={{ display: "flex", gap: "8px" }}>
            <select
              value={destinatarioId}
              onChange={(e) => setDestinatarioId(e.target.value)}
              style={{ width: "260px" }}
            >
              <option value="">Selecione o Destinatário...</option>
              {prestadores.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome}
                </option>
              ))}
            </select>
            <select
              value={tipoDestinatario}
              onChange={(e) => setTipoDestinatario(e.target.value)}
              style={{ width: "130px" }}
            >
              <option value="pessoal">Pessoal</option>
              <option value="empresarial">Empresarial</option>
            </select>
          </div>

          <div>
            <button type="button" onClick={handleImprimirEtiquetaCompleta}>
              Imprimir Etiqueta
            </button>
          </div>
        </div>
      </div>

      <div style={{ marginTop: "20px", maxWidth: "560px" }}>
        <input
          type="text"
          placeholder="Buscar por nome, CPF, empresa, CNPJ, telefone ou site..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          style={{ width: "100%", padding: "6px", boxSizing: "border-box" }}
        />
      </div>

      <h4 style={{ marginTop: "14px" }}>Cadastrados ({listaFiltrada.length})</h4>
      <ul>
        {listaFiltrada.map((item) => (
          <li
            key={item.id}
            onClick={() => handleSelecionar(item)}
            style={{
              cursor: "pointer",
              marginBottom: "8px",
              fontWeight: selecionadoId === item.id ? "bold" : "normal",
            }}
          >
            {item.nome}
            {item.cpf ? ` | CPF: ${item.cpf}` : ""}
            {item.empresa ? ` | ${item.empresa}` : ""}
            {item.cnpj ? ` | CNPJ: ${item.cnpj}` : ""}
            {item.telefone ? ` | Tel: ${item.telefone}` : ""}
            {item.telefoneEmpresarial ? ` | Tel Emp: ${item.telefoneEmpresarial}` : ""}
            {item.sitesAtendidos ? ` | Sites: ${item.sitesAtendidos}` : ""}{" "}
            [{item.status}]
          </li>
        ))}
      </ul>
    </div>
  );
}

export default PrestadoresPage;
