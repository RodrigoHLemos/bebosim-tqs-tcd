# Atividade 1 — Artefato 01: Identificação das Necessidades, Requisitos Funcionais, Não Funcionais e Regras de Negócio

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
| **Artefato** | Artefato 01 (Template 01) — Especificação de Necessidades e Requisitos |
| **Versão / Data** | 1.0 — 2026 |

---

## 1. Objetivo do Artefato

Este documento formaliza o levantamento e a análise de requisitos do sistema **BeboSim – Sistema de Produção e Venda de Bebidas**, a partir da descrição do estudo de caso fornecida pela Cervejaria BeboSim à empresa desenvolvedora **Avalon – Software do Futuro**.

Seu propósito é estabelecer a linha de base (*baseline*) de **Necessidades de Negócio (NE)**, **Requisitos Funcionais (RF)**, **Requisitos Não Funcionais (RNF)** e **Regras de Negócio (RN)**, que servirão como insumo direto para a especificação dos Casos de Uso (Artefato 02), do Plano de Teste (Artefato 03), dos Cenários (Artefato 04), dos Roteiros (Artefato 05) e dos Casos de Teste (Artefato 06).

---

## 2. Visão Geral do Negócio e Atores Envolvidos

A **Cervejaria BeboSim** atua na produção e comercialização nacional de bebidas líquidas (cervejas, refrigerantes e águas minerais) distribuídas em múltiplas unidades fabris, embalagens variadas e equipes comerciais segmentadas por região. O sistema **BeboSim** deve centralizar e controlar o ciclo completo de cadastros industriais, logísticos, comerciais, gestão de pessoal/equipes, pedidos de venda e campanhas promocionais.

### 2.1 Partes Interessadas (*Stakeholders*) e Perfis de Usuário

| Perfil / Ator | Papel no Sistema | Principais Responsabilidades |
| :--- | :--- | :--- |
| **Gerente Geral / Administrador** | Gestão estratégica e administração do sistema | Configurar unidades de produção, regiões, equipes, usuários, permissões e consultar relatórios gerenciais consolidados. |
| **Analista de Produção** | Operação industrial e catálogo | Cadastrar e manter produtos líquidos, fórmulas, estoques, embalagens e vínculos produto × fábrica e produto × embalagem. |
| **Analista de Marketing** | Gestão promocional | Criar e gerenciar campanhas publicitárias, vigências, garotos(as)-propaganda e preços promocionais por produto. |
| **Gerente de Equipe (Vendas)** | Liderança comercial regional | Acompanhar vendedores da equipe, clientes PJ, pedidos emitidos, metas e relatórios de vendas/comissões. |
| **Vendedor** | Operação comercial | Cadastrar/consultar clientes Pessoa Jurídica, consultar produtos/preços vigentes e emitir pedidos de venda. |

---

## 3. Identificação das Necessidades de Negócio (NE)

As necessidades abaixo foram extraídas diretamente dos 13 itens do enunciado do estudo de caso, acrescidas da necessidade transversal de segurança e governança (`NE-14`).

| ID | Origem no Enunciado | Descrição da Necessidade de Negócio |
| :--- | :--- | :--- |
| **NE-01** | Item 1 | Controlar o catálogo de produtos líquidos da cervejaria (nome, quantidade em estoque, preço normal único nacional, percentual de comissão e fórmula de produção). |
| **NE-02** | Item 2 | Controlar o cadastro das diversas unidades de produção (fábricas), contendo nome, endereço, CNPJ, área construída e telefone de contato. |
| **NE-03** | Item 3 | Mapear a relação muitos-para-muitos (N:M) entre produtos e unidades de produção, indicando quais produtos são fabricados em cada unidade. |
| **NE-04** | Item 4 | Controlar embalagens variadas (nome, material, custo unitário, volume e unidade de volume) e seu relacionamento N:M com os produtos líquidos. |
| **NE-05** | Item 5 | Controlar as equipes de vendas espalhadas pelo país, registrando o nome da equipe e a região de atuação. |
| **NE-06** | Item 6 | Garantir que cada equipe atenda exclusivamente a uma região de forma imutável, permitindo múltiplas equipes simultâneas em uma mesma região. |
| **NE-07** | Item 7 | Manter o cadastro dos funcionários da cervejaria (vendedores e gerentes) com nome, data de admissão, número da CTPS, CPF, endereço residencial, telefones e e-mail. |
| **NE-08** | Item 8 | Manter o histórico completo da gerência de cada equipe, registrando a data de início e a data de fim da gestão de cada gerente. |
| **NE-09** | Item 9 | Permitir a transferência de funcionários entre equipes, preservando o histórico com data de início e data de fim em cada equipe. |
| **NE-10** | Item 10 | Controlar o cadastro de clientes, restringindo-o exclusivamente a pessoas jurídicas (razão social, CNPJ, endereço, telefone e pessoa de contato). |
| **NE-11** | Item 11 | Registrar pedidos de venda emitidos por vendedores para clientes PJ, contendo número do pedido, data de emissão, vendedor e cliente. |
| **NE-12** | Item 12 | Permitir a inclusão de múltiplos produtos em um mesmo pedido de venda, registrando a quantidade vendida de cada produto. |
| **NE-13** | Item 13 | Controlar campanhas publicitárias com nome, datas de início e fim, garoto(a)-propaganda, produtos participantes e preços promocionais por produto em cada campanha. |
| **NE-14** | Implícita / Governança | Garantir acesso autenticado por perfil de usuário e visão gerencial consolidada (relatórios) para apoio à tomada de decisão do Gerente Geral. |

