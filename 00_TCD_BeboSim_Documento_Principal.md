<div align="center">

**CENTRO UNIVERSITÁRIO DE BRASÍLIA – CEUB**  
**Faculdade de Tecnologia e Ciências Sociais Aplicadas**  
**Curso: Ciências da Computação (CCO)**  
**Disciplina: Teste e Qualidade de Software**

<br>

# TÍTULO DO TRABALHO
## Estudo de Caso BeboSim — Sistema de Produção e Venda de Bebidas: Especificação, Planejamento e Execução de Artefatos de Teste Funcional de Software

<br>

**Grupo 03**

**Nome dos Participantes:**  
Nome do aluno: **Rodrigo Hawerroth Lemos** — RA: 22301814

**Professor Orientador:** Prof. Leonardo Pol

<br>

**Brasília – DF**  
**2026**

</div>

---

## Sumário

1. [Introdução](#1-introdução)
   - [1.1 Contextualização do Sistema](#11-contextualização-do-sistema)
   - [1.2 Importância dos Testes e da Qualidade de Software](#12-importância-dos-testes-e-da-qualidade-de-software)
   - [1.3 Objetivos do Estudo de Caso](#13-objetivos-do-estudo-de-caso)
   - [1.4 Metodologia Adotada](#14-metodologia-adotada)
2. [Fundamentação Teórica](#2-fundamentação-teórica)
   - [2.1 Conceitos Principais de Teste de Software](#21-conceitos-principais-de-teste-de-software)
   - [2.2 Tipos e Níveis de Teste](#22-tipos-e-níveis-de-teste)
   - [2.3 Qualidade de Software: Métricas, Modelos e Processos](#23-qualidade-de-software-métricas-modelos-e-processos)
   - [2.4 Ferramentas e Práticas de Garantia de Qualidade](#24-ferramentas-e-práticas-de-garantia-de-qualidade)
3. [Descrição do Sistema ou Caso de Estudo](#3-descrição-do-sistema-ou-caso-de-estudo)
   - [3.1 Visão Geral do Sistema BeboSim](#31-visão-geral-do-sistema-bebosim)
   - [3.2 Arquitetura Física de Dados, Ambiente e Principais Funcionalidades](#32-arquitetura-física-de-dados-ambiente-e-principais-funcionalidades)
   - [3.3 Tecnologias Utilizadas](#33-tecnologias-utilizadas)
   - [3.4 Requisitos Funcionais, Regras de Negócio e Requisitos Não Funcionais](#34-requisitos-funcionais-regras-de-negócio-e-requisitos-não-funcionais)
4. [Planejamento de Testes](#4-planejamento-de-testes)
   - [4.1 Estratégia de Testes Adotada](#41-estratégia-de-testes-adotada)
   - [4.2 Tipos de Testes Aplicados](#42-tipos-de-testes-aplicados)
   - [4.3 Ferramentas Utilizadas](#43-ferramentas-utilizadas)
   - [4.4 Cronograma e Plano de Execução](#44-cronograma-e-plano-de-execução)
   - [4.5 Critérios de Entrada e Saída dos Testes](#45-critérios-de-entrada-e-saída-dos-testes)
5. [Casos de Teste](#5-casos-de-teste)
   - [5.1 Metodologia de Derivação e Registro de Execução](#51-metodologia-de-derivação-e-registro-de-execução)
   - [5.2 Tabela Consolidada de Casos de Teste (CT-01 a CT-35)](#52-tabela-consolidada-de-casos-de-teste-ct-01-a-ct-35)
6. [Resultados e Análise](#6-resultados-e-análise)
   - [6.1 Sumário dos Resultados dos Testes](#61-sumário-dos-resultados-dos-testes)
   - [6.2 Gráficos e Estatísticas de Falhas Encontradas](#62-gráficos-e-estatísticas-de-falhas-encontradas)
   - [6.3 Avaliação da Qualidade do Software (ISO/IEC 25010)](#63-avaliação-da-qualidade-do-software-isoiec-25010)
   - [6.4 Identificação de Pontos de Melhoria](#64-identificação-de-pontos-de-melhoria)
7. [Conclusão](#7-conclusão)
8. [Referências](#8-referências)
9. [Apêndices](#9-apêndices)
10. [Anexos](#10-anexos)

---

## 1. Introdução

### 1.1 Contextualização do Sistema

A **Cervejaria BeboSim** atua em âmbito nacional na fabricação e comercialização de bebidas líquidas — entre elas cerveja branca, cerveja escura, guaraná normal, guaraná light, água mineral com gás e água mineral sem gás — operando com múltiplas unidades fabris (como Bahia e Espírito Santo), embalagens variadas, equipes regionais de vendas e campanhas publicitárias frequentes.

Para modernizar e centralizar suas operações, o gerente geral da Cervejaria BeboSim contratou a empresa **Avalon – Software do Futuro** para desenvolver o sistema **BeboSim – Sistema de Produção e Venda de Bebidas**. O sistema concentra regras críticas de negócio, incluindo relacionamentos muitos-para-muitos (produtos × fábricas e produtos × embalagens), imutabilidade da região de cada equipe, preservação temporal de históricos de gerência e transferências de funcionários, exclusividade cadastral de clientes Pessoa Jurídica, controle de estoque em pedidos multiproduto e precificação promocional automática durante campanhas publicitárias.

### 1.2 Importância dos Testes e da Qualidade de Software

Em um sistema comercial e industrial de porte nacional como o BeboSim, falhas de software geram impactos financeiros, fiscais e operacionais imediatos:

* **Risco Financeiro e Comercial:** erros na aplicação de preços promocionais ou no cálculo de comissões distorcem a margem de lucro e a remuneração das equipes de vendas.
* **Risco de Estoque e Operação:** ausência de controle transacional em pedidos simultâneos pode causar venda de estoque inexistente (*overselling*), gerando rupturas logísticas.
* **Risco Fiscal e Jurídico:** permitir cadastro de Pessoa Física ou CNPJs inválidos viola a política comercial da cervejaria e compromete a emissão de documentos fiscais.
* **Risco de Governança Histórica:** sobrescrever registros de gerência ou transferência de vendedores inviabiliza auditorias trabalhistas e análises históricas de desempenho regional.

A aplicação disciplinada das práticas de **Teste e Qualidade de Software** ao longo do ciclo de desenvolvimento permite identificar defeitos precocemente, quando o custo de correção é drasticamente menor, garantindo aderência aos requisitos do negócio.

### 1.3 Objetivos do Estudo de Caso

* **Objetivo Geral:** Exercitar de maneira prática e sistematizada o ciclo completo de engenharia de testes funcionais derivados de requisitos e casos de uso UML para o sistema **BeboSim**, produzindo todos os artefatos formais de teste e analisando a qualidade do produto segundo normas internacionais.
* **Objetivos Específicos:**
  1. Levantar e formalizar as Necessidades de Negócio (`NE`), Requisitos Funcionais (`RF`), Regras de Negócio (`RN`) e Requisitos Não Funcionais (`RNF`) do estudo de caso ([Artefato 01](./01_artefato01_requisitos.md)).
  2. Modelar os Diagramas de Casos de Uso (UML) e especificar detalhadamente todos os Casos de Uso (`ECU-01` a `ECU-13`) ([Artefato 02](./02_artefato02_casos_de_uso.md)).
  3. Elaborar o Plano de Teste dos Requisitos Funcionais, incluindo a arquitetura física de dados e o ambiente físico de desenvolvimento e homologação ([Artefato 03](./03_artefato03_plano_de_teste.md)).
  4. Especificar os Cenários de Teste Funcional (`CEN-01` a `CEN-30`) e os Roteiros passo a passo (`ROT-01` a `ROT-13`) ([Artefato 04](./04_artefato04_cenarios_de_teste.md) e [Artefato 05](./05_artefato05_roteiro_de_teste.md)).
  5. Derivar, documentar e simular a execução dos 35 Casos de Teste (`CT-01` a `CT-35`) a partir dos ECUs, analisando estatísticas de defeitos e métricas de qualidade ([Artefato 06](./06_artefato06_casos_de_teste.md)).

### 1.4 Metodologia Adotada

A condução do trabalho seguiu uma abordagem orientada a artefatos e rastreabilidade ponta a ponta (`Enunciado → NE → RF/RN → ECU → Plano de Teste → CEN → ROT → CT → Defeitos`), alinhada às normas **ISO/IEC/IEEE 29119**, **IEEE 829**, **ISO/IEC 25010** e ao corpo de conhecimento **ISTQB CTFL**. Os testes funcionais foram projetados sob a técnica de **caixa-preta derivada de Casos de Uso**, complementada por **Partição de Equivalência (PE)**, **Análise de Valor Limite (AVL)**, **Tabela de Decisão** e verificação de concorrência transacional.

---

## 2. Fundamentação Teórica

### 2.1 Conceitos Principais de Teste de Software

Segundo Myers, Sandler e Badgett (2011), testar software é o processo de executar um programa com a intenção explícita de encontrar defeitos. A literatura de Engenharia de Software (Pressman & Maxim, 2021; Delamaro, Maldonado & Jino, 2016) estabelece distinções fundamentais:

* **Engano (*Error*):** ação humana equivocada (por exemplo, interpretar incorretamente o operador `<` como `<=` na regra de preço promocional).
* **Defeito (*Defect / Fault / Bug*):** manifestação do engano no código-fonte, especificação ou esquema de banco de dados.
* **Falha (*Failure*):** desvio observável entre o comportamento obtido na execução e o comportamento esperado especificado.
* **Verificação vs. Validação:** *Verificação* assegura que o produto está sendo construído corretamente segundo as especificações técnicas ("construir o produto certo da forma certa"); *Validação* assegura que o software atende às reais necessidades da Cervejaria BeboSim ("construir o produto certo").

Adicionalmente, o trabalho respeita os **Sete Princípios de Teste do ISTQB (2023)**: (1) testes demonstram a presença de defeitos, não sua ausência; (2) testes exaustivos são impossíveis; (3) testes antecipados economizam tempo e dinheiro; (4) defeitos tendem a se agrupar em módulos críticos; (5) paradoxo do pesticida exige revisão contínua dos casos; (6) testes dependem do contexto do negócio; e (7) ausência de erros não implica utilidade se o sistema não atender aos requisitos.

### 2.2 Tipos e Níveis de Teste

* **Níveis de Teste:**
  * **Teste Unitário:** avalia unidades isoladas de código (ex.: função validadora de CNPJ Módulo 11 e algoritmo de cálculo de comissão).
  * **Teste de Integração:** valida a interação entre componentes (API REST, regras de serviço e restrições físicas do PostgreSQL).
  * **Teste de Sistema:** verifica o sistema integrado ponta a ponta frente aos requisitos funcionais (`RF-01` a `RF-14`) e não funcionais (`RNF-01` a `RNF-08`).
  * **Teste de Aceitação (UAT):** valida a prontidão operacional junto ao cliente (Gerente Geral e equipes da BeboSim).
* **Tipos e Técnicas de Teste:**
  * **Teste Funcional (Caixa-Preta):** foca nas entradas e saídas esperadas sem depender da estrutura interna do código, usando *Use Case Testing*, Partição de Equivalência, Valor Limite e Tabela de Decisão.
  * **Teste Estrutural (Caixa-Branca):** avalia cobertura de comandos, ramos e condições (meta `>= 80%` no `RNF-08`).
  * **Teste Não Funcional:** abrange desempenho (`RNF-01`), segurança/RBAC (`RNF-02`), integridade transacional sob concorrência (`RNF-03`) e usabilidade (`RNF-05`).
  * **Teste de Confirmação (Reteste) e Regressão:** o reteste verifica a correção pontual de um defeito reportado, enquanto a regressão garante que a correção não introduziu efeitos colaterais em funcionalidades previamente aprovadas.

### 2.3 Qualidade de Software: Métricas, Modelos e Processos

A norma **ISO/IEC 25010** define o modelo de qualidade de produto de software em oito características principais: *Adequação Funcional*, *Eficiência de Desempenho*, *Compatibilidade*, *Usabilidade*, *Confiabilidade*, *Segurança*, *Manutenibilidade* e *Portabilidade*.

Para avaliar objetivamente a qualidade do sistema BeboSim, utilizam-se métricas quantitativas de teste:
* **Cobertura de Requisitos:** percentual de `RF` e `RN` cobertos por casos de teste (meta: `100%`).
* **Taxa de Aprovação (*Pass Rate*):** `(CTs Aprovados / CTs Executados) × 100`.
* **Densidade e Distribuição de Defeitos:** contagem de defeitos agrupados por módulo e severidade (`S1` Crítica a `S4` Baixa).
* **Taxa de Remoção de Defeitos (DRE):** percentual de defeitos detectados e corrigidos em homologação antes da entrada em produção.

No âmbito de processos, adota-se o conjunto de artefatos padronizados pela **IEEE 829 / ISO/IEC/IEEE 29119-3** (Plano de Teste, Especificação de Projeto/Cenários, Procedimentos/Roteiros, Casos de Teste, Relatórios de Incidentes e Sumário de Execução).

### 2.4 Ferramentas e Práticas de Garantia de Qualidade

As práticas modernas de Garantia da Qualidade (QA) integram automação e governança contínua: gestão de casos e defeitos (Jira/TestLink), testes de API (Postman/Newman), testes ponta a ponta automatizados (Cypress/Playwright), testes de carga e concorrência (Apache JMeter/k6), análise estática de código (SonarQube) e integração contínua (GitHub Actions) com ambientes containerizados em Docker.

---

## 3. Descrição do Sistema ou Caso de Estudo

### 3.1 Visão Geral do Sistema BeboSim

O **BeboSim** é uma aplicação web corporativa concebida pela **Avalon – Software do Futuro** para informatizar integralmente a produção e comercialização da **Cervejaria BeboSim**. O sistema atende a cinco perfis operacionais (**Gerente Geral / Administrador**, **Analista de Produção**, **Analista de Marketing**, **Gerente de Equipe** e **Vendedor**) e abrange todo o escopo descrito nos 13 itens do enunciado:

1. Catálogo de produtos líquidos com preço nacional único, comissão, estoque e fórmula;
2. Cadastro de unidades de produção (fábricas) com CNPJ e área construída;
3. Grade N:M de produção entre produtos e fábricas (ex.: Bahia e Espírito Santo);
4. Cadastro de embalagens (material, custo, volume e unidade) e vínculo N:M com produtos;
5. Regiões e equipes de vendas com vínculo regional único e imutável, permitindo múltiplas equipes por região;
6. Cadastro de funcionários (vendedores e gerentes) com CPF, CTPS e múltiplos telefones;
7. Histórico cronológico de gerência de equipes (`data_inicio`, `data_fim`);
8. Histórico cronológico de alocação e transferência de funcionários entre equipes;
9. Cadastro de clientes exclusivamente Pessoa Jurídica (CNPJ válido obrigatório);
10. Emissão de pedidos de venda multiproduto com validação/baixa de estoque e cálculo de comissão;
11. Gestão de campanhas publicitárias (vigência, garoto/garota-propaganda e preços promocionais por produto) integradas à precificação de pedidos;
12. Autenticação RBAC e emissão de relatórios gerenciais consolidados.

### 3.2 Arquitetura Física de Dados, Ambiente e Principais Funcionalidades

A solução adota arquitetura web em três camadas (**Frontend SPA React**, **Backend API REST** e **SGBD Relacional PostgreSQL 16**), implantada em contêineres Docker com isolamento estrito entre os ambientes de Desenvolvimento (`DEV`) e Homologação (`HOM`).

```mermaid
flowchart LR
    U["Usuários BeboSim\n(Navegador Web HTTPS)"] --> WEB["Frontend SPA\n(Nginx + React/TS)"]
    WEB -->|"REST/JSON + JWT"| API["API Backend BeboSim\n(Regras de Negócio e RBAC)"]
    API -->|"Transações ACID"| DB[("PostgreSQL 16\n17 Tabelas Relacionais + Triggers")]
```

O **Modelo Físico Relacional completo** (17 tabelas, chaves primárias/estrangeiras, índices parciais únicos para histórico ativo e trigger de imutabilidade de região) e a topologia detalhada do ambiente físico estão documentados integralmente na **Seção 5 do [Artefato 03 — Plano de Teste](./03_artefato03_plano_de_teste.md)**.

### 3.3 Tecnologias Utilizadas

| Camada / Área | Tecnologia Adotada | Papel na Arquitetura |
| :--- | :--- | :--- |
| **Interface Web (Frontend)** | React 18 + TypeScript + Vite | SPA responsiva em PT-BR com máscaras e validações de formulário |
| **Serviços (Backend API)** | Java 21 (Spring Boot 3) / Node.js 20 | Camada de regras de negócio, autenticação JWT/RBAC e endpoints REST |
| **Persistência (SGBD)** | PostgreSQL 16 | Banco relacional com transações ACID, constraints `CHECK` e triggers |
| **Infraestrutura / CI** | Docker, Nginx 1.26, GitHub Actions | Isolamento de ambientes (`DEV`/`HOM`) e pipelines automatizados |
| **Qualidade e Testes** | Cypress, Postman, Apache JMeter, SonarQube, Jira/TestLink | Automação E2E, testes de API, concorrência, cobertura e gestão de defeitos |

### 3.4 Requisitos Funcionais, Regras de Negócio e Requisitos Não Funcionais

O levantamento integral encontra-se no **[Artefato 01](./01_artefato01_requisitos.md)** e a modelagem comportamental completa (diagramas UML e fluxos `FP`/`FA`/`FE`) no **[Artefato 02](./02_artefato02_casos_de_uso.md)**. A tabela abaixo sintetiza os requisitos que direcionaram o planejamento e a execução dos testes:

| Grupo | Identificadores | Síntese dos Itens Críticos para Teste |
| :--- | :--- | :--- |
| **Requisitos Funcionais** | `RF-01` a `RF-14` | Manutenção de Produtos (`RF-01`), Fábricas (`RF-02`), Produto×Fábrica (`RF-03`), Embalagens e vínculo (`RF-04`/`RF-05`), Regiões/Equipes (`RF-06`), Funcionários (`RF-07`), Histórico Gerência (`RF-08`), Transferência Equipes (`RF-09`), Clientes PJ (`RF-10`), Pedidos de Venda (`RF-11`), Campanhas (`RF-12`), Autenticação RBAC (`RF-13`) e Relatórios (`RF-14`). |
| **Regras de Negócio** | `RN-01` a `RN-12` | Preço nacional único > 0 e comissão 0–100% (`RN-01`); CNPJ Módulo 11 (`RN-02`); unicidade N:M (`RN-03`/`RN-04`); **equipe não muda de região** (`RN-05`); CPF/CTPS/telefones (`RN-06`); 1 gerente ativo e histórico imutável (`RN-07`/`RN-08`); **somente PJ como cliente** (`RN-09`); estoque >= quantidade e baixa atômica (`RN-10`); `preco_promocional < preco_normal` e menor preço vigente em sobreposição (`RN-11`); exclusão lógica (`RN-12`). |
| **Requisitos Não Funcionais** | `RNF-01` a `RNF-08` | Desempenho `<= 2s`/`<= 5s` (`RNF-01`); RBAC + bloqueio 5 tentativas + hash senha (`RNF-02`); Transações ACID sem estoque negativo (`RNF-03`); Disponibilidade 99,5% e backup (`RNF-04`); Usabilidade PT-BR (`RNF-05`); Auditoria (`RNF-06`); Compatibilidade de navegadores (`RNF-07`); Cobertura unitária `>= 80%` (`RNF-08`). |

---

## 4. Planejamento de Testes

O planejamento completo de engenharia de testes segue a norma **IEEE 829 / ISO/IEC/IEEE 29119-3** e está detalhado no **[Artefato 03 — Plano de Teste (`PT-BEBOSIM-2026-01`)](./03_artefato03_plano_de_teste.md)**.

### 4.1 Estratégia de Testes Adotada

A estratégia prioriza os módulos de maior risco de negócio (**Pedidos de Venda**, **Campanhas Promocionais**, **Clientes PJ** e **Históricos/Regras de Equipes**), combinando validação de fluxo completo baseada nos 13 Casos de Uso (`ECU-01` a `ECU-13`), testes de fronteira (Valor Limite), testes negativos via interface e API (Postman) e teste de concorrência transacional (JMeter) em ambiente de homologação isolado com massa de dados versionada (`seed_bebosim_hom.sql`).

### 4.2 Tipos de Testes Aplicados

* **Testes Funcionais de Sistema (Caixa-Preta):** cobertura de 100% dos fluxos `FP`, `FA` e `FE` dos 13 ECUs.
* **Testes de Validação de API e Regras de Negócio:** validação direta dos endpoints REST contra bypass de validações de interface (ex.: `PUT /api/equipes/{id}`).
* **Testes de Segurança Funcional (RBAC):** bloqueio por tentativas falhas e proteção `HTTP 403` entre perfis.
* **Testes de Concorrência e Integridade ACID:** disparo simultâneo de pedidos disputando o mesmo estoque.
* **Testes de Confirmação (Reteste) e Regressão:** executados no Ciclo 2 (`v1.0-rc2`) após correção dos defeitos do Ciclo 1.

### 4.3 Ferramentas Utilizadas

* **Gestão de Testes e Defeitos:** Jira / TestLink (rastreabilidade e controle de defeitos).
* **Testes de Interface (E2E):** Cypress.
* **Testes de API REST:** Postman / Newman.
* **Testes de Concorrência e Desempenho:** Apache JMeter.
* **Banco de Dados e Análise Estática:** PostgreSQL 16 / DBeaver e SonarQube.

### 4.4 Cronograma e Plano de Execução

| Fase | Artefato / Entrega | Carga Horária Estimada | Período |
| :--- | :--- | :---: | :--- |
| 1. Levantamento de Requisitos (RF, RNF, RN) | Artefato 01 | 6h | Semana 1 |
| 2. Modelagem e Especificação de Casos de Uso (ECU) | Artefato 02 | 8h | Semana 2 |
| 3. Plano de Teste, Arquitetura de Dados e Ambiente | Artefato 03 | 6h | Semana 3 |
| 4. Especificação dos Cenários de Teste Funcional | Artefato 04 | 6h | Semana 4 |
| 5. Especificação dos Roteiros de Teste Funcional | Artefato 05 | 8h | Semana 5 |
| 6. Especificação de Casos de Teste Derivados de ECU | Artefato 06 | 10h | Semana 6 |
| 7. Execução (Ciclo 1 + Ciclo 2), Análise e Relatório TCD | Documento Principal | 8h | Semana 7 |

### 4.5 Critérios de Entrada e Saída dos Testes

* **Critérios de Entrada:** Artefatos 01 e 02 aprovados; build implantada em `HOM`; cobertura unitária `>= 80%`; massa de dados `seed_bebosim_hom.sql` restaurada; *Smoke Test* 100% aprovado.
* **Critérios de Suspensão:** indisponibilidade de `HOM > 2h` ou defeito bloqueador que impeça execução de `>= 30%` da suíte.
* **Critérios de Saída (Liberação para Produção):** 100% dos casos executados; **0 defeitos Críticos (S1) ou Altos (S2)** em aberto; taxa global de aprovação `>= 95%`; rastreabilidade completa de `RF-01` a `RF-14`.

---

## 5. Casos de Teste

### 5.1 Metodologia de Derivação e Registro de Execução

Os **35 Casos de Teste (`CT-01` a `CT-35`)** foram derivados diretamente dos 13 ECUs ([Artefato 02](./02_artefato02_casos_de_uso.md)), organizados nos 30 cenários ([Artefato 04](./04_artefato04_cenarios_de_teste.md)) e executados conforme os 13 roteiros passo a passo ([Artefato 05](./05_artefato05_roteiro_de_teste.md)).

> **Nota Metodológica:** Por se tratar de um estudo de caso acadêmico de engenharia e teste de software, a tabela abaixo apresenta o registro da **execução simulada controlada do Ciclo 1 (`v1.0-rc1`)** em ambiente de homologação — evidenciando 30 aprovações e 5 falhas realistas (`DEF-01` a `DEF-05`) — seguida da verificação em **Ciclo 2 (`v1.0-rc2`)** após as correções. Detalhes adicionais (ECU, técnica, roteiro e reteste) constam no **[Artefato 06](./06_artefato06_casos_de_teste.md)**.

### 5.2 Tabela Consolidada de Casos de Teste (`CT-01` a `CT-35`)

| ID | Caso de Teste | Entrada | Resultado Esperado | Resultado Obtido (Ciclo 1 — `v1.0-rc1`) | Status (Ciclo 1) |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **CT-01** | Login com credenciais válidas (Vendedor) | E-mail `vendedor1@bebosim.com.br` e senha válida | Sistema acessa o painel restrito ao perfil Vendedor | Sistema acessou o painel com menus do Vendedor | **Aprovado** |
| **CT-02** | Login com senha incorreta (1ª tentativa) | E-mail `vendedor1@bebosim.com.br` e senha `SenhaErrada1` | Sistema recusa login com mensagem genérica | Sistema recusou acesso com mensagem genérica | **Aprovado** |
| **CT-03** | Bloqueio por 5 tentativas falhas consecutivas | 5 senhas incorretas + 6ª tentativa com senha válida | Conta bloqueada por 15 min na 5ª falha; 6ª tentativa negada | Conta bloqueada na 5ª falha e 6ª tentativa negada | **Aprovado** |
| **CT-04** | Cadastro de produto líquido válido | `Cerveja IPA Artesanal`, Estoque `1500`, Preço `8,90`, Comissão `6,5%`, Fórmula | Produto salvo com preço único nacional | Produto salvo e listado corretamente | **Aprovado** |
| **CT-05** | Alteração de preço nacional e inativação lógica | Preço `8,90` → `9,20` + ação `"Inativar"` | Preço auditado (`RNF-06`) e status alterado para `Inativo` (`RN-12`) | Auditoria gravada e produto inativado logicamente | **Aprovado** |
| **CT-06** | Bloqueio de produto com nome duplicado | Nome `Cerveja IPA Artesanal` (já cadastrado) | Sistema bloqueia cadastro duplicado | Sistema bloqueou exibindo mensagem de duplicidade | **Aprovado** |
| **CT-07** | Limites de preço, estoque e comissão (`RN-01`) | Preço `0,00`, Estoque `-1`, Comissão `100,01%` | Sistema rejeita os 3 campos fora do domínio | Os 3 campos foram rejeitados com mensagens claras | **Aprovado** |
| **CT-08** | Cadastro de unidade de produção válida | `Unidade Espírito Santo`, CNPJ `22.333.444/0001-81`, Área `15000`, Tel `(27) 3218-7450` | Unidade de produção salva com sucesso | Unidade salva e exibida na listagem | **Aprovado** |
| **CT-09** | Rejeição de fábrica com CNPJ inválido/duplicado | CNPJ `22.333.444/0001-99` (inválido) e `57.841.290/0001-13` (duplicado) | Rejeita ambos conforme `RN-02` | Ambas as tentativas rejeitadas corretamente | **Aprovado** |
| **CT-10** | Vínculo N:M Produto × Fábrica (Bahia e ES) | Bahia: Branca/Escura; ES: Branca/Águas/Guaraná Normal | Vínculos gravados; consulta inversa de `Cerveja Branca` lista Bahia e ES | Vínculos N:M gravados e consulta inversa correta | **Aprovado** |
| **CT-11** | Bloqueio de vínculo duplicado Produto × Fábrica | Vincular novamente `Cerveja Branca` à `Unidade Bahia` | Sistema impede duplicidade (`RN-03`) | Duplicidade bloqueada pelo sistema | **Aprovado** |
| **CT-12** | Cadastro de embalagens e vínculo N:M com produtos | `Lata 350 ml` (Alumínio, `0,45`) e `PET 1,5 L` (Plástico, `0,60`) associados a produtos | Embalagens e vínculos N:M persistidos (`RN-04`) | Embalagens e vínculos N:M gravados corretamente | **Aprovado** |
| **CT-13** | Embalagem com custo/volume `<= 0` ou vínculo duplicado | Custo `0,00`, Volume `-350` e vínculo repetido | Sistema bloqueia valores inválidos e duplicidade | Todos os casos inválidos foram rejeitados | **Aprovado** |
| **CT-14** | Múltiplas equipes simultâneas na mesma região | Região `Grande Vitória`; Equipes `Vitória Alpha` e `Vitória Beta` | Sistema permite múltiplas equipes na mesma região (`RN-05`) | Ambas as equipes criadas na região `Grande Vitória` | **Aprovado** |
| **CT-15** | Edição de equipe na UI (Região somente leitura) | Editar `Equipe Vitória Alpha` alterando apenas o nome | Campo Região bloqueado na UI; apenas nome atualizado | Campo Região read-only e nome atualizado | **Aprovado** |
| **CT-16** | Tentativa de alterar região da equipe via API (`RN-05`) | `PUT /api/equipes/{id_alpha}` alterando `id_regiao` para `Norte do ES` | API retorna `HTTP 422` impedindo alteração da região | **Falha (`DEF-01`):** API retornou `HTTP 200` e alterou `id_regiao` no banco | **Reprovado** |
| **CT-17** | Cadastro de funcionário com múltiplos telefones | `João Pedro Lima`, Vendedor, CTPS `100202-ES`, CPF `345.678.912-28`, 2 telefones | Funcionário e 2 telefones gravados (`RN-06`) | Funcionário e ambos os telefones salvos | **Aprovado** |
| **CT-18** | Funcionário com CPF inválido/duplicado ou sem telefone | CPF `123.456.789-99`, CPF duplicado e lista de telefones vazia | Sistema bloqueia os 3 cenários (`RN-06`) | Todos os 3 cenários foram rejeitados | **Aprovado** |
| **CT-19** | Designação e troca de gerente preservando histórico | `Carlos Mendes` (`01/03` a `31/05/2026`) → `Ana Paula Souza` (`01/06/2026`) | Encerra gestão anterior e mantém 2 registros no histórico (`RN-07`) | Histórico exibiu ambos os períodos intactos | **Aprovado** |
| **CT-20** | Bloqueio de `data_fim` < `data_inicio` na gerência | `Carlos Mendes` início `01/03/2026`, tentativa `data_fim = 28/02/2026` | Sistema bloqueia período inválido (`RN-07`) | **Falha (`DEF-02`):** Sistema gravou `data_fim` anterior à `data_inicio` | **Reprovado** |
| **CT-21** | Transferência de funcionário preservando histórico | `João Pedro`: `Vitória Alpha` (`01/02` a `30/06`) → `Vitória Beta` (`01/07/2026`) | Encerra vínculo anterior e preserva histórico completo (`RN-08`) | Ambos os vínculos preservados no histórico | **Aprovado** |
| **CT-22** | Transferência para mesma equipe ou datas inválidas | Destino = `Vitória Alpha` ou `data_fim = 15/01/2026` | Sistema rejeita ambos preservando alocação atual (`RN-08`) | Ambos os cenários bloqueados corretamente | **Aprovado** |
| **CT-23** | Cadastro de cliente Pessoa Jurídica válido | `Supermercados Litoral Sul S/A`, CNPJ `44.555.666/0001-81`, contato `Mariana Costa` | Cliente PJ salvo e disponível para pedidos (`RN-09`) | Cliente PJ cadastrado com sucesso | **Aprovado** |
| **CT-24** | Bloqueio de PF (CPF) e de CNPJ com DV inválido | (a) CPF `123.456.789-09`; (b) CNPJ `44.555.666/0001-99` (DV inválido) | Bloqueia PF (`RN-09`) e rejeita CNPJ com DV inválido (`RN-02`) | **Falha (`DEF-03`):** Bloqueou PF, mas **aceitou** CNPJ com DV inválido | **Reprovado** |
| **CT-25** | Pedido multiproduto (preço normal + baixa estoque) | `Cerveja Branca` (100 × `4,50`, 5%) + `Guaraná Normal` (50 × `3,00`, 4%) | Total `R$ 600,00`; Comissão `R$ 28,50`; estoques `4900` e `3950` | Pedido salvo com totais, comissão e baixa exatos | **Aprovado** |
| **CT-26** | Pedido aplicando preço promocional de campanha ativa | 10 un. `Cerveja Branca` durante campanha vigente a `R$ 3,80` | Aplica `R$ 3,80` automaticamente; Total `R$ 38,00` (`RN-11`) | Preço promocional `R$ 3,80` aplicado automaticamente | **Aprovado** |
| **CT-27** | Bloqueio de pedido sem itens ou quantidade `0` | Finalização com 0 itens; item com quantidade `0` | Sistema bloqueia ambos (`RN-10`) | Ambos os casos bloqueados com mensagens claras | **Aprovado** |
| **CT-28** | Bloqueio de pedido com quantidade `estoque + 1` | `Guaraná Light` (estoque `2500`), pedido de `2501` un. | Bloqueia por estoque insuficiente; saldo permanece `2500` | Pedido bloqueado e saldo mantido em `2500` | **Aprovado** |
| **CT-29** | Concorrência ACID — 2 pedidos simultâneos | Estoque `100`; 2 pedidos simultâneos de `80` un. cada | 1 confirmado (saldo `20`), 1 rejeitado (`HTTP 409/422`) (`RNF-03`) | **Falha (`DEF-04`):** Ambos confirmados; estoque ficou **`-60`** | **Reprovado** |
| **CT-30** | Cadastro de campanha publicitária válida | `Verão BeboSim 2026`, `01/12` a `31/12`, `Ronaldinho`, preços promocionais | Campanha e preços promocionais salvos (`RN-11`) | Campanha gravada e ativada corretamente | **Aprovado** |
| **CT-31** | Limite: preço promocional igual ao preço normal | `Cerveja Branca` (normal `4,50`), `preco_promocional = 4,50` | Sistema rejeita pois deve ser **menor** que `4,50` (`RN-11`) | **Falha (`DEF-05`):** Sistema aceitou `R$ 4,50` (usou `<=` em vez de `<`) | **Reprovado** |
| **CT-32** | Rejeição de campanha com datas invertidas | `data_inicio = 20/12/2026`, `data_fim = 10/12/2026` | Sistema bloqueia período invertido (`RN-11`) | Sistema rejeitou o período invertido | **Aprovado** |
| **CT-33** | Sobreposição de 2 campanhas ativas (menor preço) | Campanhas ativas com `Cerveja Branca` a `3,80` (`Ronaldinho`) e `3,50` (`Neymar`) | Pedido aplica automaticamente o menor preço (`R$ 3,50`) | Item faturado corretamente a `R$ 3,50` | **Aprovado** |
| **CT-34** | Emissão e exportação CSV/PDF de relatório gerencial | Gerente Geral consulta *Vendas e Comissões* e exporta CSV/PDF | Gerado em `<= 5s` (`RNF-01`) com dados exatos em tela e arquivos | Gerado em `1,4s` com CSV e PDF íntegros | **Aprovado** |
| **CT-35** | Filtro de datas invertido e bloqueio RBAC (`HTTP 403`) | Período invertido; Vendedor acessando `/api/relatorios/gerencia-consolidado` | Rejeita período invertido e retorna `HTTP 403` para Vendedor | Período rejeitado e `HTTP 403` retornado corretamente | **Aprovado** |

> **Resultado do Ciclo 2 (`v1.0-rc2` — Reteste + Regressão):** Após a correção dos 5 defeitos (`DEF-01` a `DEF-05`) pela Avalon, os casos `CT-16`, `CT-20`, `CT-24`, `CT-29` e `CT-31` foram retestados junto à suíte de regressão dos respectivos módulos, atingindo **35/35 Aprovados (100,0%)**.

---

## 6. Resultados e Análise

### 6.1 Sumário dos Resultados dos Testes

| Indicador de Qualidade | Ciclo 1 (`v1.0-rc1`) | Ciclo 2 (`v1.0-rc2`) | Meta (Critério de Saída) | Situação Final |
| :--- | :---: | :---: | :---: | :---: |
| Casos de Teste Executados | 35 / 35 (100%) | 35 / 35 (100%) | 100% | Atendido |
| Casos de Teste Aprovados | 30 (**85,7%**) | 35 (**100,0%**) | `>= 95%` | Atendido |
| Casos de Teste Reprovados | 5 (**14,3%**) | 0 (**0,0%**) | `<= 5%` | Atendido |
| Defeitos Críticos (`S1`) Abertos | 2 | **0** | 0 | Atendido |
| Defeitos Altos (`S2`) Abertos | 3 | **0** | 0 | Atendido |
| Requisitos Funcionais Cobertos | 14 / 14 (100%) | 14 / 14 (100%) | 100% | Atendido |
| Taxa de Remoção de Defeitos (DRE) | — | **100%** (5/5 corrigidos) | `>= 95%` | Atendido |

### 6.2 Gráficos e Estatísticas de Falhas Encontradas

#### Distribuição de Casos Executados e Defeitos por Módulo (Ciclo 1)

| Módulo | CTs Executados | Aprovados (C1) | Reprovados (C1) | Defeito(s) | Severidade |
| :--- | :---: | :---: | :---: | :--- | :--- |
| Segurança / Autenticação (`ECU-01`) | 3 | 3 | 0 | — | — |
| Produtos Líquidos (`ECU-02`) | 4 | 4 | 0 | — | — |
| Fábricas e Vínculo N:M (`ECU-03`/`04`) | 4 | 4 | 0 | — | — |
| Embalagens e Vínculo N:M (`ECU-05`) | 2 | 2 | 0 | — | — |
| Regiões e Equipes (`ECU-06`) | 3 | 2 | **1** | `DEF-01` | S2 — Alta |
| Funcionários e Históricos (`ECU-07`/`08`/`09`) | 6 | 5 | **1** | `DEF-02` | S2 — Alta |
| Clientes PJ (`ECU-10`) | 2 | 1 | **1** | `DEF-03` | S1 — Crítica |
| Pedidos de Venda (`ECU-11`) | 5 | 4 | **1** | `DEF-04` | S1 — Crítica |
| Campanhas Publicitárias (`ECU-12`) | 4 | 3 | **1** | `DEF-05` | S2 — Alta |
| Relatórios Gerenciais (`ECU-13`) | 2 | 2 | 0 | — | — |
| **Total** | **35** | **30** | **5** | **5 defeitos** | **2 S1 / 3 S2** |

```mermaid
xychart-beta
    title "Evolucao da Taxa de Aprovacao (%) - Ciclo 1 vs Ciclo 2"
    x-axis ["Ciclo 1 (v1.0-rc1)", "Meta de Saida", "Ciclo 2 (v1.0-rc2)"]
    y-axis "Taxa de Aprovacao (%)" 0 --> 100
    bar [85.7, 95.0, 100.0]
```

```mermaid
xychart-beta
    title "Defeitos Detectados no Ciclo 1 por Severidade"
    x-axis ["S1 Critica", "S2 Alta", "S3 Media", "S4 Baixa"]
    y-axis "Quantidade de Defeitos" 0 --> 4
    bar [2, 3, 0, 0]
```

#### Efetividade por Técnica de Projeto de Teste
Um achado expressivo da análise é que **100% dos 5 defeitos encontrados no Ciclo 1 foram revelados por técnicas complementares ao caminho feliz**:
* **Análise de Valor Limite (AVL):** revelou 2 defeitos (`DEF-02` em fronteira de data e `DEF-05` em operador `<=` vs `<`).
* **Partição de Equivalência Inválida / Teste de API:** revelou 2 defeitos (`DEF-01` via bypass de API e `DEF-03` em dígito verificador de CNPJ).
* **Teste de Concorrência ACID:** revelou 1 defeito crítico (`DEF-04` — condição de corrida em estoque negativo).

Nenhum defeito ocorreu nos fluxos principais básicos (`FP`), confirmando que testar apenas o "caminho feliz" teria liberado o sistema em produção com **2 falhas críticas** e **3 falhas altas**.

### 6.3 Avaliação da Qualidade do Software (ISO/IEC 25010)

| Característica ISO/IEC 25010 | Avaliação no Ciclo 1 | Avaliação no Ciclo 2 (Final) | Evidência Principal |
| :--- | :---: | :---: | :--- |
| **Adequação Funcional** | Parcial (85,7%) | **Satisfatória (100%)** | Todos os 14 RFs e 12 RNs validados integralmente após correções. |
| **Confiabilidade (Integridade)** | Insatisfatória (`DEF-04`) | **Satisfatória** | Bloqueio `SELECT ... FOR UPDATE` e constraints `CHECK` eliminaram risco de estoque negativo e datas invertidas. |
| **Segurança** | Parcial (`DEF-01`) | **Satisfatória** | RBAC (`HTTP 403`), bloqueio na 5ª tentativa e validação backend da imutabilidade de região aprovados. |
| **Eficiência de Desempenho** | Satisfatória | **Satisfatória** | Relatório consolidado gerado em `1,4s` (abaixo da meta de `5s` do `RNF-01`). |
| **Usabilidade** | Satisfatória | **Satisfatória** | Mensagens específicas em PT-BR, campos somente leitura e fluxos consistentes. |

### 6.4 Identificação de Pontos de Melhoria

1. **Defesa em Profundidade (Frontend + Backend + SGBD):** `DEF-01` e `DEF-02` evidenciaram que validações presentes apenas na interface gráfica são insuficientes; toda regra de negócio crítica deve ser reforçada tanto na camada de serviço quanto em constraints/triggers no PostgreSQL.
2. **Reutilização de Bibliotecas de Domínio:** `DEF-03` ocorreu porque `UNIDADE_PRODUCAO` usava o validador completo de CNPJ Módulo 11, enquanto `CLIENTE_PJ` usava uma validação superficial por regex; centralizar validadores fiscais em módulo compartilhado evita divergências.
3. **Testes Automatizados de Limite e Concorrência no CI/CD:** incorporar os cenários `CT-16`, `CT-24`, `CT-29` e `CT-31` na pipeline contínua (Postman/Newman + JMeter) previne regressões futuras.

---

## 7. Conclusão

### 7.1 Principais Aprendizados do Estudo

A execução estruturada das seis atividades laboratoriais de Teste e Qualidade de Software sobre o estudo de caso **BeboSim** demonstrou, na prática, como a qualidade nasce da clareza na especificação de requisitos e da rastreabilidade rigorosa entre artefatos. A derivação sistemática de casos de teste a partir de Casos de Uso UML (`ECU`), enriquecida por Partição de Equivalência, Análise de Valor Limite e testes de concorrência, revelou-se decisiva para expor falhas sutis que escapariam de verificações informais.

### 7.2 Conclusões sobre a Qualidade do Sistema Testado

No Ciclo 1 (`v1.0-rc1`), o sistema BeboSim apresentou boa aderência aos fluxos principais de cadastro e emissão de pedidos, mas **não atingiu os critérios mínimos de liberação** devido a 2 defeitos críticos (`DEF-03` e `DEF-04`) e 3 defeitos altos (`DEF-01`, `DEF-02` e `DEF-05`). Após o ciclo corretivo e a reexecução integral em Ciclo 2 (`v1.0-rc2`), todas as falhas foram sanadas com **100% de aprovação (35/35 CTs)** e **0 defeitos críticos ou altos em aberto**, tornando o sistema apto à entrada em produção conforme os critérios de saída do Plano de Teste `PT-BEBOSIM-2026-01`.

### 7.3 Recomendações e Melhorias Futuras

* Expandir a automação E2E (Cypress) para cobrir integralmente os 13 roteiros de regressão em cada *pull request*.
* Implantar monitoramento contínuo de tempo de resposta em produção (APM) para acompanhar o `RNF-01` conforme o crescimento do volume histórico de pedidos.
* Planejar, em versão futura (`v2.0`), integração com emissão de NF-e (SEFAZ), controle de lotes/validade de bebidas por unidade fabril e aplicativo móvel offline para vendedores em campo.

---

## 8. Referências

* ABNT. **NBR ISO/IEC 25010:2011** — Engenharia de sistemas e de software — Requisitos e avaliação da qualidade de sistemas e software (SQuaRE) — Modelos de qualidade de sistemas e software. Rio de Janeiro: ABNT, 2011.
* BOOCH, Grady; RUMBAUGH, James; JACOBSON, Ivar. **UML: Guia do Usuário**. 2. ed. Rio de Janeiro: Elsevier, 2006.
* DELAMARO, Márcio Eduardo; MALDONADO, José Carlos; JINO, Mario. **Introdução ao Teste de Software**. 2. ed. Rio de Janeiro: Elsevier, 2016.
* IEEE. **IEEE Std 829-2008**: IEEE Standard for Software and System Test Documentation. New York: IEEE Computer Society, 2008.
* ISO/IEC/IEEE. **ISO/IEC/IEEE 29119-1/2/3**: Software and systems engineering — Software testing. Geneva: ISO, 2021–2022.
* ISTQB. **Certified Tester Foundation Level (CTFL) Syllabus v4.0**. International Software Testing Qualifications Board, 2023. Disponível em: <https://www.istqb.org>.
* MYERS, Glenford J.; SANDLER, Corey; BADGETT, Tom. **The Art of Software Testing**. 3. ed. Hoboken: John Wiley & Sons, 2011.
* PRESSMAN, Roger S.; MAXIM, Bruce R. **Engenharia de Software: Uma Abordagem Profissional**. 9. ed. Porto Alegre: AMGH, 2021.
* SOMMERVILLE, Ian. **Engenharia de Software**. 10. ed. São Paulo: Pearson Education do Brasil, 2019.

---

## 9. Apêndices

### Apêndice A — Índice Consolidado dos Artefatos Entregues

| Atividade | Artefato | Arquivo |
| :--- | :--- | :--- |
| Atividade 1 | Artefato 01 — Requisitos Funcionais, Não Funcionais e Regras de Negócio | [01_artefato01_requisitos.md](./01_artefato01_requisitos.md) |
| Atividade 2 | Artefato 02 — Especificação de Casos de Uso (ECU) e Diagramas UML | [02_artefato02_casos_de_uso.md](./02_artefato02_casos_de_uso.md) |
| Atividade 3 | Artefato 03 — Plano de Teste, Arquitetura de Dados e Ambiente Físico | [03_artefato03_plano_de_teste.md](./03_artefato03_plano_de_teste.md) |
| Atividade 4 | Artefato 04 — Especificação dos Cenários de Teste Funcional | [04_artefato04_cenarios_de_teste.md](./04_artefato04_cenarios_de_teste.md) |
| Atividade 5 | Artefato 05 — Especificação dos Roteiros de Teste Funcional | [05_artefato05_roteiro_de_teste.md](./05_artefato05_roteiro_de_teste.md) |
| Atividade 6 | Artefato 06 — Especificação de Casos de Teste Derivados de ECU | [06_artefato06_casos_de_teste.md](./06_artefato06_casos_de_teste.md) |

### Apêndice B — Exemplo de Código de Teste Automatizado (Cypress / API)

Exemplo ilustrativo de automação para regressão dos casos `CT-16` (`RN-05` — Imutabilidade de Região) e `CT-31` (`RN-11` — Preço Promocional Estritamente Menor que o Preço Normal):

```javascript
// cypress/e2e/bebosim_regras_criticas.cy.js
describe('BeboSim - Regressão de Regras Críticas (RN-05 e RN-11)', () => {
  it('CT-16: Deve rejeitar alteração de região da equipe via API (RN-05)', () => {
    cy.request({
      method: 'PUT',
      url: '/api/equipes/1',
      headers: { Authorization: `Bearer ${Cypress.env('ADMIN_TOKEN')}` },
      body: { nome: 'Equipe Vitória Alpha', id_regiao: 2 },
      failOnStatusCode: false,
    }).then((response) => {
      expect(response.status).to.eq(422);
      expect(response.body.message).to.include('Não é permitido alterar a região');
    });
  });

  it('CT-31: Deve rejeitar preço promocional igual ao preço normal (RN-11)', () => {
    cy.request({
      method: 'POST',
      url: '/api/campanhas',
      headers: { Authorization: `Bearer ${Cypress.env('MARKETING_TOKEN')}` },
      body: {
        nome: 'Teste Limite Preço',
        data_inicio: '2026-12-01',
        data_fim: '2026-12-31',
        garoto_propaganda: 'Guga',
        itens: [{ id_produto: 1, preco_promocional: 4.50 }], // preço normal = 4.50
      },
      failOnStatusCode: false,
    }).then((response) => {
      expect(response.status).to.eq(422);
      expect(response.body.message).to.include('inferior ao preço normal');
    });
  });
});
```

---

## 10. Anexos

### Anexo A — Planilha de Controle de Defeitos (Ciclos 1 e 2)

| ID | Data Abertura | Build | CT | Módulo / RN | Severidade | Descrição Objetiva | Responsável Correção | Build Correção | Reteste | Status |
| :--- | :---: | :---: | :---: | :--- | :---: | :--- | :--- | :---: | :---: | :---: |
| **DEF-01** | 2026-12-01 | `v1.0-rc1` | CT-16 | Equipes (`RN-05`) | S2 — Alta | `PUT /api/equipes/{id}` alterou `id_regiao` via API | Equipe Avalon | `v1.0-rc2` | Aprovado | **Fechado** |
| **DEF-02** | 2026-12-01 | `v1.0-rc1` | CT-20 | Gerência (`RN-07`) | S2 — Alta | Histórico aceitou `data_fim < data_inicio` | Equipe Avalon | `v1.0-rc2` | Aprovado | **Fechado** |
| **DEF-03** | 2026-12-02 | `v1.0-rc1` | CT-24 | Clientes (`RN-02`/`09`) | S1 — Crítica | Aceitou CNPJ com dígito verificador inválido | Equipe Avalon | `v1.0-rc2` | Aprovado | **Fechado** |
| **DEF-04** | 2026-12-02 | `v1.0-rc1` | CT-29 | Pedidos (`RN-10`/`RNF-03`) | S1 — Crítica | Condição de corrida gerou estoque `-60` | Equipe Avalon | `v1.0-rc2` | Aprovado | **Fechado** |
| **DEF-05** | 2026-12-02 | `v1.0-rc1` | CT-31 | Campanhas (`RN-11`) | S2 — Alta | Aceitou `preco_promocional == preco_normal` | Equipe Avalon | `v1.0-rc2` | Aprovado | **Fechado** |

### Anexo B — Modelo de Registro de Incidente de Teste (Exemplo: `DEF-04`)

* **Identificador do Incidente:** `DEF-04`
* **Ambiente / Build:** `HOM` (`PostgreSQL 16` + API `v1.0-rc1`)
* **Caso de Teste / Roteiro Associado:** `CT-29` / `ROT-11` (Passo 4)
* **Severidade / Prioridade:** `S1 — Crítica` / `P1 — Imediata`
* **Passos para Reproduzir:**
  1. Configurar saldo do produto de teste para exatamente `100` unidades.
  2. Disparar via Apache JMeter 2 requisições simultâneas (`Synchronizing Timer`, 2 threads) para `POST /api/pedidos` solicitando `80` unidades cada.
* **Resultado Esperado:** Exatamente 1 pedido aprovado (`HTTP 201`, estoque `20`) e o 2º rejeitado (`HTTP 409/422`).
* **Resultado Obtido:** Ambas as requisições retornaram `HTTP 201` e o campo `quantidade_estoque` foi gravado como `-60`.
* **Resolução Verificada (`v1.0-rc2`):** Aplicado bloqueio pessimista (`SELECT ... FOR UPDATE`) na transação de baixa de estoque e constraint `CHECK (quantidade_estoque >= 0)`. Retestado com 20 threads concorrentes sem ocorrências de estoque negativo.
