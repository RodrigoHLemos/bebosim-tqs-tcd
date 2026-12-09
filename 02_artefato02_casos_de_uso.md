# Atividade 2 — Artefato 02: Especificação de Casos de Uso (ECU) e Diagramas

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
| **Artefato** | Artefato 02 (Template 02) — Especificação de Casos de Uso (ECU) e Diagramas UML |
| **Versão / Data** | 1.0 — 2026 |

---

## 1. Objetivo do Artefato

Este documento apresenta a modelagem comportamental do sistema **BeboSim – Sistema de Produção e Venda de Bebidas** por meio de **Diagramas de Casos de Uso (UML)** e **Especificações de Casos de Uso (ECU)** detalhadas. Cada ECU documenta atores, pré-condições, pós-condições, fluxo principal, fluxos alternativos e fluxos de exceção, fornecendo a base formal para a derivação dos cenários (Artefato 04), roteiros (Artefato 05) e casos de teste funcionais (Artefato 06).

---

## 2. Catálogo de Atores

| Ator | Descrição |
| :--- | :--- |
| **Usuário (Genérico)** | Qualquer colaborador autenticado no sistema BeboSim (generalização dos demais perfis). |
| **Gerente Geral / Administrador** | Responsável pela administração global do sistema: fábricas, regiões, equipes, funcionários, histórico de gerência, transferências e relatórios estratégicos. |
| **Analista de Produção** | Responsável pela gestão de produtos líquidos, fórmulas, estoques, embalagens e vínculos produto × fábrica e produto × embalagem. |
| **Analista de Marketing** | Responsável pela criação e gestão de campanhas publicitárias, garotos(as)-propaganda e preços promocionais. |
| **Gerente de Equipe** | Responsável por supervisionar sua equipe de vendas, acompanhar clientes PJ, pedidos e consultar relatórios da equipe/região. |
| **Vendedor** | Responsável por cadastrar/consultar clientes Pessoa Jurídica e emitir pedidos de venda. |

---

## 3. Diagramas de Casos de Uso (UML)

### 3.1 Diagrama Geral de Casos de Uso do Sistema BeboSim

```mermaid
flowchart LR
    GG["Gerente Geral / Admin"]
    AP["Analista de Produção"]
    AM["Analista de Marketing"]
    GE["Gerente de Equipe"]
    VD["Vendedor"]

    subgraph BeboSim["Sistema BeboSim — Produção e Venda de Bebidas"]
        ECU01(["ECU-01: Autenticar Usuário"])
        ECU02(["ECU-02: Gerenciar Produtos Líquidos"])
        ECU03(["ECU-03: Gerenciar Unidades de Produção"])
        ECU04(["ECU-04: Vincular Produtos às Fábricas"])
        ECU05(["ECU-05: Gerenciar Embalagens e Vínculos"])
        ECU06(["ECU-06: Gerenciar Regiões e Equipes"])
        ECU07(["ECU-07: Gerenciar Funcionários"])
        ECU08(["ECU-08: Gerenciar Histórico de Gerência"])
        ECU09(["ECU-09: Transferir Funcionário / Histórico"])
        ECU10(["ECU-10: Gerenciar Clientes PJ"])
        ECU11(["ECU-11: Emitir Pedido de Venda"])
        ECU12(["ECU-12: Gerenciar Campanhas Publicitárias"])
        ECU13(["ECU-13: Emitir Relatórios Gerenciais"])
    end

    GG --> ECU01
    AP --> ECU01
    AM --> ECU01
    GE --> ECU01
    VD --> ECU01

    AP --> ECU02
    GG --> ECU03
    AP --> ECU04
    AP --> ECU05

    GG --> ECU06
    GG --> ECU07
    GG --> ECU08
    GG --> ECU09

    VD --> ECU10
    GE --> ECU10
    VD --> ECU11
    GE --> ECU11

    AM --> ECU12
    GG --> ECU12

    GG --> ECU13
    GE --> ECU13
    AP --> ECU13
    AM --> ECU13
```

### 3.2 Diagrama Modular — Produção, Embalagens e Catálogo

```mermaid
flowchart LR
    GG["Gerente Geral / Admin"]
    AP["Analista de Produção"]

    subgraph ModProd["Módulo de Produção e Catálogo"]
        ECU02(["ECU-02: Gerenciar Produtos Líquidos"])
        ECU03(["ECU-03: Gerenciar Unidades de Produção"])
        ECU04(["ECU-04: Vincular Produtos às Fábricas"])
        ECU05(["ECU-05: Gerenciar Embalagens e Vínculos"])
        VAL_CNPJ(["Validar CNPJ da Fábrica"])
        VAL_NM(["Validar Unicidade N:M"])
    end

    GG --> ECU03
    AP --> ECU02
    AP --> ECU04
    AP --> ECU05

    ECU03 -. "<<include>>" .-> VAL_CNPJ
    ECU04 -. "<<include>>" .-> VAL_NM
    ECU05 -. "<<include>>" .-> VAL_NM
```

### 3.3 Diagrama Modular — Equipes, RH, Vendas e Campanhas

