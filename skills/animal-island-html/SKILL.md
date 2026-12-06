---
name: animal-island-html
description: 使用 Animal Island 設計系統，把使用者提供的主題或素材生成可離線的單檔 HTML 網站或瀏覽器簡報。適用於指定 Animal Island／動物島風格、要求套用這套 DESIGN.md，或明確呼叫 $animal-island-html 的任務。
---

# Animal Island HTML

收到主題及輸出類型後，直接完成內容、生成檔案及必要驗證。「網站、網頁、落地頁」對應 `website`；「簡報、投影片、slide deck」對應 `slides`。預設繁體中文。簡報頁數由內容決定，只有主題時通常用一張封面、二到三張內容頁，以及一張收尾。

1. 讀取本 Skill 的 [DESIGN.md](references/DESIGN.md)，以及對應的 [網站 JSON](assets/design-kit/examples/website.json) 或 [簡報 JSON](assets/design-kit/examples/slides.json)。相對路徑以這份 SKILL.md 所在目錄為準。設計規範裡的命令以原始倉庫為例，跨專案請使用下方的呼叫方式。
2. 依題材撰寫新的內容 JSON。沿用現有版型、權杖、元件與插畫。日期、地點、金額、指標及引用使用已提供或查證的資料。範例數字需清楚標記。插畫可用素材庫中的 `asset`，自備圖片用相對於內容 JSON 的 `file`，並依設計規範填寫替代文字。
3. 在目前專案寫入 JSON 與 HTML，依使用者指定的輸出路徑。預設以 `animal-island-output/<主題slug>/` 存放，網站輸出為 `website.json` 和 `index.html`，簡報為 `slides.json` 和 `slides.html`。已有同名作品時選用新目錄，保留現有內容。
4. 用 Node.js 20 以上直接呼叫已安裝 Skill 內的 `assets/design-kit/render.mjs`，依序傳入類型、JSON 路徑和 HTML 路徑。標準範本在這個步驟內完成字型、CSS、圖像與必要 JavaScript 的內嵌。

```text
node "<Skill 的絕對路徑>/assets/design-kit/render.mjs" <website|slides> "<內容.json>" "<輸出.html>"
```

以生成器實際寫出的 HTML 作為正式交付，並確認 HTML 與 JSON 均可讀取。有瀏覽器測試工具時，以 `file://` 開啟，檢查桌面及窄螢幕上的關鍵內容，測試網站的主要導覽與 FAQ，或簡報的鍵盤切換及頁數。回覆時附上 HTML、內容 JSON 和實際完成的驗證。若執行受阻，說明卡在哪個步驟。

簡報交付為可在瀏覽器播放的 HTML。使用者若另外指定 PPTX，該格式需獨立製作。
