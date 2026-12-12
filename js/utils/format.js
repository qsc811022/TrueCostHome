/**
 * 數字格式化工具：萬 / 元 / 百分比
 */
(function (TCH) {
  const cache = {};
  function nf(digits) {
    if (!cache[digits]) {
      cache[digits] = new Intl.NumberFormat('zh-TW', {
        minimumFractionDigits: 0,
        maximumFractionDigits: digits,
      });
    }
    return cache[digits];
  }

  function round(n, digits) {
    const f = Math.pow(10, digits);
    const v = Math.round(n * f) / f;
    return Object.is(v, -0) ? 0 : v;
  }

  /** 1500 → "1,500"（萬，不含單位） */
  function wanNum(n, digits = 1) {
    return nf(digits).format(round(n, digits));
  }

  /** 1500 → "1,500 萬" */
  function wan(n, digits = 1) {
    return `${wanNum(n, digits)} 萬`;
  }

  /** 35000 → "35,000 元" */
  function yuan(n) {
    return `${nf(0).format(round(n, 0))} 元`;
  }

  /** 0.35 → "35%" */
  function pct(ratio, digits = 0) {
    return `${nf(digits).format(round(ratio * 100, digits))}%`;
  }

  /** 大字數值 + 小字單位（用於 KPI 卡片） */
  function moneyHTML(value, unit) {
    return `<span class="num">${value}</span><span class="unit">${unit}</span>`;
  }

  TCH.fmt = { wan, wanNum, yuan, pct, moneyHTML };
})(window.TCH);
