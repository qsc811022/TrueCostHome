/**
 * 預售屋三階段現金流（僅在選擇預售屋時顯示）
 */
(function (TCH) {
  const { wan, yuan, pct } = TCH.fmt;
  const { CONSTANTS: C } = TCH.config;

  function render(el, r, s) {
    if (s.type !== 'presale') {
      el.hidden = true;
      el.innerHTML = '';
      return;
    }
    el.hidden = false;
    const p = r.presale;

    const stage3Lines = [];
    if (p.ltvGap > 0.05) stage3Lines.push(`<li><span>成數差額（貸 ${pct(r.buyer.ltv)}）</span><b>${wan(p.ltvGap)}</b></li>`);
    if (r.valuationGap > 0.05) stage3Lines.push(`<li><span>鑑價差額</span><b>${wan(r.valuationGap)}</b></li>`);
    if (!stage3Lines.length) stage3Lines.push(`<li><span>自備尾款</span><b>0 萬</b></li>`);
    stage3Lines.push(`<li><span>建商代收暫收款</span><b>${wan(p.tempCollection)}</b></li>`);
    stage3Lines.push(`<li><span>仲介費</span><b>0 元</b></li>`);
    stage3Lines.push(`<li><span>裝潢與家電</span><b>${wan(r.reno.total)}</b></li>`);

    el.innerHTML = `
      <div class="card-head">
        <h2><i data-lucide="git-commit-horizontal"></i>預售屋三階段現金流</h2>
        <span class="card-head-meta">簽約 → 約 ${p.months / 12} 年後交屋</span>
      </div>
      <div class="stages">
        <div class="stage">
          <div class="stage-step">STAGE 1・立即拿出</div>
          <div class="stage-title">訂簽開</div>
          <div class="stage-amount">${wan(p.stage1)}</div>
          <ul class="stage-list">
            <li><span>斡旋 / 小訂</span><b>${wan(p.deposit)}</b></li>
            <li><span>簽約金 + 開工款</span><b>${wan(p.stage1 - p.deposit)}</b></li>
          </ul>
          <div class="stage-foot">總價 ${pct(C.PRESALE_STAGE1_PCT)}</div>
        </div>
        <div class="stage-arrow" aria-hidden="true"><i data-lucide="chevron-right"></i></div>
        <div class="stage">
          <div class="stage-step">STAGE 2・未來 ${p.months / 12} 年分期</div>
          <div class="stage-title">工程期款</div>
          <div class="stage-amount">${wan(p.stage2)}</div>
          <ul class="stage-list">
            <li><span>平均每月需存</span><b>${yuan(p.stage2Monthly)}</b></li>
            <li><span>平均每季需存</span><b>${yuan(p.stage2Quarterly)}</b></li>
          </ul>
          <div class="stage-foot">總價 ${pct(C.PRESALE_STAGE2_PCT)}・依工程進度繳款</div>
        </div>
        <div class="stage-arrow" aria-hidden="true"><i data-lucide="chevron-right"></i></div>
        <div class="stage stage-final">
          <div class="stage-step">STAGE 3・約 ${p.months / 12} 年後</div>
          <div class="stage-title">交屋與入住</div>
          <div class="stage-amount">${wan(p.stage3Total)}</div>
          <ul class="stage-list">${stage3Lines.join('')}</ul>
          <div class="stage-foot">另有 ${pct(C.PRESALE_RETENTION_PCT)} 交屋保留款（${wan(p.retention)}）待驗屋、瑕疵修繕完成後才支付</div>
        </div>
      </div>`;
  }

  TCH.components.presaleStages = { render };
})(window.TCH);
