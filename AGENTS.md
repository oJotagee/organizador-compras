# Organizador de compras

Regras do projeto para qualquer agente (Claude, Codex, Copilot). Este arquivo é a porta de entrada: `CLAUDE.md` importa ele. O conteúdo detalhado fica em `.agents/`, compartilhado por todos.

App web pessoal, de um único usuário: receitas, cardápio da semana, geladeira e lista de compras com preços dos mercados de Itapetininga/SP. Um só app Next.js 16 com Prisma e PostgreSQL, **sem backend separado** (padrão do odontoPro).

**Base:** Bun, Biome, Next.js, Prisma, Zod, React Hook Form, TanStack Query, shadcn, Lucide e `lottie-react`. Mesma organização de Lynko, blog e booktattoo: cada página tem `_actions`, `_data-access` e `_components`, e os layouts ficam no grupo de rotas. Login, sidebar e barra do celular no padrão do blog.

O que construir está em `docs/superpowers/specs/2026-12-25-organizador-compras-design.md` (aprovado). As referências visuais estão em `referencias/`.

## Estrutura compartilhada (`.agents/`)

```
.agents/
├── rules/       regras do projeto (fonte única)
├── skills/      skills do fluxo de tarefas (fonte única)
└── templates/   templates de prd, techspec, tasks, N_task e N_task_review
```

O Claude enxerga as skills por `.claude/skills/*`, que só apontam para `.agents/skills/*`. O Codex lê `.agents/skills` direto. Mudou regra, skill ou template: edite só em `.agents/`.

## Regras (leia antes de agir)

| Arquivo                                 | Quando                                                   |
| --------------------------------------- | -------------------------------------------------------- |
| `.agents/rules/geral.md`                | sempre: aprovação, banco, commits, idioma, estilo        |
| `.agents/rules/busca-antes-de-criar.md` | sempre: buscar antes de criar                            |
| `.agents/rules/design.md`               | qualquer interface: skills, fotos e regras visuais       |
| `.agents/rules/seguranca.md`            | todo código novo e toda revisão                          |
| `.agents/rules/frontend.md`             | telas, componentes, formulários                          |
| `.agents/rules/dados.md`                | Prisma, `_data-access`, `_actions`, login                |
| `.agents/rules/ia-e-precos.md`          | OpenAI, importação de receitas, mercados, script semanal |
| `.agents/rules/fluxo-tarefas.md`        | trabalhar com PRD, techspec, tarefas e review            |

## Resumo do essencial

- **Busque antes de criar:** projeto → odontoPro e blog → dependências → doc da versão instalada → soluções existentes → só então criar. Diga em uma linha o que reaproveitou.
- **Mudanças não triviais:** apresente o que vai mudar e espere aprovação.
- **Banco:** nunca rode migration nem escreva no banco. O usuário roda `bun run db:migrate`; na Vercel, o build aplica as migrations (`vercel.json`).
- **Commits:** só quando pedido, em inglês, conventional commits, sem `Co-Authored-By` nem atribuição a IA.
- **Código:** sem comentários, linha em branco entre statements, Biome.
- **Verificação:** `bun run typecheck`, `bun run lint` e `bun run test` antes de dizer que terminou.
- **CI e pre-commit:** `.githooks/pre-commit` roda o Biome nos arquivos do commit; `.github/workflows/ci.yml` roda lint, typecheck, testes e build.
- **Segredos:** nunca leia nem exiba `.env`.
- **Alergias:** o código confere os ingredientes; a resposta da IA sozinha nunca basta.
- **Preços:** nunca invente. Sem preço, mostre "sem preço".
- **Comida:** sempre foto real. Nada de emoji, desenho, ícone 3D ou imagem gerada por IA. Única exceção: a animação da página 404.

## Fluxo PRD → techspec → tarefas → execução → review

Tudo em `tasks/<slug>/`. Detalhes em `.agents/rules/fluxo-tarefas.md`.

| Skill             | Faz                                                          | Chamada (Claude)              |
| ----------------- | ------------------------------------------------------------ | ----------------------------- |
| `criar-prd`       | tira dúvidas e gera `prd.md`                                 | `/criar-prd <ideia>`          |
| `criar-techspec`  | lê o PRD, busca no código, gera `techspec.md`                | `/criar-techspec <slug>`      |
| `criar-tarefas`   | quebra em N tarefas atômicas e gera `tasks.md` + `N_task.md` | `/criar-tarefas <slug>`       |
| `executar-tarefa` | implementa a tarefa, marca subtarefas, roda as verificações  | `/executar-tarefa <slug> <N>` |
| `revisar-tarefa`  | revisa o código real e cria `N_task_review.md`               | `/revisar-tarefa <slug> <N>`  |

No Codex, peça pelo nome da skill (ex.: `$criar-prd geladeira`).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
