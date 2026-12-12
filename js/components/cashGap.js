/**
 * 資金缺口檢查：可動用資金 vs. 總現金需求
 */
(function (TCH) {
  const { wan } = TCH.fmt;
  const { CONSTANTS: C } = TCH.config;

  function render(el, r, s) {
    let tone;
    let icon;
    let title;
    let body;

    if (r.surplus < 0) {
      tone = 'danger';
      icon = 'circle-alert';
      title = `資金缺口 ${wan(-r.surplus)}`;
      body = `你的可動用資金 ${wan(s.savings, 0)}，距離交屋入住所需的 ${wan(r.total)} 還差 ${wan(-r.surplus)}。可考慮降低總價、調降裝潢等級，或延後購屋時程。`;
    } else if (r.surplus < r.reserve) {
      tone = 'warn';
      icon = 'triangle-alert';
      title = `剛好夠用，但預備金不足`;
      body = `付完所有款項後剩 ${wan(r.surplus)}，低於建議保留的 ${C.RESERVE_MONTHS} 個月房貸緊急預備金（${wan(r.reserve)}）。`;
    } else {
      tone = 'safe';
      icon = 'circle-check';
      title = `資金充足，交屋後仍有 ${wan(r.surplus)}`;
      body = `已涵蓋 ${C.RESERVE_MONTHS} 個月房貸緊急預備金（${wan(r.reserve)}），現金流相對安全。`;
    }

    let presaleNote = '';
    if (s.type === 'presale') {
      const p = r.presale;
      const canStart = s.savings >= p.stage1;
      presaleNote = `
        <ul class="alert-list">
          <li>${canStart ? '✅' : '⚠️'} 簽約當下需立即拿出 <b>${wan(p.stage1)}</b>（目前資金 ${canStart ? '足夠' : '不足'}）</li>
          <li>📅 工程期 ${p.months / 12} 年間，平均每月需存 <b>${TCH.fmt.yuan(p.stage2Monthly)}</b> 支付工程款</li>
          <li>🔑 交屋時一次需備妥 <b>${wan(p.stage3Total)}</b>（自備尾款 + 暫收款 + 裝潢）</li>
        </ul>`;
    }

    el.innerHTML = `
      <div class="alert alert-${tone}" role="status">
        <i data-lucide="${icon}" class="alert-icon"></i>
        <div>
          <div class="alert-title">${title}</div>
          <p>${body}</p>
          ${presaleNote}
        </div>
      </div>`;
  }

  TCH.components.cashGap = { render };
})(window.TCH);
