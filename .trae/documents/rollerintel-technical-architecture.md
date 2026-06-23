## 1. 架構設計
```mermaid
flowchart LR
    A["React + Vite 前端"] --> B["React Router 路由層"]
    B --> C["頁面與元件層"]
    C --> D["工具函式與常數層"]
    C --> E["Supabase Client"]
    E --> F["Supabase PostgreSQL"]
    A --> G["Vercel 託管"]
    C --> H["公開 Logo CDN"]
```

## 2. 技術說明
- 前端：React 18 + TypeScript + Vite + Tailwind CSS
- 路由：`react-router-dom`
- 多語言：`i18next` + `react-i18next`
- 圖表：`recharts`
- 資料庫：Supabase PostgreSQL + `@supabase/supabase-js`
- QR Code：`qrcode.react`
- 圖示：`lucide-react` 為主，幣種 Logo 使用公開 CDN
- 託管：Vercel

## 3. 路由定義
| 路由 | 用途 |
|------|------|
| `/` | 預設導向 Calculator |
| `/calculator` | 收益試算、升級比較、回報寫入 |
| `/coins-to-mine` | 各幣種每日收益排序 |
| `/league-power` | 15 級聯賽算力分佈圖表 |
| `/about` | 專案介紹與資料來源說明 |
| `/tip-me` | 錢包地址、複製按鈕、QR Code |

## 4. API 定義
前端以 Supabase JS Client 直接寫入 `power_reports`。如需在 Vercel 上補充保護或資料清理，可新增 `api/` 目錄下的伺服器函式，但本階段先以前端 + Supabase 為主。

### 4.1 TypeScript 資料型別
```ts
export type LeagueName =
  | "Bronze I"
  | "Bronze II"
  | "Bronze III"
  | "Silver I"
  | "Silver II"
  | "Silver III"
  | "Gold I"
  | "Gold II"
  | "Gold III"
  | "Platinum I"
  | "Platinum II"
  | "Platinum III"
  | "Diamond I"
  | "Diamond II"
  | "Diamond III";

export interface PowerReportInsert {
  league: LeagueName;
  personal_power: number;
  network_power: number;
  estimated_daily_total: number;
  locale: "zh-TW" | "en" | "es" | "pt";
  created_at?: string;
}
```

### 4.2 Supabase 寫入行為
| 動作 | 說明 |
|------|------|
| `insert power_reports` | Calculator 點擊計算後寫入本次聯賽與算力資料 |
| `select power_reports` | 後續可擴充用於統計真實眾包算力資料 |

## 5. 伺服器架構圖
本專案初期不建立獨立 Express 後端，以 Vercel 靜態前端搭配 Supabase 作為資料層。若未來需要驗證、快取或批次清洗資料，可新增 Vercel Serverless Functions。

```mermaid
flowchart TD
    A["UI 互動"] --> B["頁面邏輯與計算函式"]
    B --> C["Supabase Client"]
    C --> D["power_reports 資料表"]
```

## 6. 資料模型
### 6.1 資料模型定義
```mermaid
erDiagram
    POWER_REPORTS {
        uuid id
        text league
        numeric personal_power
        numeric network_power
        numeric estimated_daily_total
        text locale
        timestamptz created_at
    }
```

### 6.2 資料定義語言
```sql
create extension if not exists "pgcrypto";

create table if not exists public.power_reports (
  id uuid primary key default gen_random_uuid(),
  league text not null,
  personal_power numeric not null check (personal_power > 0),
  network_power numeric not null check (network_power > 0),
  estimated_daily_total numeric not null default 0,
  locale text not null check (locale in ('zh-TW', 'en', 'es', 'pt')),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists power_reports_league_idx
  on public.power_reports (league);

create index if not exists power_reports_created_at_idx
  on public.power_reports (created_at desc);

alter table public.power_reports enable row level security;

grant select, insert on public.power_reports to anon;
grant select, insert on public.power_reports to authenticated;

create policy "anon_can_insert_power_reports"
on public.power_reports
for insert
to anon
with check (
  personal_power > 0
  and network_power > 0
  and locale in ('zh-TW', 'en', 'es', 'pt')
);

create policy "auth_can_insert_power_reports"
on public.power_reports
for insert
to authenticated
with check (
  personal_power > 0
  and network_power > 0
  and locale in ('zh-TW', 'en', 'es', 'pt')
);

create policy "anon_can_read_power_reports"
on public.power_reports
for select
to anon
using (true);

create policy "auth_can_read_power_reports"
on public.power_reports
for select
to authenticated
using (true);
```

## 7. 資料與常數策略
- `src/constants/rewards.js` 儲存區塊時間、每日區塊數與 15 級聯賽獎勵常數。
- `src/constants/leagues.ts` 儲存聯賽排序、聯賽算力分佈與升級對應關係。
- `src/constants/tipWallets.ts` 儲存不同鏈錢包地址與 QR Code 來源字串。
- 真實眾包資料與靜態預設資料並存；圖表初期使用預設算力，後續可混合 Supabase 聚合數據。

## 8. 部署與環境變數
- 前端部署於 Vercel，需加入 SPA rewrite 設定，避免刷新後 404。
- Supabase 連線資訊使用 `.env` 內的 `VITE_SUPABASE_URL` 與 `VITE_SUPABASE_ANON_KEY`。
- 因使用前端 Supabase Client，僅能使用 `anon` key，不可將 service role key 放入前端。
- 依使用者要求，實作至需要環境變數時，需主動請使用者提供 Supabase 連線資訊。
