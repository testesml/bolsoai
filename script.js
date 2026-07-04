// ===================== BolsoAI — lógica do app =====================
// Autenticação e persistência de dados via Supabase (ver supabase.js).
// Contas, senhas, gastos, receitas, metas, conquistas e preferências ficam
// guardados no banco do Supabase, protegidos por Row Level Security — cada
// usuário só acessa os próprios dados. A senha nunca passa em texto puro
// pelo nosso código: quem processa o login/cadastro é o Supabase Auth.

const CORES_CATEGORIA = {
  "Moradia & Contas": "#00f0ff",
  "Alimentação": "#39ff9d",
  "Transporte": "#ffcb47",
  "Saúde": "#ff5f7e",
  "Educação": "#9b5cff",
  "Lazer": "#ff2ec4",
  "Assinaturas": "#5cc8ff",
  "Outros": "#8991ac",
  "Renda": "#39ff9d",
};



const NOME_IA = "Grana";

// ===================== PERSONALIDADE DO GRANA =====================
// Banco de frases com variação, pra ele nunca soar repetitivo.
// A função fraseAleatoria() evita repetir a última frase usada de cada lista.
const _ultimaFraseUsada = {};
function fraseAleatoria(lista, chave) {
  if (lista.length === 1) return lista[0];
  let escolhida;
  do { escolhida = lista[Math.floor(Math.random() * lista.length)]; }
  while (escolhida === _ultimaFraseUsada[chave] && lista.length > 1);
  _ultimaFraseUsada[chave] = escolhida;
  return escolhida;
}

const FRASES_SAUDACAO_MANHA = [
  "Bom dia! ☀️ Café tomado, contas checadas — bora ver como tá sua grana hoje?",
  "Acordou cedo pra cuidar da grana, hein? Adoro essa disposição! ☀️",
  "Bom dia! Antes de mais nada: já viu quanto sobrou do mês passado? Vem comigo.",
];
const FRASES_SAUDACAO_TARDE = [
  "Boa tarde! Deu uma fugidinha do trabalho pra checar as finanças? Respeito. 👀",
  "Boa tarde! Bora ver como anda o seu bolso nesse meio de dia?",
  "E aí, boa tarde! Já almoçou ou já foi direto pro extrato? 😄",
];
const FRASES_SAUDACAO_NOITE = [
  "Boa noite! Fechando o dia com as contas em dia, isso sim é estilo. 🌙",
  "Boa noite! Antes de dormir, um resuminho rápido da sua grana:",
  "Boa noite! Hora perfeita pra revisar o dia e planejar amanhã. 🌙",
];

const FRASES_MOTIVACIONAIS = [
  "Lembrete do dia: você não precisa ser perfeito com dinheiro, só precisa ser consistente. 💪",
  "Cada real que você registra é um real que você entende melhor. Isso já é controle.",
  "Dinheiro guardado hoje é liberdade amanhã. Bora construir a sua.",
  "Pequenos ajustes todo mês valem mais que uma dieta financeira radical de um dia só.",
  "Você não controla o quanto ganha o tempo todo, mas controla pra onde vai. Isso é poder.",
  "Organizar a grana é like ir na academia: o resultado não aparece no dia 1, mas aparece.",
];

const FRASES_GASTO_ALTO = [
  "R$ {valor} em {categoria}? Você tá alimentando um exército secreto? 🍔",
  "Ok, R$ {valor} em {categoria} é gasto ou investimento em felicidade? Vou deixar passar dessa vez. 😄",
  "R$ {valor} de uma vez em {categoria}?! Respeito a ousadia, mas vamos ficar de olho.",
  "Registrado: R$ {valor} em {categoria}. Seu futuro eu agradece se isso não virar hábito. 👀",
];
const FRASES_GASTO_NORMAL = [
  "Gasto registrado! Mais um pra estatística do mês.",
  "Anotado! Seguindo o plano.",
  "Beleza, registrado. Você tá no controle. 🙂",
];
const FRASES_RECEITA = [
  "Entrou grana! Isso sim é notícia boa. 🎉",
  "Show, receita registrada! Bora fazer ela render.",
  "Dinheiro entrando é sempre bem-vindo por aqui. 💸",
];

const DICAS_FINANCEIRAS = [
  // economia
  "Regra dos 30 minutos: antes de qualquer compra não essencial acima de R$100, espere 30 minutos. Metade das vontades passa.",
  "Tenta separar 10% de tudo que entra assim que cai na conta, antes de gastar qualquer coisa. Se sobrar, sobrou — se não sobrar, você nem sente falta.",
  "Assinaturas duplicadas são o vilão silencioso. Dá uma olhada: você paga por 2 streamings parecidos?",
  "Compras parceladas somem da vista, mas não do bolso. Sempre soma o total parcelado antes de fechar.",
  // organização financeira
  "Categorizar seus gastos por pelo menos 30 dias é o jeito mais rápido de descobrir onde seu dinheiro realmente vai.",
  "Revisar o extrato uma vez por semana, 5 minutinhos, evita surpresa no fim do mês.",
  "Separar contas fixas de gastos variáveis no seu orçamento facilita MUITO enxergar onde cortar.",
  "Anota até os gastos pequenos — um cafezinho de R$8 por dia já são quase R$250 no mês.",
  // investimentos básicos
  "Antes de pensar em investir, monte a reserva de emergência. Investimento sem colchão de segurança é castelo de cartas.",
  "Juros compostos trabalham a seu favor quando você guarda, e contra você quando você deve. Escolha o lado certo. 😉",
  "Poupança rende pouco perto de outras opções de renda fixa — vale pesquisar antes de deixar tudo parado lá.",
  "Investir R$50 por mês com constância vale mais no longo prazo do que R$500 uma vez só e nunca mais.",
  // reserva de emergência
  "O ideal é ter de 3 a 6 meses das suas despesas guardado como reserva de emergência — começa pequeno, o importante é começar.",
  "Reserva de emergência não é investimento, é seguro. Ela precisa estar fácil de resgatar quando a vida aprontar.",
  // controle de cartão
  "Cartão de crédito não é dinheiro extra, é dinheiro do mês que vem adiantado. Trata ele assim.",
  "Se a fatura do cartão te surpreende todo mês, tenta anotar cada compra no cartão na hora, tipo um gasto normal.",
  "Pagar só o mínimo da fatura é uma armadilha de juros gigantes. Sempre que possível, quita o total.",
  // compras inteligentes
  "Lista de compras + estômago cheio = menos gasto por impulso no mercado. Testado e aprovado.",
  "Comparar preço em 2 ou 3 lugares antes de compras grandes pode economizar bem mais do que parece.",
  "Promoção só é economia se você já ia comprar aquilo mesmo. Senão, é gasto disfarçado de economia.",
  // hábitos financeiros
  "Definir um 'dia de revisão financeira' fixo no mês cria o hábito sem virar um peso mental.",
  "Comemorar pequenas conquistas financeiras (tipo bater a meta do mês) ajuda seu cérebro a criar o hábito de continuar.",
  "Se ficar de olho só no que falta, cansa. De vez em quando olha também pro que você já conquistou.",
  // planejamento
  "Definir metas com prazo (tipo 'R$3.000 até dezembro') funciona muito melhor do que 'quero economizar mais'.",
  "Todo início de mês, planeje: quanto entra, quanto é fixo, quanto sobra pra gastar sem culpa.",
  "Ter uma meta visual (uma foto do que você quer) ajuda a resistir a gastos por impulso. Cérebro gosta de imagem.",
];

// definição das conquistas — a condição recebe um "contexto" com dados já calculados
const CONQUISTAS_DEF = [
  { id: "primeiro_gasto", nome: "Primeiro passo", emoji: "🐣", desc: "Registrou o primeiro lançamento no BolsoAI.",
    condicao: (ctx) => ctx.totalLancamentos >= 1 },
  { id: "primeira_meta", nome: "Sonhador(a) com plano", emoji: "🎯", desc: "Criou sua primeira meta financeira.",
    condicao: (ctx) => ctx.totalMetas >= 1 },
  { id: "primeiro_mes_positivo", nome: "No azul", emoji: "🔵", desc: "Fechou um mês com saldo positivo.",
    condicao: (ctx) => ctx.saldoPositivoEsseMes === true },
  { id: "sete_dias", nome: "Semana de disciplina", emoji: "📅", desc: "Registrou gastos em pelo menos 7 dias diferentes.",
    condicao: (ctx) => ctx.diasDistintosRegistrados >= 7 },
  { id: "trinta_dias", nome: "Um mês de foco", emoji: "🗓️", desc: "Registrou gastos em pelo menos 30 dias diferentes.",
    condicao: (ctx) => ctx.diasDistintosRegistrados >= 30 },
  { id: "economizou_100", nome: "Primeiros R$100", emoji: "💵", desc: "Guardou R$100 ou mais numa meta.",
    condicao: (ctx) => ctx.maiorValorGuardadoMeta >= 100 },
  { id: "economizou_1000", nome: "Clube dos mil", emoji: "💰", desc: "Guardou R$1.000 ou mais numa meta.",
    condicao: (ctx) => ctx.maiorValorGuardadoMeta >= 1000 },
  { id: "meta_concluida", nome: "Meta batida!", emoji: "🏆", desc: "Concluiu uma meta financeira até o fim.",
    condicao: (ctx) => ctx.metaConcluida === true },
];

// ---------- referência de preços pra brincadeiras tipo "posso comprar um iPhone?" ----------
const PRECOS_REFERENCIA = [
  { chave: "pc gamer", regex: /pc\s*gamer|computador\s*gamer/, preco: 6000, emoji: "🖥️" },
  { chave: "iphone", regex: /iphone/, preco: 6500, emoji: "📱" },
  { chave: "carro", regex: /\bcarro\b|\bveiculo\b|\bveículo\b/, preco: 35000, emoji: "🚗" },
  { chave: "japao", regex: /jap[aã]o/, preco: 15000, emoji: "🗾" },
  { chave: "viagem", regex: /viag(em|ar)/, preco: 5000, emoji: "✈️" },
];

const AVATAR_POR_HUMOR = {
  rico: { emoji: "😎", status: "● empolgado com suas economias" },
  normal: { emoji: "🙂", status: "● de olho nas suas contas" },
  economico: { emoji: "🧐", status: "● ligeiro com os gastos esse mês" },
  emergencia: { emoji: "😬", status: "● modo emergência ativado" },
};

// ---------- elementos ----------
const telaLogin = document.getElementById("tela-login");
const telaPainel = document.getElementById("tela-painel");

const abas = document.querySelectorAll(".aba-auth");
const abasContainer = document.querySelector(".abas-auth");
const formEntrar = document.getElementById("form-entrar");
const formCadastrar = document.getElementById("form-cadastrar");
const erroEntrar = document.getElementById("erro-entrar");
const erroCadastrar = document.getElementById("erro-cadastrar");

const formRecuperar = document.getElementById("form-recuperar");
const erroRecuperar = document.getElementById("erro-recuperar");
const btnEsqueciSenha = document.getElementById("btn-esqueci-senha");
const btnCancelarRecuperar = document.getElementById("btn-cancelar-recuperar");
const formNovaSenha = document.getElementById("form-nova-senha");
const erroNovaSenha = document.getElementById("erro-nova-senha");

document.querySelectorAll(".btn-olho").forEach((btn) => {
  btn.addEventListener("click", () => {
    const alvo = document.getElementById(btn.dataset.alvo);
    alvo.type = alvo.type === "password" ? "text" : "password";
    btn.style.opacity = alvo.type === "text" ? "1" : "0.6";
  });
});

abas.forEach((aba) => {
  aba.addEventListener("click", () => {
    abas.forEach((a) => { a.classList.remove("ativa"); a.setAttribute("aria-selected", "false"); });
    aba.classList.add("ativa");
    aba.setAttribute("aria-selected", "true");
    abasContainer.dataset.ativa = aba.dataset.aba;
    formEntrar.classList.toggle("oculto", aba.dataset.aba !== "entrar");
    formCadastrar.classList.toggle("oculto", aba.dataset.aba !== "cadastrar");
    formRecuperar.classList.add("oculto");
    formNovaSenha.classList.add("oculto");
    erroEntrar.textContent = "";
    erroCadastrar.textContent = "";
  });
});

