# Gt — Colour Gamut

A visual colour-gamut tool for extracting palettes from images, building colour combinations, naming them, and exporting colour specifications.

## A product statement for iTCs

creating a problem to watch it get solved

colour is simple, hardly manmade but captured by all organisms epic and microscopic.

Humans however, have an edge on colour when it comes to selection and bias.

Gt dissolves the bias in identifying them, we identify things for ourselves and share that external identity for cultural effects.

iTCs - image to colour systems

## Dual implementation

Gt exists in two parallel forms:

- **F1 — HTML + CSS:** the original standalone implementation remains at the repository root and is preserved as the baseline.
- **HPF — React + TypeScript + Tailwind CSS:** the higher-potency implementation lives in `/hpf`, configured for shadcn/ui and the Fabrickit component registry.

HPF is an additional implementation, not a replacement for F1. It now includes local image upload and colour extraction, family filters, six-colour combination building, colour-value inspection, browser-based saved combinations, TXT and PNG exports, and HEX copying. The original remains available as the F1 baseline.

See [HPF setup and development](hpf/README.md).

## Live site

https://colourgamut.edgeone.dev/

## Project write-up

Read the full case study covering the concept, interaction model, technical direction, usability study, user feedback, iteration and UI/UX learning:

[**Gt — Colour Gamut: Project Write-Up**](WRITE-UP.md)

## Repository

https://github.com/markmakelele/Gt---Colour-Gamut
