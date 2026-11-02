# 練習清單（只寫契約與提示，不寫答案）

## 練習 1 — `AvailableBookManager`（對應 P1.2）

**檔案**：`catalog/managers.py`

**契約**：`Book.available.all()` 只回 `is_active=True` 的書，且已經
`select_related('genre')`、`prefetch_related('copies')`，讓
`BookManagerTests.test_available_manager_prefetches_genre` 的
`assertNumQueries(1)` 能通過。

**提示**：疊 queryset 的寫法跟 `GenreQuerySet.active()` 一模一樣，只是
這裡多了 `select_related`。先確認你知道 `select_related`
（FK，一次 JOIN）跟 `prefetch_related`（反向/多對多，額外一次查詢）
差在哪裡，再決定 `genre` 用哪一個、`copies` 用哪一個。

## 練習 2 — `BookListSerializer` ＋ `BookListView`（對應 P1.2）

**檔案**：`catalog/serializers.py`、`catalog/api_views.py`

**契約**：`GET /api/v1/books/` 回 `{count, next, previous, results}`；
`results` 每筆含 `id, title, slug, author, genre_name, has_available_copy`。
`?q=` 要能同時搜 `title`／`author`，且不能因為 join `copies` 而重複列。

**提示**：`genre_name` 跟 `has_available_copy` 都不是資料庫欄位，都要用
`SerializerMethodField`（參考 `GenreSerializer.get_children`）。搜尋要不要
`distinct()`，自己先寫一版跑跑看、印出 `len(queryset)` 觀察有沒有重複，
再決定要不要加。

## 練習 3 — `BookDetailSerializer` ＋ `BookDetailView`（對應 P1.3）

**檔案**：`catalog/serializers.py`、`catalog/api_views.py`

**契約**：`GET /api/v1/books/<slug>/` 回單本書的完整資訊，包含
`copies` 陣列（每個副本含 `id, barcode, condition, is_available`）；
找不到 slug → 404。

**提示**：讀 `BookCopyPreviewSerializer`（WORKED）示範怎麼把巢狀
 serializer 掛在 `BookDetailSerializer` 裡（`copies = BookCopyPreviewSerializer(many=True)`）。
`is_available` 不是資料庫欄位，想一下它該定義在 model 的 property 上，
還是 serializer 的 method field 上——兩種都能work，但語意不一樣。

## 練習 4 — `api_login` ／ `api_logout`（對應 P3 Auth）

**檔案**：`members/api_views.py`

**契約**：
- `POST /api/v1/auth/login/ {username, password}` → 成功 200 + `{username}`；
  帳密錯 → 400（不要洩漏「帳號不存在」還是「密碼錯」，統一訊息）
- `POST /api/v1/auth/logout/` → 204
- 兩個 endpoint 都要能被沒有 session 的請求呼叫，`@csrf_exempt` 已經加好，
  但你要自己處理 CSRF token 的另一半（回頭看 `csrf_view`／前端 `client.js`
  怎麼配合）

**提示**：用 Django 內建的 `django.contrib.auth.authenticate()` +
`login()`／`logout()`，不要自己比對密碼字串。

## 練習 5 — `ShelfItemView`（對應 P4 Cart，注意沒有 PATCH）

**檔案**：`shelf/api_views.py`

**契約**：
- `POST /api/v1/shelf/items/ {copy_id}` → 201，把 copy_id 加進 session
  書架清單；已經在架上 → 200（幂等，不要重複加或報錯）
- `DELETE /api/v1/shelf/items/{copy_id}/` → 204；不在架上 → 404

**提示**：`request.session.session_key` 一開始可能是 `None`，要先確認
session 已經有 key（回頭看 `ShelfListView` 怎麼讀它，再想一下「讀」跟
「寫」的差別）。這裡故意沒有 PATCH——想一下為什麼（`LEARNING_GUIDE.md`
有討論），不要自己加一個。

## 練習 6 — `LoanCheckoutSerializer` ＋ `CheckoutView`／`MyLoanListView`／`MyLoanDetailView`（對應 P5 Checkout）

**檔案**：`loans/serializers.py`、`loans/api_views.py`

**契約**：
- 成功 → 201，body 含 `loan_no`、`book_title_snapshot`
- 副本已被借出 → 409（呼叫 `borrow_copy()` 接到 `CopyNotAvailable` 時）
- `copy_id` 不存在／格式錯 → 400（serializer 驗證失敗，不用你手動處理）
- `MyLoanListView` → 只回目前登入會員自己的借閱紀錄
- `MyLoanDetailView` → 讀單筆；不是自己的 → 404（不是 403，避免洩漏存在性）

**提示**：`loan_no` 怎麼產生沒有標準答案，能保證唯一就好（例如
`f"L-{loan.pk:06d}"`——但你要先 save 過一次才有 pk，這裡有個先後順序的
小陷阱，自己想一下怎麼繞過去）。快照欄位直接從 `copy.book.title` /
`copy.book.author` 讀一次寫進去即可，之後書名改了也不會影響這筆紀錄。

## P6 方向（schema 還債）——輕量描述，暫無骨架

shop 的 P6 通常是「發現某個欄位當初設計錯了，要補 migration 且不能砍資料」。
這個 demo 目前把 `Reservation`（原本的預約模型）整個移除、改成 session-only
的 Shelf，是故意留下的技術債練習方向：**如果之後想加「持久化書架」
（登入後書架要跨裝置同步），要怎麼補一個 `ShelfEntry` model，又不能讓
現有的 session 使用者資料消失？** 這題目前只描述方向，還沒寫骨架——
真的卡到這一步時，再跟教練一起規劃要不要動手補。

## P7 方向（客服／店務後台）——輕量描述，暫無骨架

shop 的 P7 通常是「給店員／客服用的內部管理介面，權限跟一般會員不一樣」。
對應到這個 demo，可以想成「圖書館員後台：看所有借閱紀錄、強制歸還、
凍結會員」。這需要一組新的權限判斷（`is_staff` 或自訂 permission class），
跟一般會員只能看自己借閱紀錄的規則衝突，要怎麼共用同一個 `LoanSerializer`
又不洩漏別人的資料？這題目前只描述方向，還沒寫骨架。

## 自我檢查（做完每個練習都問自己這四題，回頭看 teacher-persona.md 的收尾四問）

1. 資料／契約完整性：回應的 JSON 形狀跟契約寫的一模一樣嗎？
2. 邏輯正確性：故意製造「已借出」「不存在」兩種情況，狀態碼對嗎？
3. 品質可靠性：`assertNumQueries` 這種測試會不會因為你多寫了一次查詢而變紅？
4. 可重現性：把 `db.sqlite3` 刪掉重新 migrate，測試還是一樣的結果嗎？