btnEsqueciSenha.addEventListener("click", () => {
  formEntrar.classList.add("oculto");
  formRecuperar.classList.remove("oculto");
  erroRecuperar.textContent = "";
});
btnCancelarRecuperar.addEventListener("click", () => {
  formRecuperar.classList.add("oculto");
  formEntrar.classList.remove("oculto");
});

formRecuperar.addEventListener("submit", async (e) => {
  e.preventDefault();
  erroRecuperar.textContent = "";
  const email = document.getElementById("recuperar-email").value.trim();
  const resultado = await BolsoSupabase.auth.sendPasswordReset(email);
  if (!resultado.ok) { erroRecuperar.textContent = "Não consegui enviar o e-mail. Confere se ele tá certo e tenta de novo."; return; }
  formRecuperar.reset();
  erroRecuperar.style.color = "";
  erroRecuperar.textContent = "Link enviado! Confere sua caixa de entrada (e o spam) pra redefinir a senha. ✉️";
});

// caso o usuário chegue aqui pelo link de recuperação enviado por e-mail
BolsoSupabase.auth.onAuthStateChange((evento) => {
  if (evento === "PASSWORD_RECOVERY") {
    telaPainel.classList.add("oculto");
    telaLogin.classList.remove("oculto");
    formEntrar.classList.add("oculto");
    formCadastrar.classList.add("oculto");
    formRecuperar.classList.add("oculto");
    formNovaSenha.classList.remove("oculto");
  }
});

formNovaSenha.addEventListener("submit", async (e) => {
  e.preventDefault();
  erroNovaSenha.textContent = "";
  const novaSenha = document.getElementById("nova-senha").value;
  if (novaSenha.length < 4) { erroNovaSenha.textContent = "A senha precisa ter pelo menos 4 caracteres."; return; }
  const resultado = await BolsoSupabase.auth.updatePassword(novaSenha);
  if (!resultado.ok) { erroNovaSenha.textContent = "Não consegui salvar a nova senha. Tenta de novo."; return; }
  formNovaSenha.reset();
  formNovaSenha.classList.add("oculto");
  formEntrar.classList.remove("oculto");
  erroEntrar.style.color = "";
  erroEntrar.textContent = "Senha alterada! Já pode entrar com ela.";
});

const saudacao = document.getElementById("saudacao");
const btnSair = document.getElementById("btn-sair");
const btnLimpar = document.getElementById("btn-limpar");

const formGasto = document.getElementById("form-gasto");
const inputDesc = document.getElementById("input-desc");
const inputCategoria = document.getElementById("input-categoria");
const inputValor = document.getElementById("input-valor");
const inputData = document.getElementById("input-data");
const inputRecorrente = document.getElementById("input-recorrente");

const listaRecibos = document.getElementById("lista-recibos");
const listaRecorrentes = document.getElementById("lista-recorrentes");
const donutSvg = document.getElementById("donut-svg");
const donutCentroValor = document.getElementById("donut-centro-valor");
const chartLegenda = document.getElementById("chart-legenda");

const orcamentoSecao = document.getElementById("orcamento");
const inputSalario = document.getElementById("input-salario");
const btnSalvarSalario = document.getElementById("btn-salvar-salario");
const orcamentoSalvoEl = document.getElementById("orcamento-salvo");
const saldoValorEl = document.getElementById("saldo-valor");
const saldoStatusEl = document.getElementById("saldo-status");
const barraOrcamentoEl = document.getElementById("barra-orcamento");
const orcamentoAlertaEl = document.getElementById("orcamento-alerta");
const btnPdf = document.getElementById("btn-pdf");

const totalMesEl = document.getElementById("total-mes");
const comparativoMesEl = document.getElementById("comparativo-mes");
const totalRecorrenteEl = document.getElementById("total-recorrente");
const qtdRecorrentesLegendaEl = document.getElementById("qtd-recorrentes-legenda");
const categoriaCampeaEl = document.getElementById("categoria-campea");
const categoriaCampeaValorEl = document.getElementById("categoria-campea-valor");
const qtdRecibosEl = document.getElementById("qtd-recibos");

// refs do chat (precisam existir ANTES da tentativa de login automático abaixo,
// já que entrarNoPainel() pode acessá-las de imediato se houver sessão salva)
const btnChatToggle = document.getElementById("btn-chat-toggle");
const painelChat = document.getElementById("painel-chat");
const btnChatFechar = document.getElementById("btn-chat-fechar");
const chatMensagens = document.getElementById("chat-mensagens");
const formChat = document.getElementById("form-chat");
const inputChat = document.getElementById("input-chat");
const chatSugestoes = document.getElementById("chat-sugestoes");
const chatAvatar = document.getElementById("chat-avatar");
const chatCabecalho = document.getElementById("chat-cabecalho");
const chatStatus = document.getElementById("chat-status");
const confeteContainer = document.getElementById("confete-container");

let usuarioId = null;   // uuid do usuário (auth.users.id no Supabase)
let usuarioNome = null; // nome exibido
let gastos = [];
let recorrentes = [];
let salario = 0;
let metas = [];
let conquistas = [];
let preferenciasUsuario = {}; // dica do dia / última saudação — vem da tabela settings

const formatoMoeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const formatoData = (isoStr) => {
  const [ano, mes, dia] = isoStr.split("-");
  return `${dia}/${mes}/${ano}`;
};

// contador animado (microinteração): anima um número de seu valor atual até o novo valor
function animarContador(elemento, valorFinal, formatar) {
  if (!elemento) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    elemento.textContent = formatar(valorFinal);
    elemento.dataset.valorAtual = valorFinal;
    return;
  }
  const valorInicial = parseFloat(elemento.dataset.valorAtual || "0") || 0;
  const duracao = 650;
  const inicio = performance.now();
  cancelAnimationFrame(elemento.__raf);
  function passo(agora) {
    const progresso = Math.min((agora - inicio) / duracao, 1);
    const facilitado = 1 - Math.pow(1 - progresso, 3);
    const atual = valorInicial + (valorFinal - valorInicial) * facilitado;
    elemento.textContent = formatar(atual);
    if (progresso < 1) {
      elemento.__raf = requestAnimationFrame(passo);
    } else {
      elemento.dataset.valorAtual = valorFinal;
    }
  }
  elemento.__raf = requestAnimationFrame(passo);
}

// ---------- cadastro ----------
formCadastrar.addEventListener("submit", async (e) => {
  e.preventDefault();
  erroCadastrar.textContent = "";
  erroCadastrar.style.color = "";

  const nome = document.getElementById("cad-nome").value.trim();
  const email = document.getElementById("cad-email").value.trim();
  const senha = document.getElementById("cad-senha").value;
  const confirma = document.getElementById("cad-senha-confirma").value;

  if (nome.length < 2) { erroCadastrar.textContent = "Digite um nome de usuário."; return; }
  if (senha.length < 4) { erroCadastrar.textContent = "A senha precisa ter pelo menos 4 caracteres."; return; }
  if (senha !== confirma) { erroCadastrar.textContent = "As senhas não são iguais."; return; }

  const resultado = await BolsoSupabase.auth.signUp({ nome, email, senha });
  if (!resultado.ok) {
    const msg = (resultado.error && resultado.error.message) || "";
    erroCadastrar.textContent = /registered|existe|already/i.test(msg)
      ? "Já existe uma conta com esse e-mail."
      : "Não consegui criar sua conta. Confere os dados e tenta de novo.";
    return;
  }

  if (resultado.precisaConfirmarEmail) {
    erroCadastrar.style.color = "#39ff9d";
    erroCadastrar.textContent = "Quase lá! Chegou um link de confirmação no seu e-mail — depois de confirmar, é só entrar normalmente.";
    formCadastrar.reset();
    return;
  }

  await entrarNoPainel(resultado.user.id, nome);
});

// ---------- login (e-mail + senha, fluxo padrão do Supabase Auth) ----------
formEntrar.addEventListener("submit", async (e) => {
  e.preventDefault();
  erroEntrar.textContent = "";
  erroEntrar.style.color = "";

  const email = document.getElementById("entrar-email").value.trim();
  const senha = document.getElementById("entrar-senha").value;

  const resultado = await BolsoSupabase.auth.signIn({ email, senha });
  if (!resultado.ok) {
    const msg = (resultado.error && resultado.error.message) || "";
    erroEntrar.textContent = /invalid/i.test(msg)
      ? "E-mail ou senha incorretos."
      : "Não consegui entrar. Confere os dados e tenta de novo.";
    return;
  }

  const perfil = await BolsoSupabase.db.getProfile(resultado.user.id);
  await entrarNoPainel(resultado.user.id, (perfil && perfil.nome) || email);
});

btnSair.addEventListener("click", async () => {
  await BolsoSupabase.auth.signOut();
  usuarioId = null;
  usuarioNome = null;
  gastos = [];
  recorrentes = [];
  metas = [];
  conquistas = [];
  preferenciasUsuario = {};
  formEntrar.reset();
  telaPainel.classList.add("oculto");
  telaLogin.classList.remove("oculto");
  fecharChat();
  btnChatToggle.classList.add("oculto");
});

// ---------- entrar no painel ----------
async function entrarNoPainel(id, nome) {
  usuarioId = id;
  usuarioNome = nome;

  const [perfil, listaGastos, listaRecorrentes, listaMetas, idsConquistas, settings] = await Promise.all([
    BolsoSupabase.db.getProfile(id),
    BolsoSupabase.db.listGastos(id),
    BolsoSupabase.db.listRecurring(id),
    BolsoSupabase.db.listGoals(id),
    BolsoSupabase.db.listAchievements(id),
    BolsoSupabase.db.getSettings(id),
  ]);

  salario = perfil ? Number(perfil.salario) || 0 : 0;
  inputSalario.value = salario > 0 ? salario : "";
  gastos = listaGastos;
  recorrentes = listaRecorrentes;
  metas = listaMetas;
  conquistas = idsConquistas.map((idConquista) => ({ id: idConquista }));
  preferenciasUsuario = (settings && settings.preferencias) || {};

  await gerarRecorrentesDoMes();

  telaLogin.classList.add("oculto");
  telaPainel.classList.remove("oculto");
  saudacao.textContent = `Olá, ${nome}`;

  renderizarTudo();
  btnChatToggle.classList.remove("oculto");
  atualizarAvatar(calcularHumor());
  if (!chatMensagens.children.length) iniciarChat();
  verificarSaudacaoDiaria();
  avaliarConquistas();
}

// tenta manter sessão ao recarregar a página
(async function tentarSessaoSalva() {
  inputData.valueAsDate = new Date();
  const sessao = await BolsoSupabase.auth.getSession();
  if (!sessao || !sessao.user) return;
  const perfil = await BolsoSupabase.db.getProfile(sessao.user.id);
  if (perfil) await entrarNoPainel(sessao.user.id, perfil.nome);
})();

btnSalvarSalario.addEventListener("click", async () => {
  const valor = parseFloat(inputSalario.value);
  salario = !isNaN(valor) && valor >= 0 ? valor : 0;
  renderizarOrcamento();
  orcamentoSalvoEl.classList.remove("oculto");
  clearTimeout(window.__salarioTimeout);
  window.__salarioTimeout = setTimeout(() => orcamentoSalvoEl.classList.add("oculto"), 2200);
  await BolsoSupabase.db.updateSalario(usuarioId, salario);
});

btnLimpar.addEventListener("click", async () => {
  if (!gastos.length) return;
  if (!confirm("Isso vai apagar todos os seus lançamentos (os gastos recorrentes cadastrados continuam salvos). Tem certeza?")) return;
  gastos = [];
  renderizarTudo();
  await BolsoSupabase.db.clearAllGastos(usuarioId);
});

