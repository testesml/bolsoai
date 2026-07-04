/* =====================================================================
   BolsoAI — supabase.js
   Centraliza a conexão com o Supabase (Auth + Banco + Storage) e expõe
   uma API única em `window.BolsoSupabase` para o script.js consumir.

   ⚠️ CONFIGURAÇÃO OBRIGATÓRIA — leia antes de publicar:
   Substitua as duas constantes abaixo pelos valores do SEU projeto Supabase.
   Onde encontrar: painel do Supabase → seu projeto → Settings (ícone de
   engrenagem) → API → "Project URL" e "Project API keys → anon public".

   Nunca use a "service_role key" aqui — só a "anon public" é segura para
   rodar no navegador. Quem protege os dados é o Row Level Security (RLS)
   configurado no supabase_schema.sql, não o sigilo da anon key.
===================================================================== */

const SUPABASE_URL = "https://jzanlbpxuefethfdoaqg.supabase.co"; // ex: "https://xxxxxxxxxxxx.supabase.co"
const SUPABASE_ANON_KEY = "sb_publishable_HpdzMXyywj-jiWgOByjhag_3mzIe_ve"; // ex: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

/* ===================================================================== */

if (!window.supabase || typeof window.supabase.createClient !== "function") {
  console.error(
    "[BolsoAI] SDK do Supabase não foi carregado. Verifique se o <script> do " +
    "@supabase/supabase-js está incluído no index.html ANTES de supabase.js."
  );
}

const _sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true, // necessário para o link de recuperação de senha funcionar
  },
});

/* ============================ AUTH ============================ */

// cria a conta (nome + e-mail + senha) — o profile e o settings são
// criados automaticamente no banco via trigger (handle_new_user)
async function signUp({ nome, email, senha }) {
  const { data, error } = await _sb.auth.signUp({
    email,
    password: senha,
    options: { data: { nome } },
  });
  if (error) return { ok: false, error };

  // sessão pode vir nula se a confirmação de e-mail estiver habilitada
  // no projeto — nesse caso o usuário precisa clicar no link do e-mail
  // antes de conseguir entrar.
  const precisaConfirmarEmail = !data.session;
  return { ok: true, user: data.user, session: data.session, precisaConfirmarEmail };
}

// login padrão do Supabase Auth: e-mail + senha, direto, sem tradução de nome
async function signIn({ email, senha }) {
  const { data, error } = await _sb.auth.signInWithPassword({ email, password: senha });
  if (error) return { ok: false, error };
  return { ok: true, user: data.user, session: data.session };
}

async function signOut() {
  const { error } = await _sb.auth.signOut();
  return { ok: !error, error };
}

async function getSession() {
  const { data, error } = await _sb.auth.getSession();
  if (error) return null;
  return data.session;
}

// dispara o e-mail de recuperação de senha; redirectTo deve apontar de
// volta pro próprio site publicado (ver README para configurar no painel)
async function sendPasswordReset(email) {
  const { error } = await _sb.auth.resetPasswordForEmail(email, {
    redirectTo: window.location.origin + window.location.pathname,
  });
  return { ok: !error, error };
}

// usado na tela que abre quando o usuário volta pelo link do e-mail
async function updatePassword(novaSenha) {
  const { error } = await _sb.auth.updateUser({ password: novaSenha });
  return { ok: !error, error };
}

function onAuthStateChange(callback) {
  return _sb.auth.onAuthStateChange((event, session) => callback(event, session));
}

/* ============================ PROFILES ============================ */

async function getProfile(userId) {
  const { data, error } = await _sb.from("profiles").select("*").eq("id", userId).single();
  if (error) return null;
  return data;
}

async function updateSalario(userId, salario) {
  const { error } = await _sb.from("profiles").update({ salario }).eq("id", userId);
  if (error) console.error("[BolsoAI] erro ao salvar salário:", error.message);
}

async function updateAvatarUrl(userId, avatarUrl) {
  const { error } = await _sb.from("profiles").update({ avatar_url: avatarUrl }).eq("id", userId);
  if (error) console.error("[BolsoAI] erro ao salvar avatar:", error.message);
}

