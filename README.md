# Compras da semana

App web pessoal para planejar a semana: cardápio, receitas, geladeira e lista de compras com preços de mercado.

É feito para um único usuário. Não há tela de cadastro.

## O que faz

- **Início:** monta o cardápio da semana conforme preferências, orçamento e o que já tem em casa.
- **Receitas:** guarda receitas criadas do zero ou importadas de link, texto ou foto.
- **Explorar:** catálogo de receitas prontas, com foto, e criação de novas com IA.
- **Mercearia:** lista de compras com preços do Tenda, Swift e Cofesa, e controle da geladeira.
- **Conta:** preferências, alergias, ingredientes próprios e troca de senha.

As alergias são conferidas pelo código, não só pela IA. Item sem preço aparece como "sem preço"; nenhum valor é inventado.

## Tecnologias

Next.js 16, React 19, TypeScript, Prisma 7 com PostgreSQL, Auth.js, Zod, React Hook Form, TanStack Query, shadcn/ui, Tailwind CSS, Bun e Biome.

Serviços: Neon (banco), Vercel (hospedagem), Cloudinary (fotos enviadas), OpenAI (receitas) e Unsplash (fotos ilustrativas).

## Rodar no computador

Precisa do [Bun](https://bun.sh) 1.4.2 e de um banco PostgreSQL.

1. Instale as dependências:

   ```bash
   bun install
   ```

2. Copie `.env.example` para `.env` e preencha as [variáveis](#variáveis-de-ambiente).

3. Crie as tabelas:

   ```bash
   bun run db:migrate
   ```

4. Crie o usuário e depois apague `USER_PASSWORD` do `.env`:

   ```bash
   bun run usuario
   ```

5. Inicie e abra <http://localhost:3000>:

   ```bash
   bun run dev
   ```

## Variáveis de ambiente

| Variável | Para que serve |
| --- | --- |
| `DATABASE_URL` | Conexão do app com o banco. No Neon, use o endereço com `-pooler`. |
| `DIRECT_URL` | Conexão direta, usada nas migrations. No Neon, use o endereço sem `-pooler`. |
| `AUTH_SECRET` | Assina a sessão de login. Gere com `openssl rand -base64 32`. |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Envio de fotos. |
| `OPENAI_API_KEY`, `OPENAI_MODEL` | Criação e importação de receitas. |
| `UNSPLASH_ACCESS_KEY` | Fotos das receitas criadas pela IA. |
| `USER_EMAIL`, `USER_PASSWORD` | Só para `bun run usuario`. Não cadastre na Vercel. |

O `.env` nunca vai para o git.

## Comandos

| Comando | O que faz |
| --- | --- |
| `bun run dev` | Inicia em modo de desenvolvimento |
| `bun run build` | Gera a versão de produção |
| `bun run lint` | Confere estilo e erros com o Biome |
| `bun run lint:fix` | Corrige o que o Biome consegue |
| `bun run typecheck` | Confere os tipos |
| `bun run test` | Roda os testes |
| `bun run db:migrate` | Cria e aplica migrations no desenvolvimento |
| `bun run usuario` | Cria o usuário ou troca a senha dele |
| `bun run precos` | Consulta os preços dos mercados |
| `bun run precos --simular` | Consulta os preços sem gravar |
| `bun run precos:agendar` | Agenda a consulta semanal no Windows (quarta, 21h) |

Para mudar o horário: `bun run precos:agendar --dia quinta --hora 20:00`. Para cancelar: `bun run precos:agendar --remover`.

## Pastas

```
prisma/      schema e migrations
public/      fotos e arquivos estáticos
scripts/     criação do usuário e consulta de preços
src/app/     telas; cada rota tem _actions, _data-access e _components
src/data/    receitas prontas, medidas e créditos das fotos
src/lib/     regras do app
tests/       testes, sem acesso à internet
```

## Publicação

Cada envio para a `main` publica na Vercel. O build aplica as migrations pendentes antes de gerar o app (`vercel.json`).

As funções rodam em São Paulo (`gru1`), a mesma região do banco. Se mudar o banco de região, mude `regions` no `vercel.json`.

O GitHub Actions roda lint, tipos, testes e build a cada envio. Antes de cada commit, o Biome confere os arquivos alterados.

## Fotos

Os créditos das receitas estão em `src/data/photo-credits.ts` e aparecem no app.
