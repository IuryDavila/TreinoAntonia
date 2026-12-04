/* ─── ANTÔNIA FIT — app.js ───────────────────────────── */

// ─── STATE ───────────────────────────────────────────────
const STORAGE_KEY = 'antoniafit_v1';
let state = {
  profile: null,       // form data do setup
  workout: null,       // plano gerado pela IA (objeto JSON)
  rawSummary: '',      // texto de análise da IA
  history: [],         // [ { date, objective, dias, ... } ] — evoluções
  createdAt: null,
};

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) state = JSON.parse(raw);
  } catch (e) { /* ignore */ }
}

function getApiKey() {
  return localStorage.getItem('antoniafit_apikey') || '';
}

// ─── BOOT ─────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  loadState();
  if (state.workout) {
    document.getElementById('btn-load-existing').style.display = 'block';
  }
  if (!getApiKey()) {
    document.getElementById('welcome-hint').style.display = 'block';
  }
});

function handleStart() {
  if (!getApiKey()) {
    // Show API key modal before setup, with a note
    openModal('modal-apikey');
    // After saving, they can proceed manually
    return;
  }
  goTo('screen-setup');
}

// ─── NAVIGATION ───────────────────────────────────────────
function goTo(screenId) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(screenId).classList.add('active');
  window.scrollTo(0, 0);
}

function loadExisting() {
  renderWorkout();
  goTo('screen-workout');
}

// ─── FORM STEPS ───────────────────────────────────────────
function nextStep(to) {
  if (to === 2) {
    if (!getVal('objetivo') || !getVal('nivel')) {
      showToast('Escolha seu objetivo e nível primeiro 💜');
      return;
    }
  }
  if (to === 3) {
    if (!getVal('dias') || !getVal('duracao')) {
      showToast('Informe os dias e duração do treino 💜');
      return;
    }
  }
  document.getElementById(`step-${to - 1}`).classList.remove('active');
  document.getElementById(`step-${to}`).classList.add('active');

  // update indicator
  document.querySelectorAll('.step').forEach((el, i) => {
    if (i < to - 1) el.classList.add('done');
    if (i === to - 1) el.classList.add('active');
    if (i > to - 1) { el.classList.remove('active'); el.classList.remove('done'); }
  });
}

function prevStep(to) {
  document.getElementById(`step-${to + 1}`).classList.remove('active');
  document.getElementById(`step-${to}`).classList.add('active');
}

function getVal(name) {
  const el = document.querySelector(`[name="${name}"]:checked`);
  return el ? el.value : '';
}
function getTextVal(name) {
  const el = document.querySelector(`[name="${name}"]`);
  return el ? el.value.trim() : '';
}

