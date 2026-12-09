# Atividade 5 — Artefato 05: Especificação dos Roteiros de Teste Funcional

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
| **Artefato** | Artefato 05 (Template 05) — Especificação dos Roteiros de Teste |
| **Documentos Vinculados** | [Artefato 03 (Plano de Teste)](./03_artefato03_plano_de_teste.md) • [Artefato 04 (Cenários)](./04_artefato04_cenarios_de_teste.md) |
| **Versão / Data** | 1.0 — 2026 |

---

## 1. Objetivo do Artefato

Este documento apresenta os **Roteiros de Teste Funcional** (*Test Scripts / Test Procedures*) do sistema **BeboSim**. Cada roteiro detalha a sequência exata de passos operacionais que o analista de testes deve executar no ambiente de homologação (`HOM`) para validar os 30 cenários definidos no **Artefato 04 (`CEN-01` a `CEN-30`)**, especificando pré-condições, massa de dados sintética controlada, ações de interface/API e respostas esperadas do sistema.

---

## 2. Massa de Dados Base de Homologação (`seed_bebosim_hom.sql`)

> **Observação:** Todos os CPFs e CNPJs listados abaixo são **dados sintéticos de teste**, gerados exclusivamente para validação algorítmica de dígitos verificadores em ambiente isolado de homologação.

| Entidade | Dados Base Carregados / Utilizados |
| :--- | :--- |
| **Usuários de Teste** | `admin@bebosim.com.br` (Gerente Geral) • `producao@bebosim.com.br` (Analista de Produção) • `marketing@bebosim.com.br` (Analista de Marketing) • `gerente.es@bebosim.com.br` (Gerente de Equipe) • `vendedor1@bebosim.com.br` e `vendedor2@bebosim.com.br` (Vendedores) |
| **Produtos Líquidos** | `Cerveja Branca` (estoque `5000`, preço `R$ 4,50`, comissão `5%`) • `Cerveja Escura` (`3000`, `R$ 5,20`, `5%`) • `Guaraná Normal` (`4000`, `R$ 3,00`, `4%`) • `Guaraná Light` (`2500`, `R$ 3,20`, `4%`) • `Água Mineral com Gás` (`6000`, `R$ 2,00`, `3%`) • `Água Mineral sem Gás` (`6000`, `R$ 1,80`, `3%`) |
| **Unidades de Produção** | `Unidade Bahia` (CNPJ `57.841.290/0001-13`, área `12.500 m²`) • `Unidade Espírito Santo` (CNPJ `22.333.444/0001-81`, área `15.000 m²`) |
| **Embalagens** | `Lata Alumínio 350 ml` (Alumínio, `R$ 0,45`, `350 ml`) • `Garrafa PET 1,5 L` (Plástico, `R$ 0,60`, `1,5 L`) • `Garrafa Vidro 600 ml` (Vidro, `R$ 1,10`, `600 ml`) |
| **Regiões e Equipes** | Regiões: `Grande Vitória`, `Norte do ES`, `Sul de Minas Gerais` • Equipes: `Equipe Vitória Alpha`, `Equipe Vitória Beta`, `Equipe Norte ES` |
| **Funcionários** | `Carlos Mendes` (Gerente, CPF `123.456.789-09`, CTPS `100200-ES`) • `Ana Paula Souza` (Gerente, CPF `234.567.891-73`, CTPS `100201-ES`) • `João Pedro Lima` (Vendedor, CPF `345.678.912-28`, CTPS `100202-ES`) |
| **Clientes PJ** | `Distribuidora Atlântico Ltda` (CNPJ `33.444.555/0001-81`) • `Supermercados Litoral Sul S/A` (CNPJ `44.555.666/0001-81`) |

---

## 3. Roteiros de Teste Funcional (`ROT-01` a `ROT-13`)

---

### ROT-01: Autenticação, Logout e Bloqueio por Força Bruta

