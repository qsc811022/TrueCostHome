/**
 * 結果區上方三張重點 KPI 卡片
 */
(function (TCH) {
  const { wan, wanNum, yuan, pct, moneyHTML } = TCH.fmt;
  const { CONSTANTS: C } = TCH.config;

  const HEALTH = {
    safe: { label: '安全', icon: 'shield-check', text: `房貸負擔率在 ${pct(C.MAX_DTI)} 以內，財務體質健康。` },
    warn: { label: '偏高', icon: 'triangle-alert', text: `負擔率超過 ${pct(C.MAX_DTI)}，生活彈性與儲蓄空間會被壓縮。` },
    danger: { label: '警戒', icon: 'octagon-alert', text: `負擔率超過 ${pct(C.WARN_DTI)}，升息或收入中斷時風險很高。` },
  };

  function totalCard(r, s) {
    const sub = s.type === 'presale'
      ? `<div class="hero-split">
           <span><em>立即</em>${wan(r.presale.stage1)}</span>
           <span><em>工程期</em>${wan(r.presale.stage2)}</span>
           <span><em>交屋時</em>${wan(r.presale.stage3Total)}</span>
         </div>`
      : `<p class="hero-sub">簽約至交屋約 45 天內需備妥自備款與稅費，裝潢於交屋後支付。</p>`;

    return `
      <article class="hero-card hero-primary">
        <div class="hero-label"><i data-lucide="wallet"></i>交屋入住總現金需求</div>
        <div class="hero-value">${moneyHTML(wanNum(r.total), '萬')}</div>
        <div class="hero-meta">相當於房價的 <strong>${pct(r.total / r.price)}</strong>・不只是頭期款</div>
        ${sub}
      </article>`;
  }

  function loanCard(r, s) {
    const m = r.mortgage;
    const graceLine = m.graceMonths > 0
      ? `<div class="hero-note"><i data-lucide="clock"></i>寬限期 ${r.graceYears} 年內只繳息 <b>${yuan(m.gracePayment)}</b>，期滿後跳升為 <b>${yuan(m.regularPayment)}</b></div>`
      : '';

    return `
      <article class="hero-card">
        <div class="hero-label"><i data-lucide="landmark"></i>銀行實際核貸金額</div>
        <div class="hero-value hero-value-md">${moneyHTML(wanNum(r.loan), '萬')}</div>
        <div class="hero-meta">實際貸款成數 <strong>${pct(r.actualLtv, 1)}</strong>（法定上限 ${pct(r.buyer.ltv)}）</div>
        <div class="hero-divider"></div>
        <div class="hero-label"><i data-lucide="calendar-days"></i>每月房貸本息</div>
        <div class="hero-value hero-value-md">${moneyHTML(wanNum(r.peakPayment, 0), '元/月')}</div>
        <div class="hero-meta">${s.termYears} 年・年利率 ${s.rate.toFixed(2)}%・本息平均攤還</div>
        ${graceLine}
      </article>`;
  }

  function incomeCard(r, s) {
    const h = HEALTH[r.health];
    const dtiPct = Number.isFinite(r.dti) ? r.dti : 1;
    const meterWidth = Math.min(dtiPct / 0.7, 1) * 100; // 0–70% 映射到量表
    const markerLeft = (C.MAX_DTI / 0.7) * 100;

    return `
      <article class="hero-card">
        <div class="hero-label"><i data-lucide="users"></i>建議家庭最低月收入</div>
        <div class="hero-value hero-value-md">${moneyHTML(wanNum(r.recommendedIncome, 0), '元/月')}</div>
        <div class="hero-meta">讓房貸月付 ≤ 收入 ${pct(C.MAX_DTI)}（以寬限期後月付計）</div>
        <div class="hero-divider"></div>
        <div class="health-row">
          <span class="badge badge-${r.health}"><i data-lucide="${h.icon}"></i>${h.label}</span>
          <span class="health-dti">你的負擔率 <strong>${Number.isFinite(r.dti) ? pct(r.dti) : '—'}</strong></span>
        </div>
        <div class="meter" role="img" aria-label="房貸負擔率 ${Number.isFinite(r.dti) ? pct(r.dti) : '無法計算'}">
          <div class="meter-fill meter-${r.health}" style="width:${meterWidth}%"></div>
          <div class="meter-marker" style="left:${markerLeft}%"><span>35%</span></div>
        </div>
        <p class="hero-sub">${h.text}以家庭月收入 ${wan(s.income)} 計算。</p>
      </article>`;
  }

  function render(el, r, s) {
    el.innerHTML = totalCard(r, s) + loanCard(r, s) + incomeCard(r, s);
  }

  TCH.components.heroCards = { render };
})(window.TCH);
