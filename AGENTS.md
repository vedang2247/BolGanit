# BolGanit Project Guardrails

- **Stack**: React 18+, TypeScript (strict), Vite, Tailwind CSS v3, `idb`, `lucide-react`, Vitest. No Node backend.
- **Target browser**: Chrome on Android and desktop. Mobile-first UI (360px+ width).
- **Privacy & DPDP**: Roll numbers only (no child names). All data stays local in IndexedDB with a "Delete all" button.
- **Determinism**: Misconception matching is 100% deterministic TypeScript rules. Never call an LLM or external API.
- **Pedagogy**: Never show scores, grades, marks, or the word "wrong" to the child. Never show "anxious", "stressed", or diagnostic labels to the teacher—only neutral observations.
- **Zero-config boot**: Never require a `.env` file or secret keys to boot the app.
- **Typecheck**: After every change, ensure `npx tsc --noEmit` passes.