* **ECU / RF:** `ECU-01` / `RF-13`, `RNF-02` | **Cenários Cobertos:** `CEN-01`, `CEN-02`
* **Perfil:** Todos os usuários (foco em `vendedor1@bebosim.com.br` e `admin@bebosim.com.br`)
* **Pré-condições:** Ambiente `HOM` acessível em `https://hom.bebosim.local/login`; contas ativas e desbloqueadas.

| Passo | Ação do Testador | Resultado Esperado do Sistema |
| :---: | :--- | :--- |
| 1 | Acessar `https://hom.bebosim.local/login`. | Tela de autenticação exibida com campos E-mail, Senha e botão "Entrar". |
| 2 | Informar `vendedor1@bebosim.com.br` e senha válida; clicar em **"Entrar"**. | Autenticação aprovada; redirecionamento ao painel exibindo apenas menus permitidos ao Vendedor (`Clientes`, `Pedidos`); log de login gravado. |
| 3 | Acionar **"Sair"** (Logout). | Sessão encerrada, token invalidado e retorno à tela de login. |
| 4 | Informar `vendedor1@bebosim.com.br` e senha incorreta (`SenhaErrada1`) e clicar em **"Entrar"**; repetir por 4 vezes consecutivas. | Nas 4 tentativas, exibir mensagem genérica `"Credenciais inválidas. Verifique seu e-mail e senha."` sem indicar qual campo está errado. |
| 5 | Executar a 5ª tentativa consecutiva com senha incorreta. | Exibir `"Conta bloqueada temporariamente por excesso de tentativas. Tente novamente em 15 minutos."` e registrar `bloqueado_ate` no banco. |
| 6 | Imediatamente tentar login com a senha **correta** para `vendedor1@bebosim.com.br`. | Manter acesso bloqueado até expirar o prazo de 15 minutos. |

* **Pós-condições:** Desbloquear `vendedor1@bebosim.com.br` via script administrativo ou aguardar reset para os roteiros seguintes.

---

### ROT-02: Manutenção Completa de Produtos Líquidos

* **ECU / RF:** `ECU-02` / `RF-01` | **Regras:** `RN-01`, `RN-12`, `RNF-06` | **Cenários Cobertos:** `CEN-03`, `CEN-04`, `CEN-05`
* **Perfil:** Analista de Produção (`producao@bebosim.com.br`)
* **Pré-condições:** Usuário autenticado; base inicial sem o produto `Cerveja IPA Artesanal`.

| Passo | Ação do Testador | Resultado Esperado do Sistema |
| :---: | :--- | :--- |
| 1 | Navegar até **Cadastros > Produtos Líquidos** e clicar em **"Novo Produto"**. | Formulário exibido com campos Nome, Estoque, Preço Normal Nacional, % Comissão e Fórmula. |
| 2 | Preencher: Nome `Cerveja IPA Artesanal`, Estoque `1500`, Preço `R$ 8,90`, Comissão `6,5%`, Fórmula `Água, malte cevada, lúpulo cítrico, levedura` e clicar em **"Salvar"**. | Produto persistido com sucesso; mensagem `"Produto cadastrado com sucesso."` exibida; registro listado na grade. |
| 3 | Tentar cadastrar novo produto com o mesmo nome `Cerveja IPA Artesanal`. | Sistema bloqueia e exibe `"Já existe um produto cadastrado com este nome."`. |
| 4 | Tentar cadastrar produto `Teste Limite` com Preço `0,00`, Estoque `-1` e Comissão `100,01%`. | Sistema destaca todos os 3 campos e rejeita o salvamento conforme `RN-01`. |
| 5 | Abrir `Cerveja IPA Artesanal` em modo de edição, alterar Preço Normal de `R$ 8,90` para `R$ 9,20` e salvar. | Alteração salva; tabela de auditoria registra preço antigo (`8,90`), novo (`9,20`), usuário e timestamp (`RNF-06`). |
| 6 | Selecionar `Cerveja IPA Artesanal`, clicar em **"Inativar"** e confirmar. | Status alterado para `Inativo`; registro mantido no banco (exclusão lógica — `RN-12`) e oculto na seleção de novos pedidos. |

