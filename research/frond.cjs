// 複葉共用一組展開器與線束，逐段縮徑，接頭仍逐片計重。
const { frame, rack, panel } = require("./trellis.cjs");
const { finish } = require("./bifacial.cjs");
const { evaluate } = require("./return-loop.cjs");
const { sample, shapes } = require("./leaf-array.cjs");
const { selected } = require("./bifacial.json");
const frames = new Map();
function sized(n, layer = rack.layer) {
	const key = n + "/" + layer;
	if (frames.has(key)) return frames.get(key);
	let best;
	for (let r = 3000; r <= 6000; r += 500)
		for (let w = 30; w <= 60; w += 2)
			for (let p = 6500; p <= 12000; p += 500)
				for (let s = 60; s <= 150; s += 5) {
					const d = {
						...rack,
						layer,
						radius: r / 1e6,
						wall: w / 1e6,
						post: p / 1e6,
						skin: s / 1e6,
					};
					const z = frame(n, d);
					if (z.usage <= 0.9 && (!best || z.metal < best.metal))
						best = { metal: z.metal, d };
				}
	if (!best) throw RangeError("找不到支架");
	frames.set(key, best.d);
	return best.d;
}
function options(t, x = {}) {
	const n = 4 * t.widths.reduce((a, b) => a + b);
	return {
		rack: sized(n),
		segments: t.segments,
		trunkWall: t.trunkWall ?? 14e-6,
		deployment: 0,
		harness: 0.00025,
		armKit: 0.003,
		...x,
	};
}
function solve(t, mesh = 64, x = {}, r) {
	const p = finish(t.design, t.coverage, x.albedo ?? 0.5, x.solar ?? 0);
	return evaluate(
		{ ...t, design: p },
		mesh,
		options(t, x),
		r ?? panel(p, mesh),
	);
}
module.exports = { solve, sized, options };
function search(steps, uniform = false) {
	const sets = [16, 17, 18].map((n) => shapes(n).filter((x) => x.at(-1) <= 3));
	const pool = [];
	for (const d of uniform
		? [selected.uniform.design]
		: [selected.peak.design, selected.margin.design]) {
		for (const h of uniform ? [2] : [1.25, 1.5, 1.75, 2, 2.25])
			for (const a of [80, 85, 90]) {
				const design = { ...d, h: h * 1e-6, a: a * 1e-6 };
				for (const coverage of [0.75, 1]) {
					const r = panel(finish(design, coverage), 8);
					if (r.part.usage <= 0.95) pool.push({ design, coverage, r });
				}
			}
	}
	const best = {},
		bins = {};
	function save(k, t, x) {
		if (!best[k] || x > best[k].x) best[k] = { t, x };
	}
	for (let i = 1; i <= steps; i++) {
		const pick = (b, xs) => xs[Math.floor(sample(i, b) * xs.length)];
		const { r, coverage, design } = pick(2, pool);
		const widths = pick(5, pick(3, sets));
		const vaporExponent = pick(7, [2, 2.5, 3]),
			liquidExponent = pick(11, [2, 2.5]);
		const scale = 10 ** (2 / liquidExponent - 1);
		const t = {
			...selected.peak,
			coverage,
			design,
			widths,
			vaporExponent,
			liquidExponent,
			segments: pick(13, [1, 2, 4, 5, 7, 10]),
			trunkWall: pick(17, [12, 14, 16]) * 1e-6,
			v: pick(19, [9, 11, 13, 15]),
			trunkV: pick(23, [10, 12, 14, 16]) * 10 ** (2 / vaporExponent - 1),
			leafTip: pick(29, [0.7, 0.8, 0.9, 1, 1.1]),
			leafBase: pick(31, [0.7, 0.8, 0.9, 1, 1.1]),
			stemTip: pick(37, [0.8, 1, 1.2, 1.4]) * scale,
			stemBase: pick(41, [1, 1.2, 1.4, 1.6]) * scale,
			pore: pick(43, [0.5e-6, 0.55e-6, 0.6e-6]),
			pitch: pick(47, [0.0006, 0.0008, 0.001]),
			zones: pick(53, [1, 2]),
			hv: pick(59, [12, 16, 20]),
			hl: pick(61, [0.9, 1.2, 1.5, 1.8]),
			subcool: pick(67, [10.5, 11, 11.5, 12, 12.5, 13]),
		};
		const z = solve(t, 8, {}, r);
		if (!z || z.results[0].headroom < 3200 || z.results[0].capUse > 0.775)
			continue;
		bins[z.n] = (bins[z.n] ?? 0) + 1;
		save("peak", t, z.gain);
		if (t.segments > 1) save("taper", t, z.gain);
		save("specific", t, z.gain / z.total);
		if (t.segments === 1) save("plain", t, z.gain);
		if (t.pore >= 0.55e-6) save("wick", t, z.gain);
		if (z.gain > 6.06) save("light", t, -z.total);
		if (
			z.gain > (best.margin?.x ?? 0) &&
			solve(t, 8, { minor: 3, add: 0.05 }, r)
		)
			save("margin", t, z.gain);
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