```mermaid
flowchart LR
    GG["Gerente Geral / Admin"]
    AM["Analista de Marketing"]
    GE["Gerente de Equipe"]
    VD["Vendedor"]

    subgraph ModCom["Módulo Comercial, Equipes e Marketing"]
        ECU06(["ECU-06: Gerenciar Regiões e Equipes"])
        ECU07(["ECU-07: Gerenciar Funcionários"])
        ECU08(["ECU-08: Gerenciar Histórico de Gerência"])
        ECU09(["ECU-09: Transferir Funcionário / Histórico"])
        ECU10(["ECU-10: Gerenciar Clientes PJ"])
        ECU11(["ECU-11: Emitir Pedido de Venda"])
        ECU12(["ECU-12: Gerenciar Campanhas Publicitárias"])
        APLIC_PROMO(["Aplicar Preço Promocional Vigente"])
        BAIXA_EST(["Validar e Baixar Estoque"])
    end

    GG --> ECU06
    GG --> ECU07
    GG --> ECU08
    GG --> ECU09
    VD --> ECU10
    GE --> ECU10
    VD --> ECU11
    GE --> ECU11
    AM --> ECU12

    ECU11 -. "<<include>>" .-> BAIXA_EST
    APLIC_PROMO -. "<<extend>>" .-> ECU11
```

---

## 4. Resumo dos Casos de Uso (ECU)

| ID | Nome do Caso de Uso | Ator(es) Principal(is) | RF Associado | RN Associada(s) |
| :--- | :--- | :--- | :--- | :--- |
| **ECU-01** | Autenticar Usuário no Sistema | Todos os perfis | RF-13 | — (RNF-02) |
| **ECU-02** | Gerenciar Produtos Líquidos | Analista de Produção | RF-01 | RN-01, RN-12 |
| **ECU-03** | Gerenciar Unidades de Produção (Fábricas) | Gerente Geral | RF-02 | RN-02, RN-12 |
| **ECU-04** | Vincular Produtos às Unidades de Produção | Analista de Produção | RF-03 | RN-03 |
| **ECU-05** | Gerenciar Embalagens e Vínculo com Produtos | Analista de Produção | RF-04, RF-05 | RN-04, RN-12 |
| **ECU-06** | Gerenciar Regiões e Equipes de Vendas | Gerente Geral | RF-06 | RN-05, RN-12 |
| **ECU-07** | Gerenciar Funcionários (Vendedores e Gerentes) | Gerente Geral | RF-07 | RN-06, RN-12 |
| **ECU-08** | Gerenciar Histórico de Gerência de Equipes | Gerente Geral | RF-08 | RN-07, RN-12 |
| **ECU-09** | Transferir Funcionário e Consultar Histórico de Equipes | Gerente Geral | RF-09 | RN-08, RN-12 |
| **ECU-10** | Gerenciar Clientes Pessoa Jurídica | Vendedor, Gerente de Equipe | RF-10 | RN-02, RN-09, RN-12 |
| **ECU-11** | Emitir Pedido de Venda | Vendedor | RF-11 | RN-10, RN-11 |
| **ECU-12** | Gerenciar Campanhas Publicitárias e Preços Promocionais | Analista de Marketing | RF-12 | RN-11, RN-12 |
| **ECU-13** | Consultar e Emitir Relatórios Gerenciais | Gerente Geral, Gerente de Equipe | RF-14 | RN-01 a RN-12 |

---

## 5. Especificações Detalhadas de Casos de Uso (ECU)

---

### ECU-01: Autenticar Usuário no Sistema

* **Requisito(s) Relacionado(s):** RF-13, RNF-02
* **Ator Principal:** Usuário (Gerente Geral, Analista de Produção, Analista de Marketing, Gerente de Equipe ou Vendedor)
* **Objetivo:** Permitir o acesso autenticado ao sistema BeboSim com carregamento das permissões de acordo com o perfil do usuário.
* **Pré-condições:** Usuário cadastrado e ativo no sistema.
* **Pós-condições:** Sessão autenticada criada com token/perfil válido; registro de acesso gravado em log de auditoria.

**Fluxo Principal (FP):**
1. O usuário acessa a tela de login do sistema BeboSim.
2. O usuário informa seu e-mail/login corporativo e senha e aciona **"Entrar"**.
3. O sistema valida o preenchimento dos campos obrigatórios.
4. O sistema verifica as credenciais contra o hash armazenado e confirma que o usuário está ativo e não bloqueado.
5. O sistema cria a sessão autenticada, registra o evento de login e redireciona o usuário para o painel principal com os menus permitidos ao seu perfil.

**Fluxos Alternativos (FA):**
* **FA-01 (Encerrar Sessão / Logout):** A qualquer momento após o passo 5, o usuário aciona "Sair"; o sistema invalida o token de sessão e redireciona para a tela de login.

**Fluxos de Exceção (FE):**
* **FE-01 (Credenciais Inválidas):** No passo 4, caso e-mail ou senha estejam incorretos, o sistema incrementa o contador de falhas e exibe a mensagem genérica `"Credenciais inválidas. Verifique seu e-mail e senha."`.
* **FE-02 (Conta Bloqueada por Tentativas Excessivas):** Ao atingir 5 tentativas falhas consecutivas, o sistema bloqueia temporariamente o acesso por 15 minutos e exibe `"Conta bloqueada temporariamente por excesso de tentativas. Tente novamente em 15 minutos."`.
* **FE-03 (Usuário Inativo):** Caso o usuário esteja inativado no cadastro, o sistema nega o acesso e exibe `"Usuário inativo. Contate o administrador."`.

---

### ECU-02: Gerenciar Produtos Líquidos

