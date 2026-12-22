/* ─── ANTÔNIA FIT — app.js v2 ───────────────────────────
   - Chave da IA fica no Cloudflare Worker (nunca exposta)
   - Fallback silencioso para treinos pré-salvos
   - Antônia não sabe de nada, só usa 💜
─────────────────────────────────────────────────────────── */

// ══ CONFIGURAÇÃO — só você mexe aqui ══════════════════════
const CONFIG = {
  // Depois de criar o Worker, cole a URL aqui:
  WORKER_URL: 'https://antonia-fit.idprplaneta.workers.dev/',

  // Mensagem neutra mostrada à Antônia quando a IA falha
  FALLBACK_MSG_USER: 'Seu treino foi preparado com carinho ✦',

  // Versão (aparece no painel admin: confirma qual app.js está rodando)
  VERSION: 'v4',

  // Nome do app no localStorage
  STORAGE_KEY: 'antoniafit_v2',
};
// ══════════════════════════════════════════════════════════

// ─── TREINOS PRÉ-SALVOS ───────────────────────────────────
const FALLBACK_WORKOUTS = {
  gluteo_3: {
    nome_plano: "Projeto Bumbum 🍑",
    tags: ["Glúteo", "Pernas", "3x semana"],
    resumo: "Foco total em glúteos e pernas com progressão eficiente.",
    dias: [
      { dia: "Segunda-feira", titulo: "Glúteo & Posterior", secoes: [
        { nome: "Aquecimento", exercicios: [
          { nome: "Esteira leve ou polichinelo", series: "1x", repeticoes: "5 min", descanso: "—", musculo: "Cardio", dica: "Suba a frequência cardíaca gradualmente" },
          { nome: "Agachamento livre sem peso", series: "2x", repeticoes: "15", descanso: "30s", musculo: "Pernas", dica: "Foco na postura, joelhos alinhados com os pés" }
        ]},
        { nome: "Principal", exercicios: [
          { nome: "Agachamento com barra ou halteres", series: "4x", repeticoes: "10-12", descanso: "90s", musculo: "Glúteo / Quad", dica: "Desça até 90°, empurre o chão ao subir" },
          { nome: "Stiff com halteres", series: "4x", repeticoes: "10-12", descanso: "90s", musculo: "Posterior / Glúteo", dica: "Empurre o quadril para trás, sinta o alongamento" },
          { nome: "Cadeira extensora", series: "3x", repeticoes: "15", descanso: "60s", musculo: "Quadríceps", dica: "Contrai no topo por 1 segundo" },
          { nome: "Mesa flexora", series: "3x", repeticoes: "12-15", descanso: "60s", musculo: "Posterior", dica: "Movimento controlado, sem soltar rápido" }
        ]},
        { nome: "Finalização", exercicios: [
          { nome: "Hip thrust no banco", series: "3x", repeticoes: "15", descanso: "60s", musculo: "Glúteo", dica: "Aperte forte o glúteo no topo, segure 2s" },
          { nome: "Abdução em pé na polia", series: "3x", repeticoes: "15 cada lado", descanso: "45s", musculo: "Glúteo médio", dica: "Mantenha o tronco estável" }
        ]}
      ]},
      { dia: "Quarta-feira", titulo: "Panturrilha & Glúteo Isolado", secoes: [
        { nome: "Aquecimento", exercicios: [
          { nome: "Caminhada na esteira inclinada", series: "1x", repeticoes: "8 min", descanso: "—", musculo: "Cardio / Glúteo", dica: "Inclinação 8-10, passo firme" }
        ]},
        { nome: "Principal", exercicios: [
          { nome: "Leg press 45°", series: "4x", repeticoes: "12-15", descanso: "90s", musculo: "Pernas completas", dica: "Pés mais altos = mais glúteo" },
          { nome: "Afundo com halteres", series: "3x", repeticoes: "10 cada perna", descanso: "60s", musculo: "Glúteo / Quad", dica: "Joelho traseiro quase no chão" },
          { nome: "Cadeira adutora", series: "3x", repeticoes: "15-20", descanso: "45s", musculo: "Adutores", dica: "Fecha devagar, controla a volta" },
          { nome: "Panturrilha em pé", series: "4x", repeticoes: "15-20", descanso: "45s", musculo: "Panturrilha", dica: "Sobe na ponta, desce lentamente" }
        ]},
        { nome: "Finalização", exercicios: [
          { nome: "Glúteo no cabo (kickback)", series: "3x", repeticoes: "15 cada lado", descanso: "45s", musculo: "Glúteo", dica: "Sem balançar o quadril" },
          { nome: "Alongamento de quadril e posterior", series: "1x", repeticoes: "30s cada lado", descanso: "—", musculo: "Flexibilidade", dica: "Respire fundo e relaxe" }
        ]}
      ]},
      { dia: "Sexta-feira", titulo: "Pernas Completo + Abs", secoes: [
        { nome: "Aquecimento", exercicios: [
          { nome: "Bicicleta ergométrica", series: "1x", repeticoes: "5 min", descanso: "—", musculo: "Cardio", dica: "Ritmo moderado para aquecer" }
        ]},
        { nome: "Principal", exercicios: [
          { nome: "Agachamento sumô com halter", series: "4x", repeticoes: "12", descanso: "90s", musculo: "Glúteo / Adutores", dica: "Pés bem abertos, dedos para fora" },
          { nome: "Hip thrust com barra ou halter", series: "4x", repeticoes: "12-15", descanso: "90s", musculo: "Glúteo", dica: "Coloque um peso no quadril para progredir" },
          { nome: "Leg press unilateral", series: "3x", repeticoes: "12 cada perna", descanso: "60s", musculo: "Glúteo / Quad", dica: "Um pé de cada vez para equilibrar" },
          { nome: "Stiff unilateral com halter", series: "3x", repeticoes: "12 cada lado", descanso: "60s", musculo: "Posterior / Glúteo", dica: "Equilíbrio e controle acima de tudo" }
        ]},
        { nome: "Abdômen", exercicios: [
          { nome: "Prancha frontal", series: "3x", repeticoes: "30-45s", descanso: "30s", musculo: "Core", dica: "Quadril neutro, respira normalmente" },
          { nome: "Crunch no cabo", series: "3x", repeticoes: "15", descanso: "30s", musculo: "Abdômen", dica: "Contrai o abdômen ao descer" },
          { nome: "Elevação de pernas deitada", series: "3x", repeticoes: "12-15", descanso: "30s", musculo: "Abdômen inferior", dica: "Lombar colada no chão" }
        ]}
      ]}
    ]
  },

  hipertrofia_4: {
    nome_plano: "Força & Forma 💪",
    tags: ["Hipertrofia", "4x semana", "Completo"],
    resumo: "Divisão por grupos musculares para ganho de massa consistente.",
    dias: [
      { dia: "Segunda-feira", titulo: "Peito & Tríceps", secoes: [
        { nome: "Aquecimento", exercicios: [
          { nome: "Flexão de braço leve", series: "2x", repeticoes: "10", descanso: "30s", musculo: "Peito", dica: "Apenas para ativar" }
        ]},
        { nome: "Principal", exercicios: [
          { nome: "Supino com halteres", series: "4x", repeticoes: "10-12", descanso: "90s", musculo: "Peito", dica: "Desça até sentir o alongamento" },
          { nome: "Crucifixo inclinado", series: "3x", repeticoes: "12", descanso: "75s", musculo: "Peito superior", dica: "Leve arco nos cotovelos" },
          { nome: "Cross-over na polia", series: "3x", repeticoes: "15", descanso: "60s", musculo: "Peito", dica: "Contrai no centro do movimento" },
          { nome: "Tríceps corda", series: "3x", repeticoes: "12-15", descanso: "60s", musculo: "Tríceps", dica: "Cotovelos fixos, abre a corda no final" },
          { nome: "Tríceps testa com halter", series: "3x", repeticoes: "12", descanso: "60s", musculo: "Tríceps", dica: "Controla a descida lentamente" }
        ]}
      ]},
      { dia: "Terça-feira", titulo: "Costas & Bíceps", secoes: [
        { nome: "Principal", exercicios: [
          { nome: "Puxada frontal na polia", series: "4x", repeticoes: "10-12", descanso: "90s", musculo: "Dorsais", dica: "Puxa até o queixo, cotovelos apontam pro chão" },
          { nome: "Remada curvada com halteres", series: "4x", repeticoes: "10-12", descanso: "90s", musculo: "Costas / Bíceps", dica: "Tronco paralelo ao chão" },
          { nome: "Remada cavalinho", series: "3x", repeticoes: "12", descanso: "75s", musculo: "Romboides", dica: "Aperta as escápulas no topo" },
          { nome: "Rosca direta com barra", series: "3x", repeticoes: "10-12", descanso: "75s", musculo: "Bíceps", dica: "Cotovelos fixos ao corpo" },
          { nome: "Rosca martelo", series: "3x", repeticoes: "12", descanso: "60s", musculo: "Bíceps / Braquial", dica: "Polegares apontam pro teto" }
        ]}
      ]},
      { dia: "Quinta-feira", titulo: "Glúteo & Pernas", secoes: [
        { nome: "Principal", exercicios: [
          { nome: "Agachamento com barra", series: "4x", repeticoes: "8-10", descanso: "120s", musculo: "Quad / Glúteo", dica: "Desça a 90°, olha pra frente" },
          { nome: "Hip thrust com barra", series: "4x", repeticoes: "12", descanso: "90s", musculo: "Glúteo", dica: "Aperta no topo por 2 segundos" },
          { nome: "Leg press", series: "3x", repeticoes: "12-15", descanso: "90s", musculo: "Pernas completas", dica: "Não trave o joelho no topo" },
          { nome: "Cadeira flexora", series: "3x", repeticoes: "12-15", descanso: "60s", musculo: "Posterior", dica: "Flexão completa, desce devagar" },
          { nome: "Panturrilha no leg press", series: "4x", repeticoes: "15-20", descanso: "45s", musculo: "Panturrilha", dica: "Amplitude total do movimento" }
        ]}
      ]},
      { dia: "Sábado", titulo: "Ombro & Abdômen", secoes: [
        { nome: "Principal", exercicios: [
          { nome: "Desenvolvimento com halteres", series: "4x", repeticoes: "10-12", descanso: "90s", musculo: "Ombro", dica: "Não trave o cotovelo no topo" },
          { nome: "Elevação lateral", series: "3x", repeticoes: "15", descanso: "60s", musculo: "Ombro lateral", dica: "Levanta devagar, desce mais devagar" },
          { nome: "Face pull na polia", series: "3x", repeticoes: "15", descanso: "60s", musculo: "Ombro posterior", dica: "Puxa até a orelha, cotovelos altos" }
        ]},
        { nome: "Abdômen", exercicios: [
          { nome: "Prancha frontal", series: "3x", repeticoes: "45s", descanso: "30s", musculo: "Core", dica: "Respira normalmente durante" },
          { nome: "Abdominal bicicleta", series: "3x", repeticoes: "20", descanso: "30s", musculo: "Abdômen", dica: "Toque o cotovelo no joelho oposto" }
        ]}
      ]}
    ]
  },

  emagrecimento_3: {
    nome_plano: "Queima Total 🔥",
    tags: ["Emagrecimento", "3x semana", "Full Body"],
    resumo: "Treino full body com circuitos para maximizar o gasto calórico.",
    dias: [
      { dia: "Segunda-feira", titulo: "Full Body A", secoes: [
        { nome: "Aquecimento", exercicios: [
          { nome: "Polichinelo", series: "1x", repeticoes: "2 min", descanso: "—", musculo: "Cardio", dica: "Vai acelerando o ritmo" }
        ]},
        { nome: "Circuito (3 voltas)", exercicios: [
          { nome: "Agachamento com salto", series: "3x", repeticoes: "15", descanso: "20s", musculo: "Pernas / Cardio", dica: "Pousa suave com joelhos flexionados" },
          { nome: "Flexão de braço", series: "3x", repeticoes: "10-12", descanso: "20s", musculo: "Peito / Tríceps", dica: "Pode fazer no joelho se precisar" },
          { nome: "Remada curvada com halteres", series: "3x", repeticoes: "12", descanso: "20s", musculo: "Costas", dica: "Tronco quase paralelo ao chão" },
          { nome: "Afundo alternado", series: "3x", repeticoes: "10 cada perna", descanso: "20s", musculo: "Glúteo / Pernas", dica: "Passada larga, joelho a 90°" },
          { nome: "Mountain climber", series: "3x", repeticoes: "30s", descanso: "20s", musculo: "Core / Cardio", dica: "Ritmo constante, quadril baixo" }
        ]}
      ]},
      { dia: "Quarta-feira", titulo: "Full Body B", secoes: [
        { nome: "Principal", exercicios: [
          { nome: "Stiff com halteres", series: "4x", repeticoes: "12", descanso: "60s", musculo: "Posterior / Glúteo", dica: "Empurra o quadril para trás" },
          { nome: "Supino com halteres", series: "3x", repeticoes: "12", descanso: "60s", musculo: "Peito", dica: "Desça controlado" },
          { nome: "Puxada frontal", series: "3x", repeticoes: "12", descanso: "60s", musculo: "Dorsais", dica: "Puxa com as costas, não os braços" },
          { nome: "Desenvolvimento com halteres", series: "3x", repeticoes: "12", descanso: "60s", musculo: "Ombro", dica: "Sem travar o cotovelo" },
          { nome: "Hip thrust", series: "3x", repeticoes: "15", descanso: "60s", musculo: "Glúteo", dica: "Aperta no topo" }
        ]},
        { nome: "Cardio Final", exercicios: [
          { nome: "HIIT: 20s corrida + 40s caminhada", series: "1x", repeticoes: "8 rounds", descanso: "—", musculo: "Cardio", dica: "Vai no seu máximo nos 20 segundos" }
        ]}
      ]},
      { dia: "Sexta-feira", titulo: "Full Body C + Core", secoes: [
        { nome: "Principal", exercicios: [
          { nome: "Leg press", series: "4x", repeticoes: "15", descanso: "75s", musculo: "Pernas", dica: "Foco em amplitude total" },
          { nome: "Polia alta (voador)", series: "3x", repeticoes: "15", descanso: "60s", musculo: "Peito", dica: "Movimento em arco" },
          { nome: "Remada na polia", series: "3x", repeticoes: "15", descanso: "60s", musculo: "Costas", dica: "Puxa o cotovelo para trás" },
          { nome: "Elevação lateral com halteres", series: "3x", repeticoes: "15", descanso: "45s", musculo: "Ombro", dica: "Levanta apenas até o ombro" }
        ]},
        { nome: "Core", exercicios: [
          { nome: "Prancha com toque no ombro", series: "3x", repeticoes: "20 toques", descanso: "30s", musculo: "Core", dica: "Quadril estável" },
          { nome: "Crunch", series: "3x", repeticoes: "20", descanso: "30s", musculo: "Abdômen", dica: "Exhala ao subir" }
        ]}
      ]}
    ]
  },

  saude_3: {
    nome_plano: "Equilíbrio & Bem-estar 🌿",
    tags: ["Saúde", "3x semana", "Equilibrado"],
    resumo: "Treino equilibrado focado em qualidade de vida e disposição.",
    dias: [
      { dia: "Segunda-feira", titulo: "Corpo Todo A", secoes: [
        { nome: "Principal", exercicios: [
          { nome: "Agachamento com halteres", series: "3x", repeticoes: "12-15", descanso: "75s", musculo: "Pernas", dica: "Foco na postura" },
          { nome: "Supino com halteres", series: "3x", repeticoes: "12", descanso: "75s", musculo: "Peito", dica: "Movimento controlado" },
          { nome: "Remada curvada", series: "3x", repeticoes: "12", descanso: "75s", musculo: "Costas", dica: "Mantém a coluna reta" },
          { nome: "Desenvolvimento sentada", series: "3x", repeticoes: "12", descanso: "60s", musculo: "Ombro", dica: "Não arqueie as costas" },
          { nome: "Prancha", series: "3x", repeticoes: "30s", descanso: "30s", musculo: "Core", dica: "Respira normalmente" }
        ]}
      ]},
      { dia: "Quarta-feira", titulo: "Cardio & Core", secoes: [
        { nome: "Cardio", exercicios: [
          { nome: "Esteira ou bicicleta", series: "1x", repeticoes: "25-30 min", descanso: "—", musculo: "Cardio", dica: "Zona de conforto moderada" }
        ]},
        { nome: "Core", exercicios: [
          { nome: "Prancha frontal", series: "3x", repeticoes: "30-40s", descanso: "30s", musculo: "Core", dica: "Alinha a coluna" },
          { nome: "Bird dog", series: "3x", repeticoes: "10 cada lado", descanso: "30s", musculo: "Core / Lombar", dica: "Estende braço e perna opostos" },
          { nome: "Pontes de glúteo", series: "3x", repeticoes: "15", descanso: "30s", musculo: "Glúteo", dica: "Aperta no topo" }
        ]}
      ]},
      { dia: "Sexta-feira", titulo: "Corpo Todo B", secoes: [
        { nome: "Principal", exercicios: [
          { nome: "Leg press", series: "3x", repeticoes: "15", descanso: "75s", musculo: "Pernas", dica: "Amplitude confortável" },
          { nome: "Puxada frontal", series: "3x", repeticoes: "12", descanso: "75s", musculo: "Costas", dica: "Puxar com as costas" },
          { nome: "Voador ou polia alta", series: "3x", repeticoes: "12", descanso: "75s", musculo: "Peito", dica: "Movimento em arco amplo" },
          { nome: "Hip thrust", series: "3x", repeticoes: "15", descanso: "60s", musculo: "Glúteo", dica: "Foca na contração" }
        ]}
      ]}
    ]
  }
};

