/**
 * 台灣買房流程與避坑指南（可展開的 Pro-Tips）
 */
(function (TCH) {
  // 記住使用者展開過的步驟，重新渲染時不會收起
  const openSteps = new Set();

  function render(el, r, s) {
    const steps = TCH.timelines[s.type];
    const typeLabel = s.type === 'presale' ? '預售屋' : '中古屋 / 成屋';

    el.innerHTML = `
      <div class="card-head">
        <h2><i data-lucide="route"></i>台灣買房流程與避坑指南</h2>
        <span class="card-head-meta">${typeLabel}・${steps.length} 個步驟</span>
      </div>
      <ol class="timeline">
        ${steps.map((step, i) => {
          const id = `${s.type}-${i}`;
          return `
          <li class="tl-step">
            <div class="tl-marker"><i data-lucide="${step.icon}"></i></div>
            <div class="tl-body">
              <div class="tl-head">
                <span class="tl-index">STEP ${i + 1}</span>
                <span class="tl-period">${step.period}</span>
              </div>
              <h3>${step.title}<span class="tl-tag">${step.tag}</span></h3>
              <p>${step.desc}</p>
              <div class="chips">
                ${step.chips(r, s).map((c) => `<span class="chip chip-${c.tone}">${c.label}</span>`).join('')}
              </div>
              <details class="tips" data-step="${id}" ${openSteps.has(id) ? 'open' : ''}>
                <summary><i data-lucide="lightbulb"></i>台灣首購防踩雷提醒<i data-lucide="chevron-down" class="tips-caret"></i></summary>
                <ul>${step.tips.map((t) => `<li>${t}</li>`).join('')}</ul>
              </details>
            </div>
          </li>`;
        }).join('')}
      </ol>`;

    el.querySelectorAll('details.tips').forEach((d) => {
      d.addEventListener('toggle', () => {
        if (d.open) openSteps.add(d.dataset.step);
        else openSteps.delete(d.dataset.step);
      });
    });
  }

  TCH.components.processTimeline = { render };
})(window.TCH);
