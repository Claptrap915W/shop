# NOVA Shop 專案 AI 協作規範

1. **先核對實際檔案**：改動前先看真實檔案與 `docs/NEXTJS_ROADMAP.md`，勿假設初學者已懂原理，也勿採信未核對的舊記憶。
2. **嚴禁碰觸敏感資訊**：絕不讀取、輸出或提交 `.env`、`.env.*` 內的真實密碼與金鑰（僅可讀寫 `.env.example`）。
3. **集中共用、防低質複製**：
   - 前端 API 呼叫統一放 `frontend-next/src/lib/api.ts`，禁止在頁面重複手寫 `fetch`。
   - 共用資料型別統一放 `frontend-next/src/types/api.ts`，禁止使用 TypeScript `any`。
   - 樣式色票集中於 `globals.css`；版面級元件（如 `Navbar`、`Footer`）放 `src/components/`，小型共用 UI 放 `src/components/ui/`，優先復用不重複造輪子。
4. **拒絕死碼與硬編碼**：禁止硬寫死 `127.0.0.1` 等本機地址（改讀環境變數＋預設值）；改版時不保留多餘的舊邏輯 `fallback` 死碼。
5. **漸進遷移與驗收門檻**：Phase 1～6 保留舊 `frontend/` 與 `templates/` 不刪；每階段完成必須通過對應的 `lint` / `build` / `test` 才進下一步。
6. **止損與精簡溝通**：同一錯誤連修 2 次未解即停止硬改，先用白話回報根因與替代方案由人決策；撰寫計劃或修改摘要時採「人話＋短條列（改哪裡／畫面怎麼變／怎麼點擊驗收）」，不堆砌冗長術語或教學散文。
