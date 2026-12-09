# Atividade 4 — Artefato 04: Especificação dos Cenários de Teste Funcional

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
| **Artefato** | Artefato 04 (Template 04) — Especificação dos Cenários de Teste |
| **Plano de Teste Vinculado** | `PT-BEBOSIM-2026-01` ([Artefato 03](./03_artefato03_plano_de_teste.md)) |
| **Versão / Data** | 1.0 — 2026 |

---

## 1. Objetivo do Artefato

Este documento especifica os **Cenários de Teste Funcional** derivados diretamente dos Requisitos Funcionais ([Artefato 01](./01_artefato01_requisitos.md)) e dos Casos de Uso ([Artefato 02](./02_artefato02_casos_de_uso.md)) do sistema **BeboSim**. Cada cenário define uma situação de negócio de alto nível (fluxo principal, fluxo alternativo, fluxo de exceção ou condição de contorno/concorrência) a ser detalhada em passos no **Artefato 05 (Roteiros de Teste)** e concretizada com entradas e saídas exatas no **Artefato 06 (Casos de Teste)**.

---

## 2. Critérios de Classificação dos Cenários

* **Tipo do Cenário:**
  * `Positivo (FP)` — Valida o caminho feliz (fluxo principal) conforme esperado.
  * `Alternativo (FA)` — Valida ramificações válidas do negócio (alterações, consultas inversas, múltiplas entidades, sobreposição válida).
  * `Exceção (FE)` — Valida o bloqueio de entradas inválidas, violações de regras de negócio e tentativas não autorizadas.
  * `Valor Limite / Concorrência` — Valida fronteiras numéricas/temporais ou acesso simultâneo transacional.
* **Prioridade:** `Crítica`, `Alta` ou `Média` (alinhada ao risco de negócio definido no Plano de Teste).

---

## 3. Catálogo de Cenários de Teste Funcional (`CEN-01` a `CEN-30`)

### 3.1 Módulo de Segurança e Autenticação (`ECU-01` / `RF-13`)

| ID | Nome do Cenário | ECU / RF | RN / RNF | Tipo | Prioridade | Condição Inicial (Pré-condição) | Comportamento Esperado (Resumo) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **CEN-01** | Autenticação válida e carregamento de perfil RBAC | ECU-01 / RF-13 | RNF-02 | Positivo (FP) | Alta | Usuário ativo cadastrado com perfil definido (ex.: Vendedor ou Gerente Geral). | Autenticar credenciais, criar sessão, gravar log e exibir somente menus compatíveis com o perfil. |
| **CEN-02** | Rejeição de credenciais inválidas e bloqueio após 5 falhas | ECU-01 / RF-13 | RNF-02 | Exceção (FE) / Limite | Alta | Usuário ativo cadastrado na tela de login. | Exibir mensagem genérica nas 4 primeiras falhas e bloquear temporariamente por 15 min na 5ª falha consecutiva. |

### 3.2 Módulo de Produtos Líquidos (`ECU-02` / `RF-01`)

| ID | Nome do Cenário | ECU / RF | RN / RNF | Tipo | Prioridade | Condição Inicial (Pré-condição) | Comportamento Esperado (Resumo) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **CEN-03** | Cadastro de produto líquido com preço único nacional válido | ECU-02 / RF-01 | RN-01 | Positivo (FP) | Alta | Analista de Produção autenticado no módulo de Produtos. | Persistir nome, estoque, preço único nacional, % comissão e fórmula com sucesso e log de auditoria. |
| **CEN-04** | Alteração de preço nacional e inativação lógica de produto | ECU-02 / RF-01 | RN-01, RN-12, RNF-06 | Alternativo (FA) | Média | Produto ativo já cadastrado e referenciado em histórico. | Atualizar preço gravando trilha de auditoria; permitir inativação lógica preservando registros históricos. |
| **CEN-05** | Validação de nome duplicado e limites de preço, estoque e comissão | ECU-02 / RF-01 | RN-01 | Exceção (FE) / Limite | Alta | Analista de Produção na tela de cadastro de produto. | Rejeitar nome duplicado, preço `<= 0`, estoque `< 0` e comissão `< 0%` ou `> 100%` com mensagens claras. |

### 3.3 Módulo de Unidades de Produção / Fábricas (`ECU-03` / `RF-02`)

