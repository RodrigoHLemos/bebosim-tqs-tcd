# Atividade 3 — Artefato 03: Plano de Teste dos Requisitos Funcionais

| Campo | Informação |
| :--- | :--- |
| **Instituição** | Centro Universitário de Brasília – CEUB (FATECS) |
| **Curso** | Ciências da Computação (CCO) |
| **Disciplina** | Teste e Qualidade de Software |
| **Estudo de Caso** | Grupo 03 — **BeboSim**: Sistema de Produção e Venda de Bebidas |
| **Empresa Cliente** | Cervejaria BeboSim |
| **Empresa Desenvolvedora** | Avalon – Software do Futuro |
| **Integrante** | Rodrigo Hawerroth Lemos (RA: 22301814) |
| **Professor Orientador** | Prof. Leonardo Pol |
| **Artefato** | Artefato 03 (Template 03) — Plano de Teste (IEEE 829 / ISO/IEC/IEEE 29119-3) |
| **Identificador do Plano** | `PT-BEBOSIM-2026-01` |
| **Versão / Data** | 1.0 — 2026 |

---

## 1. Introdução e Objetivo

Este **Plano de Teste** define o escopo, a abordagem, os recursos, a arquitetura física de dados, o ambiente de desenvolvimento e testes, os critérios de qualidade, o cronograma e os riscos para a verificação e validação funcional do sistema **BeboSim – Sistema de Produção e Venda de Bebidas**, desenvolvido pela **Avalon – Software do Futuro** para a **Cervejaria BeboSim**.

O objetivo central é garantir que todos os **14 Requisitos Funcionais (`RF-01` a `RF-14`)**, **12 Regras de Negócio (`RN-01` a `RN-12`)** e **13 Casos de Uso (`ECU-01` a `ECU-13`)** especificados sejam rigorosamente testados antes da liberação em produção, reduzindo o risco de falhas críticas em faturamento, controle de estoque, regras fiscais (CNPJ exclusivo para clientes PJ) e rastreabilidade histórica de equipes e gerência.

---

## 2. Documentos de Referência

* **Enunciado do Estudo de Caso:** `orientacoes.txt` — Grupo 03: BeboSim.
* **[Artefato 01 — Requisitos Funcionais, Não Funcionais e Regras de Negócio](./01_artefato01_requisitos.md)** (`NE-01` a `NE-14`, `RF-01` a `RF-14`, `RN-01` a `RN-12`, `RNF-01` a `RNF-08`).
* **[Artefato 02 — Especificação de Casos de Uso (ECU) e Diagramas](./02_artefato02_casos_de_uso.md)** (`ECU-01` a `ECU-13`).
* Normas de referência: **IEEE Std 829-2008**, **ISO/IEC/IEEE 29119** (Engenharia de Teste de Software) e **ISO/IEC 25010** (Qualidade de Produto de Software).

---

## 3. Escopo de Testes

### 3.1 Funcionalidades / Requisitos a Serem Testados (Dentro do Escopo)