// ─── GENERATE WORKOUT ─────────────────────────────────────
async function generateWorkout() {
  const apiKey = getApiKey();
  if (!apiKey) {
    showApiKeyModal();
    showToast('Adicione sua chave de IA primeiro 🔑');
    return;
  }

  const profile = {
    objetivo: getVal('objetivo'),
    nivel: getVal('nivel'),
    dias: getVal('dias'),
    duracao: getVal('duracao'),
    restricoes: getTextVal('restricoes'),
    alimentacao: getVal('alimentacao'),
    treino_anterior: getTextVal('treino_anterior') || '',
    detalhes: getTextVal('detalhes'),
  };

  if (!profile.objetivo || !profile.nivel || !profile.dias) {
    showToast('Preencha as informações básicas primeiro 💜');
    return;
  }

  state.profile = profile;
  goTo('screen-loading');
  setLoadingMsg('Analisando seu perfil...', 'A IA está te conhecendo melhor');

  const isUpdate = !!(state.workout || profile.treino_anterior);
  const prompt = buildPrompt(profile, isUpdate);

  try {
    setTimeout(() => setLoadingMsg('Montando exercícios...', 'Escolhendo os melhores pra você'), 2000);
    setTimeout(() => setLoadingMsg('Quase lá...', 'Finalizando seu plano personalizado'), 5000);

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 4000,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err?.error?.message || `Erro ${response.status}`);
    }

    const data = await response.json();
    const text = data.content?.[0]?.text || '';

    // Extract JSON from response
    const jsonMatch = text.match(/```json\s*([\s\S]*?)```/) || text.match(/(\{[\s\S]*\})/);
    if (!jsonMatch) throw new Error('Resposta da IA em formato inesperado.');

    const workoutData = JSON.parse(jsonMatch[1]);

    // Extract summary (text before the JSON block)
    const summaryText = text.replace(/```json[\s\S]*?```/, '').replace(/\{[\s\S]*\}/, '').trim();

    state.workout = workoutData;
    state.rawSummary = summaryText || workoutData.resumo || '';
    state.createdAt = state.createdAt || new Date().toISOString();

    // Log evolution
    state.history.push({
      date: new Date().toISOString(),
      objetivo: profile.objetivo,
      versao: state.history.length + 1,
      descricao: isUpdate
        ? 'Treino evoluído com base no histórico anterior'
        : 'Primeiro treino gerado',
    });

    saveState();
    renderWorkout();
    goTo('screen-workout');

  } catch (err) {
    console.error(err);
    goTo('screen-setup');
    showToast('Erro: ' + (err.message || 'Tente novamente'));
  }
}

function setLoadingMsg(title, sub) {
  document.getElementById('loading-msg').textContent = title;
  document.getElementById('loading-sub').textContent = sub;
}

// ─── PROMPT BUILDER ───────────────────────────────────────
function buildPrompt(p, isUpdate) {
  const objetivoMap = {
    emagrecimento: 'emagrecimento e perda de gordura',
    hipertrofia: 'ganho de massa muscular (hipertrofia)',
    definicao: 'definição muscular',
    condicionamento: 'melhora do condicionamento físico e resistência',
    saude: 'saúde geral, bem-estar e qualidade de vida',
    gluteo: 'desenvolvimento de glúteos e pernas',
  };
  const nivelMap = { iniciante: 'iniciante', intermediario: 'intermediária', avancado: 'avançada' };
  const alimentacaoMap = {
    ruim: 'pouco organizada, não segue dieta específica',
    media: 'mais ou menos organizada',
    boa: 'bem organizada',
    otima: 'ótima, possivelmente low carb ou proteica',
  };

  const previousPart = p.treino_anterior
    ? `\n\nTREINO ANTERIOR DA ANTÔNIA (evolua e melhore este):\n${p.treino_anterior}`
    : (state.workout
      ? `\n\nTREINO ANTERIOR (versão ${state.history.length}, evolua e melhore):\n${JSON.stringify(state.workout, null, 2)}`
      : '');

  return `Você é uma personal trainer especializada e está criando um treino EXCLUSIVO e PERSONALIZADO para Antônia, uma mulher real com objetivos específicos.

PERFIL DA ANTÔNIA:
- Objetivo: ${objetivoMap[p.objetivo] || p.objetivo}
- Nível: ${nivelMap[p.nivel] || p.nivel}
- Dias de treino por semana: ${p.dias}
- Duração por treino: ${p.duracao}
- Alimentação: ${alimentacaoMap[p.alimentacao] || 'não informada'}
- Restrições / foco especial: ${p.restricoes || 'nenhuma'}
- Detalhes extras: ${p.detalhes || 'nenhum'}
${previousPart}

${isUpdate && previousPart ? 'IMPORTANTE: Este é um UPDATE do treino anterior. Evolua os exercícios, aumente progressivamente a intensidade, variedade e eficácia com base no histórico.' : ''}

INSTRUÇÕES:
1. Escreva primeiro 2-3 parágrafos de análise personalizada para a Antônia (fale diretamente com ela, use "você", seja acolhedora e motivadora)
2. Depois retorne o JSON completo do plano de treino

O JSON deve seguir EXATAMENTE este formato:
\`\`\`json
{
  "nome_plano": "Nome criativo do plano",
  "tags": ["Tag1", "Tag2", "Tag3"],
  "resumo": "Resumo breve do plano",
  "dias": [
    {
      "dia": "Segunda-feira",
      "titulo": "Nome do dia (ex: Pernas & Glúteo)",
      "secoes": [
        {
          "nome": "Aquecimento",
          "exercicios": [
            {
              "nome": "Nome do exercício",
              "series": "3x",
              "repeticoes": "12-15",
              "descanso": "60s",
              "musculo": "Músculo alvo",
              "dica": "Dica de execução personalizada"
            }
          ]
        },
        {
          "nome": "Principal",
          "exercicios": []
        },
        {
          "nome": "Finalização",
          "exercicios": []
        }
      ]
    }
  ]
}
\`\`\`

Crie ${p.dias} dias de treino. Seja específica, motivadora, e faça a Antônia sentir que esse treino foi feito especialmente para ela.`;
}

