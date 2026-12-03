# NOVA Shop → Next.js 詳細參考手冊（體檢、工具、UX 與各階段細項）

> **省 Token 使用說明**：平時請先看 `docs/NEXTJS_ROADMAP.md` 確認目前進度；開工時只需讀取本檔案對應的 `## Phase X` 區段，不必整份重讀。

---

## 一、現有專案體檢報告（核對實際檔案後的清理與改善清單）

### 1. 建議在 Phase 1 順手擋掉的「環境雜物」
- **根目錄散落資料庫備份檔（資安與誤推風險）**：根目錄有 `db_backup.json`、`db_backup_6.9.json`、`db_backup_6.10.json`、`db_backup_6.15.json` 與 `users_6.20.json`。目前 `.gitignore` 沒擋這些 JSON 檔，容易誤把帳號資料推上 GitHub。建議移到專案外備份，並在 `.gitignore` 補上忽略規則。
- **系統暫存與目錄清單檔**：`.DS_Store` 已被 Git 追蹤，根目錄另有 115KB 的 `filelist.txt`。
- **`.gitignore` 缺少前端規則**：目前只有 Python 規則，需補上 `.DS_Store`、`node_modules/`、`.next/`、`*backup*.json`、`users_*.json`。
- **目前停在 `learning` 分支且有未提交修改**：包含 `frontend/src/pages/PracticePage.jsx`、`StudyProductListPage.jsx` 與練習專案 `library_demo/`。切回 `main` 前必須先在 `learning` 分支 Stash 或 Commit，否則 Git 會阻擋切換。

### 2. 留到 Phase 7 最後才刪除的「歷史遺留物」（Phase 1～6 先別刪！）
- **舊商業套版殘留檔**：`dz.py`（469 行資源字典）、`custom_context_processor.py`、`templates/`（28 個舊 Django HTML 模板）、`config/static/`（含 jQuery、Bootstrap 與無用的 PHP 寄信腳本 `config/static/script/*.php`），以及 `requirements.txt` 裡的 `django-widget-tweaks`。
- **舊 Django 網頁路由與重複設定**：`config/urls.py` 仍掛著舊網頁路由，且第 33 與 36 行重複寫了兩次 `static(settings.MEDIA_URL, ...)`。
- **現有 Vite 版 `frontend/`**：其中的 `frontend/src/api/client.js` 是對照 API 路徑與欄位的最佳小抄，保留至 Phase 7 驗收前再刪。

### 3. 後端 API 現況與避坑提醒（本輪不改資料庫）
- **分頁格式固定每頁 6 筆**：`config/settings.py` 設定 `PAGE_SIZE = 6`，因此 `GET /api/v1/products/` 與 `GET /api/v1/orders/` 回傳 `{ count, next, previous, results: [...] }`，TypeScript 定義與取值務必讀 `data.results`。
- **跨網域連線解法（`:3000` → `:8000`）**：`config/settings.py` 目前只放行 `:5173`／`:5174`。在 `frontend-next/next.config.ts` 用 `rewrites` 把 `/api/v1/*` 與 `/media/*` 轉發至 `http://127.0.0.1:8000`，瀏覽器即視為同源請求；Phase 4 做 POST 操作前，只需在 `CSRF_TRUSTED_ORIGINS` 多加 `http://localhost:3000` 與 `http://127.0.0.1:3000`。
- **購物車以 Session 為主**：`carts/api_views.py` 讀寫皆走 Session 購物車（`carts/cart.py`），同瀏覽器重整不會掉資料；跨裝置 DB 購物車同步留待未來擴充。
- **`accounts` 與 `users` 雙 App 結構**：API 在 `accounts/`，`UserProfile` 模型在 `users/models.py`，運作正常，遷移期間勿合併以免動到 migration。

---

## 二、初學者必備工具、環境與 TypeScript 入門心法

