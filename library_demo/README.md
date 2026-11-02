# Library Demo — shop 專案的平行教學 demo

這不是 shop 專案本身，是**跟 shop 同一套技術模式、換一個領域（圖書館借閱）**的教學 demo。

目的：你在 shop repo 卡住某個模式時（自訂 manager、白名單 serializer、
session 購物車、Auth、快照、409 vs 400……），先來這裡看**同一個模式的
小規模示範**，看懂了再回 shop 自己動手，而不是直接抄 shop 或叫 AI 幫你寫。

## 對應關係（v2，對照 `shop-library-demo-frozen-mapping-v1.0.md`）

| shop | 這個 demo | 備註 |
| --- | --- | --- |
| Product | Book | |
| ProductVariant（可賣單位＋數量） | BookCopy（可借閱副本，一個副本=一份實體書，無數量概念） | |
| Category | Genre | |
| Cart（session，variant_id+quantity） | Shelf（session，只存 copy_id 清單，無數量） | Shelf 沒有 PATCH，只有 POST 加入／DELETE 移除 |
| Order + OrderItem（含快照） | Loan（含快照，一筆 Loan＝一個副本＝合併 Order+OrderItem） | |
| accounts（自訂 User／Profile） | members（MemberProfile + Django 內建 User） | |
| 首頁／商品頁 templates | pages／catalog templates | |
| Checkout | Checkout（借出） | |

## App 結構

- `catalog/` — Book／Genre／BookCopy，書籍瀏覽與搜尋（對應 shop products）
- `shelf/` — session 書架（對應 shop carts），無數量、只有加入／移除
- `loans/` — 借閱與快照（對應 shop orders），含併發安全的 `borrow_copy()`
- `members/` — 會員註冊／登入／個人檔案（對應 shop accounts）
- `pages/` — 首頁
- `config/` — settings／urls／api_urls，整合以上所有 app
- `frontend/` — React（Vite）前端，對應 shop 的 React client
- `templates/` — Django 伺服端模板（登入／註冊／借閱表單等非 SPA 頁面）

## 怎麼用（像看教學影片，但你要動手）

1. 打開 `LEARNING_GUIDE.md`，找到你目前在 shop 卡住的階段對應哪一組 worked/練習。
2. 讀 **WORKED** 檔案（開頭都寫明 `WORKED`）——這是「教學片段」，完整、可運作，
   附註解說「為什麼」。讀到你能閉著眼睛講出這段在幹嘛為止。
3. 打開對應的**練習**檔案（開頭寫 `練習`，內文有 `TODO(...)`）。契約、提示都寫在
   檔案裡，答案沒有——照 WORKED 檔案的模式，自己寫。
4. 跑 `python manage.py test`，練習對應的測試現在應該是紅的；寫到轉綠為止。
5. 卡超過 15–20 分鐘還是想不通，才去看 `EXERCISES.md` 裡更細的提示，或回頭把
   WORKED 檔案再讀一次——不要一開始就伸手要答案。

## 安裝與跑測試（需要你自己的環境裝 Django；此 sandbox 沒有安裝 Django）

```bash
pip install -r requirements.txt
python manage.py migrate
python manage.py test
```

剛拿到這個 repo 時，各 app 裡標記「練習」的測試會是紅的——這是故意的，
代表練習還沒寫完，不是 bug。

## 已知的設計差異（不是 bug，是刻意的教學決定）

- **Shelf 沒有 PATCH／改數量**：shop 的 Cart 是 `variant_id + quantity`，因為
  同一個商品可以買多件；這個 demo 的 BookCopy 是「一份實體書」，同一個副本
  只能被一個人借，沒有「數量」這個維度，所以 Shelf API 只需要 POST（加入）
  跟 DELETE（移除），故意不做 PATCH。細節看 `LEARNING_GUIDE.md` 裡的討論。
