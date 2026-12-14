// 一條或多條液脈貼附同一蒸氣腔內壁。所有工況共用同一實體。
const { selected } = require("./selective.json");
const { run, skin, scenarios } = require("./selective.cjs");
const { sample } = require("./leaf-array.cjs");
const { spec } = require("./elytron.json");
const { ref } = require("./zones.cjs");
const corners = [];
for (const shade of [0.06, 0.045])
	for (const contact of [125000, 250000])
		for (const minor of [2, 1.5]) corners.push({ shade, contact, minor });
// 以全迴路壓差作內管外壓的保守篩選，長圓筒橢圓化折減值。
function allowance({ a, ta }) {
	const D = 2 * (a + ta);
	return (((0.2 * 2 * spec.E) / (1 - 0.33 ** 2)) * (ta / D) ** 3) / spec.safety;
}
function screen(t, p, mesh = 8, r = skin(t, p, mesh), inputs = corners) {
	let gain = Infinity,
		pressure = 0,
		cap = 0,
		headroom = Infinity,
		returnK = Infinity;
	const designs = [];
	for (const x of inputs) {
		const z = run(t, p, mesh, x, r);
		if (!z) return;
		gain = Math.min(gain, z.gain);
		for (const y of z.results) {
			pressure = Math.max(pressure, y.drop);
			cap = Math.max(cap, y.capUse);
			headroom = Math.min(headroom, y.headroom);
			returnK = Math.min(returnK, y.returnK);
		}
		if (pressure > allowance(t.design)) return;
		designs.push(z);
	}
	const { total, usage, n } = designs[0];
	return { gain, total, n, usage, pressure, cap, headroom, returnK, designs };
}
function search(steps, name, paths) {
	const p = scenarios[name];
	const cache = new Map(),
		best = {},
		bins = {};
	const save = (k, t, v) => {
		if (!best[k] || v > best[k].v) best[k] = { t, v };
	};
	for (let i = 1; i <= steps; i++) {
		const pick = (b, a) => a[Math.floor(sample(i, b) * a.length)];
		const seed = pick(2, [selected.both, selected.stretch]);
		const copies = pick(3, [10, 11, 11, 11, 12]);
		const count = pick(5, [140, 150, 160, 170]),
			R = pick(7, [290, 300, 310, 320, 330]),
			h = pick(11, [1.1, 1.15, 1.2, 1.25, 1.35, 1.45]);
		const tip = pick(13, [2.1, 2.2, 2.25, 2.35, 2.45]);
		const a = pick(
			17,
			paths === 1 ? [78, 80, 82, 84, 86, 88] : [62, 64, 66, 68, 70, 72],
		);
		const ta = pick(19, paths === 1 ? [2.6, 2.8, 3, 3.2] : [2, 2.2, 2.4, 2.6]);
		const d = {
			...seed.design,
			count,
			paths,
			R: R / 1e6,
			tip: tip / 1e6,
			root: (1.15 * tip) / 1e6,
			h: h / 1e6,
			a: a / 1e6,
			ta: ta / 1e6,
		};
		const key = [count, R, h, tip, a, ta].join("/");
		const t = {
			...seed,
			copies,
			design: d,
			leafTip: pick(23, [1, 1.1, 1.2, 1.25, 1.3, 1.35]),
			stemTip: pick(29, [0.8, 1, 1.2, 1.4]),
			v: pick(31, [12, 14, 16, 18]),
			trunkV: pick(37, [6, 7, 8, 9]),
			segments: pick(41, [5, 10]),
			hv: pick(43, [12, 16, 18, 20]),
			hl: pick(47, [1.2, 1.5, 1.8]),
			pitch: pick(53, [0.0006, 0.0008, 0.001]),
			zones: pick(59, [1, 2]),
			subcool: pick(
				61,
				name === "stock" ? [8, 9, 10, 11] : [11, 12, 13, 14, 15],
			),
			pore: pick(67, [0.375e-6, 0.4e-6, 0.425e-6, 0.45e-6, 0.5e-6]),
		};
		if (!cache.has(key)) cache.set(key, skin(t, p, 8));
		const r = cache.get(key);
		if (r.part.usage > 0.985) continue;
		const z = screen(t, p, 8, r);
		if (
			!z ||
			z.cap > 0.775 ||
			z.headroom < 3150 ||
			z.returnK < 318.25 ||
			z.usage > 0.99
		)
			continue;
		bins[z.n] = (bins[z.n] ?? 0) + 1;
		save("peak", t, z.gain);
		save("specific", t, z.gain / z.total);
		if (z.gain > 10.005) save("light", t, -z.total);
		if (z.total < ref.total - 0.05) save("reserve", t, z.gain);
	}
	return { name, paths, steps, bins, best };
}
module.exports = { search, screen, corners, allowance };
if (require.main === module)
	console.log(
		JSON.stringify(search(+process.argv[2], process.argv[3], +process.argv[4])),
	);