### 1. 本機環境與必裝工具
- **已就緒環境**：`.venv`（Python `3.13.5` + Django `5.2` + DRF `3.18`）、Node `v26.5.0`、npm `11.17.0`、PostgreSQL。
- **VS Code 推薦套件**：
  1. **Tailwind CSS IntelliSense**：輸入 class 自動提示顏色與間距。
  2. **Error Lens（選裝）**：把 TypeScript 型別提示直接顯示在程式碼行尾，不用翻找終端機。
- **API 對照神器**：開瀏覽器看 `http://127.0.0.1:8000/api/v1/products/`（DRF 內建畫面），直接對照真實 JSON 欄位寫 TypeScript `interface`。
- **雙終端機工作流**：終端機 1 跑 Django（`:8000`），終端機 2 跑 Next.js（`:3000`）。

### 2. 初學者不卡關的 TypeScript 與 Next.js 兩大口訣
1. **集中一張「資料說明書」（`src/types/api.ts`）**：
   不用學複雜泛型特技，只要把後端回傳的資料寫成白話 `interface`（例如 `PaginatedResponse<T>`、`ProductListItem`、`ProductDetail`、`CartResponse`、`Order`），全站共用這份型別，`npm run build` 就會幫你自動抓出所有拼錯的欄位名。
2. **Server vs Client 元件一秒判斷**：
   - 預設檔案不寫標記 ＝ **Server Component**（負責抓資料、排靜態版面）。
   - 需要 `useState`、`useEffect`、`onClick`、表單輸入 ＝ 檔案第一行加 **`'use client'`**。

---

## 三、電商 User-Friendly 功能清單：「現在先做」vs「之後再加」

### 現在先做（Phase 1～7 納入主線）
1. **載入骨架屏（Skeleton）與按鈕防連點**：利用 `loading.tsx` 顯示載入方塊；送出加車／結帳時按鈕鎖定並顯示處理中，防止重複下單。
2. **網址同步篩選與分頁**：分類、搜尋字、頁碼同步於 URL（`/products?category=tops&page=2`），重整與分享網址不跑掉。
3. **規格防呆與庫存提示**：未選尺寸前提示「請先選擇尺寸」；庫存 `0` 反灰禁點；庫存 `≤ 3` 顯示「僅剩 X 件」。
4. **友善空狀態（Empty States）**：空購物車、查無商品、尚無訂單時，顯示引導文案與「去逛逛」按鈕。
5. **結帳自動預填會員資料**：由 `/api/v1/profile/` 自動帶入 Email、電話、地址。
6. **即時回饋小提示（Toast）**：加車成功、收藏切換、庫存不足（`409`）時顯示明確訊息。
7. **中英雙語介面切換（Phase 7 `next-intl`）**：單語閉環穩定後，一鍵切換繁體中文／英文介面。

### 之後再加（第一輪完結後再挑主題擴充）
- **個人資料修改／改密碼／頭像裁切**（需後端新增 `PATCH /api/v1/profile/`）。
- **Staff 客服出貨與商品管理頁（`/staff/orders`）**（第一輪先用 Django 內建 `/admin/`）。
- **跨裝置購物車同步**（需調整後端登入時將 DB Cart 載回 Session）。
- **真實金流（Stripe／綠界）、優惠碼、運費級距、商品評價、訂單通知信**。

---

## 四、各階段執行細項（Phase 1 ～ Phase 7）

## Phase 1：環境整理、開分支與 TypeScript 最小連線驗證

### 具體目標
1. 收好目前 `learning` 分支未提交變動，切回 `main` 建立標註日期與模型的分支 `feat/nextjs-YYYYMMDD-model`。
2. 更新 `.gitignore`（加入 `.DS_Store`、`node_modules/`、`.next/`、`*backup*.json`、`users_*.json`）。
3. 以 TypeScript + Tailwind + App Router 建立 `frontend-next/`，設定 `next.config.ts` 轉發 `/api/v1/*` 與 `/media/*`。
4. 建立 `src/types/api.ts` 寫好第一個 `PaginatedResponse<T>` 與 `ProductListItem` 型別，在首頁印出真實商品名稱與價格。

