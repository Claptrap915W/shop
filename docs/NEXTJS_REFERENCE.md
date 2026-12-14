# NOVA Shop → Next.js 詳細參考手冊（體檢、工具、UX 與各階段細項）

> **省 Token 使用說明**：平時請先看 `docs/NEXTJS_ROADMAP.md` 確認目前進度；開工時只需讀取本檔案對應的 `## Phase X` 區段，不必整份重讀。

---

## 一、現有專案體檢報告（核對實際檔案後的清理與改善清單）

### 1. Phase 1 環境雜物與 `.gitignore`（已完成 ✅）
- 已由乾淨的 `main` 切出 Next.js 遷移分支（`feat/nextjs-YYYYMMDD-model`）。
- 已補齊 `.gitignore` 規則（忽略 `.DS_Store`、`node_modules/`、`.next/`、`*backup*.json`、`users_*.json` 等雜物與備份檔）。

### 2. 留到 Phase 8C 才刪除的「歷史遺留物」（Phase 1～8B 先別刪！）
- **舊商業套版殘留檔**：`dz.py`（469 行資源字典）、`custom_context_processor.py`、`templates/`（28 個舊 Django HTML 模板）、`config/static/`（含 jQuery、Bootstrap 與無用的 PHP 寄信腳本 `config/static/script/*.php`），以及 `requirements.txt` 裡的 `django-widget-tweaks`。
- **舊 Django 網頁路由與重複設定**：`config/urls.py` 仍掛著舊網頁路由，且第 33 與 36 行重複寫了兩次 `static(settings.MEDIA_URL, ...)`。
- **現有 Vite 版 `frontend/`**：其中的 `frontend/src/api/client.js` 是對照 API 路徑與欄位的最佳小抄，保留至 Phase 8C 驗收前再刪。

### 3. 後端 API 現況與避坑提醒（本輪不改資料庫）
- **分頁格式固定每頁 6 筆**：`config/settings.py` 設定 `PAGE_SIZE = 6`，因此 `GET /api/v1/products/` 與 `GET /api/v1/orders/` 回傳 `{ count, next, previous, results: [...] }`，TypeScript 定義與取值務必讀 `data.results`。
- **跨網域連線解法（`:3000` → `:8000`）**：在 `frontend-next/next.config.ts` 用 `rewrites` 把 `/api/v1/*` 與 `/media/*` 轉發至 `http://127.0.0.1:8000`（讀環境變數 `DJANGO_API_ORIGIN`），瀏覽器即視為同源請求；`config/settings.py` 的 `CSRF_TRUSTED_ORIGINS` 亦已放行 `http://localhost:3000` 與 `http://127.0.0.1:3000`（Phase 4 已完成 ✅）。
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
   不用學複雜泛型特技，只要把後端回傳的資料寫成白話 `interface`（例如 `PaginatedResponse<T>`、`ProductListItem`、`ProductDetail`、`CartResponse`、`OrderSummary`、`OrderDetail`），全站共用這份型別，`npm run build` 就會幫你自動抓出所有拼錯的欄位名。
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

## 四、各階段執行細項（Phase 1 ～ Phase 8）

## Phase 1：環境整理、開分支與 TypeScript 最小連線驗證（已完成 ✅）

### 具體目標（皆已完成）
1. 由 `main` 建立標註日期與模型的分支 `feat/nextjs-YYYYMMDD-model`。
2. 更新 `.gitignore`（加入 `.DS_Store`、`node_modules/`、`.next/`、`*backup*.json`、`users_*.json`）。
3. 以 TypeScript + Tailwind + App Router 建立 `frontend-next/`，設定 `next.config.ts` 轉發 `/api/v1/*` 與 `/media/*`。
4. 建立 `src/types/api.ts` 與 `src/lib/api.ts`，寫好 `PaginatedResponse<T>` 與 `ProductListItem` 型別，在首頁印出真實商品名稱與價格。

### Phase 1 初始化指令參考（已完成，留存備查）
```bash
# 步驟 1：由 main 建立新分支（依日期與模型命名）
git switch main
git switch -c feat/nextjs-YYYYMMDD-model

# 步驟 2：建立 TypeScript + Tailwind + App Router 的 frontend-next 專案
npx create-next-app@latest frontend-next --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm
```

