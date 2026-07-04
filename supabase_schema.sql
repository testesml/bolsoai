-- =====================================================================
-- BolsoAI — schema completo do Supabase
-- Rode este arquivo inteiro em: Supabase Dashboard → SQL Editor → New query
-- =====================================================================

-- extensão necessária para gen_random_uuid()
create extension if not exists "pgcrypto";

-- =====================================================================
-- TABELAS
-- =====================================================================

-- perfil do usuário (1 linha por conta, id = auth.users.id)
create table public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  nome       text not null,
  email      text not null,
  salario    numeric(12,2) not null default 0,
  saldo      numeric(12,2) not null default 0,
  avatar_url text,
  criado_em  timestamptz not null default now()
);

-- gastos (equivalente a gastos[] com tipo "saida" no app atual)
create table public.expenses (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  descricao     text not null,
  valor         numeric(12,2) not null check (valor > 0),
  categoria     text not null,
  data          date not null,
  recorrente_id uuid, -- preenchido quando o lançamento veio de um gasto recorrente
  criado_em     timestamptz not null default now()
);

-- receitas avulsas (equivalente a gastos[] com tipo "entrada")
create table public.incomes (
  id        uuid primary key default gen_random_uuid(),
  user_id   uuid not null references auth.users(id) on delete cascade,
  descricao text not null,
  valor     numeric(12,2) not null check (valor > 0),
  data      date not null,
  criado_em timestamptz not null default now()
);

-- gastos recorrentes (templates mensais, ex: aluguel, internet)
-- OBS: esta tabela não estava na lista original do pedido, mas é necessária
-- para preservar a função "esse gasto se repete todo mês" que já existe no app.
create table public.recurring_expenses (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  descricao   text not null,
  valor       numeric(12,2) not null check (valor > 0),
  categoria   text not null,
  dia_do_mes  int not null check (dia_do_mes between 1 and 31),
  criado_em   timestamptz not null default now()
);

-- metas financeiras
create table public.goals (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users(id) on delete cascade,
  titulo          text not null,
  valor_objetivo  numeric(12,2) not null check (valor_objetivo > 0),
  valor_atual     numeric(12,2) not null default 0,
  prazo           date,
  criada_em       timestamptz not null default now()
);

-- conquistas desbloqueadas
-- OBS: também não estava na lista original, necessária para preservar o
-- sistema de conquistas/confete já existente no app.
create table public.achievements (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references auth.users(id) on delete cascade,
  achievement_id   text not null,
  desbloqueada_em  timestamptz not null default now(),
  unique (user_id, achievement_id)
);

-- histórico de conversas com o Grana (chatbot)
create table public.conversations (
  id        uuid primary key default gen_random_uuid(),
  user_id   uuid not null references auth.users(id) on delete cascade,
  mensagem  text not null,
  resposta  text not null,
  data      timestamptz not null default now()
);

-- preferências / configurações do usuário
-- (guarda aqui: índice da dica do dia, última saudação diária, primeiro acesso etc.)
create table public.settings (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null unique references auth.users(id) on delete cascade,
  tema          text,
  preferencias  jsonb not null default '{}'::jsonb,
  atualizado_em timestamptz not null default now()
);

-- =====================================================================
-- ÍNDICES (consultas por usuário são as mais frequentes do app)
-- =====================================================================
create index expenses_user_id_idx          on public.expenses(user_id);
create index incomes_user_id_idx           on public.incomes(user_id);
create index recurring_expenses_user_id_idx on public.recurring_expenses(user_id);
create index goals_user_id_idx             on public.goals(user_id);
create index achievements_user_id_idx      on public.achievements(user_id);
create index conversations_user_id_idx     on public.conversations(user_id);

-- =====================================================================
-- ROW LEVEL SECURITY — cada usuário só enxerga e altera os próprios dados
-- =====================================================================
alter table public.profiles           enable row level security;
alter table public.expenses           enable row level security;
alter table public.incomes            enable row level security;
alter table public.recurring_expenses enable row level security;
alter table public.goals              enable row level security;
alter table public.achievements       enable row level security;
alter table public.conversations      enable row level security;
alter table public.settings           enable row level security;

-- ---- profiles ----
create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
create policy "profiles_delete_own" on public.profiles for delete using (auth.uid() = id);

-- ---- expenses ----
create policy "expenses_select_own" on public.expenses for select using (auth.uid() = user_id);
create policy "expenses_insert_own" on public.expenses for insert with check (auth.uid() = user_id);
create policy "expenses_update_own" on public.expenses for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "expenses_delete_own" on public.expenses for delete using (auth.uid() = user_id);

