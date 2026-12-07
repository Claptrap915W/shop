# NOVA Shop → Next.js 精簡總進度表

## 核心原則與省 Token 用法
- **技術棧**：Django 5.2 + DRF + PostgreSQL（不動 DB）｜Next.js (App Router) + TypeScript + Tailwind CSS + `next-intl`
- **並存遷移**：新增 `frontend-next/`，保留舊 `frontend/` 與 `templates/` 作對照，最後階段驗收後再獨立 Commit 刪除。
- **雙語後置**：Phase 1～6 先用單語跑通購物結帳閉環，Phase 7 再加 `next-intl` 中英雙語，避免前期路由複雜化。
- **測試門檻**：每階段必過「階段測試」（`npm run lint`、`npm run build`、`manage.py test`），最後跑「全站總測試」。
- **省 Token 開工口訣**：每次新對話只讀本總表＋`docs/NEXTJS_REFERENCE.md` 的**當下單一 Phase 段落**。
- **定期巡檢防過期**：每完成 2 個 Phase（P2／P4／P6），核對一次本表與 `docs/NEXTJS_REFERENCE.md`，清理過期描述並維持短條列、人話好讀。

## 分支命名規範
- 格式：`feat/nextjs-YYYYMMDD-model`（例：`feat/nextjs-20261203-gemini`），由 `main` 切出。

## Phase 1～7 總表

| 進度 | 階段 | 具體目標 | 階段測試 | Git Commit 檢查點 |
| :---: | :--- | :--- | :--- | :--- |
| [x] | **Phase 1** | 切分支、建 TS 版 `frontend-next/`、`next.config.ts` 代理印出商品 | `lint` + `build` + `manage.py check` | `chore: init ts frontend-next and proxy` |
| [x] | **Phase 2** | Navbar/Footer、首頁、`/products` 分類／搜尋／價格篩選／6 筆分頁 | `lint` + `build` + `test products` | `feat(catalog): layout, home, and filters` |
| [x] | **Phase 3** | `/products/[slug]` 顏色換圖、尺寸庫存防呆、404 頁與 TS 型別 | `lint` + `build` + `test products` | `feat(product): detail variant selector` |
| [ ] | **Phase 4** | CSRF 設定、`CartContext`、加車／改量／移除、409 提示、徽章同步 | `lint` + `build` + `test carts` | `feat(cart): session cart and badge` |
| [ ] | **Phase 5** | `AuthContext`、登入／註冊／登出、路由保護、`/favourites`、VIP 積分 | `lint` + `build` + `test accounts` | `feat(auth): auth, favourites, dashboard` |
| [ ] | **Phase 6** | `/checkout` 預填與 `0002` 拒付處理、`/orders` 分頁與詳情（單語閉環） | `lint` + `build` + `test orders` | `feat(orders): checkout and order history` |
| [ ] | **Phase 7** | `next-intl` 中英雙語切換、刪除舊模板與舊 `frontend/`、全站總測試 | `lint` + `build` + `manage.py test` 全跑 | ① `feat(i18n)` ② `chore(cleanup)` |

## 完成度勾選清單
- [x] Phase 1：環境整理、分支建立（`feat/nextjs-YYYYMMDD-model`）與 TS 最小連線驗證
- [x] Phase 2：共用版面、首頁與商品探索（分類、搜尋、價格、分頁）
- [x] Phase 3：商品詳情頁（顏色連動圖片、尺寸規格、庫存防呆）
- [ ] Phase 4：Session 購物車體驗（加車、改數量、移除、Navbar 徽章）
- [ ] Phase 5：會員驗證、路由守門員、收藏清單與 VIP 面板
- [ ] Phase 6：模擬結帳與歷史訂單（完成單語顧客購物閉環）
- [ ] Phase 7：中英雙語升級（`next-intl`）、舊模板大掃除與全站總測試