`frontend-next/next.config.ts` 反向代理寫法（改讀環境變數 `DJANGO_API_ORIGIN`，不硬寫死本機地址）：
```ts
import type { NextConfig } from "next";

const djangoOrigin = (
  process.env.DJANGO_API_ORIGIN ?? "http://127.0.0.1:8000"
).replace(/\/+$/, "");

const nextConfig: NextConfig = {
  skipTrailingSlashRedirect: true,
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return [
      {
        source: "/api/v1/:path*/",
        destination: `${djangoOrigin}/api/v1/:path*/`,
      },
      {
        source: "/api/v1/:path*",
        destination: `${djangoOrigin}/api/v1/:path*`,
      },
      {
        source: "/media/:path*",
        destination: `${djangoOrigin}/media/:path*`,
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

## Phase 2：共用版面與商品探索（首頁、分類、搜尋、價格、分頁）（已完成 ✅）

### 具體目標
1. 完成共用 `Navbar`、`Footer` 與基礎靜態說明頁（`/about`、`/faqs`、運送與退換貨說明）。
2. 完成首頁 `/`（主視覺 Banner + 精選上架商品卡片）。
3. 完成 `/products`：串接 `/api/v1/categories/` 分類樹（補齊 `CategoryNode` 型別）、關鍵字 `q`、價格區間 `min/max`、每頁 6 筆分頁按鈕，以及 `loading.tsx` 骨架屏與查無商品空狀態。
- **Next.js 16 提醒**：`searchParams` 為 `Promise`（需 `await`），實作前請先查閱 `node_modules/next/dist/docs/`。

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

## Phase 3：商品詳情頁（顏色連動圖片、尺寸規格、庫存防呆）（已完成 ✅）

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

## Phase 4：Session 購物車體驗（加車、改量、移除、徽章同步）（已完成 ✅）

### 具體目標
1. 在 `config/settings.py` 的 `CSRF_TRUSTED_ORIGINS` 加入 `http://localhost:3000` 與 `http://127.0.0.1:3000`（唯一後端設定微調）。
2. 擴充既有 `src/lib/api.ts`（自動呼叫 `/api/v1/csrf/` 並在非 GET 請求帶上 `X-CSRFToken` 與 `credentials: 'include'`）。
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

## Phase 5：會員驗證、路由守門員、收藏清單與 VIP 面板（已完成 ✅）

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

## Phase 6：模擬結帳與歷史訂單（完成單語顧客購物閉環）（已完成 ✅）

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
- **刪舊模板時機**：先不刪，留待 Phase 8C 視覺與後台都滿意後再一次清理。

---

## Phase 7：中英雙語升級（`next-intl`）（已完成 ✅ `30e11cd`）

### 具體目標（皆已完成）
1. **Cookie 語系模式**：`NEXT_LOCALE` 存 `'zh-HK'`（預設）或 `'en'`，由 `src/i18n/request.ts` 載入 `messages/zh-HK.json`／`messages/en.json`；原有路由資料夾完全不搬。
2. **抽離介面字典**：Navbar、按鈕、表單標籤、空狀態與錯誤提示進中英 JSON；DB 商品名稱與分類維持原樣。
3. **語言切換器**：Navbar 右上角 `繁 / EN`（`src/components/ui/LocaleSwitcher.tsx`）。

> [!NOTE]
> **舊檔大掃除時機已改**：原訂在 Phase 7 第二筆 Commit 清理，現改到 **Phase 8C 第二筆 Commit**（等 V2 視覺與 `/admin/` 都滿意、不再需要對照舊模板才刪）。安全清單與全站總測試見下方 Phase 8C。

### 階段測試（已通過）
```bash
.venv/bin/python manage.py test
cd frontend-next && npm run lint && npm run build
```

### 驗收標準與 Git 檢查點
- **驗收標準**：任意頁點 `繁 / EN` 介面即時切換，購物車與登入狀態不丟失；中英各跑通一次「篩選 → 加車 → `0002` 拒付 → 成功下單 → `/orders`、`/dashboard` 更新」。
- **Git Commit**：`feat(i18n): add zh-HK and en bilingual support with next-intl`（`30e11cd`）
- **刪舊模板時機**：不刪，延至 Phase 8C。

---

## Phase 8：V2 視覺精裝修＋現代後台＋最終舊檔清理

### Phase 8 共用紅線（8A／8B／8C 都適用）
- **不建 `tailwind.config.js`／`.ts`**：Tailwind v4 色票只寫在 `globals.css` 的 `:root` ＋ `@theme inline`。
- **動畫只用 `tw-animate-css`**，不裝 `tailwindcss-animate`（v3 時代套件）。
- **後台只用 `django-unfold`**：不碰 `django-jet`／`django-suit`，不在 Next.js 重寫後台。
- **首頁不搬 jQuery／Bootstrap／Swiper**：輪播與跑馬燈用 React ＋ Tailwind 自己寫。
- **色碼先進色票**：頁面不散寫 `#c9a227`、`zinc-900` 等零散色。
- **文案中英成對**：新增文字一律同步 `messages/zh-HK.json` 與 `messages/en.json`。
- **8C 第二筆 Commit 前不刪任何舊檔。**

