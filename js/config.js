/**
 * TrueCost Home — 設定檔（所有參數、選項、文案集中於此，方便日後擴充）
 * 金額單位：除特別註明外皆為「萬元」
 */
window.TCH = window.TCH || {};

TCH.config = {
  PROPERTY_TYPES: [
    { value: 'presale', label: '預售屋', sub: '分期付款・約 3 年後交屋', icon: 'building-2' },
    { value: 'existing', label: '一般成屋 / 中古屋', sub: '約 45 天內付清自備款', icon: 'house' },
  ],

  // 依 2026 央行第七波信用管制（限貸令）
  BUYER_TYPES: [
    { value: 'first', label: '首購族', sub: '名下無房', ltv: 0.8, allowGrace: true },
    { value: 'nonFirst', label: '非首購', sub: '名下有房・無房貸', ltv: 0.8, allowGrace: false },
    { value: 'second', label: '自然人第 2 戶', sub: '名下已有 1 戶房貸', ltv: 0.7, allowGrace: false },
    { value: 'third', label: '第 3 戶以上 / 豪宅線', sub: '高度信用管制', ltv: 0.3, allowGrace: false },
  ],

  GRACE_OPTIONS: [
    { value: 0, label: '無寬限期' },
    { value: 3, label: '3 年' },
    { value: 5, label: '5 年' },
  ],

  TERM_OPTIONS: [
    { value: 20, label: '20 年' },
    { value: 30, label: '30 年' },
    { value: 40, label: '40 年' },
  ],

  // 裝潢費 = 室內實坪 × perPing + appliance（家電）
  RENO_TIERS: [
    { value: 'none', label: '無裝潢 / 僅基礎家電', sub: '固定 20 萬', perPing: 0, appliance: 20 },
    { value: 'light', label: '預售 / 新成屋輕裝潢', sub: '5 萬/坪 + 家電 30 萬', perPing: 5, appliance: 30 },
    { value: 'basic', label: '中古屋基礎翻新', sub: '含水電管線重拉・11 萬/坪 + 家電 30 萬', perPing: 11, appliance: 30 },
    { value: 'custom', label: '客製化精裝修', sub: '15 萬/坪 + 家電 40 萬', perPing: 15, appliance: 40 },
  ],

  CONSTANTS: {
    EXISTING_CLOSING_FEES: 10,       // 中古屋交屋稅費與規費（萬）
    EXISTING_PAYMENT_STEP_PCT: 0.1,  // 簽約 / 用印 / 完稅 各 10%
    PRESALE_DEPOSIT: 10,             // 斡旋 / 小訂（萬）
    PRESALE_STAGE1_PCT: 0.12,        // 訂簽開
    PRESALE_STAGE2_PCT: 0.08,        // 工程期款
    PRESALE_CONSTRUCTION_MONTHS: 36, // 工程期
    PRESALE_TEMP_COLLECTION: 20,     // 建商代收暫收款（萬）
    PRESALE_RETENTION_PCT: 0.05,     // 交屋保留款
    MAX_DTI: 0.35,                   // 建議房貸負擔率上限
    WARN_DTI: 0.5,                   // 超過即為警戒
    RESERVE_MONTHS: 6,               // 建議緊急預備金（月房貸數）
  },

  // 滑桿範圍（同時用於網址參數驗證）
  RANGES: {
    price: { min: 500, max: 5000, step: 10 },
    ping: { min: 10, max: 60, step: 1 },
    valuationPct: { min: 80, max: 100, step: 1 },
    agentPct: { min: 0, max: 2, step: 0.1 },
    rate: { min: 1.5, max: 4, step: 0.05 },
    income: { min: 3, max: 50, step: 0.5 },
    savings: { min: 0, max: 3000, step: 10 },
  },

  DEFAULT_STATE: {
    type: 'existing',
    price: 1500,
    ping: 20,
    buyer: 'first',
    graceYears: 0,
    valuationPct: 100,
    agentPct: 2,
    renoTier: 'light',
    rate: 2.35,
    termYears: 30,
    income: 12,
    savings: 500,
  },

  // 「雙北首購族範例」一鍵重設
  DEMO_STATE: {
    type: 'existing',
    price: 1800,
    ping: 20,
    buyer: 'first',
    graceYears: 0,
    valuationPct: 95,
    agentPct: 2,
    renoTier: 'basic',
    rate: 2.35,
    termYears: 30,
    income: 16,
    savings: 750,
  },
};
