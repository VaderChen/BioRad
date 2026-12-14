// 每區兩側各一對集管，各從中央分成兩支半管。共同熱源長 1 m。
const { line, pipeDrop, radiator, evaluate } = require("./array.cjs");
const { make, config, sample, proposal, shapes } = require("./leaf-array.cjs");
const { spec: s } = require("./elytron.json");
const { designs, refs } = require("./leaf.json");
const ref = refs.find((x) => x.foil === 100);
function root(t, extra = {}) {
	const { zones, pitch, hv, hl, wickThickness } = t;
	const n = 4 * t.widths.reduce((a, b) => a + b);
	const plate =
		Math.ceil(
			1e6 *
				pitch *
				Math.sqrt((0.75 * config.pressure * s.safety) / (0.9 * s.yieldStress)),
		) / 1e6;
	const ribFraction = (t.rib ?? 40e-6) / pitch;
	const cfg = {
		...config,
		budget: ref.total,
		plate,
		cover: plate,
		ribFraction,
		wickThickness,
		...extra,
	};
	const length = cfg.rootLength ?? 1;
	if (!(length > 0)) throw RangeError("蒸發器長度無效");
	const span = cfg.area / (2 * zones * length);
	const pipes = [true, false].map((v) => [
		line(n / (4 * zones), length / 2, v, v ? hv : hl, cfg),
		...(cfg.spine ? [] : [line(n / (2 * zones), 0.08, v, v ? hv : hl, cfg)]),
	]);
	const mass = { ports: zones * 4 * 0.0004, headerMetal: 0, headerCharge: 0 };
	let usage = (cfg.pressure * s.safety) / (ribFraction * s.yieldStress);
	if (t.rib) {
		const critical =
			(0.2 * Math.PI ** 2 * s.E * (t.rib / cfg.chamber) ** 2) / 12;
		usage = Math.max(usage, (s.safety * 102000) / (ribFraction * critical));
	}
	for (const [a, b] of pipes) {
		for (const p of [a, b]) {
			if (!p) continue;
			const length = p.length * zones * (p === a ? 4 : 2);
			mass.headerMetal += length * p.metal;
			mass.headerCharge += length * p.charge;
			usage = Math.max(usage, (p.stress * s.safety) / s.yieldStress);
		}
	}
	usage = Math.max(usage, (2 * (pipes[0][0].outer + pipes[1][0].outer)) / span);
	function loss(rate, gas, hot, c) {
		const v = pipes[0].map((p) => pipeDrop(p, rate, gas, c));
		const l = pipes[1].map((p) => pipeDrop(p, rate, hot, c));
		return {
			speed: Math.max(...v.map((x) => x.v)),
			vapor: v[0].dp + (v[1]?.dp ?? 0),
			liquid: l[0].dp + (l[1]?.dp ?? 0),
		};
	}
	return {
		...cfg,
		header: {
			zones,
			pitch,
			gap: pitch * (1 - ribFraction),
			mass,
			usage,
			loss,
			pipes,
		},
	};
}
function run(t, mesh = 64, extra = {}, r = radiator(2, mesh, t.design)) {
	const { plate, cover, ribFraction, wickThickness, header, budget } = root(
		t,
		extra,
	);
	const z = evaluate(
		make(r, t, {
			...extra,
			plate,
			cover,
			ribFraction,
			wickThickness,
			header,
			budget,
		}),
	);
	if (!z || z.results[0].headroom < 3000) return;
	delete z.gain;

	return { ...z, t };
}
const ratio = (z, watts) =>
	Math.min(...z.results.map((x, i) => x.watts / watts[i]));
function search(steps, foil) {
	const control = refs.find((x) => x.foil === foil);
	const panels = (control ? [control] : Object.values(designs)).map((x) =>
		radiator(2, 8, x.t.design),
	);
	const sets = (foil === 100 ? [2, 3] : [11, 12, 13, 14, 15]).map((n) =>
		shapes(n).filter((x) => x.at(-1) <= 3),
	);
	const best = {},
		bins = {};
	for (let i = 1; i <= steps; i++) {
		const pick = (b, list) => list[Math.floor(sample(i, b) * list.length)];
		const r = pick(3, panels);
		const t = {
			...proposal(pick, r, pick(2, sets)),
			zones: pick(31, [1, 2, 3]),
			pitch: pick(37, [0.0006, 0.0008, 0.001, 0.0012]),
			hv: pick(41, [10, 14, 18, 22, 26]),
			hl: pick(43, [0.6, 0.8, 1, 1.2, 1.4]),
			wickThickness: pick(47, [0.00015, 0.0002, 0.0003]),
		};
		if (control) t.minVaporWall = pick(53, [8e-6, 16e-6, 30e-6, 50e-6]);
		const z = run(t, 8, {}, r);
		if (!z) continue;
		bins[z.n] = (bins[z.n] ?? 0) + 1;
		const gain = ratio(z, ref.watts);
		function save(k, val) {
			if (!best[k] || val > best[k].val) best[k] = { val, t };
		}
		save("power", gain);
		save("z" + t.zones, gain);
		save("specific", gain / z.total);

		if (
			!foil &&
			gain > (best.margin?.val ?? 0) &&
			run(t, 8, { hardware: 0.17, minor: 3 }, r)
		)
			save("margin", gain);
	}
	return { steps, bins, best };
}
module.exports = { search, run, root, ratio, ref };
if (require.main === module)
	console.log(JSON.stringify(search(+process.argv[2], +process.argv[3])));