---

### Phase 8A：暖米白定調＋補圖標＋直式商品卡＋導入 `shadcn/ui`

**開工前**：工作區已有未提交的暖米白色票與 Navbar／Footer／字典草稿（`globals.css`、`Navbar.tsx`、`Footer.tsx`、`messages/*.json`），先看畫面核對，當作 8A 起點併入本階段 Commit，不丟掉重寫。

**改哪裡**
- `src/app/globals.css`：刪除整段 `@media (prefers-color-scheme: dark)`；`:root` 加 `color-scheme: light`；確認 `--background: #fffaf2`、`--accent: #c9a227`。
- `frontend-next/`：`npm install lucide-react`。
- `src/components/Navbar.tsx`：搜尋／收藏／購物車／會員／手機選單換成 lucide 圖標（`Search`、`Heart`、`ShoppingBag`、`User`、`Menu`）。
- `src/components/ui/Button.tsx` 與加車、結帳主按鈕：可選帶圖標（統一 `size-4`）。
- `src/components/ui/ProductCard.tsx`：`aspect-square` → `aspect-[3/4]`＋圖片加 `object-top`；同步更新列表／收藏載入骨架（`src/app/products/loading.tsx`、`src/components/FavouritesView.tsx`）與詳情頁主圖及骨架（`src/components/ProductGallery.tsx` 主圖改 `aspect-[3/4] object-top`、小縮圖維持 `aspect-square object-top`，同步 `src/app/products/[slug]/loading.tsx`），避免載入尺寸跳動與詳情頁切頭。
- `shadcn/ui`：`cd frontend-next && npx shadcn@latest init`（會新增 `components.json`、`src/lib/utils.ts` 的 `cn()`、`tw-animate-css` 等依賴，並改寫 `globals.css`）。
- 按需只裝 2～3 個：建議 `sheet`（手機側欄選單）、`dropdown-menu`（會員選單）、`skeleton`（載入骨架）。

**畫面怎麼變**
- 電腦開深色模式，網站依然是暖米白底＋暖金點綴，不再整片變黑。
- Navbar 圖標清楚一致；手機版漢堡選單改成滑出側欄。
- 商品卡變直式長方形，模特兒頭部完整不被切掉。

**避坑紅線**
- shadcn init 後**立刻 `git diff src/app/globals.css`**：保留 NOVA 色值；刪掉它加的 `.dark { ... }` 區塊；它新增的 `--card`、`--popover`、`--ring`、`--secondary` 等對映到既有暖色票，不留預設灰階。
- shadcn 的 `accent` 是「淡色 hover 底」，與本專案「暖金 accent」撞義 → 裝完元件把裡面的 `hover:bg-accent`／`focus:bg-accent` 改成 `bg-muted`，避免 hover 整片變金。
- **不裝 shadcn `button`**：它會產生 `ui/button.tsx`，macOS 不分大小寫，會與現有 `ui/Button.tsx` 撞檔；繼續復用現有 `Button.tsx`。
- init 若詢問建立 `tailwind.config` 一律拒絕；不裝 `tailwindcss-animate`。專案使用 `@tailwindcss/turbopack`（無 `postcss.config.mjs`），`npx shadcn@latest init` 後若偷生出 `postcss.config.*` 須刪掉，並立刻跑 `npm run build` 確認 `tw-animate-css` 在 Turbopack 下編譯正常。
- 新增元件後同步更新 `frontend-next/AGENTS.md` 的共用元件清單。

**階段測試**
```bash
cd frontend-next && npm run lint && npm run build
cd .. && .venv/bin/python manage.py check
```

**真人點擊驗收**
1. macOS 系統設定切「深色」→ 重整 `localhost:3000`，底色仍是暖米白。
2. 逛 `/products`：商品卡為直式 3:4，人像頭部完整。
3. 看 Navbar：搜尋／收藏／購物車／會員圖標齊全，購物車徽章數字正常。
4. DevTools 切 375px 手機寬度，點漢堡 → 側欄滑出，點連結可跳頁並自動關閉。
5. 切 `繁 / EN`，圖標旁文字與 `aria-label` 跟著切換。

**Git Commit**：`git commit -m "feat(ui): warm ivory theme, icons, portrait cards"`（shadcn 初始化可另拆 `chore(ui): init shadcn ui`）

---

### Phase 8B：還原舊版首頁靈魂（輪播＋跑馬燈＋About Nova＋直式精選）

