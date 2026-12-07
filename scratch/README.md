# Scratch Workspace

Practice exercises for Tier 1, one folder per section (`t1.0/`, `t1.1/`, …) and one file per topic (`t1.1.2-closures.ts`, extra attempts `…-2.ts`).

## Rules

- **Run a file:** `node scratch/t1.x/t1.x.y-name.ts`
- **Strict checks apply:** `scratch/` is included in `tsconfig.json` and `eslint.config.js`.
- **Intentional type errors:** add `// @ts-expect-error <reason>` on the line above.
- **Intentional runtime throws:** wrap in `try { ... } catch (err) { ... }` so the rest of the file still runs.
- **Keep & commit:** `scratch/` is committed and never deleted. Only `scratch-dist/` (compiled output from `scratch/legacy/` in T1.10) is gitignored.