---

## 4. Requisitos Funcionais (RF)

Os requisitos funcionais especificam o que o sistema **BeboSim** deve fazer para atender às necessidades levantadas.

**Legenda de Prioridade:**
- **Essencial (Alta):** Indispensável ao núcleo de negócio definido no estudo de caso.
- **Importante (Média):** Necessário para operação plena, controle e rastreabilidade gerencial.
- **Desejável (Baixa):** Agrega valor complementar sem bloquear a operação principal.

| ID | Nome | Descrição Detalhada | Prioridade | Necessidade(s) |
| :--- | :--- | :--- | :--- | :--- |
| **RF-01** | Manter Produtos Líquidos | O sistema deve permitir incluir, consultar, alterar e inativar produtos líquidos (ex.: cerveja branca, cerveja escura, guaraná normal, guaraná light, água mineral com/sem gás), armazenando: nome, quantidade em estoque, preço normal de venda atual (único no país), percentual de comissão sobre venda e fórmula de produção. | Essencial | NE-01 |
| **RF-02** | Manter Unidades de Produção (Fábricas) | O sistema deve permitir incluir, consultar, alterar e inativar unidades de produção, armazenando: nome, endereço completo, CNPJ, área construída (m²) e telefone de contato. | Essencial | NE-02 |
| **RF-03** | Associar Produtos a Unidades de Produção | O sistema deve permitir vincular e desvincular produtos às unidades de produção que os fabricam (relacionamento N:M), possibilitando consultar quais produtos são feitos em cada fábrica (ex.: Bahia, Espírito Santo) e em quais fábricas um produto é produzido. | Essencial | NE-03 |
| **RF-04** | Manter Embalagens | O sistema deve permitir incluir, consultar, alterar e inativar tipos de embalagem, armazenando: nome, descrição do tipo de material (plástico, alumínio, vidro etc.), custo unitário da embalagem, volume suportado e unidade do volume (ex.: ml, L). | Essencial | NE-04 |
| **RF-05** | Associar Produtos a Embalagens | O sistema deve permitir vincular e desvincular embalagens aos produtos líquidos (relacionamento N:M), permitindo que um produto utilize várias embalagens e uma mesma embalagem seja utilizada por vários produtos. | Essencial | NE-04 |
| **RF-06** | Manter Regiões e Equipes de Vendas | O sistema deve permitir cadastrar regiões geográficas de atuação (ex.: Norte do ES, Sul de MG, Grande Vitória) e equipes de vendas associadas a uma única região. Deve impedir a alteração da região após a criação da equipe e permitir mais de uma equipe na mesma região. | Essencial | NE-05, NE-06 |
| **RF-07** | Manter Funcionários (Vendedores e Gerentes) | O sistema deve permitir incluir, consultar, alterar e inativar funcionários (identificados como Vendedor ou Gerente), armazenando: nome, data de admissão, número da carteira de trabalho (CTPS), CPF, endereço residencial, lista de telefones de contato (1 ou mais) e e-mail. | Essencial | NE-07 |
| **RF-08** | Gerenciar Histórico de Gerência das Equipes | O sistema deve permitir designar um funcionário (perfil Gerente) como gerente de uma equipe, registrar automaticamente/manualmente a data de início, encerrar a gestão anterior com data de fim ao substituir o gerente e exibir todo o histórico cronológico de gerência da equipe. | Essencial | NE-08 |
| **RF-09** | Gerenciar Alocação e Histórico de Transferência de Funcionários | O sistema deve permitir alocar funcionários em equipes de vendas e realizar transferências entre equipes, registrando data de início e data de fim em cada vínculo e disponibilizando a consulta completa do histórico de equipes de qualquer funcionário. | Essencial | NE-09 |
| **RF-10** | Manter Clientes Pessoa Jurídica | O sistema deve permitir incluir, consultar, alterar e inativar clientes exclusivamente Pessoa Jurídica, armazenando: razão social, CNPJ, endereço, telefone e pessoa de contato, rejeitando qualquer tentativa de cadastro de Pessoa Física. | Essencial | NE-10 |
| **RF-11** | Emitir e Consultar Pedidos de Venda | O sistema deve permitir que um vendedor emita pedidos de venda contendo número único do pedido, data de emissão, vendedor responsável, cliente PJ e um ou mais itens de produto com quantidade vendida. Ao confirmar o pedido, deve validar estoque, aplicar preço vigente (promocional de campanha ativa ou normal), calcular valor total e comissão e realizar a baixa de estoque. | Essencial | NE-11, NE-12 |
| **RF-12** | Manter Campanhas Publicitárias e Preços Promocionais | O sistema deve permitir cadastrar, consultar, alterar e encerrar campanhas publicitárias com nome, data de início, data de fim, nome do(a) garoto(a)-propaganda (ex.: Guga, Ronaldinho, Pelé, Romário, Neymar) e lista de produtos participantes com seus respectivos preços promocionais específicos da campanha. | Essencial | NE-13 |
| **RF-13** | Autenticação e Controle de Acesso por Perfil | O sistema deve autenticar usuários mediante login/e-mail e senha, restringindo funcionalidades conforme o perfil atribuído (Gerente Geral, Analista de Produção, Analista de Marketing, Gerente de Equipe e Vendedor). | Importante | NE-14 |
| **RF-14** | Emitir Relatórios Gerenciais e Consultas | O sistema deve gerar consultas filtradas e relatórios sobre: estoque e catálogo de produtos, grade produto × fábrica, vendas e comissões por vendedor/equipe/região, campanhas publicitárias vigentes e históricos de gerência e alocação de equipes. | Importante | NE-14 |

