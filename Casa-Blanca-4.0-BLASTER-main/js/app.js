/* Acessibilidade e preferências persistentes */
(function () {
  const q = (sel) => document.querySelector(sel);
  const body = document.body;
  const status = q('#a11y-status');

  const btnAudio = q('#toggle-audio');
  const btnImages = q('#toggle-images');
  const btnColor = q('#toggle-colorblind');
  const btnOcult = q('#Ocult'); // botão "acessibilidade"

  /* === Mostrar/Ocultar os botões de acessibilidade === */
  function hideShow() {
    const botoes = [btnAudio, btnImages, btnColor];
    const algumVisivel = botoes.some(btn => btn.style.display !== 'none');

    botoes.forEach(btn => {
      btn.style.display = algumVisivel ? 'none' : 'inline-flex';
    });

    // mensagem auditiva de acessibilidade
    if (status)
      status.textContent = algumVisivel
        ? 'Controles de acessibilidade ocultados.'
        : 'Controles de acessibilidade exibidos.';
  }

  if (btnOcult) {
    btnOcult.addEventListener('click', hideShow);
  }

  /* ========== RESTANTE DO SEU CÓDIGO ORIGINAL ========== */
  const SPEECH_OK = 'speechSynthesis' in window;
  const synth = window.speechSynthesis;
  let isReading = false;
  let utterance = null;

  function say(msg) {
    if (status) status.textContent = msg;
  }

  function setPressed(btn, pressed) {
    if (!btn) return;
    btn.setAttribute('aria-pressed', String(pressed));
  }

  /* ========== Estado inicial a partir do localStorage ========== */
  const PREF_IMAGES = localStorage.getItem('pref_images') ?? 'show';
  const PREF_COLOR  = localStorage.getItem('pref_color')  ?? 'off';

  if (PREF_IMAGES === 'hide') {
    body.classList.add('images-hidden');
    if (btnImages) {
      setPressed(btnImages, false);
      btnImages.textContent = '🖼️ Mostrar imagens';
    }
  }

  if (PREF_COLOR === 'on') {
    body.classList.add('colorblind-filter');
    if (btnColor) {
      setPressed(btnColor, true);
      btnColor.textContent = '👁️ Desativar filtro Daltonismo';
    }
  }

  /* ========== Áudio (leitura em voz alta) ========== */
  if (!SPEECH_OK && btnAudio) {
    btnAudio.setAttribute('aria-disabled', 'true');
    btnAudio.title = 'Leitura em voz alta não suportada neste navegador.';
  }

  function getReadableText() {
    const main = document.getElementById('conteudo') || document.querySelector('main');
    return (main ? main.innerText : document.body.innerText).trim();
  }

  function startReading() {
    if (!SPEECH_OK || isReading) return;
    const text = getReadableText();
    if (!text) return;
    utterance = new SpeechSynthesisUtterance(text);
    utterance.onend = () => {
      isReading = false;
      setPressed(btnAudio, false);
      btnAudio.textContent = '🔊 Áudio';
      say('Leitura concluída.');
    };
    synth.speak(utterance);
    isReading = true;
    setPressed(btnAudio, true);
    btnAudio.textContent = '🔇 Desativar áudio';
    say('Leitura iniciada.');
  }

  function stopReading() {
    if (!SPEECH_OK) return;
    synth.cancel();
    isReading = false;
    setPressed(btnAudio, false);
    btnAudio.textContent = '🔊 Áudio';
    say('Leitura interrompida.');
  }

  if (btnAudio) {
    btnAudio.addEventListener('click', () => {
      if (!SPEECH_OK) return;
      isReading ? stopReading() : startReading();
    });
    window.addEventListener('beforeunload', stopReading);
  }

  /* ========== Mostrar/ocultar imagens (preserva layout) ========== */
  if (btnImages) {
    btnImages.addEventListener('click', () => {
      const hiding = !body.classList.contains('images-hidden');
      body.classList.toggle('images-hidden', hiding);
      setPressed(btnImages, !hiding);
      btnImages.textContent = hiding ? '🖼️ Mostrar imagens' : '🖼️ Imagens';
      localStorage.setItem('pref_images', hiding ? 'hide' : 'show');
      say(hiding ? 'Imagens ocultadas.' : 'Imagens exibidas.');
    });
  }

  /* ========== Filtro para daltonismo ========== */
  if (btnColor) {
    btnColor.addEventListener('click', () => {
      const enabling = !body.classList.contains('colorblind-filter');
      body.classList.toggle('colorblind-filter', enabling);
      setPressed(btnColor, enabling);
      btnColor.textContent = enabling ? '👁️ Desativar filtro Daltonismo' : '👁️ Daltonismo';
      localStorage.setItem('pref_color', enabling ? 'on' : 'off');
      say(enabling ? 'Filtro para daltonismo ativado.' : 'Filtro para daltonismo desativado.');
    });
  }

  /* Acessibilidade extra: foco em âncoras */
  window.addEventListener('hashchange', () => {
    const id = location.hash.slice(1);
    if (!id) return;
    const el = document.getElementById(id);
    if (el) el.setAttribute('tabindex', '-1'), el.focus();
  });
})();