function selectFallback(profile) {
  const { objetivo, dias } = profile || {};
  const numDias = parseInt(dias) || 3;
  const keyMap = { gluteo: 'gluteo', hipertrofia: 'hipertrofia', definicao: 'hipertrofia', emagrecimento: 'emagrecimento', condicionamento: 'emagrecimento', saude: 'saude' };
  const base = keyMap[objetivo] || 'saude';
  const diasKey = numDias >= 4 ? 4 : 3;
  const workout = FALLBACK_WORKOUTS[`${base}_${diasKey}`] || FALLBACK_WORKOUTS[`${base}_3`] || FALLBACK_WORKOUTS['saude_3'];
  return adaptDays(workout, numDias);
}

function adaptDays(workout, targetDays) {
  const clone = JSON.parse(JSON.stringify(workout));
  const dayNames = ['Segunda-feira','Terça-feira','Quarta-feira','Quinta-feira','Sexta-feira','Sábado','Domingo'];
  if (targetDays <= clone.dias.length) {
    clone.dias = clone.dias.slice(0, targetDays);
  } else {
    while (clone.dias.length < targetDays) {
      const extra = JSON.parse(JSON.stringify(clone.dias[clone.dias.length % 3]));
      clone.dias.push(extra);
    }
  }
  clone.dias.forEach((d, i) => { d.dia = dayNames[i] || `Dia ${i + 1}`; });
  return clone;
}

