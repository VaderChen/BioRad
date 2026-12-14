// 群生複葉。相同的散熱單元分別安裝於等溫熱源。各自循環，合併計算整機質量。
const { frame, panel, part } = require("./trellis.cjs");
const { ref, root } = require("./zones.cjs");
const { sample, shapes, make, config } = require("./leaf-array.cjs");
const { options: loop } = require("./return-loop.cjs");
const { evaluate } = require("./array.cjs");
const { finish } = require("./bifacial.cjs");
const { sized, options } = require("./frond.cjs");
const { selected } = require("./frond.json");
const layouts = new Map();
function pack(n, layer) {
	const key = n + "/" + layer;
	if (!layouts.has(key)) {
		const rack = sized(n, layer);
		layouts.set(key, frame(n, rack));
	}
	return layouts.get(key);
}
// 整臂連續製造，左右兩段托架獨立承力，每架仍按原總重上限設計。
function assembly(n, t) {
	if (!t.continuous) return pack(n, t.layer);
	const width = t.widths[0];
	if (!t.widths.every((w) => w === width))
		throw RangeError("連續葉的各臂長度必須一致");
	const rack = pack(n / width, t.layer);
	const out = { ...rack };
	for (const key of ["metal", "cross", "ends", "hangers", "fasteners"])
		out[key] *= width;
	return out;
}
function layout(t, r, x = {}) {
	const { copies: k, widths } = t;
	if (!Number.isInteger(k) || k < 1 || t.station !== -1)
		throw RangeError("僅支援等量被動迴路");
	const n = k * 4 * widths.reduce((a, b) => a + b, 0);
	const rack = assembly(n, t);
	if (
		t.layer !== undefined ||
		r.part.shift < r.part.strapSag + rack.extension + rack.deflection
	)
		r = { ...r, part: part(r.design, rack, t.layer) };
	const cost =
		(0.12 +
			rack.metal +
			rack.fasteners +
			(k - 1) * (x.perLoop ?? 0.005) +
			(x.add ?? 0)) /
		k;
	const linear = (a, b) =>
		widths.map((_, j) => a + ((b - a) * j) / Math.max(1, widths.length - 1));
	const opts = {
		...loop(t),
		...options(t),
		shade: 0.045,
		...x,
		rowSpeeds: linear(t.leafTip, t.leafBase),
		trunkSpeeds: linear(t.stemTip, t.stemBase),
		continuous: t.continuous,
		hardware: cost,
		area: config.area / k,
		rootLength: t.spine ? 0.5 + config.rowGap : 1 / k,
		spine: t.spine,
		budget: ref.total / k,
	};
	if (t.pair) {
		if (!t.spine || widths[0] !== 2) throw Error("共軸傳動要求雙段直供");
		const shaft = require("./coupler.cjs").coupler(opts.area / opts.rootLength);
		if (shaft.utilization > 1) throw Error("共軸扭矩超出預算");
		opts.armKit = (shaft.mass + shaft.drive) / 2;
	}
	const { plate, cover, ribFraction, wickThickness, header } = root(t, opts);
	return make(r, t, {
		...opts,
		plate,
		cover,
		ribFraction,
		wickThickness,
		header,
	});
}
function radiator(t, mesh, x = {}) {
	return panel(
		finish(t.design, t.coverage, x.albedo ?? 0.5, x.solar ?? 0),
		mesh,
	);
}
function solve(t, mesh = 64, x = {}, r = radiator(t, mesh, x)) {
	const raw = layout(t, r, x);
	const z = evaluate(raw);
	if (!z || z.results[0].headroom < 3000) return;
	const k = t.copies;
	const results = z.results.map((a) => ({
		...a,
		watts: a.watts * k,
		ratio: a.ratio * k,
	}));
	const watts = results.map((a) => a.watts);
	const gain = Math.min(...watts.map((w, i) => w / ref.watts[i]));
	const mass = Object.fromEntries(
		Object.entries(z.mass).map(([key, v]) => [key, v * k]),
	);
	return {
		...z,
		mass,
		results,
		watts,
		gain,
		n: z.n * k,
		total: z.total * k,
		part: raw.rad.part,
		rackMass: assembly(z.n * k, t),
	};
}
function search(steps, uniform = false) {
	const sets = [];
	for (const n of [64, 68, 72, 76, 80, 84, 88, 92, 96]) {
		for (let copies = 1; copies <= 10; copies++) {
			if (n % (4 * copies)) continue;
			const choices = shapes(n / (4 * copies))
				.filter((w) => w.at(-1) <= 3)
				.map((widths) => ({ copies, widths }));
			if (choices.length) sets.push(choices);
		}
	}
	const pool = [];
	for (const count of [100, 120, 140, 160])
		for (const R of [325, 350, 375, 400, 425])
			for (const a of [75, 80, 85])
				for (const h of uniform ? [2] : [1.25, 1.5, 1.75, 2])
					for (const coverage of [0.5, 0.75, 1]) {
						for (const tip of [2.25, 2.5, 2.75, 3, 3.25]) {
							const design = {
								...selected.peak.design,
								count,
								R: R / 1e6,
								a: a / 1e6,
								h: h / 1e6,
								tip: tip / 1e6,
								root: (tip * (uniform ? 1 : 1.15)) / 1e6,
							};
							const r = radiator({ design, coverage }, 8);
							if (r.part.usage > 0.95) continue;
							if (r.part.mass < 0.0125) pool.push({ design, coverage, r });
							break;
						}
					}
	const best = {},
		bins = {};
	const save = (key, t, v) => {
		if (!best[key] || best[key].v < v) best[key] = { t, v };
	};
	for (let i = 1; i <= steps; i++) {
		const pick = (b, a) => a[Math.floor(sample(i, b) * a.length)];
		const { design, coverage, r } = pick(2, pool);
		const { copies, widths } = pick(5, pick(3, sets));
		const vaporExponent = pick(7, [2, 2.5, 3]),
			liquidExponent = pick(11, [2, 2.5]);
		const scale = 10 ** (2 / liquidExponent - 1);
		const t = {
			...selected.peak,
			design,
			coverage,
			copies,
			widths,
			vaporExponent,
			liquidExponent,
			segments: pick(13, [2, 4, 5, 10]),
			trunkWall: pick(17, [8, 10, 12, 14]) * 1e-6,
			v: pick(19, [10, 13, 16, 19]),
			trunkV: pick(23, [12, 15, 18, 21]) * 10 ** (2 / vaporExponent - 1),
			leafTip: pick(29, [0.8, 1, 1.2, 1.4, 1.6]),
			leafBase: pick(31, [0.9, 1.1, 1.3, 1.5, 1.7]),
			stemTip: pick(37, [1, 1.2, 1.4, 1.6, 1.8]) * scale,
			stemBase: pick(41, [1.2, 1.4, 1.6, 1.8, 2]) * scale,
			pore: pick(43, [0.45, 0.5, 0.55, 0.6, 0.65]) * 1e-6,
			pitch: pick(47, [0.0006, 0.0008, 0.001]),
			zones: pick(53, [1, 2]),
			hv: pick(59, [12, 16, 20]),
			hl: pick(61, [1.2, 1.5, 1.8, 2.1]),
			subcool: pick(67, [8, 9, 10, 11, 12, 13]),
			wickThickness: pick(71, [75, 100, 125, 150]) * 1e-6,
		};
		const z = solve(t, 8, {}, r);
		if (!z || z.results[0].capUse > 0.775 || z.results[0].headroom < 3200)
			continue;
		bins[z.n] = (bins[z.n] ?? 0) + 1;
		save("peak", t, z.gain);
		if (t.wickThickness >= 0.00015) save("original", t, z.gain);
		if (z.gain > (best.heavy?.v ?? 0) && solve(t, 8, { perLoop: 0.025 }, r))
			save("heavy", t, z.gain);
		save("k" + copies, t, z.gain);
		save("specific", t, z.gain / z.total);
		if (z.gain > 6.53) save("light", t, -z.total);
		if (
			z.gain > (best.margin?.v ?? 0) &&
			solve(t, 8, { add: 0.05, minor: 3 }, r)
		)
			save("margin", t, z.gain);
	}
	return { steps, bins, count: pool.length, best };
}
module.exports = { layout, solve, radiator, search };
if (require.main === module)
	console.log(
		JSON.stringify(
			search(+process.argv[2], process.argv.includes("--uniform")),
		),
	);
