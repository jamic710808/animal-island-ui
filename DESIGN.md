# Animal Island 網站與 HTML 簡報設計規範

版本 1.0.0 · 2026-12-07

## 1. 開始使用

以 `design-kit/examples/website.json` 或 `design-kit/examples/slides.json` 為起點。複製 JSON、替換內容、執行對應的生成命令。Node.js 20 以上即可，生成時直接內嵌 CSS、Nunito 字型與用到的插畫，輸出的 HTML 可以雙擊開啟、離線播放或放到靜態主機。

```powershell
node design-kit/render.mjs website design-kit/examples/website.json dist/design-kit/website.html
node design-kit/render.mjs slides design-kit/examples/slides.json dist/design-kit/slides.html
```

| 內容                                 | 維護位置                                                                                                              |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| 人與 AI 共同遵守的規則               | [DESIGN.md](./DESIGN.md)                                                                                              |
| 色彩、字型、間距、圓角、陰影、互動值 | [tokens.json](./design-kit/project/tokens.json)                                                                       |
| 共用 HTML 元件樣式與預覽             | [共用 CSS](./design-kit/project/components/bundle.css) · [元件資料夾](./design-kit/project/components/)               |
| 媒體版型                             | [網站 CSS](./design-kit/website.css) · [簡報 CSS](./design-kit/slides.css)                                            |
| 內容轉換與簡報播放                   | [render.mjs](./design-kit/render.mjs) · [slides.js](./design-kit/slides.js)                                           |
| 插畫和字型                           | [素材索引](./design-kit/project/design-system.json) · [插畫來源](./design-kit/project/assets/Illustrations/README.md) |

## 2. 設計來源與實作界線

