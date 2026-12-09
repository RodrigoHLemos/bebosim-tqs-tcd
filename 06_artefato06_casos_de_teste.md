# Atividade 6 — Artefato 06: Especificação de Casos de Teste Derivados de Casos de Uso (ECU)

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
| **Artefato** | Artefato 06 (Template 06) — Especificação de Casos de Teste Derivados de ECU |
| **Documentos Vinculados** | [Artefato 02 (ECU)](./02_artefato02_casos_de_uso.md) • [Artefato 04 (Cenários)](./04_artefato04_cenarios_de_teste.md) • [Artefato 05 (Roteiros)](./05_artefato05_roteiro_de_teste.md) |
| **Versão / Data** | 1.0 — 2026 |

---

## 1. Objetivo e Metodologia de Derivação

Este documento especifica os **35 Casos de Teste Funcional (`CT-01` a `CT-35`)** do sistema **BeboSim**, derivados sistematicamente dos 13 Casos de Uso ([Artefato 02](./02_artefato02_casos_de_uso.md)) segundo a técnica de **Teste Baseado em Casos de Uso (*Use Case Testing*)**, combinada com **Partição de Equivalência (PE)**, **Análise de Valor Limite (AVL)** e **Tabela de Decisão**.

### Processo de Derivação Aplicado
1. **Extração de Caminhos por ECU:** Para cada `ECU-01` a `ECU-13`, foram mapeados o Fluxo Principal (`FP`), os Fluxos Alternativos (`FA`) relevantes e todos os Fluxos de Exceção (`FE`).
2. **Definição de Variáveis e Fronteiras:** Identificação das entradas críticas sujeitas às Regras de Negócio (`RN-01` a `RN-12`) e seleção de valores representativos válidos, inválidos e de fronteira (ex.: comissão `100,01%`, estoque `2501/2500`, preço promocional igual ao normal, 5ª tentativa de login).
3. **Execução Controlada (Simulação Acadêmica de Homologação):** Os registros de **Resultado Obtido** e **Status** abaixo representam a simulação controlada de dois ciclos de homologação sobre o estudo de caso BeboSim:
   * **Ciclo 1 (`v1.0-rc1`):** Execução inicial dos 35 casos, identificando **5 defeitos realistas (`DEF-01` a `DEF-05`)** e **30 aprovações (85,7%)**.
   * **Ciclo 2 (`v1.0-rc2` — Reteste e Regressão):** Reexecução após correção dos defeitos pela Avalon, alcançando **35 aprovações (100,0%)**.

---

## 2. Especificação e Registro de Execução dos Casos de Teste (`CT-01` a `CT-35`)

> **Formato compatível com o Template Modelo do TCD (Seção 5)**, enriquecido com rastreabilidade ao ECU, Fluxo, Cenário, Roteiro e Técnica de Teste.

