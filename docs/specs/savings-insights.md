# Savings Insights — build spec

Read-only derived insight cards over existing expense commitments. No new dependency, no AI/Sarvam call, no Supabase migration, no change to `js/expenses.js` exports.
## Insights to compute
1. **Top category this month vs last month** — highest `sumByCategory` this month plus % change against the same category last month.
2. **Average daily spend** — month total ÷ days elapsed this month (not days in month), rounded to ₹1.
3. **Days left in budget** — remaining budget ÷ average daily spend; `exhausted` when spent ≥ budget, `set: false` when no budget.
4. **Biggest single expense** — largest amount this month (title, category, amount, date).
5. **Recurring payments due** — recurring expenses with next due date inside the next 7 days, soonest first.
6. **Savings goal progress** — saved ÷ goal as %, plus amount remaining.
## Data needed
- `commitments` rows: `kind = 'expense'`, `amount`, `category`, `due_at` (fallback `created_at`), `title`, `status`.
- Recurring flag: `meta.recurring` (`'monthly' | 'weekly'`) + `meta.next_due`. No dedicated column exists, so a missing flag means non-recurring.
- Budget: existing `localStorage` key `ds_budget_<workspaceId>` (reuse the reader in `js/app.js`).
- Savings goal: no store exists in the repo today — add `ds_goal_<workspaceId>` (numeric rupees) beside the budget key.
## Pure functions — `js/insights.js` (no DOM; imports only from `./expenses.js`)
```js
export function topCategory(list, now = new Date())               // { category, total, prevTotal, deltaPct } | null
export function averageDailySpend(list, now = new Date())         // number
export function daysLeftInBudget(spent, budget, now = new Date()) // { set, days, exhausted }
export function biggestExpense(list, now = new Date())            // { id, title, amount, category, date } | null
export function recurringDue(list, now = new Date(), days = 7)    // [{ id, title, amount, daysUntil }]
export function savingsGoalProgress(goal, saved)                  // { set, pct, remaining }
export function buildInsights(commitments, opts = {})             // opts { budget, goal, saved, now } -> [{ key, value, params }]
```
Rules: reuse `monthlyTotal`, `sumByCategory`, `budgetStatus`, `dateKey`; skip non-numeric/≤0 amounts; never mutate inputs; money rounded to 2 decimals.
## Where it shows
- **Money page card** — new "ખર્ચની સમજ" card rendered in `renderMoney()` (`js/app.js`), directly under the budget card; one row per insight, each row `t(key, params)`.
- **Reports page** — no reports page exists in the repo today; add a "રિપોર્ટ" section to `money.html`'s rendered content listing the same six insights for the selected month plus the category breakdown. Same `buildInsights()` output, no separate logic.
## i18n keys (add to all 11 files in `i18n/`; the i18n test requires identical key sets)
```
ins_title: ખર્ચની સમજ
ins_top_category: સૌથી વધુ ખર્ચ: {cat}
ins_top_category_up: ગયા મહિના કરતાં {pct}% વધારે
ins_top_category_down: ગયા મહિના કરતાં {pct}% ઓછું
ins_top_category_new: ગયા મહિને આ કેટેગરીમાં ખર્ચ નહોતો
ins_avg_daily: રોજનો સરેરાશ ખર્ચ
ins_days_left: આ ગતિએ બજેટ {days} દિવસ ચાલશે
ins_days_left_over: બજેટ પૂરું થઈ ગયું
ins_days_left_unset: બજેટ સેટ કરો
ins_biggest: સૌથી મોટો એક ખર્ચ
ins_recurring_due: આવનારી આવર્તક ચુકવણી
ins_recurring_none: કોઈ આવર્તક ચુકવણી બાકી નથી
ins_goal_progress: લક્ષ્ય પ્રગતિ
ins_goal_left: લક્ષ્ય સુધી {amt} બાકી
ins_goal_unset: લક્ષ્ય સેટ કરો
```
## Tests — `tests/insights.test.js` (node:test + assert/strict, style of `tests/expenses.test.js`)
1. `topCategory` returns the largest category this month with `deltaPct` vs the same category last month; `null` for an empty month.
2. `averageDailySpend` on day 10 with ₹1,000 spent returns 100 (elapsed days, not 31).
3. `daysLeftInBudget(1200, 2000, day 10)` = 8 days; spent ≥ budget → `exhausted: true`; budget 0 → `set: false`.
4. `biggestExpense` picks the largest amount, ignoring other months and non-numeric amounts.
5. `recurringDue` returns only `meta.recurring` rows whose `meta.next_due` is within 7 days, sorted by `daysUntil`; `[]` when none.
6. `savingsGoalProgress(10000, 2500)` = `{ set: true, pct: 25, remaining: 7500 }`; goal 0 → `set: false`; `buildInsights` does not mutate its input.
