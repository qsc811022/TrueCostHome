/**
 * 台灣買房流程與避坑指南（內容資料）
 * chips(r, s)：依試算結果動態產生的金額標籤，tone = navy | amber | emerald | slate
 */
(function (TCH) {
  const { wan, yuan, pct } = TCH.fmt;

  TCH.timelines = {
    existing: [
      {
        icon: 'search',
        title: '賞屋與出價',
        tag: '斡旋單 / 要約書',
        period: '第 0 天',
        desc: '透過仲介看屋、比對實價登錄後出價。可選擇付斡旋金或簽要約書表達購買意願。',
        chips: () => [{ label: '斡旋金常見 10–30 萬', tone: 'slate' }],
        tips: [
          '<b>斡旋金 vs. 要約書：</b>斡旋金一旦屋主簽回即「自動轉為定金」，買方反悔將被沒收；要約書（內政部版本）不必先付錢、法律效力相同，可主動要求使用。',
          '出價前先查「內政部不動產交易實價查詢服務網」，比對同社區、同屋齡近 1 年成交單價，留意特殊交易（親友、含裝潢、瑕疵屋）。',
          '出價前就請 2–3 家銀行做「預估鑑價」，先掌握可貸金額，避免簽約後才發現貸不足。',
        ],
      },
      {
        icon: 'file-pen-line',
        title: '簽約與履約保證',
        tag: '約總價 10%',
        period: '第 1–3 天',
        desc: '簽訂買賣契約，簽約款存入履約保證專戶，由代書啟動過戶流程。',
        chips: (r) => [
          { label: `簽約款 ${wan(r.schedule.sign)}`, tone: 'navy' },
          { label: '仲介費通常簽約、交屋各付一半', tone: 'slate' },
        ],
        tips: [
          '價金務必存入<b>履約保證專戶</b>，不要直接匯給屋主或仲介（履保費約萬分之 6，買賣雙方各半）。',
          '仔細閱讀「不動產說明書」：漏水、海砂屋、輻射屋、凶宅、違建、增建，都應有書面記載。',
          '契約加註「<b>貸款成數不足條款</b>」：若銀行核貸未達約定成數，買方可無條件解約或由賣方降價，是首購族最重要的保護傘。',
        ],
      },
      {
        icon: 'stamp',
        title: '用印、銀行鑑價與對保',
        tag: '約總價 10%',
        period: '第 7–14 天',
        desc: '買賣雙方交付印鑑證明等文件，銀行同步鑑價、審核並與買方對保。',
        chips: (r) => {
          const chips = [{ label: `用印款 ${wan(r.schedule.stamp)}`, tone: 'navy' }];
          if (r.valuationGap > 0) chips.push({ label: `鑑價不足少貸 ${wan(r.valuationGap)}`, tone: 'amber' });
          return chips;
        },
        tips: [
          '<b>鑑價不足怎麼辦：</b>①多找 2–3 家銀行比較（含壽險公司房貸）②提供同社區實價登錄申覆 ③依契約「貸款成數不足條款」與賣方協商降價。',
          '切勿用信用貸款補頭期款：銀行會檢視負債比（DBR 22 倍上限），可能導致房貸被砍成數或拒貸。',
          '對保時逐項確認：利率（固定/機動）、寬限期、綁約期、提前清償違約金、設定金額與帳管費。',
        ],
      },
      {
        icon: 'landmark',
        title: '完稅與過戶',
        tag: '約總價 10%',
        period: '第 15–30 天',
        desc: '繳納契稅、印花稅（土地增值稅一般由賣方負擔），代書送件辦理產權移轉登記。',
        chips: (r) => {
          const loanPart = r.schedule.step - r.schedule.tax;
          const chips = [{ label: `自備完稅款 ${wan(r.schedule.tax)}`, tone: 'navy' }];
          if (loanPart > 0.05) chips.push({ label: `可協調以貸款支付 ${wan(loanPart)}`, tone: 'emerald' });
          chips.push({ label: '稅費規費約 10 萬', tone: 'amber' });
          return chips;
        },
        tips: [
          '契稅 = 房屋「評定現值」× 6%（不是成交價）；印花稅 = 契價 × 0.1%；代書費約 1.5–2 萬。',
          '貸款 8 成時，完稅款常可與代書、銀行協調由貸款撥款支付；但請預留短期週轉金，以免撥款時點落差。',
          '房地合一稅 2.0：未來若持有 2 年內出售稅率 45%、2–5 年 35%，買之前就要想好持有年限。',
        ],
      },
      {
        icon: 'key-round',
        title: '驗屋交屋與分算稅費',
        tag: '尾款由貸款撥付',
        period: '第 30–45 天',
        desc: '銀行撥款至履保專戶，現場驗屋點交，並依交屋日分算房屋稅、地價稅、管理費與水電瓦斯。',
        chips: (r) => {
          const chips = [{ label: `銀行撥款 ${wan(r.loan)}`, tone: 'emerald' }];
          if (r.schedule.tail > 0.05) chips.push({ label: `自備尾款 ${wan(r.schedule.tail)}`, tone: 'navy' });
          return chips;
        },
        tips: [
          '交屋前一定要親自驗屋：試水、測漏、檢查壁癌、電路、門窗五金，有問題當場記錄並約定修繕或扣款。',
          '確認點交清單：冷氣、廚具、燈具等「附贈物」要寫進契約，避免交屋時被拆走。',
          '房屋稅、地價稅、管理費依交屋日「分算」，由代書出具找補明細，確認無誤後才通知履保撥款給賣方。',
        ],
      },
      {
        icon: 'paint-roller',
        title: '進場裝潢',
        tag: '交屋後',
        period: '交屋後 1–3 個月',
        desc: '向管委會申請裝修、繳交裝潢保證金，依預算等級進場施工並添購家電。',
        chips: (r) => [{ label: `裝潢家電 ${wan(r.reno.total)}`, tone: 'emerald' }],
        tips: [
          '屋齡 30 年以上建議優先預算「水電管線重拉」，這是看不見但最關鍵的安全支出。',
          '裝潢款分期支付（例：訂金 30% / 進場 / 完工驗收保留 10–20%），不要一次付清。',
          '確認社區管理規約：施工時段、電梯保護、裝潢保證金與廢料清運規定。',
        ],
      },
    ],

    presale: [
      {
        icon: 'ticket',
        title: '紅單 / 小訂與 5 天契約審閱期',
        tag: '小訂',
        period: '第 0 天',
        desc: '在接待中心選戶下訂，依法享有至少 5 天的契約審閱期，可把合約帶回家詳讀。',
        chips: (r) => [{ label: `小訂 ${wan(r.presale.deposit)}`, tone: 'navy' }],
        tips: [
          '依修正後《平均地權條例》，預售屋<b>紅單禁止轉售</b>，建商收受定金必須簽訂書面契約，且不得約定不利於買方的條款。',
          '<b>5 天契約審閱期</b>是你的法定權利，建商不得以「先付訂金才給看契約」為條件。',
          '預售屋須在銷售前備查並即時申報實價登錄，下訂前先查同區、同建商近期成交行情。',
        ],
      },
      {
        icon: 'file-pen-line',
        title: '正式簽約與開工款',
        tag: '訂簽開合計約 12%',
        period: '第 1–30 天',
        desc: '簽訂預售屋買賣契約，繳交簽約金與開工款（與小訂合稱「訂簽開」）。',
        chips: (r) => [{ label: `簽約金 + 開工款 ${wan(r.presale.stage1 - r.presale.deposit)}`, tone: 'navy' }],
        tips: [
          '確認<b>履約保證方式</b>：價金返還、價金信託、同業連帶擔保或公會連帶保證，前兩者對買方保障較高。',
          '看懂坪數：主建物、附屬建物、共有部分（公設比）與車位是否另計；雙北新案公設比常見 33%–36%。',
          '面積誤差規定：不足部分賣方須全部找補，超過部分買方最多找補 2%；誤差超過 3% 買方可解約。',
        ],
      },
      {
        icon: 'hard-hat',
        title: '工程期款與客變',
        tag: '約 8%',
        period: '第 1–36 個月',
        desc: '依工程進度（如：地下室完成、結構體每 N 層）分期繳款，期間可申請客戶變更。',
        chips: (r) => [
          { label: `工程款 ${wan(r.presale.stage2)}`, tone: 'navy' },
          { label: `每月需存 ${yuan(r.presale.stage2Monthly)}`, tone: 'amber' },
        ],
        tips: [
          '工程款是「依進度」而非按月收取，可能某一季連續繳好幾期，建議提前存在專用帳戶。',
          '客變通常在結構體施工期間截止，把隔間、插座、衛浴調整提早做，可省下交屋後拆除重做的浪費。',
          '這 3 年請同步準備交屋時的尾款、暫收款與裝潢費——最常見的資金缺口就發生在交屋那一刻。',
        ],
      },
      {
        icon: 'building-2',
        title: '取得使照與銀行對保',
        tag: '鑑價決定可貸金額',
        period: '約第 36 個月',
        desc: '建案取得使用執照後，銀行依「當下鑑價」核貸，買方完成對保。',
        chips: (r) => {
          const chips = [{ label: `預估核貸 ${wan(r.loan)}（${pct(r.actualLtv)}）`, tone: 'emerald' }];
          if (r.valuationGap > 0) chips.push({ label: `鑑價差額 ${wan(r.valuationGap)}`, tone: 'amber' });
          return chips;
        },
        tips: [
          '預售屋簽約時的價格是 3 年前的行情，交屋時<b>鑑價低於成交價 5%–10% 很常見</b>，差額全部要自己補。',
          '建商配合的「整批分戶貸款」不一定最優惠，可自行比較其他銀行的利率與成數。',
          '若符合首購資格，可評估政策性優惠房貸（如新青安）；實際適用期限與條件請以財政部最新公告為準。',
        ],
      },
      {
        icon: 'clipboard-check',
        title: '驗屋與暫收款結算',
        tag: '保留 5% 交屋款',
        period: '交屋前',
        desc: '會同建商驗屋並記錄瑕疵，繳交自備尾款與建商代收的暫收款。',
        chips: (r) => {
          const chips = [{ label: `交屋保留款 ${wan(r.presale.retention)}`, tone: 'emerald' }];
          if (r.presale.stage3Down > 0.05) chips.push({ label: `自備尾款 ${wan(r.presale.stage3Down)}`, tone: 'navy' });
          chips.push({ label: `暫收款 ${wan(r.presale.tempCollection)}`, tone: 'amber' });
          return chips;
        },
        tips: [
          '依預售屋定型化契約，買方可保留<b>房地總價 5% 作為交屋保留款</b>，待瑕疵修繕完成後才支付，這是你最重要的籌碼。',
          '可委託專業驗屋公司（約 1–2 萬），檢查空心磚、牆面垂直度、排水坡度與管線。',
          '暫收款要求建商逐項列明細（契稅、印花稅、代書費、規費、預收管理費、瓦斯外管費），多退少補。',
        ],
      },
      {
        icon: 'paint-roller',
        title: '交屋裝潢',
        tag: '交屋後',
        period: '交屋後 1–3 個月',
        desc: '取得鑰匙後進場輕裝潢、添購家電，準備入住。',
        chips: (r) => [{ label: `裝潢家電 ${wan(r.reno.total)}`, tone: 'emerald' }],
        tips: [
          '新成屋管委會多半尚未成立，裝修需向建商或物業管理公司申請並繳保證金。',
          '依法新屋保固：結構部分 15 年、固定建材及設備 1 年，裝潢前先拍照留存原始狀況。',
          '新屋輕裝潢重點：系統櫃、燈具、窗簾、冷氣；先住一段時間再補家具，可避免衝動超支。',
        ],
      },
    ],
  };
})(window.TCH);
