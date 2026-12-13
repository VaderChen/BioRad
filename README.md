# BioRad · Biomimetic Space Radiator Simulator

**Let Nature Evolve the Future of Space Cooling.**

[Open the simulator](https://vaderchen.github.io/BioRad/) · [繁體中文](README.zh-Hant.md) · [Structure and validation](MODEL.md)

Explore how branching changes the fraction of thermal radiation that reaches space. This first release compares an ideal flat panel with a configurable tree. All calculations run locally in a browser worker. No account, telemetry or server-side simulation. Auto follows your browser language with English fallback. English, Traditional Chinese, Japanese and Korean can also be selected manually.

Choose a geometry, adjust its dimensions, coating and temperature, then select **Run simulation**. The initial configuration runs automatically. Drag or use the arrow keys to turn the model. Expand **Comparison** for both geometries and download the settings and results as JSON.

## Physics

The two large faces of each radiator emit diffusely at a prescribed uniform temperature. Direct heat rejection is estimated as ε σ A F (T⁴ − 2.725⁴), with σ = 5.670374419 × 10⁻⁸ in SI units. F is the area-weighted fraction of outgoing cosine-weighted rays that miss the structure. The isolated panel has F = 1. Supports and rims block rays but contribute no emission. Colors distinguish components. Coating emissivities are illustrative inputs.

Compare W/m² as well as W. The two designs share temperature and coating but can differ in area, envelope and mass. Intercepted power is excluded from direct escape. There is no reflection, thermal network, stress calculation or flight qualification. Geometry is a proposed idealization. [Detailed assumptions](MODEL.md)

## Development

Use Node.js 24 and npm. Run `npm ci`, `npm run dev`. Before contributing run `npm run lint`, `npm test`, `npm run build`, `npx playwright install chromium` and `npm run smoke`. Include a reproducible test when changing physics. GitHub Actions deploys validated main builds to Pages.

Planned work includes GPU cross-checks against the CPU solver, conduction and multiple reflections, then mass-constrained evolution and reproducible benchmarks. MIT license.