* **Requisito(s) Relacionado(s):** RF-01 | **Regras de Negócio:** RN-01, RN-12
* **Ator Principal:** Analista de Produção (ou Gerente Geral)
* **Objetivo:** Incluir, consultar, alterar e inativar produtos líquidos produzidos pela Cervejaria BeboSim.
* **Pré-condições:** Usuário autenticado com permissão de gestão de produtos.
* **Pós-condições:** Produto criado, atualizado ou inativado no banco de dados com registro de auditoria.

**Fluxo Principal (FP — Incluir Produto):**
1. O ator acessa o menu **Cadastros > Produtos Líquidos** e aciona **"Novo Produto"**.
2. O sistema exibe o formulário de cadastro de produto.
3. O ator preenche: nome do produto (ex.: `Cerveja Branca`), quantidade em estoque inicial (ex.: `5000`), preço normal de venda atual único nacional (ex.: `R$ 4,50`), percentual de comissão sobre venda (ex.: `5,0%`) e fórmula de produção.
4. O ator aciona **"Salvar"**.
5. O sistema valida os campos obrigatórios, unicidade do nome e regras de domínio (`RN-01`: preço `> 0`, estoque `>= 0`, comissão entre `0%` e `100%`).
6. O sistema persiste o produto, registra o log de auditoria e exibe `"Produto cadastrado com sucesso."`.

**Fluxos Alternativos (FA):**
* **FA-01 (Consultar Produtos):** Na listagem inicial, o ator filtra por nome ou status (Ativo/Inativo) e visualiza os dados cadastrados.
* **FA-02 (Alterar Produto):** O ator seleciona um produto existente, edita os campos desejados (incluindo atualização do preço nacional único ou ajuste de estoque) e salva; o sistema valida `RN-01`, persiste a alteração e registra o preço anterior/novo no log de auditoria (`RNF-06`).
* **FA-03 (Inativar Produto):** O ator seleciona um produto e aciona **"Inativar"**; o sistema confirma a operação e altera o status para `Inativo`, impedindo sua seleção em novos pedidos sem apagar o histórico (`RN-12`).

**Fluxos de Exceção (FE):**
* **FE-01 (Nome Duplicado):** No passo 5, se já existir produto com o mesmo nome, o sistema bloqueia o salvamento e exibe `"Já existe um produto cadastrado com este nome."`.
* **FE-02 (Valores Inválidos):** Se preço `<= 0`, estoque `< 0` ou comissão `< 0` ou `> 100`, o sistema destaca o campo e exibe a mensagem específica de validação.
* **FE-03 (Campos Obrigatórios Vazios):** Se nome, preço, comissão ou fórmula não forem informados, o sistema impede o envio e destaca os campos obrigatórios.

---

### ECU-03: Gerenciar Unidades de Produção (Fábricas)

* **Requisito(s) Relacionado(s):** RF-02 | **Regras de Negócio:** RN-02, RN-12
* **Ator Principal:** Gerente Geral / Administrador
* **Objetivo:** Incluir, consultar, alterar e inativar unidades de produção (fábricas) da Cervejaria BeboSim.
* **Pré-condições:** Usuário autenticado com perfil Gerente Geral / Administrador.
* **Pós-condições:** Unidade de produção persistida ou atualizada no banco de dados.

**Fluxo Principal (FP — Incluir Unidade de Produção):**
1. O ator acessa **Cadastros > Unidades de Produção** e aciona **"Nova Unidade"**.
2. O sistema exibe o formulário da fábrica.
3. O ator informa: nome da unidade (ex.: `Unidade Bahia`), endereço completo, CNPJ (14 dígitos), área construída em m² (ex.: `12500,00`) e telefone de contato.
4. O ator aciona **"Salvar"**.
5. O sistema valida campos obrigatórios, o algoritmo de dígitos verificadores e a unicidade do CNPJ (`RN-02`), além de área construída `> 0`.
6. O sistema grava a unidade de produção e exibe `"Unidade de produção cadastrada com sucesso."`.

**Fluxos Alternativos (FA):**
* **FA-01 (Consultar / Filtrar Unidades):** O ator pesquisa unidades por nome, estado/endereço ou CNPJ.
* **FA-02 (Alterar Unidade):** O ator edita dados da unidade existente e salva mediante revalidação de `RN-02`.
* **FA-03 (Inativar Unidade):** O ator inativa uma unidade sem excluir registros históricos (`RN-12`).

**Fluxos de Exceção (FE):**
* **FE-01 (CNPJ Inválido):** No passo 5, se o CNPJ não tiver 14 dígitos ou falhar nos dígitos verificadores, o sistema exibe `"CNPJ inválido."`.
* **FE-02 (CNPJ Duplicado):** Se o CNPJ já pertencer a outra fábrica cadastrada, o sistema exibe `"CNPJ já cadastrado para outra unidade de produção."`.
* **FE-03 (Área Construída Inválida):** Se a área construída for `<= 0`, o sistema exibe `"A área construída deve ser maior que zero."`.

---

### ECU-04: Vincular Produtos às Unidades de Produção

* **Requisito(s) Relacionado(s):** RF-03 | **Regras de Negócio:** RN-03
* **Ator Principal:** Analista de Produção
* **Objetivo:** Gerenciar o relacionamento N:M definindo quais produtos são fabricados em cada unidade de produção.
* **Pré-condições:** Existência de ao menos um produto ativo (`ECU-02`) e uma unidade de produção ativa (`ECU-03`).
* **Pós-condições:** Matriz de produção produto × unidade atualizada no banco de dados.