// ─── RENDER WORKOUT ───────────────────────────────────────
function renderWorkout() {
  const w = state.workout;
  if (!w) return;

  // Hero
  document.getElementById('hero-plan-name').textContent = w.nome_plano || 'Meu Plano';
  const tagsEl = document.getElementById('hero-tags');
  tagsEl.innerHTML = '';
  (w.tags || []).forEach((tag, i) => {
    const span = document.createElement('span');
    span.className = 'hero-tag' + (i % 2 === 1 ? ' pink' : '');
    span.textContent = tag;
    tagsEl.appendChild(span);
  });

  // AI Summary
  const summaryEl = document.getElementById('ai-summary-text');
  if (state.rawSummary) {
    summaryEl.innerHTML = state.rawSummary
      .split('\n\n')
      .filter(Boolean)
      .map(p => `<p>${p.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}</p>`)
      .join('');
  } else {
    summaryEl.innerHTML = `<p>${w.resumo || ''}</p>`;
  }

  // Day tabs
  const dayTabsEl = document.getElementById('day-tabs');
  dayTabsEl.innerHTML = '';
  (w.dias || []).forEach((dia, i) => {
    const btn = document.createElement('button');
    btn.className = 'day-btn' + (i === 0 ? ' active' : '');
    btn.textContent = dia.dia.split('-')[0].trim() || `Dia ${i + 1}`;
    btn.onclick = () => selectDay(i);
    dayTabsEl.appendChild(btn);
  });

  renderDay(0);

  // Progress
  const semanas = state.createdAt
    ? Math.max(1, Math.floor((Date.now() - new Date(state.createdAt)) / (1000 * 60 * 60 * 24 * 7)))
    : 0;
  document.getElementById('stat-semanas').textContent = semanas;
  document.getElementById('stat-geracoes').textContent = state.history.length || 1;

  const logEl = document.getElementById('log-entries');
  logEl.innerHTML = '';
  (state.history || []).slice().reverse().forEach(entry => {
    const div = document.createElement('div');
    div.className = 'log-entry';
    div.innerHTML = `<div class="log-entry-date">Versão ${entry.versao} · ${formatDate(entry.date)}</div><div class="log-entry-desc">${entry.descricao}</div>`;
    logEl.appendChild(div);
  });
}

function selectDay(index) {
  document.querySelectorAll('.day-btn').forEach((b, i) => {
    b.classList.toggle('active', i === index);
  });
  renderDay(index);
}

