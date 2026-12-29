# fotopicker

[查看 SafeCull 智慧選片進度](https://fotopicker.mrwillytw.workers.dev/) · [實測比較](https://fotopicker.mrwillytw.workers.dev/#compare) · [試錯紀錄](https://fotopicker.mrwillytw.workers.dev/#trials) · [選片規則](https://fotopicker.mrwillytw.workers.dev/#rules) · [後續規劃](https://fotopicker.mrwillytw.workers.dev/#plan)

給攝影師看的研究紀錄。先回答這次進步在哪裡、代價是什麼，以及哪些問題仍缺實測。資料截至日與網頁更新日分開列。站內沒有照片、編目或自動標記功能。

## 更新進度

網站內容在 [public/progress.json](public/progress.json)。更新 GitHub 的 main 分支後，正式站下次開啟會讀取最新內容。開著的頁面每分鐘檢查一次，有變更會提示重新載入，避免打斷正在讀的紀錄。若 GitHub 暫時無法連線，顯示上次部署的備份及日期。瀏覽器和上游快取可能造成短暫延遲。

- 每次試錯都在 trials 新增一筆，依日期由舊到新。沿用舊的 id，讓舊連結仍然有效。
- 更新 updated、asOf、headline、summary、changes、current、steps、editions。沒有改動的項目可保留。階段只表示工作順序。
- 新舊方法有同批可比的整場成績才新增 reviews。歷史資料不被覆蓋。未測到的欄位寫「待測」。
- 有規則變動就一起更新 rules，從試錯的 rule 連回這條規則。記錄失敗、沒有改善、結果相反與暫停使用的做法。
- 只放經過核對的匿名彙總。這是公開網站，資料不從電腦、相本或對話自動擷取。

### 一筆試錯的格式

```json
{
  "id": "t56",
  "date": "YYYY-MM-DD",
  "topic": "連拍",
  "kind": "方法",
  "title": "用一句話指出這次想解決的問題",
  "problem": "原來哪裡挑錯",
  "tried": "這次改了哪一個做法",
  "result": "同一批共幾組，救回幾組、改錯幾組、還漏幾組。沒有數字就直說",
  "next": "下一次怎麼確認",
  "source": "可核對的匿名資料版本",
  "rule": "看整段"
}
```

kind 可選改善、退步、取捨、發現、方法、規則。後兩項不代表分數有提升。早期測試中部分資料只留下合計。過去的換張判斷無法再逐筆稽核。舊檔修訂日不能當作每一輪測試的執行日。

### 有可比較成績時

在 reviews 追加一個物件。date 是日期，label 寫版本，scope 寫資料範圍、同批分母、固定複查量、回測或未見整場，verdict 用白話說這次是否變好和代價。rows 每列都是四個字串，依序填「項目、舊版、新版、變化」。一場一份。總覽結論在同一筆提交同步更新。

## 驗證與部署

執行 `node check.mjs` 及 `node --check public/app.js`，以靜態伺服器預覽 public 目錄。檢查總覽、實測判分、篩選、案例連結、窄螢幕和備份提示。

Cloudflare Workers 的 fotopicker 使用靜態檔案。進度、規則、試錯與規劃自動讀 GitHub main。網頁外觀和程式本身有變更時，重新部署 public 的四個檔案。wrangler.jsonc 將公開範圍限制在這個目錄。沒有存取其他儲存庫或私有資料的權杖。