/* ============================ GASTOS (expenses + incomes) ============================ */

// carrega e já devolve no MESMO formato usado hoje em memória pelo app:
// { id, desc, categoria, valor, data, recorrenteId, tipo }
async function listGastos(userId) {
  const [{ data: despesas, error: e1 }, { data: receitas, error: e2 }] = await Promise.all([
    _sb.from("expenses").select("*").eq("user_id", userId).order("data", { ascending: false }),
    _sb.from("incomes").select("*").eq("user_id", userId).order("data", { ascending: false }),
  ]);
  if (e1) console.error("[BolsoAI] erro ao carregar gastos:", e1.message);
  if (e2) console.error("[BolsoAI] erro ao carregar receitas:", e2.message);

  const gastosNormalizados = (despesas || []).map((d) => ({
    id: d.id,
    desc: d.descricao,
    categoria: d.categoria,
    valor: Number(d.valor),
    data: d.data,
    recorrenteId: d.recorrente_id || null,
    tipo: "saida",
  }));
  const receitasNormalizadas = (receitas || []).map((r) => ({
    id: r.id,
    desc: r.descricao,
    categoria: "Receita",
    valor: Number(r.valor),
    data: r.data,
    recorrenteId: null,
    tipo: "entrada",
  }));

  return [...gastosNormalizados, ...receitasNormalizadas].sort((a, b) => (a.data < b.data ? 1 : -1));
}

// insere um gasto (tipo "saida") e devolve o id gerado pelo banco
async function insertExpense(userId, { desc, categoria, valor, data, recorrenteId }) {
  const { data: row, error } = await _sb
    .from("expenses")
    .insert({ user_id: userId, descricao: desc, categoria, valor, data, recorrente_id: recorrenteId || null })
    .select()
    .single();
  if (error) { console.error("[BolsoAI] erro ao salvar gasto:", error.message); return null; }
  return row.id;
}

// insere uma receita avulsa (tipo "entrada")
async function insertIncome(userId, { desc, valor, data }) {
  const { data: row, error } = await _sb
    .from("incomes")
    .insert({ user_id: userId, descricao: desc, valor, data })
    .select()
    .single();
  if (error) { console.error("[BolsoAI] erro ao salvar receita:", error.message); return null; }
  return row.id;
}

async function deleteExpense(id) {
  const { error } = await _sb.from("expenses").delete().eq("id", id);
  if (error) console.error("[BolsoAI] erro ao excluir gasto:", error.message);
}

async function deleteIncome(id) {
  const { error } = await _sb.from("incomes").delete().eq("id", id);
  if (error) console.error("[BolsoAI] erro ao excluir receita:", error.message);
}

async function clearAllGastos(userId) {
  const [{ error: e1 }, { error: e2 }] = await Promise.all([
    _sb.from("expenses").delete().eq("user_id", userId),
    _sb.from("incomes").delete().eq("user_id", userId),
  ]);
  if (e1) console.error("[BolsoAI] erro ao limpar gastos:", e1.message);
  if (e2) console.error("[BolsoAI] erro ao limpar receitas:", e2.message);
}

/* ============================ RECORRENTES ============================ */

async function listRecurring(userId) {
  const { data, error } = await _sb.from("recurring_expenses").select("*").eq("user_id", userId);
  if (error) { console.error("[BolsoAI] erro ao carregar recorrentes:", error.message); return []; }
  return (data || []).map((r) => ({
    id: r.id,
    desc: r.descricao,
    categoria: r.categoria,
    valor: Number(r.valor),
    diaDoMes: r.dia_do_mes,
  }));
}

async function insertRecurring(userId, { desc, categoria, valor, diaDoMes }) {
  const { data: row, error } = await _sb
    .from("recurring_expenses")
    .insert({ user_id: userId, descricao: desc, categoria, valor, dia_do_mes: diaDoMes })
    .select()
    .single();
  if (error) { console.error("[BolsoAI] erro ao salvar recorrente:", error.message); return null; }
  return row.id;
}

async function deleteRecurring(id) {
  const { error } = await _sb.from("recurring_expenses").delete().eq("id", id);
  if (error) console.error("[BolsoAI] erro ao excluir recorrente:", error.message);
}

