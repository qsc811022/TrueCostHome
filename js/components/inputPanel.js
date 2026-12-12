/**
 * 左側輸入面板：產生選項群組、綁定事件、依 state 同步畫面
 */
(function (TCH) {
  const { PROPERTY_TYPES, BUYER_TYPES, GRACE_OPTIONS, TERM_OPTIONS, RENO_TIERS, RANGES } = TCH.config;
  const { wan, pct } = TCH.fmt;

  // 每個滑桿數值的顯示方式
  const OUTPUT_FORMAT = {
    price: (v) => wan(v, 0),
    ping: (v) => `${v} 坪`,
    valuationPct: (v) => (v === 100 ? '100%（足額）' : `${v}%`),
    agentPct: (v) => `${v.toFixed(1)}%`,
    rate: (v) => `${v.toFixed(2)}%`,
    income: (v) => `${v} 萬/月`,
    savings: (v) => wan(v, 0),
  };

  function segmentedHTML(key, options, numeric = false) {
    return `
      <div class="segmented" role="radiogroup" data-key="${key}" data-numeric="${numeric}">
        ${options.map((o) => `
          <button type="button" class="seg-btn" role="radio" aria-checked="false" data-value="${o.value}">
            ${o.icon ? `<i data-lucide="${o.icon}"></i>` : ''}
            <span>${o.label}</span>
          </button>`).join('')}
      </div>`;
  }

  function optionCardsHTML(key, options, renderTag) {
    return `
      <div class="option-list" role="radiogroup" data-key="${key}" data-numeric="false">
        ${options.map((o) => `
          <button type="button" class="option-card" role="radio" aria-checked="false" data-value="${o.value}">
            <span class="option-radio" aria-hidden="true"></span>
            <span class="option-text">
              <span class="option-label">${o.label}</span>
              <span class="option-sub">${o.sub}</span>
            </span>
            <span class="option-tag" data-tag-for="${o.value}">${renderTag(o)}</span>
          </button>`).join('')}
      </div>`;
  }

  function mount(root, onChange) {
    // 產生選項群組
    root.querySelector('[data-slot="type"]').innerHTML = segmentedHTML('type', PROPERTY_TYPES);
    root.querySelector('[data-slot="buyer"]').innerHTML = optionCardsHTML('buyer', BUYER_TYPES, (o) => `貸 ${pct(o.ltv)}`);
    root.querySelector('[data-slot="graceYears"]').innerHTML = segmentedHTML('graceYears', GRACE_OPTIONS, true);
    root.querySelector('[data-slot="termYears"]').innerHTML = segmentedHTML('termYears', TERM_OPTIONS, true);
    root.querySelector('[data-slot="renoTier"]').innerHTML = optionCardsHTML('renoTier', RENO_TIERS, () => '');

    // 滑桿範圍
    root.querySelectorAll('input[type="range"][data-key]').forEach((input) => {
      const range = RANGES[input.dataset.key];
      if (!range) return;
      input.min = range.min;
      input.max = range.max;
      input.step = range.step;
    });

    // 事件：滑桿
    root.addEventListener('input', (e) => {
      const input = e.target;
      if (input.matches('input[type="range"][data-key]')) {
        onChange({ [input.dataset.key]: Number(input.value) });
      }
    });

    // 事件：按鈕型選項
    root.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-value]');
      if (!btn || btn.disabled) return;
      const group = btn.closest('[data-key]');
      if (!group) return;
      const raw = btn.dataset.value;
      onChange({ [group.dataset.key]: group.dataset.numeric === 'true' ? Number(raw) : raw });
    });

    // 鍵盤：方向鍵切換 radiogroup
    root.addEventListener('keydown', (e) => {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
      const btn = e.target.closest('[role="radio"]');
      if (!btn) return;
      const items = [...btn.parentElement.querySelectorAll('[role="radio"]:not([disabled])')];
      const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1;
      const next = items[(items.indexOf(btn) + dir + items.length) % items.length];
      e.preventDefault();
      next.focus();
      next.click();
    });
  }

  function sync(root, state, result) {
    // 滑桿與數值
    root.querySelectorAll('input[type="range"][data-key]').forEach((input) => {
      const key = input.dataset.key;
      const v = state[key];
      if (Number(input.value) !== v) input.value = v;
      const p = ((v - input.min) / (input.max - input.min)) * 100;
      input.style.setProperty('--pct', `${p}%`);
      const out = root.querySelector(`output[data-for="${key}"]`);
      if (out && OUTPUT_FORMAT[key]) out.textContent = OUTPUT_FORMAT[key](v);
    });

    // 選項群組
    root.querySelectorAll('[role="radiogroup"][data-key]').forEach((group) => {
      const current = String(state[group.dataset.key]);
      group.querySelectorAll('[role="radio"]').forEach((btn) => {
        const on = btn.dataset.value === current;
        btn.setAttribute('aria-checked', on);
        btn.tabIndex = on ? 0 : -1;
      });
    });

    // 寬限期：僅首購族可選
    const graceAllowed = result.buyer.allowGrace;
    root.querySelectorAll('[data-key="graceYears"] [role="radio"]').forEach((btn) => {
      btn.disabled = !graceAllowed && btn.dataset.value !== '0';
    });
    if (!graceAllowed) {
      root.querySelectorAll('[data-key="graceYears"] [role="radio"]').forEach((btn) => {
        btn.setAttribute('aria-checked', btn.dataset.value === '0');
      });
    }
    root.querySelector('[data-hint="grace"]').textContent = graceAllowed
      ? '寬限期內只繳利息，期滿後月付會明顯變高。'
      : `「${result.buyer.label}」依限貸令無寬限期。`;

    // 仲介費：預售屋隱藏
    root.querySelector('[data-field="agentPct"]').hidden = state.type === 'presale';
    root.querySelector('[data-hint="agentPct"]').textContent = `≈ ${wan(state.price * state.agentPct / 100)}`;

    // 鑑價落差提示
    const valHint = root.querySelector('[data-hint="valuation"]');
    valHint.textContent = result.valuationGap > 0
      ? `銀行鑑價 ${wan(result.valuation, 0)}，少貸 ${wan(result.valuationGap)}，須多準備現金！`
      : '銀行鑑價 = 成交價，可貸足額成數。';
    valHint.classList.toggle('is-warn', result.valuationGap > 0);

    // 裝潢等級：顯示依坪數換算的金額
    RENO_TIERS.forEach((tier) => {
      const tag = root.querySelector(`[data-tag-for="${tier.value}"]`);
      if (tag) tag.textContent = wan(TCH.calc.calcRenovation(tier.value, state.ping).total, 0);
    });
  }

  TCH.components = TCH.components || {};
  TCH.components.inputPanel = { mount, sync };
})(window.TCH);