| Módulo | RF(s) | ECU(s) | Foco Principal da Verificação | Prioridade de Teste |
| :--- | :--- | :--- | :--- | :--- |
| **Segurança e Acesso** | RF-13 | ECU-01 | Login válido/inválido, bloqueio após 5 falhas, restrição RBAC por perfil. | Alta |
| **Catálogo e Produção** | RF-01, RF-02, RF-03 | ECU-02, ECU-03, ECU-04 | Cadastro de produtos líquidos (preço único nacional, comissão, estoque, fórmula), fábricas (CNPJ válido/único) e vínculo N:M Produto × Fábrica. | Alta |
| **Embalagens** | RF-04, RF-05 | ECU-05 | Cadastro de embalagens (material, custo, volume, unidade) e vínculo N:M Produto × Embalagem sem duplicidade. | Média |
| **Comercial e Equipes** | RF-06, RF-07, RF-08, RF-09 | ECU-06, ECU-07, ECU-08, ECU-09 | Imutabilidade da região por equipe (`RN-05`), múltiplas equipes por região, cadastro de funcionários com múltiplos telefones, histórico de gerência (`RN-07`) e histórico de transferência de equipe (`RN-08`). | Crítica |
| **Clientes PJ** | RF-10 | ECU-10 | Exclusividade de Pessoa Jurídica (`RN-09`), validação/unicidade de CNPJ (`RN-02`), rejeição de Pessoa Física/CPF. | Crítica |
| **Pedidos de Venda** | RF-11 | ECU-11 | Emissão de pedidos multiproduto, validação e baixa atômica de estoque (`RN-10`), aplicação automática de preço promocional de campanha vigente (`RN-11`), cálculo de total e comissão. | Crítica |
| **Campanhas Publicitárias** | RF-12 | ECU-12 | Vigência (`data_fim >= data_inicio`), garoto(a)-propaganda, preço promocional `< preço normal` (`RN-11`) e integração com pedidos. | Crítica |
| **Relatórios Gerenciais** | RF-14 | ECU-13 | Consolidação de vendas/comissões, estoque, produção por fábrica, históricos, exportação CSV/PDF e validação de filtros/acesso. | Média |

### 3.2 Itens Fora de Escopo (Não Testados neste Ciclo)

* Integração com sistemas fiscais externos (SEFAZ / emissão de NF-e) — não contemplada no enunciado do estudo de caso.
* Testes de intrusão (*pentest*) em infraestrutura de rede corporativa ou auditoria física do data center.
* Testes de estresse extremo acima de 500 usuários simultâneos (o escopo de desempenho cobre até 100 usuários conforme `RNF-01`).
* Aplicativo móvel nativo (Android/iOS), pois a solução é baseada em aplicação web responsiva.

---

## 4. Estratégia e Abordagem de Testes

### 4.1 Níveis de Teste

1. **Teste Unitário (Caixa-Branca — responsabilidade do desenvolvimento):** Validação isolada de funções de domínio (algoritmo de validação de CPF/CNPJ, cálculo de comissão, resolução de preço promocional vigente, verificação de sobreposição de datas). Meta: `>= 80%` de cobertura (`RNF-08`).
2. **Teste de Integração:** Verificação da comunicação entre camadas (Frontend ↔ API REST ↔ SGBD PostgreSQL), integridade referencial, constraints N:M e transações ACID (baixa concorrente de estoque e encerramento/abertura de históricos).
3. **Teste de Sistema (Caixa-Preta — foco principal dos Artefatos 04, 05 e 06):** Validação ponta a ponta dos requisitos funcionais derivados dos 13 Casos de Uso (`ECU-01` a `ECU-13`) no ambiente de homologação.
4. **Teste de Aceitação (UAT):** Validação conjunta com representantes da Cervejaria BeboSim (Gerente Geral, Vendedores, Produção e Marketing) usando cenários reais de negócio (ex.: Fábricas Bahia e ES, equipes do ES/MG, campanhas promocionais).

### 4.2 Tipos de Teste Aplicados

* **Testes Funcionais (Caixa-Preta):** Verificação dos fluxos principal, alternativos e de exceção dos ECUs.
* **Testes de Regressão:** Reexecução da suíte crítica (fumaça + casos afetados) após cada correção de defeito no Ciclo 2.
* **Testes de Segurança Funcional (RBAC):** Verificação de autenticação, bloqueio por força bruta e tentativa de acesso direto a endpoints/telas de outros perfis.
* **Testes de Integridade de Dados e Concorrência:** Validação de transações em pedidos simultâneos para o mesmo produto e preservação de registros históricos (`RN-07`, `RN-08`, `RN-12`).
* **Testes de Usabilidade e Compatibilidade:** Validação de máscaras, mensagens orientativas em PT-BR e renderização em Chrome, Firefox e Edge.

### 4.3 Técnicas de Projeto de Casos de Teste