**Fluxo Principal (FP — Associar Produto à Fábrica):**
1. O ator acessa **Produção > Grade de Produção por Unidade**.
2. O ator seleciona uma unidade de produção (ex.: `Unidade Espírito Santo`).
3. O sistema lista os produtos atualmente produzidos nessa unidade e disponibiliza a opção **"Vincular Produto"**.
4. O ator seleciona um ou mais produtos ativos (ex.: `Cerveja Branca`, `Água Mineral com Gás`, `Água Mineral sem Gás`, `Guaraná Normal`) e aciona **"Confirmar Vínculo"**.
5. O sistema verifica que não há duplicidade do par `(produto, unidade)` (`RN-03`).
6. O sistema grava os vínculos e atualiza a grade de produção exibida.

**Fluxos Alternativos (FA):**
* **FA-01 (Desvincular Produto da Fábrica):** O ator seleciona um vínculo existente e aciona **"Remover Vínculo"**; o sistema confirma e remove a associação da grade ativa.
* **FA-02 (Consulta Inversa — Fábricas por Produto):** O ator seleciona um produto (ex.: `Cerveja Branca`) e o sistema lista todas as unidades que o produzem (ex.: `Unidade Bahia` e `Unidade Espírito Santo`).

**Fluxos de Exceção (FE):**
* **FE-01 (Vínculo Duplicado):** Caso o produto já esteja vinculado à unidade selecionada, o sistema rejeita a inclusão duplicada e exibe `"Este produto já está associado à unidade de produção selecionada."`.
* **FE-02 (Produto ou Unidade Inativa):** Se o produto ou unidade estiver inativo, o sistema impede o vínculo e exibe `"Somente produtos e unidades ativos podem ser vinculados."`.

---

### ECU-05: Gerenciar Embalagens e Vínculo com Produtos

* **Requisito(s) Relacionado(s):** RF-04, RF-05 | **Regras de Negócio:** RN-04, RN-12
* **Ator Principal:** Analista de Produção
* **Objetivo:** Cadastrar/manter tipos de embalagem e gerenciar o relacionamento N:M entre produtos líquidos e embalagens.
* **Pré-condições:** Usuário autenticado com perfil Analista de Produção; para vínculo, existência de produto ativo.
* **Pós-condições:** Embalagem cadastrada/atualizada e/ou associação produto × embalagem persistida.

**Fluxo Principal (FP — Cadastrar Embalagem e Associar a Produtos):**
1. O ator acessa **Cadastros > Embalagens** e aciona **"Nova Embalagem"**.
2. O ator informa: nome (ex.: `Lata 350 ml`), descrição do tipo de material (ex.: `Alumínio`), custo unitário (ex.: `R$ 0,45`), volume (ex.: `350`) e unidade do volume (ex.: `ml`).
3. O ator aciona **"Salvar"**.
4. O sistema valida campos obrigatórios, custo `> 0`, volume `> 0` e unidade de volume válida (`RN-04`).
5. O sistema salva a embalagem e exibe a aba **"Produtos Compatíveis"**.
6. O ator seleciona os produtos que utilizam essa embalagem (ex.: `Cerveja Branca`, `Guaraná Normal`) e aciona **"Vincular"**.
7. O sistema valida ausência de duplicidade (`RN-04`) e grava os vínculos N:M.

**Fluxos Alternativos (FA):**
* **FA-01 (Alterar / Inativar Embalagem):** O ator edita o custo ou descrição de uma embalagem existente, ou a inativa logicamente (`RN-12`).
* **FA-02 (Associar Múltiplas Embalagens a um Produto):** A partir da tela do produto, o ator vincula múltiplas embalagens (ex.: `Garrafa Vidro 600 ml` e `Lata Alumínio 350 ml` para `Cerveja Branca`).

**Fluxos de Exceção (FE):**
* **FE-01 (Custo ou Volume Inválido):** Se custo `<= 0` ou volume `<= 0`, o sistema bloqueia o cadastro e exibe `"Custo e volume da embalagem devem ser maiores que zero."`.
* **FE-02 (Vínculo Produto × Embalagem Duplicado):** Se a embalagem já estiver associada ao produto, o sistema exibe `"Esta embalagem já está vinculada ao produto selecionado."`.

---

### ECU-06: Gerenciar Regiões e Equipes de Vendas

* **Requisito(s) Relacionado(s):** RF-06 | **Regras de Negócio:** RN-05, RN-12
* **Ator Principal:** Gerente Geral / Administrador
* **Objetivo:** Cadastrar regiões de atendimento e equipes de vendas, respeitando a regra de que cada equipe atende exclusivamente a uma região de forma imutável e uma região pode ter várias equipes.
* **Pré-condições:** Usuário autenticado como Gerente Geral.
* **Pós-condições:** Região e/ou equipe cadastrada com vínculo imutável à região.

**Fluxo Principal (FP — Cadastrar Equipe de Vendas):**
1. O ator acessa **Comercial > Equipes de Vendas** e aciona **"Nova Equipe"**.
2. O ator informa o nome da equipe (ex.: `Equipe Vitória Alpha`) e seleciona a região de atendimento dentre as regiões cadastradas (ex.: `Grande Vitória`).
3. O ator aciona **"Salvar"**.
4. O sistema valida o preenchimento do nome único da equipe e a existência da região ativa (`RN-05`).
5. O sistema grava a equipe vinculada definitivamente à região selecionada e exibe `"Equipe cadastrada com sucesso."`.

