# Gt — Colour Gamut / HPF

The Higher Potency Form (HPF) is the parallel React implementation of Gt.

## Dual-form architecture

- **F1** — the original standalone HTML + CSS implementation at the repository root. It remains intact and independently deployable.
- **HPF** — this directory: React + TypeScript + Vite + Tailwind CSS, configured for shadcn/ui and component registries.

The two forms coexist. HPF is not a replacement for F1.

## Development

From this directory:

```bash
npm install
npm run dev
```

## Build and type-check

```bash
npm run typecheck
npm run build
```

## shadcn/ui

The project is configured through `components.json`. UI components can be added from the HPF directory using the shadcn CLI.

Fabrickit registry alias: `@fabrickit`.

The initial HPF shell is deliberately separate from the F1 implementation. Feature parity and migration of individual interactions should happen incrementally and be validated against F1.
