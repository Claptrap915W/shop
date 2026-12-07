# NOVA Shop

Django 5.2 + DRF + PostgreSQL 後端 API（`:8000`）與 Vite React 對照前端（`:5173`）；Next.js 遷移進行中，進度請見 `docs/NEXTJS_ROADMAP.md`。

## 目錄地圖

- `config/`：Django 設定、主路由與 API 路由（`api_urls.py`、`staff_urls.py`）
- `products/`：商品、分類樹與規格（Variant）API 及 Staff 商品端點
- `accounts/`：認證（登入／註冊／登出／CSRF）、個人資料與收藏 API
- `users/`：`UserProfile` 模型（會員積分、收藏關聯）
- `carts/`：Session 購物車核心與 API
- `orders/`：結帳、歷史訂單與 Staff 訂單管理 API
- `pages/`、`templates/`：既有 Django 頁面與舊版模板（展示請以 `frontend/` 為主）
- `frontend/`：現有 Vite + React 19 對照前端
- `frontend-next/`：Next.js（App Router + TypeScript + Tailwind CSS）新版前端（`:3000`）
- `docs/`：`NEXTJS_ROADMAP.md`（Next.js 遷移總進度）、`NEXTJS_REFERENCE.md`（詳細參考手冊）

## 環境需求與本機啟動

- **環境需求**：Python 3.13（`.python-version` 為 `3.13.5`）、Node.js（搭配 npm）、PostgreSQL
- **環境變數**：
  - 根目錄 `.env` 需設定 `SECRET_KEY`、`DB_NAME`、`DB_USER`、`DB_PASSWORD`、`DB_HOST`、`DB_PORT`
  - Vite 對照前端 `frontend/.env` 由 `frontend/.env.example` 複製（`VITE_API_URL=http://127.0.0.1:8000/api/v1`）
  - Next.js 前端 `frontend-next/.env.local` 可選設 `DJANGO_API_ORIGIN`（參考 `frontend-next/.env.example`，預設為 `http://127.0.0.1:8000`，供 `next.config.ts` 反向代理與 API 連線使用）

```bash
# 終端機 1 — Django API (:8000)
source .venv/bin/activate
pip install -r requirements.txt   # 首次安裝
python manage.py runserver 127.0.0.1:8000

# 終端機 2 — Next.js 新版前端 (:3000)
cd frontend-next
npm install && npm run dev

# （選用）Vite React 對照前端 (:5173；若埠號被佔用會自動改為 :5174)
cd frontend
cp .env.example .env              # 首次執行
npm install && npm run dev
```

- 開啟 `http://localhost:3000` 瀏覽 Next.js 版商城，或 `http://127.0.0.1:5173` 瀏覽 Vite 對照版（`config/settings.py` 信任 `:5173` 與 `:5174`）
- 驗證指令：後端 `python manage.py test`；Next.js `cd frontend-next && npm run lint && npm run build`；Vite `cd frontend && npm run lint && npm run build`

## API 關鍵備忘

- **前綴**：`/api/v1/`
- **認證**：Session + CSRF Cookie；先呼叫 `GET /api/v1/csrf/` 取得 Cookie
  - `POST /api/v1/auth/login/`、`POST /api/v1/auth/logout/`
  - `POST /api/v1/auth/register/`（欄位：`username`、`email`、`password1`、`password2`）
  - 個人資料端點為 `GET /api/v1/profile/`（非 `/me/`）
- **主要端點**：
  - 商品：`GET /api/v1/categories/`、`GET /api/v1/products/`（支援 `q`、`category`、`min`、`max`）、`GET /api/v1/products/<slug>/`
  - 收藏：`GET /api/v1/favourites/`、`POST /api/v1/favourites/<product_id>/`
  - 購物車：`GET/POST /api/v1/cart/`（同 `/api/v1/cart/items/`）、`PATCH/DELETE /api/v1/cart/items/<variant_id>/`
  - 訂單：`GET/POST /api/v1/orders/`、`GET /api/v1/orders/<order_no>/`
  - Staff：`/api/v1/staff/`（`ping/`、`orders/`、`products/`、`variants/`）
- **分頁**：DRF `PageNumberPagination`，預設 `PAGE_SIZE = 6`（`products/` 與 `orders/` 回傳 `{ count, next, previous, results }`）
- **模擬測試卡**：結帳卡號末四碼為 `0002` 會觸發模擬拒付（`400 card_declined`，不建立訂單）；其餘有效格式皆模擬付款成功

## Next.js 遷移

- 目前仍保留 `frontend/` 作為對照版；遷移階段總表與完成度勾選請見 `docs/NEXTJS_ROADMAP.md`，各階段技術細項見 `docs/NEXTJS_REFERENCE.md`。