**Fluxos Alternativos (FA):**
* **FA-01 (Cadastrar Região):** Em **Comercial > Regiões**, o ator cadastra novas regiões (ex.: `Norte do ES`, `Sul de Minas Gerais`, `Grande Vitória`).
* **FA-02 (Cadastrar Múltiplas Equipes na Mesma Região):** O ator cadastra uma segunda equipe (ex.: `Equipe Vitória Beta`) selecionando a mesma região `Grande Vitória`; o sistema permite normalmente (`RN-05`).
* **FA-03 (Alterar Nome da Equipe):** Na edição de uma equipe existente, o campo **Região** é exibido em modo somente leitura; o ator pode alterar apenas o nome ou status.

**Fluxos de Exceção (FE):**
* **FE-01 (Tentativa de Alterar Região da Equipe):** Caso seja enviada requisição (UI ou API) tentando modificar a `id_regiao` de uma equipe já cadastrada, o sistema rejeita a operação (`HTTP 422 / erro de negócio`) e exibe `"Não é permitido alterar a região de uma equipe já cadastrada (RN-05)."`
* **FE-02 (Equipe sem Região ou Nome Duplicado):** Se nenhuma região for selecionada ou o nome da equipe já existir, o sistema impede o salvamento com mensagem específica.

---

### ECU-07: Gerenciar Funcionários (Vendedores e Gerentes)

* **Requisito(s) Relacionado(s):** RF-07 | **Regras de Negócio:** RN-06, RN-12
* **Ator Principal:** Gerente Geral / Administrador
* **Objetivo:** Incluir, consultar, alterar e inativar funcionários da cervejaria (vendedores e gerentes).
* **Pré-condições:** Usuário autenticado como Gerente Geral.
* **Pós-condições:** Cadastro do funcionário e seus múltiplos telefones persistidos no banco de dados.

**Fluxo Principal (FP — Incluir Funcionário):**
1. O ator acessa **RH / Comercial > Funcionários** e aciona **"Novo Funcionário"**.
2. O ator preenche: nome completo, papel/cargo (`Vendedor` ou `Gerente`), data de admissão, número da carteira de trabalho (CTPS), CPF, endereço residencial, e-mail de contato e um ou mais telefones de contato (ex.: celular e residencial).
3. O ator aciona **"Salvar"**.
4. O sistema valida todos os campos obrigatórios, dígitos verificadores e unicidade do CPF, unicidade da CTPS, formato de e-mail, data de admissão válida e existência de pelo menos um telefone (`RN-06`).
5. O sistema persiste o funcionário e seus telefones, exibindo `"Funcionário cadastrado com sucesso."`.

**Fluxos Alternativos (FA):**
* **FA-01 (Adicionar/Remover Telefones na Edição):** O ator pode adicionar múltiplos telefones ou remover telefones secundários, desde que permaneça ao menos um telefone válido.
* **FA-02 (Inativar Funcionário):** O ator inativa um funcionário desligado; seus registros históricos de equipes, gerências e pedidos são preservados (`RN-12`).

**Fluxos de Exceção (FE):**
* **FE-01 (CPF Inválido ou Duplicado):** Se o CPF falhar na validação de dígitos verificadores ou já existir, o sistema exibe `"CPF inválido"` ou `"CPF já cadastrado no sistema."`.
* **FE-02 (CTPS Duplicada ou Ausente):** Se a CTPS estiver vazia ou duplicada, o sistema rejeita o cadastro.
* **FE-03 (Sem Telefone ou E-mail Inválido):** Se nenhum telefone for adicionado ou o e-mail estiver malformado, o sistema bloqueia o salvamento.

---

### ECU-08: Gerenciar Histórico de Gerência de Equipes

* **Requisito(s) Relacionado(s):** RF-08 | **Regras de Negócio:** RN-07, RN-12
* **Ator Principal:** Gerente Geral / Administrador
* **Objetivo:** Designar gerentes para equipes de vendas, substituir gerentes encerrando a vigência anterior e consultar o histórico completo de gerência.
* **Pré-condições:** Existência de equipe ativa (`ECU-06`) e funcionário ativo com perfil/cargo Gerente (`ECU-07`).
* **Pós-condições:** Registro de histórico de gerência criado/encerrado de forma transacional e auditável.

**Fluxo Principal (FP — Designar ou Substituir Gerente da Equipe):**
1. O ator acessa **Comercial > Equipes > Histórico de Gerência** e seleciona uma equipe.
2. O sistema exibe o gerente atual (se houver) e a tabela cronológica de gestões anteriores (gerente, data início, data fim).
3. O ator aciona **"Designar / Trocar Gerente"**.
4. O ator seleciona o novo funcionário gerente e informa a data de início da nova gestão (e, se houver gerente atual, a data de fim da gestão anterior).
5. O ator aciona **"Confirmar"**.
6. Em transação única (`RNF-03`), o sistema valida que `data_fim_anterior >= data_inicio_anterior` e que a nova `data_inicio >= data_fim_anterior` (sem sobreposição — `RN-07`), encerra o registro vigente e insere o novo registro de gerência com `data_fim = NULL`.
7. O sistema atualiza a linha do tempo do histórico e exibe `"Gerência da equipe atualizada com sucesso."`.