// ─── STATE ───────────────────────────────────────────────
let state = { profile: null, workout: null, rawSummary: '', history: [], createdAt: null };

function saveState() { try { localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(state)); } catch(e){} }
function loadState() { try { const r = localStorage.getItem(CONFIG.STORAGE_KEY); if (r) state = JSON.parse(r); } catch(e){} }

// ─── BOOT ─────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  loadState();
  if (state.workout) document.getElementById('btn-load-existing').style.display = 'block';
  // Avisa o Worker (1x por sessão) que o site abriu: confirma que o app.js novo está rodando
  try {
    if (!sessionStorage.getItem('af_open')) {
      sessionStorage.setItem('af_open', '1');
      report('app_open', navigator.userAgent.slice(0, 80));
    }
  } catch (e) {}
});

// Envia eventos silenciosos ao Worker (nunca quebra o app)
function report(event, detail) {
  try {
    fetch(CONFIG.WORKER_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event, detail: String(detail || ''), version: CONFIG.VERSION }),
      keepalive: true,
    }).catch(() => {});
  } catch (e) {}
}
const DEBUG = /[?&]debug=1/.test(location.search);

// ─── NAVIGATION ───────────────────────────────────────────
function goTo(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  window.scrollTo(0, 0);
}
function loadExisting() { renderWorkout(); goTo('screen-workout'); }
function handleStart() { goTo('screen-setup'); }

