# BeboSim — Sistema de Produção e Venda de Bebidas (TCD — TQS CEUB 2026)

Projeto completo do **Trabalho de Conclusão da Disciplina (TCD)** de **Teste e Qualidade de Software** — Centro Universitário de Brasília (**CEUB / FATECS / CCO**).

- **Grupo 03 — Integrante:** Rodrigo Hawerroth Lemos (RA: `22301814`)
- **Professor Orientador:** Prof. Leonardo Pol
- **Aplicação Ao Vivo (Azure App Service Free F1):** https://bebosim-tqs-22301814.azurewebsites.net
- **Health Check API:** https://bebosim-tqs-22301814.azurewebsites.net/api/health

---

## Documentação e Artefatos do TCD

| Entrega | Arquivo |
| :--- | :--- |
| **Documento Principal do TCD (Seções 1 a 10)** | [00_TCD_BeboSim_Documento_Principal.md](./00_TCD_BeboSim_Documento_Principal.md) |
| **Artefato 01 — Necessidades, RF, RNF e Regras de Negócio** | [01_artefato01_requisitos.md](./01_artefato01_requisitos.md) |
| **Artefato 02 — Especificação de Casos de Uso (ECU) e Diagramas UML** | [02_artefato02_casos_de_uso.md](./02_artefato02_casos_de_uso.md) |
| **Artefato 03 — Plano de Teste, Arquitetura Física de Dados e Ambiente** | [03_artefato03_plano_de_teste.md](./03_artefato03_plano_de_teste.md) |
| **Artefato 04 — Especificação dos Cenários de Teste Funcional** | [04_artefato04_cenarios_de_teste.md](./04_artefato04_cenarios_de_teste.md) |
| **Artefato 05 — Especificação dos Roteiros de Teste Funcional** | [05_artefato05_roteiro_de_teste.md](./05_artefato05_roteiro_de_teste.md) |
| **Artefato 06 — Especificação de Casos de Teste Derivados de ECU** | [06_artefato06_casos_de_teste.md](./06_artefato06_casos_de_teste.md) |
| **Apresentação LaTeX (Beamer) + PDF Compilado** | [apresentacao/apresentacao_bebosim.tex](./apresentacao/apresentacao_bebosim.tex) • [apresentacao/apresentacao_bebosim.pdf](./apresentacao/apresentacao_bebosim.pdf) |

---

## Execução Local da Aplicação e das Suítes de Teste

Pré-requisito: **Node.js >= 22.13** (recomendado **Node 24 LTS**).

```bash
cd app
npm install

# Build (Frontend React/Vite + Backend TypeScript)
npm run build

# Executar todas as suítes de teste (Unitários + 35 CTs + Cobertura + Postman + Carga/Concorrência ACID)
npm run test:all

# Rodar aplicação localmente em http://localhost:3000
npm start
```

### Contas de Demonstração RBAC (senha padrão: `BeboSim@2026`)

| Perfil | E-mail |
| :--- | :--- |
| Gerente Geral / Admin | `admin@bebosim.com.br` |
| Analista de Produção | `producao@bebosim.com.br` |
| Analista de Marketing | `marketing@bebosim.com.br` |
| Gerente de Equipe | `gerente.es@bebosim.com.br` |
| Vendedor 1 / Vendedor 2 | `vendedor1@bebosim.com.br` / `vendedor2@bebosim.com.br` |

### Executar Testes Remotos contra a Azure

```bash
cd app
TARGET_URL=https://bebosim-tqs-22301814.azurewebsites.net npm run test:postman
TARGET_URL=https://bebosim-tqs-22301814.azurewebsites.net npm run test:concurrency
```

---

## Evidência Real: Ciclo 1 (`v1.0-rc1`) vs. Ciclo 2 (`v1.0-rc2`)

Para demonstrar que a suíte de testes realmente detecta os defeitos documentados no TCD:

- **Branch / Tag com os 5 Defeitos (`DEF-01` a `DEF-05`):** [`ciclo1-v1.0-rc1`](https://github.com/RodrigoHLemos/bebosim-tqs-tcd/tree/ciclo1-v1.0-rc1) (Tag `v1.0-rc1` — GitHub Actions reprova exatamente `CT-16`, `CT-20`, `CT-24`, `CT-29` e `CT-31`, resultando em 30/35 CTs = 85,7%)
- **Diff linha por linha das correções (`Ciclo 1 → Ciclo 2`):** https://github.com/RodrigoHLemos/bebosim-tqs-tcd/compare/ciclo1-v1.0-rc1...main
- **Capturas reais do Laboratório QA:**
  - Ciclo 1 (`v1.0-rc1` — Reprovada): [evidencias/ciclo1_laboratorio_qa.png](./evidencias/ciclo1_laboratorio_qa.png)
  - Ciclo 2 (`v1.0-rc2` — 100% Aprovada): [evidencias/ciclo2_laboratorio_qa.png](./evidencias/ciclo2_laboratorio_qa.png)

---

## Compilação da Apresentação LaTeX

```bash
cd apresentacao
tectonic apresentacao_bebosim.tex
# ou com pdflatex/lualatex:
# pdflatex apresentacao_bebosim.tex && pdflatex apresentacao_bebosim.tex
```