| ID | ECU / Fluxo | CEN / ROT | Técnica | Caso de Teste | Entrada | Resultado Esperado | Resultado Obtido (Ciclo 1 — `v1.0-rc1`) | Status (Ciclo 1) | Status (Ciclo 2) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :---: | :---: |
| **CT-01** | ECU-01 (FP) | CEN-01 / ROT-01 | Use Case / PE | Login com credenciais válidas (Vendedor) | E-mail `vendedor1@bebosim.com.br` e senha válida | Sistema autentica, grava log e exibe painel restrito ao perfil Vendedor (`Clientes`, `Pedidos`) | Sistema autenticou e exibiu apenas os menus do perfil Vendedor | **Aprovado** | Aprovado |
| **CT-02** | ECU-01 (FE-01) | CEN-02 / ROT-01 | PE (Inválida) | Login com senha incorreta (1ª tentativa) | E-mail `vendedor1@bebosim.com.br` e senha `SenhaErrada1` | Sistema nega acesso e exibe mensagem genérica `"Credenciais inválidas."` | Sistema negou acesso com mensagem genérica conforme esperado | **Aprovado** | Aprovado |
| **CT-03** | ECU-01 (FE-02) | CEN-02 / ROT-01 | AVL (Limite 5) | Bloqueio temporário na 5ª tentativa falha consecutiva | 5 tentativas consecutivas com senha errada + 6ª tentativa com senha correta | Na 5ª falha, bloqueia conta por 15 min e recusa a 6ª tentativa mesmo com senha válida | Conta bloqueada na 5ª tentativa e 6ª tentativa recusada durante o bloqueio | **Aprovado** | Aprovado |
| **CT-04** | ECU-02 (FP) | CEN-03 / ROT-02 | Use Case / PE | Cadastro de produto líquido válido | Nome `Cerveja IPA Artesanal`, Estoque `1500`, Preço `8,90`, Comissão `6,5%`, Fórmula preenchida | Produto gravado com preço único nacional e exibido na listagem | Produto gravado com sucesso e exibido na grade | **Aprovado** | Aprovado |
| **CT-05** | ECU-02 (FA-02/03) | CEN-04 / ROT-02 | Use Case | Alteração de preço nacional (auditoria) e inativação lógica | Alterar preço para `9,20`; em seguida acionar `"Inativar"` | Preço atualizado com log de auditoria (`RNF-06`); registro inativado logicamente (`RN-12`) | Preço atualizado com log auditável e produto marcado como inativo sem exclusão física | **Aprovado** | Aprovado |
| **CT-06** | ECU-02 (FE-01) | CEN-05 / ROT-02 | PE (Inválida) | Rejeição de produto com nome duplicado | Nome `Cerveja IPA Artesanal` (já existente) e demais campos válidos | Sistema bloqueia e exibe `"Já existe um produto cadastrado com este nome."` | Sistema bloqueou o salvamento exibindo a mensagem esperada | **Aprovado** | Aprovado |
| **CT-07** | ECU-02 (FE-02) | CEN-05 / ROT-02 | AVL | Valor limite em preço, estoque e comissão (`RN-01`) | Nome `Teste Limite`, Preço `0,00`, Estoque `-1`, Comissão `100,01%` | Sistema rejeita todos os 3 campos com mensagens claras de domínio | Sistema rejeitou os 3 campos fora do domínio conforme `RN-01` | **Aprovado** | Aprovado |
| **CT-08** | ECU-03 (FP) | CEN-06 / ROT-03 | Use Case / PE | Cadastro de unidade de produção (fábrica) válida | Nome `Unidade Espírito Santo`, Endereço Serra/ES, CNPJ `22.333.444/0001-81`, Área `15000`, Tel `(27) 3218-7450` | Fábrica salva com sucesso e listada | Fábrica cadastrada e exibida na listagem | **Aprovado** | Aprovado |
| **CT-09** | ECU-03 (FE-01/02) | CEN-07 / ROT-03 | PE (Inválida) | Rejeição de fábrica com CNPJ inválido ou duplicado | (a) CNPJ `22.333.444/0001-99` (DV inválido); (b) CNPJ `57.841.290/0001-13` (já usado na Bahia) | Rejeita ambos indicando CNPJ inválido e CNPJ duplicado (`RN-02`) | Ambos rejeitados com mensagens distintas e sem gravação no banco | **Aprovado** | Aprovado |
| **CT-10** | ECU-04 (FP/FA-02) | CEN-08 / ROT-04 | Use Case | Associação N:M Produto × Fábrica (Bahia e ES) e consulta inversa | Bahia: `Cerveja Branca`, `Cerveja Escura`; ES: `Cerveja Branca`, `Água c/ Gás`, `Água s/ Gás`, `Guaraná Normal` | Vínculos gravados; consulta inversa de `Cerveja Branca` lista Bahia e ES | Todos os vínculos N:M salvos e consulta inversa exibiu exatamente Bahia e ES | **Aprovado** | Aprovado |
| **CT-11** | ECU-04 (FE-01) | CEN-09 / ROT-04 | PE (Inválida) | Bloqueio de associação duplicada Produto × Fábrica | Vincular novamente `Cerveja Branca` à `Unidade Bahia` | Sistema bloqueia duplicidade exibindo mensagem de `RN-03` | Sistema impediu duplicidade preservando chave composta única | **Aprovado** | Aprovado |
| **CT-12** | ECU-05 (FP/FA-02) | CEN-10 / ROT-05 | Use Case | Cadastro de embalagens e vínculo N:M com produtos | `Lata 350 ml` (Alumínio, `0,45`) → `Cerveja Branca` e `Guaraná Normal`; `PET 1,5 L` (Plástico, `0,60`) → `Guaraná Normal` | Embalagens e vínculos N:M gravados corretamente (`RN-04`) | Embalagens cadastradas e vínculos N:M persistidos corretamente | **Aprovado** | Aprovado |
| **CT-13** | ECU-05 (FE-01/02) | CEN-11 / ROT-05 | AVL / PE | Rejeição de embalagem com custo/volume `<= 0` ou vínculo duplicado | (a) Custo `0,00`, Volume `-350`; (b) Re-vincular `Lata 350 ml` a `Cerveja Branca` | Sistema bloqueia valores inválidos e vínculo duplicado (`RN-04`) | Ambas as tentativas foram bloqueadas corretamente | **Aprovado** | Aprovado |
| **CT-14** | ECU-06 (FP/FA-02) | CEN-12 / ROT-06 | Use Case | Cadastro de região e múltiplas equipes simultâneas na mesma região | Região `Grande Vitória`; Equipes `Vitória Alpha` e `Vitória Beta` na mesma região | Ambas as equipes criadas simultaneamente na região `Grande Vitória` (`RN-05`) | Região e ambas as equipes criadas e vinculadas com sucesso | **Aprovado** | Aprovado |
| **CT-15** | ECU-06 (FA-03) | CEN-13 / ROT-06 | Use Case | Edição de equipe na UI mantendo campo Região bloqueado | Abrir `Equipe Vitória Alpha` em edição e alterar apenas o nome | Campo Região aparece somente leitura; apenas o nome é atualizado | Campo Região exibido bloqueado e nome atualizado corretamente | **Aprovado** | Aprovado |
| **CT-16** | ECU-06 (FE-01) | CEN-13 / ROT-06 | PE (Segurança/API) | Tentativa de alterar região da equipe via API (`RN-05`) | `PUT /api/equipes/{id_alpha}` alterando `id_regiao` de `Grande Vitória` para `Norte do ES` | API retorna `HTTP 422` rejeitando alteração de região (`RN-05`); banco inalterado | **FALHA (`DEF-01`):** API retornou `HTTP 200` e atualizou `id_regiao` no banco por ausência de validação no serviço/trigger | **Reprovado** | **Aprovado** |
| **CT-17** | ECU-07 (FP) | CEN-14 / ROT-07 | Use Case / PE | Cadastro de funcionário com múltiplos telefones | `João Pedro Lima`, Vendedor, Admissão `10/01/2026`, CTPS `100202-ES`, CPF `345.678.912-28`, 2 telefones | Funcionário e ambos os telefones gravados com sucesso (`RN-06`) | Funcionário e 2 telefones salvos e exibidos no perfil | **Aprovado** | Aprovado |
| **CT-18** | ECU-07 (FE-01/03) | CEN-15 / ROT-07 | PE (Inválida) | Rejeição de funcionário com CPF inválido/duplicado ou sem telefone | (a) CPF `123.456.789-99`; (b) CPF `345.678.912-28`; (c) Lista de telefones vazia | Sistema bloqueia os 3 casos conforme `RN-06` | Todos os 3 casos inválidos foram rejeitados com mensagens específicas | **Aprovado** | Aprovado |
| **CT-19** | ECU-08 (FP) | CEN-16 / ROT-08 | Use Case | Designação e troca de gerente preservando histórico | `Carlos Mendes` (`01/03/2026` a `31/05/2026`) → `Ana Paula Souza` (`01/06/2026` a Atual) em `Vitória Alpha` | Encerra gestão anterior e cria nova mantendo 2 registros no histórico (`RN-07`) | Histórico exibiu ambos os períodos intactos e apenas 1 gerente ativo | **Aprovado** | Aprovado |
| **CT-20** | ECU-08 (FE-01) | CEN-17 / ROT-08 | AVL (Datas) | Bloqueio de `data_fim` anterior à `data_inicio` na gerência | `Carlos Mendes` iniciado em `01/03/2026`; tentar encerrar com `data_fim = 28/02/2026` | Sistema bloqueia e exibe `"A data de fim da gerência não pode ser anterior à data de início."` | **FALHA (`DEF-02`):** Sistema aceitou `28/02/2026` e gravou período negativo no histórico de gerência | **Reprovado** | **Aprovado** |
| **CT-21** | ECU-09 (FP) | CEN-18 / ROT-09 | Use Case | Alocação e transferência de funcionário preservando histórico | `João Pedro Lima`: `Vitória Alpha` (`01/02/2026` a `30/06/2026`) → `Vitória Beta` (`01/07/2026` a Atual) | Encerra vínculo anterior e cria novo sem apagar ou sobrescrever histórico (`RN-08`) | Ambos os registros de equipe preservados e consultáveis corretamente | **Aprovado** | Aprovado |
| **CT-22** | ECU-09 (FE-01/02) | CEN-19 / ROT-09 | PE / AVL | Bloqueio de transferência para mesma equipe ou datas inconsistentes | (a) Destino = `Vitória Alpha` (equipe atual); (b) `data_fim = 15/01/2026` (`< 01/02/2026`) | Sistema rejeita ambos os casos preservando o vínculo atual (`RN-08`) | Ambos os casos bloqueados com mensagens adequadas | **Aprovado** | Aprovado |
| **CT-23** | ECU-10 (FP) | CEN-20 / ROT-10 | Use Case / PE | Cadastro de cliente Pessoa Jurídica válido | `Supermercados Litoral Sul S/A`, CNPJ `44.555.666/0001-81`, endereço, telefone, contato `Mariana Costa` | Cliente PJ salvo com sucesso e disponível em pedidos (`RN-09`) | Cliente PJ salvo e listado na emissão de pedidos | **Aprovado** | Aprovado |
| **CT-24** | ECU-10 (FE-01/02) | CEN-21 / ROT-10 | PE (Inválida) | Bloqueio de Pessoa Física (CPF) e rejeição de CNPJ com DV inválido | (a) CPF `123.456.789-09` (11 dígitos); (b) CNPJ `44.555.666/0001-99` (14 dígitos, DV errado) | Rejeita ambos: bloqueia PF (`RN-09`) e rejeita CNPJ com dígito verificador inválido (`RN-02`) | **FALHA (`DEF-03`):** Rejeitou o CPF (a), porém **aceitou** o CNPJ `44.555.666/0001-99` (b) por validar apenas o tamanho (14 dígitos) sem o algoritmo Módulo 11 | **Reprovado** | **Aprovado** |
| **CT-25** | ECU-11 (FP) | CEN-22 / ROT-11 | Use Case | Emissão de pedido multiproduto com preço normal e baixa de estoque | Cliente `Atlântico Ltda`; `Cerveja Branca` (100 × `R$ 4,50`, 5%) + `Guaraná Normal` (50 × `R$ 3,00`, 4%) | Pedido salvo; Total `R$ 600,00`; Comissão `R$ 28,50`; estoques baixados para `4900` e `3950` | Pedido emitido, total `R$ 600,00`, comissão `R$ 28,50` e estoques corretos | **Aprovado** | Aprovado |
| **CT-26** | ECU-11 (FP+RN-11) | CEN-23 / ROT-11 | Tabela Decisão | Emissão de pedido aplicando preço promocional de campanha vigente | Campanha ativa (`Cerveja Branca` a `R$ 3,80`); emitir pedido de `10` unidades na data vigente | Aplica `R$ 3,80` automaticamente; Total `R$ 38,00`; referencia campanha no item (`RN-11`) | Preço promocional `R$ 3,80` aplicado automaticamente com vínculo da campanha | **Aprovado** | Aprovado |
| **CT-27** | ECU-11 (FE-01/02) | CEN-24 / ROT-11 | PE / AVL | Bloqueio de pedido sem itens e de item com quantidade `0` | (a) Finalizar pedido com 0 itens; (b) Adicionar item com quantidade `0` | Sistema rejeita ambos os casos conforme `RN-10` | Ambos os casos bloqueados com mensagens claras | **Aprovado** | Aprovado |
| **CT-28** | ECU-11 (FE-03) | CEN-24 / ROT-11 | AVL (Limite +1) | Bloqueio de pedido com quantidade acima do estoque disponível | `Guaraná Light` (estoque `2500`); tentar emitir pedido com quantidade `2501` | Sistema bloqueia exibindo estoque insuficiente (`Disponível: 2500`); estoque permanece `2500` | Pedido bloqueado corretamente e estoque permaneceu em `2500` | **Aprovado** | Aprovado |
| **CT-29** | ECU-11 (FE-03) | CEN-25 / ROT-11 | Concorrência ACID | Dois pedidos simultâneos disputando o mesmo saldo de estoque | Produto com estoque `100`; 2 requisições simultâneas (`vendedor1` e `vendedor2`) pedindo `80` unidades cada | Apenas 1 pedido confirmado (`HTTP 201`, estoque final `20`); o 2º rejeitado (`HTTP 409/422`) | **FALHA (`DEF-04`):** Ambos retornaram `HTTP 201` por condição de corrida (*lost update*), deixando estoque em **`-60`** | **Reprovado** | **Aprovado** |
| **CT-30** | ECU-12 (FP) | CEN-26 / ROT-12 | Use Case | Cadastro de campanha publicitária válida com garoto-propaganda | Nome `Verão BeboSim 2026`, `01/12/2026` a `31/12/2026`, Garoto `Ronaldinho`, `Cerveja Branca` (`3,80`), `Guaraná Normal` (`2,50`) | Campanha salva com produtos e preços promocionais válidos (`RN-11`) | Campanha e preços promocionais gravados com sucesso | **Aprovado** | Aprovado |
| **CT-31** | ECU-12 (FE-02) | CEN-27 / ROT-12 | AVL (Limite =) | Rejeição de preço promocional igual ao preço normal (`RN-11`) | `Cerveja Branca` (preço normal `R$ 4,50`); informar `preco_promocional = R$ 4,50` | Sistema rejeita pois `preco_promocional` deve ser **estritamente menor** que `preco_normal` | **FALHA (`DEF-05`):** Sistema bloqueou `R$ 5,00`, mas **aceitou `R$ 4,50`** (validação usou `<=` em vez de `<`) | **Reprovado** | **Aprovado** |
| **CT-32** | ECU-12 (FE-01) | CEN-27 / ROT-12 | AVL (Datas) | Rejeição de campanha com `data_fim < data_inicio` | `data_inicio = 20/12/2026`, `data_fim = 10/12/2026` | Sistema rejeita exibindo `"A data de término da campanha deve ser maior ou igual à data de início."` | Sistema rejeitou o período invertido conforme esperado | **Aprovado** | Aprovado |
| **CT-33** | ECU-12 + ECU-11 | CEN-28 / ROT-12 | Tabela Decisão | Sobreposição de duas campanhas ativas — aplicação do menor preço | Duas campanhas ativas para `Cerveja Branca`: `R$ 3,80` (`Ronaldinho`) e `R$ 3,50` (`Neymar`); emitir pedido | Sistema seleciona automaticamente o menor preço vigente (`R$ 3,50`) (`RN-11`) | Item faturado corretamente a `R$ 3,50` vinculado à campanha `Festival de Verão` | **Aprovado** | Aprovado |
| **CT-34** | ECU-13 (FP/FA-01) | CEN-29 / ROT-13 | Use Case / Desempenho | Emissão e exportação CSV/PDF de relatório gerencial | Gerente Geral filtra período válido em *Vendas e Comissões por Equipe/Região* e exporta CSV e PDF | Relatório gerado em `<= 5s` (`RNF-01`) com somas exatas; CSV e PDF idênticos à tela | Relatório gerado em `1,4s` com totais exatos e exportação CSV/PDF íntegra | **Aprovado** | Aprovado |
| **CT-35** | ECU-13 (FE-01/03) | CEN-30 / ROT-13 | PE / Segurança | Filtro de período invertido e bloqueio RBAC para perfil Vendedor | (a) Gerente informa `31/12/2026` a `01/12/2026`; (b) Vendedor acessa `GET /api/relatorios/gerencia-consolidado` | (a) Rejeita período invertido; (b) Retorna `HTTP 403 Forbidden` (`RNF-02`) | Período invertido rejeitado e endpoint restrito retornou `HTTP 403` para o Vendedor | **Aprovado** | Aprovado |