// ─── FORM ─────────────────────────────────────────────────
function getVal(name) { const el = document.querySelector(`[name="${name}"]:checked`); return el ? el.value : ''; }
function getTextVal(name) { const el = document.querySelector(`[name="${name}"]`); return el ? el.value.trim() : ''; }

function nextStep(to) {
  if (to === 2 && (!getVal('objetivo') || !getVal('nivel'))) { showToast('Escolha seu objetivo e nível primeiro 💜'); return; }
  if (to === 3 && (!getVal('dias') || !getVal('duracao'))) { showToast('Informe os dias e duração 💜'); return; }
  document.getElementById(`step-${to-1}`).classList.remove('active');
  document.getElementById(`step-${to}`).classList.add('active');
  document.querySelectorAll('.step').forEach((el, i) => {
    el.classList.toggle('done', i < to - 1);
    el.classList.toggle('active', i === to - 1);
  });
}
function prevStep(to) {
  document.getElementById(`step-${to+1}`).classList.remove('active');
  document.getElementById(`step-${to}`).classList.add('active');
}

// ─── GENERATE ─────────────────────────────────────────────
async function generateWorkout() {
  const profile = {
    objetivo: getVal('objetivo'), nivel: getVal('nivel'),
    dias: getVal('dias'), duracao: getVal('duracao'),
    restricoes: getTextVal('restricoes'), alimentacao: getVal('alimentacao'),
    treino_anterior: getTextVal('treino_anterior'), detalhes: getTextVal('detalhes'),
  };
  if (!profile.objetivo || !profile.nivel || !profile.dias) { showToast('Preencha as informações básicas primeiro 💜'); return; }

  state.profile = profile;
  goTo('screen-loading');

  const progress = startProgress();

  const prevWorkout = state.workout;
  const importedText = profile.treino_anterior;
  const isUpdate = !!(prevWorkout || importedText);
  let evolucao = null;
  let workoutData = null;
  let summaryText = '';
  let usedFallback = false;

  try {
    const prompt = buildPrompt(profile, isUpdate);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 110000);
    const response = await fetch(CONFIG.WORKER_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [{ role: 'user', content: prompt }],
        meta: { objetivo: profile.objetivo, nivel: profile.nivel, dias: profile.dias, evolucao: isUpdate },
      }),
      signal: ctrl.signal,
    }).finally(() => clearTimeout(timer));

    const data = await response.json();

    // Worker sinalizou que deve usar fallback
    if (data.__fallback) throw new Error('fallback');

    const text = data.content?.[0]?.text || '';
    const jsonMatch = text.match(/```json\s*([\s\S]*?)```/) || text.match(/(\{[\s\S]*"dias"[\s\S]*\})/);
    if (!jsonMatch) throw new Error('parse');

    workoutData = JSON.parse(jsonMatch[1]);
    evolucao = normalizeEvolucao(workoutData.evolucao);
    delete workoutData.evolucao;
    summaryText = text.replace(/```json[\s\S]*?```/, '').replace(/\{[\s\S]*\}/, '').trim();

  } catch (err) {
    // Fallback silencioso — Antônia não sabe de nada
    console.warn('[AntoniaFit] Usando fallback:', err.message);
    // 'fallback' = o Worker respondeu e já registrou. Qualquer outro motivo = falha antes/depois dele.
    if (err.message !== 'fallback') report('client_error', (err.name || 'Error') + ': ' + err.message);
    if (DEBUG) alert('DEBUG: caiu no fallback. Motivo: ' + (err.name || '') + ' ' + err.message);
    workoutData = selectFallback(profile);
    summaryText = '';
    usedFallback = true;
  }

  // "O que mudou": só existe quando havia um treino anterior (importado ou o último gerado)
  if (isUpdate) {
    if (!evolucao && prevWorkout && !importedText) evolucao = diffPlans(prevWorkout, workoutData);
    if (evolucao) evolucao.origem = importedText ? 'importado' : 'anterior';
  }
  await progress.done();

  state.workout = workoutData;
  state.evolucao = evolucao || null;
  state.rawSummary = summaryText;
  state.createdAt = state.createdAt || new Date().toISOString();
  state.history.push({
    date: new Date().toISOString(),
    versao: state.history.length + 1,
    descricao: (usedFallback
      ? 'Treino preparado com base no seu perfil'
      : (isUpdate ? 'Treino evoluído pela IA' : 'Primeiro treino gerado pela IA'))
      + (evolucao ? ' · ' + contarMudancas(evolucao) : ''),
  });
  saveState();
  renderWorkout();
  switchToTab(evolucao ? 'tab-evolucao' : 'tab-treinos');
  if (usedFallback) showToast(CONFIG.FALLBACK_MSG_USER);
}

