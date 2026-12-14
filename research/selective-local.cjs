const { run, skin, scenarios } = require("./selective.cjs");
const { sample } = require("./leaf-array.cjs");
const fs = require("node:fs");
// 固定材料試算條件，縮小初篩最佳組態附近的幾何步距。
function refine(parent, steps) {
	const p = scenarios[parent.name],
		best = {},
		cache = new Map();
	const seeds = [
		parent.best.peak.t,
		parent.best.n80.t,
		parent.best.n88.t,
		parent.best.specific.t,
	];
	let pass = 0;
	const save = (key, t, v) => {
		if (!best[key] || v > best[key].v) best[key] = { t, v };
	};
	function test(t) {
		const d = t.design,
			key = [d.h, d.R, d.tip, d.a, d.count].join("/");
		if (!cache.has(key)) cache.set(key, skin(t, p, 8));
		const r = cache.get(key);
		if (r.part.usage > 0.985) return;
		const z = run(t, p, 8, {}, r);
		if (
			!z ||
			z.results[0].headroom < 3150 ||
			z.results[0].capUse > 0.775 ||
			z.results[0].returnK < 318.25
		)
			return;
		pass++;
		save("peak", t, z.gain);
		if (z.gain > 10.005) save("light", t, -z.total);
		if (z.total <= 1.5906) save("reserve", t, z.gain);
		if (z.usage <= 0.95) save("stiff", t, z.gain);
		save("specific", t, z.gain / z.total);
	}
	for (const t of seeds) test(t);
	for (let i = 1; i <= steps; i++) {
		const pick = (b, a) => a[Math.floor(sample(i, b) * a.length)];
		const t = pick(2, seeds),
			d = t.design;
		const move = (b, x, a) => x + pick(b, [0, 0, ...a]);
		const scale = (b, x, a) => Math.round(move(b, x * 1e6, a) * 100) / 1e8;
		const tip = scale(3, d.tip, [-0.1, 0.1]);
		const design = {
			...d,
			tip,
			root: 1.15 * tip,
			count: move(5, d.count, [-10, 10]),
			R: scale(7, d.R, [-10, 10, 20]),
			h: scale(11, d.h, [-0.1, 0.1, 0.2]),
			a: scale(13, d.a, [-2, 2, 4]),
		};
		const q = {
			...t,
			design,
			v: move(17, t.v, [-2, 2]),
			trunkV: move(19, t.trunkV, [-1, 1]),
			leafTip: move(23, t.leafTip, [-0.1, 0.05, 0.1]),
			stemTip: move(29, t.stemTip, [-0.2, 0.2]),
			segments: pick(31, [5, 10]),
			pitch: pick(37, [t.pitch, 0.0006, 0.0008, 0.001]),
			pore: pick(41, [t.pore, 0.4e-6, 0.45e-6, 0.5e-6]),
			subcool: move(43, t.subcool, [-1, -0.5, 0.5]),
			hv: move(47, t.hv, [-2, 2]),
			hl: move(53, t.hl, [-0.3, 0.3]),
			zones: pick(59, [1, 2]),
			wickThickness: pick(61, [t.wickThickness, 50e-6, 75e-6]),
		};
		test(q);
	}
	return { name: parent.name, steps, pass, best };
}
module.exports = { refine };
if (require.main === module)
	console.log(
		JSON.stringify(
			refine(JSON.parse(fs.readFileSync(process.argv[2])), +process.argv[3]),
		),
	);