**對照來源**：舊 `templates/pages/index.html`（只看版面與節奏，不搬程式）；排版節奏參考 `vercel/shop`（大圖主視覺 → 分類 → 品牌故事 → 商品格）。

**改哪裡**
- `src/app/page.tsx`：換掉目前寫死 `zinc` 深色漸層主視覺，依序排 4 區：輪播 → 跑馬燈 → About Nova → 精選商品。現有底部「3 格購物保障」預設保留在精選商品下方；若決定移除以純還原舊版，須同步清理 `messages/*.json` 的 `HomePage.highlights` 不留死碼。
- 新增 `src/components/HeroCarousel.tsx`（`'use client'`）：左欄商品名＋價格＋「查看詳情」，右欄直式大圖；桌機用合理高度（如 `min-h-[520px] max-h-[680px]`），不照抄舊版 `100vh`（避免加上歡迎條＋Sticky Navbar 後超出首屏）；約 3.5 秒自動換、淡入淡出、左右箭頭＋圓點、滑鼠移入暫停。資料由 `page.tsx` 用 `fetchProducts` 取前 3 筆傳入（舊版是隨機 3 筆）。
- 新增 `src/components/CategoryMarquee.tsx`：分類名來自 `fetchCategories()`，暖金字＋星形分隔，無限橫向捲動、hover 暫停；點分類 → `/products?category=slug`。
- `globals.css`：跑馬燈 `@keyframes` 與 `--animate-marquee` 寫進 `@theme`，不寫行內 `<style>`。
- About Nova：品牌標語＋一段宣言（沿用舊版文案意思）；精選商品直接用 `ProductCard`（8A 已是 3:4）。
- `messages/zh-HK.json`、`messages/en.json`：新增 `HomePage` 底下 hero／about／featured 相關鍵，中英成對。

**畫面怎麼變**
- 首頁一進來是左右分欄大輪播（手機改上下堆疊），自動換商品。
- 中段一條暖金分類跑馬燈緩緩流動，可點進分類。
- 下方 About Nova 品牌宣言＋直式精選商品格。

**避坑紅線**
- 不裝 Swiper／jQuery／Bootstrap／slick；不用 `dangerouslySetInnerHTML` 搬舊 HTML。
- 計時器在 `useEffect` cleanup 清掉；`prefers-reduced-motion` 時停用自動輪播與跑馬燈。
- 首張大圖 `next/image` 用 `loading="eager"`，其餘延遲載入；圖片 `object-top` 不切頭。
- API 失敗或沒商品時顯示 `Alert` 空狀態，首頁不能整頁崩潰。
- 分類名稱來自 DB 不翻譯，只翻區塊標題與按鈕；動態主分類僅 3～5 筆時，`CategoryMarquee.tsx` 需將陣列重複足夠組數或用雙軌 `min-w-full` 填滿，避免大螢幕 `translateX(-50%)` 斷開露白。

**階段測試**
```bash
cd frontend-next && npm run lint && npm run build
cd .. && .venv/bin/python manage.py test products
```

**真人點擊驗收**
1. 開首頁等 4 秒：左右兩欄同步換到下一個商品；滑鼠移入停住。
2. 點「查看詳情」→ 進到對應 `/products/[slug]`。
3. 跑馬燈持續流動、hover 暫停；點某分類 → 商品列表已套用該分類。
4. 切 `EN`：輪播按鈕、About Nova、精選標題都變英文。
5. 縮成手機寬度：輪播上下堆疊，沒有橫向捲軸。

**Git Commit**：`git commit -m "feat(home): restore hero carousel, marquee, about"`

---

### Phase 8C：`django-unfold` 現代後台＋最終舊檔大掃除＋全站總測試

#### 第一步：美化後台（Commit ①）

**改哪裡**
- `requirements.txt`：加 `django-unfold`（`.venv/bin/pip install django-unfold`）。
- `config/settings.py`：`'unfold'` 放 `INSTALLED_APPS` **最前面**（一定要早於 `django.contrib.admin`）；新增 `UNFOLD = {...}`：`SITE_TITLE`／`SITE_HEADER` 寫 NOVA Shop，`COLORS['primary']` 50～950 色階配暖金（格式依 unfold 官方文件，500 對應 `#c9a227`）。
- 各 `admin.py`（`products`、`orders`、`users`、`pages`）：逐一打開確認不報錯；`products`、`orders`、`users` 內的 `admin.ModelAdmin` 與 `TabularInline`／`StackedInline` 必須同步改繼承 `unfold.admin` 版本（否則內嵌規格與訂單明細會留舊表格）；`pages/admin.py` 的 `NewsletterSubscriber` 與內建 `Group` 也改用 `unfold.admin.ModelAdmin` 註冊。
- `users/admin.py` 的 `CustomUserAdmin(UserAdmin)`：同時繼承 unfold `ModelAdmin`，並改用 `unfold.forms` 的 `UserChangeForm`／`UserCreationForm`／`AdminPasswordChangeForm`，避免改密碼頁跑版。

