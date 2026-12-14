<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## UI 單一資訊源（Single Source of Truth）
- **色票與字體**：一律先定義於 `src/app/globals.css` 的 `@theme` 再使用，禁止在頁面散落寫死零散色碼。
- **既有共用元件優先復用**（勿重複造輪子）：
  - 版面級：`src/components/Navbar.tsx`、`src/components/Footer.tsx`
  - 共用 UI：`src/components/ui/Button.tsx`、`src/components/ui/ProductCard.tsx`、`src/components/ui/Pagination.tsx`、`src/components/ui/Alert.tsx`、`src/components/ui/FavouriteButton.tsx`、`src/components/ui/OrderStatusBadge.tsx`、`src/components/ui/LocaleSwitcher.tsx`、`src/components/ui/sheet.tsx`、`src/components/ui/dropdown-menu.tsx`、`src/components/ui/skeleton.tsx`
  - 共用工具：`src/lib/utils.ts`（`cn()`）
- **新增元件規範**：後續新增按鈕／表單／空狀態／Toast 共用元件一律集中於 `src/components/ui/` 並同步更新此清單。