### Phase 1 最小驗證下一步指令（依序執行）
```bash
# 步驟 1：收好 learning 分支未提交練習檔，切回 main 開新分支（請將日期與模型名稱換成當下值）
git status
git stash push -m "wip: save learning branch changes before nextjs migration"
git switch main
git switch -c feat/nextjs-20261203-gemini

# 步驟 2：建立 TypeScript + Tailwind + App Router 的 frontend-next 專案
npx create-next-app@latest frontend-next --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm
```

接著打開 `frontend-next/next.config.ts`，貼上反向代理設定：
```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/v1/:path*",
        destination: "http://127.0.0.1:8000/api/v1/:path*",
      },
      {
        source: "/media/:path*",
        destination: "http://127.0.0.1:8000/media/:path*",
      },
    ];
  },
};

export default nextConfig;
```

啟動雙終端機驗證連線：
```bash
# 終端機 1（根目錄）：啟動 Django
source .venv/bin/activate
python manage.py runserver 127.0.0.1:8000

# 終端機 2：啟動 Next.js (:3000)
cd frontend-next
npm run dev
```
打開瀏覽器造訪 `http://localhost:3000/api/v1/products/` 見到商品 JSON，再於 `src/app/page.tsx` 渲染出商品清單即可。

### 階段測試（必跑）
```bash
.venv/bin/python manage.py check
cd frontend-next && npm run lint && npm run build
```

### 驗收標準與 Git 檢查點
- **驗收標準**：`localhost:3000` 顯示資料庫真實商品與圖片，`lint` 與 `build` 零型別錯誤，舊檔全數未刪。
- **Git Commit**：`git commit -m "chore: init ts frontend-next and proxy"`

---

## Phase 2：共用版面與商品探索（首頁、分類、搜尋、價格、分頁）

### 具體目標
1. 完成共用 `Navbar`、`Footer` 與基礎靜態說明頁（`/about`、`/faqs`、運送與退換貨說明）。
2. 完成首頁 `/`（主視覺 Banner + 精選上架商品卡片）。
3. 完成 `/products`：串接 `/api/v1/categories/` 分類樹（補齊 `CategoryNode` 型別）、關鍵字 `q`、價格區間 `min/max`、每頁 6 筆分頁按鈕，以及 `loading.tsx` 骨架屏與查無商品空狀態。

### 階段測試（必跑）
```bash
.venv/bin/python manage.py test products
cd frontend-next && npm run lint && npm run build
```

### 驗收標準與 Git 檢查點
- **驗收標準**：切換分類、搜尋關鍵字、翻頁時網址參數同步更新；無結果時顯示友善引導；通過階段測試。
- **Git Commit**：`git commit -m "feat(catalog): layout, home, and filters"`
- **刪舊模板時機**：不刪任何舊檔。

---

## Phase 3：商品詳情頁（顏色連動圖片、尺寸規格、庫存防呆）

### 具體目標
1. 在 `src/types/api.ts` 補齊 `ProductColor`、`ProductImage`、`ProductVariant`、`ProductDetail` 型別。
2. 建立 `/products/[slug]`，串接 `/api/v1/products/<slug>/`，並實作找不到商品時的 `not-found.tsx`。
3. 撰寫 `'use client'` 規格選擇器：點選顏色切換對應圖片與尺寸清單；顯示該規格 `price`；庫存 `0` 反灰禁點、庫存 `≤ 3` 提示剩餘件數。

### 階段測試（必跑）
```bash
.venv/bin/python manage.py test products
cd frontend-next && npm run lint && npm run build
```

### 驗收標準與 Git 檢查點
- **驗收標準**：換色即時換圖、缺貨尺寸無法點擊、亂打不存在的 `slug` 顯示專屬 404 頁；通過階段測試。
- **Git Commit**：`git commit -m "feat(product): detail variant selector"`
- **刪舊模板時機**：不刪任何舊檔。

