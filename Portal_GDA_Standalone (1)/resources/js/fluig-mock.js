/**
 * fluig-mock.js
 * Motor de simulação standalone das APIs exclusivas do TOTVS Fluig:
 * - WCMAPI, ConstraintType e DatasetFactory (síncrono e assíncrono)
 * - SuperWidget.extend + auto-registro de bindings declarativos (data-*)
 * - Interceptação de chamadas AJAX (ReceitaWS CNPJ e SOAP ECMWorkflowEngineService)
 * - Fallbacks resilientes para FLUIGC.toast, FLUIGC.calendar e FLUIGC.datatable
 *   (garante funcionamento 100% offline, via file://, localhost e GitHub Pages)
 */
(function (window, $) {
  "use strict";

  // Polyfill Mustache.to_html caso versão carregada exponha apenas Mustache.render
  if (window.Mustache && !window.Mustache.to_html) {
    window.Mustache.to_html = window.Mustache.render;
  }

  // 1. Mock do objeto global WCMAPI
  window.WCMAPI = {
    user: "Visitante Demonstração",
    userCode: "visitante.demo",
    userLogin: "visitante.demo",
    userEmail: "visitante.demo@totvs.com.br",
    companyId: 1,
    locale: "pt_BR",
    getLocale: function () { return this.locale; },
    getUser: function () { return this.user; },
    getUserCode: function () { return this.userCode; },
    getUserLogin: function () { return this.userLogin; },
    getUserEmail: function () { return this.userEmail; },
    getTenantId: function () { return "1"; },
    getServerURL: function () {
      return window.location.origin && window.location.origin !== "null"
        ? window.location.origin
        : "http://localhost:8080";
    },
    validateXSS: function (str) {
      return String(str || "").replace(/[<>]/g, "");
    }
  };

  // 2. Mock de ConstraintType (/webdesk/vcXMLRPC.js)
  window.ConstraintType = {
    MUST: 1,
    SHOULD: 2,
    MUST_NOT: 3
  };

  // 3. Repositório de Datasets Chumbados (Mockados)
  var MOCK_DATASETS = {
    // Dataset de Categorias, Subcategorias e Arquitetos (dsFiltroARQ / dsFILTROARQ)
    dsfiltroarq: [
      // APPS
      { CATEGORIA: "APPS", SUBCATEGORIA: "Meu Protheus / App Minha Gestão", "Sub Categoria": "Meu Protheus / App Minha Gestão", ARQ: "Gabriel Ribeiro", Email: "gabriel.ribeiro@totvs-demo.com.br" },
      { CATEGORIA: "APPS", SUBCATEGORIA: "Portal Mobile Corporativo", "Sub Categoria": "Portal Mobile Corporativo", ARQ: "Camila Rocha", Email: "camila.rocha@totvs-demo.com.br" },
      // AUTOMAÇÃO COMERCIAL
      { CATEGORIA: "AUTOMAÇÃO COMERCIAL", SUBCATEGORIA: "PDV e Frente de Caixa", "Sub Categoria": "PDV e Frente de Caixa", ARQ: "Rodrigo Martins", Email: "rodrigo.martins@totvs-demo.com.br" },
      { CATEGORIA: "AUTOMAÇÃO COMERCIAL", SUBCATEGORIA: "Omnichannel Varejo", "Sub Categoria": "Omnichannel Varejo", ARQ: "Juliana Pires", Email: "juliana.pires@totvs-demo.com.br" },
      // COMÉRCIO EXTERIOR
      { CATEGORIA: "COMÉRCIO EXTERIOR", SUBCATEGORIA: "Importação e Desembaraço", "Sub Categoria": "Importação e Desembaraço", ARQ: "Henrique Bastos", Email: "henrique.bastos@totvs-demo.com.br" },
      { CATEGORIA: "COMÉRCIO EXTERIOR", SUBCATEGORIA: "Exportação e Câmbio", "Sub Categoria": "Exportação e Câmbio", ARQ: "Patrícia Nogueira", Email: "patricia.nogueira@totvs-demo.com.br" },
      // CONCESSIONÁRIAS
      { CATEGORIA: "CONCESSIONÁRIAS", SUBCATEGORIA: "Gestão de Veículos e Oficinas", "Sub Categoria": "Gestão de Veículos e Oficinas", ARQ: "Marcelo Tavares", Email: "marcelo.tavares@totvs-demo.com.br" },
      { CATEGORIA: "CONCESSIONÁRIAS", SUBCATEGORIA: "Peças e Pós-Venda", "Sub Categoria": "Peças e Pós-Venda", ARQ: "Andréia Lopes", Email: "andreia.lopes@totvs-demo.com.br" },
      // CONTROLADORIA
      { CATEGORIA: "CONTROLADORIA", SUBCATEGORIA: "Contabilidade e Fiscal", "Sub Categoria": "Contabilidade e Fiscal", ARQ: "Eduardo Teixeira", Email: "eduardo.teixeira@totvs-demo.com.br" },
      { CATEGORIA: "CONTROLADORIA", SUBCATEGORIA: "Planejamento Financeiro", "Sub Categoria": "Planejamento Financeiro", ARQ: "Beatriz Cardoso", Email: "beatriz.cardoso@totvs-demo.com.br" },
      // CRM (com múltiplos arquitetos na 1ª subcategoria)
      { CATEGORIA: "CRM", SUBCATEGORIA: "Automação de Força de Vendas", "Sub Categoria": "Automação de Força de Vendas", ARQ: "Thiago Moura", Email: "thiago.moura@totvs-demo.com.br" },
      { CATEGORIA: "CRM", SUBCATEGORIA: "Automação de Força de Vendas", "Sub Categoria": "Automação de Força de Vendas", ARQ: "Larissa Monteiro", Email: "larissa.monteiro@totvs-demo.com.br" },
      { CATEGORIA: "CRM", SUBCATEGORIA: "Gestão de Relacionamento e CS", "Sub Categoria": "Gestão de Relacionamento e CS", ARQ: "Daniela Barros", Email: "daniela.barros@totvs-demo.com.br" },
      // DIST. E LOGISTICA
      { CATEGORIA: "DIST. E LOGISTICA", SUBCATEGORIA: "WMS - Gestão de Armazéns", "Sub Categoria": "WMS - Gestão de Armazéns", ARQ: "Fábio Santana", Email: "fabio.santana@totvs-demo.com.br" },
      { CATEGORIA: "DIST. E LOGISTICA", SUBCATEGORIA: "TMS - Gestão de Transportes", "Sub Categoria": "TMS - Gestão de Transportes", ARQ: "Renata Azevedo", Email: "renata.azevedo@totvs-demo.com.br" },
      // EDUCACIONAL
      { CATEGORIA: "EDUCACIONAL", SUBCATEGORIA: "Gestão Acadêmica Superior", "Sub Categoria": "Gestão Acadêmica Superior", ARQ: "Gustavo Peixoto", Email: "gustavo.peixoto@totvs-demo.com.br" },
      { CATEGORIA: "EDUCACIONAL", SUBCATEGORIA: "Educação Básica e Portal Aluno", "Sub Categoria": "Educação Básica e Portal Aluno", ARQ: "Aline Fonseca", Email: "aline.fonseca@totvs-demo.com.br" },
      // FLUIG (3 cenários: múltiplos arquitetos, seleção direta e indisponibilidade)
      { CATEGORIA: "FLUIG", SUBCATEGORIA: "BPM e Workflow", "Sub Categoria": "BPM e Workflow", ARQ: "Lucas Andrade", Email: "lucas.andrade@totvs-demo.com.br" },
      { CATEGORIA: "FLUIG", SUBCATEGORIA: "BPM e Workflow", "Sub Categoria": "BPM e Workflow", ARQ: "Mariana Costa", Email: "mariana.costa@totvs-demo.com.br" },
      { CATEGORIA: "FLUIG", SUBCATEGORIA: "BPM e Workflow", "Sub Categoria": "BPM e Workflow", ARQ: "Pedro Henrique Souza", Email: "pedro.souza@totvs-demo.com.br" },
      { CATEGORIA: "FLUIG", SUBCATEGORIA: "WCM, Portais e Widgets", "Sub Categoria": "WCM, Portais e Widgets", ARQ: "Rafael Mendes", Email: "rafael.mendes@totvs-demo.com.br" },
      { CATEGORIA: "FLUIG", SUBCATEGORIA: "ECM Legado (Teste Sem Agenda)", "Sub Categoria": "ECM Legado (Teste Sem Agenda)", ARQ: "-", Email: "-" },
      // MANUFATURA
      { CATEGORIA: "MANUFATURA", SUBCATEGORIA: "MES e Chão de Fábrica", "Sub Categoria": "MES e Chão de Fábrica", ARQ: "Ricardo Gomes", Email: "ricardo.gomes@totvs-demo.com.br" },
      { CATEGORIA: "MANUFATURA", SUBCATEGORIA: "Engenharia e Qualidade", "Sub Categoria": "Engenharia e Qualidade", ARQ: "Vanessa Duarte", Email: "vanessa.duarte@totvs-demo.com.br" },
      // MATERIAIS E PRODUÇÃO
      { CATEGORIA: "MATERIAIS E PRODUÇÃO", SUBCATEGORIA: "Compras e Estoque", "Sub Categoria": "Compras e Estoque", ARQ: "Bruno Carvalho", Email: "bruno.carvalho@totvs-demo.com.br" },
      { CATEGORIA: "MATERIAIS E PRODUÇÃO", SUBCATEGORIA: "PCP - Planejamento da Produção", "Sub Categoria": "PCP - Planejamento da Produção", ARQ: "Tatiane Ramos", Email: "tatiane.ramos@totvs-demo.com.br" },
      // PAINÉIS
      { CATEGORIA: "PAINÉIS", SUBCATEGORIA: "Fast Analytics / BI", "Sub Categoria": "Fast Analytics / BI", ARQ: "Felipe Correia", Email: "felipe.correia@totvs-demo.com.br" },
      { CATEGORIA: "PAINÉIS", SUBCATEGORIA: "Dashboards Executivos", "Sub Categoria": "Dashboards Executivos", ARQ: "Carolina Freitas", Email: "carolina.freitas@totvs-demo.com.br" },
      // RECURSOS HUMANOS
      { CATEGORIA: "RECURSOS HUMANOS", SUBCATEGORIA: "Folha de Pagamento e eSocial", "Sub Categoria": "Folha de Pagamento e eSocial", ARQ: "Alexandre Vieira", Email: "alexandre.vieira@totvs-demo.com.br" },
      { CATEGORIA: "RECURSOS HUMANOS", SUBCATEGORIA: "Ponto Eletrônico e Meu RH", "Sub Categoria": "Ponto Eletrônico e Meu RH", ARQ: "Priscila Castro", Email: "priscila.castro@totvs-demo.com.br" },
      // RENTAL
      { CATEGORIA: "RENTAL", SUBCATEGORIA: "Locação de Equipamentos", "Sub Categoria": "Locação de Equipamentos", ARQ: "Leandro Batista", Email: "leandro.batista@totvs-demo.com.br" },
      { CATEGORIA: "RENTAL", SUBCATEGORIA: "Contratos e Manutenção de Frota", "Sub Categoria": "Contratos e Manutenção de Frota", ARQ: "Mônica Rezende", Email: "monica.rezende@totvs-demo.com.br" },
      // SAÚDE
      { CATEGORIA: "SAÚDE", SUBCATEGORIA: "Gestão Hospitalar (PEP)", "Sub Categoria": "Gestão Hospitalar (PEP)", ARQ: "Dr. Vítor Magalhães", Email: "vitor.magalhaes@totvs-demo.com.br" },
      { CATEGORIA: "SAÚDE", SUBCATEGORIA: "Operadoras de Planos de Saúde", "Sub Categoria": "Operadoras de Planos de Saúde", ARQ: "Cláudia Siqueira", Email: "claudia.siqueira@totvs-demo.com.br" },
      // SERVIÇOS
      { CATEGORIA: "SERVIÇOS", SUBCATEGORIA: "Gestão de Projetos e PSA", "Sub Categoria": "Gestão de Projetos e PSA", ARQ: "Sérgio Cavalcanti", Email: "sergio.cavalcanti@totvs-demo.com.br" },
      { CATEGORIA: "SERVIÇOS", SUBCATEGORIA: "Facilities e Terceirização", "Sub Categoria": "Facilities e Terceirização", ARQ: "Helena Moraes", Email: "helena.moraes@totvs-demo.com.br" }
    ],

    // Dataset nativo de colaboradores do Fluig
    colleague: [
      { mail: "visitante.demo@totvs.com.br", login: "visitante.demo", colleagueName: "Visitante Demonstração" },
      { mail: "lucas.andrade@totvs-demo.com.br", login: "lucas.andrade", colleagueName: "Lucas Andrade" },
      { mail: "mariana.costa@totvs-demo.com.br", login: "mariana.costa", colleagueName: "Mariana Costa" },
      { mail: "pedro.souza@totvs-demo.com.br", login: "pedro.souza", colleagueName: "Pedro Henrique Souza" },
      { mail: "rafael.mendes@totvs-demo.com.br", login: "rafael.mendes", colleagueName: "Rafael Mendes" }
    ],

    // Dataset de Clientes/Contatos cadastrados anteriormente (dsFORMPRIN)
    dsformprin: [
      {
        cnpj: "53.113.791/0001-22",
        razao: "TOTVS S.A.",
        fantasia: "TOTVS Matriz",
        cep: "02511-000",
        estado: "SP",
        cidade: "São Paulo",
        logradouro: "Av. Braz Leme, 1000",
        atv: "Desenvolvimento e licenciamento de programas de computador customizáveis",
        contato: "Carlos Eduardo Silva",
        emailClient: "carlos.silva@cliente-demo.com.br",
        cargo: "Diretor de Tecnologia (CTO)",
        wpp: "11 98765-4321"
      },
      {
        cnpj: "53.113.791/0001-22",
        razao: "TOTVS S.A.",
        fantasia: "TOTVS Matriz",
        cep: "02511-000",
        estado: "SP",
        cidade: "São Paulo",
        logradouro: "Av. Braz Leme, 1000",
        atv: "Desenvolvimento e licenciamento de programas de computador customizáveis",
        contato: "Fernanda Oliveira",
        emailClient: "fernanda.oliveira@cliente-demo.com.br",
        cargo: "Gerente de Processos BPM",
        wpp: "11 97654-3210"
      },
      {
        cnpj: "60.746.948/0001-12",
        razao: "INDÚSTRIA METALÚRGICA ALFA S.A.",
        fantasia: "Alfa Metais ABC",
        cep: "09080-500",
        estado: "SP",
        cidade: "Santo André",
        logradouro: "Av. Industrial, 1540",
        atv: "Fabricação de estruturas metálicas e caldeiraria pesada",
        contato: "Roberto Almeida",
        emailClient: "roberto.almeida@alfametais-demo.com.br",
        cargo: "Head de Operações Industriais",
        wpp: "11 99123-4567"
      }
    ],

    // Dataset de disparo de notificação por e-mail
    dsenvioemailesn: [
      { STATUS: "OK", MENSAGEM: "Disparo de e-mail simulado com sucesso." }
    ]
  };

  window.MOCK_DATASETS = MOCK_DATASETS;
  var mockProcessSeq = 202600;

  function onlyDigits(val) {
    return String(val || "").replace(/\D/g, "");
  }

  // 4. Mock de DatasetFactory (suporta chamadas síncronas e assíncronas com callback)
  window.DatasetFactory = {
    createConstraint: function (field, initialValue, finalValue, type, likeSearch) {
      return {
        _field: field,
        _initialValue: initialValue,
        _finalValue: finalValue !== undefined ? finalValue : initialValue,
        _type: type || window.ConstraintType.MUST,
        _likeSearch: Boolean(likeSearch),
        getFieldName: function () { return this._field; },
        getInitialValue: function () { return this._initialValue; },
        getFinalValue: function () { return this._finalValue; }
      };
    },

    getDataset: function (name, fields, constraints, order, callback) {
      var key = String(name || "").toLowerCase();
      var sourceRows = (MOCK_DATASETS[key] || []).slice();

      if (constraints && constraints.length > 0) {
        sourceRows = sourceRows.filter(function (row) {
          return constraints.every(function (c) {
            if (!c || !c._field) return true;
            var targetField = String(c._field);
            var expected = String(c._initialValue !== undefined && c._initialValue !== null ? c._initialValue : "").trim();

            var rowKey = Object.keys(row).find(function (k) {
              return k.toLowerCase() === targetField.toLowerCase();
            });
            if (!rowKey) return true;

            var actual = String(row[rowKey] || "").trim();

            if (targetField.toLowerCase() === "cnpj") {
              return onlyDigits(actual) === onlyDigits(expected);
            }

            var matches = c._likeSearch
              ? actual.toLowerCase().indexOf(expected.toLowerCase()) !== -1
              : actual.toLowerCase() === expected.toLowerCase();

            return c._type === window.ConstraintType.MUST_NOT ? !matches : matches;
          });
        });
      }

      // Gera colaborador automaticamente caso o e-mail do ARQ não esteja pré-listado em colleague
      if (key === "colleague" && sourceRows.length === 0) {
        var mailConstraint = (constraints || []).find(function (c) {
          return c && String(c._field).toLowerCase() === "mail";
        });
        var mailVal = mailConstraint ? String(mailConstraint._initialValue || "arquiteto.demo@totvs.com.br") : "arquiteto.demo@totvs.com.br";
        var loginGen = mailVal.split("@")[0] || "arquiteto.demo";
        sourceRows = [{ mail: mailVal, login: loginGen, colleagueName: loginGen }];
      }

      if (key === "dsenvioemailesn") {
        console.info("[Fluig Mock] E-mail de convite simulado via dsEnvioEmailESN:", constraints);
      }

      var columns = sourceRows.length > 0 ? Object.keys(sourceRows[0]) : [];
      var datasetResult = {
        columns: columns,
        values: sourceRows
      };

      if (callback && typeof callback.success === "function") {
        setTimeout(function () {
          callback.success(datasetResult);
        }, 40);
      }

      return datasetResult;
    }
  };

  // 5. Interceptação direta de $.ajax (funciona em file://, localhost e GitHub Pages sem erros de JSONP/CORS)
  var originalAjax = $.ajax;
  $.ajax = function (url, options) {
    if (typeof url === "object") {
      options = url;
      url = options.url;
    }
    options = options || {};
    var reqUrl = String(url || options.url || "");

    // 5a. Simulação da consulta externa ReceitaWS para CNPJs novos
    if (reqUrl.indexOf("receitaws.com.br") !== -1) {
      var dfdCnpj = $.Deferred();
      setTimeout(function () {
        var digits = onlyDigits(reqUrl.split("/cnpj/")[1] || "");
        var responseData;

        if (digits.length < 14 || /^0+$/.test(digits)) {
          responseData = { status: "ERROR", message: "CNPJ inválido (informe 14 dígitos)" };
        } else {
          var formatted = digits.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");
          var catalog = {
            "12345678000190": {
              nome: "HORIZONTE TECNOLOGIA E LOGISTICA S.A.",
              fantasia: "Horizonte Tech",
              cep: "04578-000",
              uf: "SP",
              municipio: "São Paulo",
              logradouro: "Av. Engenheiro Luís Carlos Berrini, 1748",
              atv: "Consultoria em tecnologia da informação e transformação digital"
            },
            "33000167000101": {
              nome: "ENERGIA & OPERAÇÕES BRASIL S.A.",
              fantasia: "EOB Energia",
              cep: "20031-912",
              uf: "RJ",
              municipio: "Rio de Janeiro",
              logradouro: "Av. República do Chile, 65",
              atv: "Geração e distribuição de energia industrial"
            }
          };
          var entry = catalog[digits] || {
            nome: "EMPRESA PROSPECT DEMONSTRAÇÃO " + digits.slice(0, 4) + " LTDA",
            fantasia: "Grupo Prospect " + digits.slice(0, 4),
            cep: "80420-090",
            uf: "PR",
            municipio: "Curitiba",
            logradouro: "Av. Vicente Machado, 845",
            atv: "Comércio atacadista e soluções empresariais integradas"
          };

          responseData = {
            status: "OK",
            nome: entry.nome,
            fantasia: entry.fantasia,
            cnpj: formatted,
            cep: entry.cep,
            uf: entry.uf,
            municipio: entry.municipio,
            logradouro: entry.logradouro,
            atividade_principal: [{ text: entry.atv }]
          };
        }

        if (typeof options.success === "function") {
          options.success(responseData, "success", { status: 200 });
        }
        if (typeof options.complete === "function") {
          options.complete({ status: 200 }, "success");
        }
        dfdCnpj.resolve(responseData);
      }, 150);
      return dfdCnpj.promise();
    }

    // 5b. Simulação do WebService SOAP ECMWorkflowEngineService (simpleStartProcess)
    if (reqUrl.indexOf("ECMWorkflowEngineService") !== -1) {
      var dfdSoap = $.Deferred();
      setTimeout(function () {
        mockProcessSeq += 1;
        var processId = mockProcessSeq;
        window.LAST_MOCK_PROCESS_ID = processId;
        window.LAST_MOCK_SOAP_XML = options.data || "";

        console.info("[Fluig Mock] Solicitação BPM ProcessGDA #" + processId + " criada com sucesso!");

        var soapResponse =
          '<?xml version="1.0" encoding="UTF-8"?>' +
          '<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">' +
          "<soap:Body>" +
          '<ns2:simpleStartProcessResponse xmlns:ns2="http://ws.workflow.ecm.technology.totvs.com/">' +
          "<result>" +
          "<item><item>iProcess</item><item>" + processId + "</item></item>" +
          "<item><item>WDNrDocto</item><item>" + (processId + 800) + "</item></item>" +
          "</result>" +
          "</ns2:simpleStartProcessResponse>" +
          "</soap:Body>" +
          "</soap:Envelope>";

        var xmlDoc = $.parseXML(soapResponse);
        if (typeof options.success === "function") {
          options.success(xmlDoc, "success", { status: 200, responseXML: xmlDoc, responseText: soapResponse });
        }
        if (typeof options.complete === "function") {
          options.complete({ status: 200, responseXML: xmlDoc, responseText: soapResponse }, "success");
        }
        dfdSoap.resolve(xmlDoc);
      }, 220);
      return dfdSoap.promise();
    }

    return originalAjax.apply(this, arguments);
  };

  // 6. Fallbacks resilientes para componentes FLUIGC fora do servidor Fluig
  window.FLUIGC = window.FLUIGC || {};

  // 6a. FLUIGC.toast resiliente
  function renderFallbackToast(settings) {
    settings = settings || {};
    var typeMap = { danger: "danger", warning: "warning", info: "info", success: "success" };
    var bsType = typeMap[settings.type] || "info";
    var $container = $("#fluig-mock-toast-container");
    if ($container.length === 0) {
      $container = $('<div id="fluig-mock-toast-container"></div>').appendTo("body");
    }
    var titleHtml = settings.title ? "<strong>" + settings.title + "</strong> " : "";
    var $toast = $(
      '<div class="alert alert-' + bsType + ' alert-dismissible fluig-mock-toast" role="alert">' +
        '<button type="button" class="close" aria-label="Fechar"><span>&times;</span></button>' +
        titleHtml + (settings.message || "") +
      "</div>"
    );
    $toast.find(".close").on("click", function () {
      $toast.fadeOut(150, function () { $(this).remove(); });
    });
    $container.append($toast);
    setTimeout(function () {
      $toast.fadeOut(300, function () { $(this).remove(); });
    }, settings.timeout || 4000);
  }

  var origToast = window.FLUIGC.toast;
  window.FLUIGC.toast = function (settings) {
    if (typeof origToast === "function") {
      try {
        var beforeCount = $(".alert, [data-toast], .fluig-toast").length;
        origToast.call(window.FLUIGC, settings);
        setTimeout(function () {
          if ($(".alert, [data-toast], .fluig-toast").length <= beforeCount) {
            renderFallbackToast(settings);
          }
        }, 80);
        return;
      } catch (e) {
        renderFallbackToast(settings);
        return;
      }
    }
    renderFallbackToast(settings);
  };

  // 6b. FLUIGC.calendar standalone (idêntico ao DateTimePicker sideBySide do Fluig Style Guide)
  var PT_MONTHS = [
    "janeiro", "fevereiro", "março", "abril", "maio", "junho",
    "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"
  ];
  var PT_MONTHS_SHORT = [
    "jan", "fev", "mar", "abr", "mai", "jun",
    "jul", "ago", "set", "out", "nov", "dez"
  ];
  var PT_WEEKDAYS = ["do", "2ª", "3ª", "4ª", "5ª", "6ª", "sá"];

  var CHEVRON_UP_SVG =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="18 15 12 9 6 15"></polyline></svg>';
  var CHEVRON_DOWN_SVG =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>';

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function formatBrDateTime(d, pickDate, pickTime) {
    if (!(d instanceof Date) || isNaN(d.getTime())) return "";
    var datePart = pad2(d.getDate()) + "/" + pad2(d.getMonth() + 1) + "/" + d.getFullYear();
    var timePart = pad2(d.getHours()) + ":" + pad2(d.getMinutes());
    if (pickDate === false) return timePart;
    if (pickTime === false) return datePart;
    return datePart + " " + timePart;
  }

  function parseBrDateTime(str) {
    var m = String(str || "").trim().match(/^(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2}))?$/);
    if (!m) return null;
    var day = parseInt(m[1], 10);
    var month = parseInt(m[2], 10) - 1;
    var year = parseInt(m[3], 10);
    var hour = m[4] !== undefined ? parseInt(m[4], 10) : 0;
    var minute = m[5] !== undefined ? parseInt(m[5], 10) : 0;
    if (month < 0 || month > 11 || day < 1 || day > 31 || hour < 0 || hour > 23 || minute < 0 || minute > 59) {
      return null;
    }
    var dt = new Date(year, month, day, hour, minute, 0, 0);
    if (dt.getFullYear() !== year || dt.getMonth() !== month || dt.getDate() !== day) {
      return null;
    }
    return dt;
  }

  function startOfDayTime(d) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0).getTime();
  }

  function maskBrDateTimeDigits(raw) {
    var digits = String(raw || "").replace(/\D/g, "").slice(0, 12);
    var out = "";
    if (digits.length > 0) out += digits.slice(0, 2);
    if (digits.length >= 3) out += "/" + digits.slice(2, 4);
    if (digits.length >= 5) out += "/" + digits.slice(4, 8);
    if (digits.length >= 9) out += " " + digits.slice(8, 10);
    if (digits.length >= 11) out += ":" + digits.slice(10, 12);
    return out;
  }

  window.FLUIGC.calendar = function (selector, settings) {
    settings = $.extend(
      {
        pickDate: true,
        pickTime: true,
        sideBySide: true,
        minDate: null
      },
      settings || {}
    );

    var $el = $(selector).first();
    if ($el.length === 0) {
      return {
        formatDate: function (d) {
          return formatBrDateTime(d || new Date(), settings.pickDate, settings.pickTime);
        }
      };
    }

    // Remove qualquer datepicker legado do jQuery UI caso tenha sido anexado
    if ($.fn.datepicker && $el.hasClass("hasDatepicker")) {
      try { $el.datepicker("destroy"); } catch (e) {}
    }
    $("#ui-datepicker-div").remove();

    // Evita duplicação caso init() seja chamado mais de uma vez
    if ($el.data("fluigStandaloneCalendar")) {
      return $el.data("fluigStandaloneCalendar");
    }

    var minDayTs = null;
    if (settings.minDate) {
      var minRef = settings.minDate instanceof Date ? settings.minDate : new Date(settings.minDate);
      if (!isNaN(minRef.getTime())) {
        minDayTs = startOfDayTime(minRef);
      }
    }

    var now = new Date();
    var selectedDate = parseBrDateTime($el.val()) || new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      now.getHours(),
      now.getMinutes(),
      0,
      0
    );
    var viewYear = selectedDate.getFullYear();
    var viewMonth = selectedDate.getMonth();
    var calendarMode = "days"; // 'days' | 'months'
    var timeMode = "spinner";  // 'spinner' | 'hours' | 'minutes'
    var holdTimer = null;
    var holdInterval = null;

    // Garante contêiner âncora com position: relative
    if (!$el.parent().hasClass("fluig-dtp-anchor")) {
      $el.wrap('<div class="fluig-dtp-anchor"></div>');
    }
    var $anchor = $el.parent();

    var $popover = $(
      '<div class="fluig-dtp-popover" role="dialog" aria-label="Selecionar data e hora">' +
        '<div class="fluig-dtp-calendar"></div>' +
        '<div class="fluig-dtp-time"></div>' +
      "</div>"
    );
    if (settings.pickDate === false) {
      $popover.find(".fluig-dtp-calendar").hide();
      $popover.css("width", "250px");
    }
    if (settings.pickTime === false) {
      $popover.find(".fluig-dtp-time").hide();
      $popover.css("width", "302px");
    }
    $anchor.append($popover);

    function stopHold() {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
      if (holdInterval) { clearInterval(holdInterval); holdInterval = null; }
    }

    function commitValueToInput() {
      var formatted = formatBrDateTime(selectedDate, settings.pickDate, settings.pickTime);
      $el.val(formatted);
      $el.trigger("dp.change", [{ date: selectedDate, formatted: formatted }]);
      $el.trigger("change");
    }

    function renderCalendarPane() {
      if (settings.pickDate === false) return;
      var $cal = $popover.find(".fluig-dtp-calendar");

      if (calendarMode === "months") {
        var mHtml =
          '<div class="fluig-dtp-header">' +
            '<button type="button" class="fluig-dtp-nav-btn" data-dtp-act="prev-year" title="Ano anterior">&lsaquo;</button>' +
            '<button type="button" class="fluig-dtp-switch" data-dtp-act="mode-days">' + viewYear + "</button>" +
            '<button type="button" class="fluig-dtp-nav-btn" data-dtp-act="next-year" title="Próximo ano">&rsaquo;</button>' +
          "</div>" +
          '<div class="fluig-dtp-months-grid">';

        for (var m = 0; m < 12; m++) {
          var isSelMonth = viewYear === selectedDate.getFullYear() && m === selectedDate.getMonth();
          mHtml +=
            '<button type="button" class="fluig-dtp-month-btn' + (isSelMonth ? " is-selected" : "") + '" data-dtp-month="' + m + '">' +
              PT_MONTHS_SHORT[m] +
            "</button>";
        }
        mHtml += "</div>";
        $cal.html(mHtml);
        return;
      }

      var headerHtml =
        '<div class="fluig-dtp-header">' +
          '<button type="button" class="fluig-dtp-nav-btn" data-dtp-act="prev-month" title="Mês anterior">&lsaquo;</button>' +
          '<button type="button" class="fluig-dtp-switch" data-dtp-act="mode-months" title="Selecionar mês">' +
            PT_MONTHS[viewMonth] + " " + viewYear +
          "</button>" +
          '<button type="button" class="fluig-dtp-nav-btn" data-dtp-act="next-month" title="Próximo mês">&rsaquo;</button>' +
        "</div>";

      var tableHtml = '<table class="fluig-dtp-table"><thead><tr>';
      for (var w = 0; w < 7; w++) {
        tableHtml += "<th>" + PT_WEEKDAYS[w] + "</th>";
      }
      tableHtml += "</tr></thead><tbody>";

      var firstOfMonth = new Date(viewYear, viewMonth, 1);
      var startOffset = firstOfMonth.getDay(); // 0 = domingo
      var gridStart = new Date(viewYear, viewMonth, 1 - startOffset);
      var todayTs = startOfDayTime(new Date());
      var selectedTs = startOfDayTime(selectedDate);

      for (var row = 0; row < 6; row++) {
        tableHtml += "<tr>";
        for (var col = 0; col < 7; col++) {
          var cellIdx = row * 7 + col;
          var cellDate = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + cellIdx);
          var cellTs = startOfDayTime(cellDate);
          var classes = ["fluig-dtp-day"];

          if (cellDate.getMonth() !== viewMonth) {
            classes.push("is-other-month");
          }
          if (minDayTs !== null && cellTs < minDayTs) {
            classes.push("is-disabled");
          }
          if (cellTs === todayTs) {
            classes.push("is-today");
          }
          if (cellTs === selectedTs) {
            classes.push("is-selected");
          }

          tableHtml +=
            "<td>" +
              '<button type="button" class="' + classes.join(" ") + '" ' +
                'data-dtp-year="' + cellDate.getFullYear() + '" ' +
                'data-dtp-month="' + cellDate.getMonth() + '" ' +
                'data-dtp-day="' + cellDate.getDate() + '">' +
                cellDate.getDate() +
              "</button>" +
            "</td>";
        }
        tableHtml += "</tr>";
      }

      tableHtml += "</tbody></table>";
      $cal.html(headerHtml + tableHtml);
    }

    function renderTimePane() {
      if (settings.pickTime === false) return;
      var $time = $popover.find(".fluig-dtp-time");

      if (timeMode === "hours") {
        var hGrid = '<div class="fluig-dtp-quick-grid">';
        for (var h = 0; h < 24; h++) {
          var hSel = h === selectedDate.getHours() ? " is-selected" : "";
          hGrid +=
            '<button type="button" class="fluig-dtp-quick-cell' + hSel + '" data-dtp-set-hour="' + h + '">' +
              pad2(h) +
            "</button>";
        }
        hGrid += "</div>";
        $time.html(hGrid);
        return;
      }

      if (timeMode === "minutes") {
        var minGrid = '<div class="fluig-dtp-quick-grid">';
        for (var mn = 0; mn < 60; mn += 5) {
          var mSel = mn === selectedDate.getMinutes() ? " is-selected" : "";
          minGrid +=
            '<button type="button" class="fluig-dtp-quick-cell' + mSel + '" data-dtp-set-min="' + mn + '">' +
              pad2(mn) +
            "</button>";
        }
        minGrid += "</div>";
        $time.html(minGrid);
        return;
      }

      var spinnerHtml =
        '<div class="fluig-dtp-time-spinner">' +
          '<div class="fluig-dtp-time-col" data-dtp-wheel="hour">' +
            '<button type="button" class="fluig-dtp-arrow-btn" data-dtp-step="inc-hour" title="Aumentar hora">' +
              CHEVRON_UP_SVG +
            "</button>" +
            '<button type="button" class="fluig-dtp-time-val" data-dtp-act="mode-hours" title="Escolher hora">' +
              pad2(selectedDate.getHours()) +
            "</button>" +
            '<button type="button" class="fluig-dtp-arrow-btn" data-dtp-step="dec-hour" title="Diminuir hora">' +
              CHEVRON_DOWN_SVG +
            "</button>" +
          "</div>" +
          '<div class="fluig-dtp-time-sep">:</div>' +
          '<div class="fluig-dtp-time-col" data-dtp-wheel="minute">' +
            '<button type="button" class="fluig-dtp-arrow-btn" data-dtp-step="inc-min" title="Aumentar minuto">' +
              CHEVRON_UP_SVG +
            "</button>" +
            '<button type="button" class="fluig-dtp-time-val" data-dtp-act="mode-minutes" title="Escolher minuto">' +
              pad2(selectedDate.getMinutes()) +
            "</button>" +
            '<button type="button" class="fluig-dtp-arrow-btn" data-dtp-step="dec-min" title="Diminuir minuto">' +
              CHEVRON_DOWN_SVG +
            "</button>" +
          "</div>" +
        "</div>";

      $time.html(spinnerHtml);
    }

    function renderAll() {
      renderCalendarPane();
      renderTimePane();
    }

    function applyStep(stepType) {
      if (stepType === "inc-hour") {
        selectedDate.setHours((selectedDate.getHours() + 1) % 24);
      } else if (stepType === "dec-hour") {
        selectedDate.setHours((selectedDate.getHours() + 23) % 24);
      } else if (stepType === "inc-min") {
        selectedDate.setMinutes((selectedDate.getMinutes() + 1) % 60);
      } else if (stepType === "dec-min") {
        selectedDate.setMinutes((selectedDate.getMinutes() + 59) % 60);
      }
      viewYear = selectedDate.getFullYear();
      viewMonth = selectedDate.getMonth();
      renderTimePane();
      commitValueToInput();
    }

    function openPopover() {
      var parsed = parseBrDateTime($el.val());
      if (parsed) {
        selectedDate = parsed;
      } else if (!$.trim($el.val())) {
        var fresh = new Date();
        selectedDate = new Date(
          fresh.getFullYear(),
          fresh.getMonth(),
          fresh.getDate(),
          fresh.getHours(),
          fresh.getMinutes(),
          0,
          0
        );
        commitValueToInput();
      }
      viewYear = selectedDate.getFullYear();
      viewMonth = selectedDate.getMonth();
      calendarMode = "days";
      timeMode = "spinner";
      renderAll();
      $popover.addClass("is-open");
    }

    function closePopover() {
      stopHold();
      $popover.removeClass("is-open");
    }

    // Eventos do Input (clique, foco, teclado e máscara 00/00/0000 00:00)
    $el.on("focus click", function () {
      if (!$popover.hasClass("is-open")) {
        openPopover();
      }
    });

    $el.on("keydown", function (ev) {
      if (ev.key === "Escape" || ev.key === "Enter" || ev.key === "Tab") {
        closePopover();
      }
    });

    $el.on("input", function () {
      var masked = maskBrDateTimeDigits(this.value);
      if (this.value !== masked) {
        this.value = masked;
      }
      if (masked.length === 16) {
        var parsed = parseBrDateTime(masked);
        if (parsed) {
          if (minDayTs === null || startOfDayTime(parsed) >= minDayTs) {
            selectedDate = parsed;
            viewYear = parsed.getFullYear();
            viewMonth = parsed.getMonth();
            renderAll();
          }
        }
      }
    });

    $el.on("blur", function () {
      var raw = $.trim($el.val());
      if (!raw) return;
      var parsed = parseBrDateTime(raw);
      if (parsed) {
        if (minDayTs !== null && startOfDayTime(parsed) < minDayTs) {
          var minD = new Date(minDayTs);
          parsed.setFullYear(minD.getFullYear(), minD.getMonth(), minD.getDate());
        }
        selectedDate = parsed;
        $el.val(formatBrDateTime(selectedDate, settings.pickDate, settings.pickTime));
      }
    });

    // Impede perda de foco indevida e propagação de clique para fora
    $popover.on("mousedown", function (ev) {
      ev.preventDefault();
    });

    // Navegação de mês/ano e troca de modos
    $popover.on("click", "[data-dtp-act]", function (ev) {
      ev.stopPropagation();
      var act = $(this).attr("data-dtp-act");
      if (act === "prev-month") {
        viewMonth -= 1;
        if (viewMonth < 0) { viewMonth = 11; viewYear -= 1; }
        renderCalendarPane();
      } else if (act === "next-month") {
        viewMonth += 1;
        if (viewMonth > 11) { viewMonth = 0; viewYear += 1; }
        renderCalendarPane();
      } else if (act === "mode-months") {
        calendarMode = "months";
        renderCalendarPane();
      } else if (act === "mode-days") {
        calendarMode = "days";
        renderCalendarPane();
      } else if (act === "prev-year") {
        viewYear -= 1;
        renderCalendarPane();
      } else if (act === "next-year") {
        viewYear += 1;
        renderCalendarPane();
      } else if (act === "mode-hours") {
        timeMode = "hours";
        renderTimePane();
      } else if (act === "mode-minutes") {
        timeMode = "minutes";
        renderTimePane();
      }
    });

    // Seleção de mês na grade rápida
    $popover.on("click", "[data-dtp-month]:not(.fluig-dtp-day)", function (ev) {
      ev.stopPropagation();
      viewMonth = parseInt($(this).attr("data-dtp-month"), 10);
      calendarMode = "days";
      renderCalendarPane();
    });

    // Seleção de dia no calendário
    $popover.on("click", ".fluig-dtp-day", function (ev) {
      ev.stopPropagation();
      var $btn = $(this);
      if ($btn.hasClass("is-disabled")) return;

      var y = parseInt($btn.attr("data-dtp-year"), 10);
      var m = parseInt($btn.attr("data-dtp-month"), 10);
      var d = parseInt($btn.attr("data-dtp-day"), 10);

      selectedDate = new Date(y, m, d, selectedDate.getHours(), selectedDate.getMinutes(), 0, 0);
      viewYear = y;
      viewMonth = m;
      renderCalendarPane();
      commitValueToInput();

      if (settings.pickTime === false) {
        closePopover();
      }
    });

    // Botões de seta de Hora e Minuto (suporta clique único e segurar pressionado)
    $popover.on("mousedown", "[data-dtp-step]", function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      var stepType = $(this).attr("data-dtp-step");
      applyStep(stepType);
      stopHold();
      holdTimer = setTimeout(function () {
        holdInterval = setInterval(function () {
          applyStep(stepType);
        }, 85);
      }, 380);
    });

    $(document).on("mouseup.fluigDtp", function () {
      stopHold();
    });

    // Scroll do mouse sobre Hora ou Minuto
    $popover.on("wheel", "[data-dtp-wheel]", function (ev) {
      ev.preventDefault();
      var delta = ev.originalEvent && ev.originalEvent.deltaY ? ev.originalEvent.deltaY : 0;
      if (delta === 0) return;
      var target = $(this).attr("data-dtp-wheel");
      if (target === "hour") {
        applyStep(delta < 0 ? "inc-hour" : "dec-hour");
      } else {
        applyStep(delta < 0 ? "inc-min" : "dec-min");
      }
    });

    // Seleção rápida nas grades de Hora e Minuto
    $popover.on("click", "[data-dtp-set-hour]", function (ev) {
      ev.stopPropagation();
      selectedDate.setHours(parseInt($(this).attr("data-dtp-set-hour"), 10));
      timeMode = "spinner";
      renderTimePane();
      commitValueToInput();
    });

    $popover.on("click", "[data-dtp-set-min]", function (ev) {
      ev.stopPropagation();
      selectedDate.setMinutes(parseInt($(this).attr("data-dtp-set-min"), 10));
      timeMode = "spinner";
      renderTimePane();
      commitValueToInput();
    });

    // Fecha ao clicar fora do campo e do popover
    $(document).on("mousedown.fluigDtpOutside", function (ev) {
      if (!$popover.hasClass("is-open")) return;
      if ($(ev.target).closest($anchor).length === 0) {
        closePopover();
      }
    });

    var api = {
      show: openPopover,
      hide: closePopover,
      getDate: function () {
        return new Date(selectedDate.getTime());
      },
      setDate: function (d) {
        var next = d instanceof Date ? d : parseBrDateTime(d) || new Date(d);
        if (!isNaN(next.getTime())) {
          selectedDate = next;
          viewYear = next.getFullYear();
          viewMonth = next.getMonth();
          commitValueToInput();
          renderAll();
        }
      },
      formatDate: function (d) {
        return formatBrDateTime(d || selectedDate, settings.pickDate, settings.pickTime);
      }
    };

    $el.data("fluigStandaloneCalendar", api);
    return api;
  };

  // 6c. FLUIGC.datatable resiliente (caso o bundle CDN tente buscar template /style-guide/ inexistente)
  function createFallbackDatatable(selector, config, callback) {
    var $target = $(selector);
    var rows = $.isArray(config.dataRequest) ? $.extend(true, [], config.dataRequest) : [];
    var selectedIdx = [];
    var listeners = {};
    var editingIndex = null;

    var actionTplHtml = "";
    if (config.actions && config.actions.enabled && config.actions.template) {
      actionTplHtml = $(config.actions.template).html() || "";
    }

    var $panel = $('<div class="panel panel-default"></div>');
    if (actionTplHtml) {
      $panel.append(actionTplHtml);
    }
    var $tableWrap = $('<div class="table-responsive"></div>');
    var $table = $('<table class="table table-hover table-striped" style="margin-bottom:0;"><thead><tr></tr></thead><tbody></tbody></table>');

    (config.header || []).forEach(function (h) {
      $table.find("thead tr").append("<th>" + (h.title || "") + "</th>");
    });

    $tableWrap.append($table);
    $panel.append($tableWrap);
    $target.empty().append($panel);

    function renderRows() {
      var $tbody = $table.find("tbody");
      $tbody.empty();
      rows.forEach(function (row, idx) {
        if (editingIndex === idx && row.__editTemplate) {
          var editTpl = $(row.__editTemplate).html() || "";
          var rendered = window.Mustache
            ? window.Mustache.render(editTpl, $.extend({ classSelected: "active fs-row-selected" }, row))
            : editTpl;
          var $editTr = $(rendered);
          $editTr.attr("data-row-idx", idx);
          $tbody.append($editTr);
          return;
        }

        var isSel = selectedIdx.indexOf(idx) !== -1;
        var $tr = $('<tr data-row-idx="' + idx + '" class="' + (isSel ? "active info fs-row-selected" : "") + '"></tr>');
        (config.renderContent || []).forEach(function (colKey) {
          $tr.append("<td>" + (row[colKey] !== undefined ? row[colKey] : "") + "</td>");
        });
        $tr.on("click", function (ev) {
          if ($(ev.target).is("input, button, select, textarea, a")) return;
          selectedIdx = [idx];
          $tbody.find("tr").removeClass("active info fs-row-selected");
          $tr.addClass("active info fs-row-selected");
        });
        $tbody.append($tr);
      });
    }

    renderRows();

    var tableApi = {
      getData: function () {
        return rows;
      },
      reload: function (newData) {
        if ($.isArray(newData)) {
          rows = $.extend(true, [], newData);
        }
        selectedIdx = [];
        editingIndex = null;
        renderRows();
      },
      addRow: function (index, rowObj) {
        var pos = typeof index === "number" ? index : 0;
        rows.splice(pos, 0, rowObj);
        selectedIdx = [pos];
        editingIndex = null;
        renderRows();
      },
      removeRow: function (index) {
        if (typeof index === "number" && index >= 0 && index < rows.length) {
          rows.splice(index, 1);
        }
        selectedIdx = [];
        editingIndex = null;
        renderRows();
      },
      selectedRows: function () {
        return selectedIdx.slice();
      },
      getRow: function (index) {
        return rows[index];
      },
      updateRow: function (index, rowObj, templateSelector) {
        if (index === undefined || index < 0 || index >= rows.length) return;
        if (templateSelector) {
          editingIndex = index;
          rows[index] = $.extend({}, rowObj, { __editTemplate: templateSelector });
        } else {
          editingIndex = null;
          rows[index] = $.extend({}, rowObj);
          delete rows[index].__editTemplate;
        }
        selectedIdx = [index];
        renderRows();
      },
      showColumn: function () {},
      hideColumn: function () {},
      on: function (eventName, fn) {
        listeners[eventName] = listeners[eventName] || [];
        listeners[eventName].push(fn);
        if (eventName === "fluig.datatable.loadcomplete" && typeof fn === "function") {
          setTimeout(fn, 0);
        }
      }
    };

    if (typeof callback === "function") {
      setTimeout(function () { callback(null, rows); }, 0);
    }
    return tableApi;
  }

  var origDatatable = window.FLUIGC.datatable;
  window.FLUIGC.datatable = function (selector, config, callback) {
    if (typeof origDatatable === "function") {
      try {
        var nativeInstance = origDatatable.call(window.FLUIGC, selector, config, callback);
        if (nativeInstance && $(selector).find("table").length > 0) {
          return nativeInstance;
        }
      } catch (e) {
        console.warn("[Fluig Mock] Usando Datatable standalone fallback:", e);
      }
    }
    return createFallbackDatatable(selector, config, callback);
  };

  // 7. Motor SuperWidget (instancia o widget e registra bindings locais e globais)
  window.SuperWidget = {
    extend: function (definition) {
      var widgetProto = $.extend(
        {
          instanceId: "1",
          init: function () {},
          bindings: { local: {}, global: {} },
          instance: function () {
            return this;
          }
        },
        definition
      );

      $(document).ready(function () {
        var $root = $("#MyWidget_" + widgetProto.instanceId);
        if ($root.length === 0) {
          $root = $(".super-widget").first();
        }
        widgetProto.DOM = $root;

        if (widgetProto.bindings && widgetProto.bindings.local) {
          Object.keys(widgetProto.bindings.local).forEach(function (dataKey) {
            var actions = widgetProto.bindings.local[dataKey] || [];
            actions.forEach(function (actionStr) {
              var sepIdx = actionStr.indexOf("_");
              if (sepIdx === -1) return;
              var eventName = actionStr.substring(0, sepIdx);
              var methodName = actionStr.substring(sepIdx + 1);

              $root.on(eventName, "[data-" + dataKey + "]", function (ev) {
                ev.preventDefault();
                if (typeof widgetProto[methodName] === "function") {
                  widgetProto[methodName].call(widgetProto, this, ev);
                }
              });
            });
          });
        }

        if (widgetProto.bindings && widgetProto.bindings.global) {
          Object.keys(widgetProto.bindings.global).forEach(function (dataKey) {
            var actions = widgetProto.bindings.global[dataKey] || [];
            actions.forEach(function (actionStr) {
              var sepIdx = actionStr.indexOf("_");
              if (sepIdx === -1) return;
              var eventName = actionStr.substring(0, sepIdx);
              var methodName = actionStr.substring(sepIdx + 1);

              $(document).on(eventName, "[data-" + dataKey + "]", function (ev) {
                ev.preventDefault();
                if (typeof widgetProto[methodName] === "function") {
                  widgetProto[methodName].call(widgetProto, this, ev);
                }
              });
            });
          });
        }

        if (typeof widgetProto.init === "function") {
          widgetProto.init();
        }
      });

      return widgetProto;
    }
  };
})(window, jQuery);