---

## 3. Registro de Defeitos Encontrados no Ciclo 1 (`v1.0-rc1`)

| ID Defeito | CT Origem | ECU / RN Violada | Severidade | Resumo do Defeito | Causa Raiz Identificada | Correção Aplicada (`v1.0-rc2`) | Status Final |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- | :---: |
| **DEF-01** | CT-16 | ECU-06 / RN-05 | **S2 — Alta** | Endpoint `PUT /api/equipes/{id}` permitiu alterar `id_regiao` de equipe existente | Validação existia apenas no campo desabilitado do frontend | Adicionada validação no backend (`HTTP 422`) + trigger `BEFORE UPDATE` no PostgreSQL | **Fechado** (Retestado) |
| **DEF-02** | CT-20 | ECU-08 / RN-07 | **S2 — Alta** | Aceitou `data_fim` de gerência anterior à `data_inicio` | Falta de verificação `data_fim >= data_inicio` no serviço e constraint `CHECK` ausente | Implementada validação de datas no serviço + `CHECK (data_fim IS NULL OR data_fim >= data_inicio)` | **Fechado** (Retestado) |
| **DEF-03** | CT-24 | ECU-10 / RN-02, RN-09 | **S1 — Crítica** | Cadastro de cliente PJ aceitou CNPJ de 14 dígitos com dígito verificador inválido | Validador verificava apenas regex `\d{14}` sem cálculo Módulo 11 | Unificado o validador de CNPJ Módulo 11 (já usado em Fábricas) na entidade `CLIENTE_PJ` | **Fechado** (Retestado) |
| **DEF-04** | CT-29 | ECU-11 / RN-10, RNF-03 | **S1 — Crítica** | Pedidos simultâneos geraram estoque negativo (`-60`) por condição de corrida | Leitura de estoque sem bloqueio pessimista na transação de pedido | Implementado `SELECT ... FOR UPDATE` no item de estoque + `CHECK (quantidade_estoque >= 0)` | **Fechado** (Retestado) |
| **DEF-05** | CT-31 | ECU-12 / RN-11 | **S2 — Alta** | Campanha permitiu `preco_promocional` igual ao `preco_normal` (`R$ 4,50`) | Condição escrita como `preco_promocional <= preco_normal` em vez de `<` | Corrigido operador relacional para estritamente menor (`<`) + teste unitário de limite | **Fechado** (Retestado) |