* **Pós-condições:** Produto de teste inativado sem impacto nos produtos base da BeboSim.

---

### ROT-03: Cadastro e Validação de Unidades de Produção (Fábricas)

* **ECU / RF:** `ECU-03` / `RF-02` | **Regras:** `RN-02`, `RN-12` | **Cenários Cobertos:** `CEN-06`, `CEN-07`
* **Perfil:** Gerente Geral (`admin@bebosim.com.br`)
* **Pré-condições:** Gerente Geral autenticado; `Unidade Bahia` (CNPJ `57.841.290/0001-13`) já cadastrada.

| Passo | Ação do Testador | Resultado Esperado do Sistema |
| :---: | :--- | :--- |
| 1 | Acessar **Cadastros > Unidades de Produção** e clicar em **"Nova Unidade"**. | Formulário de fábrica exibido. |
| 2 | Preencher: Nome `Unidade Espírito Santo`, Endereço `Rod. BR-101, Km 260, Serra/ES`, CNPJ `22.333.444/0001-81`, Área `15000`, Telefone `(27) 3218-7450` e clicar em **"Salvar"**. | Fábrica cadastrada com sucesso e visível na listagem. |
| 3 | Tentar cadastrar nova fábrica com CNPJ inválido `22.333.444/0001-99`. | Sistema rejeita o salvamento e exibe `"CNPJ inválido."`. |
| 4 | Tentar cadastrar nova fábrica com CNPJ já existente `57.841.290/0001-13` (`Unidade Bahia`). | Sistema rejeita o salvamento e exibe `"CNPJ já cadastrado para outra unidade de produção."`. |
| 5 | Tentar cadastrar fábrica com CNPJ válido e Área Construída `0`. | Sistema bloqueia e exibe `"A área construída deve ser maior que zero."`. |

* **Pós-condições:** `Unidade Bahia` e `Unidade Espírito Santo` disponíveis para o `ROT-04`.

---

### ROT-04: Associação N:M entre Produtos e Unidades de Produção

* **ECU / RF:** `ECU-04` / `RF-03` | **Regras:** `RN-03` | **Cenários Cobertos:** `CEN-08`, `CEN-09`
* **Perfil:** Analista de Produção (`producao@bebosim.com.br`)
* **Pré-condições:** Produtos base e unidades `Bahia` e `Espírito Santo` ativos.

| Passo | Ação do Testador | Resultado Esperado do Sistema |
| :---: | :--- | :--- |
| 1 | Acessar **Produção > Grade de Produção por Unidade** e selecionar `Unidade Bahia`. | Lista atual de produtos da Bahia exibida. |
| 2 | Vincular `Cerveja Branca` e `Cerveja Escura` à `Unidade Bahia` e confirmar. | Ambos os vínculos gravados e exibidos na grade da Bahia. |
| 3 | Selecionar `Unidade Espírito Santo` e vincular `Cerveja Branca`, `Água Mineral com Gás`, `Água Mineral sem Gás` e `Guaraná Normal`. | Quatro vínculos gravados com sucesso (comprovando relacionamento N:M). |
| 4 | Acessar a consulta inversa por produto e selecionar `Cerveja Branca`. | Sistema lista exatamente `Unidade Bahia` e `Unidade Espírito Santo`. |
| 5 | Selecionar `Unidade Bahia` novamente e tentar vincular `Cerveja Branca` pela segunda vez. | Sistema rejeita duplicidade e exibe `"Este produto já está associado à unidade de produção selecionada."` (`RN-03`). |

* **Pós-condições:** Matriz Produto × Fábrica fiel ao enunciado da Cervejaria BeboSim.

---

### ROT-05: Embalagens e Associação N:M com Produtos

