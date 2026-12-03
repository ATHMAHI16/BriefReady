# BriefReady

**BriefReady** helps freelancers and small teams turn messy, incomplete client project requests (emails, chat messages, or short pings) into structured, editable draft briefs—without silently inventing unstated assumptions.

## Core Capabilities

- **Original Request Preservation & Phrase Highlighting**: Displays the exact pasted wording alongside the audit, highlighting confirmed phrases and unclear/vague terms.
- **Requirement Audit (`Confirmed` / `Unclear` / `Missing`)**:
  - **Confirmed**: Extracts explicit deliverables, page/screen counts, features, dates, budgets, tech stack, responsibilities, and acceptance criteria with exact source quotes.
  - **Unclear**: Flags subjective or unbounded wording (e.g., `"modern"`, `"simple"`, `"quickly"`, `"ASAP"`, `"a few"`, `"sleek"`).
  - **Missing**: Identifies critical project decisions not settled in the request.
- **Editable Draft Brief & Deliverables Checklist**: Pre-fills only confirmed details; marks unresolved fields explicitly as `To be confirmed`. Editing a field in the Draft Brief automatically syncs its status in the Deliverables Checklist.
- **Prioritised Client Questions**: Generates a concise, prioritised (`High`, `Medium`, `Low`) list of questions formatted for **Email** or **Chat**, with one-click copy.
- **100% Local & Private**: Runs completely client-side with zero external APIs or integrations. Recent reviews are persisted locally in `localStorage`.

## Tech Stack

- **Framework**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS v4
- **Icons**: Lucide React
- **Testing & Linting**: Vitest, React Testing Library, jsdom, oxlint

## Getting Started

```bash
npm install
npm run dev
```

### Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the local Vite development server |
| `npm run build` | Type-check (`tsc -b`) and build production bundle to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm test` | Run unit and UI integration tests with Vitest |
| `npm run lint` | Run `oxlint` static analysis |

## Known Limitations

- **Deterministic Rule-Based Engine**: Analysis in `src/engine/analyzer.ts` uses curated English-language pattern matching rather than a generative LLM. Highly unconventional phrasing or non-English requests may require manual editing in the Draft Brief tab.
- **Local Storage Persistence**: Saved reviews are stored in browser `localStorage` (`briefready_history_v1`) and are scoped to the current browser/device.