---

## 4. Sumário Quantitativo de Execução

| Métrica | Ciclo 1 (`v1.0-rc1`) | Ciclo 2 (`v1.0-rc2` — Reteste + Regressão) | Critério de Saída (`PT-BEBOSIM-2026-01`) |
| :--- | :---: | :---: | :---: |
| **Casos de Teste Planejados** | 35 | 35 | 100% executados |
| **Casos de Teste Executados** | 35 (100%) | 35 (100%) | 100% |
| **Casos Aprovados** | 30 (**85,7%**) | 35 (**100,0%**) | `>= 95%` |
| **Casos Reprovados** | 5 (**14,3%**) | 0 (**0,0%**) | — |
| **Defeitos Críticos (S1) Abertos** | 2 (`DEF-03`, `DEF-04`) | **0** | `0` |
| **Defeitos Altos (S2) Abertos** | 3 (`DEF-01`, `DEF-02`, `DEF-05`) | **0** | `0` |
| **Parecer da Build** | **Reprovada para Produção** | **Aprovada para Produção** | Aprovação condicionada aos critérios |

---

## 5. Matriz de Rastreabilidade Ponta a Ponta (NE → RF → ECU → CEN → ROT → CT)

| NE | RF | ECU | Cenários (CEN) | Roteiro (ROT) | Casos de Teste (CT) | Cobertura |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| NE-14 | RF-13 | ECU-01 | CEN-01, CEN-02 | ROT-01 | CT-01, CT-02, CT-03 | 100% |
| NE-01 | RF-01 | ECU-02 | CEN-03, CEN-04, CEN-05 | ROT-02 | CT-04, CT-05, CT-06, CT-07 | 100% |
| NE-02 | RF-02 | ECU-03 | CEN-06, CEN-07 | ROT-03 | CT-08, CT-09 | 100% |
| NE-03 | RF-03 | ECU-04 | CEN-08, CEN-09 | ROT-04 | CT-10, CT-11 | 100% |
| NE-04 | RF-04, RF-05 | ECU-05 | CEN-10, CEN-11 | ROT-05 | CT-12, CT-13 | 100% |
| NE-05, NE-06 | RF-06 | ECU-06 | CEN-12, CEN-13 | ROT-06 | CT-14, CT-15, CT-16 | 100% |
| NE-07 | RF-07 | ECU-07 | CEN-14, CEN-15 | ROT-07 | CT-17, CT-18 | 100% |
| NE-08 | RF-08 | ECU-08 | CEN-16, CEN-17 | ROT-08 | CT-19, CT-20 | 100% |
| NE-09 | RF-09 | ECU-09 | CEN-18, CEN-19 | ROT-09 | CT-21, CT-22 | 100% |
| NE-10 | RF-10 | ECU-10 | CEN-20, CEN-21 | ROT-10 | CT-23, CT-24 | 100% |
| NE-11, NE-12 | RF-11 | ECU-11 | CEN-22, CEN-23, CEN-24, CEN-25 | ROT-11 | CT-25, CT-26, CT-27, CT-28, CT-29 | 100% |
| NE-13 | RF-12 | ECU-12 | CEN-26, CEN-27, CEN-28 | ROT-12 | CT-30, CT-31, CT-32, CT-33 | 100% |
| NE-14 | RF-14 | ECU-13 | CEN-29, CEN-30 | ROT-13 | CT-34, CT-35 | 100% |