// gera automaticamente, uma vez por mês, um lançamento pra cada gasto recorrente
async function gerarRecorrentesDoMes() {
  if (!recorrentes.length) return;
  const mesAtual = new Date().toISOString().slice(0, 7); // "AAAA-MM"
  if (preferenciasUsuario.ultimaGeracaoRecorrentes === mesAtual) return;

  const diasNoMes = new Date(Number(mesAtual.slice(0, 4)), Number(mesAtual.slice(5, 7)), 0).getDate();

  for (const r of recorrentes) {
    const jaExiste = gastos.some((g) => g.recorrenteId === r.id && g.data.slice(0, 7) === mesAtual);
    if (jaExiste) continue;
    const dia = String(Math.min(r.diaDoMes, diasNoMes)).padStart(2, "0");
    const data = `${mesAtual}-${dia}`;
    const id = await BolsoSupabase.db.insertExpense(usuarioId, { desc: r.desc, categoria: r.categoria, valor: r.valor, data, recorrenteId: r.id });
    if (id) gastos.unshift({ id, desc: r.desc, categoria: r.categoria, valor: r.valor, data, recorrenteId: r.id, tipo: "saida" });
  }

  preferenciasUsuario.ultimaGeracaoRecorrentes = mesAtual;
  await BolsoSupabase.db.updatePreferencias(usuarioId, preferenciasUsuario);
}

function gerarId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// ---------- adicionar gasto ----------
formGasto.addEventListener("submit", async (e) => {
  e.preventDefault();

  const desc = inputDesc.value.trim();
  const categoria = inputCategoria.value;
  const valor = parseFloat(inputValor.value);
  const data = inputData.value;
  const ehRecorrente = inputRecorrente.checked;

  if (!desc || isNaN(valor) || valor <= 0 || !data) return;

  let recorrenteId = null;
  if (ehRecorrente) {
    recorrenteId = await BolsoSupabase.db.insertRecurring(usuarioId, { desc, categoria, valor, diaDoMes: Number(data.slice(8, 10)) });
    recorrentes.push({ id: recorrenteId, desc, categoria, valor, diaDoMes: Number(data.slice(8, 10)) });
  }

  const id = await BolsoSupabase.db.insertExpense(usuarioId, { desc, categoria, valor, data, recorrenteId });
  gastos.unshift({ id, desc, categoria, valor, data, recorrenteId, tipo: "saida" });
  renderizarTudo();

  formGasto.reset();
  inputData.valueAsDate = new Date();
  inputDesc.focus();
});

async function excluirGasto(id) {
  const item = gastos.find((g) => g.id === id);
  gastos = gastos.filter((g) => g.id !== id);
  renderizarTudo();
  if (!item) return;
  if (item.tipo === "entrada") await BolsoSupabase.db.deleteIncome(id);
  else await BolsoSupabase.db.deleteExpense(id);
}

async function excluirRecorrente(id) {
  if (!confirm("Isso para a repetição automática desse gasto (os lançamentos já feitos continuam na lista). Confirma?")) return;
  recorrentes = recorrentes.filter((r) => r.id !== id);
  renderizarTudo();
  await BolsoSupabase.db.deleteRecurring(id);
}

// ---------- renderização ----------
function renderizarTudo() {
  renderizarOrcamento();
  renderizarResumo();
  renderizarLista();
  renderizarRecorrentes();
  renderizarDonut();
}

// ---------- salário / saldo / alerta ----------
function renderizarOrcamento() {
  const doMes = gastosDoMesAtual();
  const totalGasto = doMes.reduce((s, g) => s + g.valor, 0);

  orcamentoSecao.classList.remove("orcamento--ok", "orcamento--atencao", "orcamento--perigo");

  if (!salario || salario <= 0) {
    saldoValorEl.textContent = "defina seu salário →";
    saldoStatusEl.textContent = "assim você sabe quando o mês tá apertando.";
    barraOrcamentoEl.style.width = "0%";
    orcamentoAlertaEl.classList.add("oculto");
    return;
  }

  const saldo = salario - totalGasto;
  const pctGasto = Math.min((totalGasto / salario) * 100, 100);
  animarContador(saldoValorEl, saldo, (v) => formatoMoeda.format(v));
  barraOrcamentoEl.style.width = `${pctGasto}%`;

  if (saldo < 0) {
    orcamentoSecao.classList.add("orcamento--perigo");
    saldoStatusEl.textContent = `você já gastou ${formatoMoeda.format(totalGasto)} de ${formatoMoeda.format(salario)} este mês.`;
    orcamentoAlertaEl.textContent = `⚠️ Você está no negativo em ${formatoMoeda.format(Math.abs(saldo))}. Segura a mão nos próximos gastos até o salário cair de novo.`;
    orcamentoAlertaEl.classList.remove("oculto");
  } else if (pctGasto >= 80) {
    orcamentoSecao.classList.add("orcamento--atencao");
    saldoStatusEl.textContent = `já se foram ${pctGasto.toFixed(0)}% do salário este mês.`;
    orcamentoAlertaEl.textContent = `🟡 Atenção: seu salário tá quase acabando. Ainda restam ${formatoMoeda.format(saldo)} — pense bem antes de novos gastos.`;
    orcamentoAlertaEl.classList.remove("oculto");
  } else {
    orcamentoSecao.classList.add("orcamento--ok");
    saldoStatusEl.textContent = `${pctGasto.toFixed(0)}% do salário já usado este mês.`;
    orcamentoAlertaEl.classList.add("oculto");
  }
}

// despesas (saída) de um mês/ano específico — usada tanto pelo mês atual quanto por comparativos
function despesasDoMes(mes, ano) {
  return gastos.filter((g) => {
    if (g.tipo === "entrada") return false;
    const d = new Date(g.data + "T00:00:00");
    return d.getMonth() === mes && d.getFullYear() === ano;
  });
}

function receitasDoMes(mes, ano) {
  return gastos.filter((g) => {
    if (g.tipo !== "entrada") return false;
    const d = new Date(g.data + "T00:00:00");
    return d.getMonth() === mes && d.getFullYear() === ano;
  });
}

function gastosDoMesAtual() {
  const agora = new Date();
  return despesasDoMes(agora.getMonth(), agora.getFullYear());
}

function receitasDoMesAtual() {
  const agora = new Date();
  return receitasDoMes(agora.getMonth(), agora.getFullYear());
}

function todasDespesas() {
  return gastos.filter((g) => g.tipo !== "entrada");
}

function agruparPorCategoria(lista) {
  return lista.reduce((acc, g) => {
    acc[g.categoria] = (acc[g.categoria] || 0) + g.valor;
    return acc;
  }, {});
}

function renderizarResumo() {
  const doMes = gastosDoMesAtual();
  const total = doMes.reduce((s, g) => s + g.valor, 0);
  animarContador(totalMesEl, total, (v) => formatoMoeda.format(v));
  comparativoMesEl.textContent = doMes.length
    ? `em ${doMes.length} lançamento${doMes.length > 1 ? "s" : ""} este mês`
    : "comece a registrar pra ver sua evolução";

  const totalRecorrente = recorrentes.reduce((s, r) => s + r.valor, 0);
  animarContador(totalRecorrenteEl, totalRecorrente, (v) => formatoMoeda.format(v));
  qtdRecorrentesLegendaEl.textContent = recorrentes.length
    ? `${recorrentes.length} gasto${recorrentes.length > 1 ? "s" : ""} fixo${recorrentes.length > 1 ? "s" : ""} por mês`
    : "nenhum gasto recorrente cadastrado";

  animarContador(qtdRecibosEl, gastos.length, (v) => Math.round(v).toString());

  const despesas = todasDespesas();
  if (!despesas.length) {
    categoriaCampeaEl.textContent = "—";
    categoriaCampeaValorEl.textContent = "nenhum gasto ainda";
    return;
  }
  const porCategoria = agruparPorCategoria(despesas);
  const [nomeCampea, valorCampea] = Object.entries(porCategoria).sort((a, b) => b[1] - a[1])[0];
  categoriaCampeaEl.textContent = nomeCampea;
  categoriaCampeaValorEl.textContent = formatoMoeda.format(valorCampea) + " no total";
}

function renderizarLista() {
  if (!gastos.length) {
    listaRecibos.innerHTML = `<p class="lista-vazia">Nenhum lançamento ainda. Seu primeiro gasto aparece aqui. ⚡</p>`;
    return;
  }
  listaRecibos.innerHTML = gastos.map((g) => {
    const ehEntrada = g.tipo === "entrada";
    return `
    <div class="recibo" data-id="${g.id}">
      <div class="recibo-topo">
        <div>
          <div class="recibo-desc">${escaparHtml(g.desc)} ${g.recorrenteId ? '<span class="badge-recorrente">recorrente</span>' : ""} ${ehEntrada ? '<span class="badge-recorrente" style="background:rgba(57,255,157,0.14);color:var(--green);border-color:rgba(57,255,157,0.35);">receita</span>' : ""}</div>
          <div class="recibo-categoria">${escaparHtml(g.categoria)}</div>
        </div>
        <div class="recibo-valor ${ehEntrada ? "recibo-valor-entrada" : ""}">${ehEntrada ? "+" : ""}${formatoMoeda.format(g.valor)}</div>
      </div>
      <div class="recibo-rodape">
        <span class="recibo-data">${formatoData(g.data)}</span>
        <button class="recibo-excluir" data-id="${g.id}">excluir</button>
      </div>
    </div>
  `;
  }).join("");

  listaRecibos.querySelectorAll(".recibo-excluir").forEach((btn) => {
    btn.addEventListener("click", () => excluirGasto(btn.dataset.id));
  });
}

function renderizarRecorrentes() {
  if (!recorrentes.length) {
    listaRecorrentes.innerHTML = `<p class="lista-vazia">Nenhum gasto recorrente ainda. Marque a caixinha ao adicionar um gasto fixo.</p>`;
    return;
  }
  listaRecorrentes.innerHTML = recorrentes.map((r) => `
    <div class="recorrente-item">
      <div class="recorrente-info">
        <span class="recorrente-desc">${escaparHtml(r.desc)}</span>
        <span class="recorrente-meta">${escaparHtml(r.categoria)} · todo dia ${r.diaDoMes}</span>
      </div>
      <span class="recorrente-valor">${formatoMoeda.format(r.valor)}</span>
      <button class="recorrente-excluir" data-id="${r.id}" title="parar repetição">✕</button>
    </div>
  `).join("");

  listaRecorrentes.querySelectorAll(".recorrente-excluir").forEach((btn) => {
    btn.addEventListener("click", () => excluirRecorrente(btn.dataset.id));
  });
}

function renderizarDonut() {
  const doMes = gastosDoMesAtual();
  const total = doMes.reduce((s, g) => s + g.valor, 0);
  donutCentroValor.textContent = formatoMoeda.format(total).replace(",00", "");

  if (!doMes.length) {
    donutSvg.innerHTML = "";
    chartLegenda.innerHTML = `<p class="chart-vazio">Registre um gasto pra ver o gráfico aparecer aqui.</p>`;
    return;
  }

  const porCategoria = agruparPorCategoria(doMes);
  const ordenado = Object.entries(porCategoria).sort((a, b) => b[1] - a[1]);

  const raio = 80, cx = 100, cy = 100;
  const circunferencia = 2 * Math.PI * raio;
  let acumulado = 0;

  const circulos = ordenado.map(([nome, valor]) => {
    const fracao = valor / total;
    const comprimento = fracao * circunferencia;
    const offset = circunferencia - acumulado;
    acumulado += comprimento;
    const cor = CORES_CATEGORIA[nome] || "#8991ac";
    return `<circle cx="${cx}" cy="${cy}" r="${raio}" fill="none" stroke="${cor}"
              stroke-width="22" stroke-dasharray="${comprimento} ${circunferencia - comprimento}"
              stroke-dashoffset="${offset}" style="filter: drop-shadow(0 0 6px ${cor}99);"/>`;
  }).join("");

  donutSvg.innerHTML = `<circle cx="${cx}" cy="${cy}" r="${raio}" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="22"/>${circulos}`;

  chartLegenda.innerHTML = ordenado.map(([nome, valor]) => {
    const pct = Math.round((valor / total) * 100);
    const cor = CORES_CATEGORIA[nome] || "#8991ac";
    return `
      <div class="legenda-linha">
        <span class="legenda-cor" style="background:${cor}; box-shadow:0 0 8px ${cor}aa;"></span>
        <span class="legenda-nome">${escaparHtml(nome)}</span>
        <span class="legenda-valor">${formatoMoeda.format(valor)} · ${pct}%</span>
      </div>
    `;
  }).join("");
}

