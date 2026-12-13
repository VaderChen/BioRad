// 單一鋁基材，向陽面原塗層，背面部分改為仿絨毛碳管薄膜。
const { selected } = require("./return-loop.json");
const { evaluate } = require("./return-loop.cjs");
const { panel } = require("./trellis.cjs");
const { sample, shapes } = require("./leaf-array.cjs");

const forest = {
	height: 10e-6,
	density: 70,
	bond: 0.0003,
	epsilon: 0.9,
	alpha: 1,
};
const mass = (f) => f.height * f.density + f.bond;
function finish(d, coverage, albedo = 0.5, solar = 0, f = forest) {
	if (!(coverage >= 0 && coverage <= 1)) throw RangeError("覆蓋率超出範圍");
	const mix = (a, b) => a + (b - a) * coverage;
	return {
		...d,
		coat: mix(d.coat, mass(f)) / 2 + d.coat / 2,
		rear: {
			coverage,
			forestAlpha: f.alpha,
			epsilon: mix(d.epsilon, f.epsilon),
			alpha: mix(d.alpha, f.alpha),
			albedo,
			solar,
			ir: albedo,
		},
	};
}
function solve(t, mesh = 64, opt = {}) {
	const { albedo = 0.5, solar = 0, f = forest, extra = {} } = opt;
	return evaluate(
		{ ...t, design: finish(t.design, t.coverage, albedo, solar, f) },
		mesh,
		extra,
	);
}
module.exports = { forest, finish, solve, mass };
function search(steps, uniform = false) {
	const sets = [14, 15, 16].map((x) => shapes(x).filter((w) => w.at(-1) <= 3));
	const pool = [];
	for (const d of uniform
		? [selected.uniform.design]
		: [
				selected.passive.design,
				selected.light.design,
				selected.margin.design,
				selected.specific.design,
			]) {
		for (const a of [80, 90, 100])
			for (const h of uniform ? [2] : [1.5, 2, 2.5]) {
				const design = { ...d, a: a * 1e-6, h: h * 1e-6 };
				for (const coverage of [0.25, 0.5, 0.75, 1]) {
					const r = panel(finish(design, coverage), 8);
					if (r.part.usage <= 0.95 && r.part.mass < 0.014)
						pool.push({ design, r, coverage });
				}
			}
	}
	const bins = {},
		best = {};
	function save(k, x, t) {
		if (!best[k] || best[k].x < x) best[k] = { x, t };
	}
	for (let i = 1; i <= steps; i++) {
		const pick = (b, list) => list[Math.floor(sample(i, b) * list.length)];
		const { design, r, coverage } = pick(2, pool);
		const widths = pick(5, pick(3, sets));
		const liquidExponent = pick(11, [2, 2.5, 3]),
			vaporExponent = pick(7, [2, 2.5, 3]);
		const scale = 10 ** (2 / liquidExponent - 1);
		const t = {
			...selected.passive,
			coverage,
			design,
			widths,
			liquidExponent,
			vaporExponent,
			rowSpeeds: undefined,
			trunkSpeeds: undefined,
			v: pick(13, [9, 11, 13, 15]),
			trunkV: pick(17, [10, 12, 14, 16, 18]) * 10 ** (2 / vaporExponent - 1),
			leafTip: pick(19, [0.8, 0.9, 1, 1.1, 1.2]),
			leafBase: pick(23, [0.8, 0.9, 1, 1.1, 1.2]),
			stemTip: pick(29, [0.8, 1, 1.2, 1.4]) * scale,
			stemBase: pick(31, [1, 1.2, 1.4, 1.6]) * scale,
			pore: pick(37, [0.55e-6, 0.6e-6, 0.65e-6]),
			pitch: pick(41, [0.0006, 0.0008, 0.001]),
			zones: pick(43, [1, 2]),
			hv: pick(47, [12, 16, 20]),
			hl: pick(53, [0.9, 1.2, 1.5, 1.8]),
			subcool: pick(59, [10, 11, 12, 13]),
		};
		const z = evaluate(t, 8, {}, r);
		if (!z || z.results[0].headroom < 3200 || z.results[0].capUse > 0.775)
			continue;
		bins[coverage] = (bins[coverage] ?? 0) + 1;
		save("peak", z.gain, t);
		save("c" + coverage, z.gain, t);
		save("specific", z.gain / z.total, t);
		if (z.gain > 5.8301) save("light", -z.total, t);
		if (
			z.gain > (best.margin?.x ?? 0) &&
			evaluate(t, 8, { add: 0.05, minor: 3 }, r)
		)
			save("margin", z.gain, t);
	}
	return { steps, bins, best, count: pool.length };
}
module.exports.search = search;
if (require.main === module)
	console.log(
		JSON.stringify(
			search(+process.argv[2], process.argv.includes("--uniform")),
		),
	);