---

## 5. Regras de Negócio (RN)

As regras de negócio restringem e governam o comportamento dos requisitos funcionais, constituindo alvos prioritários para testes de exceção e análise de valor limite.

| ID | Título | Descrição da Regra | RF(s) Relacionado(s) |
| :--- | :--- | :--- | :--- |
| **RN-01** | Consistência de Valores de Produto | O preço normal de venda de cada produto é único para todo o país e deve ser estritamente maior que zero (`> 0,00`). O percentual de comissão deve estar no intervalo `[0%, 100%]`. A quantidade em estoque deve ser um inteiro maior ou igual a zero (`>= 0`). O nome do produto deve ser único. | RF-01 |
| **RN-02** | Validação e Unicidade de CNPJ | O CNPJ de unidades de produção e de clientes deve conter exatamente 14 dígitos numéricos válidos segundo o algoritmo de dígitos verificadores da Receita Federal e não pode haver duplicidade de CNPJ na mesma entidade. | RF-02, RF-10 |
| **RN-03** | Unicidade de Vínculo Produto × Fábrica | A associação entre produto e unidade de produção é N:M, sendo proibida a inserção duplicada do mesmo par `(id_produto, id_unidade_producao)`. | RF-03 |
| **RN-04** | Validação de Embalagem e Vínculo N:M | O custo unitário e o volume da embalagem devem ser estritamente maiores que zero (`> 0`). A unidade de volume deve pertencer a uma lista válida (ex.: `ml`, `L`, `cl`). Não é permitida duplicidade no par `(id_produto, id_embalagem)`. | RF-04, RF-05 |
| **RN-05** | Imutabilidade da Região da Equipe | Cada equipe de vendas deve estar vinculada obrigatoriamente a **exatamente uma** região no momento do cadastro. Após criada, **a região da equipe não pode ser alterada**. Uma mesma região pode ser atendida simultaneamente por diversas equipes. | RF-06 |
| **RN-06** | Validação de Dados de Funcionário | O CPF do funcionário deve conter 11 dígitos válidos (dígitos verificadores) e ser único no sistema. O número da CTPS é obrigatório e único. A data de admissão não pode ser futura em relação à data de cadastro (ou deve ser válida). Cada funcionário deve possuir ao menos um telefone de contato cadastrado e um e-mail em formato válido. | RF-07 |
| **RN-07** | Exclusividade e Continuidade da Gerência | Uma equipe pode ter no máximo **um gerente ativo** por vez (`data_fim IS NULL`). Ao designar novo gerente, a gerência anterior deve ser encerrada com `data_fim >= data_inicio` e sem sobreposição de períodos. Registros históricos de gerência são imutáveis quanto à exclusão. | RF-08 |
| **RN-08** | Preservação do Histórico de Alocação | Um funcionário pode pertencer a apenas uma equipe ativa por vez. Ao transferir um funcionário para outra equipe, o vínculo vigente é encerrado com `data_fim >= data_inicio` e um novo registro é criado com a nova `data_inicio`. Não é permitido sobrescrever ou apagar registros anteriores do histórico. | RF-09 |
| **RN-09** | Restrição Exclusiva a Pessoa Jurídica | Somente pessoas jurídicas podem ser cadastradas como clientes da BeboSim. Tentativas de cadastro com CPF (11 dígitos) ou sem razão social/CNPJ válido devem ser bloqueadas pelo sistema. | RF-10 |
| **RN-10** | Regras de Emissão de Pedido e Estoque | Todo pedido deve possuir número único, data de emissão válida, vendedor ativo, cliente PJ ativo e no mínimo 1 item de produto. Cada item deve ter `quantidade_vendida >= 1` e `<= quantidade_em_estoque` do produto. Produtos duplicados no mesmo pedido devem ser consolidados ou bloqueados. Ao confirmar o pedido, o estoque de cada produto é decrementado atomicamente. | RF-11 |
| **RN-11** | Vigência e Preço de Campanha Publicitária | Em toda campanha publicitária, `data_fim >= data_inicio`. Cada produto incluído na campanha deve ter `preco_promocional > 0` e **estritamente menor** que o preço normal de venda atual do produto. Quando um pedido é emitido dentro do intervalo `[data_inicio, data_fim]` de uma campanha ativa que inclui o produto, o preço promocional é aplicado automaticamente (em caso de sobreposição de campanhas ativas, aplica-se o menor preço promocional vigente). | RF-11, RF-12 |
| **RN-12** | Integridade Referencial e Exclusão Lógica | Registros referenciados em pedidos, campanhas, produções ou históricos (produtos, fábricas, embalagens, funcionários, equipes e clientes) não podem sofrer exclusão física; o sistema deve oferecer apenas inativação lógica para preservar auditoria e integridade histórica. | RF-01 a RF-12 |