// ---------- relatório em PDF ----------
btnPdf.addEventListener("click", gerarRelatorioPdf);

function gerarRelatorioPdf() {
  if (!gastos.length) { alert("Você ainda não tem nenhum gasto registrado pra gerar o relatório."); return; }
  if (!window.jspdf) { alert("Não consegui carregar a biblioteca de PDF. Verifique sua conexão e tente de novo."); return; }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  const agora = new Date();
  const mesAtual = agora.toISOString().slice(0, 7);
  const doMes = gastosDoMesAtual();
  const totalMes = doMes.reduce((s, g) => s + g.valor, 0);
  const totalGeral = todasDespesas().reduce((s, g) => s + g.valor, 0);
  const saldo = salario > 0 ? salario - totalMes : null;

  // cabeçalho
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(20, 20, 30);
  doc.text("BolsoAI — Relatório de Gastos", 14, 20);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(90, 90, 100);
  doc.text(`Usuário: ${usuarioNome}`, 14, 28);
  doc.text(`Gerado em: ${agora.toLocaleDateString("pt-BR")} às ${agora.toLocaleTimeString("pt-BR")}`, 14, 33);

  // resumo
  let y = 44;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(20, 20, 30);
  doc.text("Resumo do mês atual", 14, y);
  y += 7;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(60, 60, 70);
  doc.text(`Total gasto no mês: ${formatoMoeda.format(totalMes)}`, 14, y); y += 6;
  if (salario > 0) {
    doc.text(`Salário informado: ${formatoMoeda.format(salario)}`, 14, y); y += 6;
    doc.text(`Saldo do mês: ${formatoMoeda.format(saldo)} ${saldo < 0 ? "(negativo)" : ""}`, 14, y); y += 6;
  }
  doc.text(`Total gasto geral (todos os registros): ${formatoMoeda.format(totalGeral)}`, 14, y); y += 10;

  // tabela de lançamentos
  const linhas = [...gastos]
    .sort((a, b) => (a.data < b.data ? 1 : -1))
    .map((g) => [
      formatoData(g.data),
      g.desc,
      g.categoria,
      formatoMoeda.format(g.valor),
      g.tipo === "entrada" ? "Receita" : (g.recorrenteId ? "Gasto (recorrente)" : "Gasto"),
    ]);

  doc.autoTable({
    startY: y,
    head: [["Data", "Descrição", "Categoria", "Valor", "Tipo"]],
    body: linhas,
    styles: { fontSize: 9, textColor: [40, 40, 50] },
    headStyles: { fillColor: [15, 20, 35], textColor: [255, 255, 255] },
    alternateRowStyles: { fillColor: [245, 246, 250] },
    margin: { left: 14, right: 14 },
  });

  doc.save(`bolsoai-relatorio-${usuarioId}-${mesAtual}.pdf`);
}

function escaparHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// ===================== CHAT FINANCEIRO INTELIGENTE =====================
// Chatbot local (sem servidor/API externa) que responde perguntas sobre os
// gastos reais do usuário e permite registrar novos lançamentos por texto,
// com correção simples de erros de digitação e categorização automática.

// palavras-chave por categoria, usadas tanto pra detectar categoria quanto pra corrigir erros de digitação
const PALAVRAS_CATEGORIA = {
  "Alimentação": ["mercado", "supermercado", "ifood", "restaurante", "comida", "lanche", "padaria", "almoco", "almoço", "janta", "jantar", "pizza", "hamburguer", "hamburger", "feira", "acougue", "açougue", "delivery"],
  "Transporte": ["uber", "gasolina", "combustivel", "combustível", "onibus", "ônibus", "metro", "metrô", "taxi", "99", "estacionamento", "pedagio", "pedágio", "carro", "moto"],
  "Saúde": ["farmacia", "farmácia", "remedio", "remédio", "medico", "médico", "consulta", "dentista", "academia", "plano"],
  "Moradia & Contas": ["aluguel", "luz", "agua", "água", "internet", "condominio", "condomínio", "gas", "gás", "iptu", "celular", "energia"],
  "Educação": ["escola", "curso", "faculdade", "livro", "mensalidade", "material"],
  "Lazer": ["cinema", "show", "jogo", "festa", "viagem", "bar", "balada", "passeio"],
  "Assinaturas": ["netflix", "spotify", "assinatura", "prime", "hbo", "disney", "youtube"],
};
const PALAVRAS_ENTRADA = ["recebi", "ganhei", "salario", "salário", "pagamento", "freela", "freelance", "renda", "reembolso", "vendi"];
const PALAVRAS_IGNORAR = ["gastei", "paguei", "recebi", "ganhei", "comprei", "de", "do", "da", "no", "na", "em", "com", "reais", "real", "r$", "hoje", "ontem"];

// ===================== NLU FLEXÍVEL — INTENÇÕES SOCIAIS =====================
// Em vez de exigir a palavra exata, o BolsoAI reconhece variações e sinônimos
// de saudação, elogio e agradecimento, incluindo pequenos erros de digitação
// (via distanciaLevenshtein, reaproveitada da detecção de categoria).
const PALAVRAS_SAUDACAO = [
  "oi", "ola", "olá", "opa", "eae", "e ai", "e aí", "eai", "salve", "fala", "alo", "alô",
  "bom dia", "boa tarde", "boa noite", "hey", "oii", "oiii",
];
const PALAVRAS_ELOGIO = [
  "maravilhoso", "maravilhosa", "incrivel", "incrível", "ficou muito bom", "ficou otimo",
  "ficou ótimo", "muito bom", "show", "top", "perfeito", "perfeita", "sensacional", "demais",
  "mandou bem", "arrasou", "bacana", "legal", "massa", "daora", "excelente", "otimo", "ótimo",
  "genial", "5 estrelas", "nota 10", "adorei", "amei",
];
const PALAVRAS_AGRADECIMENTO = [
  "valeu", "obrigado", "obrigada", "brigadao", "brigadão", "brigada", "tmj", "vlw",
  "grato", "grata", "agradecido", "agradecida",
];

// checa se `low` contém, como frase completa ou token isolado (com tolerância a erro
// de digitação em palavras >=4 letras), algum item da lista informada
function contemPalavraOuFrase(low, lista) {
  for (const item of lista) {
    if (item.includes(" ") && low.includes(item)) return true;
  }
  const tokens = low.replace(/[^\p{L}0-9\s]/gu, " ").split(/\s+/).filter(Boolean);
  for (const token of tokens) {
    for (const item of lista) {
      if (item.includes(" ")) continue;
      if (token === item) return true;
      if (token.length >= 4 && item.length >= 4 && distanciaLevenshtein(token, item) <= 1) return true;
    }
  }
  return false;
}

// só aciona intenção social quando a mensagem não parece um lançamento
// (isto é, sem número junto) — assim "show" isolado é elogio, mas
// "gastei 50 no show" continua sendo interpretado como gasto normalmente
function detectarIntencaoSocial(low) {
  if (/\d/.test(low)) return null;
  if (contemPalavraOuFrase(low, PALAVRAS_AGRADECIMENTO)) return "agradecimento";
  if (contemPalavraOuFrase(low, PALAVRAS_ELOGIO)) return "elogio";
  if (contemPalavraOuFrase(low, PALAVRAS_SAUDACAO)) return "saudacao";
  return null;
}

const FRASES_SAUDACAO_CHAT = [
  "Oi! Como posso ajudar com sua grana hoje? 😊",
  "E aí! Bora cuidar das finanças? Me conta o que precisa.",
  "Olá! Tô aqui, prontinho pra ajudar com gastos, metas ou dúvidas. 🙂",
];
const FRASES_ELOGIO_CHAT = [
  "Aaah, valeu! Fico feliz em ajudar. 😄",
  "Po, isso me deixa animado pra continuar cuidando da sua grana!",
  "Fico feliz que tenha gostado! Bora continuar assim. 🚀",
];
const FRASES_AGRADECIMENTO_CHAT = [
  "De nada! Tamo junto nessa. 🤝",
  "Sempre às ordens! Qualquer coisa é só chamar.",
  "Disponha! Adoro ajudar com sua grana. 💪",
];

function distanciaLevenshtein(a, b) {
  const m = a.length, n = b.length;
  const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 0; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const custo = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + custo);
    }
  }
  return d[m][n];
}

function abrirChat() {
  painelChat.classList.remove("oculto");
  btnChatToggle.setAttribute("aria-expanded", "true");
  btnChatToggle.classList.remove("tem-novidade");
  inputChat.focus();
  chatMensagens.scrollTop = chatMensagens.scrollHeight;
}
function fecharChat() {
  painelChat.classList.add("oculto");
  btnChatToggle.setAttribute("aria-expanded", "false");
}
btnChatToggle.addEventListener("click", () => {
  painelChat.classList.contains("oculto") ? abrirChat() : fecharChat();
});
btnChatFechar.addEventListener("click", fecharChat);

chatSugestoes.querySelectorAll(".chat-sugestao").forEach((btn) => {
  btn.addEventListener("click", () => {
    inputChat.value = btn.dataset.msg;
    formChat.requestSubmit();
  });
});

function iniciarChat() {
  adicionarMensagemBot(`E aí, ${usuarioNome}! Eu sou o <strong>Grana</strong> 🤖, seu parceiro financeiro por aqui. Pergunte coisas como <em>"quanto gastei este mês?"</em>, <em>"sou rico?"</em> ou registre gastos direto por texto, tipo <em>"gastei 50 reais no mercado"</em>. Também dá pra criar metas: <em>"minha meta é 3000 para o Japão"</em>.`);
}

function adicionarMensagemUsuario(texto) {
  const div = document.createElement("div");
  div.className = "chat-msg chat-msg-usuario";
  div.textContent = texto;
  chatMensagens.appendChild(div);
  chatMensagens.scrollTop = chatMensagens.scrollHeight;
}

function adicionarMensagemBot(html) {
  const div = document.createElement("div");
  div.className = "chat-msg chat-msg-bot";
  div.innerHTML = html;
  chatMensagens.appendChild(div);
  chatMensagens.scrollTop = chatMensagens.scrollHeight;
  return div;
}

function mostrarDigitando() {
  const div = document.createElement("div");
  div.className = "chat-digitando";
  div.id = "chat-digitando-atual";
  div.innerHTML = "<span></span><span></span><span></span>";
  chatMensagens.appendChild(div);
  chatMensagens.scrollTop = chatMensagens.scrollHeight;
  return div;
}

formChat.addEventListener("submit", (e) => {
  e.preventDefault();
  const texto = inputChat.value.trim();
  if (!texto) return;
  adicionarMensagemUsuario(texto);
  inputChat.value = "";
  const indicador = mostrarDigitando();
  setTimeout(async () => {
    indicador.remove();
    const totalAntes = chatMensagens.children.length;
    await processarMensagemChat(texto);
    if (usuarioId) {
      const resposta = Array.from(chatMensagens.children)
        .slice(totalAntes)
        .filter((el) => el.classList.contains("chat-msg-bot"))
        .map((el) => el.textContent)
        .join(" ");
      if (resposta) BolsoSupabase.db.logConversation(usuarioId, texto, resposta);
    }
  }, 420 + Math.random() * 260);
});

// ===================== MEMÓRIA DE CONVERSA (fluxos multi-turno) =====================
// Guarda o "assunto pendente" entre uma mensagem e outra, permitindo diálogos como:
// "quero juntar dinheiro" -> "quanto?" -> "5000" -> "em quanto tempo?" -> "10 meses"
// -> "você precisará guardar ~R$500/mês". Digitar "cancelar" a qualquer momento
// interrompe o fluxo sem afetar o restante do chat.
let contextoConversa = null;

function extrairNumero(low) {
  const m = low.match(/(\d+(?:[.,]\d{1,2})?)/);
  if (!m) return null;
  const valor = parseFloat(m[1].replace(",", "."));
  return isNaN(valor) ? null : valor;
}

