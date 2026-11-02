# 對照表：shop checklist 階段 → 這個 demo 的 WORKED／練習

每一列是一組「看教學片段 → 自己做練習」。WORKED＝已經完整寫好可以讀；
練習＝骨架＋TODO＋測試，答案要你自己寫。

| shop 對應階段 | 已示範（WORKED，可以讀、不能直接複製貼上到練習） | 你要自己完成的練習 |
| --- | --- | --- |
| P1.1 分類樹（categories） | `catalog/managers.py::GenreQuerySet`\
`catalog/serializers.py::GenreSerializer`\
`catalog/api_views.py::GenreListView` | 無（這階段是給你讀的示範，不是練習） |
| P1.2 商品列表（自訂 manager／白名單／分頁／distinct） | 概念示範在 Genre 那一組 | `catalog/managers.py::AvailableBookManager`\
`catalog/serializers.py::BookListSerializer`\
`catalog/api_views.py::BookListView`\
測試：`catalog/tests.py::BookManagerTests`／`BookListViewTests` |
| P1.3 商品詳情（單筆 serializer 展開） | `catalog/serializers.py::BookCopyPreviewSerializer`（WORKED） | `catalog/serializers.py::BookDetailSerializer`\
`catalog/api_views.py::BookDetailView`\
測試：`catalog/tests.py::BookDetailViewTests` |
| P3 Auth（自訂 User／Profile／註冊） | `members/models.py::MemberProfile` + post_save signal（WORKED）\
`members/api_views.py::csrf_view`／`me_view`（WORKED） | `members/api_views.py::api_login`／`api_logout`\
測試：`members/tests.py::LoginLogoutTests` |
| P4 Cart（session，GET 讀／POST 加入／DELETE 移除，**無 PATCH**） | `shelf/api_views.py::ShelfListView`（GET 讀 session 的模式，WORKED） | `shelf/api_views.py::ShelfItemView`（POST／DELETE）\
測試：`shelf/tests.py` |
| 併發安全扣庫存（select_for_update，防止兩人搶同一個副本） | `loans/services.py::borrow_copy()`（完整示範，直接被下面的練習呼叫） | （不用重寫，讀懂它再做 Checkout） |
| P5 Checkout（快照欄位、409 缺貨 vs 400 格式錯、幂等） | `borrow_copy()` 被引用的方式\
`loans/serializers.py::LoanSerializer`（WORKED，唯讀展示快照欄位） | `loans/serializers.py::LoanCheckoutSerializer.create()`\
`loans/api_views.py::CheckoutView`／`MyLoanListView`／`MyLoanDetailView`\
測試：`loans/tests.py`（3 個練習測試類別） |
| P5.5 測試護欄 | `catalog/tests.py::GenreTests`（示範怎麼測樹狀＋白名單） | 練習測試的斷言已經寫好、故意先紅；不要改斷言，把功能寫到它綠為止 |

> P6（schema 還債）、P7（客服／店務後台）目前只在 `EXERCISES.md` 裡
> 用文字描述練習方向，還沒有骨架檔案——這兩階段刻意做得比較輕量，等你
> 真的走到 shop 那個階段卡住了，再回頭跟教練一起規劃要不要補骨架。

## 建議的學習順序（一次一組，別跳著做）

1. 讀 `catalog/managers.py` 開頭到 `GenreManager` 為止 + 讀 `GenreSerializer` +
   讀 `GenreListView`。這三個合起來是 P1.1 的完整故事：manager 過濾 →
   serializer 白名單 → view 组装。
2. 跑 `python manage.py test catalog.tests.GenreTests`，應該全綠——先建立
   「這是對的」的基準畫面。
3. 打開 `AvailableBookManager`，讀完 docstring 的提示，自己寫
   `get_queryset()`。跑 `BookManagerTests`，紅了就照錯誤訊息改。
4. 通過 manager 測試後，再做 `BookListSerializer`、`BookListView`，跑
   `BookListViewTests`，接著做 `BookDetailSerializer`／`BookDetailView`。
5. Auth 那一組：先讀 `MemberProfile` 的 signal 跟 `csrf_view`／`me_view`，
   再做 `api_login`／`api_logout`。
6. Shelf／Checkout 那一組同樣順序：先讀 `ShelfListView` + `borrow_copy()`，
   再做 `ShelfItemView`，最後做 `LoanCheckoutSerializer` + `CheckoutView`。

## 為什麼 Shelf 沒有 PATCH？（domain 決定 API 形狀的例子）

shop 的 `Cart` 存的是 `variant_id + quantity`：同一件商品可以買多件，所以
「改數量」是一個真實存在的操作，需要 PATCH。

這個 demo 的 `BookCopy` 是「圖書館裡一份實體副本」：副本本身不可分割，
同一個副本要麼在你的書架上、要麼不在，沒有「兩份」這種狀態。所以 Shelf
只需要兩個動作：加入（POST）跟移除（DELETE），刻意不做 PATCH——不是漏做，
是因為這個 domain 沒有「數量」這個維度可以改。

這是一個值得記住的教訓：**API 形狀應該由 domain model 決定，不是由
「CRUD 要湊齊四個動詞」的習慣決定**。回 shop 看 Cart 的 PATCH 邏輯時，
想一下如果 shop 商品也是「不可分割的單件」（例如二手書、限量品），
Cart 是不是也不需要 PATCH。

## 為什麼要換一個領域（圖書館）而不是直接照抄 shop？

因為如果練習跟 shop 用同一組名詞，你很容易「看起來看懂了」但其實是靠肌肉記憶
打字，不是真的理解模式。換成 Book/BookCopy/Loan，你必須自己把「上架\to\可借」
「商品\to\副本」「訂單\to\借閱」的對應想一遍，這一步才是真正在學，不是抄。