| ID | Nome do Cenário | ECU / RF | RN / RNF | Tipo | Prioridade | Condição Inicial (Pré-condição) | Comportamento Esperado (Resumo) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **CEN-06** | Cadastro de unidade de produção (fábrica) com CNPJ válido | ECU-03 / RF-02 | RN-02 | Positivo (FP) | Alta | Gerente Geral autenticado em Unidades de Produção. | Gravar nome, endereço, CNPJ válido, área construída e telefone da fábrica (ex.: Unidade Bahia, Unidade ES). |
| **CEN-07** | Rejeição de fábrica com CNPJ inválido, duplicado ou área `<= 0` | ECU-03 / RF-02 | RN-02 | Exceção (FE) | Alta | Gerente Geral no formulário de nova unidade; Unidade Bahia já cadastrada. | Bloquear salvamento quando CNPJ falhar nos dígitos verificadores, já existir no banco ou área for `<= 0`. |

### 3.4 Módulo de Vínculo Produto × Unidade de Produção (`ECU-04` / `RF-03`)

| ID | Nome do Cenário | ECU / RF | RN / RNF | Tipo | Prioridade | Condição Inicial (Pré-condição) | Comportamento Esperado (Resumo) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **CEN-08** | Associação N:M Produto × Fábrica (Bahia e ES) e consulta inversa | ECU-04 / RF-03 | RN-03 | Positivo (FP) / Alternativo (FA) | Alta | Produtos e Unidades Bahia e ES cadastrados e ativos. | Permitir que Cerveja Branca seja produzida na Bahia e no ES, e que cada fábrica produza subconjuntos distintos de produtos. |
| **CEN-09** | Bloqueio de associação duplicada Produto × Fábrica | ECU-04 / RF-03 | RN-03 | Exceção (FE) | Média | Cerveja Branca já vinculada à Unidade Bahia. | Rejeitar nova vinculação do mesmo par `(Cerveja Branca, Unidade Bahia)` mantendo integridade N:M. |

### 3.5 Módulo de Embalagens e Vínculo com Produtos (`ECU-05` / `RF-04`, `RF-05`)

| ID | Nome do Cenário | ECU / RF | RN / RNF | Tipo | Prioridade | Condição Inicial (Pré-condição) | Comportamento Esperado (Resumo) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **CEN-10** | Cadastro de embalagens variadas e vínculo N:M com produtos | ECU-05 / RF-04, RF-05 | RN-04 | Positivo (FP) | Média | Analista de Produção autenticado; produtos ativos cadastrados. | Cadastrar Lata 350 ml (Alumínio) e Garrafa 1,5 L (Plástico) e associar múltiplas embalagens a múltiplos produtos. |
| **CEN-11** | Rejeição de embalagem com custo/volume `<= 0` ou vínculo duplicado | ECU-05 / RF-04, RF-05 | RN-04 | Exceção (FE) / Limite | Média | Analista de Produção na tela de Embalagens. | Bloquear custo `<= 0`, volume `<= 0` ou tentativa de vincular duas vezes a mesma embalagem ao mesmo produto. |

### 3.6 Módulo de Regiões e Equipes de Vendas (`ECU-06` / `RF-06`)

| ID | Nome do Cenário | ECU / RF | RN / RNF | Tipo | Prioridade | Condição Inicial (Pré-condição) | Comportamento Esperado (Resumo) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **CEN-12** | Cadastro de região e vinculação de múltiplas equipes na mesma região | ECU-06 / RF-06 | RN-05 | Positivo (FP) / Alternativo (FA) | Crítica | Gerente Geral autenticado em Comercial > Regiões/Equipes. | Permitir cadastrar região (ex.: Grande Vitória) e criar duas ou mais equipes distintas atendendo simultaneamente essa mesma região. |
| **CEN-13** | Bloqueio de alteração de região de uma equipe já cadastrada | ECU-06 / RF-06 | RN-05 | Exceção (FE) | Crítica | Equipe já cadastrada e vinculada à região Grande Vitória. | Campo Região somente leitura na interface e rejeição (HTTP 422) na API caso se tente alterar a região da equipe. |

### 3.7 Módulo de Funcionários — Vendedores e Gerentes (`ECU-07` / `RF-07`)

| ID | Nome do Cenário | ECU / RF | RN / RNF | Tipo | Prioridade | Condição Inicial (Pré-condição) | Comportamento Esperado (Resumo) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **CEN-14** | Cadastro de funcionário (Vendedor/Gerente) com múltiplos telefones | ECU-07 / RF-07 | RN-06 | Positivo (FP) | Alta | Gerente Geral autenticado no módulo de Funcionários. | Persistir nome, admissão, CTPS, CPF válido, endereço, e-mail, cargo e 2+ telefones de contato. |
| **CEN-15** | Rejeição de funcionário com CPF/CTPS inválidos ou duplicados e sem telefone | ECU-07 / RF-07 | RN-06 | Exceção (FE) | Alta | Gerente Geral no cadastro de funcionário; um funcionário já cadastrado. | Bloquear CPF inválido, CPF duplicado, CTPS duplicada, e-mail inválido ou ausência de telefone de contato. |