async function processarContextoConversa(textoOriginal, low, humorAtual) {
  const ctx = contextoConversa;
  if (!ctx) return false;

  if (/^cancelar$/.test(low.trim())) {
    contextoConversa = null;
    adicionarMensagemBot("Beleza, cancelei esse fluxo. Se quiser recomeçar é só chamar de novo. 🙂");
    return true;
  }

  if (ctx.tipo === "meta_nome") {
    let nome = textoOriginal.trim();
    nome = nome.charAt(0).toUpperCase() + nome.slice(1);
    contextoConversa = { tipo: "meta_valor", nome };
    adicionarMensagemBot(`Legal, "${escaparHtml(nome)}"! Quanto você quer juntar pra essa meta? (digite só o número)`);
    return true;
  }

  if (ctx.tipo === "meta_valor") {
    const valor = extrairNumero(low);
    if (!valor) {
      adicionarMensagemBot("Não peguei o valor 🤔. Pode me dizer um número, tipo '3000'? (ou 'cancelar' pra sair)");
      return true;
    }
    contextoConversa = { tipo: "meta_prazo", nome: ctx.nome, valor };
    adicionarMensagemBot("Em quanto tempo você quer atingir isso? (ex: '10 meses' — ou digite 'sem prazo')");
    return true;
  }

  if (ctx.tipo === "meta_prazo") {
    let prazoMeses = null;
    if (!/sem\s+prazo/.test(low)) {
      let m = low.match(/(\d+)\s*(m[eê]s|meses)/);
      if (m) prazoMeses = parseInt(m[1], 10);
      else {
        m = low.match(/(\d+)\s*ano/);
        if (m) prazoMeses = parseInt(m[1], 10) * 12;
        else {
          const n = extrairNumero(low);
          if (n) prazoMeses = Math.round(n);
        }
      }
    }
    await criarMeta(ctx.nome, ctx.valor);
    let texto = `🎯 Meta criada: <strong>${escaparHtml(ctx.nome)}</strong> — ${formatoMoeda.format(ctx.valor)}.`;
    if (prazoMeses && prazoMeses > 0) {
      const mensal = ctx.valor / prazoMeses;
      texto += ` Você precisará guardar aproximadamente <strong>${formatoMoeda.format(mensal)}</strong> por mês pra chegar lá em ${prazoMeses} ${prazoMeses > 1 ? "meses" : "mês"}.`;
    }
    texto += ` Quando guardar algo me avisa, tipo "guardei 100 na meta".`;
    contextoConversa = null;
    atualizarAvatar(humorAtual, "feliz");
    adicionarMensagemBot(texto);
    return true;
  }

  contextoConversa = null;
  return false;
}

// ===================== ATUALIZAÇÃO DE SALÁRIO PELO CHAT =====================
// Distingue renda contínua ("meu salário é 3000", "ganho 2500") — que atualiza
// o salário mensal — de recebimentos pontuais ("recebi 500", "ganhei 100"),
// que continuam sendo tratados como receita avulsa por interpretarLancamento.
function interpretarAtualizacaoSalario(low) {
  let m = low.match(/sal[aá]rio\s*(?:mensal)?\s*(?:[eé]|eh|:|de)?\s*r?\$?\s*(\d+(?:[.,]\d{1,2})?)/);
  if (!m) m = low.match(/\bganho\s+r?\$?\s*(\d+(?:[.,]\d{1,2})?)\b/);
  if (!m) return null;
  const valor = parseFloat(m[1].replace(",", "."));
  if (isNaN(valor) || valor <= 0) return null;
  return valor;
}

async function processarMensagemChat(textoOriginal) {
  const low = textoOriginal.toLowerCase();
  const humorAtual = calcularHumor();

  // 0) fluxo de conversa em andamento (memória de contexto)
  if (await processarContextoConversa(textoOriginal, low, humorAtual)) return;

  // 1) comandos de meta (criar / guardar)
  const comandoMeta = interpretarComandoMeta(textoOriginal, low);
  if (comandoMeta) {
    if (comandoMeta.acao === "criar") {
      await criarMeta(comandoMeta.desc, comandoMeta.valor);
      atualizarAvatar(humorAtual, "feliz");
      adicionarMensagemBot(`🎯 Meta criada: <strong>${escaparHtml(comandoMeta.desc)}</strong> — ${formatoMoeda.format(comandoMeta.valor)}. Bora guardar grana pra isso! Quando guardar algo me avisa, tipo "guardei 100 na meta".`);
      return;
    }
    if (comandoMeta.acao === "guardar") {
      const resultado = guardarNaMeta(comandoMeta.valor);
      if (!resultado) { adicionarMensagemBot("Você ainda não tem uma meta criada. Tenta: \"minha meta é 3000 para o Japão\"."); return; }
      const { meta, atingiu } = resultado;
      if (atingiu) {
        atualizarAvatar(humorAtual, "comemorando");
        dispararConfete();
        adicionarMensagemBot(`🏆 PARABÉNS! Você bateu a meta <strong>${escaparHtml(meta.nome)}</strong>! Sua carteira acabou de ganhar +100 de autoestima. 🎉`);
      } else {
        atualizarAvatar(humorAtual, "feliz");
        adicionarMensagemBot(`Adicionado ${formatoMoeda.format(comandoMeta.valor)} na meta <strong>${escaparHtml(meta.nome)}</strong>! ${cardProgressoMeta(meta)}`);
      }
      return;
    }
  }

  // 1.5) início de um fluxo de meta sem valor definido ainda
  //      ("quero criar uma meta" / "quero juntar dinheiro" / "quero economizar")
  if (/\b(criar|nova|fazer)\b.*\bmeta\b|\bmeta\b.*\b(criar|nova)\b/.test(low) && !extrairNumero(low)) {
    contextoConversa = { tipo: "meta_nome" };
    adicionarMensagemBot("Show! Qual o nome ou objetivo dessa meta? (ex: viagem para o Japão)");
    return;
  }
  if (/\bquero\s+(juntar|guardar)\s+dinheiro\b|\bquero\s+come[çc]ar\s+a\s+economizar\b|\bquero\s+economizar\b/.test(low) && !extrairNumero(low)) {
    contextoConversa = { tipo: "meta_valor", nome: "Minha meta" };
    adicionarMensagemBot("Boa! Quanto você deseja juntar?");
    return;
  }

  // 1.8) atualização de salário / renda contínua pelo chat
  const novoSalario = interpretarAtualizacaoSalario(low);
  if (novoSalario) {
    salario = novoSalario;
    if (inputSalario) inputSalario.value = salario;
    renderizarOrcamento();
    atualizarAvatar(calcularHumor(), "feliz");
    adicionarMensagemBot(`💰 Show, atualizei seu salário pra <strong>${formatoMoeda.format(salario)}</strong>. Já recalculei seu saldo do mês.`);
    BolsoSupabase.db.updateSalario(usuarioId, salario);
    return;
  }

  // 1.9) saudação, elogio ou agradecimento — entendidos por variações/sinônimos,
  //      não só pela palavra exata (só quando a mensagem não tem número junto)
  const intencaoSocial = detectarIntencaoSocial(low);
  if (intencaoSocial === "agradecimento") { adicionarMensagemBot(fraseAleatoria(FRASES_AGRADECIMENTO_CHAT, "agradecimentoChat")); return; }
  if (intencaoSocial === "elogio") { atualizarAvatar(humorAtual, "feliz"); adicionarMensagemBot(fraseAleatoria(FRASES_ELOGIO_CHAT, "elogioChat")); return; }
  if (intencaoSocial === "saudacao") { adicionarMensagemBot(fraseAleatoria(FRASES_SAUDACAO_CHAT, "saudacaoChat")); return; }

  // 2) perguntas divertidas (personalidade em primeiro plano)
  const respostaDivertida = interpretarPerguntaDivertida(low);
  if (respostaDivertida) {
    atualizarAvatar(humorAtual, /rico|superpoder|comemor/.test(low) ? "feliz" : "surpresa");
    adicionarMensagemBot(respostaDivertida);
    return;
  }

  // 3) perguntas factuais sobre os dados reais
  const resposta = interpretarPergunta(low);
  if (resposta) {
    atualizarAvatar(humorAtual);
    adicionarMensagemBot(resposta);
    return;
  }

  // 4) tentativa de lançamento (gasto/receita) por texto livre
  const dados = interpretarLancamento(textoOriginal, low);
  if (dados && dados.valor) {
    if (dados.tipo === "saida" && dados.valor >= 300) atualizarAvatar(humorAtual, "surpresa");
    criarCardConfirmacao(dados);
    return;
  }

  adicionarMensagemBot(`Não consegui entender 🤔. Tenta algo como <em>"gastei 35 no iFood"</em>, <em>"minha meta é 3000 para o Japão"</em> ou pergunta <em>"quanto gastei este mês?"</em>.`);
}

// ---------- interpretação de perguntas factuais ----------
function interpretarPergunta(low) {
  if (/quanto\s+gastei\s+hoje/.test(low)) return respostaGastoHoje();
  if (/quanto\s+gastei\s+esta\s+semana|quanto\s+gastei\s+na\s+semana/.test(low)) return respostaGastoSemana();
  if (/quanto\s+gastei\s+(este|neste|nesse)\s+ano/.test(low)) return respostaGastoAno();
  if (/quanto\s+gastei\s+(este|nesse|no)\s+m[eê]s/.test(low)) return respostaGastoMes();
  if (/quanto\s+gastei\s+(em|com|na|no)\s+/.test(low)) return respostaGastoCategoria(low);
  if (/qual\s+(minha\s+)?maior\s+(despesa|gasto)/.test(low)) return respostaMaiorGasto();
  if (/qual\s+(meu\s+)?maior\s+lucro/.test(low)) return respostaMaiorLucro();
  if (/qual\s+categoria.*(cresc|aument)/.test(low)) return respostaCategoriaTendencia("crescendo");
  if (/qual\s+categoria.*(diminui|cai[uú]|reduziu)/.test(low)) return respostaCategoriaTendencia("diminuindo");
  if (/qual\s+categoria.*mais\s+gast|em\s+que\s+categoria.*mais\s+gast/.test(low)) return respostaCategoriaCampea();
  if (/quanto\s+(ganhei|recebi)/.test(low)) return respostaRecebimento();
  if (/quanto\s+economizei/.test(low)) return respostaEconomizado();
  if (/estou\s+gastando\s+demais|t[oô]\s+gastando\s+demais/.test(low)) return respostaGastandoDemais();
  if (/estou\s+economizando\s+bem|t[oô]\s+economizando\s+bem/.test(low)) return respostaEconomizandoBem();
  if (/onde\s+posso\s+cortar|onde\s+cortar\s+gastos/.test(low)) return respostaOndeCortar();
  if (/quanto\s+posso\s+guardar\s+por\s+m[eê]s/.test(low)) return respostaQuantoGuardar();
  if (/quais\s+contas\s+vencem|contas\s+a\s+vencer|vence(m)?\s+em\s+breve/.test(low)) return respostaContasVencendo();
  if (/qual\s+(meu\s+)?saldo\s+atual|saldo\s+atual/.test(low)) return respostaSaldoAtual();
  if (/quanto\s+falta\s+para\s+(minha\s+)?meta/.test(low)) return respostaFaltaMeta();
  if (/quanto\s+tempo\s+para\s+(atingir\s+)?(minha\s+)?meta/.test(low)) return respostaTempoMeta();
  if (/compar(e|ar).*m[eê]s/.test(low)) return respostaComparativo();
  if (/dica.*economizar|economizar.*dica|dicas?\s+para\s+economizar/.test(low)) return respostaDicas();
  if (/^dica\b|me\s+d[eê]\s+(uma\s+)?dica|dica\s+financeira|dica\s+do\s+dia/.test(low)) return `💡 ${proximaDica()}`;
  return null;
}