function renderDay(index) {
  const w = state.workout;
  if (!w || !w.dias || !w.dias[index]) return;

  const dia = w.dias[index];
  const container = document.getElementById('exercises-container');
  container.innerHTML = '';

  const h = document.createElement('h3');
  h.style.cssText = 'font-family:var(--font-head);font-size:1.1rem;margin-bottom:0.75rem;';
  h.textContent = dia.titulo || dia.dia;
  container.appendChild(h);

  (dia.secoes || []).forEach(secao => {
    if (secao.exercicios && secao.exercicios.length > 0) {
      const label = document.createElement('div');
      label.className = 'section-label';
      label.textContent = secao.nome;
      container.appendChild(label);

      secao.exercicios.forEach(ex => {
        const card = document.createElement('div');
        card.className = 'exercise-card';
        card.innerHTML = `
          <div class="ex-header">
            <span class="ex-name">${ex.nome}</span>
            <span class="ex-muscle">${ex.musculo || ''}</span>
          </div>
          <div class="ex-sets">${ex.series} × ${ex.repeticoes} · descanso: ${ex.descanso}</div>
          ${ex.dica ? `<div class="ex-tip">💡 ${ex.dica}</div>` : ''}
        `;
        container.appendChild(card);
      });
    }
  });
}

// ─── START NEW GENERATION ─────────────────────────────────
function startNewGeneration() {
  // Pre-fill form with existing profile
  if (state.profile) {
    const p = state.profile;
    // Check radio buttons
    const checkRadio = (name, value) => {
      const el = document.querySelector(`[name="${name}"][value="${value}"]`);
      if (el) el.checked = true;
    };
    checkRadio('objetivo', p.objetivo);
    checkRadio('nivel', p.nivel);
    checkRadio('dias', p.dias);
    checkRadio('duracao', p.duracao);
    checkRadio('alimentacao', p.alimentacao);

    const setTextarea = (name, value) => {
      const el = document.querySelector(`[name="${name}"]`);
      if (el) el.value = value || '';
    };
    setTextarea('restricoes', p.restricoes);
    setTextarea('detalhes', p.detalhes);
    // Clear treino_anterior — will be auto-filled from state
    setTextarea('treino_anterior', '');
  }

  // Reset to step 1
  document.querySelectorAll('.form-step').forEach((s, i) => {
    s.classList.toggle('active', i === 0);
  });
  document.querySelectorAll('.step').forEach((s, i) => {
    s.classList.toggle('active', i === 0);
    s.classList.remove('done');
  });

  goTo('screen-setup');
}