**Fluxos Alternativos (FA):**
* **FA-01 (Primeira Designação de Gerente):** Caso a equipe ainda não possua gerente, o sistema exige apenas o funcionário e a `data_inicio`.
* **FA-02 (Consultar Histórico):** O ator visualiza todas as gestões passadas e a atual, com opção de filtro por período.

**Fluxos de Exceção (FE):**
* **FE-01 (Data de Fim Anterior à Data de Início):** Se `data_fim < data_inicio`, o sistema rejeita a transação e exibe `"A data de fim da gerência não pode ser anterior à data de início."`.
* **FE-02 (Sobreposição de Períodos / Dois Gerentes Simultâneos):** Caso a nova data de início sobreponha a vigência ativa anterior, o sistema bloqueia e exibe `"Não é permitido sobrepor períodos de gerência para a mesma equipe (RN-07)."`
* **FE-03 (Funcionário Inativo ou Não Gerente):** Se o funcionário selecionado estiver inativo ou não possuir perfil elegível, o sistema bloqueia a designação.

---

### ECU-09: Transferir Funcionário e Consultar Histórico de Equipes

* **Requisito(s) Relacionado(s):** RF-09 | **Regras de Negócio:** RN-08, RN-12
* **Ator Principal:** Gerente Geral / Administrador
* **Objetivo:** Alocar um funcionário em uma equipe, transferi-lo para outra equipe encerrando o vínculo anterior e consultar todo o seu histórico de alocação.
* **Pré-condições:** Existência de funcionário ativo (`ECU-07`) e ao menos duas equipes ativas (`ECU-06`) para transferência.
* **Pós-condições:** Vínculo anterior encerrado com `data_fim`, novo vínculo criado com `data_inicio` e histórico preservado integralmente.

**Fluxo Principal (FP — Transferir Funcionário entre Equipes):**
1. O ator acessa **RH / Comercial > Alocação de Equipes** e seleciona um funcionário.
2. O sistema exibe a equipe atual do funcionário e todo o seu histórico de equipes (equipe, região, data início, data fim).
3. O ator aciona **"Transferir de Equipe"**.
4. O ator seleciona a equipe de destino, informa a `data_fim` na equipe atual e a `data_inicio` na nova equipe.
5. O ator aciona **"Confirmar Transferência"**.
6. Em transação ACID (`RNF-03`), o sistema valida que a equipe de destino é diferente da atual, que `data_fim >= data_inicio_atual` e que `data_inicio_nova >= data_fim` (`RN-08`).
7. O sistema encerra o registro anterior, insere o novo registro de alocação sem alterar registros passados e exibe `"Transferência registrada com sucesso."`.

**Fluxos Alternativos (FA):**
* **FA-01 (Alocação Inicial):** Para um funcionário recém-admitido sem equipe, o ator seleciona a equipe inicial e a `data_inicio`.
* **FA-02 (Consultar Histórico por Equipe ou por Funcionário):** O ator consulta todos os funcionários que já passaram por uma equipe ou todas as equipes pelas quais um funcionário passou.

**Fluxos de Exceção (FE):**
* **FE-01 (Transferência para a Mesma Equipe):** Se a equipe de destino for igual à equipe atual, o sistema exibe `"O funcionário já está alocado nesta equipe."`.
* **FE-02 (Inconsistência de Datas):** Se `data_fim < data_inicio` do vínculo atual ou `data_inicio_nova < data_fim`, o sistema bloqueia e exibe `"Datas de transferência inconsistentes com o histórico atual."`.

---

### ECU-10: Gerenciar Clientes Pessoa Jurídica

* **Requisito(s) Relacionado(s):** RF-10 | **Regras de Negócio:** RN-02, RN-09, RN-12
* **Ator Principal:** Vendedor ou Gerente de Equipe
* **Objetivo:** Incluir, consultar, alterar e inativar clientes exclusivamente Pessoa Jurídica.
* **Pré-condições:** Usuário autenticado com perfil Vendedor, Gerente de Equipe ou Gerente Geral.
* **Pós-condições:** Cliente PJ cadastrado ou atualizado com CNPJ válido.

**Fluxo Principal (FP — Incluir Cliente PJ):**
1. O ator acessa **Comercial > Clientes** e aciona **"Novo Cliente"**.
2. O sistema exibe o formulário exclusivo para Pessoa Jurídica.
3. O ator preenche: razão social (ex.: `Distribuidora Atlântico Ltda`), CNPJ (14 dígitos), endereço completo, telefone e nome da pessoa de contato.
4. O ator aciona **"Salvar"**.
5. O sistema valida campos obrigatórios, a regra exclusiva de Pessoa Jurídica (`RN-09`) e o algoritmo/unicidade de CNPJ (`RN-02`).
6. O sistema salva o cliente e exibe `"Cliente Pessoa Jurídica cadastrado com sucesso."`.

**Fluxos Alternativos (FA):**
* **FA-01 (Consultar / Alterar Cliente):** O ator busca clientes por razão social ou CNPJ e pode atualizar endereço, telefone ou pessoa de contato.
* **FA-02 (Inativar Cliente):** O Gerente inativa um cliente; pedidos anteriores permanecem íntegros (`RN-12`).