* **ECU / RF:** `ECU-05` / `RF-04`, `RF-05` | **Regras:** `RN-04`, `RN-12` | **Cenários Cobertos:** `CEN-10`, `CEN-11`
* **Perfil:** Analista de Produção (`producao@bebosim.com.br`)
* **Pré-condições:** Analista autenticado; produtos `Cerveja Branca` e `Guaraná Normal` ativos.

| Passo | Ação do Testador | Resultado Esperado do Sistema |
| :---: | :--- | :--- |
| 1 | Acessar **Cadastros > Embalagens** e clicar em **"Nova Embalagem"**. | Formulário exibido com Nome, Material, Custo, Volume e Unidade de Volume. |
| 2 | Cadastrar `Lata Alumínio 350 ml` (Material: `Alumínio`, Custo: `0,45`, Volume: `350`, Unidade: `ml`) e `Garrafa PET 1,5 L` (Material: `Plástico`, Custo: `0,60`, Volume: `1,5`, Unidade: `L`). | Ambas as embalagens salvas com sucesso. |
| 3 | Na aba **Produtos Compatíveis** de `Lata Alumínio 350 ml`, vincular `Cerveja Branca` e `Guaraná Normal`. | Vínculos gravados (1 embalagem para N produtos). |
| 4 | Na tela de `Guaraná Normal`, vincular também `Garrafa PET 1,5 L`. | Vínculo gravado (1 produto em N embalagens). |
| 5 | Tentar cadastrar embalagem com Custo `0,00` ou Volume `-350`. | Sistema bloqueia e exibe `"Custo e volume da embalagem devem ser maiores que zero."`. |
| 6 | Tentar vincular novamente `Lata Alumínio 350 ml` a `Cerveja Branca`. | Sistema rejeita duplicidade conforme `RN-04`. |

* **Pós-condições:** Embalagens e vínculos N:M íntegros no banco de dados.

---

### ROT-06: Regiões e Equipes de Vendas (Imutabilidade de Região)

* **ECU / RF:** `ECU-06` / `RF-06` | **Regras:** `RN-05`, `RN-12` | **Cenários Cobertos:** `CEN-12`, `CEN-13`
* **Perfil:** Gerente Geral (`admin@bebosim.com.br`) + teste de API via Postman
* **Pré-condições:** Gerente Geral autenticado.

| Passo | Ação do Testador | Resultado Esperado do Sistema |
| :---: | :--- | :--- |
| 1 | Em **Comercial > Regiões**, cadastrar `Grande Vitória`, `Norte do ES` e `Sul de Minas Gerais`. | Três regiões persistidas com sucesso. |
| 2 | Em **Comercial > Equipes**, criar `Equipe Vitória Alpha` vinculada à região `Grande Vitória`. | Equipe criada com sucesso vinculada à região `Grande Vitória`. |
| 3 | Criar uma segunda equipe `Equipe Vitória Beta` selecionando a mesma região `Grande Vitória`. | Sistema permite múltiplas equipes simultâneas na mesma região (`RN-05`). |
| 4 | Abrir `Equipe Vitória Alpha` em modo de edição na interface web. | Campo **Região** exibido em modo somente leitura (*disabled/read-only*), permitindo alterar apenas nome/status. |
| 5 | Via Postman, enviar requisição `PUT /api/equipes/{id_alpha}` com payload tentando alterar `id_regiao` para `Norte do ES`. | API rejeita com `HTTP 422 Unprocessable Entity` e mensagem `"Não é permitido alterar a região de uma equipe já cadastrada (RN-05)."` Banco permanece inalterado. |

* **Pós-condições:** Regiões e equipes prontas para alocação de funcionários e gerentes.

---

### ROT-07: Cadastro e Validação de Funcionários (Vendedores e Gerentes)

* **ECU / RF:** `ECU-07` / `RF-07` | **Regras:** `RN-06`, `RN-12` | **Cenários Cobertos:** `CEN-14`, `CEN-15`
* **Perfil:** Gerente Geral (`admin@bebosim.com.br`)
* **Pré-condições:** Gerente Geral autenticado.

