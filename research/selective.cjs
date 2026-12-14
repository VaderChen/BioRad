// 固定鋁基材、背面絨毛及整機邊界，反算向陽面的性能需求。
const { selected } = require("./colony.json");
const { layout, solve } = require("./colony.cjs");
const { sample } = require("./leaf-array.cjs");
const { panel } = require("./trellis.cjs");
const { forest, finish } = require("./bifacial.cjs");
const { ref } = require("./zones.cjs");
const stock = { alpha: 0.16, epsilon: 0.76, film: 20000 };
const scenarios = {
	stock,
	moderate: { alpha: 0.13, epsilon: 0.83, film: 40000 },
	high: { alpha: 0.13, epsilon: 0.9, film: 60000 },
	stretch: { alpha: 0.13, epsilon: 0.95, film: 100000 },
	both: { alpha: 0.1, epsilon: 0.95, film: 100000, back: 0.95 },
};
function skin(t, p, mesh, x = {}) {
	const d = {
		...t.design,
		alpha: p.alpha,
		epsilon: p.epsilon,
		coat: p.coat ?? t.design.coat,
	};
	return panel(
		finish(d, t.coverage, x.albedo ?? 0.5, x.solar ?? 0, {
			...forest,
			epsilon: p.back ?? forest.epsilon,
		}),
		mesh,
	);
}
function run(t, p, mesh = 64, x = {}, r = skin(t, p, mesh, x)) {
	const z = solve(t, mesh, { ...x, film: p.film }, r);
	if (
		!z ||
		z.part.sag +
			z.part.sheetSag +
			z.part.shift +
			2 * t.design.R +
			forest.height >
			0.004
	)
		return;
	return z;
}
function search(steps, name) {
	const p = scenarios[name],
		base = selected.taper;
	const seeds = [base, selected.light, selected.specific, selected.sturdy];
	const pool = [];
	for (const count of [110, 120, 130, 140, 150, 160, 170, 180])
		for (const R of [300, 325, 350, 375, 400])
			for (const a of [70, 75, 80, 85])
				for (const h of [1.25, 1.5, 1.75, 2]) {
					if (count * R * 2 > 200000) continue;
					for (const tip of [2, 2.25, 2.5, 2.75, 3]) {
						const design = {
							...base.design,
							count,
							R: R / 1e6,
							h: h / 1e6,
							a: a / 1e6,
							tip: tip / 1e6,
							root: (1.15 * tip) / 1e6,
						};
						const r = skin({ ...base, design }, p, 8);
						if (r.part.usage > 0.98) continue;
						if (r.part.mass <= 0.011) pool.push({ r, design });
						break;
					}
				}
	const best = {},
		bins = {};
	function save(key, t, v) {
		if (!best[key] || v > best[key].v) best[key] = { t, v };
	}
	function test(t, r) {
		const z = run(t, p, 8, {}, r);
		if (
			!z ||
			z.results[0].capUse > 0.775 ||
			z.results[0].headroom < 3150 ||
			z.results[0].returnK < 318.25
		)
			return;
		bins[z.n] = (bins[z.n] ?? 0) + 1;
		save("peak", t, z.gain);
		save("n" + z.n, t, z.gain);
		save("specific", t, z.gain / z.total);
		if (z.gain > 10.005) save("light", t, -z.total);
		if (z.total <= ref.total - 0.05) save("reserve", t, z.gain);
	}
	for (const t of seeds) test(t, skin(t, p, 8));
	for (let i = 1; i <= steps; i++) {
		const pick = (b, a) => a[Math.floor(sample(i, b) * a.length)];
		const { r, design } = pick(2, pool);
		const { copies, widths } = pick(3, [
			{ copies: 10, widths: [2] },
			{ copies: 11, widths: [2] },
			{ copies: 12, widths: [2] },
			{ copies: 7, widths: [1, 2] },
			{ copies: 5, widths: [2, 2] },
		]);
		const seed = pick(5, seeds);
		const t = {
			...seed,
			copies,
			widths,
			design,
			v: pick(7, [10, 12, 14, 16, 18]),
			trunkV: pick(11, [6, 8, 10, 12]),
			leafTip: pick(13, [0.85, 0.95, 1, 1.1, 1.2, 1.3]),
			stemTip: pick(17, [0.8, 1, 1.2, 1.4]),
			segments: pick(19, [5, 10]),
			trunkWall: pick(23, [8, 10, 12]) * 1e-6,
			pore: pick(29, [0.4, 0.45, 0.5, 0.55, 0.6]) * 1e-6,
			pitch: pick(31, [0.0006, 0.0008, 0.001]),
			zones: pick(37, [1, 2]),
			hv: pick(41, [12, 16, 20]),
			hl: pick(43, [1.2, 1.5, 1.8, 2.1]),
			subcool: pick(47, [8, 9, 10, 11, 12, 13, 14]),
			wickThickness: pick(53, [50, 75, 100]) * 1e-6,
		};
		test(t, r);
	}
	return { steps, name, bins, count: pool.length, best };
}
module.exports = { run, search, scenarios, skin };
if (require.main === module)
	console.log(JSON.stringify(search(+process.argv[2], process.argv[3])));