**Fluxos de Exceção (FE):**
* **FE-01 (Tentativa de Cadastro de Pessoa Física / CPF):** Caso o ator informe um documento com 11 dígitos (CPF) ou tente cadastrar pessoa física, o sistema bloqueia imediatamente e exibe `"Somente Pessoas Jurídicas (CNPJ válido) podem ser cadastradas como clientes (RN-09)."`
* **FE-02 (CNPJ Inválido ou Duplicado):** Se o CNPJ tiver dígito verificador incorreto ou já existir no banco, o sistema exibe `"CNPJ inválido"` ou `"Já existe um cliente cadastrado com este CNPJ."`.

---

### ECU-11: Emitir Pedido de Venda

* **Requisito(s) Relacionado(s):** RF-11 | **Regras de Negócio:** RN-10, RN-11
* **Ator Principal:** Vendedor (Secundário: Gerente de Equipe em consulta/supervisão)
* **Objetivo:** Registrar um pedido de venda com um ou mais produtos e respectivas quantidades, aplicando preços vigentes (promocionais ou normais) e atualizando o estoque.
* **Pré-condições:** Vendedor autenticado e ativo; cliente PJ ativo cadastrado (`ECU-10`); produtos ativos com estoque disponível (`ECU-02`).
* **Pós-condições:** Pedido e seus itens persistidos com número único, estoque decrementado atomicamente e comissão calculada.

**Fluxo Principal (FP — Emitir Pedido de Venda):**
1. O ator acessa **Vendas > Novo Pedido**.
2. O sistema preenche automaticamente o vendedor logado, a data de emissão (data atual) e gera/sugere o número único do pedido.
3. O ator seleciona o cliente PJ ativo.
4. O ator seleciona um produto ativo e informa a quantidade vendida (ex.: `Cerveja Branca`, quantidade `100`), acionando **"Adicionar Item"**.
5. O sistema verifica se existe campanha publicitária vigente na data de emissão que contenha o produto (`RN-11`):
   * Se existir, aplica automaticamente o menor **preço promocional vigente**;
   * Caso contrário, aplica o **preço normal de venda atual**.
6. O sistema verifica a disponibilidade em estoque (`quantidade <= estoque_atual`) e exibe o subtotal do item.
7. O ator repete os passos 4 a 6 para incluir quantos produtos desejar no pedido.
8. O ator confere o valor total do pedido e a comissão estimada e aciona **"Finalizar Pedido"**.
9. Em transação ACID (`RNF-03`), o sistema revalida o estoque de todos os itens, decrementa o estoque de cada produto, salva o pedido e seus itens (`RN-10`) e exibe `"Pedido nº [X] emitido com sucesso."`.

**Fluxos Alternativos (FA):**
* **FA-01 (Remover ou Alterar Quantidade de Item antes da Finalização):** Antes do passo 8, o ator pode alterar a quantidade ou remover itens da lista do pedido, com recálculo imediato do total.
* **FA-02 (Consultar Pedidos Emitidos):** O vendedor ou gerente consulta pedidos por número, cliente, período ou vendedor.

**Fluxos de Exceção (FE):**
* **FE-01 (Pedido sem Itens):** Se o ator acionar "Finalizar Pedido" sem adicionar nenhum produto, o sistema exibe `"O pedido deve conter ao menos um produto."`.
* **FE-02 (Quantidade Inválida):** Se a quantidade informada for `<= 0` ou não inteira, o sistema exibe `"A quantidade vendida deve ser um número inteiro maior que zero."`.
* **FE-03 (Estoque Insuficiente):** Se `quantidade > estoque_disponivel` (no passo 6 ou na revalidação concorrente do passo 9), o sistema cancela/bloqueia o salvamento e exibe `"Estoque insuficiente para o produto [Nome]. Disponível: [X]."`
* **FE-04 (Produto Duplicado no Mesmo Pedido):** Se o ator tentar adicionar um produto já presente na lista de itens, o sistema impede duplicação ou solicita atualização da quantidade no item já listado.
* **FE-05 (Cliente Inativo ou Não Selecionado):** Se nenhum cliente PJ ativo for selecionado, o sistema bloqueia a finalização.

---

### ECU-12: Gerenciar Campanhas Publicitárias e Preços Promocionais

* **Requisito(s) Relacionado(s):** RF-12 | **Regras de Negócio:** RN-11, RN-12
* **Ator Principal:** Analista de Marketing (ou Gerente Geral)
* **Objetivo:** Cadastrar, manter e consultar campanhas publicitárias, seus períodos de vigência, garoto(a)-propaganda e os preços promocionais de cada produto participante.
* **Pré-condições:** Usuário autenticado com perfil Analista de Marketing ou Gerente Geral; produtos ativos cadastrados (`ECU-02`).
* **Pós-condições:** Campanha e tabela de produtos/preços promocionais gravadas; pedidos emitidos na vigência passam a usar os preços promocionais.

**Fluxo Principal (FP — Cadastrar Campanha Publicitária):**
1. O ator acessa **Marketing > Campanhas Publicitárias** e aciona **"Nova Campanha"**.
2. O ator preenche: nome da campanha (ex.: `Verão Refrescante BeboSim`), data de início, data de fim e nome do(a) garoto(a)-propaganda (ex.: `Ronaldinho`).
3. Na seção **Produtos da Campanha**, o ator seleciona um ou mais produtos ativos e informa o **preço promocional** de cada produto nesta campanha (ex.: `Cerveja Branca` de `R$ 4,50` por `R$ 3,80`).
4. O ator aciona **"Salvar Campanha"**.
5. O sistema valida: `data_fim >= data_inicio`, presença de pelo menos 1 produto na campanha, ausência de produto duplicado na mesma campanha e, para cada produto, `0 < preco_promocional < preco_normal_atual` (`RN-11`).
6. O sistema persiste a campanha e seus itens promocionais, grava log de auditoria (`RNF-06`) e exibe `"Campanha publicitária cadastrada com sucesso."`.