* **Derivação Baseada em Casos de Uso (Use Case Testing):** Mapeamento direto dos caminhos `FP`, `FA` e `FE` dos `ECU-01` a `ECU-13`.
* **Partição de Equivalência (PE):** Divisão de domínios de entrada em classes válidas e inválidas (ex.: CNPJ válido vs. CNPJ com dígito inválido vs. CPF 11 dígitos; preço promocional `< normal` vs. `>= normal`).
* **Análise de Valor Limite (AVL):** Exploração de fronteiras críticas (ex.: comissão `0%`, `100%`, `-0,01%`, `100,01%`; estoque `0`, `1`, quantidade igual ao estoque exato e `estoque + 1`; `data_fim == data_inicio` e `data_fim < data_inicio`; 5ª tentativa falha de login).
* **Tabela de Decisão:** Combinação de regras de precificação em pedidos (produto com campanha ativa vs. expirada vs. futura vs. múltiplas campanhas simultâneas).

---

## 5. Arquitetura Física de Dados e Ambiente Físico de Desenvolvimento/Testes

Em atendimento às diretrizes da disciplina, esta seção especifica a **arquitetura física de dados** do sistema BeboSim e o **ambiente físico/lógico de desenvolvimento e testes**.

### 5.1 Arquitetura Física de Dados (Modelo Relacional — SGBD PostgreSQL 16)

```mermaid
erDiagram
    USUARIO {
        bigint id_usuario PK
        varchar email UK
        varchar senha_hash
        varchar perfil
        boolean ativo
        int tentativas_falhas
        timestamp bloqueado_ate
    }

    PRODUTO {
        bigint id_produto PK
        varchar nome UK
        int quantidade_estoque
        numeric preco_normal_atual
        numeric percentual_comissao
        text formula_producao
        boolean ativo
    }

    UNIDADE_PRODUCAO {
        bigint id_unidade PK
        varchar nome
        varchar endereco
        char cnpj UK
        numeric area_construida
        varchar telefone
        boolean ativo
    }

    PRODUTO_UNIDADE {
        bigint id_produto PK, FK
        bigint id_unidade PK, FK
        timestamp data_vinculo
    }

    EMBALAGEM {
        bigint id_embalagem PK
        varchar nome
        varchar tipo_material
        numeric custo_unitario
        numeric volume
        varchar unidade_volume
        boolean ativo
    }

    PRODUTO_EMBALAGEM {
        bigint id_produto PK, FK
        bigint id_embalagem PK, FK
    }

    REGIAO {
        bigint id_regiao PK
        varchar nome UK
        varchar uf_referencia
    }

    EQUIPE_VENDA {
        bigint id_equipe PK
        varchar nome UK
        bigint id_regiao FK "IMUTAVEL apos INSERT (RN-05)"
        boolean ativo
    }

    FUNCIONARIO {
        bigint id_funcionario PK
        varchar nome
        date data_admissao
        varchar ctps UK
        char cpf UK
        varchar endereco_residencial
        varchar email UK
        varchar cargo "VENDEDOR | GERENTE"
        boolean ativo
    }

    TELEFONE_FUNCIONARIO {
        bigint id_telefone PK
        bigint id_funcionario FK
        varchar numero
        varchar tipo
    }

    HISTORICO_GERENCIA {
        bigint id_hist_gerencia PK
        bigint id_equipe FK
        bigint id_funcionario FK
        date data_inicio
        date data_fim "NULL enquanto ativo"
    }

    HISTORICO_EQUIPE_FUNCIONARIO {
        bigint id_hist_equipe PK
        bigint id_funcionario FK
        bigint id_equipe FK
        date data_inicio
        date data_fim "NULL enquanto ativo"
    }

    CLIENTE_PJ {
        bigint id_cliente PK
        varchar razao_social
        char cnpj UK "14 digitos validos (RN-09)"
        varchar endereco
        varchar telefone
        varchar pessoa_contato
        boolean ativo
    }

    PEDIDO_VENDA {
        bigint id_pedido PK
        varchar numero_pedido UK
        date data_emissao
        bigint id_vendedor FK
        bigint id_cliente FK
        numeric valor_total
        numeric valor_comissao_total
    }

    ITEM_PEDIDO {
        bigint id_item PK
        bigint id_pedido FK
        bigint id_produto FK
        int quantidade_vendida
        numeric preco_unitario_aplicado
        bigint id_campanha_aplicada FK
    }

    CAMPANHA_PUBLICITARIA {
        bigint id_campanha PK
        varchar nome
        date data_inicio
        date data_fim
        varchar garoto_propaganda
        boolean ativa
    }

    CAMPANHA_PRODUTO {
        bigint id_campanha PK, FK
        bigint id_produto PK, FK
        numeric preco_promocional
    }

    PRODUTO ||--o{ PRODUTO_UNIDADE : "produzido_em"
    UNIDADE_PRODUCAO ||--o{ PRODUTO_UNIDADE : "fabrica"
    PRODUTO ||--o{ PRODUTO_EMBALAGEM : "envasado_em"
    EMBALAGEM ||--o{ PRODUTO_EMBALAGEM : "acondiciona"
    REGIAO ||--o{ EQUIPE_VENDA : "atendida_por"
    FUNCIONARIO ||--|{ TELEFONE_FUNCIONARIO : "possui"
    EQUIPE_VENDA ||--o{ HISTORICO_GERENCIA : "gerenciada_em"
    FUNCIONARIO ||--o{ HISTORICO_GERENCIA : "gerencia"
    FUNCIONARIO ||--o{ HISTORICO_EQUIPE_FUNCIONARIO : "alocado_em"
    EQUIPE_VENDA ||--o{ HISTORICO_EQUIPE_FUNCIONARIO : "composta_por"
    FUNCIONARIO ||--o{ PEDIDO_VENDA : "emite"
    CLIENTE_PJ ||--o{ PEDIDO_VENDA : "realiza"
    PEDIDO_VENDA ||--|{ ITEM_PEDIDO : "contem"
    PRODUTO ||--o{ ITEM_PEDIDO : "vendido_em"
    CAMPANHA_PUBLICITARIA ||--o{ CAMPANHA_PRODUTO : "promove"
    PRODUTO ||--o{ CAMPANHA_PRODUTO : "participa_de"
    CAMPANHA_PUBLICITARIA ||--o{ ITEM_PEDIDO : "desconto_aplicado"
```