- **上游基線。** Fork `main@f252102`（v4.1.0）提供 43 個 React 元件。線上展示於 2026-12-07 顯示 v4.0.2，適合觀察組件語彙。實際值以 fork 的 Less、元件樣式及上游規格為準。[設計方案倉庫](https://github.com/jamic710808/animal-island-ui/tree/f252102aa3616097f7752bbd3a1ae7bff08f5b7d) · [線上組件庫](https://guokaigdg.github.io/animal-island-ui/)
- **上游規格有兩層。** `src/styles/themes/default.less` 是已發布 React 主題的變數映射，`docs/design-system/css-variables.md` 提供獨立 HTML 的短名範本。同名概念可有不同數值，例如主色按下狀態和小圓角。移植時查實際元件樣式，從 `tokens.json` 的來源欄位追溯。[上游設計規格](./docs/design-system/README.md)
- **延伸層。** 網站與簡報取用共用的色彩角色和 HTML 元件。深松綠文字、鍵盤焦點、繁中字型回退、響應式版型和播放行為為本套件的設計。React 專案需要日期選擇、圖表、對話框等完整行為時，沿用原組件及其 TypeScript API。[上游元件使用說明](./skills/animal-island-ui-style/SKILL.md)

## 3. 視覺語彙與權杖

採用奶油紙色、深棕字、草木色、圓角、波點與少量立體按壓回饋。一個畫面先確立閱讀層級，再選擇一種主裝飾。資訊面用同色系淺底，插畫和正文並排時保留清楚分界。

| 用途       | 權杖與用法                                                                                                                                       |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| 背景       | `--ai-canvas` 作畫布。卡片依內容選 `--ai-paper`、`--ai-mint`、`--ai-yellow-paper` 或 `--ai-sand`。                                               |
| 文字       | 標題用 `--ai-ink`，正文用 `--ai-body`，綠色文字與連結用 `--ai-pine`。上游低對比次色適合裝飾性用途。                                              |
| 訊號       | 品牌青綠、成功、警告與錯誤色搭配文字，資訊不得只靠顏色表達。                                                                                     |
| 字型       | 英數使用 Nunito 500／700／900。繁中依序回退 PingFang TC、Microsoft JhengHei、Noto Sans TC 及系統字型。字級從正文 16px 起，網站標題可隨寬度變化。 |
| 幾何       | 卡片 20px，主要容器 24px，膠囊按鈕 50px。常用間距為 4、8、12、16、24px，大區塊可用 32、48、72px。                                                |
| 立體與焦點 | 主按鈕使用上游 5px 底邊，次要操作用柔影。焦點環採 `--ai-focus`，控制項邊界採 `--ai-control-border`。                                             |
| 動態       | 互動回饋用 `--ai-duration` 0.25s 及 `--ai-ease`，尊重 `prefers-reduced-motion`。                                                                 |

## 4. 元件契約

| 元件                 | 用法                                                                                      |
| -------------------- | ----------------------------------------------------------------------------------------- |
| `ai-button`          | 操作用原生 `button`，導覽用具有有效 `href` 的 `a`。主要操作加上 `ai-button--main`。       |
| `ai-card`、`ai-grid` | 呈現平行資訊。每張卡片有主題，底色用 `data-tone` 的 `paper`、`mint`、`yellow` 或 `sand`。 |
| `ai-ribbon`          | 顯示分類或短標籤，搭配畫面的語意標題。                                                    |
| `ai-figure`          | 將插畫放在獨立畫框中。具資訊的圖提供替代文字，純裝飾使用空 `alt`。                        |
| 網站 FAQ             | 原生 `details` 與 `summary`，鍵盤與離線瀏覽直接可用。                                     |
| 簡報指標             | 用可讀的名稱與帶單位的值，透過 `dl` 關聯兩者，必要時加註口徑。                            |

## 5. 網站配方

必填 `title`、`brand`、`hero.title`。首頁依序包含導覽、主視覺、特色卡、FAQ、收尾行動與頁尾。後三個內容區塊分別為 `features`、`faq`、`closing`，可將整個區塊從 JSON 省略。提供該區塊時須填 `title`，`features.items` 使用 `title`、`text`、`label`、`tone`，`faq.items` 使用 `question` 和 `answer`。卡片必填 `title`，其餘欄位可省略。

- `hero.label`、`hero.text`、`hero.image`、`hero.action` 依內容選填。圖片以 `asset` 指定素材索引的檔名，或用 `file` 指向 JSON 同一資料夾內的自備圖片，例如 `{"file":"images/lake.webp","alt":"清晨的湖畔"}`。兩種方式都須提供 `alt`。自備圖片支援 AVIF、GIF、JPEG、PNG、SVG、WebP。
- `action` 使用 `label` 與 `href`，目標可為輸出內容中存在的 `#features`、`#faq`、`#closing`、`#top`、`#main` 或 HTTP(S) 網址。
- 桌面用分欄，窄螢幕先顯示主要閱讀內容並將圖片移到文字下方。320px 寬應可操作且無水平溢位。
- `lang` 預設 `zh-Hant`。可改為 `en`，網站及簡報的內建導覽文字會跟著切換。

## 6. HTML 簡報配方

填寫 `title` 和 `slides`。每頁包含 `type`、`title`，並可加 `label`、`text`、`note` 或字串陣列 `steps`。每頁集中處理一項主張。桌面以 16:9 為目標，手機轉為直向閱讀。投影或列印前逐頁檢查，長內容宜拆頁。

| `type`    | 建議結構                                                                    |
| --------- | --------------------------------------------------------------------------- |
| `cover`   | 主標、一句說明、可選插畫 `image`。                                          |
| `cards`   | 通常 2–3 張平行卡片。透過 `items` 傳入卡片欄位。                            |
| `metrics` | `items` 為 `label`／`value` 與選用 `tone`，可用 `note` 寫期間、口徑或來源。 |
| `split`   | 左側說明或有序 `steps`，右側放可選插畫 `image`。                            |
| `closing` | 一句帶得走的結論、行動或討論題。                                            |

播放可使用左右方向鍵、Page Up／Page Down、Home／End 或畫面按鈕。網址 `#3` 可直達第 3 頁。瀏覽器停用 JavaScript 時可向下讀取全部投影片。使用瀏覽器列印可將全部投影片依序輸出，每張使用 16:9 頁面。此格式交付可播放 HTML，PowerPoint 編輯原生物件需另製作。

## 7. 可直接交給 AI 的生成指令

> 讀取此專案的 DESIGN.md 和 design-kit 中與輸出方向相符的範例 JSON。依我提供的題材及讀者建立新的 JSON，沿用現有的元件、設計權杖和畫面版型。使用繁體中文。保留原始數字、單位與來源，有缺口時清楚標示。執行 render.mjs 生成單檔 HTML，檢查桌面與 320px 螢幕，使用鍵盤完成主要互動，最後回報 JSON 與 HTML 路徑。若選擇簡報，逐頁檢查標題、投影可讀性、切頁與列印。

## 8. 驗收與版本維護

- 先在離線的 `file://` 情境開啟產出，確認樣式及圖像完整。使用 Tab 檢查焦點，操作主要連結、FAQ 或投影片導覽。
- 正文與背景至少 4.5:1，大字、焦點及必要的非文字辨識線索至少 3:1。含資料時檢查數字、單位、期間與來源。
- 更新品牌角色先改 `tokens.json`。變更共用元件要重生成網站與簡報。確認新的插畫來源、授權和 `alt`，並在素材索引中登記。
- 接新版上游時才更新 `meta.ref`。先比對前後 Less、元件樣式和素材，再調整語意權杖映射。鎖定版本有利於重現既有作品。
- 交付可攜式套件可複製 `design-kit/` 與本規範。生成器和預覽讀同一份權杖，輸出包含所用字型和插畫的授權文字。

## 9. Codex Skill 安裝與跨專案使用

在新電腦準備 Git、Codex 和 Node.js 20 以上。將此 fork 拉到本機，在倉庫根目錄安裝。安裝器會一同複製此規範、生成器、範例、字型、插畫與授權檔。

```sh
git clone https://github.com/jamic710808/animal-island-ui.git
cd animal-island-ui
node design-kit/install-skill.mjs
```

預設安裝到 `$CODEX_HOME/skills/animal-island-html`。未設定 `CODEX_HOME` 時使用 `~/.codex/skills/animal-island-html`。Windows 上對應使用者目錄內的 `.codex\skills\animal-island-html`。可在安裝命令最後傳入自訂的 **skills 父資料夾**，例如 `node design-kit/install-skill.mjs "D:/Codex/skills"`。相同版本可重跑。若目的地已有內容不同的同名 Skill，安裝器會保留既有版本，可先改用另一個資料夾安裝並比對。

在 Codex 開啟任意專案，於新工作階段輸入下列任一句。若目前視窗尚未顯示新安裝的 Skill，重新開啟 Codex 再呼叫。

> 使用 $animal-island-html。主題是「社區二手書交換日」，輸出 HTML 網站。

> 使用 $animal-island-html。主題是「社區二手書交換日」，輸出 HTML 簡報。

預設在目前專案的 `animal-island-output/<主題slug>/` 產生 HTML 與內容 JSON。網站入口是 `index.html`，簡報入口是 `slides.html`。安裝一次即可在各專案使用。生成器直接執行 Node.js，使用這套 Skill 無須安裝倉庫的 npm 相依套件。
