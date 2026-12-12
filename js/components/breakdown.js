/**
 * 成本結構：堆疊長條 + 明細表 + 鑑價落差 + 全週期總成本
 */
(function (TCH) {
  const { wan, pct } = TCH.fmt;

  const GROUPS = [
    { key: 'down', label: '頭期款 / 自備款' },
    { key: 'fees', label: '仲介・稅費・規費' },
    { key: 'reno', label: '裝潢與家電' },
  ];

  function render(el, r, s) {
    const total = r.total || 1;

    const bar = GROUPS.map((g) => {
      const w = (r.groups[g.key] / total) * 100;
      if (w <= 0) return '';
      return `<div class="stack-seg seg-${g.key}" style="width:${w}%" title="${g.label} ${wan(r.groups[g.key])}">
                ${w >= 9 ? `<span>${pct(w / 100)}</span>` : ''}
              </div>`;
    }).join('');

    const legend = GROUPS.map((g) => `
      <div class="legend-item">
        <span class="legend-dot seg-${g.key}"></span>
        <span class="legend-label">${g.label}</span>
        <span class="legend-value">${wan(r.groups[g.key])}</span>
        <span class="legend-pct">${pct(r.groups[g.key] / total)}</span>
      </div>`).join('');

    const rows = r.items.map((it) => `
      <tr>
        <td><span class="legend-dot seg-${it.group}"></span>${it.label}<small>${it.note}</small></td>
        <td class="amount">${wan(it.amount)}</td>
      </tr>`).join('');

    const valuationBox = r.valuationGap > 0
      ? `<div class="callout callout-amber">
           <i data-lucide="scale"></i>
           <div>
             <b>鑑價落差效應：</b>銀行只認列成交價的 ${s.valuationPct}%（${wan(r.valuation, 0)}），
             可貸金額從 ${wan(r.loanAtFullValuation)} 降為 ${wan(r.loan)}，
             你必須<b>多準備 ${wan(r.valuationGap)} 現金</b>。
           </div>
         </div>`
      : `<div class="callout callout-slate">
           <i data-lucide="scale"></i>
           <div>試試把左側「銀行鑑價成數」調到 95%，看看鑑價保守時需要多準備多少現金。</div>
         </div>`;

    const m = r.mortgage;
    const lifetime = `
      <div class="lifetime">
        <div class="lifetime-title"><i data-lucide="infinity"></i>買房全週期總成本（${s.termYears} 年）</div>
        <div class="lifetime-eq">
          <span><em>房價</em>${wan(r.price, 0)}</span><b>+</b>
          <span><em>稅費規費</em>${wan(r.groups.fees)}</span><b>+</b>
          <span><em>裝潢家電</em>${wan(r.groups.reno)}</span><b>+</b>
          <span><em>房貸總利息</em>${wan(m.totalInterest / 10000)}</span><b>=</b>
          <span class="lifetime-total"><em>真實總成本</em>${wan(r.lifetimeCost)}</span>
        </div>
      </div>`;

    el.innerHTML = `
      <div class="card-head">
        <h2><i data-lucide="layers"></i>現金需求結構</h2>
        <span class="card-head-meta">總計 <strong>${wan(r.total)}</strong></span>
      </div>
      <div class="stack-bar" role="img" aria-label="現金需求結構：${GROUPS.map((g) => `${g.label} ${wan(r.groups[g.key])}`).join('、')}">${bar}</div>
      <div class="legend">${legend}</div>
      <table class="breakdown-table">
        <tbody>${rows}</tbody>
        <tfoot><tr><td>交屋入住總現金需求</td><td class="amount">${wan(r.total)}</td></tr></tfoot>
      </table>
      ${valuationBox}
      ${lifetime}`;
  }

  TCH.components.breakdown = { render };
})(window.TCH);