---

## 6. Requisitos Não Funcionais (RNF)

Os requisitos não funcionais foram classificados segundo as características de qualidade da norma **ISO/IEC 25010:2011/2023**.

| ID | Categoria (ISO/IEC 25010) | Descrição do Requisito Não Funcional | Critério de Verificação / Métrica |
| :--- | :--- | :--- | :--- |
| **RNF-01** | Eficiência de Desempenho | O sistema deve responder rapidamente às operações cotidianas de cadastro, consulta e emissão de pedidos mesmo com acessos concorrentes de equipes em todo o país. | Tempo de resposta `<= 2 segundos` (p95) para telas CRUD e `<= 5 segundos` (p95) para emissão de pedidos e relatórios com até 100 usuários simultâneos. |
| **RNF-02** | Segurança | O acesso deve ser protegido por autenticação segura, controle de permissões por perfil (RBAC), tráfego criptografado (HTTPS/TLS 1.3) e armazenamento de senhas com hash forte (BCrypt/Argon2). | 100% dos endpoints protegidos por token JWT/sessão; bloqueio de 15 minutos após 5 tentativas consecutivas de login inválido; nenhuma senha em texto claro no banco ou logs. |
| **RNF-03** | Confiabilidade (Integridade) | Operações críticas (emissão de pedido com baixa de estoque, transferência de funcionário e troca de gerência) devem ser executadas em transações ACID. | Zero ocorrências de estoque negativo ou perda de consistência histórica sob 20 requisições simultâneas de pedido para o mesmo produto. |
| **RNF-04** | Confiabilidade (Disponibilidade) | O sistema deve permanecer disponível para a operação comercial e fabril durante o horário operacional, com rotina de recuperação de desastres. | Disponibilidade mínima de `99,5%` mensal; backup diário automatizado do banco de dados com RPO `<= 24h` e RTO `<= 4h`. |
| **RNF-05** | Usabilidade | A interface web deve ser intuitiva, responsiva, totalmente em Português (PT-BR), com máscaras automáticas (CPF, CNPJ, telefone, moeda) e mensagens de validação claras e específicas. | Taxa de conclusão sem auxílio `>= 90%` em teste de usabilidade com novos operadores; todas as validações exibem campo e causa do erro. |
| **RNF-06** | Segurança / Auditabilidade | Alterações em preços de produtos, campanhas publicitárias, históricos de equipes/gerências e emissão de pedidos devem gerar trilhas de auditoria imutáveis. | 100% das operações críticas registradas em tabela de auditoria com `id_usuario`, `timestamp`, `entidade`, `acao` e `valores_anteriores/novos`. |
| **RNF-07** | Compatibilidade / Portabilidade | A aplicação web deve operar corretamente nos principais navegadores desktop e móveis, e o backend deve ser empacotado em contêineres portáteis. | Execução sem falhas de layout ou script nas duas versões mais recentes de Google Chrome, Mozilla Firefox e Microsoft Edge; deploy via Docker em ambiente Linux. |
| **RNF-08** | Manutenibilidade | O código-fonte deve seguir arquitetura em camadas bem definida (Frontend, API REST, Domínio, Persistência), com documentação de API (OpenAPI/Swagger) e suíte de testes automatizados. | Cobertura mínima de `80%` em testes unitários da camada de regras de negócio e documentação atualizada de 100% dos endpoints REST. |

