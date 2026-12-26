# lazy to do

解任務拿積分的可愛貓咪待辦清單。完成任務獲得積分與等量 EXP，用積分解鎖貓咪主題或兌換自己設定的小獎勵。

純靜態前端（無登入、無後端、無資料庫），所有資料只存在瀏覽器的 `localStorage`。介面全繁體中文，手機優先，可安裝到主畫面、可離線使用。

## 技術棧

- Vite + React 19 + TypeScript + Tailwind CSS
- PWA：manifest、service worker、離線快取
- 測試：Vitest + Testing Library

## 本機啟動

```bash
npm install
npm run dev
```

開發伺服器預設在 `http://localhost:5173`。

## 建置與預覽

```bash
npm run build     # 輸出到 dist/
npm run preview   # 本地預覽建置結果
```

`base` 使用相對路徑，因此可以部署在 GitHub Pages 子路徑（如 `https://<帳號>.github.io/star-cat-todo/`）。

## 測試

```bash
npm test          # Vitest 單元＋元件測試
npm run lint      # oxlint
npm run build     # 型別檢查＋建置
```

## 安裝到手機主畫面

**Android（Chrome／Edge／Safari）**：開啟網址 → 右上選單 →「安裝應用程式」或「加到主畫面」。

**iPhone（Safari）**：開啟網址 → 分享按鈕 →「加入主畫面」。

安裝後從主畫面圖示開啟，會以全螢幕 App 模式執行。

## 離線使用

第一次載入後，service worker 會快取所有資源（含貓咪圖片），之後開機飛行模式或無網路也能正常使用與新增任務。資料存在裝置本身的 `localStorage`，換裝置不會自動同步——請用「成就 → 匯出 JSON 備份」搬移資料。

## 六隻貓咪與主題

| 貓咪 | 稱號 | 解鎖 | 主色 |
| --- | --- | --- | --- |
| 星光黑貓（預設） | 魔法師 | 0⭐ | `#9E87DB` |
| 冒險橘貓 | 冒險家 | 300⭐ | `#F79B5C` |
| 糰子三花貓 | 小園丁 | 300⭐ | `#78C29B` |
| 麻糬布偶貓 | 小管家 | 300⭐ | `#F49AB8` |
| 燕尾賓士貓 | 侍者 | 300⭐ | `#4E4A5C` |
| 雪板白貓 | 滑雪客 | 300⭐ | `#E24B45` |

角色圖集中在 `src/themes.ts` 的 `idleImg`／`doneImg` 設定，圖片放在 `public/cats/`，之後要替換圖片直接改該處即可。

## 遊戲規則

- 等級從 Lv.1 起跳；離開 Lv.N 需要 `N × 100` EXP。
- 完成任務獲得的 EXP 等於該任務積分；取消完成會扣回該次實際獲得的積分與 EXP。
- 同一天多次完成，連續天數只算一次；昨天有完成則 +1，中斷則從 1 重算；跨日中斷時顯示歸零。
- 每日任務在隔天、每週任務在下一週自動回到未完成；重置不會扣回已獲得的積分。
- 生活、學習、採買、運動、旅遊、拍照、其他為鎖定分類，不能刪除；刪除自訂分類時，該分類任務移到「其他」。
- 完成的任務留在原分類清單底部，並集中出現在「已完成」。已完成分頁可清理一次性任務；刪除不會扣回已獲得的積分。

## 資料與備份

- 儲存鍵：`star-cat-todo:v1`
- 備份格式：`{ app: "lazy-to-do", version: 1, exportedAt, data }`。舊的 `star-cat-todo` 備份仍可匯入。
- 匯入前會檢查格式，格式錯誤不覆蓋現有資料；覆蓋前要確認。重設資料需連續確認兩次。

## 部署

push 到 `main` 會觸發 GitHub Actions（`.github/workflows/deploy.yml`）：安裝 → 測試 → lint → 建置 → 部署到 GitHub Pages。

正式網址格式：

```
https://evancho.github.io/star-cat-todo/
```