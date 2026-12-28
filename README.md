# OpsPulse – Operations Performance & MIS Dashboard (Sam Tech Builds)
Live demo: https://opspulsemis.netlify.app/ · all data is fictional.

## What's new in v2
- **Operations-control look**: a dark navy and slate theme with cyan signals, using the Inter and IBM Plex Mono fonts (both bundled with the app).
- **Scope bar**: choose a period (30/90/180 days or all), a department and a priority. KPIs show the change against the previous period.
- **Overview**: throughput vs backlog, open work by age, SLA by department against your goal, rule-based signals and a department scorecard.
- **SLA & Aging**: per-priority targets, a department × priority heatmap, the SLA trend, an at-risk list (open items close to breaching) and recent breaches.
- **Teams**: department cards and a sortable employee table.
- **MIS Reports**: a monthly MIS pack (pick a month; Print/PDF, an Excel workbook or CSV).
- **Settings**: organisation name, on-time goal, SLA hours per priority, JSON backup and restore, and demo data controls.

React + Vite + TypeScript + Tailwind + Recharts + Lucide + PapaParse + SheetJS. Data lives in browser localStorage (`opspulse-v1`). No backend or API keys.

## Run
    npm install
    npm run dev       # http://localhost:5173
    npm run build     # typecheck + production build to dist/
    npm test          # regenerates sample files, then runs 35 logic tests + 17 analytics tests

## Using it
1. **Overview** opens with 120 fictional sample records. KPI cards, six charts and insights all follow the filter bar (Apply / Clear; date filter = created date).
2. **Import**: upload CSV/XLSX → preview + detected columns → map columns (auto-detected from common header names) → validate → review rejected rows (downloadable CSV) and duplicate IDs → import. Choose *Replace existing data* or append. Samples in `public/samples/` (clean CSV, XLSX, and a messy CSV with different headers, 5 invalid rows and 2 duplicates).
3. **Records**: search, filter, sort, paginate, view/add/edit/delete, export filtered CSV.
4. **Reports**: summary, department and employee tables, insights; CSV, Excel and print.
5. **Import page → Data management**: Restore Sample Dataset, Clear All Data (both confirmed).

## Calculation rules
- Completed = status Completed **and** a completed date (rows without one are rejected, never counted).
- Overdue = not completed and due date earlier than today.
- SLA compliance = among Completed records with both an SLA target and resolution time, share where resolution ≤ target. No eligible records → "n/a".
- Avg resolution = mean resolution hours of completed records (if blank, derived as days from created→completed × 24).
- Divisions by zero return 0 (or n/a for SLA). Insights are fixed rules with stated thresholds (≥1.5× average open workload, 30-day vs prior 30-day completion), not AI.
- Duplicate = a Record ID already stored or repeated in the file; skipped and reported.

## Deploy
Static Vite build — build command `npm run build`, output `dist`. Deployed on Netlify from this repo; `public/_redirects` handles SPA routing.

## Limitations
Only the first sheet of a workbook is read; dates accepted as ISO, dd/mm/yyyy and Excel serials (mm/dd/yyyy is not supported); single JS bundle (~1.1 MB, 335 kB gzip) because of SheetJS.
