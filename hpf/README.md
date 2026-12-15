# Gt — Colour Gamut / HPF

The Higher Potency Form is the working React + TypeScript implementation. The original F1 single-file HTML + CSS version remains at the repository root.

## Working features

- Image input by file picker or drag-and-drop (browser-supported image formats, up to 20 MB).
- Local image analysis using the Canvas API and a lightweight k-means colour extraction pass.
- Extracted colour swatches, family filters, HEX labels and percentage estimates.
- Select and deselect up to six colours per combination.
- Per-colour RGB, HSL, CMYK and nearest screen-reference Pantone approximation.
- Suggested combination names.
- Save combinations to browser localStorage; load and delete saved combinations.
- Export colour specifications as TXT, export a palette strip as PNG, and copy HEX values.
- Responsive layout and light/dark appearance.

## Run

```bash
npm install
npm run dev
```

## Build and preview

```bash
npm run typecheck
npm run build
npm run preview
```

## Colour accuracy

HEX, RGB and HSL values are derived from the extracted sRGB samples. CMYK is a mathematical conversion, not a printer-profile conversion. Pantone values are nearest matches against a small embedded screen-reference list; they are approximations, not licensed Pantone matching data. Verify production colours against a physical guide and the relevant output profile.

## Privacy

Image processing happens locally in the browser. The image is not sent to a remote service. Saved combinations use browser localStorage on the current device/browser.

## shadcn/ui and Fabrickit

The project remains configured through `components.json` for shadcn/ui and the Fabrickit registry alias. The current interface uses React components and Tailwind CSS, with bespoke layout styling.
