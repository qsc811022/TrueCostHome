/**
 * 進入點：管理 state、網址同步、觸發各元件渲染
 */
(function (TCH) {
  const { DEFAULT_STATE, DEMO_STATE, RANGES, PROPERTY_TYPES, BUYER_TYPES, GRACE_OPTIONS, TERM_OPTIONS, RENO_TIERS } = TCH.config;
  const C = TCH.components;

  // 允許的選項值（用於驗證網址參數）
  const ALLOWED = {
    type: PROPERTY_TYPES.map((o) => o.value),
    buyer: BUYER_TYPES.map((o) => o.value),
    graceYears: GRACE_OPTIONS.map((o) => o.value),
    termYears: TERM_OPTIONS.map((o) => o.value),
    renoTier: RENO_TIERS.map((o) => o.value),
  };

  /** 從網址 hash 讀取 state（可分享連結），不合法的值一律忽略 */
  function readHash() {
    const params = new URLSearchParams(location.hash.slice(1));
    const out = {};
    Object.keys(DEFAULT_STATE).forEach((key) => {
      if (!params.has(key)) return;
      const raw = params.get(key);
      if (ALLOWED[key]) {
        const isNum = typeof DEFAULT_STATE[key] === 'number';
        const v = isNum ? Number(raw) : raw;
        if (ALLOWED[key].includes(v)) out[key] = v;
      } else if (RANGES[key]) {
        const v = Number(raw);
        if (Number.isFinite(v)) out[key] = Math.min(RANGES[key].max, Math.max(RANGES[key].min, v));
      }
    });
    return out;
  }

  function writeHash(state) {
    const params = new URLSearchParams();
    Object.keys(DEFAULT_STATE).forEach((key) => params.set(key, state[key]));
    history.replaceState(null, '', `#${params.toString()}`);
  }

  const state = { ...DEFAULT_STATE, ...readHash() };
  const $ = (sel) => document.querySelector(sel);
  const panel = $('#input-panel');

  let frame = 0;
  function scheduleRender() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(render);
  }

  function render() {
    const result = TCH.calc.calculate(state);
    C.inputPanel.sync(panel, state, result);
    C.heroCards.render($('#hero-cards'), result, state);
    C.cashGap.render($('#cash-gap'), result, state);
    C.breakdown.render($('#breakdown'), result, state);
    C.presaleStages.render($('#presale-stages'), result, state);
    C.processTimeline.render($('#timeline'), result, state);
    $('#mobile-bar').innerHTML = `<span>交屋入住總現金需求</span><strong>${TCH.fmt.wan(result.total)}</strong><span class="badge badge-${result.health}">月付 ${TCH.fmt.yuan(result.peakPayment)}</span>`;
    writeHash(state);
    if (window.lucide) window.lucide.createIcons();
  }

  function setState(patch) {
    Object.assign(state, patch);
    scheduleRender();
  }

  C.inputPanel.mount(panel, setState);

  $('#btn-demo').addEventListener('click', () => setState({ ...DEMO_STATE }));

  $('#btn-share').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    const label = btn.querySelector('span');
    try {
      await navigator.clipboard.writeText(location.href);
      label.textContent = '已複製連結';
    } catch {
      label.textContent = '請複製網址列';
    }
    setTimeout(() => { label.textContent = '分享試算'; }, 1800);
  });

  render();
})(window.TCH);
