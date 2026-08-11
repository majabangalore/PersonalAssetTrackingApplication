# Gold Holdings & Locker Inventory Manager
## Detailed Application Description & Technical Architecture Document

---

## 1. Overview & Key Capabilities (What the App Does)

The **Gold Holdings Inventory Manager** is a full-stack web application designed for cataloguing physical gold investments, tracked grammage, retained tax bills/invoices, unrealized market gains, and bank locker storage assignments.

### Key Functional Features:
- **AI-Powered Bill & Invoice OCR Scanner**:
  - Leverages Google's **Gemini 3.6 Flash** model (`@google/genai` SDK) to scan photos of paper receipts, tax invoices, and Hallmark certificates.
  - Automatically extracts jeweler merchant name, invoice date, bill number, gross and net gold weight (in grams), purity (24K, 22K, 18K, 14K), gold rate paid, making/craftsmanship charges, GST taxes, and total cost basis.
  - Direct integration allows users to review AI-filled fields before adding items to their permanent inventory.
- **Dynamic Portfolio Analytics Dashboard**:
  - Computes total gold holding weight (gross vs. pure gold), total cost basis paid, current market value based on live spot rates, and total unrealized Profit & Loss (P&L amount and percentage).
  - Interactive distribution charts powered by **Recharts** showing gold allocation by **Purity** (24K Bullion vs. 22K Jewelry vs. 18K/14K) and **Locker/Vault Location**.
- **Gold Holdings Catalog (Grid & Table Views)**:
  - Supports filtering by karat purity, item category (Coins, Bars, Necklaces, Bangles, Rings, etc.), and assigned bank safe/locker.
  - Includes quick search across titles, jeweler names, HUID hallmark serial numbers, and invoice IDs.
  - Retains full digital copies of uploaded purchase invoices attached directly to each record for tax and insurance audit readiness.
- **Bank Locker & Vault Management**:
  - Multi-vault tracking for bank lockers, private safes, or home security locations.
  - Tracks branch addresses, key access codes/notes (with eye toggle hide/reveal security), total gold weight stored per locker, and individual item mappings.
- **Adjustable Market Rates & Currency Options**:
  - Live market spot rate adjustment for 24K, 22K, 18K, and 14K gold per gram.
  - Supports multiple global currencies (₹ INR, $ USD, £ GBP, € EUR, A$ AUD, C$ CAD, etc.) with automatic unit cost conversion.
- **Data Export & Portability**:
  - Export catalog records to formatted **CSV files** (compatible with Excel and Google Sheets) or **JSON backups**.
  - One-click "Copy for Google Sheets" formatting.

---

## 2. Technical Architecture & System Design

The application follows a full-stack, single-container architecture combining an **Express** backend proxy server with a **Vite + React 19** Single Page Application frontend.

```
┌────────────────────────────────────────────────────────────────────────┐
│                        CLIENT BROWSER (Vite SPA)                        │
│                                                                        │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────────┐  │
│  │   DashboardView  │  │  InventoryView   │  │    LockersView       │  │
│  └────────┬─────────┘  └────────┬─────────┘  └──────────┬───────────┘  │
│           │                     │                       │              │
│  ┌────────┴─────────────────────┴───────────────────────┴───────────┐  │
│  │  State Management & Persistence (React Hooks + LocalStorage)      │  │
│  └──────────────────────────────┬───────────────────────────────────┘  │
│                                 │ Base64 Image Payload                  │
└─────────────────────────────────┼──────────────────────────────────────┘
                                  │ HTTP POST /api/scan-bill
┌─────────────────────────────────▼──────────────────────────────────────┐
│                    EXPRESS BACKEND SERVER (Node.js)                    │
│                                                                        │
│  ┌──────────────────────────┐         ┌─────────────────────────────┐  │
│  │ /api/scan-bill Endpoint  ├────────►│  GoogleGenAI SDK Client     │  │
│  └──────────────────────────┘         └──────────────┬──────────────┘  │
│                                                      │                 │
└──────────────────────────────────────────────────────┼─────────────────┘
                                                       │ HTTPS API Request
                                                       │ (Gemini 3.6 Flash)
                                                       ▼
                                      ┌─────────────────────────────────┐
                                      │  Google Gemini API Service      │
                                      │  (JSON Structured Output)       │
                                      └─────────────────────────────────┘
```