// ─── BARRA DE PROGRESSO ───────────────────────────────────
// Não dá pra saber o tempo exato da IA: a barra sobe rápido no começo, desacelera
// perto de ~92% e só chega a 100% quando o treino realmente fica pronto.
function startProgress() {
  const fill = document.getElementById('progress-fill');
  const pct = document.getElementById('progress-pct');
  const track = document.getElementById('progress-track');
  const t0 = Date.now();
  const paint = v => {
    const n = Math.round(v);
    fill.style.width = n + '%'; pct.textContent = n + '%'; track.setAttribute('aria-valuenow', n);
  };
  paint(0);
  const tick = setInterval(() => paint(92 * (1 - Math.exp(-((Date.now() - t0) / 1000) / 14))), 250);
  return { done: () => new Promise(res => { clearInterval(tick); paint(100); setTimeout(res, 500); }) };
}

// ─── "O QUE MUDOU" ────────────────────────────────────────
function esc(v) {
  return String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function norm(v) {
  return String(v || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
}
function normalizeEvolucao(ev) {
  if (!ev || !Array.isArray(ev.mudancas)) return null;
  const alias = { novo: 'novo', nova: 'novo', adicionado: 'novo', removido: 'removido', saiu: 'removido', retirado: 'removido',
    ajustado: 'ajustado', alterado: 'ajustado', trocado: 'ajustado', progressao: 'ajustado', mantido: 'mantido', igual: 'mantido' };
  const cut = (v, n) => String(v ?? '').slice(0, n);
  const mudancas = ev.mudancas.slice(0, 14).map(m => ({
    tipo: alias[norm(m && m.tipo)] || 'ajustado',
    exercicio: cut(m && m.exercicio, 90), antes: cut(m && m.antes, 60),
    depois: cut(m && m.depois, 60), motivo: cut(m && m.motivo, 160),
  })).filter(m => m.exercicio);
  return mudancas.length ? { resumo: cut(ev.resumo, 400), mudancas } : null;
}
function listaExercicios(plan) {
  const mapa = new Map();
  ((plan && plan.dias) || []).forEach(d => (d.secoes || []).forEach(sec => (sec.exercicios || []).forEach(ex => {
    const k = norm(ex.nome);
    if (k && !mapa.has(k)) mapa.set(k, { nome: ex.nome, cfg: ((ex.series || '') + ' × ' + (ex.repeticoes || '')).trim() });
  })));
  return mapa;
}
// Comparação feita no próprio celular (usada quando o treino anterior é um plano salvo)
function diffPlans(prev, next) {
  const a = listaExercicios(prev), b = listaExercicios(next);
  const mud = []; let iguais = 0;
  b.forEach((v, k) => {
    if (!a.has(k)) mud.push({ tipo: 'novo', exercicio: v.nome, antes: '—', depois: v.cfg, motivo: '' });
    else if (a.get(k).cfg !== v.cfg) mud.push({ tipo: 'ajustado', exercicio: v.nome, antes: a.get(k).cfg, depois: v.cfg, motivo: '' });
    else iguais++;
  });
  a.forEach((v, k) => { if (!b.has(k)) mud.push({ tipo: 'removido', exercicio: v.nome, antes: v.cfg, depois: '—', motivo: '' }); });
  if (iguais) mud.push({ tipo: 'mantido', exercicio: iguais + (iguais === 1 ? ' exercício continua igual' : ' exercícios continuam iguais'), antes: '', depois: '', motivo: '' });
  return mud.length ? { resumo: 'Comparação entre o seu treino anterior e o novo.', mudancas: mud.slice(0, 30) } : null;
}
function contarMudancas(ev) {
  const c = t => ev.mudancas.filter(m => m.tipo === t).length;
  const partes = [];
  if (c('novo')) partes.push(c('novo') + (c('novo') === 1 ? ' novo' : ' novos'));
  if (c('ajustado')) partes.push(c('ajustado') + (c('ajustado') === 1 ? ' ajustado' : ' ajustados'));
  if (c('removido')) partes.push(c('removido') + (c('removido') === 1 ? ' saiu' : ' saíram'));
  return partes.join(' · ') || 'sem mudanças';
}
const EVO_TIPOS = { novo: ['➕', 'Novo'], ajustado: ['🔄', 'Ajustado'], removido: ['➖', 'Saiu'], mantido: ['✓', 'Mantido'] };
function mk(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }

function renderEvolucao() {
  const ev = state.evolucao;
  const btn = document.getElementById('tab-btn-evolucao');
  const box = document.getElementById('evolucao-content');
  box.innerHTML = '';
  if (!ev || !ev.mudancas || !ev.mudancas.length) { btn.hidden = true; return; }
  btn.hidden = false;

  const head = mk('div', 'evo-head');
  head.appendChild(mk('div', 'ai-badge', '✦ ' + (ev.origem === 'importado' ? 'Comparado ao treino que você importou' : 'Comparado ao seu treino anterior')));
  head.appendChild(mk('p', 'evo-count', contarMudancas(ev)));
  if (ev.resumo) head.appendChild(mk('p', 'evo-resumo', ev.resumo));
  box.appendChild(head);

  ['novo', 'ajustado', 'removido', 'mantido'].forEach(tipo => {
    ev.mudancas.filter(m => m.tipo === tipo).forEach(m => {
      const item = mk('div', 'evo-item evo-' + tipo);
      const top = mk('div', 'evo-top');
      top.appendChild(mk('span', 'evo-chip', EVO_TIPOS[tipo][0] + ' ' + EVO_TIPOS[tipo][1]));
      top.appendChild(mk('span', 'evo-name', m.exercicio));
      item.appendChild(top);
      if (m.antes || m.depois) item.appendChild(mk('div', 'evo-diff', (m.antes || '—') + '  →  ' + (m.depois || '—')));
      if (m.motivo) item.appendChild(mk('div', 'evo-why', m.motivo));
      box.appendChild(item);
    });
  });
}

// ─── PROMPT ───────────────────────────────────────────────
function buildPrompt(p, isUpdate) {
  const objetivoMap = { emagrecimento: 'emagrecimento e perda de gordura', hipertrofia: 'ganho de massa muscular', definicao: 'definição muscular', condicionamento: 'condicionamento físico', saude: 'saúde geral e bem-estar', gluteo: 'desenvolvimento de glúteos e pernas' };
  const previousPart = p.treino_anterior
    ? `\n\nTREINO ANTERIOR (evolua e melhore):\n${p.treino_anterior}`
    : (state.workout ? `\n\nTREINO ANTERIOR v${state.history.length} (evolua):\n${JSON.stringify(state.workout, null, 2)}` : '');

  return `Você é personal trainer especializada criando treino EXCLUSIVO para Antônia.

PERFIL:
- Objetivo: ${objetivoMap[p.objetivo] || p.objetivo}
- Nível: ${p.nivel}
- Dias/semana: ${p.dias}
- Duração: ${p.duracao}
- Alimentação: ${p.alimentacao || 'não informada'}
- Restrições/foco: ${p.restricoes || 'nenhum'}
- Detalhes: ${p.detalhes || 'nenhum'}
${previousPart}

${isUpdate ? 'EVOLUA o treino anterior: aumente progressão, varie exercícios, melhore eficácia.' : ''}

RESPOSTA:
1. Escreva 2-3 parágrafos direto pra Antônia (use "você", seja acolhedora e motivadora, mencione detalhes do perfil dela)
2. Depois o JSON completo:

\`\`\`json
{"nome_plano":"...","tags":["..."],"resumo":"...","dias":[{"dia":"...","titulo":"...","secoes":[{"nome":"Aquecimento","exercicios":[{"nome":"...","series":"...","repeticoes":"...","descanso":"...","musculo":"...","dica":"..."}]}]}]${isUpdate ? ',"evolucao":{"resumo":"...","mudancas":[{"tipo":"novo|removido|ajustado|mantido","exercicio":"...","antes":"...","depois":"...","motivo":"..."}]}' : ''}}
\`\`\`

Crie exatamente ${p.dias} dias de treino. O JSON deve ser compacto (sem indentação).${isUpdate ? `

Em "evolucao", compare o treino NOVO com o ANTERIOR (se o anterior for texto livre, interprete-o). "resumo" = 2-3 frases sobre o que melhorou e por quê. "mudancas" = no máximo 12 itens, os mais relevantes; "antes" e "depois" no formato "3x12 · 40kg" (use "—" quando não existir). Agrupe tudo que ficou igual em UM único item do tipo "mantido". Seja honesta: se algo não mudou, não invente mudança.` : ''}`;
}

// ─── RENDER ───────────────────────────────────────────────
function renderWorkout() {
  const w = state.workout;
  if (!w) return;
  document.getElementById('hero-plan-name').textContent = w.nome_plano || 'Meu Plano';
  const tagsEl = document.getElementById('hero-tags');
  tagsEl.innerHTML = '';
  (w.tags || []).forEach((tag, i) => {
    const span = document.createElement('span');
    span.className = 'hero-tag' + (i % 2 === 1 ? ' pink' : '');
    span.textContent = tag;
    tagsEl.appendChild(span);
  });

  const summaryEl = document.getElementById('ai-summary-text');
  if (state.rawSummary) {
    summaryEl.innerHTML = state.rawSummary.split('\n\n').filter(Boolean)
      .map(p => `<p>${p.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}</p>`).join('');
  } else {
    summaryEl.innerHTML = `<p>${w.resumo || 'Seu treino foi preparado com base no seu perfil. Foco total nos seus objetivos!'}</p>`;
  }

  const dayTabsEl = document.getElementById('day-tabs');
  dayTabsEl.innerHTML = '';
  (w.dias || []).forEach((dia, i) => {
    const btn = document.createElement('button');
    btn.className = 'day-btn' + (i === 0 ? ' active' : '');
    btn.textContent = dia.dia.split('-')[0].trim();
    btn.onclick = () => selectDay(i);
    dayTabsEl.appendChild(btn);
  });
  renderDay(0);
  renderEvolucao();

  const semanas = state.createdAt ? Math.max(1, Math.floor((Date.now() - new Date(state.createdAt)) / 604800000)) : 0;
  document.getElementById('stat-semanas').textContent = semanas;
  document.getElementById('stat-geracoes').textContent = state.history.length || 1;

  const logEl = document.getElementById('log-entries');
  logEl.innerHTML = '';
  [...(state.history || [])].reverse().forEach(e => {
    const div = document.createElement('div');
    div.className = 'log-entry';
    div.innerHTML = `<div class="log-entry-date">Versão ${e.versao} · ${formatDate(e.date)}</div><div class="log-entry-desc">${e.descricao}</div>`;
    logEl.appendChild(div);
  });
}

function selectDay(index) {
  document.querySelectorAll('.day-btn').forEach((b, i) => b.classList.toggle('active', i === index));
  renderDay(index);
}

function renderDay(index) {
  const dia = state.workout?.dias?.[index];
  if (!dia) return;
  const container = document.getElementById('exercises-container');
  container.innerHTML = '';
  const h = document.createElement('h3');
  h.style.cssText = 'font-family:var(--font-head);font-size:1.1rem;margin-bottom:.75rem;';
  h.textContent = dia.titulo || dia.dia;
  container.appendChild(h);
  (dia.secoes || []).forEach(secao => {
    if (!secao.exercicios?.length) return;
    const label = document.createElement('div');
    label.className = 'section-label';
    label.textContent = secao.nome;
    container.appendChild(label);
    secao.exercicios.forEach(ex => {
      const card = document.createElement('div');
      card.className = 'exercise-card';
      card.innerHTML = `<div class="ex-header"><span class="ex-name">${esc(ex.nome)}</span><span class="ex-muscle">${esc(ex.musculo)}</span></div><div class="ex-sets">${esc(ex.series)} × ${esc(ex.repeticoes)} · descanso: ${esc(ex.descanso)}</div>${ex.dica ? `<div class="ex-tip">💡 ${esc(ex.dica)}</div>` : ''}`;
      container.appendChild(card);
    });
  });
}

// ─── NEW GENERATION ───────────────────────────────────────
function startNewGeneration() {
  if (state.profile) {
    const p = state.profile;
    const checkRadio = (name, value) => { const el = document.querySelector(`[name="${name}"][value="${value}"]`); if (el) el.checked = true; };
    ['objetivo','nivel','dias','duracao','alimentacao'].forEach(k => checkRadio(k, p[k]));
    ['restricoes','detalhes'].forEach(k => { const el = document.querySelector(`[name="${k}"]`); if (el) el.value = p[k] || ''; });
    const ant = document.querySelector('[name="treino_anterior"]');
    if (ant) ant.value = '';
  }
  document.querySelectorAll('.form-step').forEach((s,i) => s.classList.toggle('active', i===0));
  document.querySelectorAll('.step').forEach((s,i) => { s.classList.toggle('active', i===0); s.classList.remove('done'); });
  goTo('screen-setup');
}

// ─── PDF ──────────────────────────────────────────────────
async function generatePDF() {
  const w = state.workout;
  if (!w) { showToast('Nenhum treino para exportar'); return; }
  showToast('Gerando PDF... 📄');
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  let y = 15;
  const margin = 15;
  const contentW = 180;
  const drawBg = () => { doc.setFillColor(15,13,20); doc.rect(0,0,210,297,'F'); };
  drawBg();

  // Header gradient block
  doc.setFillColor(37,32,54);
  doc.rect(0,0,210,42,'F');
  doc.setFontSize(20); doc.setFont('helvetica','bold'); doc.setTextColor(180,126,255);
  doc.text('✦ Antônia Fit', margin, y+10);
  doc.setFontSize(12); doc.setFont('helvetica','normal'); doc.setTextColor(240,234,248);
  doc.text(w.nome_plano||'Meu Treino', margin, y+20);
  doc.setFontSize(8); doc.setTextColor(107,96,128);
  doc.text(`Gerado em ${formatDate(new Date().toISOString())} · Exclusivo para a Antônia`, margin, y+30);
  y = 52;

  if (state.rawSummary) {
    doc.setFontSize(10); doc.setFont('helvetica','bold'); doc.setTextColor(180,126,255);
    doc.text('Análise personalizada', margin, y); y += 6;
    doc.setFontSize(8); doc.setFont('helvetica','normal'); doc.setTextColor(169,156,192);
    const lines = doc.splitTextToSize(state.rawSummary.replace(/<[^>]*>/g,'').substring(0,400), contentW);
    doc.text(lines.slice(0,5), margin, y); y += lines.slice(0,5).length * 4.5 + 6;
  }

  (w.dias||[]).forEach(dia => {
    if (y > 265) { doc.addPage(); y = 15; drawBg(); }
    doc.setFillColor(37,32,54); doc.roundedRect(margin, y-2, contentW, 11, 2, 2, 'F');
    doc.setFontSize(10); doc.setFont('helvetica','bold'); doc.setTextColor(180,126,255);
    doc.text(`${dia.dia} — ${dia.titulo}`, margin+3, y+6); y += 14;

    (dia.secoes||[]).forEach(secao => {
      if (!secao.exercicios?.length) return;
      doc.setFontSize(7); doc.setFont('helvetica','bold'); doc.setTextColor(107,96,128);
      doc.text(secao.nome.toUpperCase(), margin, y); y += 5;
      secao.exercicios.forEach(ex => {
        if (y > 275) { doc.addPage(); y = 15; drawBg(); }
        doc.setFontSize(9); doc.setFont('helvetica','bold'); doc.setTextColor(240,234,248);
        doc.text(ex.nome, margin, y);
        doc.setFontSize(7.5); doc.setFont('helvetica','normal'); doc.setTextColor(169,156,192);
        doc.text(`${ex.series} × ${ex.repeticoes}  |  Descanso: ${ex.descanso}  |  ${ex.musculo||''}`, margin, y+4.5);
        if (ex.dica) {
          const dl = doc.splitTextToSize(`💡 ${ex.dica}`, contentW-4);
          doc.setFontSize(7); doc.setTextColor(130,110,170);
          doc.text(dl, margin+2, y+9); y += dl.length*3.5 + 12;
        } else { y += 11; }
      });
      y += 2;
    });
    y += 4;
  });

  doc.setFontSize(7); doc.setTextColor(107,96,128);
  doc.text('Feito com carinho especialmente para a Antônia 💜', margin, 290);
  doc.save(`AntoniaFit_${new Date().toLocaleDateString('pt-BR').replace(/\//g,'-')}.pdf`);
  showToast('PDF salvo! 📄');
}

// ─── UI ───────────────────────────────────────────────────
function showMenu() { document.getElementById('side-menu').classList.add('open'); }
function hideMenu() { document.getElementById('side-menu').classList.remove('open'); }
function switchTab(el, tabId) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  document.getElementById(tabId).classList.add('active');
}
function switchToTab(tabId) {
  goTo('screen-workout');
  document.querySelectorAll('.tab-btn').forEach((b,i) => {
    b.classList.toggle('active', b.dataset.tab === tabId);
  });
  document.querySelectorAll('.tab-content').forEach(t => t.classList.toggle('active', t.id === tabId));
}
function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }
function clearData() { openModal('modal-confirm'); }
function confirmClear() {
  localStorage.removeItem(CONFIG.STORAGE_KEY);
  state = { profile:null, workout:null, rawSummary:'', history:[], createdAt:null };
  closeModal('modal-confirm');
  document.getElementById('btn-load-existing').style.display='none';
  goTo('screen-welcome');
}

let _toast;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg; el.classList.add('show');
  clearTimeout(_toast); _toast = setTimeout(() => el.classList.remove('show'), 3200);
}
function formatDate(iso) { return iso ? new Date(iso).toLocaleDateString('pt-BR',{day:'2-digit',month:'short',year:'numeric'}) : ''; }
