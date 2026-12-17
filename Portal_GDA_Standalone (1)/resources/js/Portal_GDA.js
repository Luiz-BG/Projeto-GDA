/**
 * Portal_GDA.js
 * Lógica do Widget Portal GDA (Gerenciador de Agenda e Fluxos de Aprovação)
 * Adaptado para funcionar standalone com fluig-mock.js mantendo o fluxo original do Fluig.
 */
var MyWidget = SuperWidget.extend({
  variavelNumerica: null,
  variavelCaracter: null,
  myTable: null,
  mydata: [],
  tableData: null,
  guestRowIndex: 0,

  init: function () {
    this.loadTable();

    try {
      if (window.FLUIGC && typeof FLUIGC.calendar === "function") {
        FLUIGC.calendar("#diaehora", {
          pickDate: true,
          pickTime: true,
          minDate: new Date(),
          sideBySide: true
        }).formatDate(new Date(), "L", "en");
      }
    } catch (e) {
      console.warn("[Portal GDA] Calendário padrão indisponível, ativando entrada direta:", e);
    }

    $("#diaehora").on("dp.change change input blur", function () {
      atualizarBarraPainel1();
    });
  },

  bindings: {
    local: {
      "execute": ["click_executeAction"],
      "datatable-add-row": ["click_addRow"],
      "datatable-del-row": ["click_delRow"],
      "datatable-edit-row": ["click_editRow"],
      "datatable-show-column": ["click_showColumn"],
      "datatable-hide-column": ["click_hideColumn"],
      "datatable-reload": ["click_reload"],
      "datatable-selected": ["click_selected"],
      "update-row": ["click_updaterow"],
      "show-message": ["click_showMessage"]
    },
    global: {}
  },

  loadTable: function () {
    var that = this;
    that.mydata = [
      {
        Nome: "João Martins (Convidado Exemplo)",
        Email: "joao.martins@empresa-demo.com.br"
      }
    ];

    that.myTable = FLUIGC.datatable(
      "#tabela_" + that.instanceId,
      {
        dataRequest: that.mydata,
        renderContent: ["Nome", "Email"],
        header: [
          {
            title: "Nome do Convidado",
            standard: true,
            size: "col-md-6"
          },
          {
            title: "E-mail",
            size: "col-md-6",
            dataorder: "ASC"
          }
        ],
        search: {
          enabled: false,
          onlyEnterkey: false,
          searchAreaStyle: "col-md-5",
          onSearch: function (res) {
            that.myTable.reload(that.tableData);
            if (res) {
              var data = that.myTable.getData();
              var search = data.filter(function (el) {
                return el.Nome.toUpperCase().indexOf(res.toUpperCase()) >= 0;
              });
              that.myTable.reload(search);
            }
          }
        },
        scroll: {
          target: ".target",
          enabled: true
        },
        actions: {
          enabled: true,
          template: ".mydatatable-template-row-area-buttons",
          actionAreaStyle: "col-md-12"
        },
        navButtons: {
          enabled: false
        },
        draggable: {
          enabled: false
        }
      },
      function (err) {
        if (err) {
          FLUIGC.toast({
            message: err,
            type: "danger"
          });
        }
      }
    );

    if (that.myTable && typeof that.myTable.on === "function") {
      that.myTable.on("fluig.datatable.loadcomplete", function () {
        if (!that.tableData) {
          that.tableData = that.myTable.getData();
        }
      });
    }
  },

  // Sincroniza textos digitados em <input> dentro da datatable antes de adicionar/remover linhas
  syncTypedInputs: function () {
    if (!this.myTable) return;
    var currentData = this.myTable.getData();
    $("#tabela_" + this.instanceId + " tbody tr").each(function (idx) {
      var $nomeInput = $(this).find("input.nomeConvidad");
      var $emailInput = $(this).find("input.emailConvidad");
      if ($nomeInput.length && currentData[idx]) {
        var nVal = String($nomeInput.val() || "").replace(/"/g, "&quot;");
        var nId = $nomeInput.attr("id");
        currentData[idx].Nome =
          "<input type='text' class='form-control leading-3 nomeConvidad' id='" +
          nId +
          "' placeholder='Nome Completo' name='" +
          nId +
          "' value='" +
          nVal +
          "'>";
      }
      if ($emailInput.length && currentData[idx]) {
        var eVal = String($emailInput.val() || "").replace(/"/g, "&quot;");
        var eId = $emailInput.attr("id");
        currentData[idx].Email =
          "<input type='email' class='form-control leading-3 emailConvidad' id='" +
          eId +
          "' placeholder='email@empresa.com.br' name='" +
          eId +
          "' value='" +
          eVal +
          "'>";
      }
    });
  },

  addRow: function () {
    this.syncTypedInputs();
    this.guestRowIndex += 1;
    var idx = this.guestRowIndex;
    var row = {
      Nome:
        "<input type='text' class='form-control leading-3 nomeConvidad' id='nomeConvi___" +
        idx +
        "' placeholder='Nome Completo' name='nomeConvi___" +
        idx +
        "'>",
      Email:
        "<input type='email' class='form-control leading-3 emailConvidad' id='emailConvi___" +
        idx +
        "' placeholder='email@empresa.com.br' name='emailConvi___" +
        idx +
        "'>"
    };
    this.myTable.addRow(0, row);
  },

  delRow: function () {
    this.syncTypedInputs();
    var itemsToRemove = this.myTable.selectedRows();
    if (!itemsToRemove || itemsToRemove.length === 0) {
      FLUIGC.toast({
        title: "Selecione um convidado:",
        message: "Clique em uma linha da tabela antes de remover.",
        type: "warning"
      });
      return;
    }

    for (var k = 0; k < itemsToRemove.length; k++) {
      var sel = this.myTable.selectedRows();
      if (sel && sel.length > 0) {
        this.myTable.removeRow(sel[0]);
      }
    }

    $("[data-datatable-edit-row]").prop("disabled", false);
    FLUIGC.toast({
      title: "",
      message: "Convidado removido!",
      type: "success"
    });
  },

  editRow: function () {
    this.syncTypedInputs();
    var selected = this.myTable.selectedRows();
    if (!selected || selected.length === 0) {
      FLUIGC.toast({
        title: "Selecione um convidado:",
        message: "Clique em uma linha da tabela antes de editar.",
        type: "warning"
      });
      return;
    }

    var rowIndex = selected[0];
    var row = this.myTable.getRow(rowIndex);

    var $tmpNome = $("<div>").html(row.Nome || "");
    var $tmpEmail = $("<div>").html(row.Email || "");
    var cleanNome = $tmpNome.find("input").length ? $tmpNome.find("input").val() : $.trim($tmpNome.text());
    var cleanEmail = $tmpEmail.find("input").length ? $tmpEmail.find("input").val() : $.trim($tmpEmail.text());

    this.myTable.updateRow(rowIndex, { Nome: cleanNome, Email: cleanEmail }, ".template_datatable_edit");
    $("#datatable-input-Nome").val(cleanNome);
    $("#datatable-input-Email").val(cleanEmail);
    $("[data-datatable-edit-row]").prop("disabled", true);
  },

  updaterow: function () {
    var selected = this.myTable.selectedRows();
    var rowIdx = selected && selected.length > 0 ? selected[0] : 0;

    var editedRow = {
      Nome: $.trim($("#datatable-input-Nome").val()),
      Email: $.trim($("#datatable-input-Email").val())
    };

    this.myTable.updateRow(rowIdx, editedRow);
    $("[data-datatable-edit-row]").prop("disabled", false);

    FLUIGC.toast({
      title: "",
      message: "Dados do convidado atualizados!",
      type: "success"
    });
  },

  showColumn: function () {
    if (this.myTable) this.myTable.showColumn(1);
  },

  hideColumn: function () {
    if (this.myTable) this.myTable.hideColumn(1);
  },

  reload: function () {
    if (this.myTable) this.myTable.reload();
  },

  selected: function () {
    var selected = this.myTable.selectedRows();
    if (!selected || selected.length === 0) return;
    var row = this.myTable.getRow(selected[0]);
    FLUIGC.toast({
      title: "",
      message: '{"Nome": "' + row.Nome + '", "Email": "' + row.Email + '"}',
      type: "info"
    });
  },

  executeAction: function () {},
  showMessage: function () {},
  getDataFromTable: function () {
    return this.mydata;
  }
});

// Coleta todos os convidados da Datatable (tanto linhas em texto quanto <input>)
function obterConvidadosDaTabela() {
  // Caso uma linha ainda esteja aberta em modo de edição inline, salva antes de ler
  if ($("#area-edit").length > 0 && MyWidget && typeof MyWidget.updaterow === "function") {
    MyWidget.updaterow();
  }

  var convidados = [];
  $("#tabela_1 tbody tr").each(function () {
    var tds = $(this).find("td");
    if (tds.length < 2) return;

    var $inNome = $(tds[0]).find("input, select, textarea");
    var $inEmail = $(tds[1]).find("input, select, textarea");

    var nomeVal = $inNome.length ? $.trim($inNome.val()) : $.trim($(tds[0]).text());
    var emailVal = $inEmail.length ? $.trim($inEmail.val()) : $.trim($(tds[1]).text());

    if (nomeVal || emailVal) {
      convidados.push({
        nome: nomeVal || "Convidado sem nome",
        email: emailVal || "sem-email@informado.com"
      });
    }
  });
  return convidados;
}

function escapeXml(val) {
  return String(val || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function criaRegistro() {
  var arq = $.trim($("#arq").val());
  var email = $.trim($("#email").val());
  var categoria = $.trim($("#ctgs").val());
  var subcat = $.trim($("#sctgs").val());
  var modalidade = $.trim($("#mod").val());
  var emailClient = $.trim($("#emailClient").val());
  var cnpj = $.trim($("#cnpj").val());
  var cargo = $.trim($("#cargo").val());
  var wpp = $.trim($("#wpp").val());
  var razao = $.trim($("#razao").val());
  var contato = $.trim($("#contato").val());
  var briefing = $.trim($("#briefing").val());
  var solicit = WCMAPI.userEmail;
  var diaehora = $.trim($("#diaehora").val());
  var matricula = $.trim($("#matricula").val());
  var fantasia = $.trim($("#fantasia").val());
  var cep = $.trim($("#cep").val());
  var estado = $.trim($("#estado").val());
  var cidade = $.trim($("#cidade").val());
  var logradouro = $.trim($("#logradouro").val());
  var atv = $.trim($("#atv").val());

  var ca = DatasetFactory.createConstraint("mail", solicit, solicit, ConstraintType.MUST);
  var da = DatasetFactory.getDataset("colleague", null, [ca], null);
  var matriculasolicit = da.values && da.values[0] ? da.values[0].login : "visitante.demo";
  $("#matriculasolicit").val(matriculasolicit);

  if (!arq || !email) {
    FLUIGC.toast({ title: "Executivo obrigatório:", message: "Selecione o arquiteto (ARQ) na Etapa 1.", type: "danger" });
    return;
  }
  if (!categoria || !subcat || !modalidade) {
    FLUIGC.toast({ title: "Dados incompletos:", message: "Preencha Categoria, SubCategoria e Modalidade.", type: "danger" });
    return;
  }
  if (!cnpj || !razao) {
    FLUIGC.toast({ title: "Cliente obrigatório:", message: "Consulte um CNPJ válido na Etapa 2.", type: "danger" });
    return;
  }
  if (!contato || !emailClient || !cargo || !wpp) {
    FLUIGC.toast({ title: "Contato incompleto:", message: "Preencha Pessoa Contato, E-mail, Cargo e WhatsApp na Etapa 2.", type: "danger" });
    return;
  }
  if (!briefing) {
    FLUIGC.toast({ title: "Briefing obrigatório:", message: "Descreva o Briefing da reunião antes de enviar.", type: "danger" });
    return;
  }

  var convidados = obterConvidadosDaTabela();

  var _xml =
    '<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:ws="http://ws.workflow.ecm.technology.totvs.com/">\n' +
    "  <soapenv:Header/>\n" +
    "  <soapenv:Body>\n" +
    "    <ws:simpleStartProcess>\n" +
    "      <username>integracao.gda</username>\n" +
    "      <password>***SIMULADO***</password>\n" +
    "      <companyId>1</companyId>\n" +
    "      <processId>ProcessGDA</processId>\n" +
    "      <comments>Agendamento iniciado via Portal GDA Standalone</comments>\n" +
    "      <attachments/>\n" +
    "      <cardData>\n" +
    "        <item><item>ARQ</item><item>" + escapeXml(arq) + "</item></item>\n" +
    "        <item><item>email</item><item>" + escapeXml(email) + "</item></item>\n" +
    "        <item><item>categoria</item><item>" + escapeXml(categoria) + "</item></item>\n" +
    "        <item><item>subcat</item><item>" + escapeXml(subcat) + "</item></item>\n" +
    "        <item><item>modalidade</item><item>" + escapeXml(modalidade) + "</item></item>\n" +
    "        <item><item>diaehora</item><item>" + escapeXml(diaehora) + "</item></item>\n" +
    "        <item><item>cnpj</item><item>" + escapeXml(cnpj) + "</item></item>\n" +
    "        <item><item>razao</item><item>" + escapeXml(razao) + "</item></item>\n" +
    "        <item><item>fantasia</item><item>" + escapeXml(fantasia) + "</item></item>\n" +
    "        <item><item>cep</item><item>" + escapeXml(cep) + "</item></item>\n" +
    "        <item><item>estado</item><item>" + escapeXml(estado) + "</item></item>\n" +
    "        <item><item>cidade</item><item>" + escapeXml(cidade) + "</item></item>\n" +
    "        <item><item>logradouro</item><item>" + escapeXml(logradouro) + "</item></item>\n" +
    "        <item><item>atv</item><item>" + escapeXml(atv) + "</item></item>\n" +
    "        <item><item>contato</item><item>" + escapeXml(contato) + "</item></item>\n" +
    "        <item><item>emailClient</item><item>" + escapeXml(emailClient) + "</item></item>\n" +
    "        <item><item>cargo</item><item>" + escapeXml(cargo) + "</item></item>\n" +
    "        <item><item>wpp</item><item>" + escapeXml(wpp) + "</item></item>\n" +
    "        <item><item>briefing</item><item>" + escapeXml(briefing) + "</item></item>\n" +
    "        <item><item>solicit</item><item>" + escapeXml(solicit) + "</item></item>\n" +
    "        <item><item>matricula</item><item>" + escapeXml(matricula) + "</item></item>\n" +
    "        <item><item>matriculasolicit</item><item>" + escapeXml(matriculasolicit) + "</item></item>\n";

  for (var idx = 0; idx < convidados.length; idx++) {
    var seq = idx + 1;
    _xml +=
      "        <item><item>nomeConvi___" + seq + "</item><item>" + escapeXml(convidados[idx].nome) + "</item></item>\n" +
      "        <item><item>emailConvi___" + seq + "</item><item>" + escapeXml(convidados[idx].email) + "</item></item>\n";
  }

  _xml +=
    "      </cardData>\n" +
    "    </ws:simpleStartProcess>\n" +
    "  </soapenv:Body>\n" +
    "</soapenv:Envelope>";

  var urlWsEditar = WCMAPI.getServerURL() + "/webdesk/ECMWorkflowEngineService?wsdl";

  $.ajax({
    type: "POST",
    dataType: "xml",
    url: urlWsEditar,
    data: _xml,
    crossDomain: true,
    success: function () {
      // Registra também o cliente/contato no dataset em memória para futuras consultas na mesma sessão
      if (window.MOCK_DATASETS && window.MOCK_DATASETS.dsformprin) {
        var jaExiste = window.MOCK_DATASETS.dsformprin.some(function (r) {
          return r.cnpj.replace(/\D/g, "") === cnpj.replace(/\D/g, "") &&
                 r.contato.toLowerCase() === contato.toLowerCase();
        });
        if (!jaExiste) {
          window.MOCK_DATASETS.dsformprin.push({
            cnpj: $("#cnpj1").val() || cnpj,
            razao: razao,
            fantasia: fantasia,
            cep: cep,
            estado: estado,
            cidade: cidade,
            logradouro: logradouro,
            atv: atv,
            contato: contato,
            emailClient: emailClient,
            cargo: cargo,
            wpp: wpp
          });
        }
      }

      $("#formulario").hide();
      $("#soapPreviewBox").hide().text(_xml);
      sucesso(convidados);
      $("#sucesso").fadeIn(200);

      var c1 = DatasetFactory.createConstraint("nome", arq, arq, ConstraintType.MUST);
      var c2 = DatasetFactory.createConstraint("CATEGORIA", categoria, categoria, ConstraintType.MUST);
      var c3 = DatasetFactory.createConstraint("modalidade", modalidade, modalidade, ConstraintType.MUST);
      var c4 = DatasetFactory.createConstraint("briefing", briefing, briefing, ConstraintType.MUST);
      var c5 = DatasetFactory.createConstraint("razao", razao, razao, ConstraintType.MUST);
      var c6 = DatasetFactory.createConstraint("contato", contato, contato, ConstraintType.MUST);
      DatasetFactory.getDataset("dsEnvioEmailESN", null, [c1, c2, c3, c4, c5, c6], null);

      FLUIGC.toast({
        title: "Processo Iniciado!",
        message: "Solicitação Fluig #" + (window.LAST_MOCK_PROCESS_ID || "202601") + " registrada com sucesso.",
        type: "success"
      });
    },
    error: function () {
      FLUIGC.toast({
        title: "Aconteceu algo de errado!",
        message: "Tente novamente ou comunique o suporte.",
        type: "danger"
      });
    }
  });
}

function toggleSoapPreview() {
  $("#soapPreviewBox").slideToggle(180);
}

function removerDuplicatasPorContato(array) {
  var unicos = new Set();
  return (array || []).filter(function (obj) {
    if (!unicos.has(obj["contato"])) {
      unicos.add(obj["contato"]);
      return true;
    }
    return false;
  });
}

function removerDuplicatasPorSubcategoria(array) {
  var unicas = new Set();
  return (array || []).filter(function (obj) {
    if (!unicas.has(obj["Sub Categoria"])) {
      unicas.add(obj["Sub Categoria"]);
      return true;
    }
    return false;
  });
}

function filtrosubcat() {
  var cat = $("#ctgs").val();
  var html = '<option hidden value="">Selecione a SubCategoria</option>';

  $("#arq").val("");
  $("#email").val("");
  $("#matricula").val("");
  $("#tablesconder").hide();
  atualizarBarraPainel1();

  var c1 = DatasetFactory.createConstraint("CATEGORIA", cat, cat, ConstraintType.MUST);
  DatasetFactory.getDataset("dsFILTROARQ", null, [c1], null, {
    success: function (dsReturned) {
      var lista = removerDuplicatasPorSubcategoria(dsReturned.values);
      if (lista.length >= 1) {
        for (var i = 0; i < lista.length; i++) {
          html += '<option value="' + lista[i]["Sub Categoria"] + '">' + lista[i]["Sub Categoria"] + "</option>";
        }
        document.getElementById("sctgs").innerHTML = html;
      }
    },
    error: function () {}
  });
}

function BuscaInfo() {
  var categoria = $("#ctgs").val();
  var subcategoria = $("#sctgs").val();

  if (!categoria || !subcategoria) {
    FLUIGC.toast({
      title: "Selecione Categoria e SubCategoria:",
      message: "Escolha ambas as opções antes de clicar na lupa.",
      type: "warning"
    });
    return;
  }

  var c1 = DatasetFactory.createConstraint("CATEGORIA", categoria, categoria, ConstraintType.MUST);
  var c2 = DatasetFactory.createConstraint("SUBCATEGORIA", subcategoria, subcategoria, ConstraintType.MUST);

  DatasetFactory.getDataset("dsFiltroARQ", null, [c1, c2], null, {
    success: function (dsReturned) {
      var rcControleMits = dsReturned.values || [];
      if (rcControleMits.length > 1) {
        var html = "";
        for (var i = 0; i < rcControleMits.length; i++) {
          html +=
            "<tr>" +
            '<td style="text-align:center;">' +
            '<button type="button" value="' + i + '" id="btadd___' + i + '" class="btn btn-primary btn-sm" onclick="Selecao(this.value)">' +
            '<i class="fluigicon fluigicon-plus icon-xs" aria-hidden="true"></i> Escolher' +
            "</button>" +
            "</td>" +
            "<td>" + rcControleMits[i]["ARQ"] + "</td>" +
            "<td>" + rcControleMits[i]["Email"] + "</td>" +
            "</tr>";
        }
        document.getElementById("tbDadosMIT").innerHTML = html;
        $("#tablesconder").fadeIn(150);
        FLUIGC.toast({
          title: rcControleMits.length + " arquitetos encontrados:",
          message: "Escolha um executivo na tabela exibida abaixo.",
          type: "info"
        });
      } else if (rcControleMits.length === 1) {
        Selecao(0);
      } else {
        FLUIGC.toast({
          title: "Nenhum arquiteto localizado",
          message: "Tente outra combinação de Categoria e SubCategoria.",
          type: "warning"
        });
      }
    },
    error: function () {
      FLUIGC.toast({
        title: "Erro na busca!",
        message: "Tente novamente ou comunique o suporte.",
        type: "danger"
      });
    }
  });
}

function Selecao(campo) {
  var categoria = $("#ctgs").val();
  var subcategoria = $("#sctgs").val();
  var c1 = DatasetFactory.createConstraint("CATEGORIA", categoria, categoria, ConstraintType.MUST);
  var c2 = DatasetFactory.createConstraint("SUBCATEGORIA", subcategoria, subcategoria, ConstraintType.MUST);
  var ds = DatasetFactory.getDataset("dsFiltroARQ", null, [c1, c2], null);

  if (!ds.values || ds.values.length === 0 || ds.values[0].ARQ === "-") {
    $("#arq").val("");
    $("#email").val("");
    $("#matricula").val("");
    FLUIGC.toast({
      title: "Não temos arquitetos disponíveis para essa Subcategoria!",
      message: "Selecione outra subcategoria para prosseguir.",
      type: "danger"
    });
    atualizarBarraPainel1();
    return;
  }

  var index = parseInt(campo, 10) || 0;
  var nome = ds.values[index].ARQ;
  var email = ds.values[index].Email;
  var c3 = DatasetFactory.createConstraint("mail", email, email, ConstraintType.MUST);
  var ds1 = DatasetFactory.getDataset("colleague", null, [c3], null);

  document.getElementById("arq").value = nome;
  document.getElementById("email").value = email;
  document.getElementById("matricula").value = ds1.values && ds1.values[0] ? ds1.values[0].login : "";

  $("#tablesconder").hide();
  atualizarBarraPainel1();

  FLUIGC.toast({
    title: "Arquiteto selecionado!",
    message: nome + " (" + email + ")",
    type: "success"
  });
}

function preencherCnpjExemplo(valorCnpj) {
  $("#cnpj").val(valorCnpj);
  buscacnpj();
}

function buscacnpj() {
  var cnpj = $.trim($("#cnpj").val());
  if (!cnpj) {
    FLUIGC.toast({
      title: "Informe um CNPJ!",
      message: "Digite os 14 dígitos ou use um dos botões de atalho acima.",
      type: "danger"
    });
    return;
  }

  var c1 = DatasetFactory.createConstraint("cnpj", cnpj, cnpj, ConstraintType.MUST);
  var ds1 = DatasetFactory.getDataset("dsFORMPRIN", null, [c1], null);
  var ds = removerDuplicatasPorContato(ds1.values);

  if (ds.length < 1) {
    // Prospect novo (interceptado por fluig-mock.js)
    $.ajax({
      url: "https://receitaws.com.br/v1/cnpj/" + cnpj.replace(/[^0-9]/g, ""),
      type: "GET",
      dataType: "jsonp",
      success: function (data) {
        if (data.status === "ERROR") {
          FLUIGC.toast({
            title: "CNPJ Inválido!",
            message: "Digite um CNPJ com 14 números válidos (ex: 12.345.678/0001-90).",
            type: "danger"
          });
          return;
        }

        document.getElementById("razao").value = data.nome || "";
        document.getElementById("fantasia").value = data.fantasia || "Nome Não Encontrado";
        document.getElementById("cnpj1").value = data.cnpj || cnpj;
        document.getElementById("cidade").value = data.municipio || "";
        document.getElementById("estado").value = data.uf || "";
        document.getElementById("logradouro").value = data.logradouro || "";
        document.getElementById("atv").value =
          data.atividade_principal && data.atividade_principal[0] ? data.atividade_principal[0].text : "";
        document.getElementById("cep").value = data.cep || "CEP Não Encontrado";

        var email = document.getElementById("emailClient");
        var wpp = document.getElementById("wpp");
        var cargo = document.getElementById("cargo");
        email.disabled = false;
        wpp.disabled = false;
        cargo.disabled = false;
        email.value = "";
        wpp.value = "";
        cargo.value = "";

        document.getElementById("contact").innerHTML =
          "<div class='input-box w-full'>" +
          "<label for='contato'><i class='flaticon flaticon-supervisor-account icon-sm' aria-hidden='true'></i> Pessoa Contato:</label>" +
          "<input type='text' id='contato' name='contato' placeholder='Nome do contato no prospect'>" +
          "</div>";

        $("#resto").fadeIn(150);
        $("#botaoConvi").css("display", "flex");
        atualizarBarraCnpj();

        FLUIGC.toast({
          title: "Novo Prospect carregado!",
          message: "Dados cadastrais simulados via ReceitaWS. Informe os dados do contato.",
          type: "info"
        });
      }
    });
  } else {
    // Cliente já existente no Dataset dsFORMPRIN
    var optionsHtml = "";
    for (var i = 0; i < ds.length; i++) {
      optionsHtml += '<option value="' + ds[i]["contato"] + '">' + ds[i]["contato"] + "</option>";
    }

    document.getElementById("contact").innerHTML =
      "<div class='contact-select-group'>" +
      "<div class='input-box flex-1'>" +
      "<label for='contato'><i class='flaticon flaticon-supervisor-account icon-sm' aria-hidden='true'></i> Pessoa Contato:</label>" +
      "<select id='contato' name='contato' onchange='trocacont()' class='form-control'>" +
      optionsHtml +
      "</select>" +
      "</div>" +
      "<div class='agoravaimano action-btn-box'>" +
      "<button class='btn btn-primary lupa' type='button' title='Cadastrar novo contato para este CNPJ' onclick='addcont()'>" +
      "<i class='flaticon flaticon-circle-plus icon-sm' aria-hidden='true'></i>" +
      "</button>" +
      "</div>" +
      "</div>";

    document.getElementById("razao").value = ds[0]["razao"] || "";
    document.getElementById("fantasia").value = ds[0]["fantasia"] || "Nome Não Encontrado";
    document.getElementById("cnpj1").value = ds[0]["cnpj"] || cnpj;
    document.getElementById("cidade").value = ds[0]["cidade"] || "";
    document.getElementById("estado").value = ds[0]["estado"] || "";
    document.getElementById("logradouro").value = ds[0]["logradouro"] || "";
    document.getElementById("atv").value = ds[0]["atv"] || "";
    document.getElementById("cep").value = ds[0]["cep"] || "CEP Não Encontrado";

    var emailEl = document.getElementById("emailClient");
    var wppEl = document.getElementById("wpp");
    var cargoEl = document.getElementById("cargo");
    emailEl.value = ds[0]["emailClient"] || "";
    wppEl.value = ds[0]["wpp"] || "";
    cargoEl.value = ds[0]["cargo"] || "";
    emailEl.disabled = true;
    wppEl.disabled = true;
    cargoEl.disabled = true;

    $("#resto").fadeIn(150);
    $("#botaoConvi").css("display", "flex");
    atualizarBarraCnpj();

    FLUIGC.toast({
      title: "Cliente localizado no Dataset!",
      message: ds.length + " contato(s) disponível(is) para " + ds[0]["fantasia"] + ".",
      type: "success"
    });
  }
}

function addcont() {
  document.getElementById("contact").innerHTML =
    "<div class='input-box w-full'>" +
    "<label for='contato'><i class='flaticon flaticon-supervisor-account icon-sm' aria-hidden='true'></i> Novo Contato:</label>" +
    "<input type='text' id='contato' name='contato' placeholder='Digite o nome do novo contato'>" +
    "</div>";

  var email = document.getElementById("emailClient");
  var wpp = document.getElementById("wpp");
  var cargo = document.getElementById("cargo");
  email.disabled = false;
  wpp.disabled = false;
  cargo.disabled = false;
  email.value = "";
  wpp.value = "";
  cargo.value = "";
  $("#contato").focus();
}

function trocacont() {
  var contatoVal = $("#contato").val();
  var cnpjVal = $("#cnpj1").val();
  var c1 = DatasetFactory.createConstraint("cnpj", cnpjVal, cnpjVal, ConstraintType.MUST);
  var c2 = DatasetFactory.createConstraint("contato", contatoVal, contatoVal, ConstraintType.MUST);
  var ds = DatasetFactory.getDataset("dsFORMPRIN", null, [c1, c2], null);

  if (ds.values && ds.values.length > 0) {
    document.getElementById("emailClient").value = ds.values[0]["emailClient"] || "";
    document.getElementById("wpp").value = ds.values[0]["wpp"] || "";
    document.getElementById("cargo").value = ds.values[0]["cargo"] || "";
  }
}

function sucesso(convidados) {
  var nome = $("#arq").val();
  var emailArq = $("#email").val();
  var categoria = $("#ctgs").val();
  var subcat = $("#sctgs").val();
  var modalidade = $("#mod").val();
  var diaehora = $("#diaehora").val();
  var razao = $("#razao").val();
  var cnpj = $("#cnpj1").val() || $("#cnpj").val();
  var contato = $("#contato").val();
  var emailClient = $("#emailClient").val();
  var wpp = $("#wpp").val();
  var briefing = $("#briefing").val();
  var numProcesso = window.LAST_MOCK_PROCESS_ID || "202601";

  var convidadosHtml = "";
  if (convidados && convidados.length > 0) {
    convidadosHtml = "<h3 class='lead'>Convidados da Reunião (" + convidados.length + ")</h3><ul class='solicit'>";
    for (var i = 0; i < convidados.length; i++) {
      convidadosHtml +=
        "<li><strong>" +
        WCMAPI.validateXSS(convidados[i].nome) +
        "</strong> — " +
        WCMAPI.validateXSS(convidados[i].email) +
        "</li>";
    }
    convidadosHtml += "</ul>";
  }

  var html =
    "<div class='alert alert-success' style='margin-bottom:18px;'>" +
    "<strong>Solicitação Fluig (Simulada):</strong> #" + numProcesso + " &nbsp;|&nbsp; <strong>Processo:</strong> ProcessGDA" +
    "</div>" +
    "<h3 class='lead'>Informações do Executivo (ARQ)</h3>" +
    "<ul class='solicit'>" +
    "<li><strong>Executivo selecionado:</strong> " + WCMAPI.validateXSS(nome) + " (" + WCMAPI.validateXSS(emailArq) + ")</li>" +
    "<li><strong>Categoria / SubCategoria:</strong> " + WCMAPI.validateXSS(categoria) + " / " + WCMAPI.validateXSS(subcat) + "</li>" +
    "<li><strong>Modalidade / Data e Hora:</strong> " + WCMAPI.validateXSS(modalidade) + " — " + WCMAPI.validateXSS(diaehora) + "</li>" +
    "</ul>" +
    "<h3 class='lead'>Cliente / Prospect</h3>" +
    "<ul class='solicit'>" +
    "<li><strong>Razão Social / CNPJ:</strong> " + WCMAPI.validateXSS(razao) + " (" + WCMAPI.validateXSS(cnpj) + ")</li>" +
    "<li><strong>Pessoa Contato:</strong> " + WCMAPI.validateXSS(contato) + " — " + WCMAPI.validateXSS(emailClient) + " — WhatsApp: " + WCMAPI.validateXSS(wpp) + "</li>" +
    "<li><strong>Briefing:</strong> " + WCMAPI.validateXSS(briefing) + "</li>" +
    "</ul>" +
    convidadosHtml;

  document.getElementById("solicit").innerHTML = html;
}

// Funções de navegação entre telas e etapas
function formARQ() {
  $("#tablesconder").hide();
  $("#sucesso").hide();
  $("#clienteProspect").hide();
  $("#painelConvidados").hide();
  $("#formulario").show();
  $("#painel1").show();
  $("#conteudoHome").hide();
  $("#ARQ").fadeIn(200);
  $("#corpo").addClass("modo-formulario");
  window.scrollTo(0, 0);
}

function voltarMenu() {
  // Reseta formulário para permitir novos testes completos sem recarregar a página
  document.getElementById("formulario").reset();
  $("#sctgs").html('<option hidden value="">Selecione primeiro a Categoria</option>');
  $("#arq, #email, #matricula, #razao, #fantasia, #cnpj1, #cep, #estado, #cidade, #logradouro, #atv").val("");
  $("#contact").empty();
  $("#resto").hide();
  $("#botaoConvi").hide();
  $("#tablesconder").hide();
  $("#sucesso").hide();
  $("#soapPreviewBox").hide();
  $("#clienteProspect").hide();
  $("#painelConvidados").hide();
  $("#painel1").show();
  $("#formulario").show();

  atualizarBarraPainel1();
  atualizarBarraCnpj();

  if (MyWidget && MyWidget.myTable) {
    MyWidget.guestRowIndex = 0;
    MyWidget.myTable.reload([
      {
        Nome: "João Martins (Convidado Exemplo)",
        Email: "joao.martins@empresa-demo.com.br"
      }
    ]);
  }

  $("#ARQ").hide();
  $("#corpo").removeClass("modo-formulario");
  $("#conteudoHome").fadeIn(200);
  window.scrollTo(0, 0);
}

function mostraProspect() {
  var arq = $.trim($("#arq").val());
  var diaehora = $.trim($("#diaehora").val());
  var modalidade = $.trim($("#mod").val());

  if (!arq) {
    FLUIGC.toast({
      title: "Selecione o Arquiteto (ARQ):",
      message: "Escolha Categoria e SubCategoria e clique no botão de pesquisa (lupa).",
      type: "danger"
    });
    return;
  }
  if (!modalidade) {
    FLUIGC.toast({
      title: "Modalidade obrigatória:",
      message: "Selecione se a reunião será Presencial ou Online.",
      type: "warning"
    });
    return;
  }
  if (!diaehora || !/^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/.test(diaehora)) {
    FLUIGC.toast({
      title: "Data e hora inválidas:",
      message: "Selecione a data e horário no formato 00/00/0000 00:00.",
      type: "warning"
    });
    return;
  }

  $("#painel1").hide();
  $("#clienteProspect").fadeIn(180);
  window.scrollTo(0, 0);
}

function mostraConvidado() {
  var cnpj = $.trim($("#cnpj").val());
  var razao = $.trim($("#razao").val());
  var contato = $.trim($("#contato").val());
  var emailClient = $.trim($("#emailClient").val());
  var cargo = $.trim($("#cargo").val());
  var wpp = $.trim($("#wpp").val());
  var briefing = $.trim($("#briefing").val());

  if (!cnpj || !razao) {
    FLUIGC.toast({
      title: "Consulte o CNPJ!",
      message: "Digite um CNPJ e clique na lupa (ou use um atalho de teste).",
      type: "danger"
    });
    return;
  }
  if (!contato || !emailClient || !cargo || !wpp) {
    FLUIGC.toast({
      title: "Preencha os dados do contato!",
      message: "Informe Pessoa Contato, Email, Cargo e WhatsApp.",
      type: "warning"
    });
    return;
  }
  if (!briefing) {
    FLUIGC.toast({
      title: "Preencha o Briefing!",
      message: "Descreva os pontos essenciais da reunião antes de avançar.",
      type: "danger"
    });
    return;
  }

  $("#clienteProspect").hide();
  $("#painelConvidados").fadeIn(180);
  window.scrollTo(0, 0);
}

function voltaARQ() {
  $("#clienteProspect").hide();
  $("#painel1").fadeIn(180);
  window.scrollTo(0, 0);
}

function voltaCliente() {
  $("#painelConvidados").hide();
  $("#clienteProspect").fadeIn(180);
  window.scrollTo(0, 0);
}

// Máscaras de entrada (funcionam com digitação, backspace e colar Ctrl+V)
function mascaraCnpj(input) {
  var v = String(input.value || "").replace(/\D/g, "").slice(0, 14);
  v = v.replace(/^(\d{2})(\d)/, "$1.$2");
  v = v.replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3");
  v = v.replace(/\.(\d{3})(\d)/, ".$1/$2");
  v = v.replace(/(\d{4})(\d)/, "$1-$2");
  input.value = v;
}

function mascaraTelefone(input) {
  var v = String(input.value || "").replace(/\D/g, "").slice(0, 11);
  if (v.length > 2) {
    v = v.replace(/^(\d{2})(\d)/g, "$1 $2");
  }
  if (v.length > 9) {
    v = v.replace(/(\d{5})(\d{1,4})$/, "$1-$2");
  } else if (v.length > 6) {
    v = v.replace(/(\d{4})(\d{1,4})$/, "$1-$2");
  }
  input.value = v;
}

function formatar(mascara, documento) {
  var i = documento.value.length;
  var saida = mascara.substring(0, 1);
  var texto = mascara.substring(i);
  if (texto.substring(0, 1) !== saida) {
    documento.value += texto.substring(0, 1);
  }
}

// Barras de progresso das Etapas 1 e 2
function atualizarBarraPainel1() {
  var temArq = Boolean($.trim($("#arq").val()));
  var temData = Boolean($.trim($("#diaehora").val()));
  var temMod = Boolean($.trim($("#mod").val()));

  var pct = 0;
  if (temArq) pct += 40;
  if (temMod) pct += 20;
  if (temData) pct += 40;

  var $barra = $("#barra");
  $barra.css("width", pct + "%").attr("aria-valuenow", pct);
  if (pct >= 100) {
    $barra.addClass("progress-bar-success");
  } else {
    $barra.removeClass("progress-bar-success");
  }
}

function atualizarBarraCnpj() {
  var temCnpj = Boolean($.trim($("#razao").val()));
  var temBriefing = Boolean($.trim($("#briefing").val()));

  var pct = 0;
  if (temCnpj) pct += 50;
  if (temBriefing) pct += 50;

  var $barra = $("#barracnpj");
  $barra.css("width", pct + "%").attr("aria-valuenow", pct);
  if (pct >= 100) {
    $barra.addClass("progress-bar-success");
  } else {
    $barra.removeClass("progress-bar-success");
  }
}

function preenchebarra() {
  atualizarBarraPainel1();
}
function preenchebarra100() {
  atualizarBarraPainel1();
}
function preenchebarracnpj() {
  atualizarBarraCnpj();
}
function preenchebarracnpj100() {
  atualizarBarraCnpj();
}
// Rolagem suave até o botão #preencha e controle de visibilidade do botão lateral
function scrollParaPreencha() {
  var btnDestino = document.getElementById("preencha");
  if (!btnDestino) return;

  btnDestino.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
}

(function inicializarBotaoScrollHome() {
  var ticking = false;
  var botaoAlvoVisivel = false;

  function atualizarVisibilidadeScrollBtn() {
    var btnFloat = document.getElementById("btnScrollPreencha");
    var btnDestino = document.getElementById("preencha");
    var home = document.getElementById("conteudoHome");
    if (!btnFloat || !btnDestino || !home) return;

    // Oculta se não estiver na tela inicial
    if (home.style.display === "none") {
      btnFloat.classList.add("is-hidden");
      return;
    }

    var rect = btnDestino.getBoundingClientRect();
    var viewHeight = window.innerHeight || document.documentElement.clientHeight;

    // Verifica se o botão #preencha já está visível na tela
    var visivelNaTela = botaoAlvoVisivel || (rect.top < viewHeight - 20 && rect.bottom > 0);

    // Verifica também se o usuário chegou manualmente ao fim da página
    var chegouAoFim =
      window.innerHeight + window.pageYOffset >=
      document.documentElement.scrollHeight - 30;

    if (visivelNaTela || chegouAoFim) {
      btnFloat.classList.add("is-hidden");
    } else {
      btnFloat.classList.remove("is-hidden");
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    var btnDestino = document.getElementById("preencha");

    if ("IntersectionObserver" in window && btnDestino) {
      var observer = new IntersectionObserver(
        function (entries) {
          botaoAlvoVisivel = entries[0].isIntersecting;
          atualizarVisibilidadeScrollBtn();
        },
        { threshold: 0.15 }
      );
      observer.observe(btnDestino);
    }

    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          window.requestAnimationFrame(function () {
            atualizarVisibilidadeScrollBtn();
            ticking = false;
          });
          ticking = true;
        }
      },
      { passive: true }
    );

    window.addEventListener("resize", atualizarVisibilidadeScrollBtn);
    atualizarVisibilidadeScrollBtn();
  });
})();