---

## 7. Matriz de Rastreabilidade Inicial (Enunciado → NE → RF → RN)

| Item do Enunciado | Necessidade | Requisito(s) Funcional(is) | Regra(s) de Negócio |
| :--- | :--- | :--- | :--- |
| Item 1 — Produtos líquidos | NE-01 | RF-01 | RN-01, RN-12 |
| Item 2 — Unidades de produção | NE-02 | RF-02 | RN-02, RN-12 |
| Item 3 — Produto × Fábrica (N:M) | NE-03 | RF-03 | RN-03 |
| Item 4 — Embalagens e Produto × Embalagem (N:M) | NE-04 | RF-04, RF-05 | RN-04, RN-12 |
| Item 5 — Equipes de vendas e regiões | NE-05 | RF-06 | RN-05, RN-12 |
| Item 6 — Regra equipe × região (imutável) | NE-06 | RF-06 | RN-05 |
| Item 7 — Funcionários (Vendedores e Gerentes) | NE-07 | RF-07 | RN-06, RN-12 |
| Item 8 — Histórico de gerência de equipe | NE-08 | RF-08 | RN-07, RN-12 |
| Item 9 — Mudança de equipe e histórico do funcionário | NE-09 | RF-09 | RN-08, RN-12 |
| Item 10 — Clientes exclusivamente Pessoa Jurídica | NE-10 | RF-10 | RN-02, RN-09, RN-12 |
| Item 11 — Pedidos de venda | NE-11 | RF-11 | RN-10, RN-11 |
| Item 12 — Itens do pedido (múltiplos produtos/qtd) | NE-12 | RF-11 | RN-10, RN-11 |
| Item 13 — Campanhas publicitárias e preços promocionais | NE-13 | RF-12 | RN-11, RN-12 |
| Transversal — Acesso e Relatórios | NE-14 | RF-13, RF-14 | RN-01 a RN-12 |

---

## 8. Aprovação e Próximos Passos

Este artefato estabelece a base formal de requisitos do sistema **BeboSim**. Os requisitos aqui identificados são detalhados comportamentalmente no **[Artefato 02 — Especificação de Casos de Uso (ECU)](./02_artefato02_casos_de_uso.md)** e verificados pelo **[Artefato 03 — Plano de Teste](./03_artefato03_plano_de_teste.md)**.