| Passo | Ação do Testador | Resultado Esperado do Sistema |
| :---: | :--- | :--- |
| 1 | Acessar **RH / Comercial > Funcionários** e clicar em **"Novo Funcionário"**. | Formulário exibido com seção dinâmica para múltiplos telefones. |
| 2 | Preencher: Nome `João Pedro Lima`, Cargo `Vendedor`, Admissão `10/01/2026`, CTPS `100202-ES`, CPF `345.678.912-28`, Endereço `Av. Vitória, 500`, E-mail `joao.lima@bebosim.com.br`, Telefones `(27) 99999-1111` (Celular) e `(27) 3222-1111` (Residencial) e salvar. | Funcionário e seus dois telefones salvos com sucesso. |
| 3 | Tentar cadastrar funcionário com CPF inválido `123.456.789-99`. | Sistema rejeita e exibe `"CPF inválido."`. |
| 4 | Tentar cadastrar funcionário com CPF já existente `345.678.912-28` ou CTPS `100202-ES`. | Sistema rejeita por duplicidade (`RN-06`). |
| 5 | Tentar cadastrar funcionário válido porém sem nenhum telefone informado. | Sistema bloqueia e exige ao menos um telefone de contato. |

* **Pós-condições:** Funcionários `Carlos Mendes`, `Ana Paula Souza` e `João Pedro Lima` disponíveis.

---

### ROT-08: Histórico de Gerência de Equipes

* **ECU / RF:** `ECU-08` / `RF-08` | **Regras:** `RN-07`, `RN-12` | **Cenários Cobertos:** `CEN-16`, `CEN-17`
* **Perfil:** Gerente Geral (`admin@bebosim.com.br`)
* **Pré-condições:** `Equipe Vitória Alpha` ativa; gerentes `Carlos Mendes` e `Ana Paula Souza` ativos.

| Passo | Ação do Testador | Resultado Esperado do Sistema |
| :---: | :--- | :--- |
| 1 | Acessar **Comercial > Equipes > Histórico de Gerência** e selecionar `Equipe Vitória Alpha`. | Tela de histórico exibida sem gerente ativo inicial. |
| 2 | Designar `Carlos Mendes` como gerente com `data_inicio = 01/03/2026` e confirmar. | Registro criado com `data_inicio = 01/03/2026` e `data_fim = NULL`. |
| 3 | Acionar **"Trocar Gerente"**, tentar encerrar `Carlos Mendes` com `data_fim = 25/02/2026` (anterior ao início). | Sistema rejeita e exibe `"A data de fim da gerência não pode ser anterior à data de início."` (`RN-07`). |
| 4 | Informar corretamente `data_fim = 31/05/2026` para `Carlos Mendes` e designar `Ana Paula Souza` com `data_inicio = 01/06/2026`; confirmar. | Transação concluída: histórico exibe 2 linhas — `Carlos Mendes (01/03/2026 a 31/05/2026)` e `Ana Paula Souza (01/06/2026 a Atual)`. |
| 5 | Verificar no banco/API tentativa de inserir segundo gerente ativo (`data_fim IS NULL`) para `Equipe Vitória Alpha`. | Banco/API bloqueia por restrição de unicidade de gerente ativo (`RN-07`). |

* **Pós-condições:** Histórico de gerência preservado com 2 períodos cronológicos íntegros.

---

### ROT-09: Alocação e Transferência de Funcionários entre Equipes

* **ECU / RF:** `ECU-09` / `RF-09` | **Regras:** `RN-08`, `RN-12` | **Cenários Cobertos:** `CEN-18`, `CEN-19`
* **Perfil:** Gerente Geral (`admin@bebosim.com.br`)
* **Pré-condições:** Vendedor `João Pedro Lima` ativo; `Equipe Vitória Alpha` e `Equipe Vitória Beta` ativas.