function respostaGastoSemana() {
  const agora = new Date();
  const inicioSemana = new Date(agora); inicioSemana.setDate(agora.getDate() - agora.getDay());
  const doMes = todasDespesas().filter((g) => new Date(g.data + "T00:00:00") >= inicioSemana);
  const total = doMes.reduce((s, g) => s + g.valor, 0);
  if (!doMes.length) return "Nenhum gasto essa semana ainda. Semana leve! 🌤️";
  return `Essa semana você já gastou <strong>${formatoMoeda.format(total)}</strong> em ${doMes.length} lançamento${doMes.length > 1 ? "s" : ""}.`;
}
function respostaGastoAno() {
  const ano = new Date().getFullYear();
  const doAno = todasDespesas().filter((g) => new Date(g.data + "T00:00:00").getFullYear() === ano);
  const total = doAno.reduce((s, g) => s + g.valor, 0);
  if (!doAno.length) return `Nenhum gasto registrado em ${ano} ainda.`;
  return `Em ${ano}, você já gastou <strong>${formatoMoeda.format(total)}</strong> ao todo.`;
}
function respostaMaiorLucro() {
  const receitas = gastos.filter((g) => g.tipo === "entrada");
  if (!receitas.length && !salario) return "Ainda não registrei nenhuma receita sua além do salário. Me conta um 'recebi X de Y' que eu guardo aqui.";
  if (!receitas.length) return `Sua única fonte registrada é o salário de <strong>${formatoMoeda.format(salario)}</strong>.`;
  const maior = [...receitas].sort((a, b) => b.valor - a.valor)[0];
  return `Seu maior lucro/receita registrado foi <strong>${escaparHtml(maior.desc)}</strong>, de <strong>${formatoMoeda.format(maior.valor)}</strong>.`;
}
function respostaCategoriaTendencia(direcao) {
  const agora = new Date();
  const mesAnteriorData = new Date(agora.getFullYear(), agora.getMonth() - 1, 1);
  const atual = agruparPorCategoria(despesasDoMes(agora.getMonth(), agora.getFullYear()));
  const anterior = agruparPorCategoria(despesasDoMes(mesAnteriorData.getMonth(), mesAnteriorData.getFullYear()));
  const categorias = new Set([...Object.keys(atual), ...Object.keys(anterior)]);
  let melhorCategoria = null, melhorDiferenca = direcao === "crescendo" ? -Infinity : Infinity;
  categorias.forEach((cat) => {
    const diff = (atual[cat] || 0) - (anterior[cat] || 0);
    if (direcao === "crescendo" && diff > melhorDiferenca) { melhorDiferenca = diff; melhorCategoria = cat; }
    if (direcao === "diminuindo" && diff < melhorDiferenca) { melhorDiferenca = diff; melhorCategoria = cat; }
  });
  if (!melhorCategoria || melhorDiferenca === 0) return "Não encontrei uma tendência clara ainda — preciso de mais histórico entre os meses.";
  if (direcao === "crescendo" && melhorDiferenca <= 0) return "Boa notícia: nenhuma categoria tá crescendo em relação ao mês passado! 🎉";
  if (direcao === "diminuindo" && melhorDiferenca >= 0) return "Hmm, nenhuma categoria diminuiu em relação ao mês passado.";
  return `A categoria que mais está <strong>${direcao}</strong> é <strong>${escaparHtml(melhorCategoria)}</strong>, uma diferença de ${formatoMoeda.format(Math.abs(melhorDiferenca))} em relação ao mês passado.`;
}
function respostaGastandoDemais() {
  const humor = calcularHumor();
  if (humor === "emergencia") return "Sim, tô de olho aqui: seu saldo esse mês já ficou negativo. Bora revisar os próximos gastos com carinho. 🚨";
  if (humor === "economico") return "Tá gastando bastante em relação ao que ganha — não é o fim do mundo, mas vale segurar um pouco até o próximo salário.";
  if (!salario) return "Sem saber seu salário eu não consigo cravar isso com certeza — mas se quiser, define ele lá em cima que eu calculo certinho.";
  return "Pelos meus cálculos, não! Seu ritmo de gastos tá saudável em relação ao que você ganha. 🙂";
}
function respostaEconomizandoBem() {
  const humor = calcularHumor();
  if (humor === "rico") return "Muito bem! Você tá guardando uma boa fatia do que ganha esse mês. Continua assim. 🎉";
  if (!salario) return "Preciso do seu salário cadastrado pra avaliar isso com precisão.";
  return "Dá pra melhorar um pouco — nada dramático, mas tem espaço pra guardar mais. Bora ver onde cortar?";
}
function respostaOndeCortar() {
  const despesas = gastosDoMesAtual();
  if (!despesas.length) return "Você ainda não tem gastos esse mês pra eu analisar.";
  const porCategoria = agruparPorCategoria(despesas);
  const ordenado = Object.entries(porCategoria).sort((a, b) => b[1] - a[1]);
  const [nome, valor] = ordenado[0];
  return `Seu maior gasto do mês está em <strong>${escaparHtml(nome)}</strong> (${formatoMoeda.format(valor)}). É o primeiro lugar mais fácil pra cortar 10-15% sem sofrer muito.`;
}
function respostaQuantoGuardar() {
  const totalGasto = gastosDoMesAtual().reduce((s, g) => s + g.valor, 0);
  if (!salario) return "Cadastra seu salário lá em cima que eu calculo quanto dá pra guardar por mês.";
  const saldo = salario - totalGasto;
  if (saldo <= 0) return "No ritmo atual, ainda não sobra nada pra guardar. Vamos ajustar os gastos primeiro?";
  return `No ritmo atual, você consegue guardar cerca de <strong>${formatoMoeda.format(saldo)}</strong> por mês.`;
}
function respostaContasVencendo() {
  if (!recorrentes.length) return "Você não tem nenhuma conta recorrente cadastrada.";
  const hoje = new Date().getDate();
  const proximas = recorrentes.filter((r) => {
    const diff = r.diaDoMes - hoje;
    return diff >= 0 && diff <= 5;
  });
  if (!proximas.length) return "Nenhuma conta recorrente vence nos próximos 5 dias. Respira tranquilo(a). 🙂";
  const lista = proximas.map((r) => `${escaparHtml(r.desc)} (${formatoMoeda.format(r.valor)}, dia ${r.diaDoMes})`).join(", ");
  return `De olho nessas contas que vencem em breve: ${lista}.`;
}
function respostaSaldoAtual() {
  if (!salario) return "Você ainda não definiu um salário — sem isso eu não calculo seu saldo do mês.";
  const totalGasto = gastosDoMesAtual().reduce((s, g) => s + g.valor, 0);
  const saldo = salario - totalGasto;
  return saldo >= 0
    ? `Seu saldo atual esse mês é <strong>${formatoMoeda.format(saldo)}</strong>. Tá tranquilo! 🙂`
    : `Seu saldo atual esse mês é <strong>${formatoMoeda.format(saldo)}</strong> — ou seja, já passou do orçamento. Bora segurar a onda. 🚨`;
}
function respostaFaltaMeta() {
  if (!metas.length) return "Você ainda não tem meta criada. Tenta: \"minha meta é 3000 para o Japão\".";
  const meta = metas.find((m) => (m.valorAtual || 0) < m.valorAlvo) || metas[metas.length - 1];
  const falta = Math.max(0, meta.valorAlvo - (meta.valorAtual || 0));
  if (falta === 0) return `Você já bateu a meta <strong>${escaparHtml(meta.nome)}</strong>! 🏆`;
  return `Falta <strong>${formatoMoeda.format(falta)}</strong> pra bater a meta <strong>${escaparHtml(meta.nome)}</strong>. ${cardProgressoMeta(meta)}`;
}
function respostaTempoMeta() {
  if (!metas.length) return "Crie uma meta primeiro, tipo \"minha meta é 3000 para o Japão\".";
  const meta = metas.find((m) => (m.valorAtual || 0) < m.valorAlvo) || metas[metas.length - 1];
  const falta = Math.max(0, meta.valorAlvo - (meta.valorAtual || 0));
  if (falta === 0) return `Você já chegou lá! Meta <strong>${escaparHtml(meta.nome)}</strong> concluída. 🏆`;
  const totalGasto = gastosDoMesAtual().reduce((s, g) => s + g.valor, 0);
  const saldoMensal = salario > 0 ? salario - totalGasto : null;
  if (!saldoMensal || saldoMensal <= 0) return `Falta ${formatoMoeda.format(falta)}, mas sem uma sobra mensal definida eu não arrisco um prazo. Que tal guardar um valor fixo por mês?`;
  const meses = Math.ceil(falta / saldoMensal);
  return `No ritmo atual (~${formatoMoeda.format(saldoMensal)}/mês sobrando), faltam cerca de <strong>${meses} mês${meses > 1 ? "es" : ""}</strong> pra bater a meta <strong>${escaparHtml(meta.nome)}</strong>.`;
}

function respostaGastoHoje() {
  const hojeISO = new Date().toISOString().slice(0, 10);
  const doDia = todasDespesas().filter((g) => g.data === hojeISO);
  const total = doDia.reduce((s, g) => s + g.valor, 0);
  if (!doDia.length) return "Você ainda não registrou nenhum gasto hoje. 🎉";
  return `Hoje você já gastou <strong>${formatoMoeda.format(total)}</strong>, em ${doDia.length} lançamento${doDia.length > 1 ? "s" : ""}.`;
}

function respostaGastoMes() {
  const doMes = gastosDoMesAtual();
  const total = doMes.reduce((s, g) => s + g.valor, 0);
  if (!doMes.length) return "Ainda não tem nenhum gasto registrado este mês.";
  return `Este mês você gastou <strong>${formatoMoeda.format(total)}</strong> em ${doMes.length} lançamento${doMes.length > 1 ? "s" : ""}.`;
}

function respostaGastoCategoria(low) {
  const categoriaEncontrada = Object.keys(CORES_CATEGORIA).find((c) => low.includes(c.toLowerCase().split(" ")[0]))
    || Object.entries(PALAVRAS_CATEGORIA).find(([, palavras]) => palavras.some((p) => low.includes(p)))?.[0];
  if (!categoriaEncontrada) return "Não identifiquei essa categoria. Tente: Alimentação, Transporte, Saúde, Educação, Lazer, Assinaturas, Moradia & Contas ou Outros.";
  const doMes = gastosDoMesAtual().filter((g) => g.categoria === categoriaEncontrada);
  const total = doMes.reduce((s, g) => s + g.valor, 0);
  if (!doMes.length) return `Você não tem gastos em <strong>${escaparHtml(categoriaEncontrada)}</strong> este mês. ✨`;
  return `Em <strong>${escaparHtml(categoriaEncontrada)}</strong>, você já gastou <strong>${formatoMoeda.format(total)}</strong> este mês (${doMes.length} lançamento${doMes.length > 1 ? "s" : ""}).`;
}

function respostaCategoriaCampea() {
  const despesas = todasDespesas();
  if (!despesas.length) return "Você ainda não tem gastos registrados pra eu comparar categorias.";
  const porCategoria = agruparPorCategoria(despesas);
  const [nome, valor] = Object.entries(porCategoria).sort((a, b) => b[1] - a[1])[0];
  return `A categoria que mais pesa no seu bolso é <strong>${escaparHtml(nome)}</strong>, com <strong>${formatoMoeda.format(valor)}</strong> gastos no total.`;
}

function respostaRecebimento() {
  const receitas = receitasDoMesAtual();
  const total = receitas.reduce((s, g) => s + g.valor, 0) + (salario > 0 ? salario : 0);
  if (!receitas.length && !salario) return "Você ainda não registrou nenhuma receita este mês nem definiu um salário.";
  let texto = "";
  if (salario > 0) texto += `Seu salário cadastrado é <strong>${formatoMoeda.format(salario)}</strong>. `;
  if (receitas.length) texto += `Além disso, você registrou <strong>${formatoMoeda.format(receitas.reduce((s, g) => s + g.valor, 0))}</strong> em outras receitas este mês. `;
  texto += `No total, entrou <strong>${formatoMoeda.format(total)}</strong> este mês.`;
  return texto;
}

function respostaMaiorGasto() {
  const doMes = gastosDoMesAtual();
  if (!doMes.length) return "Você ainda não tem gastos este mês pra eu comparar.";
  const maior = [...doMes].sort((a, b) => b.valor - a.valor)[0];
  return `Seu maior gasto este mês foi <strong>${escaparHtml(maior.desc)}</strong>, de <strong>${formatoMoeda.format(maior.valor)}</strong> (${escaparHtml(maior.categoria)}).`;
}

