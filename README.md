# BioRad · Biomimetic Space Radiator Simulator

**Let Nature Evolve the Future of Space Cooling.**

[Demo](https://vaderchen.github.io/BioRad/#demo) · [Math & physics](https://vaderchen.github.io/BioRad/#math) · [繁體中文](README.zh-Hant.md) · [Geometry and validation](MODEL.md) · [Fin benchmark](BENCHMARK.md)

BioRad explores how leaf arrangement and heat transport affect radiation to space. Calculation runs in browser workers. No account or telemetry. Auto follows your browser language with English fallback. Select English, Traditional Chinese, Japanese or Korean manually at any time.

Choose a tree or panel, select a metal and a surface finish, then run the model. The default runs automatically. Drag or use the arrow keys to rotate. Open **Math & physics** to highlight a leaf and check its generating equations, local frame, dimensions and ray count. Export JSON stores geometry in meters, the thermal graph, results, fiber assumptions and research notes. The independent fin study has its own download.

## Primary comparison at 70 °C

[Paper §§4.15–4.16](https://vaderchen.github.io/BioRad/#paper) · [Interactive results](https://vaderchen.github.io/BioRad/spine.html) · [Methods](research/SPINE.md) · [8,192 cases](research/spine/spine.csv)

At a 70 °C root and a 1.640601 kg mass cap, the 104-panel C and D arrays reach minimum simulated net power ratios of 10.267× and 10.246× against straight tubes with 100 μm foil. Against 10 μm foil the ratios fall to 2.746× and 2.750×. Coatings and deployment hardware still require experimental validation.

[Stowage and wick study](research/FURL.md) · Section 4.14 evaluates 80,000 inputs. A hypothetical 96-panel D design weighs 1.63386 kg and delivers at least 9.402×, 6.314× and 2.522× the net power of matched 100, 50 and 10 μm straight-tube controls across 32 cases. The 10× goal remains open against these controls. A uniform-wall variant saves another 4.92 g. Stowage of the headers, launch vibration and manufacturability remain unverified.

The [return tube study](research/ARTERY.md) compares 144,000 designs under a 1.6406 kg system limit at a 70 °C root. Across 32 cases, the best single-tube design with hypothetical specification D reaches 10.476× the original 100 μm straight-tube radiator and 8.667× the upgraded straight-tube control. Specification C leads against the upgraded control at 8.709×. With matched 50 and 10 μm straight-tube foils, D falls to 5.821× and 2.326×. Section 4.13 reports both comparisons. No specimen has validated the required material properties.

The [material requirements study](research/SELECTIVE.md) reaches 7.680× with the previous optical and evaporator assumptions. Hypothetical target C reaches 10.167× against the original 100 μm control and 8.385× against a 100 μm control upgraded with the same optical properties and heat transfer coefficient. No single specimen has verified the required properties at this mass. Compare both controls in the demo and Paper §4.12.

The [distributed-root study](research/COLONY.md) models ten local 70 °C sources with 0.16 m² total contact area. At 1.63785 kg the 80-panel array rejects 35.489 kW in deep space and 20.909 kW in sunlight. Its lowest ratio across four environments is 7.573× against the 100 μm reference and 1.00043× against a distributed 2 μm uniform-wall design. Only 2.75 g remain for unmodeled hardware. The demo and Paper §4.11 compare identical 64-panel arrays with one to eight loops.

The [compound frond study](research/FROND.md) predicts 30.213 kW in deep space at 1.6375 kg. Across four environments its minimum net power ratio is 6.529× against the 100 μm reference and 1.032× against a separately optimized 2 μm uniform-wall array. Each arm assumes a shared 3 g deployment unit. Only 3.1 g remain in the mass budget. See the demo and Paper §4.10.

The [two-sided study](research/BIFACIAL.md) models a 1.6393 kg, 32 m² radiator at 70 °C. Its minimum net power ratio against the original 100 μm reference is 6.058× with Earth flux split equally and direct sunlight on the front. Moving all Earth flux to the nanotube side reduces it to 4.953×. Coating properties and stowage are unverified. Explore the flux split in the demo and Paper §4.9.

The [liquid return study](research/RETURN.md) predicts a minimum 5.830× net power ratio for a 1.6380 kg, 30 m² capillary array against the original 100 μm reference. Including hardware and electricity, the twin-pump design reaches 5.643×. The minimum ratio of the capillary design to the 2 μm uniform control is 1.020×. See Liquid return at 70 °C in the demo and Paper §4.8.

The [launch support study](research/TRELLIS.md) predicts a minimum 5.688× net power ratio for a 1.6354 kg array deploying 28 m² against the original 4 m², 100 μm reference. A 2 μm uniform foil with the same support concept reaches 5.665×. Holding layout and foil thickness fixed, tapered walls add about 0.04% power and 3.32 g. Support contact and release remain untested. See Paper §4.7.

The [zoned evaporator study](research/ZONES.md) caps mass at the 100 μm reference’s modeled 1.6406 kg. The 1.6302 kg two-zone candidate delivers at least 5.236× its net power across four environments, or 1.146× against a 2 μm uniform control. The 10×, 20× and 50× goals remain open. The demo lists target loads for each environment.

The [branching array study](research/LEAF.md) compares modeled systems under a 1.668 kg budget at a 70 °C root. The 100 μm reference follows the conductive layer thickness in a [spacecraft radiator patent](https://patents.google.com/patent/EP0822139A1/en). Peak performance reaches a minimum 5.21× total power over four cases using 26 m² against 4 m². At equal area the same panels deliver 86.9–87.8% of the control. The 48-panel design with extra pressure and mass allowance reaches 4.96× and passes the combined stress test. No candidate reaches 50×. The [previous study](research/FOIL.md) and 1 mm comparisons remain available for reproduction.

## Nominal equilibrium

The radiator root defaults to **70 °C (343.15 K)**. The 54–72 °C sensitivity range follows [H100 measurements under load](https://arxiv.org/abs/2507.16781). These were GPU readings. The root is an assumed boundary and the GPU needs a temperature difference to transfer heat through a finite resistance. The [new study](research/GPU.md) recomputes all 76 cases at matching root temperatures.

## Physics

- **Single structural material.** The base, trunk, branches, joints, leaves and proposed microfibers use the same metal. Choose Al 6061-T6, Cu C11000 H01 or AISI 304. Surface finish is a separate optical assumption. Room-temperature constants are approximations across the temperature range.
- **Isothermal reference.** Both broad faces emit diffusely. Direct rejection is ε σ A F (T⁴ − 2.725⁴). F is the area-weighted escape fraction. Supports and rims block rays without emitting. Colors identify parts.
- **Conduction estimate.** A separate steady thermal network estimates finite-conductivity losses from the fixed-temperature source. Ideal contacts, direct escape, no reflected or internally redistributed radiation. Panel and tree may differ in mass and size. Tree structural strength has not been validated.
- **Leaf microfibers.** Specify number density per mm², length and diameter in μm. Identical cylindrical fibers cover both faces on a square lattice. Pitch must exceed diameter. Sidewalls add geometric area. End caps replace footprints. The local cross section and mass estimate are separate from the clean-leaf power model. Fiber shadowing, temperature gradients and attachment strength remain open research questions.
- **Inactive research inputs.** Composite matrix, reinforcement, volume fraction, layup, material mapping, anisotropic conductivity, porosity, joints, fiber distribution, orbit, aging, loads and limits are saved in the JSON research block only. Blank entries remain null. No composite mixing rule is assumed.

The solid-fin model falls short of 50×. The temperature-linked tapered-fin benchmark screens bending and compares both W/kg and equal-mass power. Its results do not represent the 3D tree.

## Development

Use Node.js 24 and npm. Run `npm ci` and `npm run dev`. Before contributing run `npm run lint`, `npm test`, `npm run build`, `npx playwright install chromium` and `npm run smoke`. Include reproducible validation for physics changes. GitHub Actions deploys validated main builds to Pages. MIT license.

## Morphologies and evidence

Choose a spiral tree, rosette, fan, recursive fractal or the reference panel. Fractal depth and branch length ratio control a finite binary tree with alternating split planes and conserved junction cross section. [Research sources](REFERENCES.md) distinguish botanical inspiration from thermal evidence. [Reproduce the 21,714-case parameter study](research/README.md).

## Geometry selector

One grouped menu now holds 11 geometries. The six additional options are spiral aloe, fern frond, radial needles, ginkgo veins, beetle elytron and butterfly scales. Their mathematical constructions and heat paths are described in [MODEL.md](MODEL.md). The elytron is a ribbed sandwich panel. Its cutaway hides part of the skin only for display.

[Sandwich study](research/ELYTRON.md) compares specific rejection and equal-mass power separately. In the 350 K aluminum reference case, the lightweight design achieves about 1.84× W/kg but rejects fewer total watts than the uniform fin. The equal-mass candidate achieves about 1.18× power. These are numerical screening results. The sandwich design falls short of 50×.

## Research paper

[Read or print the paper](https://vaderchen.github.io/BioRad/#paper) · [Parallel-vein verification](research/VEINS.md)

In the archived 350 K run, the 33.14 g thin-film heat-pipe module predicts 58.69× specific heat rejection and 1.166× total power in deep space. Nominal gains span 56.03–61.50× in W/kg. Reducing initial emittance by 0.05 brings the aged sunlit case down to 48.96×. The coating, thermal contacts and equal-mass array integration remain unverified.

## Return-flow dissipation and pump heat

The [demo](https://vaderchen.github.io/BioRad/#demo) now includes a fixed-flow pump sensitivity calculation. [Paper §4.2](https://vaderchen.github.io/BioRad/#paper) and the [heat balance](research/RIBS.md) distinguish internal dissipation from electrical input. At 70 °C, a 23.823 g passive module predicts 474.62 W in deep space versus 318.64 W for the 1.668 kg aluminum reference. That gives 1.490× total power and 104.29× specific power. The minimum across four environments is 102.07× in W/kg. Equal-mass arrays remain unverified. See [data and limitations](research/GPU.md).
