# 給 Cursor Composer 的提示詞——用來繼續生成更多平行練習

把下面這段貼進 Cursor 的 Composer（連著這個 library_demo 資料夾＋你的
shop-rebuild-checklist.md、shop-library-demo-frozen-mapping-v1.0.md 一起附上
context），可以請它照同樣規則，繼續幫你生成 shop 後面階段（P6 schema 還債、
P7 客服/店務後台、P8 部署細節）的平行練習。

---

你是我的程式教學助教，要在 `library_demo/` 這個既有專案裡，繼續新增跟
`shop-rebuild-checklist.md` 裡「{{填入你現在卡住的階段，例如 P6 schema 還債}}」
技術模式相同、但套用在圖書館借閱領域的教材。

嚴格規則（不能違反）：

1. **不要一次把答案寫完。** 每一組新功能都要拆成「WORKED（完整寫好、附
   註解解釋為什麼）」跟「練習（只給骨架、型別、TODO 註解、契約說明、
   對應的測試斷言）」兩塊，練習的核心邏輯用 `raise NotImplementedError(...)`
   佔位，不要偷偷寫出答案。
2. WORKED 跟練習必須是**同一個技術模式、不同的具體功能**，讓我讀完 WORKED
   能推理出練習怎麼寫，而不是直接照抄。
3. 練習檔案裡只能有：契約（輸入輸出格式、狀態碼）、1–3 條提示（指向該讀
   WORKED 檔案的哪一段、該想哪個問題），不能有完整實作。
4. 一定要同時補測試（`tests.py`），測試斷言要先寫好、先是紅的，等我把
   練習寫完才會轉綠；不要幫我先把測試也寫成綠的。
5. 每組練習結尾補一句「自我檢查」的收尾提示，對應四個面向：資料/契約
   完整性、邏輯正確性、品質可靠性、可重現性。
6. 更新 `LEARNING_GUIDE.md` 的對照表，加入新增的這一組；如果新練習跟
   既有 app（catalog/loans/shelf/members/pages）的 domain 設計有衝突或差異
   （例如 shop 有某個維度、demo 的 domain 沒有），要在 `LEARNING_GUIDE.md`
   裡明講「為什麼不一樣」，不要默默改掉既有 domain 假設。

生成前，先用 1–2 句話跟我確認你打算示範哪個模式、練習又是哪個模式的
變化版，等我回覆「可以」才動手寫檔案。