function respostaEconomizado() {
  const totalGasto = gastosDoMesAtual().reduce((s, g) => s + g.valor, 0);
  const receitaTotal = salario > 0 ? salario : receitasDoMesAtual().reduce((s, g) => s + g.valor, 0);
  if (!receitaTotal) return "Defina seu salário (no topo do painel) ou registre suas receitas pra eu calcular quanto sobrou.";
  const economia = receitaTotal - totalGasto;
  if (economia <= 0) return `Este mês você gastou <strong>${formatoMoeda.format(Math.abs(economia))}</strong> a mais do que recebeu. Bora ajustar os próximos gastos. 🟡`;
  return `Você economizou <strong>${formatoMoeda.format(economia)}</strong> este mês até agora. 🎉`;
}

function respostaComparativo() {
  const agora = new Date();
  const mesAtual = agora.getMonth(), anoAtual = agora.getFullYear();
  const mesAnteriorData = new Date(anoAtual, mesAtual - 1, 1);
  const totalAtual = despesasDoMes(mesAtual, anoAtual).reduce((s, g) => s + g.valor, 0);
  const totalAnterior = despesasDoMes(mesAnteriorData.getMonth(), mesAnteriorData.getFullYear()).reduce((s, g) => s + g.valor, 0);
  if (!totalAnterior) return `Este mês você gastou <strong>${formatoMoeda.format(totalAtual)}</strong>. Não encontrei lançamentos do mês passado pra comparar.`;
  const diferenca = totalAtual - totalAnterior;
  const pct = Math.abs((diferenca / totalAnterior) * 100).toFixed(0);
  if (diferenca === 0) return `Você gastou exatamente o mesmo valor dos dois meses: <strong>${formatoMoeda.format(totalAtual)}</strong>.`;
  const direcao = diferenca > 0 ? "a mais" : "a menos";
  return `Este mês: <strong>${formatoMoeda.format(totalAtual)}</strong>. Mês passado: <strong>${formatoMoeda.format(totalAnterior)}</strong>. Ou seja, <strong>${pct}% ${direcao}</strong> em relação ao mês anterior.`;
}

function respostaDicas() {
  const despesas = todasDespesas();
  if (!despesas.length) return "Assim que você registrar alguns gastos, eu consigo te dar dicas personalizadas. Por enquanto: separar um % fixo da renda pro início do mês já ajuda bastante. 💡";
  const porCategoria = agruparPorCategoria(despesas);
  const [nome, valor] = Object.entries(porCategoria).sort((a, b) => b[1] - a[1])[0];
  const dicasPorCategoria = {
    "Alimentação": "planejar as refeições da semana e evitar pedir delivery em dias corridos",
    "Transporte": "avaliar caronas, transporte público ou apps de mobilidade com preço fixo",
    "Lazer": "definir um limite mensal pra lazer antes de sair gastando",
    "Assinaturas": "revisar quais assinaturas você realmente usa — cancelar as esquecidas",
    "Moradia & Contas": "comparar planos de internet/energia e ficar de olho em consumo",
    "Saúde": "verificar se seu plano de saúde cobre o que você paga do bolso",
    "Educação": "buscar cursos com desconto ou bolsas antes de pagar valor cheio",
    "Outros": "categorizar melhor esses gastos ajuda a entender pra onde o dinheiro vai",
  };
  const dica = dicasPorCategoria[nome] || "revisar esses gastos com calma no fim do mês";
  return `Sua categoria com mais gastos é <strong>${escaparHtml(nome)}</strong> (${formatoMoeda.format(valor)}). Uma dica: ${dica}. Também vale revisar seus gastos recorrentes de vez em quando — às vezes um deles não faz mais sentido. 💡`;
}

// ---------- interpretação de lançamentos (linguagem natural) ----------
function interpretarLancamento(original, low) {
  const valorMatch = low.match(/(\d+(?:[.,]\d{1,2})?)/);
  if (!valorMatch) return null;
  const valor = parseFloat(valorMatch[1].replace(",", "."));
  if (isNaN(valor) || valor <= 0) return null;

  const ehEntrada = PALAVRAS_ENTRADA.some((p) => new RegExp(`\\b${p}\\b`).test(low));

  const tokens = low.replace(/[^\p{L}0-9\s]/gu, " ").split(/\s+/).filter(Boolean);
  let categoriaDetectada = null;
  let correcao = null;

  buscaCategoria:
  for (const [categoria, palavras] of Object.entries(PALAVRAS_CATEGORIA)) {
    for (const token of tokens) {
      if (token.length < 3 || !isNaN(token)) continue;
      for (const palavra of palavras) {
        if (token === palavra) { categoriaDetectada = categoria; break buscaCategoria; }
        if (token.length >= 4 && distanciaLevenshtein(token, palavra) <= 1) {
          categoriaDetectada = categoria;
          correcao = { de: token, para: palavra };
          break buscaCategoria;
        }
      }
    }
  }
  if (!categoriaDetectada) categoriaDetectada = ehEntrada ? "Renda" : "Outros";

  // monta a descrição a partir do texto original, removendo número/palavras de ligação
  let desc = original
    .replace(/\d+(?:[.,]\d{1,2})?/g, "")
    .replace(/\br\$\b/gi, "")
    .split(/\s+/)
    .filter((palavra) => palavra && !PALAVRAS_IGNORAR.includes(palavra.toLowerCase()))
    .join(" ")
    .trim();

  if (correcao) {
    const re = new RegExp(`\\b${correcao.de}\\b`, "i");
    desc = desc.replace(re, correcao.para);
  }
  if (!desc) desc = ehEntrada ? "Receita" : "Gasto";
  desc = desc.charAt(0).toUpperCase() + desc.slice(1);

  return { valor, categoria: categoriaDetectada, desc, tipo: ehEntrada ? "entrada" : "saida" };
}

function criarCardConfirmacao(dados) {
  const idCard = "card-" + gerarId();
  const tipoLabel = dados.tipo === "entrada" ? "uma receita" : "um gasto";
  const seletorCategoria = dados.tipo === "entrada"
    ? ""
    : `<label>Categoria<select class="chat-edit-categoria">${Object.keys(CORES_CATEGORIA).filter((c) => c !== "Renda").map((c) => `<option value="${c}" ${c === dados.categoria ? "selected" : ""}>${c}</option>`).join("")}</select></label>`;

  const div = adicionarMensagemBot(`
    <div class="chat-card" id="${idCard}">
      <p class="chat-card-resumo">Identifiquei ${tipoLabel} de <strong>${formatoMoeda.format(dados.valor)}</strong>${dados.tipo !== "entrada" ? ` na categoria <strong>${escaparHtml(dados.categoria)}</strong>` : ""} — "${escaparHtml(dados.desc)}". Deseja salvar?</p>
      <div class="chat-card-editar oculto">
        <label>Descrição<input type="text" class="chat-edit-desc" value="${escaparHtml(dados.desc)}" maxlength="40"></label>
        ${seletorCategoria}
        <label>Valor (R$)<input type="number" step="0.01" min="0.01" class="chat-edit-valor" value="${dados.valor}"></label>
      </div>
      <div class="chat-card-botoes">
        <button type="button" class="btn-chat-confirmar">✓ Confirmar</button>
        <button type="button" class="btn-chat-editar">✎ Editar</button>
        <button type="button" class="btn-chat-cancelar">✕ Cancelar</button>
      </div>
    </div>
  `);

  const card = div.querySelector(`#${idCard}`) || div;
  const areaEditar = card.querySelector(".chat-card-editar");

  card.querySelector(".btn-chat-editar").addEventListener("click", () => {
    areaEditar.classList.toggle("oculto");
  });
  card.querySelector(".btn-chat-cancelar").addEventListener("click", () => {
    card.remove();
    adicionarMensagemBot("Tranquilo, não salvei esse lançamento. Se quiser, pode tentar de novo.");
  });
  card.querySelector(".btn-chat-confirmar").addEventListener("click", async () => {
    const descInput = card.querySelector(".chat-edit-desc");
    const categoriaInput = card.querySelector(".chat-edit-categoria");
    const valorInput = card.querySelector(".chat-edit-valor");
    const desc = (descInput?.value || dados.desc).trim() || dados.desc;
    const categoria = dados.tipo === "entrada" ? "Renda" : (categoriaInput?.value || dados.categoria);
    const valorFinal = parseFloat(valorInput?.value) || dados.valor;

    await salvarLancamentoChat({ desc, categoria, valor: valorFinal, tipo: dados.tipo });
    card.remove();

    let frase;
    if (dados.tipo === "entrada") {
      frase = fraseAleatoria(FRASES_RECEITA, "receita");
      atualizarAvatar(calcularHumor(), "feliz");
    } else if (valorFinal >= 250) {
      frase = fraseAleatoria(FRASES_GASTO_ALTO, "gastoAlto").replace("{valor}", formatoMoeda.format(valorFinal).replace("R$", "").trim()).replace("{categoria}", categoria);
      atualizarAvatar(calcularHumor(), "surpresa");
    } else {
      frase = fraseAleatoria(FRASES_GASTO_NORMAL, "gastoNormal");
      atualizarAvatar(calcularHumor());
    }

    adicionarMensagemBot(`✅ ${dados.tipo === "entrada" ? "Receita" : "Gasto"} registrado: <strong>${escaparHtml(desc)}</strong> — ${formatoMoeda.format(valorFinal)}${dados.tipo !== "entrada" ? ` (${escaparHtml(categoria)})` : ""}.<br>${frase}`);
  });
}

async function salvarLancamentoChat({ desc, categoria, valor, tipo }) {
  const hojeISO = new Date().toISOString().slice(0, 10);
  const id = tipo === "entrada"
    ? await BolsoSupabase.db.insertIncome(usuarioId, { desc, valor, data: hojeISO })
    : await BolsoSupabase.db.insertExpense(usuarioId, { desc, categoria, valor, data: hojeISO, recorrenteId: null });
  gastos.unshift({ id, desc, categoria, valor, data: hojeISO, recorrenteId: null, tipo });
  renderizarTudo();
  avaliarConquistas();
}

// ===================== HUMOR / AVATAR DINÂMICO =====================
function calcularHumor() {
  if (!salario || salario <= 0) return "normal";
  const totalGasto = gastosDoMesAtual().reduce((s, g) => s + g.valor, 0);
  const saldo = salario - totalGasto;
  const pct = totalGasto / salario;
  if (saldo < 0) return "emergencia";
  if (pct >= 0.8) return "economico";
  if (pct <= 0.4) return "rico";
  return "normal";
}

function atualizarAvatar(humor, reacao) {
  if (!chatAvatar) return;
  const dados = AVATAR_POR_HUMOR[humor] || AVATAR_POR_HUMOR.normal;
  chatAvatar.textContent = dados.emoji;
  chatAvatar.className = "chat-avatar humor-" + humor;
  if (chatStatus) chatStatus.textContent = dados.status;
  if (chatCabecalho) chatCabecalho.className = "chat-cabecalho humor-" + humor;
  if (reacao) {
    chatAvatar.classList.add("reagir-" + reacao);
    setTimeout(() => chatAvatar.classList.remove("reagir-" + reacao), 1500);
  }
}

// ===================== SAUDAÇÃO / RESUMO DIÁRIO =====================
function verificarSaudacaoDiaria() {
  const hojeISO = new Date().toISOString().slice(0, 10);
  if (preferenciasUsuario.ultimaSaudacao === hojeISO) return;
  preferenciasUsuario.ultimaSaudacao = hojeISO;

  const hora = new Date().getHours();
  const saudacaoTexto = hora < 12
    ? fraseAleatoria(FRASES_SAUDACAO_MANHA, "manha")
    : hora < 18
      ? fraseAleatoria(FRASES_SAUDACAO_TARDE, "tarde")
      : fraseAleatoria(FRASES_SAUDACAO_NOITE, "noite");

  const doMes = gastosDoMesAtual();
  const totalMes = doMes.reduce((s, g) => s + g.valor, 0);
  const resumo = totalMes > 0
    ? `Resumo rápido: você já gastou <strong>${formatoMoeda.format(totalMes)}</strong> este mês em ${doMes.length} lançamento${doMes.length > 1 ? "s" : ""}.`
    : "Você ainda não registrou nada este mês — bom sinal ou só preguiça de anotar? 😏";

  const dica = proximaDica();
  BolsoSupabase.db.updatePreferencias(usuarioId, preferenciasUsuario);

  setTimeout(() => {
    abrirChat();
    adicionarMensagemBot(`${saudacaoTexto}<br><br>${resumo}<br><br>💡 <em>Dica do dia:</em> ${dica}`);
  }, 500);
}