**Fluxos Alternativos (FA):**
* **FA-01 (Alterar Campanha Futura ou Vigente):** O ator pode incluir novos produtos ou ajustar datas válidas, com revalidação de `RN-11`.
* **FA-02 (Encerrar Campanha Antecipadamente):** O ator pode antecipar a `data_fim` de uma campanha ativa para a data atual, sem apagar o histórico de vendas realizadas durante sua vigência (`RN-12`).

**Fluxos de Exceção (FE):**
* **FE-01 (Data de Fim Anterior à Data de Início):** Se `data_fim < data_inicio`, o sistema bloqueia o salvamento e exibe `"A data de término da campanha deve ser maior ou igual à data de início."`.
* **FE-02 (Preço Promocional Inválido):** Se `preco_promocional <= 0` ou `preco_promocional >= preco_normal`, o sistema exibe `"O preço promocional deve ser maior que zero e inferior ao preço normal atual do produto."`.
* **FE-03 (Campanha sem Produtos ou sem Garoto-Propaganda):** Se nenhum produto for incluído ou o campo garoto(a)-propaganda estiver vazio, o sistema exibe mensagem de validação obrigatória.

---

### ECU-13: Consultar e Emitir Relatórios Gerenciais

* **Requisito(s) Relacionado(s):** RF-14 | **Regras de Negócio:** RN-01 a RN-12
* **Ator Principal:** Gerente Geral / Administrador (Secundário: Gerente de Equipe, Analista de Produção, Analista de Marketing conforme escopo do perfil)
* **Objetivo:** Gerar consultas consolidadas e relatórios gerenciais para acompanhamento operacional e estratégico da Cervejaria BeboSim.
* **Pré-condições:** Usuário autenticado com permissão de relatórios; dados cadastrados no sistema.
* **Pós-condições:** Relatório exibido em tela e/ou exportado em formato CSV/PDF.

**Fluxo Principal (FP — Gerar Relatório Gerencial):**
1. O ator acessa o menu **Relatórios**.
2. O ator escolhe o tipo de relatório desejado:
   * *Vendas e Comissões por Vendedor / Equipe / Região*;
   * *Estoque Atual e Catálogo de Produtos*;
   * *Grade de Produção (Produtos × Unidades de Produção)*;
   * *Histórico de Gerência e Alocação de Equipes*;
   * *Desempenho de Campanhas Publicitárias*.
3. O ator informa os filtros aplicáveis (período, região, equipe, fábrica ou produto) e aciona **"Gerar Relatório"**.
4. O sistema valida o intervalo de datas (se aplicável), executa a consulta dentro do limite de desempenho (`RNF-01 <= 5s`) e exibe os dados consolidados em tela.

**Fluxos Alternativos (FA):**
* **FA-01 (Exportar Relatório):** O ator aciona **"Exportar PDF"** ou **"Exportar CSV"**; o sistema gera e faz o download do arquivo com os mesmos dados filtrados.

**Fluxos de Exceção (FE):**
* **FE-01 (Período de Filtro Inválido):** Se `data_final < data_inicial`, o sistema exibe `"A data final do filtro não pode ser anterior à data inicial."`.
* **FE-02 (Nenhum Registro Encontrado):** Caso não existam dados para os filtros informados, o sistema exibe o estado vazio amigável `"Nenhum registro encontrado para os filtros selecionados."`.
* **FE-03 (Acesso Não Autorizado):** Se um Vendedor tentar acessar relatório restrito ao Gerente Geral via URL direta, o sistema retorna `HTTP 403` e exibe `"Acesso negado para o seu perfil."`.

---

## 6. Matriz de Rastreabilidade (RF → ECU)

| RF | Descrição Resumida | ECU Associado(s) |
| :--- | :--- | :--- |
| RF-01 | Manter Produtos Líquidos | ECU-02 |
| RF-02 | Manter Unidades de Produção (Fábricas) | ECU-03 |
| RF-03 | Associar Produtos a Unidades de Produção | ECU-04 |
| RF-04 | Manter Embalagens | ECU-05 |
| RF-05 | Associar Produtos a Embalagens | ECU-05 |
| RF-06 | Manter Regiões e Equipes de Vendas | ECU-06 |
| RF-07 | Manter Funcionários (Vendedores e Gerentes) | ECU-07 |
| RF-08 | Gerenciar Histórico de Gerência das Equipes | ECU-08 |
| RF-09 | Gerenciar Alocação e Histórico de Transferência | ECU-09 |
| RF-10 | Manter Clientes Pessoa Jurídica | ECU-10 |
| RF-11 | Emitir e Consultar Pedidos de Venda | ECU-11 |
| RF-12 | Manter Campanhas Publicitárias e Preços Promocionais | ECU-12 |
| RF-13 | Autenticação e Controle de Acesso por Perfil | ECU-01 |
| RF-14 | Emitir Relatórios Gerenciais e Consultas | ECU-13 |