#### Restrições Físicas de Integridade no Banco de Dados (DDL)
* `CHECK (preco_normal_atual > 0 AND percentual_comissao BETWEEN 0 AND 100 AND quantidade_estoque >= 0)` em `PRODUTO` (`RN-01`).
* `CHECK (custo_unitario > 0 AND volume > 0)` em `EMBALAGEM` (`RN-04`).
* Trigger `BEFORE UPDATE ON EQUIPE_VENDA` bloqueando alteração de `id_regiao` (`RN-05`).
* Índice parcial único `CREATE UNIQUE INDEX uq_gerente_ativo_equipe ON HISTORICO_GERENCIA (id_equipe) WHERE data_fim IS NULL` (`RN-07`).
* Índice parcial único `CREATE UNIQUE INDEX uq_equipe_ativa_func ON HISTORICO_EQUIPE_FUNCIONARIO (id_funcionario) WHERE data_fim IS NULL` (`RN-08`).
* `CHECK (data_fim IS NULL OR data_fim >= data_inicio)` nas tabelas de histórico e `CHECK (data_fim >= data_inicio)` em `CAMPANHA_PUBLICITARIA` (`RN-07`, `RN-08`, `RN-11`).
* `UNIQUE (id_pedido, id_produto)` em `ITEM_PEDIDO` e `CHECK (quantidade_vendida > 0)` (`RN-10`).

### 5.2 Arquitetura Física do Ambiente de Desenvolvimento e Testes

