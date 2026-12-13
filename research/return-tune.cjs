// 以逐排離散選徑消除壓降餘裕不均，輪流改善質量及功率。
const { evaluate, options } = require("./return-loop.cjs");
const { panel } = require("./trellis.cjs");
const { sample } = require("./leaf-array.cjs");
function tune(t, uniform = false) {
	const o = options(t);
	let now = { ...t, trunkSpeeds: o.trunkSpeeds, rowSpeeds: o.rowSpeeds };
	const cache = new Map();
	let calls = 0;
	function test(u) {
		const p = u.design,
			key = JSON.stringify(p);
		if (!cache.has(key)) cache.set(key, panel(p, 8));
		const r = cache.get(key);
		if (r.part.usage > 0.95) return;
		calls++;
		const z = evaluate(u, 8, {}, r);
		if (!z || z.results[0].headroom < 3150 || z.results[0].capUse > 0.777)
			return;
		return z;
	}
	let best = test(now);
	function scan(key, values, merit) {
		const initial = now;
		for (const v of values) {
			const u = key ? { ...initial, [key]: v } : v;
			const x = test(u);
			if (x && (!best || merit(x) > merit(best) + 1e-10)) {
				best = x;
				now = u;
			}
		}
	}
	const light = (x) => -x.total;
	const peak = (x) => x.gain;
	let record, low;
	const save = () => {
		if (best && (!record || best.gain > record.gain)) record = best;
		if (best && best.gain > 5.6882 && (!low || best.total < low.total))
			low = best;
	};
	save();
	for (let cycle = 0; cycle < 4; cycle++) {
		scan(
			"pore",
			[0.6, 0.65, 0.7, 0.8, 0.85].map((h) => h / 1e6),
			(x) => minMargin(x),
		);
		scan("subcool", [8, 9, 10, 11, 12], (x) => minMargin(x));
		for (const key of ["rowSpeeds", "trunkSpeeds"]) {
			for (const j of now.widths.keys()) {
				const i = cycle % 2 ? now.widths.length - j - 1 : j;
				scan(
					key,
					Array.from({ length: 28 }, (_, k) =>
						now[key].map((v, j) => (j === i ? v * (0.85 + 0.05 * k) : v)),
					),
					light,
				);
			}
		}
		scan("hl", [0.8, 1, 1.2, 1.4, 1.6, 1.8, 2, 2.2], light);
		save();
		if (!uniform) {
			const candidates = [];
			for (const h of [1.25, 1.5, 1.75, 2, 2.25])
				for (const a of [80, 85, 90, 95])
					for (const tip of [2.5, 2.75, 3, 3.25]) {
						const design = {
							...now.design,
							h: h * 1e-6,
							a: a * 1e-6,
							tip: tip * 1e-6,
							root: 1.15 * tip * 1e-6,
						};
						candidates.push({ ...now, design });
					}
			scan(null, candidates, peak);
		}
		for (const key of ["trunkV", "v", "hv"]) {
			scan(
				key,
				Array.from({ length: 21 }, (_, j) => now[key] * (0.65 + 0.025 * j)),
				peak,
			);
		}
		scan("subcool", [8, 9, 10, 11, 12], peak);
		save();
		if (best && cycle < 3) {
			scan("v", [10, 12, 14, 16, 18], light);
			scan("hv", [12, 16, 20, 24], light);
		}
	}
	// 聯合調整壁厚、箔厚與回流尺寸，避免單獨改一項超過預算。
	for (let i = 1; i <= 8000; i++) {
		const pick = (b, list) => list[Math.floor(sample(i, b) * list.length)];
		const origin = pick(2, [record.t, t]);
		const design = { ...origin.design };
		design.R = pick(3, [375, 400, 425]) * 1e-6;
		design.a = pick(5, [80, 85, 90]) * 1e-6;
		design.tip = pick(7, [2.25, 2.5, 2.75, 3]) * 1e-6;
		design.root = design.tip * (uniform ? 1 : 1.15);
		if (!uniform) design.h = pick(11, [1.25, 1.5, 1.75, 2, 2.25]) * 1e-6;
		const o = options(origin);
		const rows = pick(13, [0.9, 1, 1.05, 1.1]),
			main = pick(17, [0.9, 1, 1.05, 1.1]);
		const u = {
			...origin,
			design,
			pore: pick(19, [0.6e-6, 0.65e-6, 0.7e-6]),
			subcool: pick(23, [9, 10, 11, 12]),
			rowSpeeds: o.rowSpeeds.map((v) => v * rows),
			trunkSpeeds: o.trunkSpeeds.map((v) => v * main),
			v: origin.v * pick(29, [0.9, 1, 1.1, 1.2]),
			trunkV: origin.trunkV * pick(31, [0.9, 1, 1.1, 1.2]),
		};
		if (u.v > 19 || u.trunkV > 20 || u.v < 8 || u.trunkV < 4) continue;
		best = test(u);
		save();
	}
	return {
		calls,
		light: low?.t,
		t: record?.t,
		gain: record?.gain,
		total: record?.total,
	};
}
function minMargin(x) {
	const d = x.results[0];
	return Math.min(d.headroom - 3150, (0.777 - d.capUse) * d.cap);
}
module.exports = { tune };
if (require.main === module)
	console.log(
		JSON.stringify(
			tune(
				require(process.argv[2]).best.peak.t,
				process.argv.includes("--uniform"),
			),
		),
	);