| Passo | Ação do Testador | Resultado Esperado do Sistema |
| :---: | :--- | :--- |
| 1 | Em **RH / Comercial > Alocação de Equipes**, alocar `João Pedro Lima` na `Equipe Vitória Alpha` com `data_inicio = 01/02/2026`. | Vínculo inicial registrado (`data_fim = NULL`). |
| 2 | Acionar **"Transferir de Equipe"** e selecionar a própria `Equipe Vitória Alpha`. | Sistema rejeita exibindo `"O funcionário já está alocado nesta equipe."`. |
| 3 | Selecionar `Equipe Vitória Beta`, informar `data_fim = 15/01/2026` (menor que `01/02/2026`). | Sistema bloqueia por inconsistência de datas (`RN-08`). |
| 4 | Informar `data_fim = 30/06/2026` na `Equipe Vitória Alpha` e `data_inicio = 01/07/2026` na `Equipe Vitória Beta`; confirmar. | Transferência concluída: histórico do funcionário exibe ambos os vínculos preservados integralmente (sem sobrescrita). |

* **Pós-condições:** Histórico completo de movimentação do funcionário persistido.

---

### ROT-10: Cadastro e Bloqueio de Pessoa Física em Clientes PJ

* **ECU / RF:** `ECU-10` / `RF-10` | **Regras:** `RN-02`, `RN-09`, `RN-12` | **Cenários Cobertos:** `CEN-20`, `CEN-21`
* **Perfil:** Vendedor (`vendedor1@bebosim.com.br`)
* **Pré-condições:** Vendedor autenticado; `Distribuidora Atlântico Ltda` (`33.444.555/0001-81`) já cadastrada.

| Passo | Ação do Testador | Resultado Esperado do Sistema |
| :---: | :--- | :--- |
| 1 | Acessar **Comercial > Clientes** e clicar em **"Novo Cliente"**. | Formulário exclusivo para Pessoa Jurídica exibido (campos Razão Social, CNPJ, Endereço, Telefone, Pessoa de Contato). |
| 2 | Preencher: Razão Social `Supermercados Litoral Sul S/A`, CNPJ `44.555.666/0001-81`, Endereço `Av. Nossa Sra. da Penha, 1200`, Telefone `(27) 3344-5566`, Contato `Mariana Costa` e salvar. | Cliente PJ salvo com sucesso e disponível na seleção de pedidos. |
| 3 | Tentar cadastrar cliente informando um CPF de Pessoa Física (`123.456.789-09`) no campo documento (e testar também via API `POST /api/clientes`). | Sistema rejeita tanto na UI quanto na API (`HTTP 422`) com mensagem `"Somente Pessoas Jurídicas (CNPJ válido) podem ser cadastradas como clientes (RN-09)."` |
| 4 | Tentar cadastrar cliente com CNPJ inválido (`44.555.666/0001-99`) e depois com CNPJ duplicado (`33.444.555/0001-81`). | Ambas as tentativas rejeitadas com mensagens específicas de CNPJ inválido e CNPJ duplicado (`RN-02`). |

* **Pós-condições:** Clientes PJ válidos prontos para emissão de pedidos no `ROT-11`.

---

### ROT-11: Emissão de Pedidos de Venda, Preço Promocional e Concorrência de Estoque

* **ECU / RF:** `ECU-11` / `RF-11` | **Regras:** `RN-10`, `RN-11`, `RNF-03` | **Cenários Cobertos:** `CEN-22`, `CEN-23`, `CEN-24`, `CEN-25`
* **Perfil:** Vendedor (`vendedor1@bebosim.com.br` e `vendedor2@bebosim.com.br`) + JMeter para concorrência
* **Pré-condições:** Clientes PJ ativos; `Cerveja Branca` (estoque `5000`, preço normal `R$ 4,50`, comissão `5%`); `Guaraná Normal` (estoque `4000`, preço normal `R$ 3,00`, comissão `4%`); sem campanha ativa inicialmente para o passo 2, e com campanha ativa cadastrada (`ROT-12`) para o passo 5.

