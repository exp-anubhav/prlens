# 🛡️ PRLens — Open-Source PR Readiness Auditor

> Audit any public GitHub Pull Request in **5 seconds** across a deterministic **100-point rubric** and generate copy-ready mentor review comments — zero login, zero backend required.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-10b981?style=for-the-badge&logo=vercel&logoColor=white)](https://prlens-ruddy.vercel.app/)
[![React](https://img.shields.io/badge/React-19-0f172a?style=for-the-badge&logo=react&logoColor=38bdf8)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-Fast%20Build-0f172a?style=for-the-badge&logo=vite&logoColor=a855f7)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-v4-0f172a?style=for-the-badge&logo=tailwindcss&logoColor=38bdf8)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-0f172a?style=for-the-badge)](./LICENSE)

---

## Why PRLens?

During open-source programs like **Social Winter of Code (SWoC)**, mentors and maintainers lose **10–15 minutes per Pull Request** repeating the same triage feedback — missing issue links, vague titles, empty descriptions, oversized diffs, or unresolved merge conflicts.

**PRLens** cuts initial PR triage down to **5 seconds**:
* **For Contributors:** Self-check your PR before requesting a review and copy a clean PR description template in one click.
* **For Mentors & Maintainers:** Instantly score incoming PRs and copy a polite, structured Markdown review checklist listing only what needs fixing.

---

## Key Features

* **Zero-Login GitHub REST API Integration:** Paste any public PR URL (`https://github.com/owner/repo/pull/123`) or shorthand (`owner/repo#123`) — everything runs client-side in your browser.
* **100-Point Readiness Score & SVG Gauge:** Color-coded visual score ring (`Ready for Review`, `Minor Fixes Needed`, `Not Ready`) paired with a 6-check diagnostic breakdown.
* **Actionable Copyable Markdown:** Switch between an auto-generated **GitHub Review Comment** (checkboxes for failed/warning checks only) and a **Clean PR Template**, with one-click copy.
* **Instant Offline Demo Presets:** Test both a passing PR (`100/100`) and a needs-work PR (`10/100`) immediately without hitting GitHub's API.
* **1-Click Live GitHub PR Sampler:** Dynamically fetches a real public Pull Request from `vitejs/vite` so reviewers can verify live API scoring in a single click.
* **Optional In-Memory GitHub Token:** Expandable PAT field raises GitHub's API quota from `60` to `5,000` requests/hour — kept strictly in React state and **never** saved to `localStorage`.
* **Recent Audits History:** Automatically remembers your last 4 audited live PRs locally for quick re-checks.
* **Edge-Case Hardened:** Gracefully handles `404` private/invalid PRs, `403` rate limits, already-merged PRs, pending mergeability checks (`mergeable: null`), deleted fork repositories, and PRs with 100+ changed files.

---

## 100-Point Scoring Rubric

| Check | Weight | Pass Criteria | Partial / Fail Conditions |
| :--- | :---: | :--- | :--- |
| **Linked Issue** | `20` | Body includes a closing keyword (`Fixes #`, `Closes #`, `Resolves #`) | `0` if no linked issue keyword is found |
| **Description Quality** | `20` | PR body has at least `80` characters of context | `10` if under 80 chars · `0` if empty |
| **Diff Size & Scope** | `20` | `≤ 400` total changed lines and `≤ 12` files | `10` if `≤ 800` lines & `≤ 20` files · `0` if larger |
| **Merge Readiness** | `20` | Open with no merge conflicts, or already cleanly merged | `15` while GitHub computes · `10` if Draft · `0` if conflicts exist |
| **Title Clarity** | `10` | Uses a conventional prefix (`feat:`, `fix:`, `docs:`, etc.) or `≥ 15` non-generic chars | `0` for vague titles like `"update files"` |
| **Tests & Verification Proof** | `10` | Diff includes test/spec files OR body includes testing notes, checkboxes, or screenshots | `0` if neither tests nor verification proof appear |

---

## Tech Stack & Project Structure

* **Frontend:** React, Vite, Tailwind CSS v4, Lucide React
* **Data Source:** GitHub REST API v3 (`/repos/{owner}/{repo}/pulls/{number}` & `/files`)
* **Deployment:** Vercel

```text
prlens/
├── docs/
│   └── preview.png               # Dashboard screenshot
├── src/
│   ├── components/
│   │   ├── ActionOutputCard.jsx  # Review comment & PR template tabs + copy
│   │   ├── AuditChecklist.jsx    # 6-item pass/warn/fail breakdown
│   │   ├── PRSnapshot.jsx        # PR metadata, author, branches, diff stats
│   │   └── ScoreGauge.jsx        # Circular 0–100 SVG progress gauge
│   ├── data/
│   │   └── demoPRs.js            # Offline passing & needs-work demo payloads
│   ├── services/
│   │   └── githubApi.js          # GitHub API client, live PR sampler & error handling
│   ├── utils/
│   │   ├── auditPR.js            # Deterministic 100-point scoring engine
│   │   ├── markdownGenerator.js  # Mentor review comment & PR template builder
│   │   └── urlParser.js          # Full URL & shorthand (owner/repo#123) parser
│   ├── App.jsx                   # Main dashboard, state, PAT toggle & recent history
│   └── index.css                 # Tailwind v4 setup & dark theme defaults
├── LICENSE
└── package.json

** Run Locally
Bash
# 1. Clone the repository
git clone [https://github.com/exp-anubhav/prlens.git](https://github.com/exp-anubhav/prlens.git)
cd prlens

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
Open http://localhost:5173 in your browser. To verify a production build, run npm run build.

** Built With Codex
Built and iteratively refined using OpenAI Codex as part of the SWoC Onboarding Challenge — including modular scoring architecture, lucide-react icon compatibility debugging, dynamic live PR sampling, stale-error state cleanup, and mobile responsiveness polish.

** Author & License
Created by Anubhav Bansal (@exp-anubhav).

Released under the MIT License.
