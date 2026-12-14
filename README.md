# Kodebitx Week 2 — Onboarding Wizard

A three-step workspace signup flow built with Next.js 15 App Router, React 19, TypeScript, and Zod 4.

## Run locally in VS Code

1. Open this project folder in VS Code.
2. Open **Terminal → New Terminal** and run:

   ```bash
   npm install
   npm run dev
   ```

3. Open [http://localhost:3000/onboarding](http://localhost:3000/onboarding) in Chrome. You can also use **Run and Debug → Open onboarding in Chrome** after the dev server is running.

Use **Ctrl+C** in the terminal to stop the server.

## Project structure

- `app/onboarding/page.tsx` reads and validates the current step on the server.
- `app/onboarding/actions.ts` validates each submission again before moving forward.
- `app/onboarding/wizard.tsx` handles the interactive form, instant feedback, and URL state.
- `components/fields.tsx` contains accessible text, select, radio, and checkbox fields.
- `lib/schema.ts` defines the shared Zod schemas; `lib/wizard.ts` handles form values, navigation, and validation.

## Checks

```bash
npm run lint
npm run typecheck
npm run build
```

The form is a front-end demo: workspace details are validated, but are not saved to a database or account service.