| Passo | Ação do Testador | Resultado Esperado do Sistema |
| :---: | :--- | :--- |
| 1 | Acessar **Vendas > Novo Pedido**, selecionar `Distribuidora Atlântico Ltda` e clicar em **"Finalizar Pedido"** sem adicionar itens. | Sistema bloqueia e exibe `"O pedido deve conter ao menos um produto."`. |
| 2 | Adicionar `Cerveja Branca` (qtd `100`, preço normal `R$ 4,50`) e `Guaraná Normal` (qtd `50`, preço normal `R$ 3,00`); clicar em **"Finalizar Pedido"**. | Pedido emitido com número único; Total = `R$ 600,00` (`450 + 150`); Comissão = `R$ 28,50` (`22,50 + 6,00`); estoques atualizados para `4900` e `3950`. |
| 3 | Em novo pedido, tentar adicionar `Guaraná Light` com quantidade `0` e depois com quantidade `2501` (estoque = `2500`). | Sistema bloqueia quantidade `0` e rejeita `2501` exibindo estoque insuficiente (`Disponível: 2500`), sem alterar o banco. |
| 4 | **Concorrência (JMeter / 2 threads simultâneas):** Ajustar produto de teste para estoque exato `100` e disparar simultaneamente dois `POST /api/pedidos` de `80` unidades cada (`vendedor1` e `vendedor2`). | Exatamente 1 requisição retorna `HTTP 201` (estoque final = `20`) e a outra retorna `HTTP 409/422` por estoque insuficiente; zero ocorrências de estoque negativo (`RNF-03`). |
| 5 | Com campanha vigente ativa para `Cerveja Branca` a `R$ 3,80` (`ROT-12`), emitir pedido de `10` unidades de `Cerveja Branca`. | Sistema aplica automaticamente o preço promocional `R$ 3,80`, totalizando `R$ 38,00` e vinculando `id_campanha_aplicada` ao item (`RN-11`). |

* **Pós-condições:** Pedidos registrados com cálculos financeiros e saldos de estoque consistentes.

---

### ROT-12: Campanhas Publicitárias, Preços Promocionais e Sobreposição

* **ECU / RF:** `ECU-12` / `RF-12` | **Regras:** `RN-11`, `RN-12` | **Cenários Cobertos:** `CEN-26`, `CEN-27`, `CEN-28`
* **Perfil:** Analista de Marketing (`marketing@bebosim.com.br`)
* **Pré-condições:** Analista de Marketing autenticado; `Cerveja Branca` com preço normal `R$ 4,50` e `Guaraná Normal` com preço normal `R$ 3,00`.

| Passo | Ação do Testador | Resultado Esperado do Sistema |
| :---: | :--- | :--- |
| 1 | Acessar **Marketing > Campanhas Publicitárias** e clicar em **"Nova Campanha"**. | Formulário exibido com Nome, Data Início, Data Fim, Garoto(a)-Propaganda e grade de Produtos/Preços Promocionais. |
| 2 | Preencher: Nome `Verão BeboSim 2026`, Início `01/12/2026`, Fim `31/12/2026`, Garoto-Propaganda `Ronaldinho`, Produtos: `Cerveja Branca` (`R$ 3,80`) e `Guaraná Normal` (`R$ 2,50`); salvar. | Campanha cadastrada com sucesso e status `Ativa/Vigente`. |
| 3 | Tentar cadastrar campanha com `data_inicio = 20/12/2026` e `data_fim = 10/12/2026`. | Sistema rejeita exibindo `"A data de término da campanha deve ser maior ou igual à data de início."`. |
| 4 | Tentar cadastrar campanha para `Cerveja Branca` com preço promocional `R$ 4,50` (igual ao normal) e depois `R$ 5,00` (maior que o normal). | Ambas as tentativas bloqueadas conforme `RN-11` (`preco_promocional < preco_normal`). |
| 5 | Cadastrar segunda campanha vigente no mesmo período (`Festival de Verão`, Garoto-Propaganda `Neymar`) incluindo `Cerveja Branca` por `R$ 3,50`; emitir pedido teste para `Cerveja Branca`. | Sistema aplica automaticamente o menor preço promocional vigente (`R$ 3,50`) ao item do pedido (`RN-11`). |