```mermaid
flowchart LR
    DEV["Estação de Desenvolvimento / QA\n(VS Code, Git, Cypress, Postman, JMeter)"]
    CI["Servidor CI/CD\n(GitHub Actions + Docker Registry)"]

    subgraph ENV_HOM["Ambiente de Homologação / Testes (Isolado)"]
        WEB["Servidor Web / Frontend SPA\n(Nginx + React/TypeScript — HTTPS)"]
        API["Servidor de Aplicação / API\n(Node.js/Java Spring — REST/JSON)"]
        DB[("Servidor de Banco de Dados\nPostgreSQL 16 — Schema bebosim_hom")]
    end

    DEV -->|"Push / PR"| CI
    CI -->|"Build & Deploy Automatizado"| WEB
    CI -->|"Build & Deploy + Seed Massa de Dados"| API
    DEV -->|"Execução Manual & Automatizada"| WEB
    DEV -->|"Testes API / Carga"| API
    WEB -->|"HTTPS / REST"| API
    API -->|"TCP 5432 / Pool ACID"| DB
```

| Componente | Ambiente de Desenvolvimento (DEV) | Ambiente de Testes / Homologação (HOM) |
| :--- | :--- | :--- |
| **Sistema Operacional** | Linux Ubuntu 24.04 LTS (local/Docker) | Linux Ubuntu Server 24.04 LTS (Containerizado) |
| **Hardware Mínimo** | 4 vCPUs, 8 GB RAM, 50 GB SSD | 4 vCPUs, 16 GB RAM, 100 GB SSD (dedicado) |
| **Frontend** | React 18 + TypeScript + Vite | Nginx 1.26 servindo build otimizado (TLS 1.3) |
| **Backend / API** | Java 21 (Spring Boot 3) ou Node.js 20 (NestJS) | Instância containerizada com logs estruturados |
| **SGBD** | PostgreSQL 16 (instância local) | PostgreSQL 16 (banco isolado com snapshot pré-ciclo) |
| **Navegadores Alvo** | Google Chrome (última versão) | Chrome, Firefox e Edge (duas últimas versões) |
| **Massa de Dados** | Dados sintéticos mínimos | Script `seed_bebosim_hom.sql` versionado e restaurável antes de cada ciclo |

---

## 6. Critérios de Entrada, Suspensão, Retomada e Saída

### 6.1 Critérios de Entrada (Início da Execução)
* Artefatos 01 (Requisitos) e 02 (ECU) revisados e aprovados.
* Build do sistema implantado no ambiente de Homologação (`HOM`) sem erros de compilação.
* Testes unitários da equipe de desenvolvimento aprovados com cobertura `>= 80%`.
* Script de carga inicial da massa de dados (`seed_bebosim_hom.sql`) executado com sucesso.
* Teste de fumaça (*Smoke Test* — login, acesso ao menu principal e consulta básica) 100% aprovado.

### 6.2 Critérios de Suspensão e Retomada
* **Suspensão:** O ciclo de testes será imediatamente suspenso caso: (a) o ambiente de homologação fique indisponível por mais de 2 horas; (b) ocorra defeito bloqueador (*Blocker*) na autenticação ou na persistência básica de banco que impeça a execução de `>= 30%` dos casos planejados; ou (c) haja falha grave no deploy com perda da massa de dados.
* **Retomada:** Os testes serão retomados após a equipe de desenvolvimento (Avalon) corrigir a causa raiz, gerar nova *release candidate* com *release notes* e aprovar novamente o *Smoke Test*.

### 6.3 Critérios de Saída (Aprovação para Liberação)
* **100%** dos Casos de Teste planejados executados.
* **0 (zero)** defeitos abertos de severidade **Crítica (Bloqueador)** ou **Alta**.
* No máximo **2** defeitos abertos de severidade **Média/Baixa** com plano de contorno documentado e aceite formal do Gerente Geral da Cervejaria BeboSim.
* Taxa global de aprovação de casos de teste `>= 95%` no ciclo final (após retestes e regressão).
* Todos os requisitos funcionais (`RF-01` a `RF-14`) cobertos na Matriz de Rastreabilidade.

---

## 7. Classificação e Ciclo de Vida dos Defeitos

### 7.1 Matriz de Severidade