---

## Phase 4：Session 購物車體驗（加車、改量、移除、徽章同步）

### 具體目標
1. 在 `config/settings.py` 的 `CSRF_TRUSTED_ORIGINS` 加入 `http://localhost:3000` 與 `http://127.0.0.1:3000`（唯一後端設定微調）。
2. 封裝型別安全的 `apiClient.ts`（自動呼叫 `/api/v1/csrf/` 並在非 GET 請求帶上 `X-CSRFToken` 與 `credentials: 'include'`）。
3. 建立 `CartContext` 提供全站購物車狀態與 Navbar 件數徽章。
4. 串接詳情頁「加入購物車」按鈕與 `/cart` 購物車頁（增減數量 `PATCH`、刪除 `DELETE`、處理 `409` 庫存不足提示、空車畫面）。

### 階段測試（必跑）
```bash
.venv/bin/python manage.py test carts
cd frontend-next && npm run lint && npm run build
```

### 驗收標準與 Git 檢查點
- **驗收標準**：未登入可加購物車且重整頁面不消失；超買超過庫存時顯示「庫存僅剩 X 件」；Navbar 徽章即時連動；通過階段測試。
- **Git Commit**：`git commit -m "feat(cart): session cart and badge"`
- **刪舊模板時機**：不刪任何舊檔。

---

## Phase 5：會員驗證、路由守門員、收藏清單與 VIP 面板

### 具體目標
1. 定義 `UserProfile` 型別，建立 `AuthContext`（啟動時查 `GET /api/v1/profile/`）。
2. 完成 `/login`（支援 `?next=` 跳回原頁）、`/register`（顯示欄位驗證錯誤）與登出功能。
3. 建立需登入頁面的保護元件（未登入進 `/dashboard`、`/favourites`、`/orders`、`/checkout` 自動導向 `/login?next=...`）。
4. 完成商品卡片／詳情頁愛心收藏切換、`/favourites` 收藏列表頁，以及 `/dashboard` 會員積分與 VIP 等級面板。

### 階段測試（必跑）
```bash
.venv/bin/python manage.py test accounts
cd frontend-next && npm run lint && npm run build
```

### 驗收標準與 Git 檢查點
- **驗收標準**：訪客加車後登入不報錯；未登入進保護頁自動跳登入並在登入後跳回；愛心收藏與 VIP 等級正常顯示；通過階段測試。
- **Git Commit**：`git commit -m "feat(auth): auth, favourites, dashboard"`
- **刪舊模板時機**：不刪任何舊檔。

---

## Phase 6：模擬結帳與歷史訂單（完成單語顧客購物閉環）

### 具體目標
1. 定義 `CheckoutPayload`、`OrderSummary`、`OrderDetail` 型別。
2. 完成 `/checkout`：自動預填會員資料 + 信用卡前端基本格式檢查 + 串接 `POST /api/v1/orders/`。
3. 處理三種結帳回應：成功導向 `/orders/[orderNo]` 並清空購物車徽章；卡號末四碼 `0002` 顯示拒付提示且保留購物車；`409` 缺貨提示調整數量。
4. 完成 `/orders` 歷史訂單分頁列表與 `/orders/[orderNo]` 訂單快照詳情（含商品當時名稱、圖片、卡號末四碼）。

### 階段測試（必跑）
```bash
.venv/bin/python manage.py test orders
cd frontend-next && npm run lint && npm run build
```

### 驗收標準與 Git 檢查點
- **驗收標準**：單語狀態下完整走通「註冊 → 加車 → 測試 `0002` 拒付 → 正常卡號成功下單 → 查訂單分頁 → 積分增加」；通過階段測試。
- **Git Commit**：`git commit -m "feat(orders): checkout and order history"`
- **刪舊模板時機**：先不刪，留待 Phase 7 雙語對照完成後再一次清理。