function proximaDica() {
  let indice = parseInt(preferenciasUsuario.dicaIndex || 0, 10);
  if (isNaN(indice) || indice >= DICAS_FINANCEIRAS.length) indice = 0;
  const dica = DICAS_FINANCEIRAS[indice];
  preferenciasUsuario.dicaIndex = (indice + 1) % DICAS_FINANCEIRAS.length;
  return dica;
}

// ===================== CONQUISTAS =====================
function construirContextoConquistas() {
  const diasDistintos = new Set(gastos.map((g) => g.data)).size;
  const doMes = gastosDoMesAtual();
  const totalGastoMes = doMes.reduce((s, g) => s + g.valor, 0);
  const saldoPositivoEsseMes = salario > 0 ? (salario - totalGastoMes) > 0 : null;
  const maiorValorGuardadoMeta = metas.reduce((max, m) => Math.max(max, m.valorAtual || 0), 0);
  const metaConcluida = metas.some((m) => (m.valorAtual || 0) >= m.valorAlvo);
  return {
    totalLancamentos: gastos.length,
    totalMetas: metas.length,
    saldoPositivoEsseMes,
    diasDistintosRegistrados: diasDistintos,
    maiorValorGuardadoMeta,
    metaConcluida,
  };
}

function avaliarConquistas() {
  const ctx = construirContextoConquistas();
  const jaTinha = new Set(conquistas.map((c) => c.id));
  let novaConquista = null;
  const novosIds = [];
  CONQUISTAS_DEF.forEach((def) => {
    if (jaTinha.has(def.id)) return;
    try {
      if (def.condicao(ctx)) {
        conquistas.push({ id: def.id, quando: new Date().toISOString() });
        novosIds.push(def.id);
        if (!novaConquista) novaConquista = def;
      }
    } catch (erro) { /* condição depende de dado ainda não disponível — ignora */ }
  });
  if (novaConquista) {
    novosIds.forEach((idConquista) => BolsoSupabase.db.insertAchievement(usuarioId, idConquista));
    mostrarToastConquista(novaConquista);
    dispararConfete();
  }
}

function mostrarToastConquista(def) {
  const toast = document.createElement("div");
  toast.className = "conquista-toast";
  toast.innerHTML = `
    <span class="conquista-toast-emoji">${def.emoji}</span>
    <div>
      <p class="conquista-toast-titulo">Conquista desbloqueada</p>
      <p class="conquista-toast-nome">${escaparHtml(def.nome)}</p>
      <p class="conquista-toast-desc">${escaparHtml(def.desc)}</p>
    </div>
  `;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 4700);
}

// ===================== CONFETE =====================
function dispararConfete() {
  if (!confeteContainer) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cores = ["#00f0ff", "#ff2ec4", "#9b5cff", "#39ff9d", "#ffcb47"];
  for (let i = 0; i < 60; i++) {
    const peca = document.createElement("div");
    peca.className = "confete-peca";
    peca.style.left = Math.random() * 100 + "vw";
    peca.style.background = cores[Math.floor(Math.random() * cores.length)];
    peca.style.animationDuration = 2.2 + Math.random() * 1.6 + "s";
    peca.style.animationDelay = Math.random() * 0.4 + "s";
    confeteContainer.appendChild(peca);
    setTimeout(() => peca.remove(), 4200);
  }
}

// ===================== METAS FINANCEIRAS =====================
function interpretarComandoMeta(original, low) {
  const criando = /\bmeta\b/.test(low) && (/\bcriar\b|\bminha\s+meta\s+[eé]\b|\bquero\s+juntar\b|\bquero\s+economizar\b|\bmeta\s+de\b/.test(low));
  const guardando = /\bguardei\b|\bcoloquei\b.*meta|\badicionar\b.*meta|\bdepositei\b/.test(low);

  const valorMatch = low.match(/(\d+(?:[.,]\d{1,2})?)/);
  const valor = valorMatch ? parseFloat(valorMatch[1].replace(",", ".")) : null;
  if (!valor) return null;

  if (guardando && metas.length) {
    return { acao: "guardar", valor };
  }
  if (criando) {
    let desc = original
      .replace(/\d+(?:[.,]\d{1,2})?/g, "")
      .replace(/\br\$\b/gi, "")
      .replace(/\bminha\s+meta\s+[eé]\b|\bcriar\s+meta\b|\bmeta\s+de\b|\bquero\s+juntar\b|\bquero\s+economizar\b|\bpara\b|\bde\b/gi, "")
      .trim();
    if (!desc) desc = "Meta sem nome";
    desc = desc.charAt(0).toUpperCase() + desc.slice(1);
    return { acao: "criar", valor, desc };
  }
  return null;
}

async function criarMeta(nome, valorAlvo) {
  const id = await BolsoSupabase.db.insertGoal(usuarioId, { nome, valorAlvo });
  metas.push({ id, nome, valorAlvo, valorAtual: 0, criadoEm: new Date().toISOString() });
  avaliarConquistas();
}

function guardarNaMeta(valor) {
  const meta = metas.find((m) => (m.valorAtual || 0) < m.valorAlvo) || metas[metas.length - 1];
  if (!meta) return null;
  meta.valorAtual = (meta.valorAtual || 0) + valor;
  const atingiu = meta.valorAtual >= meta.valorAlvo;
  BolsoSupabase.db.updateGoalProgress(meta.id, meta.valorAtual);
  avaliarConquistas();
  return { meta, atingiu };
}

function cardProgressoMeta(meta) {
  const pct = Math.min(100, Math.round(((meta.valorAtual || 0) / meta.valorAlvo) * 100));
  return `
    <div class="chat-meta-progresso">
      <div class="chat-meta-barra-fundo"><div class="chat-meta-barra" style="width:${pct}%"></div></div>
      <div class="chat-meta-legenda"><span>${formatoMoeda.format(meta.valorAtual || 0)} guardado</span><span>${pct}% de ${formatoMoeda.format(meta.valorAlvo)}</span></div>
    </div>
  `;
}

// ===================== PERGUNTAS DIVERTIDAS =====================
function interpretarPerguntaDivertida(low) {
  if (/\bsou\s+rico\b/.test(low)) return respostaSouRico();
  if (/\bvou\s+ficar\s+rico\b/.test(low)) return respostaVouFicarRico();
  if (/\bestou\s+falindo\b|\bt[oô]\s+falindo\b/.test(low)) return respostaFalindo();
  if (/qual\s+meu\s+v[ií]cio\s+financeiro/.test(low)) return respostaVicioFinanceiro();
  if (/destr[oó]i\s+meu\s+or[cç]amento/.test(low)) return respostaVicioFinanceiro();
  if (/superpoder\s+financeiro/.test(low)) return respostaSuperpoder();
  const precoRef = PRECOS_REFERENCIA.find((p) => p.regex.test(low));
  if (precoRef && /\bposso\s+comprar\b|\bposso\s+viajar\b|\bconsigo\s+comprar\b/.test(low)) return respostaPossoComprar(precoRef);
  return null;
}

function respostaSouRico() {
  const totalGasto = gastosDoMesAtual().reduce((s, g) => s + g.valor, 0);
  if (!salario) return "Não sei ainda! Define seu salário lá em cima que eu calculo seu nível de riqueza com precisão científica. 😄";
  const saldo = salario - totalGasto;
  if (saldo < 0) return `Rico não, mas guerreiro(a) com certeza. Tá ${formatoMoeda.format(Math.abs(saldo))} no negativo esse mês. Bora reverter isso juntos.`;
  if (saldo / salario >= 0.5) return `Ó, com ${formatoMoeda.format(saldo)} sobrando esse mês você não tá rico, mas tá jogando muito bem. 😎`;
  return `Rico é forte, mas você tá com ${formatoMoeda.format(saldo)} de saldo esse mês. Progresso é progresso!`;
}

function respostaVouFicarRico() {
  const doMes = gastosDoMesAtual();
  const totalGasto = doMes.reduce((s, g) => s + g.valor, 0);
  if (!salario) return "Impossível prever sem saber quanto entra. Cadastra seu salário que eu faço as contas (e um pouco de mágica). 🔮";
  const saldo = salario - totalGasto;
  if (saldo <= 0) return "No ritmo atual, ainda não. Mas o primeiro passo pra riqueza é parar de gastar mais do que ganha — e você já sabe disso. 💪";
  return `Se você guardar esse ritmo de ${formatoMoeda.format(saldo)}/mês, em 1 ano são ${formatoMoeda.format(saldo * 12)}. Não é 'rico', mas é um baita começo. 📈`;
}

function respostaFalindo() {
  const totalGasto = gastosDoMesAtual().reduce((s, g) => s + g.valor, 0);
  if (!salario) return "Sem saber seu salário eu não consigo cravar, mas o fato de você estar preocupado(a) já é um ótimo sinal — gente que ignora é que costuma se ferrar. 😉";
  const saldo = salario - totalGasto;
  if (saldo < 0) return `Calma, respira. Você tá ${formatoMoeda.format(Math.abs(saldo))} no vermelho esse mês, mas isso se resolve com ajustes, não com pânico. Bora ver onde cortar?`;
  return `Relaxa, você não tá falindo — tá com ${formatoMoeda.format(saldo)} de saldo esse mês. Continua assim! 🙂`;
}

function respostaVicioFinanceiro() {
  const despesas = todasDespesas();
  if (!despesas.length) return "Você ainda não tem gastos suficientes pra eu apontar um 'vício'. Registra mais uns dias que eu te conto a verdade. 😄";
  const porCategoria = agruparPorCategoria(despesas);
  const [nome, valor] = Object.entries(porCategoria).sort((a, b) => b[1] - a[1])[0];
  return `Seu vício financeiro assumido é <strong>${escaparHtml(nome)}</strong>, com ${formatoMoeda.format(valor)} no total. Não julgo, só aviso. 👀`;
}

function respostaSuperpoder() {
  const receitas = receitasDoMesAtual().reduce((s, g) => s + g.valor, 0);
  const totalGasto = gastosDoMesAtual().reduce((s, g) => s + g.valor, 0);
  if (salario > 0 && salario - totalGasto > salario * 0.3) return "Seu superpoder é a disciplina — você guarda uma boa fatia do que ganha. Isso é raro e valioso. 🦸";
  if (recorrentes.length && recorrentes.every((r) => r.valor < 300)) return "Seu superpoder é manter contas fixas enxutas. Isso facilita a vida inteira. 🦸‍♀️";
  if (receitas > 0) return "Seu superpoder é diversificar renda — toda fonte extra ajuda muito no fim do mês. 🦸";
  return "Ainda tô descobrindo seu superpoder financeiro... registra mais uns gastos que eu decifro isso rapidinho. 🔍";
}

function respostaPossoComprar(ref) {
  const totalGasto = gastosDoMesAtual().reduce((s, g) => s + g.valor, 0);
  const saldoMensal = salario > 0 ? salario - totalGasto : null;
  const poupado = metas.reduce((s, m) => s + (m.valorAtual || 0), 0);
  const item = ref.chave === "pc gamer" ? "um PC gamer" : ref.chave === "iphone" ? "um iPhone" : ref.chave === "carro" ? "um carro" : "uma viagem ao Japão";

  if (poupado >= ref.preco) return `${ref.emoji} Com ${formatoMoeda.format(poupado)} guardados, dá pra encarar ${item} (~${formatoMoeda.format(ref.preco)}) numa boa!`;
  const faltam = ref.preco - poupado;
  if (!saldoMensal || saldoMensal <= 0) return `${ref.emoji} Hoje ainda não — faltam ${formatoMoeda.format(faltam)} e sem sobra mensal fica difícil estimar prazo. Bora ajustar o orçamento primeiro?`;
  const meses = Math.ceil(faltam / saldoMensal);
  return `${ref.emoji} Ainda não, mas guardando seu saldo médio de ${formatoMoeda.format(saldoMensal)}/mês, em cerca de <strong>${meses} mês${meses > 1 ? "es" : ""}</strong> você chega nos ${formatoMoeda.format(ref.preco)} de ${item}.`;
}