| Severidade | Definição | Exemplo no Contexto BeboSim | SLA de Correção |
| :--- | :--- | :--- | :--- |
| **S1 — Crítica (Bloqueador)** | Impede operação principal, gera corrupção financeira/fiscal ou quebra de integridade ACID. | Permitir estoque negativo na venda, cadastrar cliente Pessoa Física (violando `RN-09`), ou aplicar preço errado em campanha. | Até 24h |
| **S2 — Alta** | Viola regra de negócio relevante sem alternativa operacional segura. | Permitir alterar a região de uma equipe já criada (`RN-05`) ou sobrepor dois gerentes ativos (`RN-07`). | Até 48h |
| **S3 — Média** | Funcionalidade opera com restrição contornável ou validação incompleta não destrutiva. | Mensagem de erro genérica sem indicar o campo inválido ou filtro de relatório ignorando ordenação. | Até 5 dias |
| **S4 — Baixa (Cosmética)** | Ajuste visual, ortográfico ou de ergonomia sem impacto funcional. | Desalinhamento de coluna em relatório PDF ou máscara visual incompleta no campo telefone. | Próxima sprint |

### 7.2 Fluxo de Vida de um Defeito

```mermaid
stateDiagram-v2
    [*] --> Novo: Falha detectada no CT
    Novo --> EmAnalise: Triagem QA/Dev
    EmAnalise --> Rejeitado: Nao e defeito / Duplicado
    EmAnalise --> Aberto: Defeito confirmado
    Aberto --> EmCorrecao: Atribuido ao Dev
    EmCorrecao --> Resolvido: Correcao implantada em HOM
    Resolvido --> EmReteste: QA executa reteste + regressao
    EmReteste --> Reaberto: Falha persiste
    Reaberto --> EmCorrecao: Retorna ao Dev
    EmReteste --> Fechado: Aprovado no reteste
    Rejeitado --> [*]
    Fechado --> [*]
```

---

## 8. Ferramentas de Apoio a Testes e Qualidade

| Categoria | Ferramenta | Finalidade no Projeto BeboSim |
| :--- | :--- | :--- |
| **Gestão de Testes e Defeitos** | Jira / TestLink / GitHub Issues | Controle de cenários, casos de teste, rastreabilidade e ciclo de vida de defeitos. |
| **Testes Automatizados E2E** | Cypress / Playwright | Automação dos fluxos críticos de regressão na interface web (`ECU-01`, `ECU-10`, `ECU-11`, `ECU-12`). |
| **Testes de API / Integração** | Postman / Newman | Validação de endpoints REST, códigos HTTP (`200`, `201`, `400`, `403`, `422`), contratos JSON e regras RBAC. |
| **Testes de Desempenho e Concorrência** | Apache JMeter / k6 | Validação de `RNF-01` (até 100 usuários simultâneos) e `RNF-03` (concorrência de baixa de estoque). |
| **Análise Estática e Cobertura** | SonarQube + JUnit/Jest | Verificação de qualidade de código, vulnerabilidades e meta de `>= 80%` de cobertura unitária (`RNF-08`). |
| **Modelagem e Banco de Dados** | DBeaver / PostgreSQL + Mermaid | Inspeção de integridade referencial, constraints físicas e documentação de diagramas. |

---

## 9. Entregáveis de Teste

| Código | Artefato | Arquivo |
| :--- | :--- | :--- |
| Artefato 01 | Especificação de Necessidades, RF, RNF e RN | [01_artefato01_requisitos.md](./01_artefato01_requisitos.md) |
| Artefato 02 | Especificação de Casos de Uso (ECU) e Diagramas UML | [02_artefato02_casos_de_uso.md](./02_artefato02_casos_de_uso.md) |
| Artefato 03 | Plano de Teste dos Requisitos Funcionais (este documento) | [03_artefato03_plano_de_teste.md](./03_artefato03_plano_de_teste.md) |
| Artefato 04 | Especificação dos Cenários de Teste Funcional | [04_artefato04_cenarios_de_teste.md](./04_artefato04_cenarios_de_teste.md) |
| Artefato 05 | Especificação dos Roteiros de Teste Funcional | [05_artefato05_roteiro_de_teste.md](./05_artefato05_roteiro_de_teste.md) |
| Artefato 06 | Especificação de Casos de Teste derivados de ECU | [06_artefato06_casos_de_teste.md](./06_artefato06_casos_de_teste.md) |
| Relatório Final | Documento Consolidado do TCD (Relatório, Métricas e Análise) | [00_TCD_BeboSim_Documento_Principal.md](./00_TCD_BeboSim_Documento_Principal.md) |