### 3.8 Módulo de Histórico de Gerência de Equipes (`ECU-08` / `RF-08`)

| ID | Nome do Cenário | ECU / RF | RN / RNF | Tipo | Prioridade | Condição Inicial (Pré-condição) | Comportamento Esperado (Resumo) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **CEN-16** | Designação e substituição de gerente preservando histórico cronológico | ECU-08 / RF-08 | RN-07, RN-12 | Positivo (FP) | Crítica | Equipe ativa com Gerente A ativo e Gerente B disponível. | Encerrar gestão de A com `data_fim`, iniciar gestão de B com `data_inicio` e exibir ambos no histórico da equipe. |
| **CEN-17** | Bloqueio de sobreposição de gerência ou data de fim anterior ao início | ECU-08 / RF-08 | RN-07 | Exceção (FE) | Crítica | Equipe com Gerente A ativo desde `01/03/2026`. | Rejeitar tentativa de encerrar com `data_fim < 01/03/2026` ou de manter dois gerentes ativos simultaneamente na mesma equipe. |

### 3.9 Módulo de Transferência e Histórico de Equipes (`ECU-09` / `RF-09`)

| ID | Nome do Cenário | ECU / RF | RN / RNF | Tipo | Prioridade | Condição Inicial (Pré-condição) | Comportamento Esperado (Resumo) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **CEN-18** | Transferência de funcionário entre equipes com preservação integral do histórico | ECU-09 / RF-09 | RN-08, RN-12 | Positivo (FP) | Crítica | Funcionário alocado na Equipe A desde `01/02/2026`; Equipe B ativa. | Registrar `data_fim` na Equipe A, abrir vínculo com `data_inicio` na Equipe B e manter histórico completo consultável. |
| **CEN-19** | Bloqueio de transferência para a mesma equipe ou com datas inconsistentes | ECU-09 / RF-09 | RN-08 | Exceção (FE) | Alta | Funcionário ativo na Equipe A desde `01/02/2026`. | Rejeitar transferência para a própria Equipe A ou quando `data_fim < data_inicio` ou `data_inicio_nova < data_fim`. |

### 3.10 Módulo de Clientes Pessoa Jurídica (`ECU-10` / `RF-10`)

| ID | Nome do Cenário | ECU / RF | RN / RNF | Tipo | Prioridade | Condição Inicial (Pré-condição) | Comportamento Esperado (Resumo) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **CEN-20** | Cadastro, consulta e alteração de cliente Pessoa Jurídica válido | ECU-10 / RF-10 | RN-02, RN-09 | Positivo (FP) / Alternativo (FA) | Crítica | Vendedor ou Gerente autenticado em Clientes. | Gravar razão social, CNPJ válido, endereço, telefone e pessoa de contato; permitir consulta e atualização posterior. |
| **CEN-21** | Bloqueio de cliente Pessoa Física (CPF) e de CNPJ inválido ou duplicado | ECU-10 / RF-10 | RN-02, RN-09 | Exceção (FE) | Crítica | Vendedor no formulário de novo cliente; Cliente PJ 1 já cadastrado. | Rejeitar cadastro com CPF (11 dígitos / PF), CNPJ com dígito verificador inválido ou CNPJ já cadastrado. |

### 3.11 Módulo de Pedidos de Venda e Itens (`ECU-11` / `RF-11`)

| ID | Nome do Cenário | ECU / RF | RN / RNF | Tipo | Prioridade | Condição Inicial (Pré-condição) | Comportamento Esperado (Resumo) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **CEN-22** | Emissão de pedido multiproduto com preço normal e baixa de estoque | ECU-11 / RF-11 | RN-10 | Positivo (FP) | Crítica | Vendedor autenticado; cliente PJ ativo; 2+ produtos sem campanha ativa com estoque suficiente. | Salvar pedido com número único, calcular total e comissão com preço normal e decrementar estoque de todos os itens. |
| **CEN-23** | Emissão de pedido com aplicação automática de preço promocional de campanha vigente | ECU-11 / RF-11 | RN-10, RN-11 | Positivo (FP) / Alternativo (FA) | Crítica | Campanha ativa na data atual contendo Cerveja Branca com preço promocional `R$ 3,80` (normal `R$ 4,50`). | Aplicar automaticamente `R$ 3,80` no item do pedido, vinculando a campanha e calculando corretamente total e comissão. |
| **CEN-24** | Bloqueio de pedido sem itens, quantidade `<= 0` ou estoque insuficiente | ECU-11 / RF-11 | RN-10 | Exceção (FE) / Limite | Crítica | Vendedor na tela de Novo Pedido; produto com estoque = `50`. | Rejeitar finalização sem itens, quantidade `0` ou negativa, e quantidade `51` (acima do estoque), sem alterar o estoque. |
| **CEN-25** | Controle de concorrência ACID na baixa de estoque em pedidos simultâneos | ECU-11 / RF-11 | RN-10, RNF-03 | Concorrência / Exceção | Crítica | Produto com estoque exatamente `100`; dois vendedores submetem simultaneamente pedidos de `80` unidades cada. | Apenas um pedido é confirmado (estoque final = `20`) e o segundo é rejeitado por estoque insuficiente; nunca resultar em estoque `-60`. |