-- ---- incomes ----
create policy "incomes_select_own" on public.incomes for select using (auth.uid() = user_id);
create policy "incomes_insert_own" on public.incomes for insert with check (auth.uid() = user_id);
create policy "incomes_update_own" on public.incomes for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "incomes_delete_own" on public.incomes for delete using (auth.uid() = user_id);

-- ---- recurring_expenses ----
create policy "recurring_select_own" on public.recurring_expenses for select using (auth.uid() = user_id);
create policy "recurring_insert_own" on public.recurring_expenses for insert with check (auth.uid() = user_id);
create policy "recurring_update_own" on public.recurring_expenses for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "recurring_delete_own" on public.recurring_expenses for delete using (auth.uid() = user_id);

-- ---- goals ----
create policy "goals_select_own" on public.goals for select using (auth.uid() = user_id);
create policy "goals_insert_own" on public.goals for insert with check (auth.uid() = user_id);
create policy "goals_update_own" on public.goals for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "goals_delete_own" on public.goals for delete using (auth.uid() = user_id);

-- ---- achievements ----
create policy "achievements_select_own" on public.achievements for select using (auth.uid() = user_id);
create policy "achievements_insert_own" on public.achievements for insert with check (auth.uid() = user_id);
create policy "achievements_delete_own" on public.achievements for delete using (auth.uid() = user_id);

-- ---- conversations ----
create policy "conversations_select_own" on public.conversations for select using (auth.uid() = user_id);
create policy "conversations_insert_own" on public.conversations for insert with check (auth.uid() = user_id);
create policy "conversations_delete_own" on public.conversations for delete using (auth.uid() = user_id);

-- ---- settings ----
create policy "settings_select_own" on public.settings for select using (auth.uid() = user_id);
create policy "settings_insert_own" on public.settings for insert with check (auth.uid() = user_id);
create policy "settings_update_own" on public.settings for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "settings_delete_own" on public.settings for delete using (auth.uid() = user_id);

-- =====================================================================
-- LOGIN POR NOME DE USUÁRIO
-- O app continua pedindo "nome de usuário" (não e-mail) na tela de login,
-- exatamente como hoje. Só o cadastro ganhou um campo de e-mail (obrigatório
-- para o Supabase Auth e para a recuperação de senha funcionar de verdade).
-- Esta função traduz nome de usuário -> e-mail só para o momento do login,
-- sem expor a tabela profiles inteira publicamente.
-- =====================================================================
create or replace function public.get_email_by_username(username text)
returns text
language sql
security definer
set search_path = public
as $$
  select email from public.profiles where lower(nome) = lower(username) limit 1;
$$;

revoke all on function public.get_email_by_username(text) from public;
grant execute on function public.get_email_by_username(text) to anon, authenticated;

-- =====================================================================
-- CRIAÇÃO AUTOMÁTICA DE PROFILE + SETTINGS AO CADASTRAR
-- Dispara assim que um novo usuário é criado no Supabase Auth, mesmo que a
-- confirmação de e-mail ainda esteja pendente. O nome vem do metadata
-- enviado no signUp (options.data.nome).
-- =====================================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, nome, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'nome', split_part(new.email, '@', 1)), new.email)
  on conflict (id) do nothing;

  insert into public.settings (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =====================================================================
-- STORAGE — bucket de avatar (avatars) e imagens de perfil (profile-images)
-- Caminho esperado dos arquivos: {bucket}/{user_id}/arquivo.ext
-- (o {user_id} como primeira "pasta" é o que as policies abaixo usam
-- pra garantir que cada usuário só mexe nos próprios arquivos)
-- =====================================================================
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('profile-images', 'profile-images', true)
on conflict (id) do nothing;

create policy "avatars_public_read" on storage.objects
  for select using (bucket_id = 'avatars');
create policy "avatars_owner_insert" on storage.objects
  for insert with check (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "avatars_owner_update" on storage.objects
  for update using (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "avatars_owner_delete" on storage.objects
  for delete using (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "profile_images_public_read" on storage.objects
  for select using (bucket_id = 'profile-images');
create policy "profile_images_owner_insert" on storage.objects
  for insert with check (bucket_id = 'profile-images' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "profile_images_owner_update" on storage.objects
  for update using (bucket_id = 'profile-images' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "profile_images_owner_delete" on storage.objects
  for delete using (bucket_id = 'profile-images' and auth.uid()::text = (storage.foldername(name))[1]);
