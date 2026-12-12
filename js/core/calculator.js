/**
 * 計算引擎（純函式，不碰 DOM）
 * 輸入 state → 輸出完整試算結果
 * 金額單位：萬元；月付金額單位：元
 */
(function (TCH) {
  const { BUYER_TYPES, RENO_TIERS, CONSTANTS: C } = TCH.config;

  const findOption = (list, value) => list.find((o) => o.value === value) || list[0];

  /** 裝潢與家電費用 */
  function calcRenovation(tierValue, ping) {
    const tier = findOption(RENO_TIERS, tierValue);
    const construction = tier.perPing * ping;
    return { tier, construction, appliance: tier.appliance, total: construction + tier.appliance };
  }

  /**
   * 房貸本息（本息平均攤還；寬限期內只繳利息）
   * @param {number} loanWan 貸款金額（萬）
   * @returns 月付金額（元）
   */
  function calcMortgage(loanWan, ratePct, termYears, graceYears) {
    const principal = loanWan * 10000;
    const r = ratePct / 100 / 12;
    const n = termYears * 12;
    const g = Math.max(0, Math.min(graceYears, termYears - 1)) * 12;

    if (principal <= 0) {
      return { graceMonths: 0, gracePayment: 0, regularPayment: 0, totalPaid: 0, totalInterest: 0 };
    }

    const amortize = (p, months) => (r === 0 ? p / months : (p * r) / (1 - Math.pow(1 + r, -months)));
    const regularPayment = amortize(principal, n - g);
    const gracePayment = g > 0 ? principal * r : regularPayment;
    const totalPaid = gracePayment * g + regularPayment * (n - g);

    return {
      graceMonths: g,
      gracePayment,
      regularPayment,
      totalPaid,
      totalInterest: totalPaid - principal,
    };
  }

  /** 中古屋：自備款在 簽約 / 用印 / 完稅 / 交屋 的分配 */
  function calcExistingSchedule(price, downPayment) {
    const step = price * C.EXISTING_PAYMENT_STEP_PCT;
    let remaining = downPayment;
    const take = () => {
      const v = Math.min(step, remaining);
      remaining -= v;
      return v;
    };
    const sign = take();
    const stamp = take();
    const tax = take();
    return { step, sign, stamp, tax, tail: remaining };
  }

  function healthOf(dti) {
    if (dti <= C.MAX_DTI) return 'safe';
    if (dti <= C.WARN_DTI) return 'warn';
    return 'danger';
  }

  function calculate(state) {
    const buyer = findOption(BUYER_TYPES, state.buyer);
    const price = state.price;
    const valuationRatio = state.valuationPct / 100;

    // 貸款：以「鑑價」× 法定成數 計算
    const valuation = price * valuationRatio;
    const loanAtFullValuation = price * buyer.ltv;
    const loan = valuation * buyer.ltv;
    const valuationGap = loanAtFullValuation - loan; // 鑑價不足導致少貸的金額
    const downPayment = price - loan;

    const reno = calcRenovation(state.renoTier, state.ping);
    const graceYears = buyer.allowGrace ? state.graceYears : 0;
    const mortgage = calcMortgage(loan, state.rate, state.termYears, graceYears);

    // 以「寬限期後」的本息月付做為負擔能力判斷基準（最壞情境）
    const peakPayment = mortgage.regularPayment;
    const recommendedIncome = peakPayment / C.MAX_DTI;
    const incomeYuan = state.income * 10000;
    const dti = incomeYuan > 0 ? peakPayment / incomeYuan : Infinity;

    let items;
    let presale = null;
    let schedule = null;

    if (state.type === 'presale') {
      const stage1 = price * C.PRESALE_STAGE1_PCT;
      const stage2 = price * C.PRESALE_STAGE2_PCT;
      const stage3Down = Math.max(0, downPayment - stage1 - stage2);
      const ltvGap = Math.max(0, stage3Down - valuationGap); // 法定成數不足 8 成的部分
      const tempCollection = C.PRESALE_TEMP_COLLECTION;
      const months = C.PRESALE_CONSTRUCTION_MONTHS;

      presale = {
        deposit: C.PRESALE_DEPOSIT,
        stage1,
        stage2,
        stage2Monthly: (stage2 * 10000) / months,
        stage2Quarterly: (stage2 * 10000) / (months / 3),
        months,
        stage3Down,
        ltvGap,
        retention: price * C.PRESALE_RETENTION_PCT,
        tempCollection,
        stage3Total: stage3Down + tempCollection + reno.total,
      };

      items = [
        { key: 'stage1', group: 'down', label: '訂簽開（小訂 + 簽約 + 開工）', amount: stage1, note: `總價 ${TCH.fmt.pct(C.PRESALE_STAGE1_PCT)}，立即拿出` },
        { key: 'stage2', group: 'down', label: '工程期款', amount: stage2, note: `總價 ${TCH.fmt.pct(C.PRESALE_STAGE2_PCT)}，約 ${months / 12} 年分期` },
        { key: 'stage3', group: 'down', label: '交屋自備款尾款', amount: stage3Down, note: '成數差額 + 鑑價差額' },
        { key: 'temp', group: 'fees', label: '建商代收暫收款', amount: tempCollection, note: '契稅、印花稅、半年管理費、瓦斯管線費' },
        { key: 'agent', group: 'fees', label: '買方仲介費', amount: 0, note: '預售屋代銷，買方免付' },
        { key: 'reno', group: 'reno', label: '裝潢與家電', amount: reno.total, note: reno.tier.label },
      ];
    } else {
      const agentFee = price * (state.agentPct / 100);
      schedule = calcExistingSchedule(price, downPayment);
      items = [
        { key: 'down', group: 'down', label: '頭期款（自備款）', amount: downPayment, note: '簽約、用印、完稅分期，約 45 天' },
        { key: 'agent', group: 'fees', label: '買方仲介服務費', amount: agentFee, note: `成交價 × ${state.agentPct.toFixed(1)}%` },
        { key: 'closing', group: 'fees', label: '交屋稅費與規費', amount: C.EXISTING_CLOSING_FEES, note: '契稅、印花稅、地政規費、代書費、履保費' },
        { key: 'reno', group: 'reno', label: '裝潢與家電', amount: reno.total, note: reno.tier.label },
      ];
    }

    const groups = { down: 0, fees: 0, reno: 0 };
    items.forEach((it) => { groups[it.group] += it.amount; });
    const total = groups.down + groups.fees + groups.reno;

    const reserve = (peakPayment * C.RESERVE_MONTHS) / 10000; // 萬
    const surplus = state.savings - total;

    return {
      buyer,
      price,
      valuation,
      loan,
      loanAtFullValuation,
      valuationGap,
      downPayment,
      actualLtv: price > 0 ? loan / price : 0,
      graceYears,
      mortgage,
      peakPayment,
      recommendedIncome,
      dti,
      health: healthOf(dti),
      reno,
      items,
      groups,
      total,
      presale,
      schedule,
      reserve,
      surplus,
      lifetimeCost: price + groups.fees + groups.reno + mortgage.totalInterest / 10000,
    };
  }

  TCH.calc = { calculate, calcMortgage, calcRenovation };
})(window.TCH);