// ─── PDF GENERATION ───────────────────────────────────────
async function generatePDF() {
  const w = state.workout;
  if (!w) { showToast('Nenhum treino para exportar'); return; }

  showToast('Gerando PDF... 📄');

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  const margin = 15;
  const pageW = 210;
  const contentW = pageW - margin * 2;
  let y = margin;

  const addText = (text, size, style, color) => {
    doc.setFontSize(size);
    doc.setFont('helvetica', style || 'normal');
    doc.setTextColor(...(color || [240, 234, 248]));
  };

  const checkPage = (needed = 10) => {
    if (y + needed > 285) { doc.addPage(); y = margin; drawPageBg(); }
  };

  const drawPageBg = () => {
    doc.setFillColor(15, 13, 20);
    doc.rect(0, 0, 210, 297, 'F');
  };

  drawPageBg();

  // Header
  doc.setFillColor(180, 126, 255, 30);
  doc.rect(0, 0, 210, 40, 'F');

  addText('✦ Antônia Fit', 22, 'bold', [180, 126, 255]);
  doc.text('✦ Antônia Fit', margin, y + 10);

  addText(w.nome_plano || 'Meu Treino Personalizado', 14, 'normal', [240, 234, 248]);
  doc.text(w.nome_plano || 'Meu Treino Personalizado', margin, y + 20);

  addText(`Gerado em ${formatDate(new Date().toISOString())}`, 9, 'normal', [107, 96, 128]);
  doc.text(`Gerado em ${formatDate(new Date().toISOString())}`, margin, y + 28);

  y = 50;

  // Summary
  if (state.rawSummary) {
    checkPage(20);
    addText('Análise da IA', 11, 'bold', [180, 126, 255]);
    doc.text('Análise da IA', margin, y);
    y += 7;

    const summaryLines = doc.splitTextToSize(
      state.rawSummary.replace(/<[^>]*>/g, '').substring(0, 500) + '...',
      contentW
    );
    addText('', 9, 'normal', [169, 156, 192]);
    doc.text(summaryLines.slice(0, 6), margin, y);
    y += summaryLines.slice(0, 6).length * 5 + 8;
  }

  // Workout days
  (w.dias || []).forEach((dia, di) => {
    checkPage(20);

    // Day header
    doc.setFillColor(37, 32, 54);
    doc.roundedRect(margin, y - 2, contentW, 12, 3, 3, 'F');

    addText(`${dia.dia} — ${dia.titulo}`, 11, 'bold', [180, 126, 255]);
    doc.text(`${dia.dia} — ${dia.titulo}`, margin + 3, y + 7);
    y += 16;

    (dia.secoes || []).forEach(secao => {
      if (!secao.exercicios || secao.exercicios.length === 0) return;

      checkPage(10);
      addText(secao.nome.toUpperCase(), 8, 'bold', [107, 96, 128]);
      doc.text(secao.nome.toUpperCase(), margin, y);
      y += 6;

      secao.exercicios.forEach(ex => {
        checkPage(14);

        addText(ex.nome, 10, 'bold', [240, 234, 248]);
        doc.text(ex.nome, margin, y);

        const info = `${ex.series} × ${ex.repeticoes}  |  Descanso: ${ex.descanso}  |  ${ex.musculo || ''}`;
        addText(info, 8, 'normal', [169, 156, 192]);
        doc.text(info, margin, y + 5);

        if (ex.dica) {
          const dicaLines = doc.splitTextToSize(`💡 ${ex.dica}`, contentW - 5);
          addText('', 8, 'italic', [130, 110, 170]);
          doc.text(dicaLines, margin + 2, y + 10);
          y += dicaLines.length * 4 + 14;
        } else {
          y += 13;
        }
      });
      y += 3;
    });
    y += 5;
  });

  // Footer
  doc.setPage(doc.getNumberOfPages());
  checkPage(15);
  addText('Feito com carinho especialmente para a Antônia 💜', 8, 'italic', [107, 96, 128]);
  doc.text('Feito com carinho especialmente para a Antônia 💜', margin, 285);

  doc.save(`AntoniaFit_${new Date().toLocaleDateString('pt-BR').replace(/\//g, '-')}.pdf`);
  showToast('PDF salvo com sucesso! 📄');
}

// ─── UI HELPERS ───────────────────────────────────────────
function showMenu() { document.getElementById('side-menu').classList.add('open'); }
function hideMenu() { document.getElementById('side-menu').classList.remove('open'); }

function switchTab(el, tabId) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  document.getElementById(tabId).classList.add('active');
}

function showApiKeyModal() {
  document.getElementById('api-key-input').value = getApiKey();
  openModal('modal-apikey');
}

function saveApiKey() {
  const key = document.getElementById('api-key-input').value.trim();
  if (!key) { showToast('Digite uma chave válida'); return; }
  localStorage.setItem('antoniafit_apikey', key);
  document.getElementById('welcome-hint').style.display = 'none';
  closeModal('modal-apikey');
  showToast('Chave salva! Vamos montar seu treino ✦');
  // If on welcome screen, go to setup
  if (document.getElementById('screen-welcome').classList.contains('active')) {
    setTimeout(() => goTo('screen-setup'), 400);
  }
}

function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

function clearData() { openModal('modal-confirm'); }
function confirmClear() {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem('antoniafit_apikey');
  state = { profile: null, workout: null, rawSummary: '', history: [], createdAt: null };
  closeModal('modal-confirm');
  goTo('screen-welcome');
  document.getElementById('btn-load-existing').style.display = 'none';
}

let toastTimeout;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => el.classList.remove('show'), 3000);
}

function formatDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
}