**畫面怎麼變**
- `/admin/` 從經典藍灰變成現代側欄後台，重點色為暖金；商品／訂單／會員管理功能完全不變。

**避坑紅線**
- `'unfold'` 不在最前 → 樣式不生效。
- 只換外觀：不改 model、不產生新 migration。
- 不裝 `django-jet`／`django-suit`／`django-grappelli`，不在 Next.js 重寫後台。

#### 第二步：舊檔大掃除（Commit ②，前後台都滿意才做）

| 類別 | 可安全刪除／精簡 | 千萬要保留（別誤刪！） |
| :--- | :--- | :--- |
| **舊前端** | 舊 Vite 版 `frontend/` | `frontend-next/` |
| **舊套版檔** | `templates/`、`config/static/`（含 `.php`、jQuery、Bootstrap）、`dz.py`、`custom_context_processor.py`、`requirements.txt` 的 `django-widget-tweaks` | `media/`（商品圖片！）、`pages/models.py`＋`pages/migrations/`（電子報訂閱資料，後台仍要管） |
| **Django 設定** | `settings.py`：移除 `'widget_tweaks'`、`'custom_context_processor.dz_static'`、`'products.context_processors.navbar_categories'`、`'carts.context_processors.cart_count'`（並可刪對應 `context_processors.py`）；刪 `templates/` 後把 `TEMPLATES[0]['DIRS']` 改為 `[]`；移除指向已刪資料夾的 `STATICFILES_DIRS`、`LOGIN_REDIRECT_URL = 'pages:index'`（改 `'/admin/'` 或刪除）；清理 `CORS_ALLOWED_ORIGINS`／`CSRF_TRUSTED_ORIGINS` 裡的舊 Vite `5173`／`5174` 埠號；`urls.py`：移除舊 HTML 路由（`pages`、`products`、`accounts`、`carts`、`orders` 的 `include` 與 `subscribe/`），只留 `admin/`、`api/v1/` 與單次 `MEDIA_URL`；確認無引用後再刪各 App 舊 HTML `views.py`／`urls.py` | `django.contrib.admin`、`unfold`、`TEMPLATES` 的 `APP_DIRS: True`（後台需要）、各 App `api_views.py` 與 `config/api_urls.py` |
| **文件** | 更新 `README.md` 啟動說明 | `docs/` 兩份計劃文件 |

- 刪舊 `subscribe/` 後前台無電子報表單（後台保留 `NewsletterSubscriber` 管歷史名單）；另檢查 `config/staff_urls.py`、`config/staff_views.py` 與各 App `staff_views.py`（若不留舊 Vite 員工 API 且無測試引用，可一併清理）。
- 刪前先搜尋：`dz`、`custom_context_processor`、舊 `views` 有沒有被 `api_views.py`／`config/api_urls.py` 引用，有就先處理再刪。
- 後端測試目前全走 `api-*` 路由，不依賴舊模板；刪完若有紅燈，先查是不是誤刪 API 依賴。

#### 全站總測試（Final Verification — 全綠才算完結）
```bash
cd frontend-next && npm run lint && npm run build
cd .. && .venv/bin/python manage.py check
.venv/bin/python manage.py test
```
- 前端 `0 errors`；Django `check` 無警告、`test` 100% 通過。

**真人點擊驗收**
1. `127.0.0.1:8000/admin/` 登入 → 暖金新後台；商品、訂單、會員、電子報都能打開、編輯、儲存。
2. 後台改一筆商品價格 → 前台 `/products/[slug]` 重整看到新價格。
3. 前台中英各跑一次：首頁輪播 → 篩選 → 加車 → `0002` 拒付 → 成功下單 → `/orders`、`/dashboard` 更新。
4. 刪檔後重啟 Django：商品圖片（`/media/`）正常、`/admin/` 樣式完整。
5. `git status` 確認 `frontend-next/`、`media/` 完好無損。

**Git Commit 檢查點（務必拆兩筆）**
1. 後台美化：`git commit -m "feat(admin): modern admin with django-unfold"`
2. 舊檔清理與總驗收：`git commit -m "chore(cleanup): remove legacy django templates and old vite frontend"`
3. 推送分支至 GitHub 並發 Pull Request 合併回 `main`。