* **Pós-condições:** Campanhas válidas registradas e integração com precificação de pedidos verificada.

---

### ROT-13: Relatórios Gerenciais, Exportação e Controle de Acesso (RBAC)

* **ECU / RF:** `ECU-13`, `ECU-01` / `RF-14`, `RF-13` | **Regras:** `RNF-01`, `RNF-02` | **Cenários Cobertos:** `CEN-29`, `CEN-30`
* **Perfil:** Gerente Geral (`admin@bebosim.com.br`) e Vendedor (`vendedor1@bebosim.com.br`)
* **Pré-condições:** Pedidos e históricos gerados nos roteiros `ROT-08`, `ROT-09` e `ROT-11`.

| Passo | Ação do Testador | Resultado Esperado do Sistema |
| :---: | :--- | :--- |
| 1 | Autenticado como Gerente Geral, acessar **Relatórios > Vendas e Comissões por Equipe/Região**, filtrar período válido e clicar em **"Gerar Relatório"**. | Relatório carregado em `<= 5 segundos` (`RNF-01`) exibindo totais consolidados idênticos à soma dos pedidos emitidos no `ROT-11`. |
| 2 | Acionar **"Exportar CSV"** e **"Exportar PDF"**. | Downloads concluídos sem erro; valores exportados coincidem 100% com a visualização em tela. |
| 3 | Informar `data_inicial = 31/12/2026` e `data_final = 01/12/2026` e acionar **"Gerar Relatório"**. | Sistema rejeita o filtro exibindo `"A data final do filtro não pode ser anterior à data inicial."`. |
| 4 | Autenticar-se como `vendedor1@bebosim.com.br` e tentar acessar diretamente a URL `/relatorios/gerencia-consolidado` (e o endpoint `GET /api/relatorios/gerencia-consolidado`). | Sistema retorna `HTTP 403 Forbidden` e exibe `"Acesso negado para o seu perfil."` (`RNF-02`). |

* **Pós-condições:** Validação funcional ponta a ponta de todos os 13 ECUs concluída.

---

## 4. Rastreabilidade Roteiros × Cenários × ECUs

| Roteiro | ECU | Cenários Cobertos | RF(s) |
| :--- | :--- | :--- | :--- |
| ROT-01 | ECU-01 | CEN-01, CEN-02 | RF-13 |
| ROT-02 | ECU-02 | CEN-03, CEN-04, CEN-05 | RF-01 |
| ROT-03 | ECU-03 | CEN-06, CEN-07 | RF-02 |
| ROT-04 | ECU-04 | CEN-08, CEN-09 | RF-03 |
| ROT-05 | ECU-05 | CEN-10, CEN-11 | RF-04, RF-05 |
| ROT-06 | ECU-06 | CEN-12, CEN-13 | RF-06 |
| ROT-07 | ECU-07 | CEN-14, CEN-15 | RF-07 |
| ROT-08 | ECU-08 | CEN-16, CEN-17 | RF-08 |
| ROT-09 | ECU-09 | CEN-18, CEN-19 | RF-09 |
| ROT-10 | ECU-10 | CEN-20, CEN-21 | RF-10 |
| ROT-11 | ECU-11 | CEN-22, CEN-23, CEN-24, CEN-25 | RF-11 |
| ROT-12 | ECU-12 | CEN-26, CEN-27, CEN-28 | RF-12 |
| ROT-13 | ECU-13 | CEN-29, CEN-30 | RF-14, RF-13 |

---

## 5. Próximo Passo

Os procedimentos descritos nestes 13 roteiros são decompostos em entradas específicas, resultados esperados e registros de execução no **[Artefato 06 — Especificação de Casos de Teste Derivados de Casos de Uso](./06_artefato06_casos_de_teste.md)**.