### 2.1 Backend Architecture (`server.ts`)

- **Framework**: Express v4 running on Node.js.
- **Server Responsibilities**:
  1. **Proxy for Gemini AI API**: Exposes `/api/scan-bill` endpoint to handle multipart image payloads up to 25MB (`express.json({ limit: "25mb" })`). Keeps the sensitive `GEMINI_API_KEY` environment variable strictly on the server side.
  2. **Structured Vision Processing**: Calls `@google/genai` using the `gemini-3.6-flash` model with `responseMimeType: "application/json"` and strict `responseSchema` validation for consistent OCR parsing.
  3. **Development & Production Middleware**: Uses Vite middleware during development for hot module handling and serves compiled static assets from `dist/` in production builds.

### 2.2 Frontend Architecture (`/src`)

- **Framework**: React 19 with Vite 6 build engine.
- **Styling & UI Design**:
  - Tailwind CSS v4 with a **Clean Minimalism** design system (`slate-50` light canvas, crisp neutral borders, high-contrast dark text, and subtle warm amber/emerald accents).
  - Lucide React icons for intuitive visual indicators.
- **Data Visualizations**:
  - **Recharts** (`PieChart`, `BarChart`, `ResponsiveContainer`, `Cell`, `Tooltip`, `Legend`) for real-time asset allocation and weight breakdown charts.
- **Component Hierarchy**:
  - `App.tsx`: Main state orchestrator managing inventory items, locker definitions, spot gold rates, active view tabs, and modal triggers.
  - `Navbar.tsx`: Global navigation header with view switching, spot rate ticker, scan modal trigger, and currency selector.
  - `DashboardView.tsx`: Analytics overview featuring total portfolio metrics, profit/loss trackers, purity breakdown charts, and top holdings.
  - `InventoryView.tsx`: Main catalog display supporting grid card layouts and tabular views with search and multi-tag filtering.
  - `LockersView.tsx`: Bank safe and locker directory with confidential access notes toggles.
  - `ScannerModal.tsx`: Dual-mode (camera camera feed or file upload drag-and-drop) receipt capture modal communicating with `/api/scan-bill`.
  - `AddEditGoldModal.tsx`: Form for cataloguing items with automatic cost calculations and locker assignments.
  - `ItemDetailModal.tsx`: Complete item inspector with retained receipt image preview, weight specs, and print-ready layout.

### 2.3 Build & Deployment Pipeline

- **Bundling Strategy**:
  - Dev server executed via `tsx server.ts` on port 3000.
  - Production build via `vite build` for frontend assets, combined with `esbuild server.ts --bundle --platform=node --format=cjs` to bundle the backend server into a self-contained `dist/server.cjs` file.
- **Start Command**:
  - Executed via `node dist/server.cjs`.

---

## 3. Technology Stack Summary

| Layer | Technology / Library | Purpose |
|---|---|---|
| **Runtime & Server** | Node.js, Express, `tsx`, `esbuild` | Backend server, API proxy, static asset handler |
| **AI Vision Engine** | `@google/genai` (Gemini 3.6 Flash) | Structured bill/invoice OCR & data extraction |
| **Frontend Framework** | React 19, TypeScript | Component architecture & state management |
| **Build Tooling** | Vite 6 | Rapid module bundler and dev server |
| **Styling & Icons** | Tailwind CSS v4, `lucide-react` | Clean minimalist layout & UI icon set |
| **Charting** | Recharts | Interactive pie and bar charts for asset allocation |
| **Data Persistence** | Browser LocalStorage + Export (CSV/JSON) | Client-side record storage & backup capabilities |