### 3.12 Módulo de Campanhas Publicitárias (`ECU-12` / `RF-12`)

| ID | Nome do Cenário | ECU / RF | RN / RNF | Tipo | Prioridade | Condição Inicial (Pré-condição) | Comportamento Esperado (Resumo) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **CEN-26** | Cadastro de campanha publicitária válida com garoto-propaganda e preços promocionais | ECU-12 / RF-12 | RN-11 | Positivo (FP) | Crítica | Analista de Marketing autenticado; produtos ativos cadastrados. | Salvar campanha (nome, datas válidas, garoto-propaganda ex.: Neymar) e preços promocionais inferiores ao preço normal. |
| **CEN-27** | Rejeição de campanha com datas invertidas ou preço promocional `>=` preço normal | ECU-12 / RF-12 | RN-11 | Exceção (FE) / Limite | Crítica | Analista de Marketing no cadastro de campanha; produto com preço normal `R$ 4,50`. | Rejeitar `data_fim < data_inicio`, `preco_promocional = 4,50`, `preco_promocional = 5,00` ou `preco_promocional <= 0`. |
| **CEN-28** | Resolução de duas campanhas ativas sobrepostas para o mesmo produto | ECU-12, ECU-11 / RF-12, RF-11 | RN-11 | Alternativo (FA) | Alta | Duas campanhas vigentes simultaneamente para Cerveja Branca (`R$ 3,90` e `R$ 3,60`). | Ao emitir pedido na vigência comum, o sistema aplica automaticamente o menor preço promocional (`R$ 3,60`). |

### 3.13 Módulo de Relatórios Gerenciais e RBAC (`ECU-13` / `RF-14`, `RF-13`)

| ID | Nome do Cenário | ECU / RF | RN / RNF | Tipo | Prioridade | Condição Inicial (Pré-condição) | Comportamento Esperado (Resumo) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **CEN-29** | Emissão e exportação (CSV/PDF) de relatórios gerenciais consolidados | ECU-13 / RF-14 | RNF-01 | Positivo (FP) / Alternativo (FA) | Média | Gerente Geral autenticado; pedidos, vendas e históricos previamente registrados. | Exibir totais exatos de vendas/comissões por equipe/região em `<= 5s` e exportar CSV/PDF idêntico aos dados de tela. |
| **CEN-30** | Validação de período inválido no filtro e bloqueio RBAC de acesso não autorizado | ECU-13, ECU-01 / RF-14, RF-13 | RNF-02 | Exceção (FE) | Alta | Usuário com perfil Vendedor autenticado; Gerente testando filtro com `data_fim < data_inicio`. | Rejeitar intervalo invertido no filtro e retornar `HTTP 403` ao tentar acessar relatório restrito ao Gerente Geral com perfil Vendedor. |

---

## 4. Resumo de Cobertura dos Cenários

| Dimensão | Cobertura Alcançada |
| :--- | :--- |
| **Total de Cenários Especificados** | **30 cenários** (`CEN-01` a `CEN-30`) |
| **Cenários Positivos / Alternativos** | 15 cenários (50%) |
| **Cenários de Exceção / Valor Limite / Concorrência** | 15 cenários (50%) |
| **Requisitos Funcionais Cobertos** | 14 de 14 (`RF-01` a `RF-14` — **100%**) |
| **Casos de Uso Cobertos** | 13 de 13 (`ECU-01` a `ECU-13` — **100%**) |
| **Regras de Negócio Cobertas** | 12 de 12 (`RN-01` a `RN-12` — **100%**) |

---

## 5. Próximo Passo

Os 30 cenários especificados neste documento são operacionalizados em sequências executáveis passo a passo no **[Artefato 05 — Especificação dos Roteiros de Teste Funcional](./05_artefato05_roteiro_de_teste.md)**.
