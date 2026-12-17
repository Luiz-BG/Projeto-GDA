# Portal GDA — Gerenciador de Agenda e Fluxos de Aprovação (TOTVS Fluig Standalone)

Demonstração standalone (sem necessidade de servidor TOTVS Fluig ativo) da widget WCM **Portal GDA**, desenvolvida originalmente para unificar o agendamento de arquitetos/executivos (ARQ), qualificação de clientes/prospects e envio automatizado de convites via workflow BPM (`ECMWorkflowEngineService`).

## Como executar

- **Localmente:** basta abrir o arquivo `index.html` diretamente no navegador ou servir a pasta com qualquer servidor estático (ex.: extensão *Live Server* do VS Code ou `npx serve .`).
- **GitHub Pages:** suba o conteúdo desta pasta para um repositório GitHub e ative o **GitHub Pages** apontando para a branch `main` / pasta `/ (root)`.

## O que foi simulado (`resources/js/fluig-mock.js`)

Todas as chamadas exclusivas da plataforma Fluig foram substituídas por dados chumbados e interceptadores client-side para demonstrar o fluxo completo da aplicação:

1. **`DatasetFactory` (`dsFiltroARQ` / `dsFILTROARQ` e `colleague`):**
   - Todas as **16 categorias** possuem subcategorias e arquitetos cadastrados.
   - Em **FLUIG -> BPM e Workflow** e **CRM -> Automação de Força de Vendas**, há múltiplos arquitetos para demonstrar a tabela dinâmica de escolha de executivo.
   - Em **FLUIG -> ECM Legado (Teste Sem Agenda)**, simula o tratamento de indisponibilidade de arquiteto (`ARQ = "-"`).
2. **`DatasetFactory` (`dsFORMPRIN`) + Consulta Externa de CNPJ (`ReceitaWS`):**
   - **CNPJs já cadastrados no dataset:** `53.113.791/0001-22` (TOTVS — com múltiplos contatos e troca automática) e `60.746.948/0001-12` (Alfa Metais), permitindo testar também o botão `+` para inclusão de novo contato.
   - **Novo Prospect:** qualquer outro CNPJ de 14 dígitos (ex.: `12.345.678/0001-90`) aciona a simulação da consulta cadastral externa.
3. **`FLUIGC.datatable` (Área de Convidados):**
   - Inclusão, edição inline e remoção de convidados da reunião.
4. **Integração SOAP (`ECMWorkflowEngineService?wsdl` — `simpleStartProcess`) e `dsEnvioEmailESN`:**
   - Gera número de protocolo simulado, exibe o resumo completo da solicitação, permite inspecionar o envelope XML SOAP gerado e persiste o novo cliente/contato em memória durante a sessão.

## Estrutura do Projeto

```text
├── index.html
├── README.md
└── resources/
    ├── css/
    │   └── Portal_GDA.css
    ├── images/
    │   ├── icon.png
    │   ├── logoFLUIG.png
    │   ├── logo_totvs.png
    │   └── logo_totvs_preto.png
    └── js/
        ├── fluig-mock.js
        ├── Portal_GDA.js
        └── xml/
            └── ECMWorkflowEngineService_simpleStartProcess1.xml
```
