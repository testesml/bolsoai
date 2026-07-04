# BolsoAI ⚡

Site pra controlar **todos** os seus gastos — conta de luz, mercado, transporte, assinatura, lazer, tudo — com login real (Supabase Auth), gastos recorrentes automáticos e gráfico do mês. Visual neon/glass, roda direto no GitHub Pages, dados salvos com segurança no Supabase.

## Como configurar o Supabase (obrigatório antes de usar)

1. Crie um projeto gratuito em [supabase.com](https://supabase.com).
2. Vá em **SQL Editor → New query**, cole todo o conteúdo do arquivo `supabase_schema.sql` e rode. Isso cria as tabelas, o RLS, as policies, a função de login por usuário e os buckets de avatar.
3. Vá em **Settings → API** e copie:
   - **Project URL**
   - **anon public key**
4. Abra o arquivo `supabase.js` e substitua as duas constantes no topo:
   ```js
   const SUPABASE_URL = "COLE_AQUI_A_SUA_PROJECT_URL";
   const SUPABASE_ANON_KEY = "COLE_AQUI_A_SUA_ANON_KEY";
   ```
5. (Recomendado) Em **Authentication → URL Configuration**, adicione a URL do seu site publicado (ex: `https://SEU-USUARIO.github.io/bolsoai/`) em **Site URL** e em **Redirect URLs** — isso é o que faz o link de "esqueci minha senha" te trazer de volta pro site certo.
6. (Opcional) Em **Authentication → Providers → Email**, você pode desligar "Confirm email" se quiser que o cadastro já entre direto no painel sem precisar confirmar o e-mail primeiro. Com a confirmação ligada (padrão do Supabase), o usuário cria a conta, recebe um e-mail, confirma, e só depois consegue entrar.

⚠️ Nunca use a "service_role key" no `supabase.js` — só a "anon public" é segura para rodar no navegador. Quem protege os dados de cada usuário é o Row Level Security (RLS), criado pelo `supabase_schema.sql`, não o sigilo da anon key.

## O que tem

- **Login com e-mail e senha, via Supabase Auth (fluxo padrão).** O cadastro pede nome + e-mail + senha + confirmação de senha. O nome é salvo no perfil (tabela `profiles`) e usado só pra exibição dentro do BolsoAI.
- **Recuperação de senha real** por e-mail (link enviado pelo Supabase).
- **Categorias gerais**, não só lazer: Moradia & Contas, Alimentação, Transporte, Saúde, Educação, Lazer, Assinaturas, Outros.
- **Gastos recorrentes**: ao adicionar um gasto, marque "se repete todo mês" (ex: aluguel, internet, luz). No mês seguinte, o BolsoAI lança automaticamente esse gasto de novo. Dá pra parar a repetição a qualquer momento.
- **Painel do mês**: total gasto, total de compromissos fixos, categoria que mais pesa no bolso, e um gráfico em rosca (donut) mostrando a fatia de cada categoria no mês.
- **Salário / renda mensal**: informe quanto você ganha por mês e o BolsoAI calcula seu saldo em tempo real, com barra de progresso e alertas visuais.
- **Relatório em PDF**: gerado no navegador com jsPDF, com o resumo do mês e todos os lançamentos.
- **Chat financeiro inteligente (Grana)**: entende variações de linguagem (não só palavras exatas), lembra o contexto da conversa entre mensagens (ex: "quero juntar dinheiro" → pergunta valor → pergunta prazo → calcula quanto guardar por mês), permite atualizar salário e registrar gastos/receitas por texto livre, tem metas, conquistas com confete, dicas rotativas e saudação diária.
- Todos os dados — contas, gastos, receitas, recorrências, metas, conquistas, preferências e histórico do chat — ficam no banco do **Supabase**, protegidos por Row Level Security: cada usuário só acessa os próprios dados, de qualquer dispositivo.

## Arquivos

```
bolsoai/
├── index.html            → estrutura (login/cadastro/recuperação + painel), inclui CDNs do jsPDF e do Supabase JS
├── style.css             → identidade visual neon/glassmorphism + animações (inalterado)
├── script.js             → toda a lógica do app: painel, gráfico, chat, PDF
├── supabase.js           → conexão centralizada com o Supabase (Auth + banco + storage) — configure aqui suas chaves
└── supabase_schema.sql   → SQL completo: tabelas, índices, RLS, policies, função de login por usuário, buckets de avatar
```

## Como publicar no GitHub Pages

1. Configure o Supabase primeiro (seção acima) — sem isso o app não funciona.
2. Suba os 5 arquivos (`index.html`, `style.css`, `script.js`, `supabase.js`, e opcionalmente mantenha `supabase_schema.sql` no repo como referência) para a raiz do repositório.
   - Pelo site: **Add file → Upload files**.
   - Ou pelo terminal:
     ```bash
     git init
     git add .
     git commit -m "BolsoAI v3 — Supabase Auth + banco de dados real"
     git branch -M main
     git remote add origin https://github.com/SEU-USUARIO/bolsoai.git
     git push -u origin main
     ```
3. No repositório, vá em **Settings → Pages**.
4. Em **Build and deployment → Source**, escolha **Deploy from a branch**.
5. Em **Branch**, escolha `main` e a pasta `/ (root)`. Clique em **Save**.
6. Em ~1 minuto o GitHub mostra o link: `https://SEU-USUARIO.github.io/bolsoai/`
7. Volte no Supabase (**Authentication → URL Configuration**) e confirme que esse link está cadastrado como Site URL / Redirect URL (passo 5 da configuração acima).

> ℹ️ O relatório em PDF depende do jsPDF via CDN, e a autenticação/dados dependem do Supabase — ambos exigem internet. O app deixou de ser 100% offline com essa mudança, já que agora os dados ficam num banco real (é justamente isso que permite sincronizar entre dispositivos).

## Migração: o que mudou desde a versão local (localStorage)

| Antes (localStorage, só no navegador) | Agora (Supabase) |
|---|---|
| Conta/senha em hash local | Supabase Auth — senha nunca fica no seu código |
| Sessão salva manualmente | Sessão gerenciada pelo SDK do Supabase (JWT) |
| Gastos e receitas em um array só | Tabelas `expenses` e `incomes` |
| Gastos recorrentes | Tabela `recurring_expenses` |
| Metas | Tabela `goals` |
| Conquistas | Tabela `achievements` |
| Dica do dia / última saudação | Coluna `preferencias` (jsonb) em `settings` |
| Histórico do chat | Não existia → agora tabela `conversations` |

Cada usuário só vê os próprios dados (Row Level Security), de qualquer navegador ou dispositivo em que fizer login.

## Personalizar

- Cores neon, fontes e efeitos: variáveis `:root` no topo do `style.css` (`--cyan`, `--pink`, `--purple` etc) — nada disso mudou.
- Categorias e suas cores no gráfico: `<option>` no `index.html` + objeto `CORES_CATEGORIA` no `script.js`.
- Dia de repetição do gasto recorrente é herdado da data escolhida ao criar o lançamento.