---

## 10. Papéis, Responsabilidades e Cronograma

### 10.1 Papéis e Responsabilidades

| Papel | Responsável | Atribuições |
| :--- | :--- | :--- |
| **Analista de Qualidade / Engenheiro de Testes (Líder do Grupo 03)** | Rodrigo Hawerroth Lemos | Levantamento de requisitos, modelagem de ECU, elaboração do Plano de Teste, especificação de cenários, roteiros e casos de teste, execução, registro de defeitos e relatório final. |
| **Professor Orientador (Revisor Técnico)** | Prof. Leonardo Pol | Orientação metodológica, revisão dos artefatos e avaliação final do TCD. |
| **Equipe de Desenvolvimento (Papel Simulado — Avalon)** | Equipe Avalon | Manutenção do ambiente `HOM`, correção dos defeitos reportados e publicação de novas builds. |
| **Representante do Cliente (Papel Simulado — BeboSim)** | Gerente Geral BeboSim | Validação das regras de negócio e aceite final dos critérios de saída. |

### 10.2 Cronograma de Construção e Execução dos Artefatos

| Etapa / Atividade | Artefato | Período Previsto (Semanas / Carga Horária) | Status |
| :--- | :--- | :--- | :--- |
| 1. Especificar Requisitos Funcionais (RF) e Não Funcionais (RNF) | Artefato 01 | Semana 1 (6h) | Concluído |
| 2. Especificar Casos de Uso (ECU) e Diagramas UML | Artefato 02 | Semana 2 (8h) | Concluído |
| 3. Implementar Plano de Teste dos RF, Arquitetura de Dados e Ambiente | Artefato 03 | Semana 3 (6h) | Concluído |
| 4. Especificar Cenários de Teste Funcional | Artefato 04 | Semana 4 (6h) | Planejado / Em execução |
| 5. Especificar Roteiros de Teste Funcional | Artefato 05 | Semana 5 (8h) | Planejado |
| 6. Especificar Casos de Teste a partir de Casos de Uso (ECU) | Artefato 06 | Semana 6 (10h) | Planejado |
| 7. Execução Simulada (Ciclo 1), Registro de Defeitos, Análise e Relatório TCD | Documento Principal | Semana 7 (8h) | Planejado |

---

## 11. Gestão de Riscos e Contingências

| ID | Risco Identificado | Probabilidade | Impacto | Plano de Mitigação / Contingência |
| :--- | :--- | :--- | :--- | :--- |
| **RSK-01** | Ambiguidade na regra de sobreposição de campanhas promocionais (`RN-11`) | Média | Alto | Formalizar previamente com o cliente a regra do menor preço promocional vigente e criar casos de teste específicos de sobreposição. |
| **RSK-02** | Condição de corrida na baixa de estoque em pedidos simultâneos (`RN-10`) | Média | Crítico | Utilizar bloqueio pessimista (`SELECT ... FOR UPDATE`) no banco e validar com testes concorrentes no JMeter. |
| **RSK-03** | Alteração indevida de região de equipe via requisição direta na API (`RN-05`) | Baixa | Alto | Proteger a imutabilidade tanto na interface (campo read-only) quanto no backend e em trigger de banco; testar via Postman. |
| **RSK-04** | Perda de histórico ao transferir funcionário ou trocar gerente (`RN-07`, `RN-08`) | Média | Alto | Garantir modelagem temporal com tabelas de histórico separadas (`data_inicio`, `data_fim`) e proibir `DELETE`/`UPDATE` destrutivo. |
| **RSK-05** | Massa de dados contaminada entre execuções de teste | Alta | Médio | Versionar o script `seed_bebosim_hom.sql` e restaurar snapshot do banco antes de cada ciclo de testes. |