/* ============================ METAS (goals) ============================ */

async function listGoals(userId) {
  const { data, error } = await _sb.from("goals").select("*").eq("user_id", userId).order("criada_em", { ascending: true });
  if (error) { console.error("[BolsoAI] erro ao carregar metas:", error.message); return []; }
  return (data || []).map((g) => ({
    id: g.id,
    nome: g.titulo,
    valorAlvo: Number(g.valor_objetivo),
    valorAtual: Number(g.valor_atual),
    prazo: g.prazo,
    criadoEm: g.criada_em,
  }));
}

async function insertGoal(userId, { nome, valorAlvo, prazo }) {
  const { data: row, error } = await _sb
    .from("goals")
    .insert({ user_id: userId, titulo: nome, valor_objetivo: valorAlvo, prazo: prazo || null })
    .select()
    .single();
  if (error) { console.error("[BolsoAI] erro ao criar meta:", error.message); return null; }
  return row.id;
}

async function updateGoalProgress(id, valorAtual) {
  const { error } = await _sb.from("goals").update({ valor_atual: valorAtual }).eq("id", id);
  if (error) console.error("[BolsoAI] erro ao atualizar meta:", error.message);
}

/* ============================ CONQUISTAS ============================ */

async function listAchievements(userId) {
  const { data, error } = await _sb.from("achievements").select("achievement_id").eq("user_id", userId);
  if (error) { console.error("[BolsoAI] erro ao carregar conquistas:", error.message); return []; }
  return (data || []).map((a) => a.achievement_id);
}

async function insertAchievement(userId, achievementId) {
  const { error } = await _sb
    .from("achievements")
    .insert({ user_id: userId, achievement_id: achievementId })
    .select();
  // erro de duplicidade (unique constraint) é esperado e pode ser ignorado
  if (error && error.code !== "23505") console.error("[BolsoAI] erro ao salvar conquista:", error.message);
}

/* ============================ SETTINGS ============================ */

async function getSettings(userId) {
  const { data, error } = await _sb.from("settings").select("*").eq("user_id", userId).single();
  if (error) return { preferencias: {} };
  return data;
}

async function updatePreferencias(userId, preferencias) {
  const { error } = await _sb
    .from("settings")
    .upsert({ user_id: userId, preferencias, atualizado_em: new Date().toISOString() }, { onConflict: "user_id" });
  if (error) console.error("[BolsoAI] erro ao salvar preferências:", error.message);
}

/* ============================ CONVERSAS (chat) ============================ */

// gravação "fire and forget" — nunca deve travar ou atrasar a UI do chat
function logConversation(userId, mensagem, resposta) {
  _sb.from("conversations").insert({ user_id: userId, mensagem, resposta }).then(({ error }) => {
    if (error) console.error("[BolsoAI] erro ao salvar conversa:", error.message);
  });
}

/* ============================ STORAGE (avatar) ============================ */

async function uploadAvatar(userId, file) {
  const extensao = file.name.split(".").pop();
  const caminho = `${userId}/avatar.${extensao}`;
  const { error } = await _sb.storage.from("avatars").upload(caminho, file, { upsert: true });
  if (error) { console.error("[BolsoAI] erro ao enviar avatar:", error.message); return null; }
  const { data } = _sb.storage.from("avatars").getPublicUrl(caminho);
  await updateAvatarUrl(userId, data.publicUrl);
  return data.publicUrl;
}

/* ============================ EXPORT ============================ */

window.BolsoSupabase = {
  client: _sb,
  auth: { signUp, signIn, signOut, getSession, sendPasswordReset, updatePassword, onAuthStateChange },
  db: {
    getProfile, updateSalario, updateAvatarUrl,
    listGastos, insertExpense, insertIncome, deleteExpense, deleteIncome, clearAllGastos,
    listRecurring, insertRecurring, deleteRecurring,
    listGoals, insertGoal, updateGoalProgress,
    listAchievements, insertAchievement,
    getSettings, updatePreferencias,
    logConversation,
  },
  storage: { uploadAvatar },
};
