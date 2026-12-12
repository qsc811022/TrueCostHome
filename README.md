# TrueCost Home｜買房全週期現金流與總成本模擬器

2026 台灣房市版的買房現金需求試算工具。它會算出從斡旋、簽約、銀行鑑價、完稅過戶到裝潢入住，**交屋入住前總共要準備多少現金**，不只是頭期款。

純 HTML / CSS / JavaScript，沒有建置步驟，可以直接部署到 GitHub Pages。

## 功能

- 預售屋 / 中古屋兩種付款模型（預售屋拆成三階段現金流）
- 央行第七波限貸令的買方身份成數（80% / 80% / 70% / 30%）與寬限期限制
- 銀行鑑價落差模擬：鑑價低於成交價時，要多準備多少現金
- 仲介費、稅費規費、建商暫收款、裝潢家電等級試算
- 房貸月付（含寬限期）、建議家庭月收入、負擔率健康燈號
- 依可動用資金檢查資金缺口與緊急預備金
- 買房全週期總成本（含房貸總利息）
- 台灣買房流程時間軸，每個步驟都有可展開的防踩雷提醒
- 試算條件會寫進網址，複製連結就能分享

## 專案結構

```
index.html                 頁面骨架
css/style.css              樣式（設計變數放在 :root）
js/config.js               所有參數、選項、預設值（要改規則從這裡改）
js/utils/format.js         萬 / 元 / % 格式化
js/core/calculator.js      計算引擎（純函式，不碰 DOM）
js/data/timelines.js       買房流程與防踩雷提醒內容
js/components/*.js         各個 UI 區塊
js/main.js                 state 管理、網址同步、渲染流程
```

常見的擴充方式：

- **調整限貸成數或費用假設**：修改 `js/config.js` 的 `BUYER_TYPES`、`CONSTANTS`。
- **新增裝潢等級**：在 `RENO_TIERS` 加一筆，畫面會自動產生選項。
- **修改流程或提醒文案**：編輯 `js/data/timelines.js`。
- **新增結果區塊**：在 `js/components/` 新增元件，在 `index.html` 加容器與 `<script>`，然後在 `main.js` 的 `render()` 呼叫它。

## 本機預覽

直接用瀏覽器開啟 `index.html` 就能用（腳本是一般的 `<script>`，不是 ES module，所以不需要本機伺服器）。

## 部署到 GitHub Pages

```bash
git init
git add .
git commit -m "TrueCost Home"
git branch -M main
git remote add origin https://github.com/<你的帳號>/<repo 名稱>.git
git push -u origin main
```

接著在 GitHub repo 進入 **Settings → Pages**，Source 選 **Deploy from a branch**，Branch 選 `main`、資料夾選 `/ (root)`，按 Save。約 1 分鐘後網站會出現在 `https://<你的帳號>.github.io/<repo 名稱>/`。

## 免責聲明

本工具為估算性質。實際貸款成數、利率與稅費，以銀行核貸、代書及主管機關公告為準。
