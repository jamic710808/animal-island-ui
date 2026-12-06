# Animal Island

Animal Island 是從開源 Animal Island UI 延伸的網站與 HTML 簡報設計系統。奶油紙色、深棕文字、草木青綠與柔圓外形構成基底。一個畫面先決定讀者要理解的重點，再選一個插畫、緞帶或波點情境。

## 視覺基礎

- 畫布用 `ai-canvas`，資訊面用 `ai-paper`，主視覺場景可用 `ai-mint` 或 `ai-yellow-paper`。
- 標題用 `ai-ink`，正文用 `ai-body`，青綠大面上的標題與連結可用 `ai-pine`。鍵盤焦點用 `ai-focus`。
- `ai-space-4` 用於相鄰控制，`ai-space-6` 用於卡片內距，`ai-space-12` 用於較大的區隔。
- 圓角卡片用 `ai-radius-card`，按鈕用 `ai-radius-pill`。按壓深度由主按鈕承擔，卡片維持平面，視覺層次由底色與留白建立。
- 英數使用本機嵌入的 Nunito 500／700／900，繁體中文使用 PingFang TC、Microsoft JhengHei、Noto Sans TC 或系統替代字型。
- 主按鈕用 `ai-duration` 和 `ai-ease` 提供按壓回饋，尊重使用者的減少動態效果偏好。

## 元件與圖像

操作使用原生 `button`，前往另一處時用 `a`。卡片的標題寫清楚內容，標籤應提供分類或情境。緞帶適合一個簡短分類。動植物插畫為情境配圖，若提供資訊，替代文字需描述主題，純裝飾可用空值。圖示若用於控制項，應保留可辨識的文字名稱。

## 來源與範圍

取樣自 fork `main@f252102`（v4.1.0）。主題基線採用 Less 原始碼，卡片紙色、主按鈕深度及暖黃等取自元件樣式。松綠文字、焦點色、繁體字型回退與網站／簡報比例是此套件的延伸設計。此處預覽 HTML 共用元件，完整的 React API、各元件尺寸及其餘素材見 [上游設計規格](https://github.com/jamic710808/animal-island-ui/tree/f252102aa3616097f7752bbd3a1ae7bff08f5b7d/docs/design-system)。