---

## Phase 7：中英雙語升級（`next-intl`）、舊模板大掃除與全站總測試

### 具體目標
1. **安裝並設定 `next-intl`（採用 Cookie 語系模式，不搬動現有路由資料夾！）**：
   - 在 Cookie（如 `NEXT_LOCALE`）儲存 `'zh-HK'`（繁中預設）或 `'en'`（英文），由 `src/i18n/request.ts` 讀取並載入 `messages/zh-HK.json` 或 `messages/en.json`。
   - 好處：原有的 `/products`、`/cart`、`/login?next=/checkout` 網址完全不必大搬家改寫，最適合初學者無痛升級！
2. **抽離介面字典與加入語言切換器**：
   - 將 Navbar、按鈕（加入購物車、結帳、登入）、表單標籤、空狀態與錯誤提示抽進中英 JSON 字典；資料庫內的商品名稱與分類維持原樣（不改後端 DB）。
   - 在 Navbar 右上角加上 `繁 / EN` 一鍵切換按鈕。
3. **執行「舊模板與舊前端安全大掃除」**（對照下方安全表，獨立一筆 Commit 清理，並更新 `README.md`）。

### 刪舊模板與舊前端安全清單（僅在 Phase 7 第二筆 Commit 執行）

| 類別 | 可安全刪除／精簡的位置 | 千萬要保留的位置（別誤刪！） |
| :--- | :--- | :--- |
| **舊前端** | 舊 Vite 版 `frontend/`（可移除，或將 `frontend-next/` 更名為 `frontend/`） | 新完成的 Next.js 專案目錄 |
| **舊套版檔** | `templates/`、`config/static/`（含 `.php` 與 jQuery 套版）、`dz.py`、`custom_context_processor.py` | `media/`（商品圖片！）與 Django `/admin/` 內建資源 |
| **Django 設定** | `config/settings.py` 移除 `'widget_tweaks'` 與 `'custom_context_processor.dz_static'`；`config/urls.py` 移除舊 HTML 頁面路由，只留 `admin/`、`api/v1/` 與單次 `MEDIA_URL` | `django.contrib.admin` 與 `TEMPLATES` 的 `APP_DIRS: True`（Django Admin 後台仍需要它！） |

### 全站總測試（Final Verification — 全部通過才算專案完結）
1. **前端型別、語法與正式打包測試**：
   ```bash
   cd frontend-next && npm run lint && npm run build
   ```
   - 必須 `0 errors`，確保所有 TypeScript 型別、App Router 頁面與 `next-intl` 字典鍵值完整無誤。
2. **後端全套自動化單元測試**：
   ```bash
   .venv/bin/python manage.py check
   .venv/bin/python manage.py test
   ```
   - 確保移除舊 `templates/`、`dz.py` 與舊網頁路由後，Django 啟動檢查與所有既有測試 100% 全綠，且 `http://127.0.0.1:8000/admin/` 可正常登入操作。
3. **雙語升級與購物閉環真人驗收條件**：
   - 在任意頁面（首頁、商品詳情、購物車、結帳頁）點擊 `繁 / EN` 切換語言，介面按鈕、導覽列、表單標題與錯誤提示立即切換為對應語言，且**購物車內容與登入狀態不丟失**。
   - 在英文與繁中模式下各跑通一次：搜尋篩選商品 → 選色選尺寸加車 → 測試 `0002` 拒付提示（顯示對應語系錯誤）→ 正常卡號結帳成功 → `/orders` 與 `/dashboard` 數字正確更新。

### Git Commit 檢查點（務必拆成兩筆獨立 Commit）
1. 雙語升級完成：`git commit -m "feat(i18n): add zh-HK and en bilingual support with next-intl"`
2. 舊檔清理與總驗收完成：`git commit -m "chore(cleanup): remove legacy django templates and old vite frontend"`
3. 推送分支至 GitHub 並發起 Pull Request 合併回 `main`。
